import {createHmac} from 'node:crypto';
import {matchPart,recommendProducts,clean,publicUrl} from './part-matching.mjs';
import {merchantSearch,hostedStylistConfigured} from './stylist.mjs';

const lifetime=24*60*60*1000;
const labels={partType:'the part type',model:'the model or standard',length_mm:'the length in mm',width_mm:'the width in mm',height_mm:'the height in mm'};
const escaped=text=>text.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
const includes=(text,value)=>new RegExp('(?:^|[^\\p{L}\\p{N}])'+escaped(value)+'(?=$|[^\\p{L}\\p{N}])','iu').test(text);
const findTerm=(text,values)=>[...new Set(values)].sort((a,b)=>b.length-a.length).find(value=>includes(text,value));

export function merchantWhatsApp({get,run,limit,env}) {
  return async function reply(phone,message) {
    const text=clean(message,600);
    const select=text.match(/^STORE\s+([a-f0-9]{24})$/i);
    const isLink=/^(?:LINK\s+[a-f0-9]{48}|STOP)$/i.test(text);
    const exit=/^EXIT STORE$/i.test(text);
    const key=createHmac('sha256',env.TWILIO_AUTH_TOKEN?.trim()||'').update(phone).digest('hex');
    if(isLink||exit) {
      await run('DELETE FROM merchant_whatsapp WHERE sender_key=?',key);
      return exit?'Store chat closed. Open another store’s WhatsApp link to start again.':null;
    }
    if(select) {
      const store=await get('SELECT id,name FROM merchants WHERE id=? AND enabled=1',select[1].toLowerCase());
      if(!store) return 'This store’s assistant is unavailable. Open a fresh link from its website.';
      limit('merchant-wa:'+key,8);
      await run('DELETE FROM merchant_whatsapp WHERE expires < ?',Date.now());
      await run(`INSERT INTO merchant_whatsapp (sender_key,merchant_id,last_query,expires) VALUES (?,?,'',?)
        ON CONFLICT(sender_key) DO UPDATE SET merchant_id=excluded.merchant_id,last_query='',expires=excluded.expires`,key,store.id,Date.now()+lifetime);
      return '*'+store.name+' assistant*\nTell me what you’re looking for, or include the model number if you need a part that fits. Send EXIT STORE to leave this store.';
    }

    const session=await get('SELECT * FROM merchant_whatsapp WHERE sender_key=? AND expires>?',key,Date.now());
    if(!session) return null;
    limit('merchant-wa:'+key,8);
    limit('merchant-wa-global',25);
    const store=await get('SELECT id,name,catalog FROM merchants WHERE id=? AND enabled=1',session.merchant_id);
    if(!store) return 'This store’s assistant is unavailable. Open a new WhatsApp chat from a store’s website.';
    if(!text) return 'Send a text question about a product or part from '+store.name+'.';
    const catalog=JSON.parse(store.catalog);
    if(!catalog.length) return store.name+' hasn’t added products to its catalog yet.';

    const compatibility=catalog.filter(item=>item.mode!=='recommendation');
    const types=compatibility.flatMap(item=>[item.partType,...item.aliases]);
    const models=compatibility.flatMap(item=>item.models);
    const merged=[session.last_query,text].filter(Boolean).join(' ');
    const partType=findTerm(text,types)||findTerm(merged,types);
    const model=findTerm(text,models)||findTerm(merged,models);
    let parsed=null;
    if(hostedStylistConfigured()) {
      try {
        parsed=await merchantSearch({message:text,previous:session.last_query,
          partTypes:[...new Set(types)].slice(0,60),modes:[...new Set(catalog.map(item=>item.mode||'compatibility'))]});
      } catch(error) {
        if(error.status===422) return 'I couldn’t answer that request. Try asking about a product in '+store.name+'’s catalog.';
      }
    }
    const canRecommend=catalog.some(item=>item.mode==='recommendation');
    const isCompatibility=compatibility.length&&(!canRecommend||parsed?.intent==='compatibility'||model||
      /\b(?:fit|compatible|replacement)\b/i.test(text)||(!parsed&&partType));
    const result=isCompatibility?matchPart(catalog,{
      partType:partType||clean(parsed?.partType,80),model,
      ...Object.fromEntries(['length_mm','width_mm','height_mm'].flatMap(field=>{
        const value=parsed?.[field];
        return typeof value==='number'&&value>0&&value<=20000?[[field,value]]:[];
      }))
    }):recommendProducts(catalog,{query:clean(parsed?.query,250)||text,
      size:clean(parsed?.size,100),audience:clean(parsed?.audience,100),color:clean(parsed?.color,100)});
    await run('UPDATE merchant_whatsapp SET last_query=?,expires=? WHERE sender_key=? AND merchant_id=?',
      result.status==='needs_details'?merged.slice(-600):'',Date.now()+lifetime,key,store.id);

    if(result.status==='needs_details') {
      const required=result.required?.map(field=>labels[field]).filter(Boolean);
      return required?.length?'To check '+store.name+'’s catalog, please send '+required.join(' and ')+'.':'What product are you looking for at '+store.name+'?';
    }
    if(result.status==='ambiguous') return 'Several listings in '+store.name+'’s catalog match. Contact the store to confirm the fit.';
    const items=result.matches.filter(item=>publicUrl(item.productUrl)).slice(0,3);
    if(!items.length) return 'I couldn’t find a match in '+store.name+'’s catalog. Try another product name, model, size or color.';
    const heading='*'+store.name+' catalog*';
    let reply=heading;
    for(const item of items) {
      const price=item.currency&&Number.isFinite(item.price)?' · '+item.currency+' '+item.price:'';
      const stock=item.stock==='out_of_stock'?' · Out of stock':'';
      const line='\n• '+item.name.slice(0,110)+price+stock+'\n'+item.productUrl;
      if([...reply+line].length<=1500) reply+=line;
    }
    return reply===heading?heading+'\nView the store for the matching listings.':reply;
  };
}
