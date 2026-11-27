const root=document.documentElement;
const hero=document.querySelector('.hero');
const heroImage=hero.querySelector('.hero-image');
const reel=document.querySelector('.campaign-reveal');
const stage=reel.querySelector('.campaign-stage');
const windowImage=reel.querySelector('.campaign-window');
const cover=windowImage.querySelector('img');
const intro=reel.querySelector('.campaign-intro');
const cards=[...reel.querySelectorAll('.campaign-piece')];
const masthead=document.querySelector('.masthead');
const reduction=matchMedia('(prefers-reduced-motion: reduce)');
const compact=matchMedia('(max-height: 490px)');
const clip=value=>Math.max(0,Math.min(1,value));
const glide=value=>{const u=clip(value);return u*u*(3-2*u);};
let scheduled=0;
let enabled=false;
let progress;

function render() {
  scheduled=0;
  const heroBox=hero.getBoundingClientRect();
  const reelBox=reel.getBoundingClientRect();
  const stageHeight=stage.offsetHeight;
  const mastheadHeight=masthead.offsetHeight;
  const travel=Math.max(1,reelBox.height-stageHeight);
  const heroProgress=clip(-heroBox.top/heroBox.height);
  const next=clip((mastheadHeight-reelBox.top)/travel);
  if (heroBox.bottom>=0) heroImage.style.transform='translate3d(0,'+(heroProgress*56).toFixed(2)+'px,0) scale('+(1+heroProgress*.065).toFixed(3)+')';
  if (next===progress) return;
  progress=next;
  const reduceCover=glide((next-.06)/.61);
  const windowFade=1-glide((next-.55)/.27);
  const moveX=reduceCover*(innerWidth>760?-23:0);
  const moveY=reduceCover*(innerWidth>760?0:-25);
  windowImage.style.transform='translate3d('+moveX+'%,'+moveY+'%,0) scale('+(1-reduceCover*.4)+')';
  windowImage.style.opacity=windowFade;
  windowImage.style.clipPath='inset('+(reduceCover*7)+'% '+(reduceCover*13)+'% round '+(reduceCover*8)+'px)';
  cover.style.transform='translate3d(0,'+(-7*reduceCover)+'px,0) scale('+(1.04+reduceCover*.045)+')';
  const introProgress=glide((next-.28)/.48);
  intro.style.opacity=introProgress;
  intro.style.transform='translate3d(0,'+(1-introProgress)*27+'px,0)';
  for(const [index,card] of cards.entries()){
    const reveal=glide((next-[.14,.21,.29][index])/[.41,.43,.44][index]);
    card.style.opacity=reveal;
    card.style.transform='translate3d(0,'+((1-reveal)*[53,40,32][index])+'px,0)';
    card.inert=reveal<.5;
  }
}

function schedule() {
  if(!scheduled)scheduled=requestAnimationFrame(render);
}

function resize() {
  progress=undefined;
  schedule();
}

function configure(){
  const next=!reduction.matches&&!compact.matches&&CSS.supports('position','sticky');
  if(next===enabled)return;
  enabled=next;
  root.classList.toggle('has-campaign',next);
  if(next){
    addEventListener('scroll',schedule,{passive:true});
    addEventListener('resize',resize,{passive:true});
    resize();
    return;
  }
  removeEventListener('scroll',schedule);
  removeEventListener('resize',resize);
  cancelAnimationFrame(scheduled);
  scheduled=0;
  for(const node of [heroImage,windowImage,cover,intro,...cards])node.removeAttribute('style');
  for(const card of cards)card.inert=false;
}

reduction.addEventListener('change',configure);
compact.addEventListener('change',configure);
configure();
