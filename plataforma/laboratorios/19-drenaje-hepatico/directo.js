'use strict';
// Solo se conserva una vista entre dos cargas automáticas de esta pestaña.
// Las mallas, los datos del atlas y los objetos de Three nunca se serializan.
const hepaticLive=(()=>{
  const key='ecocorazon:19:vivo:1';
  const toggles=['portalLayer','outflowLayer','arteryLayer','bileLayer','names','help','heart','native','showPlane','segmentLayer'];
  const meters=['opacity','progress','slide','tilt'];
  function save(storage,state,now=Date.now()){
    storage.setItem(key,JSON.stringify({now,state}));
  }
  function take(storage,now=Date.now()){
    try{
      const raw=storage.getItem(key);
      storage.removeItem(key);
      if(!raw||raw.length>4096)return;
      const item=structuredClone(JSON.parse(raw));
      if(!Number.isFinite(item?.now)||item.now>now||now-item.now>45000)return;
      const s=item.state,{target,view,span,zoom}=s.camera;
      if(s.cursor!=null&&(!Array.isArray(s.cursor)||s.cursor.length!==2||!s.cursor.every(n=>Number.isFinite(n)&&n>=0&&n<=1)))return;
      const vector=v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x)&&Math.abs(x)<100);
      if(!vector(target)||!vector(view)||Math.abs(Math.hypot(...view)-1)>1e-5||
        !Number.isFinite(span)||span<1||span>100||!Number.isFinite(zoom)||zoom<.3||zoom>6)return;
      if(!Number.isInteger(s.active)||s.active<0||s.active>3||
        !Number.isInteger(s.selection)||s.selection< -1||s.selection>8)return;
      if(!toggles.every(k=>typeof s.checks[k]==='boolean')||!meters.every(k=>Number.isFinite(s.values[k])))return;
      if(!['onlyVessels','bmode','playing','details'].every(k=>typeof s[k]==='boolean'))return;
      if(!['mode','plane','branch'].every(k=>typeof s[k]==='string')||!Number.isFinite(s.scroll))return;
      return s;
    }catch{/* Formato antiguo, caducado o almacenamiento restringido. */}
  }
  function connect(){
    if(!new URLSearchParams(location.search).has('vivo')||location.protocol==='file:')return;
    let state;
    try{state=take(sessionStorage);}catch{/* Se puede trabajar sin almacenamiento. */}
    const sources=['index.html','estilo.css','../comun/escena.js',...Array.from(document.scripts)
      .map(script=>script.getAttribute('src')).filter(src=>src&&!src.includes('/'))];
    let previous,snapshot,idleAt=0;
    const pointers=new Set();
    function delay(){idleAt=performance.now()+750;}
    document.addEventListener('pointerdown',e=>pointers.add(e.pointerId),true);
    for(const type of ['pointerup','pointercancel'])document.addEventListener(type,e=>{pointers.delete(e.pointerId);delay();},true);
    for(const type of ['wheel','input','keydown','scroll'])document.addEventListener(type,delay,{passive:true,capture:true});
    window.addEventListener('blur',()=>pointers.clear());
    function busy(){return document.hidden||pointers.size>0||performance.now()<idleAt;}
    function updateStyle(){
      const old=document.querySelector('link[href^="estilo.css"]');
      if(!old)return false;
      const link=old.cloneNode();
      link.href='estilo.css?vivo='+Date.now();
      link.onload=()=>old.remove();
      link.onerror=()=>{link.remove();previous[1]=null;};
      old.after(link);
      return true;
    }
    async function poll(){
      try{
        if(!previous||!busy()){
          const current=await Promise.all(sources.map(async url=>{
            const r=await fetch(url,{cache:'no-store'});
            if(!r.ok)throw Error(url);
            return r.text();
          }));
          if(!previous)previous=current;
          else if(!busy()){
            const changes=current.map((value,i)=>value!==previous[i]?i:-1).filter(i=>i>=0);
            if(changes.length===1&&changes[0]===1&&updateStyle())previous=current;
            else if(changes.length){
              try{if(snapshot)save(sessionStorage,snapshot());}catch{/* Recarga sin estado. */}
              location.reload();
              return;
            }
          }
        }
      }catch{/* El servidor puede estar reiniciándose. */}
      setTimeout(poll,2500);
    }
    poll();
    return {state,ready(fn){snapshot=fn;}};
  }
  return {toggles,meters,save,take,connect};
})();
