// Headless integration of application state, geometry and events. The renderer
// and canvas are stubs: this does not claim browser/WebGL visual verification.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const THREE=require('../vendor/three-inline.js');
const nodes=new Map();let clock=0,rafIndex=0;const queue=new Map();
function context2d(){
  const data={hash:0,putImageData:(image)=>{data.lastPixels=new Uint8ClampedArray(image.data)},getImageData:(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}),measureText:t=>({width:String(t).length*6}),createLinearGradient:()=>({addColorStop(){}})};
  return new Proxy(data,{get(target,key){if(key in target)return target[key];return (...args)=>{for(const x of args)if(typeof x==='number')target.hash=((target.hash*33)^Math.round(x*100))>>>0;};}});
}
class Element{
  constructor(tag='div'){this.tagName=tag;this.children=[];this.listeners={};this.dataset={};this.style={};this.attrs={};this.value='';this.checked=false;this.hidden=false;this.ctx=context2d();this._width=680;this._height=520;this.classList={add(){},remove(){},toggle(){}};}
  set id(value){this._id=value;nodes.set(value,this)}get id(){return this._id}
  get width(){return this._width}set width(v){this._width=v;this.ctx.hash=0}
  get height(){return this._height}set height(v){this._height=v;this.ctx.hash=0}
  append(...children){this.children.push(...children)}prepend(...children){this.children.unshift(...children)}
  replaceChildren(...children){this.children=children}
  insertBefore(child,reference){const i=this.children.indexOf(reference);this.children.splice(i<0?this.children.length:i,0,child);}
  add(option){this.children.push(option)}setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]??null}removeAttribute(k){delete this.attrs[k]}
  getBoundingClientRect(){return {width:this.id==='torso'?340:680,height:this.id==='torso'?226:520,left:0,top:0}}
  addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)}
  fire(k,extra={}){const event={key:'',preventDefault(){},...extra};this['on'+k]?.(event);for(const fn of this.listeners[k]||[])fn(event)}
  click(){this.fire('click')}focus(){}setPointerCapture(){}getContext(){return this.ctx}toDataURL(){return String(this.ctx.hash)}
}
const html=fs.readFileSync(path.join(root,'dist/Corazon interactivo.html'),'utf8');
for(const match of html.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
  const node=new Element(match[1]);node.id=match[3];
  node.checked=/\bchecked\b/.test(match[2]);node.hidden=/\bhidden\b/.test(match[2]);
  node.value=match[2].match(/\bvalue="([^"]*)"/)?.[1]||'';
}
for(const id of ['data','vascular-data','presets','context-data','practice-data','thorax-data','anatomical-landmarks'])nodes.get(id).textContent=html.match(new RegExp('id="'+id+'" type="application/json">([\\s\\S]*?)</script>'))[1];

const documentEvents=new Element('document'),windowEvents=new Element('window');
const document={hidden:false,body:new Element('body'),getElementById:id=>nodes.get(id),createElement:tag=>new Element(tag),querySelectorAll:()=>[],querySelector:()=>new Element(),addEventListener:(key,fn)=>documentEvents.addEventListener(key,fn)};
THREE.WebGLRenderer=class{constructor(){this.domElement=new Element('canvas')}setPixelRatio(){}setSize(){}render(scene,camera){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true)}};
// Reproduce an extension retaining each JSON.parse return value for a later scan.
const parsedInputs=[];
const observedJSON={parse(text,...args){const value=JSON.parse(text,...args);parsedInputs.push({value,snapshot:JSON.stringify(value)});return value},stringify:JSON.stringify};
const sandbox={THREE,document,addEventListener:(key,fn)=>windowEvents.addEventListener(key,fn),JSON:observedJSON,structuredClone,devicePixelRatio:1,console,Math,Uint8Array,Float32Array,Float64Array,Map,Set,Array,Object,Number,String,Boolean,atob,TextDecoder,TextEncoder,performance:{now:()=>clock},Option:class{constructor(text,value){this.text=text;this.value=value}},ResizeObserver:class{observe(){}},clearTimeout:()=>{},requestAnimationFrame:fn=>{const id=++rafIndex;queue.set(id,fn);return id},cancelAnimationFrame:id=>queue.delete(id),setTimeout:()=>0,Blob,URL};
vm.createContext(sandbox);
const scripts=html.matchAll(/<script>([\s\S]*?)<\/script>/g);let count=0;
for(const script of scripts){if(count++===0)continue;new vm.Script(script[1]).runInContext(sandbox);}
function run(code){return vm.runInContext(code,sandbox)}
function tick(ms){clock+=ms;const jobs=[...queue.values()];queue.clear();for(const fn of jobs)fn(clock)}



tick(20);tick(20);
assert.equal(parsedInputs.filter(p=>!p.value?.__eco_gzip_base64).length,5,'Five isolated decoded embedded data blocks');
assert.equal(parsedInputs.filter(p=>p.value?.__eco_gzip_base64).length,3,'Three compressed transport wrappers at initial model load');
for(const parsed of parsedInputs){
 let unchanged=false;
 try{unchanged=JSON.stringify(parsed.value)===parsed.snapshot}catch{}
 assert.ok(unchanged,'An extension retaining parsed JSON must never receive the mutable 3D scene or DOM controls');
}
assert.equal(run('parts.length'),55);assert.equal(run('sector.visible'),true);assert.equal(run('fan.visible'),true);assert.equal(run('el("place-probe").checked'),false);
for(const id of ['add-thorax','portal-whole','portal-focus','body-shell','full-body'])assert.equal(nodes.has(id),false,id+' removed');
assert.equal(run('"thorax" in contextData||"body" in contextData||"bed" in contextData||"portal" in contextData'),false);
assert.equal(run('parts.find(p=>p.key==="liver").name'),'Hígado');
assert.ok(run('parts.every(p=>!/[ÃÂ]/.test(p.name))'));
assert.equal(nodes.get('views').children.length,run('presets.length'),'All windows retained');
// Anatomical camera presets preserve the acquisition frame and patient lateralities.
const probeBeforeView=run('frame().origin.toArray()');
for(const [view,direction] of Object.entries({anterior:[0,0,1],posterior:[0,0,-1],left:[1,0,0],right:[-1,0,0],superior:[0,1,0],inferior:[0,-1,0]})){
 nodes.get('anatomical-view').value=view;nodes.get('anatomical-view').fire('change');tick(20);
 const directionActual=run('camera.position.clone().sub(focus).normalize().toArray()');
 assert.ok(directionActual.every((v,i)=>Math.abs(v-direction[i])<1e-8),'Camera direction '+view);
 assert.deepEqual(run('frame().origin.toArray()'),probeBeforeView,'Camera presets must not move probe');
 assert.equal(run('alignSection'),false);assert.equal(run('el("show-fan").checked'),true);
}
nodes.get('front').click();tick(20);

const geometry=run('JSON.stringify(parts.map(p=>Array.from(p.v)))');const c=run('canvas');
function drag(id,x,y,xx,yy,extra={}){c.fire('pointerdown',{button:0,pointerId:id,clientX:x,clientY:y,...extra});c.fire('pointermove',{pointerId:id,clientX:xx,clientY:yy});c.fire('pointerup',{pointerId:id});tick(20);}
assert.equal(run('parts.find(p=>p.key==="liver").mesh.visible'),false);
// Toggling liver visibility must never focus an organ or alter view/probe/mode.
for(const view of run('presets.map(p=>p.id)')){
 nodes.get('views').value=view;nodes.get('views').fire('change');tick(20);
 assert.equal(run('frame().view.id'),view);
 const sliceHasLiver=run('visibleInView(parts.find(p=>p.key==="liver"),frame().view)');assert.equal(sliceHasLiver,['sub4','sub-ivc'].includes(view));
 nodes.get('move-model').click();tick(20);drag(10,220,220,290,260);
 const pose=run('JSON.stringify([camera.quaternion.toArray(),focus.toArray(),distance,panModel,frame().origin.toArray()])');
 for(const visible of [true,false,true,false]){
  nodes.get('show-liver').checked=visible;nodes.get('show-liver').fire('input');tick(20);
  assert.equal(run('parts.find(p=>p.key==="liver").mesh.visible'),visible);
  assert.equal(run('JSON.stringify([camera.quaternion.toArray(),focus.toArray(),distance,panModel,frame().origin.toArray()])'),pose);
  assert.equal(run('parts.find(p=>p.key==="liver").mesh.parent===parts.find(p=>p.key==="left_ventricle").mesh.parent'),true);
 }
}
for(const axis of ['horizontal','vertical']){
 nodes.get('front').click();tick(20);nodes.get('orbit-model').click();const picture=nodes.get('section').toDataURL();let total=0;
 for(let i=0;i<24;i++){
  const prev=run('freeOrbit.clone()');if(axis==='horizontal')drag(20+i,200,260,480,260);else drag(20+i,340,120,340,400);
  const q=run('freeOrbit.clone()');const d=prev.invert().multiply(q);total+=2*Math.acos(Math.min(1,Math.abs(d.w)));assert.ok(Math.abs(q.length()-1)<1e-9);
 }
 assert.ok(total>8*Math.PI);assert.equal(nodes.get('section').toDataURL(),picture,'Camera movement does not redraw slice');
}
// Direct mapping: horizontal rotates around fixed vertical; vertical around camera right.
nodes.get('front').click();tick(20);nodes.get('orbit-model').click();
const start=run('freeOrbit.clone()');drag(701,120,130,260,220);
const expected=run('new THREE.Quaternion().setFromAxisAngle(V(0,1,0),-.7).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-.45))');assert.ok(Math.abs(expected.dot(run('freeOrbit')))>1-1e-10);
// Equal displacement has the same rotation anywhere in the viewer; no virtual-sphere edge effect.
nodes.get('front').click();tick(20);drag(702,400,250,540,340);assert.ok(Math.abs(expected.dot(run('freeOrbit')))>1-1e-10);
// The visible three-mode toolbar selects one unambiguous action.
nodes.get('move-probe').click();tick(20);assert.equal(run('el("place-probe").checked'),true);assert.equal(nodes.get('move-probe').attrs['aria-pressed'],'true');
const oldOrigin=run('frame().origin.toArray()');drag(80,150,150,230,210);assert.notDeepEqual(run('frame().origin.toArray()'),oldOrigin);
const anchor=run('frame().origin.toArray()');for(const id of ['roll','tilt','sweep']){nodes.get(id).value='18';nodes.get(id).fire('input');tick(20);assert.deepEqual(run('frame().origin.toArray()'),anchor);}
nodes.get('move-model').click();assert.equal(run('el("place-probe").checked'),false);assert.equal(run('panModel'),true);
nodes.get('orbit-model').click();assert.equal(run('panModel'),false);assert.equal(nodes.get('move-probe').attrs['aria-pressed'],'false');
tick(20);tick(20);assert.equal(run('JSON.stringify(parts.map(p=>Array.from(p.v)))'),geometry);assert.equal(queue.size,0);
// Header toggle is reversible and size changes only the visible transducer.
nodes.get('orbit-model').click();nodes.get('free-probe').click();assert.equal(run('el("place-probe").checked'),true);assert.equal(nodes.get('free-probe').textContent,'Sonda libre: sí');nodes.get('free-probe').click();assert.equal(run('el("place-probe").checked'),false);
const sizeAnchor=run('frame().origin.toArray()');nodes.get('probe-size').value='3.5';nodes.get('probe-size').fire('input');tick(20);assert.equal(run('probe.scale.x'),3.5);assert.deepEqual(run('frame().origin.toArray()'),sizeAnchor);
const required={plax:['left_ventricle','right_ventricle','mitral_valve','aortic_valve','ascending_aorta','left_cardiac_atrium'],'psax-av':['aortic_valve','ascending_aorta'],'psax-mv':['left_ventricle','right_ventricle','mitral_valve'],'psax-pm':['left_ventricle','right_ventricle','papillary_muscle_of_heart_antlat','papillary_muscle_of_heart_posmed']};
for(const [id,keys] of Object.entries(required)){
 nodes.get('views').value=id;nodes.get('views').fire('change');tick(20);assert.equal(run('el("section-title").textContent'),run('frame().view.name'));
 for(const key of keys){assert.ok(run(`(()=>{let hit=false;const f=frame();segments(parts.find(p=>p.key===${JSON.stringify(key)}),f,(a,b)=>{const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;if(y>0&&Math.hypot(x,y)<=f.depth&&Math.abs(Math.atan2(x,y))<=f.angle)hit=true;});return hit;})()`),id+' missing '+key);}
}
const nested=run('sectionLoops([[[0,0],[4,0]],[[4,0],[4,4]],[[4,4],[0,4]],[[0,4],[0,0]],[[1,1],[2,1]],[[2,1],[2,2]],[[2,2],[1,2]],[[1,2],[1,1]]])');assert.equal(nested.length,2,'Keep both tissue and lumen boundaries for evenodd fill');
nodes.get('views').value='plax';nodes.get('views').fire('change');tick(20);
const centers=run(`(()=>{const f=frame(),out={};for(const key of ['left_ventricle','right_ventricle','mitral_valve','aortic_valve','left_cardiac_atrium']){let x=0,y=0,w=0;segments(parts.find(p=>p.key===key),f,(a,b)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],d=Math.hypot(a[0]-b[0],a[1]-b[1]);x+=m[0]*d;y+=m[1]*d;w+=d;});out[key]=[x/w,y/w];}return out;})()`);
assert.ok(centers.right_ventricle[1]<centers.left_ventricle[1],'PLAX: RV near field');assert.ok(centers.aortic_valve[0]>centers.mitral_valve[0],'PLAX: aorta right of mitral');assert.ok(centers.left_cardiac_atrium[1]>centers.aortic_valve[1],'PLAX: LA behind aortic root');assert.ok(centers.left_ventricle[0]<centers.left_cardiac_atrium[0],'PLAX: LV extends left');

// Photo practice: independent pose, fixed contact and reversible mode changes.
const heartState=run('JSON.stringify([frame().view.id,frame().origin.toArray(),frame().normal.toArray(),camera.quaternion.toArray(),focus.toArray(),distance])');
nodes.get('model-practice-tab').click();tick(20);tick(20);
assert.equal(nodes.get('heart-model').hidden,true);assert.equal(nodes.get('echo-panel').hidden,true);
assert.equal(nodes.get('practice-panel').hidden,false);assert.equal(nodes.get('practice-guide').hidden,false);

assert.equal(run('transducerPractice.snapshot().context'),'surface','Practice opens in the isolated surface workshop');
assert.equal(nodes.get('practice-pan').hidden,true,'Surface workshop has no image-pan control');assert.ok(run('transducerPractice.surfaceGeometry().gridXSteps.every(n=>n===2)'),'Equal 2 cm cells, including the edges');assert.equal(nodes.get('practice-live-screen').hidden,true);assert.equal(nodes.get('practice-contact').hidden,true);assert.equal(nodes.has('practice-marker-label'),false);
// Signed world views change only the camera, never the plane or probe.
assert.equal(run('transducerPractice.surfaceCamera().state.tool'),'orbit','Workshop starts by navigating, not accidentally deforming the plane');const fixedWorld=run('transducerPractice.worldReference()');
const planeBeforeNavigation=run('transducerPractice.snapshot().surface'),handBeforeNavigation=run('transducerPractice.pose()');
for(const [key,axis,sign]of [['xp',0,1],['xn',0,-1],['yp',1,1],['yn',1,-1],['zp',2,1],['zn',2,-1]]){
 nodes.get('practice-view-'+key).click();tick(20);const c=run('transducerPractice.surfaceCamera()');assert.equal(c.state.view,key);const d=c.position.map((n,i)=>n-c.state.target[i]);assert.ok(d[axis]*sign>31);assert.ok(d.filter((_,i)=>i!==axis).every(n=>Math.abs(n)<1e-9));assert.deepEqual(run('transducerPractice.snapshot().surface'),planeBeforeNavigation);assert.deepEqual(run('transducerPractice.pose()'),handBeforeNavigation);
}
nodes.get('practice-nav-orbit').click();run('transducerPractice.applyMotion(70,35)');tick(20);assert.equal(run('transducerPractice.surfaceCamera().state.view'),'free');assert.deepEqual(run('transducerPractice.snapshot().surface'),planeBeforeNavigation,'Orbit changes the view, not the plane');
nodes.get('practice-nav-pan').click();run('transducerPractice.applyMotion(30,-20)');tick(20);assert.notDeepEqual(run('transducerPractice.surfaceCamera().state.target'),[0,0,0]);assert.deepEqual(run('transducerPractice.snapshot().surface'),planeBeforeNavigation);
nodes.get('practice-nav-home').click();tick(20);nodes.get('practice-surface-action-move').click();run('transducerPractice.applyMotion(25,20)');tick(20);const movedPlane=run('transducerPractice.snapshot().surface'),movedCamera=run('transducerPractice.surfaceCamera()');nodes.get('practice-center').click();tick(20);assert.deepEqual(run('transducerPractice.snapshot().surface'),movedPlane,'Frame selection never restores or moves geometry');assert.ok(run('transducerPractice.surfaceCamera().state.target').every((n,i)=>Math.abs(n-movedPlane.position[i])<1e-8),'Framed target equals object centre within floating-point tolerance');
nodes.get('practice-reset').click();tick(20);nodes.get('practice-nav-home').click();nodes.get('practice-center').click();tick(20);
assert.deepEqual(run('transducerPractice.worldReference()'),fixedWorld,'World reference stays fixed while manipulating the surface');
const isolatedHand=run('transducerPractice.pose()');nodes.get('practice-surface-action-rotate').click();run('transducerPractice.applyMotion(65,30)');tick(20);const isolatedFrame=run('transducerPractice.snapshot().surface');assert.notDeepEqual(isolatedFrame.angles,[0,0,0]);assert.deepEqual(run('transducerPractice.pose()'),isolatedHand,'Surface-only editing never changes the hidden probe');
nodes.get('practice-surface-edit').click();const isolatedFixed=run('transducerPractice.snapshot().surface');run('transducerPractice.applyMotion(45,20)');tick(20);assert.deepEqual(run('transducerPractice.snapshot().surface'),isolatedFixed,'Fix blocks surface-only drag');
nodes.get('practice-isolated').click();tick(20);assert.deepEqual(run('transducerPractice.snapshot().surface.position'),[0,0,0]);assert.deepEqual(run('transducerPractice.snapshot().surface.angles'),[0,0,0],'Workshop has a separate reference');
nodes.get('practice-surface-only').click();tick(20);assert.deepEqual(run('transducerPractice.snapshot().surface'),isolatedFixed,'Workshop survives context changes');nodes.get('practice-reset').click();nodes.get('practice-isolated').click();tick(20);
assert.equal(run('transducerPractice.snapshot().context'),'isolated');
assert.equal(run('transducerPractice.snapshot().viewLocked'),true,'Reference view starts locked');assert.equal(nodes.get('practice-camera').disabled,true);
nodes.get('practice-camera').value='top';nodes.get('practice-camera').fire('change');assert.equal(run('transducerPractice.snapshot().view'),'front','Locked view ignores camera selection');
nodes.get('practice-lock-view').checked=false;nodes.get('practice-lock-view').fire('input');assert.equal(nodes.get('practice-camera').disabled,false);

assert.equal(nodes.get('practice-phantom').hidden,true,'Mannequin is absent from the isolated exercise');
const labPose=()=>run('transducerPractice.pose()'),labState=()=>run('transducerPractice.snapshot()');
const sameVector=(a,b)=>a.every((n,i)=>Math.abs(n-b[i])<1e-8);
const labPoint=labState().point;
const profilePose=labPose(),profilePoint=labState().point;
for(const [id,frequency]of Object.entries({'sector-adult':'1–5 MHz','sector-small':'3–8 MHz',linear:'3–12 MHz',convex:'1–5 MHz',microconvex:'5–8 MHz'})){
 nodes.get('practice-probe-type').value=id;nodes.get('practice-probe-type').fire('change');tick(20);
 assert.equal(labState().probeType,id);assert.equal(nodes.get('practice-frequency').textContent,frequency,'Profile frequency matches its cited reference');assert.deepEqual(labPose(),profilePose,'Changing probe preserves pivot and orientation');assert.deepEqual(labState().point,profilePoint);
 const diagnostics=run('(()=>{const spec=readData("practice-data").probes.find(p=>p.id==="'+id+'"),model=probeModels.build(spec);let finite=true;model.group.traverse(m=>{if(m.geometry?.attributes.position)finite&&=Array.from(m.geometry.attributes.position.array).every(Number.isFinite);});const bounds=new THREE.Box3().setFromObject(model.face);model.dispose();return {finite,min:bounds.min.z};})()');
 assert.ok(diagnostics.finite,'Finite probe mesh '+id);assert.ok(Math.abs(diagnostics.min)<1e-6,'Acoustic face contact is at the local pivot, not below it: '+id);
}

// Hover text follows the selected profile, including non-button MHz/name fields.
nodes.get('practice-probe-type').value='linear';nodes.get('practice-probe-type').fire('change');tick(20);
for(const id of ['practice-probe-type','practice-probe-name']){run('contextHelp.showFor(el("'+id+'"),100,100)');assert.ok(nodes.get('context-help-body').textContent.includes('pleural'));assert.ok(nodes.get('context-help-body').textContent.includes('POCUS'));}
run('contextHelp.showFor(el("practice-frequency"),100,100)');assert.ok(nodes.get('context-help-body').textContent.includes('penetración'));assert.ok(nodes.get('context-help-title').textContent.includes('3–12'));
nodes.get('practice-probe-type').value='convex';nodes.get('practice-probe-type').fire('change');tick(20);run('contextHelp.showFor(el("practice-probe-type"),100,100)');assert.ok(nodes.get('context-help-body').textContent.includes('vejiga'));assert.ok(!nodes.get('context-help-body').textContent.includes('deslizamiento pleural'),'No stale linear description');
nodes.get('practice-probe-type').value='sector-adult';nodes.get('practice-probe-type').fire('change');tick(20);
// Orientation teaching: patient coordinates follow the probe, never the camera.
nodes.get('practice-example-transverse').click();tick(20);const markerPose=labPose(),markerImage=run('transducerPractice.echo().hash');
assert.ok(nodes.get('practice-orientation-left').textContent.includes('Derecha'));assert.ok(nodes.get('practice-orientation-right').textContent.includes('Izquierda'));assert.equal(nodes.get('practice-orientation-depth').textContent,'Posterior');
nodes.get('practice-marker-size').value='4';nodes.get('practice-marker-size').fire('input');nodes.get('practice-marker-color').value='#ff4fbb';nodes.get('practice-marker-color').fire('change');tick(20);
assert.deepEqual(labPose(),markerPose,'Highlight changes no pose');assert.equal(run('transducerPractice.echo().hash'),markerImage,'Marker style changes no grey cross-section');assert.equal(run('transducerPractice.echo().marker.color'),'#ff4fbb');
nodes.get('practice-example-longitudinal').click();tick(20);assert.ok(nodes.get('practice-orientation-left').textContent.includes('Cabeza'));assert.ok(nodes.get('practice-orientation-right').textContent.includes('Pies'));assert.ok(sameVector(labPose().tip,markerPose.tip));
const longitudinalPose=labPose();nodes.get('practice-screen-marker').value='right';nodes.get('practice-screen-marker').fire('change');tick(20);assert.deepEqual(labPose(),longitudinalPose,'Screen convention never rotates the physical probe');assert.ok(nodes.get('practice-orientation-right').textContent.includes('Cabeza'));
nodes.get('practice-example-transverse').click();nodes.get('practice-add-cyst').click();tick(20);
nodes.get('practice-screen-marker').value='left';nodes.get('practice-screen-marker').fire('change');tick(20);const leftPixels=Array.from(nodes.get('practice-echo').ctx.lastPixels);
nodes.get('practice-screen-marker').value='right';nodes.get('practice-screen-marker').fire('change');tick(20);const rightPixels=nodes.get('practice-echo').ctx.lastPixels;let mirrorMatch=0;
for(let y=0;y<240;y++)for(let x=0;x<256;x++)if(leftPixels[(y*256+x)*4]===rightPixels[(y*256+255-x)*4])mirrorMatch++;
assert.ok(mirrorMatch/(256*240)>.999,'Switching indicator mirrors the sampled image, not just its badge');
nodes.get('practice-target-remove').click();nodes.get('practice-screen-marker').value='left';nodes.get('practice-screen-marker').fire('change');nodes.get('practice-marker-size').value='2.4';nodes.get('practice-marker-size').fire('input');nodes.get('practice-marker-color').value='#ffb000';nodes.get('practice-marker-color').fire('change');nodes.get('practice-reset').click();tick(20);
// The image is computed from the same probe pose; camera and size are independent.
const initialImage=run('transducerPractice.echo()'),initialObjects=run('transducerPractice.objects()');
assert.ok(Math.abs(initialImage.pixelSpacing[0]-initialImage.pixelSpacing[1])<1e-9,'Image uses equal horizontal/vertical length scale: a transverse circle must not be stretched');assert.equal(initialObjects.length,1);assert.ok(Object.keys(initialImage.hits).length===1,'Transverse vessel is in the initial field');
nodes.get('practice-rotate').click();run('transducerPractice.applyMotion(150,0)');tick(20);
const longImage=run('transducerPractice.echo()');assert.notEqual(longImage.hash,initialImage.hash,'Rotate changes a transverse tube into a different section');assert.ok(Object.values(longImage.hits)[0]>Object.values(initialImage.hits)[0]*1.5,'Longitudinal section intersects more tube');
const unchangedImage=longImage.hash;nodes.get('practice-camera').value='side';nodes.get('practice-camera').fire('change');tick(20);assert.equal(run('transducerPractice.echo().hash'),unchangedImage,'Camera alone cannot change the image');
nodes.get('practice-target-visible').checked=false;nodes.get('practice-target-visible').fire('input');tick(20);assert.equal(run('transducerPractice.echo().hash'),unchangedImage,'Hiding 3D targets does not remove their echoes');nodes.get('practice-target-visible').checked=true;
nodes.get('practice-reset').click();tick(20);
nodes.get('practice-add-cyst').click();tick(20);assert.equal(run('transducerPractice.objects().length'),2);const withCyst=run('transducerPractice.echo().hash');
nodes.get('practice-target-depth').value='6';nodes.get('practice-target-depth').fire('input');tick(20);assert.notEqual(run('transducerPractice.echo().hash'),withCyst,'Object depth affects the live cut');assert.ok(sameVector(labPose().tip,[0,0,0]),'Moving object never moves probe');
nodes.get('practice-target-remove').click();tick(20);assert.equal(run('transducerPractice.objects().length'),1);assert.equal(run('transducerPractice.echo().hash'),initialImage.hash,'Removing added target restores original image');
nodes.get('practice-press').click();run('transducerPractice.applyMotion(0,-30)');tick(20);assert.equal(run('transducerPractice.echo().supported'),false,'No fabricated echoes without support');nodes.get('practice-reset').click();tick(20);
assert.equal(labState().grid,true,'Contact grid starts visible');const gridPose=labPose();nodes.get('practice-grid').checked=true;nodes.get('practice-grid').fire('input');tick(20);assert.deepEqual(labPose(),gridPose,'Showing a reference grid never changes hand pose');nodes.get('practice-grid').checked=false;nodes.get('practice-grid').fire('input');tick(20);
nodes.get('practice-camera').value='side';run('contextHelp.showFor(el("practice-camera"),100,100)');assert.equal(nodes.get('context-help').hidden,false);assert.ok(nodes.get('context-help-title').textContent.includes('Lateral'));assert.ok(nodes.get('context-help-body').textContent.includes('no la postura'));documentEvents.fire('keydown',{key:'Escape'});assert.equal(nodes.get('context-help').hidden,true,'Help dismisses without changing control');
nodes.get('show-help').checked=false;nodes.get('show-help').fire('input');run('contextHelp.showFor(el("practice-camera"),100,100)');assert.equal(nodes.get('context-help').hidden,true,'Help can be switched off');nodes.get('show-help').checked=true;nodes.get('show-help').fire('input');nodes.get('practice-camera').value='oblique';

nodes.get('practice-rock').click();const planeBefore=labPose().planeNormal,tipBefore=labPose().tip;
run('transducerPractice.applyMotion(60,0)');tick(20);
assert.ok(sameVector(labPose().planeNormal,planeBefore),'Rock stays inside the same imaging plane');
assert.ok(sameVector(labPose().tip,tipBefore),'Rock pivots at contact');
nodes.get('practice-tilt').click();run('transducerPractice.applyMotion(0,60)');tick(20);
assert.ok(!sameVector(labPose().planeNormal,planeBefore),'Tilt explores a different plane');
assert.ok(sameVector(labPose().tip,tipBefore),'Tilt does not slide the contact');
// Local-axis rotations must remain correct after combining maneuvers.
const inclinedAxis=labPose().axis;
nodes.get('practice-rotate').click();run('transducerPractice.applyMotion(70,0)');tick(20);
assert.ok(sameVector(labPose().axis,inclinedAxis),'Rotate turns about the already inclined probe shaft, not the surface normal');
const rotatedPlane=labPose().planeNormal;
nodes.get('practice-rock').click();run('transducerPractice.applyMotion(50,0)');tick(20);
assert.ok(sameVector(labPose().planeNormal,rotatedPlane),'Rock preserves its current plane after combined rotation and tilt');
const poseBeforeView=labPose();
for(const view of ['front','side','top','oblique']){nodes.get('practice-camera').value=view;nodes.get('practice-camera').fire('change');tick(20);assert.deepEqual(labPose(),poseBeforeView,'Camera does not change hand pose');}
nodes.get('practice-reset').click();tick(20);nodes.get('practice-press').click();const beforePress=labPose();
run('transducerPractice.applyMotion(0,60)');tick(20);
assert.ok(labPose().tip[2]<beforePress.tip[2],'Compression approaches/depresses the support');assert.deepEqual(labState().point,labPoint,'Pressure does not translate across the surface');
run('transducerPractice.applyMotion(0,-150)');tick(20);assert.ok(labPose().tip[2]>beforePress.tip[2],'Release lifts the probe');assert.ok(sameVector(labPose().axis,beforePress.axis),'Pressure does not tilt the probe');
nodes.get('practice-reset').click();nodes.get('practice-tilt').click();tick(20);
nodes.get('practice-slide').click();const beforeFreeSlide=labPose();run('transducerPractice.applyMotion(25,15)');tick(20);
assert.ok(sameVector(labPose().axis,beforeFreeSlide.axis),'Slide never changes probe orientation');assert.ok(!sameVector(labPose().tip,beforeFreeSlide.tip),'Slide moves only the support');
nodes.get('practice-reset').click();nodes.get('practice-tilt').click();tick(20);
const beforeDemo=labState();run('contextHelp.showFor(el("practice-demo"),100,100)');nodes.get('practice-demo').click();assert.equal(nodes.get('context-help').hidden,true,'Help does not cover a demonstration');tick(1300);
assert.equal(labState().demonstrating,true);assert.notEqual(labState().tilt,beforeDemo.tilt);assert.deepEqual(labState().point,beforeDemo.point,'Demonstration keeps the pivot');
tick(5200);tick(20);assert.equal(labState().demonstrating,false);assert.equal(labState().tilt,beforeDemo.tilt,'Demo returns without a jump and stops');assert.equal(queue.size,0,'No animation loop after demonstration');
nodes.get('practice-demo').click();tick(500);run('transducerPractice.applyMotion(0,10)');tick(20);assert.equal(labState().demonstrating,false,'Touch/mouse takes immediate manual control');
nodes.get('practice-reset').click();nodes.get('practice-rotate').click();nodes.get('practice-sensitivity').value='.25';nodes.get('practice-sensitivity').fire('input');run('transducerPractice.applyMotion(40,0)');tick(20);assert.ok(Math.abs(labState().roll-6)<1e-8,'Fine sensitivity reduces movement');nodes.get('practice-sensitivity').value='1';nodes.get('practice-sensitivity').fire('input');
nodes.get('practice-sweep').click();tick(1300);assert.equal(labState().mode,'tilt','Sweep is a Tilt sequence, not another independent axis');assert.equal(labState().demonstrating,true);tick(5200);tick(20);assert.equal(labState().demonstrating,false);
// Reference/object transforms must feed the SAME sampled section, not just meshes.
nodes.get('practice-reset').click();tick(20);
const baseSection=run('transducerPractice.echo()'),baseHand=labState().rotation;
assert.ok(baseSection.contour.segments>50);assert.ok(baseSection.contour.maxPlaneError<1e-10,'3D contour belongs to the displayed imaging plane');
nodes.get('practice-cut-highlight').checked=false;nodes.get('practice-cut-highlight').fire('input');tick(20);assert.equal(run('transducerPractice.echo().hash'),baseSection.hash,'Teaching colour does not alter grey image');assert.equal(run('transducerPractice.echo().contour.visible'),false);
nodes.get('practice-cut-highlight').checked=true;nodes.get('practice-cut-highlight').fire('input');
nodes.get('practice-surface-position-0').value='2';nodes.get('practice-surface-position-0').fire('input');tick(20);assert.equal(labState().surface.position[0],0,'Fixed surface ignores edits');
nodes.get('practice-surface-edit').click();nodes.get('practice-surface-position-0').value='2';nodes.get('practice-surface-position-0').fire('input');nodes.get('practice-surface-angle-0').value='48';nodes.get('practice-surface-angle-0').fire('input');nodes.get('practice-surface-angle-1').value='-31';nodes.get('practice-surface-angle-1').fire('input');nodes.get('practice-surface-angle-2').value='126';nodes.get('practice-surface-angle-2').fire('input');tick(20);
assert.notDeepEqual(labPose().tip,[0,0,0]);assert.deepEqual(labState().rotation,baseHand,'Reference transformation never edits the hand quaternion');assert.equal(run('transducerPractice.echo().hash'),baseSection.hash,'Rigidly linked surface, contact and target preserve their image');
const worldBeforeUnlink=run('transducerPractice.echo().objectWorld[0].matrix');nodes.get('practice-target-linked').checked=false;nodes.get('practice-target-linked').fire('input');tick(20);assert.ok(sameVector(run('transducerPractice.echo().objectWorld[0].matrix'),worldBeforeUnlink),'Unlink does not jump');
nodes.get('practice-surface-position-0').value='-3';nodes.get('practice-surface-position-0').fire('input');tick(20);assert.ok(sameVector(run('transducerPractice.echo().objectWorld[0].matrix'),worldBeforeUnlink),'Independent object stays put');assert.notEqual(run('transducerPractice.echo().hash'),baseSection.hash,'Moving surface away from an independent object changes the image');
const beforeLink=run('transducerPractice.echo().objectWorld[0].matrix');nodes.get('practice-target-linked').checked=true;nodes.get('practice-target-linked').fire('input');tick(20);assert.ok(sameVector(run('transducerPractice.echo().objectWorld[0].matrix'),beforeLink),'Link does not jump');
nodes.get('practice-surface-reset').click();tick(20);nodes.get('practice-target-remove').click();nodes.get('practice-add-vessel').click();nodes.get('practice-reset').click();tick(20);
nodes.get('practice-target-angle-0').value='90';nodes.get('practice-target-angle-0').fire('input');tick(20);assert.notEqual(run('transducerPractice.echo().hash'),baseSection.hash,'Object rotation changes its section without moving the probe');assert.ok(sameVector(labPose().tip,[0,0,0]));
nodes.get('practice-target-angle-0').value='0';nodes.get('practice-target-angle-0').fire('input');tick(20);nodes.get('practice-edit-surface').click();nodes.get('practice-surface-mode').value='z';nodes.get('practice-surface-mode').fire('change');run('transducerPractice.applyMotion(800,0)');tick(20);assert.ok(Math.abs(labState().surface.angles[2]-80)<1e-8,'Surface rotation wraps past 360 degrees');nodes.get('practice-surface-edit').click();const fixedSurface=labState().surface;run('transducerPractice.applyMotion(20,0)');tick(20);assert.deepEqual(labState().surface,fixedSurface,'Fix returns drag to the hand and preserves reference');
nodes.get('practice-reset').click();tick(20);
nodes.get('practice-reset').click();tick(20);nodes.get('practice-phantom-view').click();tick(20);
assert.equal(labState().context,'phantom');assert.equal(nodes.get('practice-phantom').hidden,false,'Prior photo exercise remains accessible');

const practiceStart=run('transducerPractice.snapshot()');
// Keyboard selection and canvas events: dragging empty space moves the probe,
// while image panning is explicit. Holding a key also works without a button.
const probeCanvas=nodes.get('practice-probe-canvas');
const keyDown=(key,extra={})=>documentEvents.fire('keydown',{key,...extra});
const keyUp=key=>documentEvents.fire('keyup',{key});
const practicePose=()=>run('transducerPractice.snapshot()');
function practiceDrag(dx,dy,extra={}){
 probeCanvas.fire('pointerdown',{button:0,pointerId:901,clientX:2,clientY:2,...extra});
 probeCanvas.fire('pointermove',{pointerId:901,clientX:2+dx,clientY:2+dy});
 probeCanvas.fire('pointerup',{pointerId:901});tick(20);
}
for(const [key,mode]of Object.entries({q:'slide',w:'rotate',E:'tilt',r:'rock',t:'angle'})){
 keyDown(key);keyUp(key);assert.equal(practicePose().mode,mode);
 const before=practicePose();practiceDrag(30,20);const after=practicePose();
 assert.deepEqual(after.pan,before.pan,'A background drag must not accidentally pan the image');
 if(mode==='slide')assert.notDeepEqual(after.point,before.point);
 else{
  assert.deepEqual(after.point,before.point,mode+' keeps contact under real pointer handlers');
  for(const axis of mode==='rotate'?['roll']:mode==='tilt'?['tilt']:mode==='rock'?['rock']:['tilt','rock'])assert.notEqual(after[axis],before[axis]);
 }
}
keyDown('w');const heldStart=practicePose().roll;
probeCanvas.fire('pointermove',{pointerId:902,clientX:100,clientY:100});
probeCanvas.fire('pointermove',{pointerId:902,clientX:120,clientY:100});
keyDown('w',{repeat:true});probeCanvas.fire('pointermove',{pointerId:902,clientX:140,clientY:100});tick(20);
assert.ok(Math.abs(practicePose().roll-heldStart-24)<1e-9,'Held W follows the mouse continuously, including repeat keydown');
keyUp('w');const released=practicePose().roll;
probeCanvas.fire('pointermove',{pointerId:902,clientX:220,clientY:100});assert.equal(practicePose().roll,released,'Releasing W stops hover motion');
for(const extra of [{ctrlKey:true},{metaKey:true},{altKey:true},{target:{tagName:'TEXTAREA'}},{target:{tagName:'INPUT',type:'text'}},{target:{isContentEditable:true}}]){keyDown('q',extra);assert.equal(practicePose().mode,'rotate','Typing and browser shortcuts remain untouched');}
keyDown('e');probeCanvas.fire('pointermove',{pointerId:902,clientX:10,clientY:10});windowEvents.fire('blur');
const blurred=practicePose().tilt;probeCanvas.fire('pointermove',{pointerId:902,clientX:10,clientY:80});assert.equal(practicePose().tilt,blurred,'Blur clears held keys');keyUp('e');
keyDown('r');probeCanvas.fire('pointermove',{pointerId:902,clientX:10,clientY:10});document.hidden=true;documentEvents.fire('visibilitychange');document.hidden=false;
const hidden=practicePose().rock;probeCanvas.fire('pointermove',{pointerId:902,clientX:80,clientY:10});assert.equal(practicePose().rock,hidden,'Hidden page clears held keys');keyUp('r');
keyDown('q');keyUp('q');const shiftStart=practicePose();practiceDrag(25,-15,{shiftKey:true});assert.deepEqual(practicePose().point,shiftStart.point);assert.notDeepEqual(practicePose().pan,shiftStart.pan,'Shift drag pans the image explicitly');
nodes.get('practice-pan').click();const panStart=practicePose();practiceDrag(20,10);assert.deepEqual(practicePose().point,panStart.point);assert.notDeepEqual(practicePose().pan,panStart.pan);
for(const [key,axis,dx,dy]of [['w','roll',20,0],['e','tilt',0,20],['r','rock',20,0]]){
 nodes.get('practice-'+axis+'-range').value='179';nodes.get('practice-'+axis+'-range').fire('input');
 keyDown(key);keyUp(key);const contact=practicePose().point;practiceDrag(dx,dy);
 assert.ok(practicePose()[axis]<-160,'Rotation continues across 180 degrees instead of sticking');assert.deepEqual(practicePose().point,contact);
}
nodes.get('practice-reset').click();tick(20);

nodes.get('practice-mode').value='tilt';nodes.get('practice-mode').fire('change');tick(20);assert.equal(run('transducerPractice.snapshot().mode'),'tilt','Quick selector chooses the same motion');
for(const mode of ['rotate','tilt','rock','angle']){
 nodes.get('practice-'+mode).click();const p=run('transducerPractice.snapshot().point');
 run('transducerPractice.applyMotion(30,20)');tick(20);
 assert.deepEqual(run('transducerPractice.snapshot().point'),p,mode+' keeps the contact point');
}
assert.ok(run('transducerPractice.snapshot().roll')!==0);
assert.ok(run('transducerPractice.snapshot().tilt')!==0);
assert.ok(run('transducerPractice.snapshot().rock')!==0);
nodes.get('practice-slide').click();run('transducerPractice.applyMotion(30,20)');tick(20);
assert.notDeepEqual(run('transducerPractice.snapshot().point'),practiceStart.point,'Slide moves probe over the photo');
nodes.get('practice-lock').click();const lockedPoint=run('transducerPractice.snapshot().point');
run('transducerPractice.applyMotion(30,20)');tick(20);assert.deepEqual(run('transducerPractice.snapshot().point'),lockedPoint);
nodes.get('practice-pan').click();run('transducerPractice.applyMotion(40,-25)');nodes.get('practice-zoom-in').click();tick(20);
assert.deepEqual(run('transducerPractice.snapshot().point'),lockedPoint,'Image pan/zoom preserve anatomical photo coordinates');
const pic=nodes.get('practice-phantom').style,contact=nodes.get('practice-contact').style;
assert.ok(Math.abs(parseFloat(contact.left)-(parseFloat(pic.left)+lockedPoint[0]*parseFloat(pic.width)))<1e-6,'Probe remains registered in x after pan/zoom');
assert.ok(Math.abs(parseFloat(contact.top)-(parseFloat(pic.top)+lockedPoint[1]*parseFloat(pic.height)))<1e-6,'Probe remains registered in y after pan/zoom');
nodes.get('practice-size').value='2';nodes.get('practice-size').fire('input');tick(20);
assert.deepEqual(run('transducerPractice.snapshot().point'),lockedPoint,'Changing probe size keeps contact');
for(let i=0;i<3;i++){nodes.get('model-heart-tab').click();tick(20);nodes.get('model-practice-tab').click();tick(20);}
nodes.get('model-heart-tab').click();tick(20);tick(20);
assert.equal(nodes.get('heart-model').hidden,false);assert.equal(nodes.get('echo-panel').hidden,false);
const inactivePractice=JSON.stringify(practicePose());keyDown('w');keyUp('w');assert.equal(JSON.stringify(practicePose()),inactivePractice,'Practice shortcuts do not affect the heart viewer');
assert.equal(run('JSON.stringify([frame().view.id,frame().origin.toArray(),frame().normal.toArray(),camera.quaternion.toArray(),focus.toArray(),distance])'),heartState,'Returning restores the unchanged anatomical viewer');
for(const parsed of parsedInputs)assert.equal(JSON.stringify(parsed.value),parsed.snapshot,'Practice must also isolate retained JSON');
assert.equal(queue.size,0,'No perpetual rendering loop in either static mode');

sandbox.location={hash:'#capa-superficie'};windowEvents.fire('hashchange');tick(20);tick(20);assert.equal(run('transducerPractice.snapshot().active'),true);assert.equal(run('transducerPractice.snapshot().context'),'surface');assert.equal(nodes.get('practice-guide-title').textContent,'Capa de superficie');assert.equal(run('transducerPractice.snapshot().surface.locked'),true,'Focused entry fixes the layer for camera practice');assert.equal(run('transducerPractice.surfaceCamera().state.tool'),'orbit');// Explicitly prepare one edited layer/camera, then move ONLY the probe.
nodes.get('practice-surface-edit').click();nodes.get('practice-surface-position-0').value='1.7';nodes.get('practice-surface-position-0').fire('input');nodes.get('practice-surface-angle-0').value='21';nodes.get('practice-surface-angle-0').fire('input');nodes.get('practice-surface-scale').value='1.15';nodes.get('practice-surface-scale').fire('input');nodes.get('practice-nav-orbit').click();run('transducerPractice.applyMotion(65,24)');nodes.get('practice-zoom-in').click();tick(20);
const configuredMatrix=run('transducerPractice.surfaceGeometry().matrix'),configuredGridZ=run('transducerPractice.surfaceGeometry().gridZ'),configuredCamera=run('transducerPractice.surfaceCamera()');nodes.get('practice-use-base').click();tick(20);
nodes.get('practice-inspect').click();tick(20);for(const key of ['position','up','quaternion','projection'])assert.ok(sameVector(run('transducerPractice.surfaceCamera()')[key],configuredCamera[key]),'Inspection enters without jumping from a prepared panned view: '+key);nodes.get('practice-inspect').click();tick(20);
assert.equal(labState().context,'isolated');assert.equal(labState().surface.locked,true);assert.equal(run('transducerPractice.surfaceCamera().locked'),true);assert.ok(sameVector(run('transducerPractice.surfaceGeometry().matrix'),configuredMatrix),'Preparing preserves the actual layer matrix');for(const key of ['position','up','quaternion','projection'])assert.ok(sameVector(run('transducerPractice.surfaceCamera()')[key],configuredCamera[key]),'Preparing preserves camera '+key);
nodes.get('practice-slide').click();run('transducerPractice.applyMotion(25,18)');nodes.get('practice-rotate').click();run('transducerPractice.applyMotion(40,0)');nodes.get('practice-press').click();run('transducerPractice.applyMotion(0,30)');tick(20);assert.ok(sameVector(run('transducerPractice.surfaceGeometry().matrix'),configuredMatrix));assert.equal(run('transducerPractice.surfaceGeometry().gridZ'),configuredGridZ,'Pressure does not deform the fixed reference grid');
nodes.get('practice-zoom-in').click();nodes.get('practice-center').click();nodes.get('practice-reset').click();tick(20);assert.ok(sameVector(run('transducerPractice.surfaceGeometry().matrix'),configuredMatrix),'Reset affects the probe, not the prepared base');assert.ok(sameVector(run('transducerPractice.surfaceCamera().position'),configuredCamera.position));
assert.ok(sameVector(run('transducerPractice.surfaceCamera().projection'),configuredCamera.projection),'Fixed view preserves the projection as well as camera position');nodes.get('practice-phantom-view').click();nodes.get('practice-reset').click();nodes.get('practice-isolated').click();tick(20);assert.ok(sameVector(run('transducerPractice.surfaceGeometry().matrix'),configuredMatrix),'Returning from the photo preserves the prepared base');
nodes.get('practice-edit-base').click();tick(20);assert.equal(labState().context,'surface');assert.equal(labState().surface.locked,false);assert.ok(sameVector(run('transducerPractice.surfaceGeometry().matrix'),configuredMatrix));nodes.get('practice-surface-position-0').value='3.4';nodes.get('practice-surface-position-0').fire('input');tick(20);nodes.get('practice-isolated').click();tick(20);assert.ok(sameVector(run('transducerPractice.surfaceGeometry().matrix'),configuredMatrix),'Draft edits do not mutate the last prepared practice base');
nodes.get('practice-edit-base').click();tick(20);const nextMatrix=run('transducerPractice.surfaceGeometry().matrix');nodes.get('practice-use-base').click();tick(20);assert.ok(sameVector(run('transducerPractice.surfaceGeometry().matrix'),nextMatrix),'Reapplying explicitly replaces the prepared base');
for(const parsed of parsedInputs)assert.equal(JSON.stringify(parsed.value),parsed.snapshot,'Prepared layer/camera must not leak scene objects into retained data');
nodes.get('model-heart-tab').click();tick(20);assert.equal(nodes.get('heart-model').hidden,false,'Focused entry does not remove the original viewer');

// The optional tissue response changes geometry, not the prepared base frame.
{
 nodes.get('model-practice-tab').click();nodes.get('practice-isolated').click();nodes.get('practice-reset').click();tick(20);
 while(run('transducerPractice.objects().length')){nodes.get('practice-target-remove').click();tick(20);}
 nodes.get('practice-add-pair').click();tick(20);
 const plain=run('transducerPractice.echo()'),referenceMatrix=run('transducerPractice.surfaceGeometry().matrix'),cameraReference=run('transducerPractice.surfaceCamera()');
 nodes.get('practice-realism').checked=true;nodes.get('practice-realism').fire('input');tick(20);
 assert.equal(run('transducerPractice.echo().hash'),plain.hash,'Zero load preserves the image');
 for(const p of [.2,.5,1]){nodes.get('practice-contact-load').value=String(p);nodes.get('practice-contact-load').fire('input');tick(20);const e=run('transducerPractice.echo()'),v=e.deformations.find(o=>o.model.type==='vein'),a=e.deformations.find(o=>o.model.type==='artery');assert.ok(v.model.height<=a.model.height&&(p<.3||v.model.height<a.model.height),'A vein yields more readily under comparable loading');assert.ok(e.deformations.every(o=>Number.isFinite(o.model.height)&&o.model.height>0));}
 const compressed=run('transducerPractice.echo()');assert.notEqual(compressed.hash,plain.hash);assert.notDeepEqual(compressed.deformations.map(o=>o.meshHash),plain.deformations.map(o=>o.meshHash),'The actual 3D vertex buffers deform too');assert.ok(run('transducerPractice.surfaceGeometry().minZ')<-.4,'Grid subdivided so its local depression is visible');assert.ok(sameVector(run('transducerPractice.surfaceGeometry().matrix'),referenceMatrix),'Local tissue response preserves the layer transform');for(const k of ['position','quaternion','projection'])assert.ok(sameVector(run('transducerPractice.surfaceCamera()')[k],cameraReference[k]));
 nodes.get('practice-contact-load').value='0';nodes.get('practice-contact-load').fire('input');tick(20);assert.equal(run('transducerPractice.echo().hash'),plain.hash,'Releasing restores the exact original image');assert.deepEqual(run('transducerPractice.echo().deformations.map(o=>o.meshHash)'),plain.deformations.map(o=>o.meshHash),'Releasing restores the original geometry');
 const veinId=run('transducerPractice.objects().find(o=>o.vesselType==="vein").id');nodes.get('practice-target-selected').value=veinId;nodes.get('practice-target-selected').fire('change');nodes.get('practice-contact-load').value='.55';nodes.get('practice-contact-load').fire('input');nodes.get('practice-vessel-fill').value='0';nodes.get('practice-vessel-fill').fire('input');tick(20);const low=run('transducerPractice.echo().deformations.find(o=>o.model.type==="vein").model.height');nodes.get('practice-vessel-fill').value='1';nodes.get('practice-vessel-fill').fire('input');tick(20);assert.ok(run('transducerPractice.echo().deformations.find(o=>o.model.type==="vein").model.height')>low,'Increased internal support resists the same external load');
 nodes.get('practice-realism').checked=false;nodes.get('practice-realism').fire('input');nodes.get('practice-reset').click();nodes.get('practice-angle').click();tick(20);const handles=run('transducerPractice.motionHandles()');assert.equal(handles.handles.length,8,'T exposes four slide arrows, three angular arcs and one pressure arrow');assert.ok(handles.handles.every(h=>h.opacity>.5));
 // Exercise selection through the actual pointer event handlers, not a setter.
 const handleCanvas=nodes.get('practice-probe-canvas'),rockHandle=handles.handles.find(h=>h.id==='rock');let chosenPoint=null;
 for(const point of rockHandle.points){handleCanvas.fire('pointermove',{pointerId:884,clientX:point[0],clientY:point[1],pointerType:'mouse',buttons:0});tick(20);if(run('transducerPractice.motionHandles().active?.id')==='rock'){chosenPoint=point;break;}}
 assert.ok(chosenPoint,'An angular guide can be selected');const tipBeforeHandle=run('transducerPractice.pose().tip'),rotationBeforeHandle=run('transducerPractice.snapshot().rotation');handleCanvas.fire('pointerdown',{button:0,pointerId:884,clientX:chosenPoint[0],clientY:chosenPoint[1],pointerType:'mouse'});tick(20);const focus=run('transducerPractice.motionHandles()');assert.equal(focus.active.id,'rock');assert.ok(focus.handles.filter(h=>h.id!=='rock').every(h=>h.opacity<.2));assert.equal(focus.handles.find(h=>h.id==='rock').opacity,1);handleCanvas.fire('pointermove',{pointerId:884,clientX:chosenPoint[0]+18,clientY:chosenPoint[1]-9,pointerType:'mouse',buttons:1});handleCanvas.fire('pointerup',{pointerId:884});tick(20);assert.ok(sameVector(run('transducerPractice.pose().tip'),tipBeforeHandle),'Selected rotation keeps the support');assert.notDeepEqual(run('transducerPractice.snapshot().rotation'),rotationBeforeHandle);
 // Forward/inverse geometry share the same field under rotated/scaled frames.
 assert.equal(run(`(()=>{const model=practiceCompression.create(readData('practice-data').targets.compression),f=new THREE.Matrix4().compose(new THREE.Vector3(2,1,0),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),.4),new THREE.Vector3(1.3,1.3,1.3)),m=f.clone().multiply(new THREE.Matrix4().makeTranslation(0,0,-2.4)),t=model.tube({kind:'vessel',vesselType:'vein',internalSupport:.3},m,f,{enabled:true,load:.9,x:0,y:0});for(const p of [[.4,0,.3],[-.8,2,-.1],[.1,-4,.6]]){const d=t.forward(...p),q=t.inverse(...d);if(!q.every((v,i)=>Math.abs(v-p[i])<1e-8))return false;}return true;})()`),true);
 // A larger live screen must stay non-modal and preserve acquisition.
 const imageBeforeWindow=run('transducerPractice.echo().hash'),poseBeforeWindow=run('transducerPractice.pose()');nodes.get('practice-expand-screen').click();tick(20);assert.equal(run('transducerPractice.screenWindow().opened'),true);assert.equal(run('transducerPractice.echo().hash'),imageBeforeWindow);assert.deepEqual(run('transducerPractice.pose()'),poseBeforeWindow);nodes.get('practice-tilt').click();run('transducerPractice.applyMotion(0,18)');tick(20);assert.notEqual(run('transducerPractice.echo().hash'),imageBeforeWindow,'Live acquisition continues while enlarged');nodes.get('practice-screen-close').click();tick(20);assert.equal(run('transducerPractice.screenWindow().opened'),false);
 nodes.get('practice-expand-screen').click();nodes.get('practice-surface-only').click();tick(20);assert.equal(run('transducerPractice.screenWindow().opened'),false,'Changing context restores the canvas');nodes.get('practice-isolated').click();tick(20);
 // Two-finger takeover ends the prior handle gesture cleanly.
 nodes.get('practice-angle').click();tick(20);const touchHandle=run('transducerPractice.motionHandles().handles.find(h=>h.id==="rock")');let touchPoint=null;for(const point of touchHandle.points){handleCanvas.fire('pointermove',{pointerId:885,clientX:point[0],clientY:point[1],pointerType:'mouse',buttons:0});tick(20);if(run('transducerPractice.motionHandles().active?.id')==='rock'){touchPoint=point;break;}}assert.ok(touchPoint);handleCanvas.fire('pointerdown',{button:0,pointerId:885,clientX:touchPoint[0],clientY:touchPoint[1],pointerType:'touch'});assert.equal(run('transducerPractice.motionHandles().active.dragging'),true);handleCanvas.fire('pointerdown',{button:0,pointerId:886,clientX:touchPoint[0]+50,clientY:touchPoint[1],pointerType:'touch'});assert.equal(run('transducerPractice.motionHandles().active.dragging'),false);handleCanvas.fire('pointerup',{pointerId:885});handleCanvas.fire('pointerup',{pointerId:886});tick(20);
 for(const parsed of parsedInputs)assert.equal(JSON.stringify(parsed.value),parsed.snapshot,'Deformation and handle state do not leak into retained source JSON');
 nodes.get('model-heart-tab').click();tick(20);assert.equal(queue.size,0,'No perpetual rendering while idle');
}

// Direct opening prepares the requested comparison, leaving zero load for the user.
sandbox.location.hash='#solo-sonda';windowEvents.fire('hashchange');tick(20);tick(20);
assert.equal(run('transducerPractice.snapshot().context'),'isolated');assert.equal(run('transducerPractice.snapshot().mode'),'press');assert.equal(run('transducerPractice.snapshot().probeType'),'linear');assert.equal(run('transducerPractice.snapshot().realism'),true);assert.equal(run('transducerPractice.snapshot().pressure'),0);assert.equal(run('transducerPractice.screenWindow().opened'),true);const compactPose=run('transducerPractice.pose()'),compactEcho=run('transducerPractice.echo().hash');nodes.get('practice-screen-compact').click();tick(20);assert.ok(sameVector(run('transducerPractice.pose().tip'),compactPose.tip));assert.equal(run('transducerPractice.echo().hash'),compactEcho);nodes.get('practice-screen-compact').click();tick(20);assert.equal(run('transducerPractice.objects().length'),2);assert.deepEqual(Array.from(run('transducerPractice.objects().map(o=>o.vesselType)')),['vein','artery']);assert.equal(Object.keys(run('transducerPractice.echo().hits')).length,2);
const directImage=run('transducerPractice.echo().hash'),directBase=run('transducerPractice.surfaceGeometry().matrix');run('transducerPractice.applyMotion(0,65)');tick(20);assert.notEqual(run('transducerPractice.echo().hash'),directImage);assert.ok(sameVector(run('transducerPractice.surfaceGeometry().matrix'),directBase));nodes.get('practice-contact-load').value='0';nodes.get('practice-contact-load').fire('input');tick(20);assert.equal(run('transducerPractice.echo().hash'),directImage);
nodes.get('model-heart-tab').click();tick(20);assert.equal(queue.size,0);for(const parsed of parsedInputs)assert.equal(JSON.stringify(parsed.value),parsed.snapshot);


// Registered thorax: camera navigation and probe acquisition are independent.
run('transducerPractice.prepareThorax()');tick(20);tick(20);
assert.equal(run('transducerPractice.snapshot().context'),'thorax');
assert.equal(run('transducerPractice.thorax().registration.heartbeat'),false);
assert.equal(run('transducerPractice.thorax().thoraxParts'),42);
assert.equal(nodes.has('practice-marker-label'),false,'Probe-marker badge removed entirely');
const initialPose=run('transducerPractice.pose()'),initialEcho=run('transducerPractice.echo().hash'),initialCamera=run('transducerPractice.surfaceCamera().projection');
const registeredFrame=run('JSON.stringify(transducerPractice.acquisition())');
for(const layer of ['surface','structures','probe','all']){
  nodes.get('practice-layer-view').value=layer;nodes.get('practice-layer-view').fire('change');tick(20);
  assert.equal(run('JSON.stringify(transducerPractice.acquisition())'),registeredFrame,'Layer isolation preserves the acquisition');
  assert.equal(run('transducerPractice.echo().hash'),initialEcho,'Layer isolation preserves the section');
}
nodes.get('practice-controls-toggle').click();assert.equal(nodes.get('workspace').dataset.controlsOpen,'true');
nodes.get('practice-controls-close').click();assert.equal(nodes.get('workspace').dataset.controlsOpen,'false');

nodes.get('practice-size').value='3.2';nodes.get('practice-size').fire('input');tick(20);assert.ok(sameVector(run('transducerPractice.pose().tip'),initialPose.tip));assert.equal(run('transducerPractice.echo().hash'),initialEcho,'Probe representation does not change beam/cut');assert.ok(sameVector(run('transducerPractice.surfaceCamera().projection'),initialCamera));
nodes.get('practice-annotations').checked=true;nodes.get('practice-annotations').fire('input');tick(20);assert.equal(nodes.has('practice-marker-label'),false);nodes.get('practice-annotations').checked=false;nodes.get('practice-annotations').fire('input');tick(20);assert.equal(nodes.has('practice-marker-label'),false);assert.equal(run('transducerPractice.echo().hash'),initialEcho);
// Direct canvas marking works with aspect-ratio padding and multiple structures.
assert.equal(nodes.has('practice-marker-label'),false);
nodes.get('practice-guides').checked=true;nodes.get('practice-guides').fire('input');
for(const mode of ['slide','rotate','tilt','rock','press','angle']){nodes.get('practice-'+mode).click();tick(20);const handles=run('transducerPractice.motionHandles().handles');assert.ok(handles.length>0);assert.ok(handles.every(h=>mode==='angle'||h.action===mode),'Only the active manoeuvre guide');}
nodes.get('practice-slide').click();tick(20);
function markCanvasStructure(key){const c=nodes.get('practice-echo'),b=run('transducerPractice.echo().labelBoxes.find(b=>b.key==='+JSON.stringify(key)+')');assert.ok(b,key+' label');const fit=Math.min(680/c.width,520/c.height),x=(680-c.width*fit)/2+(b.x+b.w/2)*fit,y=(520-c.height*fit)/2+(b.y+b.h/2)*fit;c.fire('pointerdown',{pointerId:902,clientX:x,clientY:y});c.fire('pointerup',{pointerId:902,clientX:x,clientY:y});tick(20);}
const markHash=run('transducerPractice.echo().hash');markCanvasStructure('left_ventricle');markCanvasStructure('mitral_valve');assert.deepEqual(Array.from(run('transducerPractice.echo().marked')).sort(),['left_ventricle','mitral_valve']);assert.equal(run('transducerPractice.echo().hash'),markHash,'Marks do not change geometry');
nodes.get('practice-only-marks').checked=true;nodes.get('practice-only-marks').fire('input');tick(20);assert.equal(run('transducerPractice.echo().labelBoxes.length'),2,'Only chosen names remain');
const inspectionPose=run('transducerPractice.pose()'),inspectionImage=run('transducerPractice.echo().hash'),inspectionCamera=run('transducerPractice.surfaceCamera()'),inspectionBase=run('transducerPractice.snapshot().preparedBase'),inspectionLayer=run('transducerPractice.surfaceGeometry().matrix');
nodes.get('practice-inspect').click();tick(20);assert.equal(run('transducerPractice.snapshot().inspect'),true);assert.equal(nodes.get('practice-mode').disabled,true);run('transducerPractice.applyMotion(70,90);transducerPractice.startDemo()');tick(20);assert.deepEqual(run('transducerPractice.pose()'),inspectionPose);assert.equal(run('transducerPractice.snapshot().demonstrating'),false);
const inspectCanvas=nodes.get('practice-probe-canvas');inspectCanvas.fire('pointerdown',{button:0,pointerId:903,clientX:220,clientY:250});inspectCanvas.fire('pointermove',{pointerId:903,clientX:610,clientY:320});inspectCanvas.fire('pointerup',{pointerId:903});tick(20);assert.ok(!sameVector(run('transducerPractice.surfaceCamera().position'),inspectionCamera.position));assert.deepEqual(run('transducerPractice.pose()'),inspectionPose);assert.equal(run('transducerPractice.echo().hash'),inspectionImage);assert.deepEqual(run('transducerPractice.snapshot().preparedBase'),inspectionBase);assert.ok(sameVector(run('transducerPractice.surfaceGeometry().matrix'),inspectionLayer));
markCanvasStructure('mitral_valve');assert.equal(run('transducerPractice.echo().marked.length'),1,'Marking remains possible in frozen inspection');
nodes.get('practice-inspect').click();tick(20);assert.equal(run('transducerPractice.snapshot().inspect'),false);for(const key of ['position','quaternion','projection'])assert.ok(sameVector(run('transducerPractice.surfaceCamera()')[key],inspectionCamera[key]),'Inspection restores '+key);assert.deepEqual(run('transducerPractice.pose()'),inspectionPose);assert.equal(run('transducerPractice.echo().hash'),inspectionImage);
nodes.get('practice-clear-marks').click();nodes.get('practice-only-marks').checked=false;nodes.get('practice-only-marks').fire('input');tick(20);

const windowGuide=run("readData('thorax-data').window_guide");assert.equal(windowGuide.length,15);assert.equal(new Set(windowGuide.map(w=>w.id)).size,15);assert.ok(windowGuide.every(w=>w.location&&w.index&&w.goal));
for(const w of windowGuide){nodes.get('practice-thorax-window').value=w.id;nodes.get('practice-thorax-window').fire('change');tick(20);assert.ok(run('transducerPractice.echo().labels.length')>=2,w.id+' labels');assert.ok(Number.isFinite(run('transducerPractice.echo().maxPlaneError')));}
nodes.get('practice-locate-plax').click();tick(20);

assert.equal(run('transducerPractice.markerSettings().side'),'right','Echo context starts with the requested right indicator');
assert.equal(run('transducerPractice.thorax().vascular.proximalMaxDisplacement'),0,'Preserve proximal vascular attachments');
for(const [key,sign]of [['inferior_vena_cava_b',-1],['descending_aorta_b',1]]){
 const d=run('transducerPractice.thorax().vascular.distal['+JSON.stringify(key)+']');assert.ok(sign*d.x/d.count>0,'Caudal vessel stays on its anatomical side: '+key);
}
const monitorPose=run('transducerPractice.pose()'),monitorHash=run('transducerPractice.echo().hash'),monitorSpacing=run('transducerPractice.echo().pixelSpacing');
nodes.get('practice-screen-marker').value='left';nodes.get('practice-screen-marker').fire('change');tick(20);assert.equal(run('transducerPractice.echo().hash'),monitorHash);assert.ok(sameVector(run('transducerPractice.pose().tip'),monitorPose.tip));
nodes.get('practice-screen-marker').value='right';nodes.get('practice-screen-marker').fire('change');tick(20);
nodes.get('practice-gain').value='75';nodes.get('practice-gain').fire('input');tick(20);assert.equal(run('transducerPractice.echo().imaging.gain'),75);assert.equal(run('transducerPractice.echo().hash'),monitorHash,'Gain preserves geometric section');
nodes.get('practice-depth').value='17';nodes.get('practice-depth').fire('input');tick(20);assert.notEqual(run('transducerPractice.echo().pixelSpacing[0]'),monitorSpacing[0]);assert.ok(sameVector(run('transducerPractice.pose().tip'),monitorPose.tip));
nodes.get('practice-gain').value='50';nodes.get('practice-gain').fire('input');nodes.get('practice-depth').value='22';nodes.get('practice-depth').fire('input');tick(20);
nodes.get('practice-locate-sub4').click();tick(20);assert.equal(run('transducerPractice.thorax().window'),'sub4');for(const key of ['left_ventricle','right_ventricle','left_cardiac_atrium','right_cardiac_atrium','mitral_valve','tricuspid_valve'])assert.ok(Array.from(run('transducerPractice.echo().hits.map(p=>p.key)')).includes(key),'Sub4 intersects '+key);
nodes.get('practice-locate-plax').click();tick(20);

const thoraxStart=run('transducerPractice.pose()'),thoraxImage=run('transducerPractice.echo().hash'),thoraxGeometry=run('transducerPractice.thorax().geometryHash');
const cardiacKeys=Array.from(run('transducerPractice.echo().hits.map(p=>p.key)'));
for(const key of ['left_ventricle','right_ventricle','mitral_valve','aortic_valve'])assert.ok(cardiacKeys.includes(key),'PLAX intersects '+key);
assert.ok(run('transducerPractice.echo().maxPlaneError')<1e-8);
assert.ok(run('transducerPractice.echo().segments')>0);
nodes.get('practice-thorax-window').value='a4c';nodes.get('practice-thorax-window').fire('change');tick(20);const thoraxApicalContact=run('transducerPractice.pose().tip');
for(const key of ['left_ventricle','right_ventricle','left_cardiac_atrium','right_cardiac_atrium','mitral_valve','tricuspid_valve'])assert.ok(Array.from(run('transducerPractice.echo().hits.map(p=>p.key)')).includes(key),'A4C: '+key);
nodes.get('practice-thorax-window').value='a5c';nodes.get('practice-thorax-window').fire('change');tick(20);assert.ok(sameVector(run('transducerPractice.pose().tip'),thoraxApicalContact));
for(const key of ['left_ventricle','right_ventricle','left_cardiac_atrium','right_cardiac_atrium','mitral_valve','aortic_valve','ascending_aorta'])assert.ok(Array.from(run('transducerPractice.echo().hits.map(p=>p.key)')).includes(key),'A5C: '+key);
nodes.get('practice-thorax-window').value='plax';nodes.get('practice-thorax-window').fire('change');tick(20);
for(const [mode,dx,dy]of [['rotate',17,0],['tilt',0,19],['rock',22,0],['angle',15,16]]){
 nodes.get('practice-reset').click();tick(20);nodes.get('practice-'+mode).click();run('transducerPractice.applyMotion('+dx+','+dy+')');tick(20);
 assert.ok(sameVector(run('transducerPractice.pose().tip'),thoraxStart.tip),mode+' keeps the acoustic-face support');
 assert.notEqual(run('transducerPractice.echo().hash'),thoraxImage,mode+' changes the shared plane section');
 assert.equal(run('transducerPractice.thorax().geometryHash'),thoraxGeometry,'Heart and thorax remain static');
}
nodes.get('practice-reset').click();tick(20);nodes.get('practice-lock-view').checked=false;nodes.get('practice-lock-view').fire('input');nodes.get('practice-camera').value='back';nodes.get('practice-camera').fire('change');tick(20);
assert.equal(run('transducerPractice.echo().hash'),thoraxImage,'Posterior camera preserves acquisition');
assert.ok(sameVector(run('transducerPractice.pose().tip'),thoraxStart.tip));
nodes.get('practice-camera').value='front';nodes.get('practice-camera').fire('change');tick(20);
nodes.get('practice-slide').click();run('transducerPractice.applyMotion(26,9)');tick(20);
assert.ok(!sameVector(run('transducerPractice.pose().tip'),thoraxStart.tip),'Slide moves the support over the curved thorax');
assert.notEqual(run('transducerPractice.echo().hash'),thoraxImage);
nodes.get('practice-expand-screen').click();tick(20);const thoraxWindow=run('transducerPractice.pose()');nodes.get('practice-tilt').click();run('transducerPractice.applyMotion(0,12)');tick(20);assert.ok(sameVector(run('transducerPractice.pose().tip'),thoraxWindow.tip));nodes.get('practice-screen-close').click();tick(20);
nodes.get('practice-isolated').click();tick(20);assert.equal(nodes.get('practice-echo').width,256,'Returning restores the object monitor dimensions');assert.equal(nodes.get('practice-echo').height,240);assert.equal(run('transducerPractice.snapshot().context'),'isolated');
nodes.get('model-heart-tab').click();tick(20);assert.equal(queue.size,0);
for(const parsed of parsedInputs)assert.equal(JSON.stringify(parsed.value),parsed.snapshot,'Thorax meshes never leak into retained JSON');

const result={practice_transducer:{unified_acquisition_contract:true,layer_visibility_preserves_acquisition:true,non_modal_control_drawer:true,marker_badge_removed:true,restored_manoeuvre_guides:true,canvas_structure_marking:true,multiple_structure_marks:true,frozen_acquisition_360_camera:true,inspection_restores_base_and_camera:true,optional_3d_annotations:true,probe_size_preserves_field:true,window_position_guide:true,shared_fading_help:true,probe_toon_and_dark_outlines:true,registered_thorax:true,thorax_live_mesh_section:true,thorax_support_preserved:true,thorax_camera_section_independent:true,direct_solo_sonda_entry:true,structure_layer_labels:true,live_screen_enlargement:true,free_mode_handles:true,selected_handle_focus:true,qualitative_compression:true,reversible_vessel_deformation:true,internal_support_response:true,photo_pan_zoom:true,fixed_contact:true,independent_pose:true,reversible_mode:true,qwert_shortcuts:true,drag_anywhere:true,hold_key_mouse:true,keyboard_scope:true,continuous_angles:true,isolated_probe:true,five_probe_profiles:true,face_centred_pivot:true,optional_grid:true,visible_contact_grid:true,movable_surface:true,isolated_surface_workshop:true,surface_layer_deep_link:true,prepared_base_preserves_layer_and_camera:true,probe_reset_preserves_base:true,explicit_base_edit:true,six_signed_world_views:true,camera_surface_independent:true,world_reference_fixed:true,frame_selection_preserves_plane:true,separate_surface_workspace:true,object_link_preserves_world_pose:true,transformed_live_section:true,shared_coloured_contour:true,contextual_help:true,probe_learning_tooltips:true,marker_highlight:true,patient_screen_orientation:true,head_up_reference:true,independent_view_lock:true,screen_convention_mirrors_image:true,live_object_section:true,object_placement:true,camera_image_independent:true,rock_preserves_plane:true,tilt_changes_plane:true,rotate_preserves_inclined_axis:true,independent_camera:true,compression_release:true,finite_demo:true,manual_interrupt:true,fine_sensitivity:true,visual_webgl_test:false},result:'OK',parts:55,windows:run('presets.length'),thorax:'registered practice context; original eight windows preserved',liver:'kept for subxiphoid section, optional in 3D without changing pivot',controls:'three exclusive modes; repeated >4 turns per axis; pan; probe anchor preserved',encoding:'Hígado; no damaged names',heartbeat:false,extension_safe_data:true,visual_webgl_test:false};
fs.writeFileSync(path.join(root,'dist/Verificacion-app08.json'),JSON.stringify(result,null,2));console.log(result);

