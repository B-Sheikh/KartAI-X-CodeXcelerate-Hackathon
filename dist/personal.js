const root=document.querySelector('#personal-stylist');
const status=root.querySelector('[role="status"]');
const account=root.querySelector('.personal-account');
const chat=root.querySelector('.personal-chat');
const history=root.querySelector('.personal-history');
const profile=root.querySelector('.personal-profile');
let user=null;

async function api(path,data) {
  const response=await fetch('/api/'+path,data===undefined?{}:{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)
  });
  if(!response.headers.get('content-type')?.includes('application/json')) throw new Error('Start Afterform with its Node server to use personal styling.');
  const result=await response.json();
  if(!response.ok) throw new Error(result.error);
  return result;
}
function element(tag,content) {
  const node=document.createElement(tag);
  node.textContent=content;
  return node;
}
function productButton(item) {
  const button=element('button','View '+item.name+' ('+item.color+')');
  button.type='button';
  button.className='text-link';
  button.dataset.action='product';
  button.dataset.id=item.id;
  return button;
}
function drawHistory() {
  history.replaceChildren();
  for(const turn of user?.history||[]) {
    const block=element('li','');
    block.append(element('strong',turn.message),element('p',turn.reply));
    if(turn.noMatch) block.append(element('p','No catalog look fits those filters right now.'));
    for(const item of turn.items) {
      const line=element('p','');
      line.append(productButton(item),document.createTextNode(' · '+new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(item.price)));
      block.append(line);
    }
    if(turn.link) {
      const link=element('a','Review your order');
      link.href=turn.link;
      link.className='text-link';
      block.append(link);
    }
    history.append(block);
  }
  history.scrollTop=history.scrollHeight;
}
function draw(nextUser) {
  user=nextUser;
  account.hidden=Boolean(user);
  chat.hidden=!user;
  if(user) {
    for(const input of profile.elements) if(input.name) input.value=user.profile[input.name]||'';
    root.querySelector('[data-personal="link"]').hidden=!user.whatsapp||user.linked;
    root.querySelector('[data-personal="unlink"]').hidden=!user.linked;
    root.querySelector('[data-personal="session"]').hidden=!user.whatsapp;
    root.querySelector('.personal-whatsapp').textContent=user.linked?'WhatsApp connected':user.whatsapp?'Link WhatsApp to continue this chat there.':'WhatsApp is currently unavailable.';
    chat.querySelector('textarea').disabled=!user.hosted;
    chat.querySelector('button[type="submit"]').disabled=!user.hosted;
    chat.querySelector('.personal-ai-status').hidden=user.hosted;
  }
  root.querySelector('.personal-link').hidden=true;
  drawHistory();
}
async function action(control,work) {
  control.disabled=true;
  status.textContent='';
  try { await work(); } catch(error) { status.textContent=error.message; }
  finally { control.disabled=false; }
}
account.addEventListener('submit',event=>{
  event.preventDefault();
  const button=event.submitter;
  action(button,async()=>{
    const result=await api(button.value,Object.fromEntries(new FormData(account)));
    account.reset();
    draw(result.user);
    status.textContent=button.value==='register'?'Account created. Add your preferences or start chatting.':'Signed in.';
  });
});
profile.addEventListener('submit',event=>{
  event.preventDefault();
  action(event.submitter,async()=>{
    draw((await api('profile',Object.fromEntries(new FormData(profile)))).user);
    status.textContent='Style preferences saved.';
  });
});
chat.querySelector('.personal-message').addEventListener('submit',event=>{
  event.preventDefault();
  const input=event.target.elements.message;
  const username=user.username;
  action(event.submitter,async()=>{
    status.textContent='Your stylist is thinking…';
    const {turn}=await api('chat',{message:input.value});
    if(user?.username!==username) return;
    user.history=[...user.history,turn].slice(-12);
    input.value='';
    drawHistory();
    status.textContent='Stylist replied.';
    input.focus();
  });
});
root.addEventListener('click',event=>{
  const button=event.target.closest('[data-personal]');
  if(!button) return;
  action(button,async()=>{
    const operation=button.dataset.personal;
    const result=await api(operation,operation==='session'?undefined:{});
    if(operation==='link') {
      const link=root.querySelector('.personal-link');
      link.href=result.url;
      link.hidden=false;
      status.textContent='Open WhatsApp and send the prefilled message within 10 minutes.';
      link.focus();
    } else {
      draw(result.user);
      const messages={session:result.user?.linked?'WhatsApp connected.':'Connection pending. Send the link message in WhatsApp.',unlink:'WhatsApp disconnected.',clear:'Chat history cleared.',logout:'Signed out.'};
      status.textContent=messages[operation];
    }
  });
});
api('session').then(result=>draw(result.user)).catch(()=>{account.hidden=true;status.textContent='Personal chat is available through the Afterform server.';});

import {byId,rupees} from './catalog.js';
const look=new URLSearchParams(location.search).get('look');
if(look) {
  const items=look.split(',',6).map(id=>byId.get(Number(id))).filter(Boolean);
  if(items.length) {
    const review=element('section','');
    review.className='personal-review';
    review.append(element('h3','Review your stylist’s picks'),element('p','Open each piece to choose your size and add it to your bag.'));
    for(const item of items) {
      const line=element('p','');
      line.append(productButton(item),document.createTextNode(' · '+rupees(item.price)));
      review.append(line);
    }
    document.querySelector('.shop-controls').before(review);
  }
}
