import {parse} from 'csv-parse/sync';

const required = ['sku','product_name','part_type','product_url'];
const dimensions = ['length_mm','width_mm','height_mm'];
const optional = [...dimensions,'aliases','image_url','compatible_models','match_mode','sizes','audience','color','tags'];
const key = value => value.normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
const list = value => value ? [...new Set(value.split('|').map(item => item.trim()).filter(Boolean))] : [];
export const httpError = (status,message) => Object.assign(new Error(message),{status});
export function clean(value, max) {
  return typeof value === 'string' && value.trim().length <= max ? value.trim() : '';
}
export function publicUrl(value) {
  if(typeof value!=='string') return null;
  try {
    const url = new URL(value);
    const local = ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
    if (!url.username && !url.password && (url.protocol==='https:' || (local && url.protocol==='http:'))) return url;
  } catch {}
  return null;
}

export function catalogFromCsv(csv) {
  let records;
  try { records=parse(csv,{bom:true,skip_empty_lines:true,trim:true,max_record_size:8192}); }
  catch (error) { throw httpError(400,'Invalid CSV'+(error.lines ? ' near line '+error.lines : '')+'. Check quotes and column counts.'); }
  const [fields,...rows]=records;
  if (!fields || !required.every(field=>fields.includes(field)) ||
      new Set(fields).size!==fields.length || fields.some(field=>![...required,...optional].includes(field))) {
    throw httpError(400,'Use these required CSV headers: '+required.join(', ')+'. Optional: '+optional.join(', ')+'.');
  }
  if (!rows.length || rows.length>1000) throw httpError(400,'Upload between 1 and 1,000 catalog rows.');
  const seen=new Set();
  const errors=[];
  const parts=rows.map((values,index)=>{
    const row=Object.fromEntries(fields.map((field,column)=>[field,values[column]?.trim() || '']));
    const fail=message=>errors.push({record:index+2,message});
    if(required.some(field=>!row[field])) fail('Every required field must have a value.');
    if(!clean(row.sku,100)||!clean(row.product_name,200)||!clean(row.part_type,80)) fail('SKU, product name, or part type is missing or too long.');
    const sku=key(row.sku);
    if(seen.has(sku)) fail('SKU must be unique.');
    seen.add(sku);
    const models=list(row.compatible_models);
    const mode=row.match_mode || 'compatibility';
    if(!['compatibility','recommendation'].includes(mode)) fail('Match mode must be compatibility or recommendation.');
    const preferences={sizes:list(row.sizes),audience:list(row.audience),color:row.color||'',tags:list(row.tags)};
    if(Object.values(preferences).flat().some(value=>value.length>100)) fail('Product attributes must be at most 100 characters each.');
    const aliases=list(row.aliases);
    if((mode==='compatibility'&&!models.length)||models.length>50||models.some(model=>!clean(model,100))) fail('Enter 1–50 compatible model codes separated by |.');
    if(aliases.length>20||aliases.some(alias=>!clean(alias,80))) fail('Enter up to 20 aliases separated by |.');
    const productUrl=publicUrl(row.product_url);
    const imageUrl=row.image_url ? publicUrl(row.image_url) : null;
    if(!productUrl || (row.image_url&&!imageUrl)) fail('Product and image URLs must be HTTPS (HTTP localhost is allowed).');
    const size={};
    for(const field of dimensions) {
      if(!row[field]) continue;
      const value=Number(row[field]);
      if(!/^\d+(?:\.\d+)?$/.test(row[field]) || !Number.isFinite(value) || value<=0 || value>20000) {
        fail(field+' must be a positive measurement in millimetres.');
      } else size[field]=value;
    }
    return {sku:row.sku,name:row.product_name,partType:row.part_type,mode,preferences,models,aliases,size,productUrl:productUrl?.href,imageUrl:imageUrl?.href};
  });
  if(errors.length) throw Object.assign(httpError(400,'Fix the catalog records before importing.'),{details:errors.slice(0,30)});
  return parts;
}

export function matchPart(catalog,input,observation) {
  catalog=catalog.filter(item=>item.mode!=='recommendation');
  const supportedPartTypes=[...new Set(catalog.map(item=>item.partType))];
  const partType=clean(input.partType,80);
  const model=clean(input.model,100);
  const size={};
  for(const field of dimensions) {
    if(input[field]===undefined) continue;
    if(typeof input[field]!=='number'||!Number.isFinite(input[field])||input[field]<=0||input[field]>20000) {
      throw httpError(400,field+' must be a positive number in millimetres.');
    }
    size[field]=input[field];
  }
  const base={matches:[],supportedPartTypes};
  if(observation) base.observation=observation;
  if(!partType||!model) return {...base,status:'needs_details',required:[...(!partType?['partType']:[]),...(!model?['model']:[])]};
  const candidates=catalog.filter(item=>
    [item.partType,...item.aliases].some(value=>key(value)===key(partType)) &&
    item.models.some(value=>key(value)===key(model)) &&
    Object.entries(size).every(([field,value])=>item.size[field]===value)
  );
  if(!candidates.length) return {...base,status:'no_match'};
  if(candidates.length>1) {
    const missing=dimensions.filter(field=>size[field]===undefined &&
      new Set(candidates.map(item=>item.size[field])).size>1);
    return {...base,status:missing.length?'needs_details':'ambiguous',required:missing};
  }
  const [item]=candidates;
  return {...base,status:'matched',matches:[{sku:item.sku,name:item.name,partType:item.partType,
    productUrl:item.productUrl,imageUrl:item.imageUrl,size:item.size,
    evidence:{source:'merchant_catalog',model:item.models.find(value=>key(value)===key(model))}
  }]};
}

export async function inspectPhoto(photo,supportedPartTypes,env) {
  if(typeof photo!=='string') throw httpError(400,'Use a JPEG, PNG or WebP data URL.');
  const match=photo.match(/^data:image\/(jpeg|png|webp);base64,([a-z\d+/]+={0,2})$/i);
  if(!match || match[2].length%4!==0) throw httpError(400,'Use a JPEG, PNG or WebP data URL.');
  const bytes=Buffer.from(match[2],'base64');
  const kind=match[1].toLowerCase();
  const valid=kind==='jpeg'?bytes.subarray(0,3).equals(Buffer.from([255,216,255])):
    kind==='png'?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):
    bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
  if(!valid) throw httpError(400,'The photo data does not match its image format.');
  if(bytes.length>2*1024*1024) throw httpError(413,'Resize the photo to 2 MB or less.');
  if(!env.HF_TOKEN||!env.HF_PART_VISION_MODEL) throw httpError(503,'Photo analysis is unavailable. Enter the part and model manually.');
  let result;
  try {
    const response=await fetch('https://router.huggingface.co/v1/chat/completions',{
      method:'POST',signal:AbortSignal.timeout(25000),
      headers:{Authorization:'Bearer '+env.HF_TOKEN,'Content-Type':'application/json'},
      body:JSON.stringify({model:env.HF_PART_VISION_MODEL,max_tokens:180,messages:[
        {role:'system',content:'You inspect product photos for visible repair clues. Return JSON only with partType, modelHint, and observation. Choose a partType only from the provided list or return null. Use a modelHint only when a model label is clearly visible, otherwise return null. Do not infer measurements, confirm compatibility, or suggest products.'},
        {role:'user',content:[{type:'text',text:JSON.stringify({supportedPartTypes})},{type:'image_url',image_url:{url:photo}}]}
      ]})
    });
    if(!response.ok) throw Error('Provider rejected request');
    const body=await response.json();
    const content=body.choices?.[0]?.message?.content;
    result=JSON.parse(content.trim().replace(/^\x60\x60\x60(?:json)?\s*|\s*\x60\x60\x60$/g,''));
  } catch { throw httpError(503,'Photo analysis is unavailable. Enter the part and model manually.'); }
  return {
    suggestedPartType:supportedPartTypes.find(type=>type===result?.partType)||null,
    modelHint:clean(result?.modelHint,100)||null,
    description:clean(result?.observation,300)||null
  };
}


const shopperFields=['sizes','audience','color'];
const tokenize=value=>key(value).match(/[\p{L}\p{N}]+/gu)||[];
const filler=new Set(['a','an','the','i','am','looking','for','want','need','show','me','with','in','some','please','to']);
const values=(item,field)=>[item.preferences?.[field]||[]].flat().filter(Boolean);

export function recommendationFilters(catalog) {
  const products=catalog.filter(item=>item.mode==='recommendation');
  return Object.fromEntries(shopperFields.map(field=>[field,
    [...new Set(products.flatMap(item=>values(item,field)))].sort().slice(0,100)
  ]));
}

export function recommendProducts(catalog,input) {
  const products=catalog.filter(item=>item.mode==='recommendation');
  const query=clean(input.query,250);
  const terms=[...new Set(tokenize(query).filter(term=>!filler.has(term)))];
  const filters={sizes:clean(input.size,100),audience:clean(input.audience,100),color:clean(input.color,100)};
  if(!terms.length&&!Object.values(filters).some(Boolean)) return {status:'needs_details',matches:[]};
  const matches=products.flatMap(item=>{
    if(shopperFields.some(field=>filters[field]&&!values(item,field).some(value=>key(value)===key(filters[field])))) return [];
    const primary=new Set(tokenize([item.name,item.partType,...item.aliases].join(' ')));
    const secondary=new Set(tokenize([...shopperFields.flatMap(field=>values(item,field)),...values(item,'tags')].join(' ')));
    const weights=terms.map(term=>primary.has(term)?3:secondary.has(term)?2:0);
    if(terms.length&&!weights.some(Boolean)) return [];
    return [{item,score:weights.reduce((sum,weight)=>sum+weight,0)}];
  }).sort((a,b)=>b.score-a.score||a.item.name.localeCompare(b.item.name)).slice(0,8)
    .map(({item})=>({sku:item.sku,name:item.name,partType:item.partType,productUrl:item.productUrl,imageUrl:item.imageUrl,preferences:item.preferences}));
  return {status:matches.length?'recommended':'no_match',matches};
}
