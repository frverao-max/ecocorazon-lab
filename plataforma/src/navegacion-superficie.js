// World reference and camera navigation for the isolated surface workshop.
// Camera state never changes the surface transform or the probe practice.
const surfaceNavigation=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),rad=n=>n*Math.PI/180,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const views={xp:{direction:[1,0,0],name:'+X · Derecha'},xn:{direction:[-1,0,0],name:'−X · Izquierda'},yp:{direction:[0,1,0],name:'+Y · Posterior'},yn:{direction:[0,-1,0],name:'−Y · Frontal'},zp:{direction:[0,0,1],name:'+Z · Superior'},zn:{direction:[0,0,-1],name:'−Z · Inferior'}};
  function create(scene,onChange){
    const state={view:'oblique',azimuth:-54,elevation:35,target:[0,0,0],zoom:1,tool:'orbit',reference:true};let width=1,height=1,lastCamera=null;
    const world=new THREE.Group();scene.add(world);
    const reference=new THREE.GridHelper(60,30,0x536170,0x344757);reference.rotation.x=Math.PI/2;reference.position.z=-.07;reference.material.transparent=true;reference.material.opacity=.38;reference.material.depthWrite=false;world.add(reference);
    for(const [axis,color]of [[0,0xc65c62],[1,0x6c9e64],[2,0x568ccb]]){const a=V(0,0,0),b=V(0,0,0);a.setComponent(axis,-30);b.setComponent(axis,30);const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineBasicMaterial({color,transparent:true,opacity:.55,depthWrite:false,toneMapped:false}));world.add(line);}
    const canvas=el('practice-navigation-lines'),ctx=canvas.getContext('2d');canvas.width=150;canvas.height=150;
    function update(){
      el('practice-surface-view').value=state.view;el('practice-world-reference').checked=state.reference;
      for(const mode of ['orbit','pan'])el('practice-nav-'+mode).setAttribute('aria-pressed',String(state.tool===mode));
      for(const [key,view]of Object.entries(views)){const b=el('practice-view-'+key);b.setAttribute('aria-pressed',String(state.view===key));b.dataset.helpTitle='Ver desde '+view.name;b.dataset.help='Orienta solo la cámara desde este extremo del eje mundial. El plano conserva su posición, giro y tamaño. Si queda de canto, se verá como una línea; +Z muestra la cara superior inicial.';}
      onChange();
    }
    function restore(snapshot){Object.assign(state,structuredClone(snapshot));update();}
    function setTool(tool){state.tool=['orbit','pan'].includes(tool)?tool:'object';update();}
    function preset(key){if(!views[key]&&key!=='oblique')return;state.view=key;if(key==='oblique'){state.azimuth=-54;state.elevation=35;}update();}
    function direction(){if(views[state.view])return V(...views[state.view].direction);const az=rad(state.azimuth),e=rad(state.elevation);return V(Math.cos(e)*Math.cos(az),Math.cos(e)*Math.sin(az),Math.sin(e));}
    function span(){return Math.max(20,26*height/width)/state.zoom;}
    function apply(camera,w,h){
      width=w;height=h;lastCamera=camera;const s=span(),d=direction();camera.left=-s*w/h/2;camera.right=s*w/h/2;camera.top=s/2;camera.bottom=-s/2;
      camera.position.copy(V(...state.target).addScaledVector(d,32));camera.up.copy(Math.abs(d.z)>.9999?V(0,1,0):V(0,0,1));camera.lookAt(...state.target);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    }
    function orbit(dx,dy){
      if(views[state.view]){const d=direction();state.azimuth=Math.atan2(d.y,d.x)*180/Math.PI;state.elevation=Math.asin(d.z)*180/Math.PI;}
      state.view='free';state.azimuth=(state.azimuth-dx*.4)%360;state.elevation=clamp(state.elevation+dy*.35,-89.5,89.5);update();
    }
    function pan(dx,dy,camera){const delta=V(1,0,0).applyQuaternion(camera.quaternion).multiplyScalar(-dx*span()/height).add(V(0,1,0).applyQuaternion(camera.quaternion).multiplyScalar(dy*span()/height));state.target=V(...state.target).add(delta).toArray();update();}
    function zoomTo(value){state.zoom=clamp(value,.35,5);update();}
    function frame(corners){
      const centre=new THREE.Box3().setFromPoints(corners).getCenter(V(0,0,0));state.target=centre.toArray();
      if(lastCamera){const inv=lastCamera.quaternion.clone().invert();let x=0,y=0;for(const p of corners){const q=p.clone().sub(centre).applyQuaternion(inv);x=Math.max(x,Math.abs(q.x));y=Math.max(y,Math.abs(q.y));}const required=Math.max(5,2*y*1.18,2*x*height/width*1.18);state.zoom=clamp(Math.max(20,26*height/width)/required,.35,5);}update();
    }
    function reset(){Object.assign(state,{view:'oblique',azimuth:-54,elevation:35,target:[0,0,0],zoom:1,tool:'object'});update();}
    function render(camera,frame,visible,interactive=visible){
      world.visible=visible&&state.reference;el('practice-world-gizmo').hidden=!visible;el('practice-nav-controls').hidden=!interactive;el('practice-world-controls').hidden=!interactive;for(const key of Object.keys(views))el('practice-view-'+key).disabled=!interactive;el('practice-world-gizmo-title').textContent=interactive?'MUNDO · ±X / ±Y / ±Z':'VISTA FIJADA · MUNDO';el('practice-view-status').hidden=!visible;if(!visible)return;
      const inverse=camera.quaternion.clone().invert();ctx.clearRect(0,0,150,150);ctx.lineWidth=1.6;
      const colours={x:'#ff7c83',y:'#9dd77b',z:'#78b5ff'};
      const projected=Object.entries(views).map(([key,view])=>({key,v:V(...view.direction).applyQuaternion(inverse)}));
      for(const pair of [['xp','xn'],['yp','yn'],['zp','zn']]){const a=projected.find(p=>p.key===pair[0]),b=projected.find(p=>p.key===pair[1]);if(Math.hypot(a.v.x,a.v.y)*47<17){a.offset=-16;b.offset=16;}}
      for(const p of projected.sort((a,b)=>a.v.z-b.v.z)){
        const x=75+p.v.x*47+(p.offset||0),y=75-p.v.y*47,b=el('practice-view-'+p.key);ctx.strokeStyle=colours[p.key[0]];ctx.globalAlpha=p.v.z<0?.45:.9;ctx.beginPath();ctx.moveTo(75,75);ctx.lineTo(x,y);ctx.stroke();
        b.style.left=x+'px';b.style.top=y+'px';b.style.zIndex=String(20+Math.round(p.v.z*5));b.style.setProperty?.('--axis-colour',colours[p.key[0]]);b.dataset.near=String(p.v.z>=0);
      }
      ctx.globalAlpha=1;const normal=V(0,0,1).transformDirection(frame),centre=V(0,0,0).applyMatrix4(frame),face=normal.dot(camera.position.clone().sub(centre).normalize());
      el('practice-view-status').textContent=(views[state.view]?.name||(state.view==='oblique'?'Oblicua · ortográfica':'Vista libre'))+' · '+(Math.abs(face)<.06?'Plano de canto':face>0?'Cara superior del plano (+Z local)':'Cara inferior del plano (−Z local)');
      el('practice-navigation-state').textContent=state.tool==='object'?'Editas el plano':state.tool==='orbit'?'Orbitas la cámara · plano intacto':'Desplazas la cámara · plano intacto';
    }
    for(const key of Object.keys(views))el('practice-view-'+key).onclick=()=>preset(key);
    el('practice-surface-view').onchange=()=>preset(el('practice-surface-view').value);el('practice-nav-home').onclick=()=>preset('oblique');
    el('practice-nav-orbit').onclick=()=>setTool('orbit');el('practice-nav-pan').onclick=()=>setTool('pan');
    el('practice-world-reference').oninput=()=>{state.reference=el('practice-world-reference').checked;update();};
    update();return{apply,render,orbit,pan,zoomTo,frame,reset,restore,preset,setTool,span,tool:()=>state.tool,snapshot:()=>structuredClone(state),worldMatrix:()=>world.matrixWorld.clone()};
  }
  // Temporary inspection camera; never writes the surface workshop state.
  function createInspection(onChange){
    let active=false,initial=null,state=null;
    function begin(camera,target){
      const up=camera.up.clone().normalize(),d=camera.position.clone().sub(target),distance=d.length();d.normalize();
      let forward=d.clone().addScaledVector(up,-d.dot(up));if(forward.lengthSq()<1e-8)forward=V(0,1,0).applyQuaternion(camera.quaternion);forward.normalize();
      const right=up.clone().cross(forward).normalize();
      initial={up:up.toArray(),forward:forward.toArray(),right:right.toArray(),distance,span:camera.top-camera.bottom,target:target.toArray(),elevation:Math.asin(clamp(d.dot(up),-1,1))*180/Math.PI};
      state={azimuth:0,elevation:initial.elevation,target:[...initial.target],zoom:1};active=true;onChange();
    }
    function apply(camera,w,h){
      if(!active)return;const a=rad(state.azimuth),e=rad(state.elevation),d=V(...initial.forward).multiplyScalar(Math.cos(a)*Math.cos(e)).addScaledVector(V(...initial.right),Math.sin(a)*Math.cos(e)).addScaledVector(V(...initial.up),Math.sin(e)),target=V(...state.target),span=initial.span/state.zoom;
      camera.left=-span*w/h/2;camera.right=span*w/h/2;camera.top=span/2;camera.bottom=-span/2;camera.up.set(...initial.up);camera.position.copy(target.clone().addScaledVector(d,initial.distance));camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    }
    function orbit(dx,dy){if(!active)return;state.azimuth=(state.azimuth-dx*.4)%360;state.elevation=clamp(state.elevation+dy*.35,-89.5,89.5);onChange();}
    function pan(dx,dy,camera,h){if(!active)return;const scale=initial.span/state.zoom/h,delta=V(1,0,0).applyQuaternion(camera.quaternion).multiplyScalar(-dx*scale).addScaledVector(V(0,1,0).applyQuaternion(camera.quaternion),dy*scale);state.target=V(...state.target).add(delta).toArray();onChange();}
    function zoomTo(value){if(!active)return;state.zoom=clamp(value,.35,5);onChange();}
    function reset(){if(!active)return;state={azimuth:0,elevation:initial.elevation,target:[...initial.target],zoom:1};onChange();}
    function end(){active=false;initial=state=null;onChange();}
    return{begin,apply,orbit,pan,zoomTo,reset,end,active:()=>active,snapshot:()=>state?structuredClone(state):null};
  }
  return{create,views,createInspection};
})();
