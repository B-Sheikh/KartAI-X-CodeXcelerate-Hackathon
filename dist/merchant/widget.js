(() => {
  const script = document.currentScript;
  const base = new URL(script.src).origin;
  const paths = {
    camera:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="m8 6 1.5-2h5L16 6"/><circle cx="12" cy="13" r="3"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    scan:'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3M7 12h10"/>',
    search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
    spark:'<path d="M12 3c0 5.2 3.8 9 9 9-5.2 0-9 3.8-9 9 0-5.2-3.8-9-9 5.2 0 9-3.8 9-9Z"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(Object.hasOwn(paths,name)?paths[name]:paths.scan)+'</svg>';

  function mount(storeId,{launcher=true,cart=window.AfterformCart}={}) {
    if(!/^[a-f0-9]{24}$/.test(storeId)) throw Error('Invalid Afterform store ID.');
    const endpoint=base+'/api/widget/'+storeId;
    const host=document.createElement('div');
    const root=host.attachShadow({mode:'open'});
    root.innerHTML='<link rel="stylesheet" href="'+base+'/merchant/widget.css"><button class="launcher" hidden type="button"></button>'+
      '<dialog aria-labelledby="title"><header><div><h2 id="title">Find the right item</h2><p class="store"></p></div><form method="dialog"><button class="close" aria-label="Close catalog assistant">'+icon('close')+'</button></form></header>'+
      '<p class="intro">Enter your product model and the part you need. We’ll check the store’s catalog.</p>'+
      '<a class="whatsapp-link" target="_blank" rel="noopener noreferrer" hidden>Chat with this store on WhatsApp</a>'+
      '<form class="match"><label class="mode" hidden>What do you need?<select name="mode"><option value="compatibility">Check compatibility</option><option value="recommendation">Find products</option></select></label>'+
      '<section class="photo" aria-labelledby="photo-title" hidden>'+
      '<h3 id="photo-title">Start with a photo</h3><p>Use good lighting and keep the item steady. Include the model label if you can.</p>'+
      '<div class="viewfinder" hidden><video autoplay muted playsinline aria-label="Live camera preview"></video></div>'+
      '<figure class="photo-preview" hidden><img alt="Your product photo"><figcaption>Check that the item and any labels are sharp and easy to read.</figcaption></figure>'+
      '<div class="photo-actions"><button class="camera" type="button">'+icon('camera')+'Use camera</button><button class="upload" type="button">Upload a photo</button>'+
      '<button class="snapshot" type="button" hidden>Take photo</button><button class="cancel-camera" type="button" hidden>Cancel</button>'+
      '<button class="analyse" type="button" hidden>Use photo</button><button class="retake" type="button" hidden>Retake</button></div>'+
      '<input class="file" type="file" accept="image/jpeg,image/png,image/webp" hidden><input class="capture" type="file" accept="image/*" capture="environment" hidden>'+
      '<p class="photo-note" hidden>When you choose Use photo, it is sent to our image analysis provider.</p><p class="photo-status" role="status"></p></section>'+
      '<div class="observation" hidden><h3>Photo findings</h3><dl></dl><p></p><button type="button" class="cart-button finish-search" hidden>View paint suggestion</button></div>'+
      '<div class="manual-title" hidden><h3>Search the catalog</h3><p>Confirm the details below or enter them by hand.</p></div>'+
      '<div class="recommendation" hidden><label>What are you looking for?<input name="query" maxlength="250"></label><div class="filters"></div></div>'+
      '<div class="compatibility"><label>Part or tool type<input name="partType" list="parts" placeholder="e.g. bracket" required maxlength="80"></label><datalist id="parts"></datalist>'+
      '<label>Product model or standard (if known)<input name="model" placeholder="Leave blank if unknown" maxlength="100"></label>'+
      '<details><summary>Measurements in millimetres</summary><div class="sizes"></div></details></div>'+
      '<button class="submit">Check the catalog</button></form>'+
      '<p class="status" role="status"></p><section class="photo-finish" aria-label="Photo and paint suggestions" hidden></section><div class="matches"></div><div class="cart-toast" role="status" aria-atomic="true"></div></dialog>';
    document.body.append(host);
    const $=selector=>root.querySelector(selector);
    const dialog=$('dialog'), status=$('.status'), results=$('.matches'), click=$('.launcher');
    const form=$('.match');
    const toast=$('.cart-toast');
    let toastTimer;
    function showCartToast(message,tone='success') {
      clearTimeout(toastTimer);
      toast.dataset.tone=tone;
      toast.textContent=message;
      if(message) toastTimer=setTimeout(()=>{toast.textContent='';},tone==='error'?6500:4200);
    }
    let mode='compatibility', photoEnabled=false, finishEnabled=false;
    const fields=form.elements;
    const video=$('video'), viewfinder=$('.viewfinder'), preview=$('.photo-preview'), photoStatus=$('.photo-status');
    const photoButtons=['camera','upload','snapshot','cancel-camera','analyse','retake'].map(name=>$('.'+name));
    let stream, cameraAttempt=0, imageAttempt=0, pendingPhoto=null, lastSource='file', busy=false;
    const photoPrefills=new Map();

    function photoStage(stage) {
      photoButtons.forEach((button,index)=>{button.hidden=['start','start','live','live','review','review'][index]!==stage;});
      viewfinder.hidden=stage!=='live';
      preview.hidden=stage!=='review';
      $('.photo-note').hidden=stage!=='review';
    }
    function stopCamera() {
      cameraAttempt++;
      stream?.getTracks().forEach(track=>track.stop());
      stream=null;
      video.srcObject=null;
    }
    function clearPhotoHints() {
      $('.photo-finish').hidden=true;
      $('.photo-finish').replaceChildren();
      $('.observation').hidden=true;
      for(const [field,value] of photoPrefills) {
        if(field.value===value) field.value='';
      }
      photoPrefills.clear();
      $('.manual-title p').textContent='Confirm the details below or enter them by hand.';
    }
    function prefill(field,value) {
      if(!field.value&&value) {
        field.value=value;
        photoPrefills.set(field,value);
      }
    }
    function resetPhoto() {
      imageAttempt++;
      stopCamera();
      pendingPhoto=null;
      clearPhotoHints();
      preview.querySelector('img').removeAttribute('src');
      photoStage('start');
      photoStatus.textContent='';
    }
    async function openCamera() {
      lastSource='camera';
      if(matchMedia('(pointer: coarse)').matches||!navigator.mediaDevices?.getUserMedia) {
        $('.capture').click();
        return;
      }
      imageAttempt++;
      stopCamera();
      const attempt=cameraAttempt;
      photoStatus.textContent='Waiting for camera permission…';
      try {
        const next=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false}).catch(error=>{
          if(attempt!==cameraAttempt||!['NotFoundError','OverconstrainedError'].includes(error.name)) throw error;
          return navigator.mediaDevices.getUserMedia({video:true,audio:false});
        });
        if(attempt!==cameraAttempt||!dialog.open) {
          next.getTracks().forEach(track=>track.stop());
          return;
        }
        stream=next;
        photoStage('live');
        $('.snapshot').disabled=true;
        video.srcObject=stream;
        await video.play();
        if(attempt!==cameraAttempt) return;
        photoStatus.textContent='';
        $('.snapshot').disabled=false;
        $('.snapshot').focus();
      } catch {
        if(attempt!==cameraAttempt) return;
        stopCamera();
        photoStage('start');
        photoStatus.textContent='Camera unavailable. Choose Upload a photo to continue.';
      }
    }
    function encodePhoto(source,width,height) {
      if(!width||!height) throw Error('Could not read the image.');
      const scale=Math.min(1,1600/Math.max(width,height));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(width*scale));
      canvas.height=Math.max(1,Math.round(height*scale));
      const context=canvas.getContext('2d');
      context.fillStyle='white';
      context.fillRect(0,0,canvas.width,canvas.height);
      context.drawImage(source,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/jpeg',.83);
    }
    function reviewPhoto(data) {
      stopCamera();
      pendingPhoto=data;
      clearPhotoHints();
      preview.querySelector('img').src=data;
      photoStage('review');
      photoStatus.textContent='';
      $('.analyse').focus();
    }
    async function loadPhoto(input,source) {
      const file=input.files[0];
      input.value='';
      if(!file) return;
      lastSource=source;
      stopCamera();
      const attempt=++imageAttempt;
      let bitmap;
      try {
        if(file.size>20*1024*1024) throw Error('Choose a photo under 20 MB.');
        bitmap=await createImageBitmap(file);
        if(attempt!==imageAttempt||!dialog.open) return;
        reviewPhoto(encodePhoto(bitmap,bitmap.width,bitmap.height));
      } catch (error) {
        if(attempt!==imageAttempt) return;
        photoStatus.textContent=file.size>20*1024*1024?error.message:'Choose a readable JPG, PNG, or WebP photo.';
      } finally {bitmap?.close();}
    }
    $('.camera').addEventListener('click',openCamera);
    $('.upload').addEventListener('click',()=>$('.file').click());
    $('.file').addEventListener('change',event=>loadPhoto(event.target,'file'));
    $('.capture').addEventListener('change',event=>loadPhoto(event.target,'camera'));
    $('.snapshot').addEventListener('click',()=>{
      try {reviewPhoto(encodePhoto(video,video.videoWidth,video.videoHeight));}
      catch {photoStatus.textContent='The camera is still starting. Try again in a moment.';}
    });
    $('.cancel-camera').addEventListener('click',()=>{
      resetPhoto();
      $('.camera').focus();
    });
    $('.retake').addEventListener('click',()=>{
      resetPhoto();
      if(lastSource==='camera') void openCamera();
      else $('.file').click();
    });
    dialog.addEventListener('close',()=>{
      resetPhoto();
      showCartToast('');
      status.textContent='';
      results.replaceChildren();
    });

    function changeMode(next){
      mode=next;
      const recommending=mode==='recommendation';
      $('.compatibility').hidden=recommending;
      $('.recommendation').hidden=!recommending;
      fields.partType.required=!recommending;
      $('.intro').textContent=photoEnabled
        ?'Start with a photo or enter the details to look for a match.'
        :recommending?'Describe what you want or use the store’s available filters.':'Enter a model or size standard and the part or tool you need.';
      results.replaceChildren();status.textContent='';
      clearPhotoHints();
    }
    fields.mode.addEventListener('change',()=>changeMode(fields.mode.value));
    const keys=['length_mm','width_mm','height_mm'];
    for(const name of keys){
      const label=document.createElement('label');label.textContent=name.split('_')[0];
      const input=document.createElement('input');
      Object.assign(input,{name,type:'number',min:'0.01',max:'20000',step:'any',inputMode:'decimal',placeholder:'Optional'});
      label.append(input);$('.sizes').append(label);
    }
    async function api(suffix,data){
      const request={credentials:'omit',signal:AbortSignal.timeout(130000)};
      if(data!==undefined){request.method='POST';request.headers={'Content-Type':'application/json'};request.body=JSON.stringify(data);}
      const response=await fetch(endpoint+'/'+suffix,request).catch(()=>{
        throw Error('Could not connect. Check your connection and try again.');
      });
      const payload=await response.json().catch(()=>({}));
      if(!response.ok) throw Error(payload.error || 'The catalog assistant could not connect. Try again.');
      return payload;
    }
    const ready=api('config').then(({widget,photoAnalysis,finishSearch,modes=[],filters={},whatsappUrl})=>{
      $('.store').textContent=widget.name;
      if(whatsappUrl) {
        $('.whatsapp-link').href=whatsappUrl;
        $('.whatsapp-link').hidden=false;
      }
      host.style.setProperty('--af-color',widget.color);
      const rgb=widget.color.slice(1).match(/../g).map(hex=>parseInt(hex,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
      host.style.setProperty('--af-text',(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])>.179?'#121018':'#fff');
      click.dataset.placement=widget.placement;
      click.innerHTML=icon(widget.icon);
      click.append(document.createTextNode(widget.label));
      click.hidden=!launcher;
      photoEnabled=photoAnalysis;
      finishEnabled=finishSearch;
      $('.photo').hidden=!photoEnabled;
      $('.manual-title').hidden=!photoEnabled;
      $('.mode').hidden=modes.length<2;
      for(const [field,label] of [['sizes','Size'],['audience','Wardrobe'],['color','Color']]){
        if(!filters[field]?.length)continue;
        const wrapper=document.createElement('label');wrapper.textContent=label;
        const select=document.createElement('select');select.name=field==='sizes'?'size':field;select.setAttribute('aria-label',label);
        select.append(new Option('Any',''),...filters[field].map(value=>new Option(value,value)));
        wrapper.append(select);$('.filters').append(wrapper);
      }
      fields.mode.value=modes.length===1?modes[0]:'compatibility';
      changeMode(fields.mode.value);
      if(launcher && location.origin===widget.websiteOrigin) api('loaded',{}).catch(()=>{});
      return true;
    }).catch(error=>{status.textContent=error.message;form.hidden=true;return false;});
    click.addEventListener('click',()=>dialog.showModal());
    function resultCard(item) {
      const row=document.createElement('article');
      row.className='result';
      if(item.imageUrl){
        const image=document.createElement('img');
        image.src=item.imageUrl;image.alt='';image.referrerPolicy='no-referrer';
        image.addEventListener('error',()=>image.remove(),{once:true});
        row.append(image);
      }
      const details=document.createElement('div');
      const title=document.createElement('a');
      title.href=item.productUrl;title.textContent=item.name;
      const meta=document.createElement('p');
      const sizes=Object.entries(item.size||{}).map(([field,value])=>field.split('_')[0]+' '+value+' mm');
      meta.textContent=[item.sku,item.evidence?.model,item.preferences?.color,...(item.preferences?.sizes||[]),...sizes].filter(Boolean).join(' · ');
      details.append(title,meta);
      const availability=document.createElement('p');
      availability.className='availability';
      let price='';
      if(item.price!==undefined&&item.currency) price=new Intl.NumberFormat(undefined,{style:'currency',currency:item.currency}).format(item.price);
      availability.textContent=[price,{in_stock:'In stock',out_of_stock:'Out of stock'}[item.stock]].filter(Boolean).join(' · ');
      if(availability.textContent) details.append(availability);
      if(typeof cart==='function'&&item.stock!=='out_of_stock') details.append(cartButton('Add to cart',[item]));
      row.append(details);
      return row;
    }
    function cartButton(label,items) {
      const button=document.createElement('button');
      button.className='cart-button';button.type='button';button.textContent=label;
      button.addEventListener('click',async()=>{
        const buttons=[...dialog.querySelectorAll('.result .cart-button,.matches > .cart-button')];
        buttons.forEach(control=>{control.disabled=true;});
        try {
          await cart(items.map(({sku})=>({sku,quantity:1})));
          if(dialog.open) showCartToast(items.length===1?'Item added to your cart.':items.length+' items added to your cart.');
        } catch {
          if(dialog.open) showCartToast('Could not add the items. Check your cart before trying again.','error');
        } finally {buttons.forEach(control=>{control.disabled=false;});}
      });
      return button;
    }
    function photoColor(hint) {
      const descriptions=[hint.color,hint.description];
      for(const description of descriptions) {
        const wood=description?.match(/\b((?:very dark|dark|light|golden|honey|warm)\s+(?:brown|tan|gray|grey)|espresso|walnut|chestnut|brown|tan|gray|grey|beige)\s+(?:wood(?:en)?\b|(?:chair |furniture )?frame\b)/i);
        if(wood) return wood[1];
      }
      return hint.color||'';
    }
    function showObservation(hint) {
      const panel=$('.observation');
      const text=panel.querySelector('p');
      const labels=panel.querySelector('dl');
      text.textContent=hint.description||'Try a closer photo of the item or enter what you know.';
      labels.replaceChildren();
      for(const [label,value] of [['Item',hint.item],['Visible color',hint.color],['Visible brand',hint.brand],['Suggested part',hint.suggestedPartType],['Model to confirm',hint.modelHint]]) {
        if(!value) continue;
        const term=document.createElement('dt'), definition=document.createElement('dd');
        const row=document.createElement('div');
        term.textContent=label;definition.textContent=value;
        row.append(term,definition);
        labels.append(row);
      }
      panel.hidden=false;
      const finish=panel.querySelector('.finish-search');
      finish.hidden=!finishEnabled||!hint.color;
      finish.onclick=()=>$('.photo-finish').scrollIntoView({block:'nearest'});
      if(mode==='recommendation') prefill(fields.query,hint.suggestedPartType||hint.item);
      if(mode==='compatibility') {
        prefill(fields.partType,hint.suggestedPartType);
        prefill(fields.model,hint.modelHint);
      }
      $('.manual-title p').textContent=mode==='recommendation'
        ?'Review what you want to look for, then search the catalog.'
        :'Enter the part you need. Add a readable model code or measurements if you have them.';
    }
    function showPhotoFinish(finish) {
      if(!finish) return;
      const panel=$('.photo-finish');
      const heading=document.createElement('h3');
      heading.textContent='Paint suggestion';
      panel.replaceChildren(heading);
      const note=document.createElement('p');
      note.textContent=finish.status==='finish'
        ?'Closest catalog paint shade. Compare a swatch in daylight before painting.'
        :finish.status==='no_finish'?'No catalog paint shade found for this photo.':'Paint suggestions are temporarily unavailable.';
      panel.append(note,...finish.matches.map(resultCard),...(finish.related||[]).map(resultCard));
      panel.hidden=false;
    }
    function show(result){
      results.replaceChildren();
      const options=(result.supportedPartTypes||[]).map(value=>Object.assign(document.createElement('option'),{value}));
      $('#parts').replaceChildren(...options);
      if(result.observation){
        showObservation(result.observation);
        photoStatus.textContent='Photo analyzed. Review the details below.';
        $('.observation').scrollIntoView({block:'nearest'});
        return;
      }
      if(['matched','recommended','possible','finish'].includes(result.status)){
        status.textContent={
          matched:'Matched using the store catalog.',
          recommended:'Catalog suggestions based on your search.',
          possible:'Possible replacements. Check the dimensions and mounting before buying.',
          finish:'Closest catalog shade for the visible color. Compare a swatch in daylight before painting.'
        }[result.status];
        results.append(...result.matches.map(resultCard));
        if(result.related?.length){
          const heading=document.createElement('h3');
          heading.className='related-title';heading.textContent='Related items from the store';
          results.append(heading,...result.related.map(resultCard));
          const bundle=[...result.matches,...result.related];
          if(typeof cart==='function'&&bundle.every(item=>item.stock!=='out_of_stock')) results.append(cartButton('Add all to cart',bundle));
        }
      }else if(result.status==='no_finish'){
        status.textContent='No paint in this store’s catalog matches the visible shade.';
      }else if(result.status==='needs_details'&&!result.required){
        status.textContent='Describe a product or choose a filter to start.';
      }else if(result.status==='needs_details'){
        status.textContent='Enter '+result.required.map(field=>({partType:'the part type',model:'the product model',length_mm:'length',width_mm:'width',height_mm:'height'})[field]).join(' and ')+' to narrow the match.';
        if(result.required.some(field=>keys.includes(field))) $('details').open=true;
        form.elements[result.required[0]]?.focus();
      }else status.textContent=({no_match:'No listing matches those details. Double-check the model or contact the store about availability.',ambiguous:'Several parts match. Ask the store to confirm the fit.',catalog_unavailable:'The store has not uploaded a catalog yet.'})[result.status]||'No match.';
    }
    async function run(request,{message='Checking the catalog…',target=status,isCurrent=()=>dialog.open}={}){
      if(busy) return;
      busy=true;
      const controls=[...form.querySelectorAll('button,select')];
      controls.forEach(control=>{control.disabled=true;});
      if(target===photoStatus) {
        clearPhotoHints();
        status.textContent='';
      }
      target.textContent=message;
      results.replaceChildren();
      try {
        const result=await request();
        if(isCurrent()) {
          target.textContent='';
          if(result.observation) {
            const hint=result.observation;
            hint.color=photoColor(hint);
            let finish;
            if(finishEnabled&&hint.color) {
              finish=await api('match',{intent:'recommendation',finishColor:hint.color}).catch(()=>({status:'unavailable',matches:[]}));
              if(!isCurrent()) return;
            }
            showPhotoFinish(finish);
          }
          show(result);
          if(target===status) status.scrollIntoView({block:'nearest'});
          else if(!result.observation) target.textContent=status.textContent;
        }
      } catch(error) {
        if(isCurrent()) target.textContent=error.message;
      } finally {
        busy=false;
        controls.forEach(control=>{control.disabled=false;});
        $('.snapshot').disabled=!video.videoWidth;
        if(target===photoStatus&&isCurrent()) $('.analyse').focus({preventScroll:true});
      }
    }
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if(mode==='recommendation'){
        const data=Object.fromEntries(new FormData(form));
        void run(()=>api('match',{intent:mode,query:data.query,size:data.size,audience:data.audience,color:data.color}));
        return;
      }
      const data={partType:form.elements.partType.value,model:form.elements.model.value,allowUnverified:true};
      for(const name of keys){const value=form.elements[name].value;if(value)data[name]=Number(value);}
      void run(()=>api('match',data));
    });
    $('.analyse').addEventListener('click',()=>{
      if(!pendingPhoto||busy) return;
      const attempt=imageAttempt;
      void run(()=>api('match',{photo:pendingPhoto,intent:mode}),{
        message:'Looking at your photo…',target:photoStatus,
        isCurrent:()=>attempt===imageAttempt&&dialog.open
      });
    });
    return {ready,open:()=>{if(!dialog.open)dialog.showModal();},destroy:()=>{resetPhoto();host.remove();}};
  }

  window.AfterformParts={mount,icon};
  if(script.dataset.afterformStore) mount(script.dataset.afterformStore);
})();
