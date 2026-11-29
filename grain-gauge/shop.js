import {bySku,departments,inventory} from './catalog.js';

const $ = selector => document.querySelector(selector);
const money = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
const format = value => money.format(value);
const search = $('#search'), department = $('#department'), sort = $('#sort'), stock = $('#stock');
const detail = $('#details'), cart = $('#cart');
const batch = 24;
let limit = batch;
let basket = {};
try {
  const saved = JSON.parse(localStorage.getItem('grain-gauge-cart')||'{}');
  basket = Object.fromEntries(Object.entries(saved).filter(([sku,qty])=>bySku.get(sku)?.inStock&&Number.isInteger(qty)&&qty>0));
} catch {}

function make(tag,text,className) {
  const element = document.createElement(tag);
  if(text) element.textContent = text;
  if(className) element.className = className;
  return element;
}

for(const [id,label,description] of departments) {
  department.add(new Option(label,id));
  const link = make('a',null,'department');
  link.href = '#catalog';
  link.dataset.department = id;
  const image = make('img');
  Object.assign(image,{src:'./grain-gauge/'+id+'.webp',alt:'',loading:'lazy'});
  link.append(image,make('strong',label),make('span',description));
  link.addEventListener('click',()=>{
    search.value = '';
    department.value = id;
    resetCatalog();
  });
  $('#department-links').append(link);
}

function productCard(item) {
  const card = make('article',null,'product');
  const open = make('a',null,'product-picture');
  open.href = '#'+item.sku;
  open.setAttribute('aria-label','View '+item.name+' '+item.variant);
  const image = make('img');
  Object.assign(image,{src:item.photo,alt:'',loading:'lazy'});
  open.append(image);
  const info = make('div',null,'product-info');
  const title = make('h3');
  const titleLink = make('a',item.name);
  titleLink.href = open.href;
  title.append(titleLink);
  const row = make('div',null,'buy-row');
  row.append(make('strong',format(item.price)));
  row.append(item.inStock?purchaseControl(item):make('span','Out of stock','sold'));
  info.append(make('p',item.label,'product-dept'),title,make('p',item.variant,'variant'),row);
  card.append(open,info);
  return card;
}
function renderCatalog(){
  const terms = search.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = inventory.filter(item=>{
    const haystack = [item.name,item.variant,item.label,item.description,item.sku].join(' ').toLocaleLowerCase();
    return (!department.value||item.department===department.value)&&(!stock.checked||item.inStock)&&terms.every(term=>haystack.includes(term));
  });
  if(sort.value==='price-up') matches.sort((a,b)=>a.price-b.price);
  if(sort.value==='price-down') matches.sort((a,b)=>b.price-a.price);
  if(sort.value==='name') matches.sort((a,b)=>a.name.localeCompare(b.name));
  $('#result-count').textContent = matches.length+' '+(matches.length===1?'item':'items');
  $('#products').replaceChildren(...matches.slice(0,limit).map(productCard));
  if(!matches.length) $('#products').append(make('p','No supplies match those filters. Try a different search or department.','empty'));
  $('#more').hidden = matches.length<=limit;
  document.querySelectorAll('[data-department]').forEach(link=>link.classList.toggle('selected',link.dataset.department===department.value));
}
function resetCatalog() {
  limit = batch;
  renderCatalog();
}
search.addEventListener('input',resetCatalog);
for(const field of [department,sort,stock]) field.addEventListener('change',resetCatalog);
$('#more').addEventListener('click',()=>{
  const firstNew = limit;
  limit += batch;
  renderCatalog();
  $('#products').children[firstNew]?.querySelector('a')?.focus({preventScroll:true});
});

function purchaseControl(item) {
  const control = make('div',null,'purchase');
  control.dataset.sku = item.sku;
  renderPurchase(control);
  return control;
}

function renderPurchase(control) {
  const {sku} = control.dataset;
  const item = bySku.get(sku);
  const quantity = basket[sku]||0;
  control.dataset.quantity = quantity;
  const product = item.name+' '+item.variant;

  function quantityButton(text,label,action,delta) {
    const button = make('button',text,action==='add'?'add':null);
    button.type = 'button';
    button.dataset.action = action;
    button.setAttribute('aria-label',label+' '+product);
    button.addEventListener('click',()=>{
      if(action==='add') addItems([{sku,quantity:1}]);
      else {
        const next = quantity+delta;
        if(next) basket[sku]=next;
        else delete basket[sku];
        saveBasket();
      }
      const target = control.isConnected?control:$('#cart-lines').querySelector('[data-sku="'+sku+'"]');
      const nextAction = basket[sku]?(action==='decrease'?'decrease':'increase'):'add';
      (target?.querySelector('[data-action="'+nextAction+'"]')||cart.querySelector('.close')).focus({preventScroll:true});
    });
    return button;
  }

  if(!quantity) {
    control.replaceChildren(quantityButton('Add','Add','add',1));
    return;
  }
  const stepper = make('div',null,'stepper');
  stepper.setAttribute('role','group');
  stepper.setAttribute('aria-label','Quantity for '+product);
  const count = make('output',String(quantity));
  count.setAttribute('aria-label','Quantity in cart');
  stepper.append(quantityButton('−','Decrease quantity for','decrease',-1),count,
    quantityButton('+','Increase quantity for','increase',1));
  control.replaceChildren(stepper);
}
function renderBasket() {
  const entries = Object.entries(basket);
  const lines = $('#cart-lines');
  const total = entries.reduce((sum,[sku,quantity])=>sum+bySku.get(sku).price*quantity,0);
  $('#cart-count').textContent = entries.reduce((sum,[,quantity])=>sum+quantity,0);
  lines.replaceChildren();
  if(!entries.length) lines.append(make('p','Your cart is empty.','empty'));
  for(const [sku,quantity] of entries) {
    const item = bySku.get(sku);
    const line = make('article',null,'cart-line');
    const info = make('div');
    info.append(make('h3',item.name),make('p',item.variant,'variant'),make('strong',format(item.price*quantity)));
    line.append(info,purchaseControl(item));
    lines.append(line);
  }
  $('#cart-total').textContent = entries.length?'Subtotal '+format(total):'';
}
function saveBasket(){
  try {localStorage.setItem('grain-gauge-cart',JSON.stringify(basket));} catch {}
  renderBasket();
  for(const control of document.querySelectorAll('.purchase')) {
    if(Number(control.dataset.quantity)!==(basket[control.dataset.sku]||0)) renderPurchase(control);
  }
}
let feedbackTimer;
function addItems(items) {
  if(!Array.isArray(items)||!items.length||items.some(({sku,quantity})=>!bySku.get(sku)?.inStock||!Number.isInteger(quantity)||quantity<1)) {
    throw Error('One or more items are unavailable.');
  }
  for(const {sku,quantity} of items) basket[sku] = (basket[sku]||0)+quantity;
  saveBasket();
  const count = items.reduce((sum,{quantity})=>sum+quantity,0);
  $('#feedback').textContent = count===1?'Added to your cart':count+' items added to your cart';
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(()=>{$('#feedback').textContent='';},2600);
}
window.AfterformCart = async items => addItems(items);

function showDetail(){
  const item = bySku.get(location.hash.slice(1));
  if(!item) {
    if(detail.open) detail.close();
    return;
  }
  const body = $('#detail-body');
  const image = make('img',null,'detail-photo');
  Object.assign(image,{src:item.photo,alt:''});
  const title = make('h2',item.name);
  title.id = 'detail-title';
  const options = make('select');
  options.setAttribute('aria-label','Product size or finish');
  for(const variant of inventory.filter(product=>product.name===item.name)) {
    options.add(new Option(variant.variant,variant.sku,false,variant.sku===item.sku));
  }
  options.addEventListener('change',()=>{
    history.replaceState(null,'','#'+options.value);
    showDetail();
    $('#detail-body select').focus();
  });
  const info = make('div',null,'detail-info');
  info.append(title,make('p',item.label,'variant'),make('strong',format(item.price)),options,make('p','SKU '+item.sku,'variant'),
    item.inStock?purchaseControl(item):make('p','Out of stock','sold'));
  body.replaceChildren(image,info);
  if(!detail.open) detail.showModal();
}
detail.addEventListener('close',()=>{
  if(bySku.has(location.hash.slice(1))) history.replaceState(null,'',location.pathname+location.search);
});
$('.cart-trigger').addEventListener('click',()=>cart.showModal());
window.addEventListener('hashchange',showDetail);
renderCatalog();
renderBasket();
showDetail();
