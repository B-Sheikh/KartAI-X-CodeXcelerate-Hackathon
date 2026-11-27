const campaign = document.querySelector('.campaign-reveal');
const images = [...campaign.querySelectorAll('.campaign-photo img')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const entrances = [
  { offset:0, distance:5.2, zoom:.13 },
  { offset:.09, distance:3.6, zoom:.10 },
  { offset:.13, distance:2.8, zoom:.08 }
];
let frame = 0;
let previous;

function paint() {
  frame = 0;
  const {top} = campaign.getBoundingClientRect();
  const viewport = window.innerHeight;
  const progress = Math.max(0,Math.min(1,(viewport - top)/(viewport * .74)));
  if (progress === previous) return;
  previous = progress;

  for (const [index,image] of images.entries()) {
    const {offset,distance,zoom} = entrances[index];
    const phase = Math.max(0,(progress-offset)/(1-offset));
    const remaining = (1-phase)**2;
    image.style.setProperty('--campaign-y',(distance*remaining).toFixed(2)+'%');
    image.style.setProperty('--campaign-scale',(1+zoom*remaining).toFixed(3));
    image.style.setProperty('--campaign-opacity',(1-.23*remaining).toFixed(3));
  }
}

function queuePaint() {
  if (!frame) frame = requestAnimationFrame(paint);
}

function configure() {
  previous = undefined;
  if (!reducedMotion.matches) {
    addEventListener('scroll',queuePaint,{passive:true});
    addEventListener('resize',queuePaint);
    queuePaint();
    return;
  }
  removeEventListener('scroll',queuePaint);
  removeEventListener('resize',queuePaint);
  cancelAnimationFrame(frame);
  frame = 0;
  for (const image of images) {
    image.style.removeProperty('--campaign-y');
    image.style.removeProperty('--campaign-scale');
    image.style.removeProperty('--campaign-opacity');
  }
}

reducedMotion.addEventListener('change',configure);
configure();
