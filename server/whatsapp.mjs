import {createHmac,timingSafeEqual} from 'node:crypto';
import {rupees} from '../dist/catalog.js';
import {clean,hostedStylistConfigured} from './stylist.mjs';
import {twilioSandbox} from './twilio-whatsapp.mjs';

export function whatsapp({origin,get,run,hash,secret,chat,raw,error,merchantReply}) {
  const env=process.env;
  const sandbox=twilioSandbox({origin,raw,error,deliver});
  const transport=env.WHATSAPP_TRANSPORT||(sandbox.ready?'twilio':'meta');
  const metaReady=Boolean(env.WHATSAPP_TOKEN&&/^\d+$/.test(env.WHATSAPP_PHONE_ID||'')&&
    env.WHATSAPP_APP_SECRET&&env.WHATSAPP_VERIFY_TOKEN&&/^v\d+\.0$/.test(env.WHATSAPP_GRAPH_VERSION||'')&&/^\d{8,15}$/.test(env.WHATSAPP_NUMBER||''));
  const ready=Boolean(origin.startsWith('https:')&&
    (transport==='twilio'?sandbox.ready:transport==='meta'&&metaReady&&hostedStylistConfigured()));
  const processing=new Set();
  const merchantLink=id=>ready&&transport==='twilio'?'https://wa.me/'+sandbox.number+'?text='+encodeURIComponent('STORE '+id):null;

  async function link(user) {
    if(!ready) throw error(503,'WhatsApp is unavailable.');
    const code=secret();
    await run('UPDATE users SET code=?,expires=? WHERE id=?',hash(code),Date.now()+600000,user.id);
    const number=transport==='twilio'?sandbox.number:env.WHATSAPP_NUMBER;
    return 'https://wa.me/'+number+'?text='+encodeURIComponent('LINK '+code);
  }
  async function replyTo(message,phone,bsuid) {
    const body=clean(message.text?.body,1200);
    if(transport==='twilio'&&phone&&merchantReply) {
      const reply=await merchantReply(phone,body);
      if(reply!==null) return reply;
    }
    const code=body.match(/^LINK ([a-f0-9]{48})$/i);
    const [byIdentity,byPhone]=await Promise.all([
      bsuid?get('SELECT * FROM users WHERE whatsapp_user_id=?',bsuid):null,
      phone?get('SELECT * FROM users WHERE phone=?',phone):null
    ]);
    if((byIdentity&&byPhone&&byIdentity.id!==byPhone.id)||
      (bsuid&&byPhone?.whatsapp_user_id&&byPhone.whatsapp_user_id!==bsuid)) {
      console.warn('WhatsApp linking blocked: conflicting sender identifiers.');
      return 'This WhatsApp account conflicts with an existing connection. Disconnect WhatsApp in your Afterform profile before linking again.';
    }
    const user=byIdentity||byPhone;
    if(code) {
      const digest=hash(code[1].toLowerCase());
      const owner=await get('SELECT id FROM users WHERE code=? AND expires>?',digest,Date.now());
      if(!owner||(user&&user.id!==owner.id)) {
        console.warn('WhatsApp link rejected: expired or replaced code, or sender already linked.');
        return 'That code expired or this sender is already linked. Manage the connection in your Afterform style profile.';
      }
      const linked=await run('UPDATE users SET phone=?,whatsapp_user_id=?,code=NULL,expires=NULL,revision=revision+1 WHERE id=? AND code=? AND expires>?',phone,bsuid,owner.id,digest,Date.now());
      if(!linked.changes) return 'This link expired. Generate a fresh link in your Afterform style profile.';
      console.info('WhatsApp link confirmed.');
      return 'Your Afterform stylist is connected. Tell me what you’re dressing for in your own words. Send STOP to disconnect.';
    }
    if(/^stop$/i.test(body)) {
      if(user) await run('UPDATE users SET phone=NULL,whatsapp_user_id=NULL,code=NULL,revision=revision+1 WHERE id=? AND revision=?',user.id,user.revision);
      return 'WhatsApp styling disconnected.';
    }
    if(!user) return 'Open your Afterform style profile and link WhatsApp to start chatting with your stylist.';
    if(!body) return 'Send a text message describing the outfit or piece you want to style.';
    const turn=await chat(user,body);
    return turn.reply+turn.items.map(item=>'\n• '+item.name+' ('+item.color+') · '+rupees(item.price)).join('')+
      (turn.noMatch?'\nNo catalog look fits those filters right now.':'')+
      (turn.link?'\nReview your order on Afterform: '+turn.link:'');
  }
  async function deliver(message,send,onChatFailure) {
    const phone=typeof message.from==='string'&&/^\d{8,15}$/.test(message.from)?message.from:null;
    const bsuid=typeof message.from_user_id==='string'&&/^[A-Z]{2}\.[A-Za-z0-9_-]{1,120}$/.test(message.from_user_id)?message.from_user_id:null;
    const id=message.id;
    if((!phone&&!bsuid)||typeof id!=='string') {
      console.warn('WhatsApp message skipped: no supported sender or message identifier.');
      return;
    }
    if(processing.has(id)) return;
    processing.add(id);
    try {
      const previous=await get('SELECT reply,sent FROM inbound WHERE id=?',id);
      if(previous?.sent) return;
      let reply=previous?.reply;
      if(!previous) {
        try { reply=await replyTo(message,phone,bsuid); }
        catch(reason) {
          if(!onChatFailure) throw reason;
          console.warn('WhatsApp stylist could not generate a reply.');
          reply=onChatFailure;
        }
      }
      if(!previous) {
        await run('DELETE FROM inbound WHERE created < ?',Math.floor(Date.now()/1000)-604800);
        await run('INSERT INTO inbound(id,reply) VALUES (?,?)',id,reply);
      }
      await send(phone,bsuid,reply);
      await run('UPDATE inbound SET sent=1 WHERE id=?',id);
    } finally { processing.delete(id); }
  }
  async function sendMeta(phone,bsuid,reply) {
    const response=await fetch('https://graph.facebook.com/'+env.WHATSAPP_GRAPH_VERSION+'/'+env.WHATSAPP_PHONE_ID+'/messages',{
        method:'POST',signal:AbortSignal.timeout(10000),
        headers:{Authorization:'Bearer '+env.WHATSAPP_TOKEN,'Content-Type':'application/json'},
        body:JSON.stringify({messaging_product:'whatsapp',...(phone?{to:phone}:{recipient:bsuid}),type:'text',text:{body:reply,preview_url:false}})
      });
      if(!response.ok) throw new Error('WhatsApp delivery failed ('+response.status+').');
  }
  async function webhook(req,res,url) {
    if(!ready) throw error(503,'WhatsApp is unavailable.');
    if(url.pathname===sandbox.path&&transport==='twilio') return sandbox.webhook(req,res,url);
    if(url.pathname!=='/webhooks/whatsapp'||transport!=='meta') throw error(404,'WhatsApp webhook is inactive.');
    if(req.method==='GET') {
      if(url.searchParams.get('hub.mode')!=='subscribe'||url.searchParams.get('hub.verify_token')!==env.WHATSAPP_VERIFY_TOKEN) throw error(403,'Verification failed.');
      return res.end(url.searchParams.get('hub.challenge')||'');
    }
    if(req.method!=='POST') throw error(405,'Method unavailable.');
    const payload=await raw(req,1048576);
    const signature=req.headers['x-hub-signature-256']||'';
    const expected='sha256='+createHmac('sha256',env.WHATSAPP_APP_SECRET).update(payload).digest('hex');
    if(!/^sha256=[a-f0-9]{64}$/.test(signature)||!timingSafeEqual(Buffer.from(signature),Buffer.from(expected))) {
      console.warn('WhatsApp webhook rejected: invalid signature.');
      throw error(403,'Invalid signature.');
    }
    for(const entry of JSON.parse(payload).entry||[]) {
      for(const {value} of entry.changes||[]) {
        if(value?.metadata?.phone_number_id!==env.WHATSAPP_PHONE_ID) {
          if(value?.messages?.length) console.warn('WhatsApp webhook skipped: Phone Number ID does not match.');
          continue;
        }
        for(const message of value.messages||[]) await deliver(message,sendMeta);
      }
    }
    res.end('OK');
  }
  return {ready,link,webhook,merchantLink};
}
