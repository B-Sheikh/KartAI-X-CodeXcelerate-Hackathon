export function setupPhotoTransfer(loadPhoto) {
  const button=document.querySelector('#phone-transfer');
  const camera=document.querySelector('#camera-trigger');
  const mobile=Boolean(navigator.userAgentData?.mobile) || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  camera.hidden=!mobile;
  button.hidden=mobile;
  const dialog=document.querySelector('#transfer-dialog');
  const status=dialog.querySelector('[role="status"]');
  const image=dialog.querySelector('img');
  const link=dialog.querySelector('a');
  let active;

  function cancel() {
    if(!active)return;
    const current=active;
    active=null;
    clearTimeout(current.timer);
    if(current.image)URL.revokeObjectURL(current.image);
    if(current.key)fetch('/api/photo-transfer/photo',{method:'DELETE',headers:{'X-Photo-Transfer':current.key},keepalive:true}).catch(()=>{});
  }
  dialog.addEventListener('close',cancel);
  async function poll(current,expires) {
    if(active!==current)return;
    try {
      const response=await fetch('/api/photo-transfer/photo',{headers:{'X-Photo-Transfer':current.key},cache:'no-store',signal:AbortSignal.timeout(6000)});
      if(active!==current)return;
      if(response.status===204&&Date.now()<expires) {
        current.timer=setTimeout(()=>poll(current,expires),1500);
      } else if(response.ok&&response.headers.get('content-type')==='image/jpeg') {
        const photo=await response.blob();
        if(active!==current)return;
        current.key='';
        dialog.close();
        await loadPhoto(photo,'Photo from your phone');
      } else {
        status.textContent='This QR code expired. Close this window and choose Use my phone again.';
        image.hidden=link.hidden=true;
      }
    } catch {
      if(active!==current)return;
      if(Date.now()<expires) current.timer=setTimeout(()=>poll(current,expires),2000);
      else {
        image.hidden=link.hidden=true;
        status.textContent='The connection timed out. Close this window and try again.';
      }
    }
  }
  button.addEventListener('click',async()=>{
    cancel();
    const current={};
    active=current;
    image.hidden=link.hidden=true;
    status.textContent='Creating your QR code…';
    dialog.showModal();
    try {
      const response=await fetch('/api/photo-transfer/new',{method:'POST',signal:AbortSignal.timeout(6000)});
      if(!response.ok) throw new Error();
      const result=await response.json();
      if(active!==current) {
        fetch('/api/photo-transfer/photo',{method:'DELETE',headers:{'X-Photo-Transfer':result.download},keepalive:true}).catch(()=>{});
        return;
      }
      current.key=result.download;
      current.image=URL.createObjectURL(new Blob([result.qr],{type:'image/svg+xml'}));
      image.src=current.image;
      link.href=result.url;
      image.hidden=link.hidden=false;
      status.textContent='Scan this code with your phone camera. This code expires in 5 minutes.';
      void poll(current,result.expires);
    } catch {
      if(active===current)status.textContent='Could not create a QR code. Try again or choose a file on this device.';
    }
  });
}
