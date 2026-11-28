import twilio from 'twilio';

export function twilioSandbox({origin,raw,error,deliver}) {
  const sid=process.env.TWILIO_ACCOUNT_SID?.trim()||'';
  const token=process.env.TWILIO_AUTH_TOKEN?.trim()||'';
  const number=(process.env.TWILIO_WHATSAPP_NUMBER||'').trim()
    .replace(/^whatsapp:\s*/i,'').replace(/^\+/,'').replace(/[\s()-]/g,'');
  const setupIssues=[];
  if(!/^AC[a-f0-9]{32}$/i.test(sid)) setupIssues.push('TWILIO_ACCOUNT_SID must be an AC-prefixed Account SID');
  if(!token) setupIssues.push('TWILIO_AUTH_TOKEN is missing');
  if(!/^[1-9]\d{7,14}$/.test(number)) setupIssues.push('TWILIO_WHATSAPP_NUMBER must be the sandbox sender with its country code');
  const path='/webhooks/twilio/whatsapp';
  const sender='whatsapp:+'+number;

  async function send(phone,reply) {
    const response=await fetch('https://api.twilio.com/2010-04-01/Accounts/'+sid+'/Messages.json',{
      method:'POST',signal:AbortSignal.timeout(10000),
      headers:{Authorization:'Basic '+Buffer.from(sid+':'+token).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({From:sender,To:'whatsapp:+'+phone,Body:[...reply].slice(0,1500).join('')})
    });
    if(!response.ok) {
      const result=await response.json().catch(()=>null);
      const code=Number.isInteger(result?.code)?', code '+result.code:'';
      throw new Error('Twilio WhatsApp delivery failed (HTTP '+response.status+code+').');
    }
    console.info('Twilio accepted a WhatsApp reply.');
  }

  async function webhook(req,res,url) {
    if(req.method!=='POST') throw error(405,'Method unavailable.');
    if(url.search||!req.headers['content-type']?.startsWith('application/x-www-form-urlencoded')) throw error(400,'Unexpected webhook format.');
    const body=new URLSearchParams((await raw(req,16384)).toString('utf8'));
    const fields=Object.fromEntries([...new Set(body.keys())].map(key=>{
      const values=body.getAll(key);
      return [key,values.length===1?values[0]:values];
    }));
    const signature=req.headers['x-twilio-signature'];
    if(typeof signature!=='string'||!twilio.validateRequest(token,signature,origin+path,fields)) {
      console.warn('Twilio WhatsApp webhook rejected: invalid signature.');
      throw error(403,'Invalid signature.');
    }
    if(fields.AccountSid!==sid||fields.To!==sender) throw error(403,'Unexpected Twilio account or recipient.');
    const from=typeof fields.From==='string'&&/^whatsapp:\+\d{8,15}$/.test(fields.From)?fields.From.slice(10):null;
    if(!from||typeof fields.MessageSid!=='string'||!/^SM[a-f0-9]{32}$/i.test(fields.MessageSid)) throw error(400,'Unexpected sender or message identifier.');

    // Acknowledge promptly so hosted model failover can run past Twilio’s webhook timeout.
    res.writeHead(200,{'Content-Type':'text/xml; charset=utf-8'});
    res.end('<Response/>');
    const id='twilio:'+fields.MessageSid;
    try {
      await deliver({id,phone:from,body:fields.Body},send);
    } catch(reason) {
      // Show delivery errors without logging tokens, phone numbers, or message bodies.
      if(reason.message?.startsWith('Twilio WhatsApp delivery failed')) console.error(reason.message);
      else if(reason.status!==409) console.error('Twilio WhatsApp processing failed.');
    }
  }
  return {setupIssues,number,webhook};
}
