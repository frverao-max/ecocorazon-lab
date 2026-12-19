
'use strict';
const el=id=>document.getElementById(id);
// A browser extension may retain JSON.parse's return value for a deferred scan.
// Keep that plain input separate from the objects later extended with meshes/DOM.
const dataTextCache=new Map();
const readData=id=>{
  // The compressed transport is decoded once; callers always receive their
  // own plain-data clone, including when an extension intercepts JSON.parse.
  if(!dataTextCache.has(id)){
    const raw=el(id).textContent;
    if(raw.startsWith('{"__eco_gzip_base64":')){
      const packed=JSON.parse(raw).__eco_gzip_base64;
      const bytes=Uint8Array.from(atob(packed),c=>c.charCodeAt(0));
      dataTextCache.set(id,fflate.strFromU8(fflate.gunzipSync(bytes)));
    }else dataTextCache.set(id,raw);
  }
  return structuredClone(JSON.parse(dataTextCache.get(id)));
};
const parts=readData('data');
const vascularParts=readData('vascular-data');
const vascularColors={artery:'ec8a73',vein:'78bce8'};
function styleVessel(part,type){
  part.vesselType=type;
  part.color=vascularColors[type];
}
for(const part of parts){
  if(part.group==='Vasos'){
    const artery=/artery|aort|pulmonary_trunk/.test(part.key);
    styleVessel(part,artery?'artery':'vein');
    part.group=artery?'Grandes arterias':'Grandes venas';
  }
}
for(const part of vascularParts){
  styleVessel(part,/artery|aort|branch/.test(part.key)?'artery':'vein');
}
parts.push(...vascularParts);
const presets=readData('presets');
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const vec=a=>V(...a);
const radians=d=>d*Math.PI/180;
// A schematic volume puts the acoustic window in the same coordinates as the heart.
const contextData=readData('context-data');
const liverShape = contextData.liver;
parts.push(liverShape);

function isSubxiphoid(view){
  return view.id==='sub4'||view.id==='sub-ivc';
}
function visibleInView(part,view){
  if(!part.visible)return false;
  if(part.vesselType==='artery'&&!el('show-arteries').checked)return false;
  if(part.vesselType==='vein'&&!el('show-veins').checked)return false;

  return part.key!=='liver'||isSubxiphoid(view);
}
const scene=new THREE.Scene();
const anatomyAssembly=new THREE.Group();scene.add(anatomyAssembly);
scene.background=new THREE.Color('#141615');
const camera=new THREE.PerspectiveCamera(36,1,.1,160);
const sectionCamera=new THREE.OrthographicCamera(-1,1,1,-1,.1,160);
const sectionLines=new THREE.Group();
sectionLines.visible=false;
scene.add(sectionLines);
const selectionColor='#ffd166';
function sectorLayout(width,height,angle){
  return {cx:width/2,cy:28,r:Math.min(height-43,(width-34)/(2*Math.sin(angle)))};
}
let renderer;
try {
  renderer=new THREE.WebGLRenderer({antialias:true});
} catch(error) {
  el('error').textContent='El visor 3D necesita WebGL. Abre este archivo en un navegador con aceleración gráfica.';
  throw error;
}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.localClippingEnabled=true;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=.95;
el('world').prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffeee3,0x3c4a63,1.35));
const light=new THREE.DirectionalLight(0xffe7d8,2.25);
light.position.set(4,9,12);
const rimLight=new THREE.DirectionalLight(0xc8d9ff,1.25);
rimLight.position.set(-8,5,-10);
scene.add(light,rimLight);
const cuttingPlane=new THREE.Plane();
for (const p of parts){
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(p.v,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(p.normal,3));
  geometry.setIndex(p.f);
  if(p.vertexColors)geometry.setAttribute('color',new THREE.Float32BufferAttribute(p.vertexColors,3));
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  p.v=geometry.attributes.position.array;
  p.normal=geometry.attributes.normal.array;
  p.offset=geometry.boundingBox.getCenter(V()).sub(V(0,1,0)).normalize();
  const roughness=p.vesselType ? .43 : p.group==='Válvulas' ? .60 : .68;
  p.mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:!!p.vertexColors,color:'#'+p.color,side:THREE.DoubleSide,roughness,
    transparent:false, opacity:1, depthWrite:true
  }));
  p.mesh.material.color.multiplyScalar(.76);
  p.visible=p.defaultVisible!==false;
  p.halfA=new THREE.Mesh(geometry,p.mesh.material.clone());
  p.halfB=new THREE.Mesh(geometry,p.mesh.material.clone());
  p.halfA.material.clippingPlanes=[new THREE.Plane()];
  p.halfB.material.clippingPlanes=[new THREE.Plane()];
  p.halfA.visible=p.halfB.visible=false;
  p.slab=new THREE.Mesh(geometry,p.mesh.material.clone());
  p.slab.material.clippingPlanes=[new THREE.Plane(),new THREE.Plane()];
  p.slab.visible=false;
  anatomyAssembly.add(p.slab);
  anatomyAssembly.add(p.mesh,p.halfA,p.halfB);
  if(p.key!=='liver')for(const mesh of [p.mesh,p.halfA,p.halfB,p.slab])modelDefinition.ink(mesh,p.group==='Válvulas'?.012:.024);
}
const sector=new THREE.Group();
const fan=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({
  color:0x8fbfff,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false
}));
const rim=new THREE.LineLoop(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x9cc7ff,transparent:true,opacity:.75}));
const probe=new THREE.Mesh(new THREE.SphereGeometry(.34,20,14),new THREE.MeshStandardMaterial({color:0x64eadd,emissive:0x1b544b}));
const handle=new THREE.Mesh(new THREE.CapsuleGeometry(.31,.95,5,16),new THREE.MeshStandardMaterial({color:0x90b4be}));
handle.scale.set(1.6,1,.65);
const indexDot=new THREE.Mesh(new THREE.SphereGeometry(.19,18,12),new THREE.MeshBasicMaterial({color:0xffd260}));
const thicknessEdges=[1,-1].map(()=>new THREE.LineLoop(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x8ecfe8,transparent:true,opacity:.65})));
sector.add(fan,rim,probe,handle,indexDot,...thicknessEdges);
scene.add(sector);
const defaultDistance=34;
let yaw=0,pitch=0,distance=30, lastFrame=null, alignSection=false;
let freeOrbit=new THREE.Quaternion(),panModel=false;
const focus=V(.2,1.2,0);
const heartCenter=focus.clone();
let selectedStructure=null;
const rayLine=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x66e1ed}));
const pulseDot=new THREE.Mesh(new THREE.SphereGeometry(.18,16,12),new THREE.MeshBasicMaterial({color:0xffffff}));
rayLine.visible=pulseDot.visible=false;
scene.add(rayLine,pulseDot);
let cameraFlight=0;
let patientSupine=false;
function orbit(){
  camera.position.copy(focus).add(V(distance*Math.sin(yaw)*Math.cos(pitch),
    distance*Math.sin(pitch),distance*Math.cos(yaw)*Math.cos(pitch)));
  if(freeOrbit){camera.position.copy(focus).add(V(0,0,distance).applyQuaternion(freeOrbit));camera.up.copy(V(0,1,0).applyQuaternion(freeOrbit));}
  else if(patientSupine)camera.up.set(-1,0,0);else camera.up.set(0,1,0);
  if(alignSection&&lastFrame){
    camera.position.copy(focus).addScaledVector(lastFrame.normal,distance);
    camera.up.copy(lastFrame.forward).negate();
  }
  camera.lookAt(focus);
  if(alignSection&&lastFrame){
    const {origin,forward,normal,depth,angle}=lastFrame;
    const {width,height}=canvas.getBoundingClientRect();
    const {cy,r}=sectorLayout(width,height,angle);
    const cmPerPixel=depth/r*distance/37;
    const center=origin.clone().addScaledVector(forward,(height/2-cy)*cmPerPixel);
    sectionCamera.position.copy(center).addScaledVector(normal,55);
    sectionCamera.up.copy(forward).negate();
    sectionCamera.lookAt(center);
    sectionCamera.left=-width*cmPerPixel/2;
    sectionCamera.right=width*cmPerPixel/2;
    sectionCamera.top=height*cmPerPixel/2;
    sectionCamera.bottom=-height*cmPerPixel/2;
    sectionCamera.updateProjectionMatrix();
  }
  const activeCamera=alignSection?sectionCamera:camera;

  if(lastFrame)updateClipping(lastFrame,activeCamera);
  sectionLines.visible=alignSection;
  el('comparison-caption').hidden=!alignSection;
  sector.visible=el('show-fan').checked||el('place-probe').checked;
  renderer.render(scene,activeCamera);
  drawAnatomicalCompass(activeCamera);
}
let drag=null,viewPending=false;
function scheduleView(){if(viewPending)return;viewPending=true;requestAnimationFrame(()=>{viewPending=false;orbit();});}


const rotationSpeed=el('rotation-speed');
rotationSpeed.oninput=()=>{
  const speed=Number(rotationSpeed.value);
  el('rotation-speed-value').textContent=speed.toLocaleString('es')+'×';
};
const anatomyPicker=new THREE.Raycaster();
const canvas=renderer.domElement;canvas.dataset.helpCanvas='external';
let anatomyHover=null;
canvas.addEventListener('pointerdown',e=>{
  clearTimeout(anatomyHover);if(typeof contextHelp!=='undefined')contextHelp.hide();
  if((e.button!==0&&e.button!==2)||drag)return;
  e.preventDefault();
  drag={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,moved:false,pan:e.button===2||e.shiftKey||panModel};
  if(el('place-probe').checked&&!drag.pan){
 const active=alignSection?sectionCamera:camera;
 const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(active.getWorldDirection(V()),frame().origin);
 drag.placement={plane,active,point:probeDragPoint(e,plane,active),offset:V(+el('position-x').value,+el('position-y').value,+el('position-z').value)};
 }
 const active=alignSection?sectionCamera:camera;
 drag.rotation=active.quaternion.clone();drag.focus=focus.clone();drag.units=2*distance*Math.tan(radians(camera.fov/2))/canvas.getBoundingClientRect().height;
 canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointerup',e=>{
  if(!drag||drag.pointerId!==e.pointerId)return;
  if(!drag.moved&&!drag.placement&&!drag.pan)pickAnatomy(e);
  drag=null;
});
for(const name of ['pointercancel','lostpointercapture']){
  canvas.addEventListener(name,e=>{if(drag?.pointerId===e.pointerId)drag=null});
}
canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.pointerId!==e.pointerId)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<5)return;
  drag.moved=true;
  if(!drag.placement&&!drag.pan)el("anatomical-view").value="free";
  cancelAnimationFrame(cameraFlight);
  if(drag.placement){
 const p=drag.placement,point=probeDragPoint(e,p.plane,p.active);
 if(point&&p.point){const offset=p.offset.clone().add(point.sub(p.point));
 ['position-x','position-y','position-z'].forEach((id,i)=>el(id).value=Math.max(-25,Math.min(25,offset.getComponent(i))));schedule();}
 return;
 }
 const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
 alignSection=false;
 if(drag.pan){
  freeOrbit=drag.rotation.clone();focus.copy(drag.focus).addScaledVector(V(1,0,0).applyQuaternion(freeOrbit),-dx*drag.units).addScaledVector(V(0,1,0).applyQuaternion(freeOrbit),dy*drag.units);
 }else{
  const speed=.005*Number(rotationSpeed.value);
  const horizontal=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),-dx*speed);
  const vertical=new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-dy*speed);
  freeOrbit=horizontal.multiply(drag.rotation).multiply(vertical).normalize();
 }
 scheduleView();
});
function probeDragPoint(event,plane,active){
 const rect=canvas.getBoundingClientRect(),ray=new THREE.Raycaster();
 ray.setFromCamera(new THREE.Vector2(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height),active);
 return ray.ray.intersectPlane(plane,V());
}
function modelInteractionMode(){
  const placing=el('place-probe').checked;
  canvas.style.cursor=placing||panModel?'move':'grab';drag=null;
  el('orbit-model').setAttribute('aria-pressed',String(!placing&&!panModel));
  el('move-model').setAttribute('aria-pressed',String(!placing&&panModel));
  el('move-probe').setAttribute('aria-pressed',String(placing));
  el('free-probe').setAttribute('aria-pressed',String(placing));el('free-probe').textContent='Sonda libre: '+(placing?'sí':'no');
  if(lastFrame)scheduleView();
  el('interaction-hint').textContent=placing?'Arrastra para colocar la sonda · los movimientos están en Sonda':panModel?'Arrastra para desplazar todo el conjunto · rueda para acercar':'Arrastra para girar todo · Mayús + arrastrar para desplazar · rueda para acercar';
}
el('place-probe').onchange=()=>{panModel=false;modelInteractionMode();};
el('orbit-model').onclick=()=>{panModel=false;el('place-probe').checked=false;modelInteractionMode();};
el('free-probe').onclick=()=>{panModel=false;el('place-probe').checked=!el('place-probe').checked;modelInteractionMode();};
el('move-probe').onclick=()=>{panModel=false;el('place-probe').checked=true;modelInteractionMode();};
el('move-model').onclick=()=>{panModel=true;el('place-probe').checked=false;modelInteractionMode();};
canvas.addEventListener('contextmenu',e=>e.preventDefault());
modelInteractionMode();
function anatomyHit(event){
  const rect=canvas.getBoundingClientRect();
  const pointer=new THREE.Vector2(
    2*(event.clientX-rect.left)/rect.width-1,
    1-2*(event.clientY-rect.top)/rect.height
  );
  anatomyPicker.setFromCamera(pointer,alignSection?sectionCamera:camera);
  let nearest=null;
  for(const part of parts){
    const meshes=[part.mesh,part.slab,part.halfA,part.halfB].filter(mesh=>mesh.visible);
    for(const hit of anatomyPicker.intersectObjects(meshes)){
      if(nearest&&nearest.distance<=hit.distance)break;
      const planes=hit.object.material.clippingPlanes||[];
      if(planes.some(plane=>plane.distanceToPoint(hit.point)<-.00001))continue;
      nearest={part,distance:hit.distance};
      break;
    }
  }
  return nearest;
}
function pickAnatomy(event){selectedStructure=anatomyHit(event)?.part||null;schedule();}
canvas.addEventListener('pointermove',e=>{
 clearTimeout(anatomyHover);if(drag||e.buttons||el('heart-model').hidden||typeof contextHelp==='undefined'||!contextHelp.enabled)return;
 const point={clientX:e.clientX,clientY:e.clientY};
 anatomyHover=setTimeout(()=>{if(drag||el('heart-model').hidden)return;const hit=anatomyHit(point);if(hit)contextHelp.show(contextHelp.structureDescription(hit.part.key,hit.part.name),point.clientX,point.clientY,canvas);else contextHelp.showFor(canvas,point.clientX,point.clientY);},500);
});
canvas.addEventListener('pointerleave',()=>{clearTimeout(anatomyHover);if(typeof contextHelp!=='undefined')contextHelp.hide();});
canvas.addEventListener('wheel',e=>{
  e.preventDefault();
  distance=Math.max(4,Math.min(320,distance*Math.exp(e.deltaY*.001)));scheduleView();
},{passive:false});
el('front').onclick=()=>setFrontalView();
el('align').onclick=()=>{
  cancelAnimationFrame(cameraFlight);
  const f=frame(), start=camera.quaternion.clone();
  const end=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.side,f.forward.clone().negate(),f.normal));
  const radius=camera.position.distanceTo(focus), startTime=performance.now();
  alignSection=false;el("anatomical-view").value="free";
  function turn(now){
    const t=Math.min(1,(now-startTime)/950);
    camera.quaternion.copy(start).slerp(end,t*t*(3-2*t));
    camera.position.copy(focus).add(V(0,0,radius).applyQuaternion(camera.quaternion));
    updateClipping(f);
    renderer.render(scene,camera);
    if(t<1)cameraFlight=requestAnimationFrame(turn);
    else{alignSection=true;distance=37;schedule()}
  }
  cameraFlight=requestAnimationFrame(turn);
};



function rollModel(angle){el("anatomical-view").value="free";cancelAnimationFrame(cameraFlight);if(!freeOrbit||alignSection)freeOrbit=(alignSection?sectionCamera:camera).quaternion.clone();alignSection=false;freeOrbit.multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),angle)).normalize();scheduleView();}
el('roll-model-left').onclick=()=>rollModel(radians(15));
el('roll-model-right').onclick=()=>rollModel(radians(-15));
el('save-model-image').onclick=()=>{orbit();const link=document.createElement('a');link.download='EcoCorazon-App08.png';link.href=canvas.toDataURL('image/png');link.click();};
