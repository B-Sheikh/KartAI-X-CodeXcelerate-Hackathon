const swatches=[...document.querySelectorAll('[data-swatch]')];
const sample=document.querySelector('.example-launcher');
for(const button of swatches) button.addEventListener('click',()=>{
  for(const item of swatches) item.setAttribute('aria-pressed',String(item===button));
  sample.dataset.color=button.dataset.swatch;
});
