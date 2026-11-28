import {products,variantsByStyle,byId,colors,rupees,totalOf} from './catalog.js';
import {readIntent,buildLooks,getReplacements,sampleGarment,softPalette,wantsSofterColors} from './styling.js';
import {setupPhotoTransfer} from './photo-transfer.js';
const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const paths={
  spark:'<path d="M12 2c.6 5.5 4.5 9.4 10 10-5.5.6-9.4 4.5-10 10C11.4 16.5 7.5 12.6 2 12c5.5-.6 9.4-4.5 10-10Z"/>',
  search:'<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4.2 4.2"/>',
  bag:'<path d="M5 8h14l1.4 13H3.6L5 8Z"/><path d="M8.5 9V6a3.5 3.5 0 1 1 7 0v3"/>',
  camera:'<path d="M3 6h4l2-2.5h6L17 6h4v14H3z"/><circle cx="12" cy="13" r="3.5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
  swap:'<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>',check:'<path d="m5 12 4 4L19 6"/>',
  menu:'<path d="M3 7h18M3 12h18M3 17h18"/>'
};
const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
for(const node of $$('[data-icon]')) node.innerHTML=icon(node.dataset.icon);

const state={view:'all',limit:20,mode:'occasion',photo:null,photoUrl:'',uploadVersion:0,looks:[],selected:0,context:null,cart:readCart()};
const [category,search,color,size,price,sort]=['category-filter','search','color-filter','size-filter','price-filter','sort'].map(id=>$('#'+id));
const results=$('#style-results');
const lookOutput=$('#look-output');
const lookChat=$('#look-chat');
const lookChatTurns=new WeakMap();
const [cartDialog,productDialog,swapDialog]=['cart-dialog','product-dialog','swap-dialog'].map(id=>$('#'+id));
const [prompt,form,feedback,photoPreview,garmentFile,cameraFile]=['style-prompt','stylist','style-feedback','photo-preview','garment-file','camera-file'].map(id=>$('#'+id));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const itemImage=p=>'<img src="'+p.image+'" alt="'+p.name+' in '+p.color+'" loading="lazy">';
const productPrice=p=>'<span class="price">'+rupees(p.price)+'</span>'+(p.regular?'<del>'+rupees(p.regular)+'</del>':'');
const swatch=p=>'<i class="swatch" style="--swatch:'+colors[p.color]+'"></i>';
const closeButton=()=>'<button type="button" class="icon-btn dialog-close" data-action="close" aria-label="Close">'+icon('close')+'</button>';
let toastTimer;
function toast(message){
  const target=$('#toast');
  target.textContent=message;
  target.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>target.classList.remove('is-visible'),2800);
}
function openDialog(dialog){
  for(const active of $$('dialog[open]')) active.close();
  dialog.showModal();
}
function sizeOptions(product,current=''){
  const options=product.sizes.map(value=>'<option'+(value===current?' selected':'')+'>'+value+'</option>').join('');
  return product.sizes.length===1?options:'<option value="">Select size</option>'+options;
}
const brand = $('#brand-filter');
const type = $('#type-filter');
const subset = $('#product-more');
function productCard(p){
  const variantButtons = [p.color,...p.colors.filter(shade=>shade!==p.color)].slice(0,5).map(shade=>{
    const variant=variantsByStyle.get(p.styleId).find(item=>item.color===shade);
    return '<button class="grid-swatch'+(p.color===shade?' is-displayed':'')+'" style="--swatch:'+colors[shade]+'" data-action="product" data-id="'+variant.id+'" aria-label="View '+p.name+' in '+shade+'" title="'+shade+'"></button>';
  }).join('');
  return '<article class="product-card"><button class="product-image" data-action="product" data-id="'+p.id+
    '" aria-label="View '+p.name+'">'+itemImage(p)+(p.regular?'<span class="product-badge">Sale</span>':'')+
    '<span class="product-plus" aria-hidden="true">'+icon('plus')+'</span></button><div class="product-meta"><div><p class="product-brand">'+p.brand+
    '</p><button class="text-product" data-action="product" data-id="'+p.id+'">'+p.name+'</button></div><div class="card-price">'+productPrice(p)+
    '</div></div><div class="grid-colors">'+variantButtons+
    (p.colors.length>5?'<button class="more-colors" data-action="product" data-id="'+p.id+'" aria-label="All '+p.colors.length+' colors for '+p.name+'">+'+(p.colors.length-5)+'</button>':'')+'</div></article>';
}
function renderCatalog(){
  const aliases={pants:'trouser',pant:'trouser',purse:'bag',handbag:'bag',tshirts:'tee','t-shirt':'tee'};
  const query=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean).map(word=>aliases[word]||word.replace(/s$/,''));
  const edit=state.view.startsWith('edit:')?state.view.slice(5):'';
  const matches=products.flatMap(p=>{
    if((state.view==='new'&&p.styleId<=112)||(state.view==='sale'&&!p.regular)||(edit&&!p.edits.includes(edit))||
      (category.value!=='all'&&category.value!==p.category)||(brand.value&&brand.value!==p.brand)||
      (type.value&&type.value!==p.type)||(size.value&&!p.sizes.includes(size.value))||
      (Number(price.value)&&p.price>Number(price.value))) return [];
    const selected=variantsByStyle.get(p.styleId).filter(v=>!color.value||color.value===v.color);
    const result=selected.find(v=>query.every(word=>[p.name,v.color,p.category,p.type,p.brand,p.description].join(' ').toLowerCase().includes(word)));
    return result?[result]:[];
  });
  if(sort.value==='price-low')matches.sort((a,b)=>a.price-b.price);
  if(sort.value==='price-high')matches.sort((a,b)=>b.price-a.price);
  if(sort.value==='trending'||sort.value==='featured')matches.sort((a,b)=>b.trend-a.trend);
  const labels={new:'New arrivals',sale:'Sale',formal:'The Work Edit',party:'After Hours',casual:'Off the Clock'};
  const label=labels[edit||state.view];
  const colorways=matches.reduce((total,p)=>total+(color.value?1:p.colors.length),0);
  $('#product-count').textContent=matches.length+(matches.length===1?' style':' styles')+' · '+colorways.toLocaleString('en-IN')+' colorways'+(label?' · '+label:'');
  $('#reset-filters').hidden=![state.view!=='all',category.value!=='all',color.value,size.value,brand.value,type.value,Number(price.value),query.length,sort.value!=='featured'].some(Boolean);
  $('#product-grid').innerHTML=matches.length?matches.slice(0,state.limit).map(productCard).join(''):
    '<div class="empty-product"><h3>No pieces found.</h3><p>Try a different search or clear the filters.</p><button class="btn btn-outline" data-action="clear">Clear filters</button></div>';
  document.querySelectorAll('.shop-shortcuts button').forEach(button=>{
    const active=state.view!=='all'?state.view:category.value!=='all'?category.value:type.value?'type:'+type.value:'all';
    button.setAttribute('aria-pressed',String(button.dataset.shop===active));
  });
  subset.hidden=matches.length<=state.limit;
  subset.textContent='Show '+Math.min(20,Math.max(0,matches.length-state.limit))+' more styles';
}
function filterShop(value){
  state.view=value==='sale'||value==='new'||value.startsWith('edit:')?value:'all';
  category.value=value==='sale'||value==='new'||value==='all'||value.includes(':')?'all':value;
  search.value=color.value=size.value=brand.value='';
  type.value=value.startsWith('type:')?value.slice(5):'';
  price.value='0';
  sort.value='featured';
  state.limit=20;
  renderCatalog();
}
function renderProduct(p,chosenSize=''){
  const options=variantsByStyle.get(p.styleId).map(v=>'<button type="button" class="variant-swatch" data-action="variant" data-id="'+v.id+
    '" aria-label="'+v.color+'" aria-pressed="'+(v.id===p.id)+'" title="'+v.color+'" style="--swatch:'+colors[v.color]+'"></button>').join('');
  productDialog.innerHTML='<div class="product-detail">'+itemImage(p)+'<form id="product-form" data-id="'+p.id+
    '"><div class="dialog-head"><div><p class="product-brand">'+p.brand+'</p><h2 id="product-title">'+p.name+'</h2></div>'+closeButton()+
    '</div><p class="detail-price">'+productPrice(p)+'</p><p>'+p.description+'</p><p class="product-color">'+swatch(p)+p.color+
    ' · '+p.colors.length+(p.colors.length===1?' color':' colors')+
    '</p><div class="variant-swatches" role="group" aria-label="Choose color">'+options+'</div>'+
    '<label>Size<select name="size" required>'+sizeOptions(p,chosenSize)+'</select></label><button class="btn btn-wine" type="submit">'+icon('bag')+' Add to bag</button></form></div>';
}
function openProduct(p){
  renderProduct(p);
  openDialog(productDialog);
}

function readCart(){
  try{
    const saved=JSON.parse(localStorage.getItem('afterform-bag-v1')||'[]');
    return Array.isArray(saved)?saved.filter(line=>byId.get(line?.id)?.sizes.includes(line.size)&&Number.isInteger(line.quantity)&&line.quantity>0&&line.quantity<=99):[];
  }catch{return [];}
}
function refreshBag(){
  const count=state.cart.reduce((sum,line)=>sum+line.quantity,0);
  $('#bag-count').textContent=count;
  $('.bag-btn').setAttribute('aria-label','Shopping bag, '+count+(count===1?' item':' items'));
  if(cartDialog.open) renderCart();
}
function writeCart(){
  try{localStorage.setItem('afterform-bag-v1',JSON.stringify(state.cart));}catch{}
  refreshBag();
}
function addItems(entries){
  for(const {id,size:variant} of entries){
    const line=state.cart.find(item=>item.id===id&&item.size===variant);
    if(line) line.quantity=Math.min(line.quantity+1,99);
    else state.cart.push({id,size:variant,quantity:1});
  }
  writeCart();
  toast(entries.length===1?'Added to your bag':entries.length+' pieces added to your bag');
}
function renderCart(completed=false){
  const total=state.cart.reduce((sum,line)=>sum+byId.get(line.id).price*line.quantity,0);
  const lines=state.cart.map((line,index)=>{
    const p=byId.get(line.id);
    return '<li class="cart-line">'+itemImage(p)+'<div><h3>'+p.name+'</h3><p>'+line.size+' · '+p.color+'</p><div class="quantity">'+
    '<button class="icon-btn" data-action="qty" data-delta="-1" data-index="'+index+'" aria-label="Decrease quantity of '+p.name+'">'+icon('minus')+
    '</button><span>'+line.quantity+'</span><button class="icon-btn" data-action="qty" data-delta="1" data-index="'+index+
    '" aria-label="Increase quantity of '+p.name+'">'+icon('plus')+'</button></div></div><div class="line-end"><strong>'+rupees(p.price*line.quantity)+
    '</strong><button class="text-link" data-action="remove-line" data-index="'+index+'">Remove</button></div></li>';
  }).join('');
  const empty=(title,text,symbol)=>'<div class="cart-empty"><span>'+icon(symbol)+'</span><h3>'+title+'</h3><p>'+text+
    '</p><button class="btn btn-wine" data-action="close">Continue shopping</button></div>';
  const content=completed?empty('Demo order placed.','No payment was collected.','check'):lines?
    '<ul class="cart-lines">'+lines+'</ul><div class="cart-foot"><p><span>Subtotal</span><strong>'+rupees(total)+
    '</strong></p><button class="btn btn-wine" data-action="checkout">Place demo order</button><small>Demo checkout · no payment collected</small></div>':
    empty('Your bag is empty.','Explore the store and add a piece you love.','bag');
  cartDialog.innerHTML='<div class="cart-shell"><div class="dialog-head"><h2 id="cart-title">Your bag.</h2>'+closeButton()+'</div>'+content+'</div>';
}
function updateLine(index,delta){
  const line=state.cart[index];
  if(!line)return;
  if(delta===0||line.quantity+delta<=0)state.cart.splice(index,1);
  else line.quantity=Math.min(99,line.quantity+delta);
  writeCart();
  const next=delta===0?null:$('.cart-dialog [data-index="'+index+'"][data-delta="'+delta+'"]');
  (next||$('.cart-dialog [data-action="close"]'))?.focus({preventScroll:true});
}
function getRequestedBudget(text){
  const match=text.match(/(?:under|below|within|up to|budget(?:\s+of)?|less than)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(k)?/i);
  return match?Number(match[1].replaceAll(',',''))*(match[2]?1000:1):0;
}
function getRequestedCount(text){
  const match=text.match(/\b([1-6]|one|two|three|four|five|six)\s+(?:looks?|options?|outfits?|examples?|ideas?|combinations?)/i);
  return match?(Number(match[1])||['zero','one','two','three','four','five','six'].indexOf(match[1].toLowerCase())):0;
}
const colorRow=document.createElement('label');
colorRow.id='detected-color-row';
colorRow.hidden=true;
colorRow.innerHTML='Garment color <select id="garment-color">'+Object.keys(colors).map(c=>'<option>'+c+'</option>').join('')+'</select>';
$('.photo-options').after(colorRow);

function switchMode(mode){
  state.mode=mode;
  for(const button of $$('[data-mode]')){
    const active=button.dataset.mode===mode;
    button.classList.toggle('is-active',active);
    button.setAttribute('aria-pressed',String(active));
  }
  const photo=mode==='photo';
  $('#photo-fields').hidden=!photo;
  $('#prompt-ideas').hidden=photo;
  $('#prompt-label').textContent=photo?'Any styling notes? (optional)':'What are you dressing for?';
  prompt.placeholder=photo?'For example, trousers for a relaxed office outfit.':'A big product pitch. I want to look polished and feel comfortable.';
  feedback.textContent='';
}
async function loadPhoto(file,name=file?.name){
  if(!file)return false;
  if(file.size>15*1024*1024){feedback.textContent='This photo is larger than 15 MB. Try a smaller photo.';return false;}
  if(!file.type.startsWith('image/')&&!/\.(avif|png|jpe?g|webp|hei[cf])$/i.test(name||'')){
    feedback.textContent='Choose an image such as a JPG, PNG, or WebP.';return false;
  }
  const version=++state.uploadVersion;
  const url=URL.createObjectURL(file);
  const image=new Image();
  image.src=url;
  $('#generate').disabled=true;
  feedback.textContent='Reading garment colors…';
  try{
    await image.decode();
    if(version!==state.uploadVersion){URL.revokeObjectURL(url);return false;}
    const detected=sampleGarment(image);
    if(state.photoUrl) URL.revokeObjectURL(state.photoUrl);
    state.photo=detected;
    state.photoUrl=url;
    photoPreview.src=url;
    photoPreview.hidden=false;
    $('#upload-icon').hidden=true;
    $('#upload-name').textContent=name;
    $('#garment-color').value=detected;
    colorRow.hidden=false;
    feedback.textContent='Estimated color: '+detected.toLowerCase()+'. You can adjust it above.';
    return true;
  }catch{
    URL.revokeObjectURL(url);
    if(version===state.uploadVersion)feedback.textContent='This photo could not be opened. Try a JPG, PNG, or WebP.';
    return false;
  }finally{
    if(version===state.uploadVersion)$('#generate').disabled=false;
  }
}
function renderResults(animatedSlot=-1){
  lookChat.hidden=false;
  $('summary',lookChat).textContent=state.looks[state.selected]?.items.length?'Don’t like your look?':'Ask the AI stylist for help';
  drawLookChat();
  if(!state.looks.length){
    lookOutput.innerHTML='<div class="results-placeholder"><h3>No looks within these limits.</h3><p>Ask the stylist to help refine your request.</p></div>';
    return;
  }
  const current=state.looks[state.selected];
  const items=current.items;
  const tabs=state.looks.map((_,i)=>'<button class="look-tab'+(i===state.selected?' is-active':'')+
    '" data-action="look" data-index="'+i+'" aria-pressed="'+(i===state.selected)+'">Look '+(i+1)+'</button>').join('');
  const slots=items.map((item,i)=>'<article class="outfit-piece'+(i===animatedSlot?' swapped':'')+'"><div class="outfit-image">'+
    itemImage(item)+'</div><div class="piece-content"><p class="piece-category">'+item.type+'</p><h4>'+item.name+'</h4><p>'+rupees(item.price)+
    '</p><label class="sr-only" for="look-size-'+item.id+'">Size for '+item.name+'</label><select id="look-size-'+item.id+
    '" class="piece-size" data-size-id="'+item.id+'">'+sizeOptions(item,current.sizes[item.id])+'</select></div><div class="piece-actions">'+
    '<button class="icon-btn" data-action="regenerate" data-index="'+i+'" aria-label="Regenerate '+item.name+'" title="Regenerate piece">'+icon('swap')+
    '</button><button class="text-link" data-action="swap" data-index="'+i+'" aria-label="Choose another piece for '+item.name+'">Replace</button>'+
    '<button class="icon-btn" data-action="remove-piece" data-index="'+i+'" aria-label="Remove '+item.name+'" title="Remove piece">'+icon('close')+'</button></div></article>').join('');
  lookOutput.innerHTML='<div class="result-content"><div class="result-top"><div><h3>'+current.recipe.name+'</h3><p>'+
    (items.length?current.recipe.note:'This look is empty. Start over to build another.')+'</p></div><strong>'+rupees(totalOf(items))+
    '</strong></div><div class="look-tabs" aria-label="Outfit options">'+tabs+'</div><div class="outfit-pieces">'+slots+
    '</div><div class="result-bottom"><button class="btn btn-wine" data-action="add-look"'+(items.length?'':' disabled')+'>'+icon('bag')+
    (items.length===1?' Add piece to bag':' Add this look to bag')+'</button>'+
    (current.removed?'<button class="text-link" data-action="undo-piece">Undo removal</button>':'')+'</div></div>';
}
const countField=$('#look-count');
const budgetField=$('#budget');
let lastPrompt='';
let typedBudget;
function reflectPromptSettings(text){
  if(text===lastPrompt)return;
  lastPrompt=text;
  const count=getRequestedCount(text);
  if(count)countField.value=String(count);
  const budget=getRequestedBudget(text);
  if(typedBudget){
    if(budgetField.value===typedBudget.value)budgetField.value='0';
    typedBudget.remove();
    typedBudget=null;
  }
  if(budget){
    const value=String(budget);
    if(![...budgetField.options].some(option=>option.value===value)){
      typedBudget=new Option('Under '+rupees(budget),value);
      budgetField.add(typedBudget);
    }
    budgetField.value=value;
  }
}
function editableLook({items,recipe},context){
  return {items,recipe,history:{},context,
    sizes:Object.fromEntries(items.map(item=>[item.id,item.sizes.includes(context.size)?context.size:item.sizes.includes(context.shoeSize)?context.shoeSize:item.sizes.length===1?item.sizes[0]:'']))};
}
function runStylist(){
  feedback.textContent='';
  const text=prompt.value.trim();
  const photo=state.mode==='photo';
  if(photo&&!state.photo){feedback.textContent='Upload a photo or try the sample blue shirt.';garmentFile.focus();return;}
  if(!photo&&!text){feedback.textContent='Describe your occasion, or try a prompt below.';prompt.focus();return;}
  reflectPromptSettings(text);
  const context={
    prompt:text,mood:readIntent(text),count:Number(countField.value),
    budget:Number(budgetField.value),size:$('#style-size').value,anchor:photo?$('#garment-color').value:'',
    wardrobe:new FormData(form).get('wardrobe'), shoeSize:$('#shoe-size').value,
    target:photo?$('#match-category').value:'all',own:photo?$('#own-category').value:''
  };
  state.context=context;
  state.looks=buildLooks(context).map(look=>editableLook(look,context));
  state.selected=0;
  lookChat.open=false;
  $('#look-chat-status').textContent='';
  $('#look-chat-signin').hidden=true;
  $('#look-chat-message').value='';
  renderResults();
  if(state.looks.length){
    feedback.textContent=state.looks.length+(state.looks.length===1?' look ready.':' looks ready.');
    if(state.looks.length<context.count)feedback.textContent+=' Try fewer filters to see more.';
    if(matchMedia('(max-width: 760px)').matches)results.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
  }else feedback.textContent='No looks matched your selections.';
}
function replacePiece(slot,p,focus=true){
  const current=state.looks[state.selected];
  const old=current.items[slot];
  current.history[slot]=[...(current.history[slot]||[]),old.styleId];
  current.items[slot]=p;
  current.sizes[p.id]=p.sizes.includes(current.sizes[old.id])?current.sizes[old.id]:
    p.sizes.includes(current.context.size)?current.context.size:p.sizes.includes(current.context.shoeSize)?current.context.shoeSize:p.sizes.length===1?p.sizes[0]:'';
  renderResults(slot);
  if(focus) $('.swapped [data-action="regenerate"]')?.focus({preventScroll:true});
  toast(p.name+' is in the look');
}
function drawLookChat(){
  const list=$('#look-chat-history');
  const key=state.looks[state.selected]||state.context;
  const turns=lookChatTurns.get(key)||[];
  list.replaceChildren(...turns.map(turn=>{
    const entry=document.createElement('li');
    const request=document.createElement('strong');
    const reply=document.createElement('p');
    request.textContent=turn.message;
    reply.textContent=turn.reply;
    entry.append(request,reply);
    return entry;
  }));
  list.scrollTop=list.scrollHeight;
}

function revisionOptions(current,slot,context){
  const item=current.items[slot];
  const size=current.sizes[item.id];
  const constraints={...context};
  if(size&&item.category==='Shoes') constraints.shoeSize=size;
  else if(size&&item.category!=='Accessories') constraints.size=size;
  const used=new Set(current.items.filter((_,index)=>index!==slot).map(piece=>piece.styleId));
  const choices=getReplacements(current,slot,constraints,[],true).filter(piece=>!used.has(piece.styleId));
  const distinct=(key)=>[...new Map([...choices].reverse().map(piece=>[piece[key],piece])).values()].reverse();
  return [...new Set([...distinct('color'),...distinct('styleId'),...choices])].slice(0,40);
}
const revisionItem=({id,name,type,color,price})=>[id,name,type,color,price];
$('#look-chat-form').addEventListener('submit',async event=>{
  event.preventDefault();
  const field=$('#look-chat-message');
  const status=$('#look-chat-status');
  const signIn=$('#look-chat-signin');
  const message=field.value.trim();
  if(!message||!state.context) return;
  const current=state.looks[state.selected];
  const originalContext=state.context;
  const context=current?.context||originalContext;
  const key=current||context;
  const turns=lookChatTurns.get(key)||[];
  const items=[...(current?.items||[])];
  const options=items.map((_,slot)=>revisionOptions(current,slot,context));
  const button=$('button',event.currentTarget);
  button.disabled=field.disabled=true;
  signIn.hidden=true;
  status.textContent='Your stylist is reviewing the look…';
  const softer=wantsSofterColors(message);
  const canRebuildOffline=softer&&!/\b(?:shirt|tee|top|blouse|pants|trousers|jeans|skirt|dress|shoes|boots|sneakers|jacket|blazer|coat|bag|belt|scarf|accessories)\b/i.test(message);
  try {
    const response=await fetch('/api/revise-look',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      message,brief:context.prompt,budget:context.budget,history:turns.slice(-4),
      slots:items.map((item,slot)=>({item:revisionItem(item),options:options[slot].map(revisionItem)}))
    })}).catch(()=>null);
    const offline=!response||response.status>=500||response.status===429;
    if(offline&&!canRebuildOffline) {
      const issue=await response?.json().catch(()=>null);
      throw new Error(issue?.error||'AI chat is unavailable. Try again or use Replace to edit a piece.');
    }
    if(response?.status===401) {
      signIn.hidden=false;
      throw new Error('Sign in to ask the AI stylist.');
    }
    if(!offline&&!response.headers.get('content-type')?.includes('application/json')) throw new Error('Open Afterform through its web server to use AI chat.');
    const {edit,error}=offline?{edit:{action:'rebuild'}}:await response.json();
    if(!offline&&!response.ok) throw new Error(error);
    if(state.context!==originalContext||current!==state.looks[state.selected]||
      (current&&(items.length!==current.items.length||items.some((item,slot)=>item!==current.items[slot])))) {
      throw new Error('The selected look changed. Ask again to edit the current look.');
    }
    let reply=edit.reply;
    let updatedKey=key;
    if(edit.action==='replace') {
      const candidate=Number.isInteger(edit.slot)&&options[edit.slot]?.find(item=>item.id===edit.id);
      const piece=candidate&&revisionOptions(current,edit.slot,context).find(item=>item.id===candidate.id);
      if(piece) {
        replacePiece(edit.slot,piece,false);
        reply='Updated to '+piece.name+' in '+piece.color.toLowerCase()+'.';
      } else reply='I couldn’t find that replacement within the look’s current limits.';
    } else if(edit.action==='rebuild') {
      const updated={...context,prompt:[context.prompt,edit.brief].filter(Boolean).join(' '),
        mood:['casual','formal','party','solemn'].includes(edit.mood)?edit.mood:context.mood,
        budget:getRequestedBudget(message)||context.budget,
        palette:softer||wantsSofterColors(edit.brief||'')?softPalette:context.palette};
      const alternatives=buildLooks({...updated,count:Math.max(3,updated.count)});
      const previous=items.map(item=>item.id).sort().join(',');
      const replacement=alternatives.find(look=>look.items.map(item=>item.id).sort().join(',')!==previous);
      if(replacement) {
        const next=editableLook(replacement,updated);
        state.looks[state.selected]=next;
        updatedKey=next;
        reply=(offline?'The AI stylist is unavailable. Here’s a softer-color look from the catalog for ':'Here’s a revised look for ')+rupees(totalOf(next.items))+'.';
      } else reply=offline?'The AI stylist is unavailable, and the catalog has no different softer-color look within these limits. Try Replace to edit a piece.':'I couldn’t find a different look within those limits. Try a change to the style or budget.';
    }
    lookChatTurns.set(updatedKey,[...turns,{message,reply:reply||'What part would you like me to change?'}].slice(-8));
    field.value='';
    status.textContent='';
    if(updatedKey!==key) renderResults();
    else drawLookChat();
  } catch(error) {
    status.textContent=error.message;
  } finally {
    button.disabled=field.disabled=false;
    if(lookChat.open&&!signIn.hidden) signIn.focus();
    else if(lookChat.open) field.focus();
  }
});
function openSwap(slot){
  const current=state.looks[state.selected];
  state.swapSlot=slot;
  const alternatives=getReplacements(current,slot,current.context,[],true);
  const validColors=[...new Set(alternatives.map(item=>item.color))].sort();
  const unique=items=>[...new Map(items.map(item=>[item.styleId,item])).values()];
  const list=shade=>unique(alternatives.filter(item=>!shade||item.color===shade).reverse()).reverse();
  const renderItems=items=>items.length?items.map(item=>'<button class="swap-option" data-action="choose-swap" data-id="'+item.id+'">'+
    itemImage(item)+'<span><strong>'+item.name+'</strong><small>'+item.color+'</small></span><strong>'+rupees(item.price)+'</strong></button>').join(''):
    '<p>No other pieces in this category fit your budget and size.</p>';
  swapDialog.innerHTML='<div class="swap-shell"><div class="dialog-head"><h2 id="swap-title">Choose a replacement.</h2>'+closeButton()+
    '</div><p>Swap '+current.items[slot].name+' for a piece from the same category.</p>'+
    (validColors.length?'<label class="swap-filter">Color<select id="swap-color"><option value="">All colors</option>'+
      validColors.map(shade=>'<option>'+shade+'</option>').join('')+'</select></label>':'')+
    '<div class="swap-list">'+renderItems(list(''))+'</div></div>';
  $('#swap-color',swapDialog)?.addEventListener('change',event=>{
    $('.swap-list',swapDialog).innerHTML=renderItems(list(event.target.value));
  });
  openDialog(swapDialog);
}
function addCurrentLook(){
  const {items,sizes}=state.looks[state.selected];
  for(const item of items){
    if(sizes[item.id])continue;
    $('#look-size-'+item.id).focus();
    toast('Select a size for '+item.name);
    return;
  }
  addItems(items.map(item=>({id:item.id,size:sizes[item.id]})));
}
function resetPage(){state.limit=20;renderCatalog();}
for(const input of [category,color,price,size,sort,brand,type])input.addEventListener('change',resetPage);
search.addEventListener('input',resetPage);
subset.addEventListener('click',()=>{const previous=state.limit;state.limit+=20;renderCatalog(); $('.product-card .product-image')[previous]?.focus();});
for(const [field,key] of [[brand,'brand'],[type,'type']]){
  for(const value of [...new Set(products.map(p=>p[key]))].sort())field.add(new Option(value,value));
}
$('#reset-filters').addEventListener('click',()=>filterShop('all'));
for(const name of Object.keys(colors).sort())color.add(new Option(name,name));
for(const button of $$('[data-mode]'))button.addEventListener('click',()=>switchMode(button.dataset.mode));
for(const button of $$('[data-prompt]'))button.addEventListener('click',()=>{prompt.value=button.dataset.prompt;prompt.focus();});
form.addEventListener('submit',event=>{event.preventDefault();runStylist();});
garmentFile.addEventListener('change',()=>{void loadPhoto(garmentFile.files[0]);garmentFile.value='';});
cameraFile.addEventListener('change',()=>{void loadPhoto(cameraFile.files[0]);cameraFile.value='';});
$('#camera-trigger').addEventListener('click',()=>cameraFile.click());
setupPhotoTransfer(loadPhoto);
$('#sample-photo').addEventListener('click',async()=>{
  try{
    const response=await fetch('/assets/p03.webp');
    if(!response.ok)throw new Error('Missing sample');
    if(await loadPhoto(await response.blob(),'Sample · blue Oxford shirt')){
      $('#own-category').value='Tops';
      $('#match-category').value='Bottoms';
      $('#garment-color').value='Blue';
      feedback.textContent='Sample loaded. Build a look to find matching bottoms.';
    }
  }catch{feedback.textContent='The sample could not load. Try uploading a photo.';}
});
$('#menu-toggle').addEventListener('click',()=>{
  const nav=$('#mobile-nav');
  nav.hidden=!nav.hidden;
  $('#menu-toggle').setAttribute('aria-expanded',String(!nav.hidden));
});
$('#mobile-nav').addEventListener('click',()=>{
  $('#mobile-nav').hidden=true;
  $('#menu-toggle').setAttribute('aria-expanded','false');
});
results.addEventListener('change',event=>{
  if(event.target.matches('[data-size-id]'))state.looks[state.selected].sizes[event.target.dataset.sizeId]=event.target.value;
});
document.addEventListener('submit',event=>{
  if(event.target.id!=='product-form')return;
  event.preventDefault();
  addItems([{id:Number(event.target.dataset.id),size:new FormData(event.target).get('size')}]);
  productDialog.close();
});
document.addEventListener('click',event=>{
  const shop=event.target.closest('[data-shop]');
  if(shop){
    filterShop(shop.dataset.shop);
    if(shop.tagName==='BUTTON')$('#shop').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
  }
  const button=event.target.closest('[data-action]');
  if(!button)return;
  const {action,id,index,delta}=button.dataset;
  const slot=Number(index);
  const current=state.looks[state.selected];
  switch(action){
    case 'product':openProduct(byId.get(Number(id)));break;
    case 'variant':{
      const chosen=$('#product-form select').value;
      renderProduct(byId.get(Number(id)),chosen);
      $('.variant-swatch[aria-pressed=true]',productDialog)?.focus({preventScroll:true});
      break;
    }
    case 'cart':renderCart();openDialog(cartDialog);break;
    case 'close':button.closest('dialog').close();break;
    case 'clear':filterShop('all');break;
    case 'search':filterShop('all');search.focus({preventScroll:true});
      $('#shop').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});break;
    case 'look':state.selected=slot;renderResults();$$('[data-action="look"]')[slot]?.focus({preventScroll:true});break;
    case 'regenerate':{
      const [replacement]=getReplacements(current,slot,current.context,current.history[slot]);
      if(replacement)replacePiece(slot,replacement);
      else toast('No other piece fits these selections');
      break;
    }
    case 'swap':openSwap(slot);break;
    case 'choose-swap':swapDialog.close();replacePiece(state.swapSlot,byId.get(Number(id)));break;
    case 'remove-piece':
      current.removed={slot,item:current.items[slot]};
      current.items.splice(slot,1);current.history={};renderResults();$('[data-action="undo-piece"]')?.focus({preventScroll:true});break;
    case 'undo-piece':
      if(current.context.budget&&totalOf(current.items)+current.removed.item.price>current.context.budget){
        toast('Undo would put the look over budget');break;
      }
      current.items.splice(current.removed.slot,0,current.removed.item);
      current.removed=null;renderResults();$('[data-action="add-look"]')?.focus({preventScroll:true});break;
    case 'add-look':addCurrentLook();break;
    case 'qty':updateLine(slot,Number(delta));break;
    case 'remove-line':updateLine(slot,0);break;
    case 'checkout':state.cart=[];writeCart();renderCart(true);$('.cart-empty button')?.focus();break;
  }
});
for(const dialog of $$('dialog')){
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const box=dialog.getBoundingClientRect();
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();
  });
}
$('#campaign-pieces').innerHTML=[7,9,2].map(id=>{
  const p=byId.get(id);
  return '<button class="campaign-piece" data-action="product" data-id="'+id+'"><span class="campaign-photo">'+itemImage(p)+
    '</span><span class="campaign-meta"><span class="campaign-name">'+p.name+'</span><span class="campaign-price">'+rupees(p.price)+'</span></span></button>';
}).join('');
renderCatalog();
refreshBag();
