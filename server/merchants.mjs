import {randomBytes} from 'node:crypto';
import {catalogFromCsv,clean,httpError,inspectPhoto,photoAnalysisAvailable,matchPart,recommendProducts,recommendationFilters,publicUrl} from './part-matching.mjs';

export function merchantBackend({origin,raw,json,limit,db,env,whatsappLink}) {
  const {get,all,run}=db;
  const clients=(req)=>req.socket.remoteAddress || 'unknown';
  async function body(req,max=16384) {
    if(!req.headers['content-type']?.toLowerCase().startsWith('application/json')) throw httpError(415,'Send application/json.');
    const payload=await raw(req,max);
    let input;
    try { input=JSON.parse(payload); } catch { throw httpError(400,'Invalid JSON.'); }
    if(!input||Array.isArray(input)||typeof input!=='object') throw httpError(400,'Send a JSON object.');
    return input;
  }
  const config=row=>({id:row.id,name:row.name,websiteOrigin:row.website_origin,label:row.label,color:row.color,
    placement:row.placement,icon:row.icon,enabled:Boolean(row.enabled)});
  function view(row) {
    return {...config(row),catalogSize:JSON.parse(row.catalog).length,lastWidgetLoadAt:row.last_seen ? new Date(Number(row.last_seen)).toISOString() : null,
      endpoints:{config:origin+'/api/widget/'+row.id+'/config',match:origin+'/api/widget/'+row.id+'/match',
        loaded:origin+'/api/widget/'+row.id+'/loaded'}};
  }
  function settings(input,existing={}) {
    const name=clean(input.name ?? existing.name,100);
    const website=publicUrl(input.websiteOrigin ?? existing.website_origin);
    const label=clean(input.label ?? existing.label ?? 'Find the right item',60);
    const color=input.color ?? existing.color ?? '#752f49';
    const placement=input.placement ?? existing.placement ?? 'bottom-right';
    const icon=input.icon ?? existing.icon ?? 'scan';
    const enabled=input.enabled ?? (existing.enabled===undefined ? true : Boolean(existing.enabled));
    if(!name||!website||website.href!==website.origin+'/'||!label||typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color)||
       !['bottom-left','bottom-right'].includes(placement)||!['scan','search','spark'].includes(icon)||typeof enabled!=='boolean') {
      throw httpError(400,'Supply a store name, an exact website origin, a button label, a six-digit hex color, a valid placement, and an available icon.');
    }
    return [name,website.origin,label,color,placement,Number(enabled),icon];
  }

  async function admin(req,res,path,user) {
    if(!user) throw httpError(401,'Sign in to manage a store.');
    if(!['GET','POST','PATCH','PUT'].includes(req.method)) throw httpError(405,'Method unavailable.');
    if(req.method!=='GET' && req.headers.origin!==origin) throw httpError(403,'Open the merchant dashboard on the service origin.');
    limit('merchant:'+user.id,60);
    if(path==='/api/merchants') {
      if(req.method==='GET') return json(res,200,{merchants:(await all('SELECT * FROM merchants WHERE owner_id=? ORDER BY name',user.id)).map(view)});
      if(req.method!=='POST') throw httpError(405,'Method unavailable.');
      const values=settings(await body(req));
      const id=randomBytes(12).toString('hex');
      await run('INSERT INTO merchants (id,owner_id,name,website_origin,label,color,placement,enabled,icon) VALUES (?,?,?,?,?,?,?,?,?)',id,user.id,...values);
      return json(res,201,{merchant:view(await get('SELECT * FROM merchants WHERE id=?',id))});
    }
    const route=path.match(/^\/api\/merchants\/([a-f0-9]{24})(?:\/(catalog))?$/);
    const row=route && await get('SELECT * FROM merchants WHERE id=? AND owner_id=?',route[1],user.id);
    if(!row) throw httpError(404,'Store unavailable.');
    if(route[2]==='catalog') {
      if(req.method==='GET') return json(res,200,{parts:JSON.parse(row.catalog)});
      if(req.method!=='PUT') throw httpError(405,'Method unavailable.');
      if(!req.headers['content-type']?.toLowerCase().startsWith('text/csv')) throw httpError(415,'Upload the CSV as text/csv.');
      const parts=catalogFromCsv((await raw(req,512*1024)).toString('utf8'));
      await run('UPDATE merchants SET catalog=? WHERE id=? AND owner_id=?',JSON.stringify(parts),row.id,user.id);
      return json(res,200,{count:parts.length});
    }
    if(req.method==='GET') return json(res,200,{merchant:view(row)});
    if(req.method!=='PATCH') throw httpError(405,'Method unavailable.');
    const values=settings(await body(req),row);
    await run('UPDATE merchants SET name=?,website_origin=?,label=?,color=?,placement=?,enabled=?,icon=?,last_seen=CASE WHEN website_origin=? THEN last_seen ELSE NULL END WHERE id=? AND owner_id=?',
      ...values,values[1],row.id,user.id);
    return json(res,200,{merchant:view(await get('SELECT * FROM merchants WHERE id=?',row.id))});
  }

  async function widget(req,res,path) {
    const route=path.match(/^\/api\/widget\/([a-f0-9]{24})\/(config|match|loaded)$/);
    const row=route && await get('SELECT * FROM merchants WHERE id=? AND enabled=1',route[1]);
    if(!row) throw httpError(404,'Widget unavailable.');
    const requestOrigin=req.headers.origin;
    const action=route[2];
    if(requestOrigin && requestOrigin!==origin && requestOrigin!==row.website_origin) throw httpError(403,'This origin is not registered for the widget.');
    if(requestOrigin) {
      res.setHeader('Access-Control-Allow-Origin',requestOrigin);
      res.setHeader('Vary','Origin');
    }
    if(req.method==='OPTIONS' && requestOrigin) {
      res.writeHead(204,{'Access-Control-Allow-Methods':action==='config'?'GET':'POST','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'});
      return res.end();
    }
    if(action==='config' && req.method==='GET') {
      const catalog=JSON.parse(row.catalog);
      return json(res,200,{widget:config(row),photoAnalysis:photoAnalysisAvailable(env),
        finishSearch:catalog.some(item=>item.preferences?.tags?.includes('photo finish')),
        modes:[...new Set(catalog.map(item=>item.mode||'compatibility'))],filters:recommendationFilters(catalog),
        whatsappUrl:catalog.length?whatsappLink?.(row.id)||null:null});
    }
    if(action==='config'||req.method!=='POST') throw httpError(405,'Method unavailable.');
    if(!requestOrigin) throw httpError(403,'Open the widget from the registered storefront or service preview.');
    if(action==='loaded') {
      if(requestOrigin!==row.website_origin) throw httpError(403,'Open the widget on the registered storefront.');
      limit('widget-loaded:'+row.id+':'+clients(req),20);
      await run('UPDATE merchants SET last_seen=? WHERE id=? AND website_origin=?',Date.now(),row.id,requestOrigin);
      return json(res,200,{ok:true});
    }
    limit('widget-match:'+row.id+':'+clients(req),30);
    const data=await body(req,3*1024*1024);
    const catalog=JSON.parse(row.catalog);
    if(!catalog.length) return json(res,200,{status:'catalog_unavailable',matches:[]});
    if(data.intent==='recommendation'&&data.photo===undefined) return json(res,200,recommendProducts(catalog,data));
    if(data.photo!==undefined) {
      limit('widget-vision:'+row.id,10);
      limit('widget-vision-global',30);
      const scoped=catalog.filter(item=>data.intent==='recommendation'?item.mode==='recommendation':item.mode!=='recommendation');
      const supported=[...new Set(scoped.map(item=>item.partType))].slice(0,100);
      const observation=await inspectPhoto(data.photo,supported,env);
      if(data.intent==='recommendation') return json(res,200,{status:'needs_details',observation,matches:[]});
      return json(res,200,matchPart(catalog,{...data,partType:undefined,model:undefined},observation));
    }
    return json(res,200,matchPart(catalog,data));
  }
  return {admin,widget};
}
