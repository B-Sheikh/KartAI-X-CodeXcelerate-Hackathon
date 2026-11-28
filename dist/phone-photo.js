const form=document.querySelector('form');
const status=document.querySelector('[role="status"]');
const preview=document.querySelector('img');
const submit=form.querySelector('button');
const key=location.hash.slice(1);
history.replaceState(null,'',location.pathname);
let file;
let previewUrl;
if(!/^[a-f0-9]{48}$/.test(key)) {
  form.hidden=true;
  status.textContent='Open the photo QR code from Afterform on your laptop.';
}
for(const input of form.querySelectorAll('input[type=file]')) {
  input.addEventListener('change',()=>{
    if(!input.files[0])return;
    file=input.files[0];
    if(previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl=URL.createObjectURL(file);
    preview.src=previewUrl;
    preview.hidden=false;
    submit.disabled=false;
    status.textContent='Photo ready to send.';
  });
}
async function prepare(imageFile) {
  if(imageFile.size>25*1024*1024)throw new Error('Choose a photo smaller than 25 MB.');
  const bitmap=await createImageBitmap(imageFile);
  const canvas=document.createElement('canvas');
  try {
    const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext('2d',{alpha:false});
    context.fillStyle='white';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const jpeg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.82));
    if(!jpeg||jpeg.size>2*1024*1024)throw new Error('Choose a smaller photo.');
    return jpeg;
  } finally { bitmap.close(); }
}
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!file)return;
  submit.disabled=true;
  status.textContent='Sending your photo…';
  try {
    const photo=await prepare(file);
    const response=await fetch('/api/photo-transfer/upload',{method:'POST',headers:{'X-Photo-Transfer':key,'Content-Type':'image/jpeg'},body:photo,signal:AbortSignal.timeout(20000)});
    if(!response.ok) throw new Error((await response.json()).error);
    form.hidden=true;
    URL.revokeObjectURL(previewUrl);
    status.textContent='Photo sent. You can return to your laptop.';
  } catch(error) {
    status.textContent=error.name==='EncodingError'||error.name==='InvalidStateError'?'This photo could not be opened. Try taking a new photo.':(error.message||'Could not send the photo.');
    submit.disabled=false;
  }
});
