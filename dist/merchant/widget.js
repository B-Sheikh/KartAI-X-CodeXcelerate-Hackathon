(() => {
  const script = document.currentScript;
  const base = new URL(script.src).origin;
  const paths = {
    scan:'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3M7 12h10"/>',
    search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
    spark:'<path d="M12 3c0 5.2 3.8 9 9 9-5.2 0-9 3.8-9 9 0-5.2-3.8-9-9 5.2 0 9-3.8 9-9Z"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(Object.hasOwn(paths,name)?paths[name]:paths.scan)+'</svg>';

  function mount(storeId,{launcher=true}={}) {
    if(!/^[a-f0-9]{24}$/.test(storeId)) throw Error('Invalid Afterform store ID.');
    const endpoint=base+'/api/widget/'+storeId;
    const host=document.createElement('div');
    const root=host.attachShadow({mode:'open'});
    root.innerHTML='<link rel="stylesheet" href="'+base+'/merchant/widget.css"><button class="launcher" hidden type="button"></button>'+
      '<dialog aria-labelledby="title"><header><div><p class="store"></p><h2 id="title">Catalog assistant</h2></div><form method="dialog"><button class="close" aria-label="Close catalog assistant">×</button></form></header>'+
      '<p class="intro">Enter your product model and the part you need. We’ll check the store’s catalog.</p>'+
      '<form class="match"><label class="mode" hidden>What do you need?<select name="mode"><option value="compatibility">Check compatibility</option><option value="recommendation">Find products</option></select></label><div class="photo" hidden><label>Upload or take a photo<input type="file" name="photo" accept="image/jpeg,image/png,image/webp" capture="environment"></label><button type="button" class="analyse">Analyze photo</button><p>Analyzing a photo sends it to the configured vision provider.</p></div>'+
      '<div class="recommendation" hidden><label>What are you looking for?<input name="query" maxlength="250" placeholder="e.g. navy blazer for a meeting"></label><div class="filters"></div></div>'+
      '<div class="compatibility"><label>Part or tool type<input name="partType" list="parts" placeholder="e.g. bracket" required maxlength="80"></label><datalist id="parts"></datalist>'+
      '<label>Product model or standard<input name="model" placeholder="e.g. CH-100 or PH2" required maxlength="100"></label>'+
      '<details><summary>Measurements in millimetres</summary><div class="sizes"></div></details></div>'+
      '<button class="submit">Check the catalog</button></form>'+
      '<p class="status" role="status"></p><div class="matches"></div></dialog>';
    document.body.append(host);
    const $=selector=>root.querySelector(selector);
    const dialog=$('dialog'), status=$('.status'), results=$('.matches'), click=$('.launcher');
    const form=$('.match');
    let mode='compatibility';
    const fields=form.elements;
    function changeMode(next){
      mode=next;
      const recommending=mode==='recommendation';
      $('.compatibility').hidden=recommending;
      $('.recommendation').hidden=!recommending;
      fields.partType.required=fields.model.required=!recommending;
      $('.intro').textContent=recommending?'Describe what you want or use the store’s available filters.':'Enter a model or size standard and the part or tool you need.';
      results.replaceChildren();status.textContent='';
    }
    fields.mode.addEventListener('change',()=>changeMode(fields.mode.value));
    const keys=['length_mm','width_mm','height_mm'];
    for(const name of keys){
      const label=document.createElement('label');label.textContent=name.split('_')[0];
      const input=document.createElement('input');
      Object.assign(input,{name,type:'number',min:'0.01',max:'20000',step:'any',inputMode:'decimal'});
      label.append(input);$('.sizes').append(label);
    }
    async function api(suffix,data){
      const request={credentials:'omit'};
      if(data!==undefined){request.method='POST';request.headers={'Content-Type':'application/json'};request.body=JSON.stringify(data);}
      const response=await fetch(endpoint+'/'+suffix,request);
      const payload=await response.json();
      if(!response.ok) throw Error(payload.error || 'The part finder could not connect.');
      return payload;
    }
    const ready=api('config').then(({widget,photoAnalysis,modes=[],filters={}})=>{
      $('.store').textContent=widget.name;
      host.style.setProperty('--af-color',widget.color);
      const rgb=widget.color.slice(1).match(/../g).map(hex=>parseInt(hex,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
      host.style.setProperty('--af-text',(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])>.179?'#121018':'#fff');
      click.dataset.placement=widget.placement;
      click.innerHTML=icon(widget.icon);
      click.append(document.createTextNode(widget.label));
      click.hidden=!launcher;
      $('.photo').hidden=!photoAnalysis;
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
    function show(result){
      results.replaceChildren();
      const options=(result.supportedPartTypes||[]).map(value=>Object.assign(document.createElement('option'),{value}));
      $('#parts').replaceChildren(...options);
      if(result.observation){
        const hint=result.observation;
        status.textContent=[hint.suggestedPartType?'Likely part: '+hint.suggestedPartType+'.':'',hint.modelHint?'Possible model: '+hint.modelHint+'.':'',hint.description,mode==='recommendation'?'Review the suggested description and search the catalog.':'Confirm the part and model, then check the catalog.'].filter(Boolean).join(' ');
        if(hint.suggestedPartType){const target=mode==='recommendation'?fields.query:fields.partType;if(!target.value)target.value=hint.suggestedPartType;}
        return;
      }
      if(['matched','recommended'].includes(result.status)){
        status.textContent=result.status==='matched'?'Matched using the store catalog.':'Catalog suggestions based on your search.';
        for(const item of result.matches){
          const p=document.createElement('p');
          const a=document.createElement('a');
          a.href=item.productUrl;a.textContent=item.name+' · '+item.sku;a.target='_blank';a.rel='noopener noreferrer';
          if(item.imageUrl){
            const img=document.createElement('img');img.src=item.imageUrl;img.alt='';img.referrerPolicy='no-referrer';
            img.addEventListener('error',()=>img.remove(),{once:true});p.append(img);
          }
          const details=document.createElement('span');
          details.append(a);
          const meta=item.evidence?.model||[item.preferences?.color,...(item.preferences?.sizes||[])].filter(Boolean).join(' · ');
          if(meta){const small=document.createElement('small');small.textContent=meta;details.append(small);}
          p.append(details);results.append(p);
        }
      }else if(result.status==='needs_details'&&!result.required){
        status.textContent='Describe a product or choose a filter to start.';
      }else if(result.status==='needs_details'){
        status.textContent='Enter '+result.required.map(field=>({partType:'the part type',model:'the product model',length_mm:'length',width_mm:'width',height_mm:'height'})[field]).join(' and ')+' to narrow the match.';
        if(result.required.some(field=>keys.includes(field))) $('details').open=true;
        form.elements[result.required[0]]?.focus();
      }else status.textContent=({no_match:'No catalog item matches these details.',ambiguous:'Several parts match. Ask the store to confirm the fit.',catalog_unavailable:'The store has not uploaded a catalog yet.'})[result.status]||'No match.';
    }
    async function run(request){
      const controls=[...form.querySelectorAll('button,select')];controls.forEach(control=>control.disabled=true);
      status.textContent='Checking…';results.replaceChildren();
      try{show(await request());}catch(error){status.textContent=error.message;}
      finally{controls.forEach(control=>control.disabled=false);}
    }
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if(mode==='recommendation'){
        const data=Object.fromEntries(new FormData(form));
        void run(()=>api('match',{intent:mode,query:data.query,size:data.size,audience:data.audience,color:data.color}));
        return;
      }
      const data={partType:form.elements.partType.value,model:form.elements.model.value};
      for(const name of keys){const value=form.elements[name].value;if(value)data[name]=Number(value);}
      void run(()=>api('match',data));
    });
    $('.analyse').addEventListener('click',()=>{
      const file=form.elements.photo.files[0];
      if(!file){status.textContent='Choose a photo first.';return;}
      if(file.size>2*1024*1024){status.textContent='Choose a photo up to 2 MB.';return;}
      void run(async()=>{
        const data=await new Promise((resolve,reject)=>{
          const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Could not read the photo.'));reader.readAsDataURL(file);
        });
        return api('match',{photo:data,intent:mode});
      });
    });
    return {ready,open:()=>{if(!dialog.open)dialog.showModal();},destroy:()=>host.remove()};
  }

  window.AfterformParts={mount,icon};
  if(script.dataset.afterformStore) mount(script.dataset.afterformStore);
})();
