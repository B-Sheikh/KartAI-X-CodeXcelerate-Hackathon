import {createServer} from 'node:http';
import {createHash, randomBytes, scrypt, timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {openDatabase} from './database.mjs';
import {createReadStream, statSync} from 'node:fs';
import {resolve, extname, sep} from 'node:path';
import {stylist, reviseLook, clean, hostedStylistConfigured} from './stylist.mjs';
import {whatsapp} from './whatsapp.mjs';
import {photoTransfer} from './photo-transfer.mjs';
import {merchantBackend} from './merchants.mjs';
import {merchantWhatsApp} from './merchant-whatsapp.mjs';

const env = process.env;
const port = Number(env.PORT || 4176);
const origin = new URL(env.PUBLIC_URL || env.RENDER_EXTERNAL_URL || 'http://localhost:'+port).origin;
if (env.NODE_ENV === 'production' && !origin.startsWith('https:')) throw new Error('Set PUBLIC_URL to your HTTPS origin.');
const db=await openDatabase(env);
const {get,run}=db;
const secret = () => randomBytes(24).toString('hex');
const hash = value => createHash('sha256').update(value).digest('hex');
const derive = promisify(scrypt);
const error = (status,message) => Object.assign(new Error(message),{status});
const cookie = (token,age) => 'afterform_session='+token+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+age+(origin.startsWith('https:')?'; Secure':'');
const limits = new Map();
const active = new Set();

function limit(key,max) {
  const count=(limits.get(key)||0)+1;
  if(count>max) throw error(429,'Too many requests. Try again in a minute.');
  limits.set(key,count);
}
setInterval(()=>limits.clear(),60000).unref();

async function raw(req,max=16384) {
  const chunks=[];
  let size=0;
  for await(const chunk of req) {
    size+=chunk.length;
    if(size>max) throw error(413,'Request too large.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
function json(res,status,body,headers={}) {
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});
  res.end(JSON.stringify(body));
}
function view(user) {
  return {username:user.username,profile:JSON.parse(user.profile),history:JSON.parse(user.history),linked:Boolean(user.phone||user.whatsapp_user_id),whatsapp:wa.ready,hosted:hostedStylistConfigured()};
}
async function chat(user,message) {
  if(active.has(user.id)) throw error(409,'Your stylist is still answering.');
  limit('chat:'+user.id,6);
  limit('chat-global',30);
  active.add(user.id);
  try {
    const history=JSON.parse(user.history);
    const result=await stylist(message,JSON.parse(user.profile),history);
    const items=result.items.map(({id,name,color,price})=>({id,name,color,price}));
    const ids=items.length?items.map(item=>item.id):JSON.parse(user.items);
    const link=result.order?origin+(ids.length?'/?look='+ids.join(','):'#shop')+(ids.length?'#shop':''):'';
    const turn={message,reply:result.reply,items,link,noMatch:result.noMatch};
    const updated=await run('UPDATE users SET history=?, items=? WHERE id=? AND revision=?',
      JSON.stringify([...history,turn].slice(-12)),JSON.stringify(ids),user.id,user.revision);
    if(!updated.changes) throw error(409,'Your chat settings changed. Please send the message again.');
    return turn;
  } finally { active.delete(user.id); }
}
const wa=whatsapp({origin,get,run,hash,secret,chat,raw,error,merchantReply:merchantWhatsApp({get,run,limit,env})});
const transfer=photoTransfer({origin,raw,json,error,limit});
const merchants=merchantBackend({origin,raw,json,limit,db,env,whatsappLink:wa.merchantLink});

async function authenticate(req,res,path,data,sessionHash) {
  limit('auth:'+req.socket.remoteAddress,20);
  const username=clean(data.username,32).toLowerCase();
  const password=data.password;
  if(!/^[a-z0-9_.-]{3,32}$/.test(username)||typeof password!=='string'||password.length<12||password.length>128) {
    throw error(400,'Use a 3–32 character username and a password of 12–128 characters.');
  }
  let account=await get('SELECT * FROM users WHERE username=?',username);
  const salt=account?.password.split(':')[0]||secret();
  const digest=(await derive(password,salt,64)).toString('hex');
  if(path==='/api/register') {
    const created=await run('INSERT INTO users (username,password) VALUES (?,?) ON CONFLICT(username) DO NOTHING',username,salt+':'+digest);
    if(!created.changes) throw error(409,'That username is in use.');
    account=await get('SELECT * FROM users WHERE username=?',username);
  } else if(!account||!timingSafeEqual(Buffer.from(digest),Buffer.from(account.password.split(':')[1]))) {
    throw error(401,'Username or password is incorrect.');
  }
  const token=secret();
  const age=30*86400;
  await run('DELETE FROM sessions WHERE token=? OR expires < ?',sessionHash,Date.now());
  await run('INSERT INTO sessions VALUES (?,?,?)',hash(token),account.id,Date.now()+age*1000);
  json(res,200,{user:view(account)},{'Set-Cookie':cookie(token,age)});
}
const root=resolve('dist');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain','.csv':'text/csv; charset=utf-8'};
const server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'");
  try {
    const url=new URL(req.url,origin);
    const path=url.pathname;
    if(path==='/grain-gauge.html'&&origin==='http://localhost:4180') {
      res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' http://localhost:4176; connect-src 'self' http://localhost:4176; img-src 'self' http://localhost:4176 blob: data:; style-src 'self' 'unsafe-inline' http://localhost:4176; frame-ancestors 'none'");
    }
    if(path==='/webhooks/whatsapp'||path==='/webhooks/twilio/whatsapp') return await wa.webhook(req,res,url);
    if(path.startsWith('/api/photo-transfer/')) return await transfer(req,res,path);
    if(path.startsWith('/api/widget/')) return await merchants.widget(req,res,path);
    if(!path.startsWith('/api/')) {
      if(!['GET','HEAD'].includes(req.method)) throw error(405,'Method unavailable.');
      const target=resolve(root,'.'+decodeURIComponent(path==='/'?'/index.html':path));
      const type=mime[extname(target)];
      if(!target.startsWith(root+sep)||!type||!statSync(target,{throwIfNoEntry:false})?.isFile()) throw error(404,'Page unavailable.');
      res.writeHead(200,{'Content-Type':type});
      if(req.method==='HEAD') return res.end();
      const stream=createReadStream(target);
      stream.on('error',()=>res.destroy());
      return stream.pipe(res);
    }
    const session=(req.headers.cookie||'').match(/(?:^|;\s*)afterform_session=([a-f0-9]{48})(?:;|$)/)?.[1];
    const sessionHash=session?hash(session):'';
    const user=session?await get('SELECT users.* FROM sessions JOIN users ON users.id=sessions.user_id WHERE token=? AND sessions.expires>?',sessionHash,Date.now()):null;
    if(path==='/api/merchants'||path.startsWith('/api/merchants/')) return await merchants.admin(req,res,path,user);
    if(req.method==='GET'&&path==='/api/session') return json(res,200,{user:user?view(user):null});
    if(req.method!=='POST') throw error(405,'Method unavailable.');
    if(req.headers.origin!==origin||!req.headers['content-type']?.startsWith('application/json')) throw error(403,'Use the Afterform website.');
    const payload=await raw(req,path==='/api/revise-look'?32768:16384);
    let data;
    try { data=JSON.parse(payload); } catch { throw error(400,'Invalid request.'); }
    if(!data||Array.isArray(data)||typeof data!=='object') throw error(400,'Invalid request.');
    if(path==='/api/register'||path==='/api/login') return await authenticate(req,res,path,data,sessionHash);
    if(!user) throw error(401,'Sign in to continue.');
    switch(path) {
      case '/api/logout':
        await run('DELETE FROM sessions WHERE token=? OR expires < ?',sessionHash,Date.now());
        return json(res,200,{user:null},{'Set-Cookie':cookie('',0)});
      case '/api/profile': {
        const profile={};
        for(const field of ['name','language','wardrobe','size','shoeSize','preferences']) profile[field]=clean(data[field],field==='preferences'?350:70);
        await run('UPDATE users SET profile=?, revision=revision+1 WHERE id=?',JSON.stringify(profile),user.id);
        return json(res,200,{user:view({...user,profile:JSON.stringify(profile)})});
      }
      case '/api/clear':
        await run("UPDATE users SET history='[]',items='[]',revision=revision+1 WHERE id=?",user.id);
        return json(res,200,{user:view({...user,history:'[]'})});
      case '/api/unlink':
        await run('UPDATE users SET phone=NULL,whatsapp_user_id=NULL,code=NULL,revision=revision+1 WHERE id=?',user.id);
        return json(res,200,{user:view({...user,phone:null,whatsapp_user_id:null})});
      case '/api/link':
        limit('link:'+user.id,5);
        return json(res,200,{url:await wa.link(user)});
      case '/api/revise-look': {
        if(!hostedStylistConfigured()) throw error(503,'The hosted stylist is unavailable.');
        const message=clean(data.message,500);
        if(!message) throw error(400,'Describe what you want to change.');
        limit('chat:'+user.id,6);
        limit('chat-global',30);
        const edit=await reviseLook({message,brief:clean(data.brief,750),budget:Number(data.budget)||0,
          slots:Array.isArray(data.slots)?data.slots.slice(0,6):[],
          history:Array.isArray(data.history)?data.history.slice(-4):[],profile:JSON.parse(user.profile)});
        return json(res,200,{edit});
      }
      case '/api/chat': {
        if(!hostedStylistConfigured()) throw error(503,'The hosted stylist is unavailable. You can still build looks on this page.');
        const message=clean(data.message,1200);
        if(!message) throw error(400,'Enter a styling question.');
        return json(res,200,{turn:await chat(user,message)});
      }
      default: throw error(404,'Page unavailable.');
    }
  } catch(reason) {
    if(!reason.status) console.error(reason.message);
    if(!res.headersSent) json(res,reason.status||503,{error:reason.status?reason.message:'The service is temporarily unavailable. Please try again.',details:reason.details});
  }
});
server.listen(port,env.HOST||'127.0.0.1',()=>console.log('Afterform listening on port '+port));
