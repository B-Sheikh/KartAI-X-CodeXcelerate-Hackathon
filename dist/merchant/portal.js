const $=selector=>document.querySelector(selector);
const account=$('#account'), workspace=$('#workspace'), settings=$('#settings'), catalog=$('#catalog');
const picker=$('#store-picker'), preview=$('#widget-preview');
let merchants=[], selected=null, activePreview=null, manageRevision=0;
const fields=settings.elements;
const defaults={name:'',websiteOrigin:'',label:'Find the right item',color:'#8a682c',icon:'scan',placement:'bottom-right',enabled:true};
function note(id,text='',error=false){const node=$('#'+id);node.textContent=text;node.dataset.error=String(error);}
async function api(path,{method='GET',data,csv}={}){
  const options={method};
  if(csv){options.headers={'Content-Type':'text/csv'};options.body=csv;}
  else if(data!==undefined){options.headers={'Content-Type':'application/json'};options.body=JSON.stringify(data);}
  const response=await fetch('/api/'+path,options);
  if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Open this page through the Afterform Node server.');
  const payload=await response.json();
  if(!response.ok)throw Object.assign(Error(payload.error),{details:payload.details});
  return payload;
}
function previewAppearance(){
  $('#preview-name').textContent=fields.name.value||'Your store';
  $('#preview-label').textContent=fields.label.value||defaults.label;
  $('#preview-icon').innerHTML=window.AfterformParts?.icon(fields.icon.value)||'';
  preview.dataset.side=fields.placement.value;
  const hex=fields.color.value;
  preview.style.setProperty('--preview-color',hex);
  const values=hex.slice(1).match(/../g).map(value=>parseInt(value,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  preview.style.color=(.2126*values[0]+.7152*values[1]+.0722*values[2])>.179?'#121018':'#fff';
}
settings.addEventListener('input',previewAppearance);
$('#download-grain-catalog').addEventListener('click',async()=>{
  const origin=selected?.websiteOrigin;
  if(!origin) return;
  try {
    const response=await fetch('/grain-gauge/catalog.csv');
    if(!response.ok) throw Error('Could not download the Grain & Gauge catalog.');
    const local=['localhost','127.0.0.1','[::1]'].includes(new URL(origin).hostname);
    const csv=(await response.text())
      .replaceAll('http://localhost:4176/grain-gauge.html#',origin+(local?'/grain-gauge.html#':'/#'))
      .replaceAll('http://localhost:4176/',origin+'/');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='grain-gauge-catalog.csv';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  } catch(error) {
    note('catalog-status',error.message,true);
  }
});
function drawParts(parts){
  const tbody=$('#catalog-table tbody');
  tbody.replaceChildren();
  for(const part of parts.slice(0,12)){
    const tr=document.createElement('tr');
    for(const value of [part.sku,part.name,part.mode==='recommendation'?['Recommendation',...(part.preferences?.sizes||[])].join(' · '):part.models.join(', ')]){
      const cell=document.createElement('td');cell.textContent=value;tr.append(cell);
    }
    tbody.append(tr);
  }
  $('#catalog-table').hidden=!parts.length;
}
function drawInstall(){
  const canInstall=Boolean(selected?.catalogSize && selected.enabled);
  $('#install').hidden=!canInstall;
  preview.disabled=!canInstall;
  $('#preview-help').textContent=canInstall?'Open the saved widget and test a match.':'Save an enabled store and import a catalog to test the widget.';
  if(!canInstall)return;
  $('#snippet').value='<script defer src="'+location.origin+'/merchant/widget.js" data-afterform-store="'+selected.id+'"></'+'script>';
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  $('#install-help').textContent=local?'This code points to localhost. It can be tested on this computer. Deploy the Node server over HTTPS before copying a snippet for a public store.':'Paste this snippet into your website’s custom-code area or just before the closing body tag.';
  note('install-status',selected.lastWidgetLoadAt?'Last launcher load: '+new Date(selected.lastWidgetLoadAt).toLocaleString(): 'Waiting for the launcher to load on your storefront.');
}
async function choose(store){
  const revision=++manageRevision;
  activePreview?.destroy();activePreview=null;
  selected=store||null;
  const current=selected||defaults;
  for(const key of ['name','websiteOrigin','label','color','icon','placement']) fields[key].value=current[key]??defaults[key];
  fields.enabled.checked=current.enabled;
  $('#appearance').hidden=!selected;
  catalog.hidden=!selected;
  $('#save-settings').textContent=selected?'Save settings':'Create store';
  $('#catalog-errors').replaceChildren();
  note('settings-status');note('catalog-status');drawParts([]);previewAppearance();drawInstall();
  if(selected) {
    try{
      const {parts}=await api('merchants/'+selected.id+'/catalog');
      if(revision===manageRevision)drawParts(parts);
    }catch(error){if(revision===manageRevision)note('catalog-status',error.message,true);}
  }
}
async function refresh(selection){
  ({merchants}=await api('merchants'));
  picker.replaceChildren(new Option('Create a store…',''),...merchants.map(store=>new Option(store.name,store.id)));
  const store=merchants.find(entry=>entry.id===selection)||(!selection?merchants[0]:null);
  picker.value=store?.id||'';
  await choose(store);
}
function session(user){account.hidden=Boolean(user);workspace.hidden=!user;if(!user){void choose(null);picker.value='';}}
account.addEventListener('submit',async event=>{
  event.preventDefault();const action=event.submitter?.value||'login';
  const fields=[...account.querySelectorAll('button')];fields.forEach(button=>button.disabled=true);
  try{
    const {user}=await api(action,{method:'POST',data:Object.fromEntries(new FormData(account))});
    await refresh();account.reset();session(user);note('session-status','Signed in as '+user.username+'.');
  }catch(error){note('session-status',error.message,true);}
  finally{fields.forEach(button=>button.disabled=false);}
});
$('#sign-out').addEventListener('click',async()=>{
  try{await api('logout',{method:'POST',data:{}});session(null);note('session-status','Signed out.');}
  catch(error){note('session-status',error.message,true);}
});
picker.addEventListener('change',()=>void choose(merchants.find(store=>store.id===picker.value)));
settings.addEventListener('submit',async event=>{
  event.preventDefault();const submit=$('#save-settings');submit.disabled=true;
  try{
    const data={...Object.fromEntries(new FormData(settings)),enabled:fields.enabled.checked};
    const website=new URL(data.websiteOrigin);
    if(website.username||website.password) throw Error('Enter a website address without a username or password.');
    data.websiteOrigin=website.origin;
    const {merchant}=await api(selected?'merchants/'+selected.id:'merchants',{method:selected?'PATCH':'POST',data});
    await refresh(merchant.id);note('settings-status','Store settings saved.');
  }catch(error){note('settings-status',error.message,true);}
  finally{submit.disabled=false;}
});
catalog.addEventListener('submit',async event=>{
  event.preventDefault();const file=catalog.elements.csv.files[0], id=selected?.id;
  if(!file||!id)return;
  if(file.size>512*1024){note('catalog-status','Choose a CSV no larger than 512 KiB.',true);return;}
  const submit=catalog.querySelector('button');submit.disabled=true;$('#catalog-errors').replaceChildren();
  try{
    const {count}=await api('merchants/'+id+'/catalog',{method:'PUT',csv:file});
    catalog.reset();if(selected?.id===id){await refresh(id);note('catalog-status',count+' products imported.');}
  }catch(error){
    note('catalog-status',error.message,true);
    for(const detail of error.details||[]){const li=document.createElement('li');li.textContent='Record '+detail.record+' · '+detail.message;$('#catalog-errors').append(li);}
  }finally{submit.disabled=false;}
});
preview.addEventListener('click',()=>{
  if(!selected)return;
  activePreview ||= window.AfterformParts.mount(selected.id,{launcher:false});
  activePreview.open();
});
$('#copy-code').addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText($('#snippet').value);note('install-status','Install code copied.');
    const button=$('#copy-code');button.textContent='Copied';button.dataset.copied='true';
    clearTimeout(button.copyTimer);button.copyTimer=setTimeout(()=>{button.textContent='Copy install code';delete button.dataset.copied;},1800);
  }
  catch{$('#snippet').select();note('install-status','The install code is selected. Copy it with your keyboard.');}
});
$('#check-install').addEventListener('click',async()=>{
  if(!selected)return;
  try{
    const id=selected.id;
    const {merchant}=await api('merchants/'+id);
    if(selected?.id===id){selected=merchant;drawInstall();}
  }catch(error){note('install-status',error.message,true);}
});
try{
  const {user}=await api('session');
  if(user)await refresh();session(user);
}catch(error){note('session-status',error.message,true);}
