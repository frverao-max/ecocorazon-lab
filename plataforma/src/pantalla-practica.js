// A live, non-modal ultrasound window. Reuses the SAME canvas/context so
// enlargement never changes acquisition, geometry or probe interaction.
const practiceScreenWindow=(()=>{
  function create(onChange){
    const window=el('practice-screen-floating'),handle=el('practice-screen-grip'),button=el('practice-expand-screen'),canvas=el('practice-echo'),slot=el('practice-echo-slot'),imaging=el('practice-imaging-controls'),live=el('practice-live-screen');
    let opened=false,drag=null,compactChoice=null;
    function compact(){
      const value=compactChoice??((globalThis.innerWidth||1024)<580);window.dataset.compact=String(value);
      const button=el('practice-screen-compact');button.textContent=value?'↗':'↙';button.setAttribute('aria-label',value?'Agrandar pantalla flotante':'Reducir pantalla flotante');button.setAttribute('aria-pressed',String(value));
    }
    el('practice-screen-compact').onclick=()=>{compactChoice=window.dataset.compact!=='true';window.style.width='';window.style.height='';compact();onChange();};
    function close(){if(!opened)return;opened=false;live.dataset.detached='false';slot.append(canvas);live.insertBefore(imaging,slot);window.hidden=true;el('practice-screen-placeholder').hidden=true;button.textContent='Ampliar';button.setAttribute('aria-expanded','false');onChange();}
    function open(){if(opened)return;opened=true;live.dataset.detached='true';el('practice-screen-content').append(canvas);el('practice-screen-settings').append(imaging);window.hidden=false;el('practice-screen-placeholder').hidden=false;button.textContent='Restaurar';button.setAttribute('aria-expanded','true');el('practice-screen-close').focus({preventScroll:true});contextHelp.hide();compact();onChange();}
    function sync(visible){compact();if(!visible)close();el('practice-floating-status').textContent=el('practice-echo-status').textContent;}
    new ResizeObserver(()=>{if(opened)onChange();}).observe(window);
    button.onclick=()=>opened?close():open();el('practice-screen-close').onclick=close;
    handle.addEventListener('pointerdown',e=>{if(e.button!==0||e.target?.closest?.('button'))return;e.preventDefault();const r=window.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};handle.setPointerCapture(e.pointerId);});
    handle.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const r=window.getBoundingClientRect(),w=globalThis.innerWidth||1024,h=globalThis.innerHeight||768;window.style.left=Math.max(8,Math.min(w-r.width-8,drag.left+e.clientX-drag.x))+'px';window.style.top=Math.max(8,Math.min(h-r.height-8,drag.top+e.clientY-drag.y))+'px';window.style.right='auto';window.style.bottom='auto';});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(event,()=>{drag=null;});
    handle.addEventListener('keydown',e=>{const d={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15]}[e.key];if(d){e.preventDefault();e.stopPropagation?.();const r=window.getBoundingClientRect();window.style.left=Math.max(8,r.left+d[0])+'px';window.style.top=Math.max(8,r.top+d[1])+'px';window.style.right='auto';window.style.bottom='auto';}});
    window.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation?.();close();button.focus({preventScroll:true});}});
    return{open,close,sync,snapshot:()=>({opened,liveCanvas:true})};
  }
  return{create};
})();
