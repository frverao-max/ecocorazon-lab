// A single-document mode. The verified laboratory runtime is mounted lazily;
// it shares the published page and keeps the static 08 session available.
(()=>{
  const host=document.getElementById('atlas-mode'),tab=document.getElementById('model-atlas-tab');
  let runtime=null,pending=null,previous=[];
  const otherTabs=['model-practice-tab','model-heart-tab'].map(id=>document.getElementById(id));
  const descriptions={window:'Selecciona una postura de partida con apoyo, orientación y profundidad. El corte se calcula a partir de las mallas actuales.',marker:'Espeja imagen y rótulos para mostrar el lado de la marca física del transductor. La postura y el plano se conservan.',layers:'Aísla la visualización 3D. La adquisición conserva todas las estructuras.',slx:'Desplaza el apoyo lateralmente en centímetros sin alterar la orientación.',sly:'Desplaza el apoyo hacia cabeza o pies en centímetros.',rotate:'Gira la sonda alrededor del eje del haz; conserva el punto de apoyo.',tilt:'Inclina la sonda alrededor de un eje local; conserva el apoyo.',rock:'Balancea la sonda alrededor del eje local restante.',depth:'Distancia máxima del haz en centímetros.',gain:'Amplifica la envolvente de ecos antes de la compresión logarítmica.',freq:'Frecuencia ilustrativa en MHz. Modifica atenuación y anchura acústica del modelo.',focus:'Profundidad de menor anchura de haz en centímetros.','tgc-near':'Compensa los ecos en el campo cercano.','tgc-mid':'Compensa los ecos en el campo medio.',tgc:'Compensa la envolvente en el campo profundo.',dr:'Intervalo de amplitudes representado en gris, en decibelios.',phase:'Posición normalizada del ciclo cinemático.',resp:'Fase de respiración coordinada de caja torácica, diafragma, sonda y corazón.','resp-rate':'Frecuencia respiratoria ilustrativa en ciclos por minuto.',bpm:'Frecuencia ilustrativa del ciclo cardíaco en latidos por minuto.'};
  function close(){if(host.hidden)return;runtime?.pause();host.hidden=true;document.body.classList.remove('atlas-active');tab.setAttribute('aria-pressed','false');otherTabs.forEach((b,i)=>b.setAttribute('aria-pressed',previous[i]||'false'));}
  async function open(){
    if(host.hidden){previous=otherTabs.map(b=>b.getAttribute('aria-pressed'));host.hidden=false;document.body.classList.add('atlas-active');otherTabs.forEach(b=>b.setAttribute('aria-pressed','false'));tab.setAttribute('aria-pressed','true');}
    if(runtime){runtime.render();return;}
    if(pending)return;
    const root=host.shadowRoot||host.attachShadow({mode:'open'});
    if(!root.firstChild)root.append(document.getElementById('atlas-mode-template').content.cloneNode(true));
    const fileIds={'hra-cardiac-atlas.bin.gz':'atlas-packed-heart','thorax-angiotac.bin.gz':'atlas-packed-thorax'},jsonIds={'ventanas-referencia.json':'atlas-reference-windows','uniones.json':'atlas-reference-connections'};
    const binary=async name=>{const raw=atob(document.getElementById(fileIds[name]).textContent.trim());const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return bytes.buffer;};
    const loadJson=async name=>structuredClone(JSON.parse(document.getElementById(jsonIds[name]).textContent));
    pending=atlasRuntimeFactory(root)({binary,loadJson,config:readData('practice-data'),cardiacIsPacked:true});
    try{runtime=await pending;const help=root.getElementById('atlas-context-help'),helpToggle=document.getElementById('show-help');const syncHelp=()=>help.hidden=!helpToggle.checked;syncHelp();helpToggle.addEventListener('change',syncHelp);for(const [id,title]of Object.entries(descriptions)){const field=root.getElementById(id);if(!field)continue;field.title=title;field.setAttribute('aria-describedby','atlas-context-help');field.addEventListener('focus',()=>help.textContent=title);field.addEventListener('pointerenter',()=>help.textContent=title);}if(host.hidden)runtime.pause();}
    catch(error){root.getElementById('status').textContent='No se pudo abrir el atlas. '+error.message;console.error(error);}
    finally{pending=null;}
  }
  document.getElementById('model-hepatic-tab').addEventListener('click',close,true);
  tab.addEventListener('click',open);for(const b of otherTabs)b.addEventListener('click',close,true);
  if(typeof window!=='undefined'&&window.location?.hash==='#atlas-dinamico')open();
})();
