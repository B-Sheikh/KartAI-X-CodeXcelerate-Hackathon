import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {catalogFromCsv,inspectPhoto,matchPart,recommendProducts,recommendationFilters} from '../server/part-matching.mjs';

const photo='data:image/jpeg;base64,/9j/';
test('photo analysis returns unverified catalog hints',async t=>{
  t.mock.method(globalThis,'fetch',async ()=>new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({
    partType:'rear leg',modelHint:'CH-100',observation:'The rear leg appears cracked.'
  })}}]})));
  assert.deepEqual(await inspectPhoto(photo,['rear leg'],{HF_TOKEN:'test',HF_PART_VISION_MODEL:'test-model'}),{
    suggestedPartType:'rear leg',modelHint:'CH-100',description:'The rear leg appears cracked.'
  });
});

test('Gemini falls back to an image-capable OpenRouter model',async t=>{
  const providers=[];
  t.mock.method(globalThis,'fetch',async (url,request)=>{
    providers.push(url);
    const body=JSON.parse(request.body);
    if(url.includes('googleapis.com')) {
      assert.equal(body.contents[0].parts[1].inlineData.mimeType,'image/jpeg');
      return new Response(null,{status:429});
    }
    assert.equal(body.model,'fallback-vision');
    assert.equal(body.messages[1].content[1].image_url.url,photo);
    return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({
      item:'Dining chair',color:'Gray',brand:null,partType:'rear leg',modelHint:null,observation:'The back leg appears cracked.'
    })}}]}));
  });
  const result=await inspectPhoto(photo,['rear leg'],{
    GEMINI_API_KEY:'test',OPENROUTER_API_KEY:'test',OPENROUTER_PART_VISION_MODEL:'fallback-vision'
  });
  assert.equal(providers.length,2);
  assert.equal(result.color,'Gray');
  assert.equal(result.modelHint,null);
  assert.equal(result.suggestedPartType,'rear leg');
});

test('merchant listings expose CSV price, stock, and merchant-selected related SKUs',()=>{
  const csv=[
    'sku,product_name,part_type,product_url,compatible_models,price,currency,stock,related_skus',
    'LEG,Rear leg,leg,https://store.example/leg,A12,35,INR,in_stock,SCREW',
    'SCREW,Mounting screw,screw,https://store.example/screw,A12,5,INR,out_of_stock,'
  ].join('\n');
  const result=matchPart(catalogFromCsv(csv),{partType:'leg',model:'A12'});
  assert.equal(result.matches[0].price,35);
  assert.equal(result.matches[0].stock,'in_stock');
  assert.equal(result.related[0].sku,'SCREW');
  assert.equal(result.related[0].stock,'out_of_stock');
  assert.throws(()=>catalogFromCsv(csv.replace('in_stock,SCREW','in_stock,MISSING')),error=>error.status===400);
});

test('merchant onboarding, catalog, and match API',async t=>{
  const probe=createServer();
  probe.listen(0,'127.0.0.1');
  await once(probe,'listening');
  const {port}=probe.address();
  await new Promise(resolve=>probe.close(resolve));
  const origin='http://127.0.0.1:'+port;
  const storefront='https://furniture.example';
  const child=spawn(process.execPath,['server/main.mjs'],{
    env:{...process.env,PORT:String(port),HOST:'127.0.0.1',PUBLIC_URL:origin,NODE_ENV:'test',
      DATABASE_URL:'',DATABASE_PATH:':memory:',HF_TOKEN:'',HF_PART_VISION_MODEL:'',GEMINI_API_KEY:'',OPENROUTER_API_KEY:'',OLLAMA_PART_VISION_MODEL:''},
    stdio:['ignore','pipe','pipe']
  });
  t.after(async()=>{
    if(child.exitCode===null && child.signalCode===null) {
      const exited=once(child,'exit');
      child.kill();
      await exited;
    }
  });
  await Promise.race([
    once(child.stdout,'data', {signal:AbortSignal.timeout(10000)}),
    once(child,'exit').then(([code])=>{throw Error('Server exited before startup: '+code);})
  ]);
  async function call(path,{method='GET',as=origin,cookie='',data,csv}={}) {
    const headers={Origin:as};
    if(cookie) headers.Cookie=cookie;
    if(data!==undefined) headers['Content-Type']='application/json';
    if(csv!==undefined) headers['Content-Type']='text/csv';
    return fetch(origin+path,{method,headers,body:csv??(data===undefined?undefined:JSON.stringify(data))});
  }
  async function register(username) {
    const response=await call('/api/register',{method:'POST',data:{username,password:'temporary-test-password'}});
    assert.equal(response.status,200);
    return response.headers.get('set-cookie').split(';')[0];
  }
  async function shop(cookie,name) {
    const response=await call('/api/merchants',{method:'POST',cookie,data:{name,websiteOrigin:storefront}});
    assert.equal(response.status,201);
    return (await response.json()).merchant;
  }
  assert.equal((await call('/api/merchants')).status,401);
  const owner=await register('furniture-shop');
  const other=await register('other-shop');
  const {id}=await shop(owner,'Example Furniture');
  const second=await shop(other,'Second Furniture');
  const admin='/api/merchants/'+id;
  const widget='/api/widget/'+id;
  const catalog=await readFile(new URL('../docs/fixtures/furniture-parts.csv',import.meta.url),'utf8');
  assert.equal((await call(admin+'/catalog',{method:'PUT',cookie:other,csv:catalog})).status,404);
  assert.equal((await call(admin+'/catalog',{method:'PUT',cookie:owner,csv:catalog})).status,200);
  const invalid=await call(admin+'/catalog',{method:'PUT',cookie:owner,csv:catalog.replace('CH-100,https','CH-100,javascript:')});
  assert.equal(invalid.status,400);
  assert.equal((await invalid.json()).details[0].record,2);
  assert.equal((await call(widget+'/config',{as:'https://another.example'})).status,403);
  const cors=await call(widget+'/match',{method:'OPTIONS',as:storefront});
  assert.equal(cors.status,204);
  assert.equal(cors.headers.get('access-control-allow-origin'),storefront);
  async function match(data,path=widget) {
    return call(path+'/match',{method:'POST',as:storefront,data});
  }
  const pending=await (await match({partType:'back leg'})).json();
  assert.deepEqual(pending.required,['model']);
  const multiple=await (await match({partType:'back leg',model:'CH-100'})).json();
  assert.deepEqual(multiple.required,['length_mm']);
  const result=await (await match({partType:'back leg',model:'ch-100',length_mm:450})).json();
  assert.equal(result.matches[0].sku,'L45');
  assert.deepEqual(result.matches[0].evidence,{source:'merchant_catalog',model:'CH-100'});
  assert.equal((await (await match({partType:'back leg',model:'CH-100',length_mm:451})).json()).status,'no_match');
  assert.equal((await (await match({partType:'back leg',model:'CH-100'},'/api/widget/'+second.id)).json()).status,'catalog_unavailable');
  assert.equal((await match({photo})).status,503);
  assert.equal((await match({photo:'https://example.com/photo.jpg'})).status,400);
  assert.equal((await call(widget+'/loaded',{method:'POST',as:storefront})).status,200);
  const status=(await (await call(admin,{cookie:owner})).json()).merchant;
  assert.ok(status.lastWidgetLoadAt);
  assert.equal(status.catalogSize,4);
  assert.equal((await call(admin,{method:'PATCH',cookie:owner,data:{enabled:false}})).status,200);
  assert.equal((await call(widget+'/config',{as:storefront})).status,404);
});


test('the mixed merchant sample supports recommendations and verified matches',async()=>{
  const csv=await readFile(new URL('../dist/merchant/catalog-template.csv',import.meta.url),'utf8');
  const rows=catalogFromCsv(csv);
  assert.ok(recommendationFilters(rows).sizes.includes('XXL'));
  const styling=recommendProducts(rows,{query:'navy blazer for a meeting',audience:'Menswear',size:'M'});
  assert.equal(styling.status,'recommended');
  assert.deepEqual(styling.matches.map(item=>item.sku),['AF-BLZ-NV']);
  assert.equal(styling.matches[0].evidence,undefined);
  assert.equal(recommendProducts(rows,{query:'navy blazer',size:'XXL'}).status,'no_match');
  assert.deepEqual(matchPart(rows,{partType:'rear leg',model:'CH-100'}).required,['length_mm']);
  assert.equal(matchPart(rows,{partType:'rear leg',model:'CH-100',length_mm:450}).matches[0].sku,'PT-OAK-450');
  assert.equal(matchPart(rows,{partType:'screwdriver',model:'PH2'}).matches[0].sku,'TL-PH2');
});
