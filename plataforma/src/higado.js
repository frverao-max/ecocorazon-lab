// La vista ocupa su propio documento para aislar estilos, eventos y animación.
// Los motores y los datos se leen desde el HTML principal, sin rutas del servidor local.
(()=>{
  if(typeof window==='undefined'||!window.location)return;
  const tab=document.getElementById('model-hepatic-tab'),route='#higado';
  const assets={'hra-cardiac-atlas':'atlas-packed-heart','thorax-angiotac':'atlas-packed-thorax'};
  let frame=null,returnHash='';
  function unpack(id){
    const raw=atob(document.getElementById(id).textContent.trim());
    const bytes=new Uint8Array(raw.length);
    for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
    return bytes;
  }
  function close(){
    if(!frame)return;
    frame.remove();frame=null;
    document.body.classList.remove('hepatic-active');
    tab.setAttribute('aria-pressed','false');
    tab.focus({preventScroll:true});
  }
  function show(demo=true){
    if(frame)frame.remove();
    const page=document.createElement('iframe');
    frame=page;
    page.id='hepatic-viewer';
    page.title='Hígado, cava y aurícula derecha';
    page.addEventListener('load',()=>{
      if(frame!==page)return;
      const doc=page.contentDocument;
      doc.getElementById('return-eco').onclick=event=>{
        event.preventDefault();
        history.replaceState(history.state,'',location.pathname+location.search+returnHash);
        close();
      };
      doc.getElementById('help').checked=document.getElementById('show-help').checked;
      try{
        mountHepatic(page.contentWindow,{
          demo,practice:readData('practice-data'),binary:name=>unpack(assets[name]),
          active:()=>frame===page,reset:()=>show(false)
        });
      }catch(error){
        doc.getElementById('loading').textContent='No se pudo iniciar la vista hepática. '+error.message;
        console.error(error);
      }
    },{once:true});
    page.srcdoc=fflate.strFromU8(fflate.gunzipSync(unpack('hepatic-screen')));
    tab.setAttribute('aria-pressed','true');
    document.body.classList.add('hepatic-active');
    document.body.appendChild(page);
  }
  tab.addEventListener('click',()=>{
    returnHash=location.hash==='#atlas-dinamico'?'':location.hash;
    location.hash=route;
  });
  function sync(){
    if(location.hash===route){if(!frame)show();}
    else close();
  }
  window.addEventListener('hashchange',sync);
  sync();
})();
