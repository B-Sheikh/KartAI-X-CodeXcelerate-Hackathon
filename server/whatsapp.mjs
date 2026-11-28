import {rupees} from '../dist/catalog.js';
import {clean,hostedStylistConfigured} from './stylist.mjs';
import {twilioSandbox} from './twilio-whatsapp.mjs';

export function whatsapp({origin,get,run,hash,secret,chat,raw,error}) {
  const sandbox=twilioSandbox({origin,raw,error,deliver});
  const setupIssues=[...sandbox.setupIssues];
  if(!origin.startsWith('https:')) setupIssues.push('the public origin must use HTTPS');
  const ready=setupIssues.length===0;
  const processing=new Set();

  async function link(user) {
    if(!ready) throw error(503,'WhatsApp is unavailable.');
    const code=secret();
    await run('UPDATE users SET code=?,expires=? WHERE id=?',hash(code),Date.now()+600000,user.id);
    return 'https://wa.me/'+sandbox.number+'?text='+encodeURIComponent('LINK '+code);
  }

  async function replyTo(phone,message) {
    const body=clean(message,1200);
    const code=body.match(/^LINK ([a-f0-9]{48})$/i);
    const user=await get('SELECT * FROM users WHERE phone=?',phone);
    if(code) {
      const digest=hash(code[1].toLowerCase());
      const owner=await get('SELECT id FROM users WHERE code=? AND expires>?',digest,Date.now());
      if(!owner||(user&&user.id!==owner.id)) {
        console.warn('WhatsApp link rejected: expired or replaced code, or sender already linked.');
        return 'That code expired or this sender is already linked. Manage the connection in your Afterform style profile.';
      }
      const linked=await run('UPDATE users SET phone=?,code=NULL,expires=NULL,revision=revision+1 WHERE id=? AND code=? AND expires>?',phone,owner.id,digest,Date.now());
      if(!linked.changes) return 'This link expired. Generate a fresh link in your Afterform style profile.';
      console.info('WhatsApp link confirmed.');
      return 'Your Afterform stylist is connected. Tell me what you’re dressing for in your own words.';
    }
    if(/^stop$/i.test(body)) {
      if(user) await run('UPDATE users SET phone=NULL,code=NULL,revision=revision+1 WHERE id=? AND revision=?',user.id,user.revision);
      return 'WhatsApp styling disconnected.';
    }
    if(!user) return 'Open your Afterform style profile and link WhatsApp to start chatting with your stylist.';
    if(!body) return 'Send a text message describing the outfit or piece you want to style.';
    try {
      const turn=await chat(user,body);
      return turn.reply+turn.items.map(item=>'\n• '+item.name+' ('+item.color+') · '+rupees(item.price)).join('')+
        (turn.noMatch?'\nNo catalog look fits those filters right now.':'')+
        (turn.link?'\nReview your order on Afterform: '+turn.link:'');
    } catch {
      console.warn('WhatsApp stylist could not generate a reply.');
      return 'The stylist couldn’t reply just now. Please try sending your question again.';
    }
  }

  async function deliver({id,phone,body},send) {
    if(processing.has(id)) return;
    processing.add(id);
    try {
      const previous=await get('SELECT reply,sent FROM inbound WHERE id=?',id);
      if(previous?.sent) return;
      const reply=previous?.reply ?? await replyTo(phone,body);
      if(!previous) {
        await run('DELETE FROM inbound WHERE created < ?',Math.floor(Date.now()/1000)-604800);
        await run('INSERT INTO inbound(id,reply) VALUES (?,?)',id,reply);
      }
      await send(phone,reply);
      await run('UPDATE inbound SET sent=1 WHERE id=?',id);
    } finally { processing.delete(id); }
  }

  async function webhook(req,res,url) {
    if(!ready) throw error(503,'WhatsApp is unavailable.');
    return sandbox.webhook(req,res,url);
  }
  function logSetup() {
    if(!ready) console.warn('WhatsApp setup incomplete: '+setupIssues.join(' | '));
    else {
      console.info('Twilio WhatsApp webhook ready at '+origin+'/webhooks/twilio/whatsapp');
      if(!hostedStylistConfigured()) console.warn('WhatsApp linking is available; stylist replies need a configured AI provider.');
    }
  }
  return {ready,link,webhook,logSetup};
}
