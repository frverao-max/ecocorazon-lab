'use strict';
const $=id=>typeof workshopRoot==='undefined'?document.getElementById(id):workshopRoot.getElementById(id);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const rad=degrees=>degrees*Math.PI/180;
async function data(name){const response=await fetch('../../data/'+name);if(!response.ok)throw new Error('No se pudo cargar '+name);return structuredClone(await response.json());}
function sceneSetup({target=[0,0,0],span=24,view=[1,-1,1]}={}){
 const stage=$('stage'),scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,600);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0xd2dfdb,1);
 renderer.domElement.className='webgl';renderer.domElement.tabIndex=0;stage.prepend(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xf7faff,0x51645b,2));const key=new THREE.DirectionalLight(0xffffff,2);key.position.set(7,-10,20);scene.add(key);
 const aim=V(...target),direction=V(...view).normalize();let azimuth=Math.atan2(direction.y,direction.x),elevation=Math.asin(direction.z),zoom=1,drag=null,dragHandler=null,lastWidth=0,lastHeight=0;
 function render(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;if(w!==lastWidth||h!==lastHeight){renderer.setSize(w,h,false);lastWidth=w;lastHeight=h;}const fittedSpan=span*Math.max(1,h/w);camera.left=-fittedSpan*w/h/zoom/2;camera.right=-camera.left;camera.top=fittedSpan/zoom/2;camera.bottom=-camera.top;camera.up.set(0,0,1);camera.position.copy(aim).add(V(Math.cos(azimuth)*Math.cos(elevation),Math.sin(azimuth)*Math.cos(elevation),Math.sin(elevation)).multiplyScalar(90));camera.lookAt(aim);camera.updateProjectionMatrix();renderer.render(scene,camera);}
 const canvas=renderer.domElement;const orbit=(dx,dy)=>{azimuth-=dx*.008;elevation=Math.max(-1.52,Math.min(1.52,elevation+dy*.008));render();};
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];});canvas.addEventListener('pointermove',e=>{if(!drag)return;(dragHandler||orbit)(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY];});for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,()=>drag=null);
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.3,Math.min(6,zoom*Math.exp(-e.deltaY*.001)));render();},{passive:false});
 canvas.addEventListener('keydown',e=>{const d={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,-14],ArrowDown:[0,14]}[e.key];if(d){e.preventDefault();orbit(...d);}});
 new ResizeObserver(render).observe(stage);
 return{scene,camera,renderer,render,orbit,dragMode(handler){dragHandler=handler;stage.querySelector('.stage-tip').textContent=handler?'Arrastra para manipular el componente · rueda para acercar':'Arrastra para orbitar · rueda para acercar';},frameBox(box){box.getCenter(aim);const size=box.getSize(V());span=Math.max(size.x,size.y,size.z)*1.25;zoom=1;render();},view:(v)=>{const d=V(...v).normalize();azimuth=Math.atan2(d.y,d.x);elevation=Math.asin(d.z);render();},screen:(p)=>{const q=p.clone().project(camera);return[(q.x+1)*stage.clientWidth/2,(1-q.y)*stage.clientHeight/2,q.z]}};
}
function range(id,label,min,max,step,value,unit='',onChange=()=>{}){
 const labelEl=document.createElement('label');labelEl.className='control';labelEl.setAttribute('for',id);
 const title=document.createElement('span'),caption=document.createElement('span'),out=document.createElement('output'),input=document.createElement('input');caption.textContent=label;out.setAttribute('for',id);title.append(caption,out);Object.assign(input,{id,type:'range',min,max,step,value});
 const update=()=>{out.value=Number(input.value).toFixed(step<.1?2:step<1?1:0)+unit;onChange(Number(input.value));};input.addEventListener('input',update);labelEl.append(title,input);$('controls').append(labelEl);out.value=Number(value).toFixed(step<.1?2:step<1?1:0)+unit;return{input,set(v){input.value=v;update();},get value(){return +input.value}};
}
function select(id,label,options,onChange){const el=document.createElement('label');el.className='control';el.textContent=label;const input=document.createElement('select');input.id=id;for(const [value,name]of options){const o=document.createElement('option');o.value=value;o.textContent=name;input.append(o);}input.onchange=()=>onChange(input.value);el.append(input);$('controls').append(el);return input;}
function button(name,onClick){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=onClick;$('controls').append(b);return b;}
function check(lines){const el=$('checks');el.dataset.ok=String(lines.every(([_,ok])=>ok));el.textContent=lines.map(([name,ok])=>(ok?'✓ ':'✗ ')+name).join('\n');return lines.every(([_,ok])=>ok);}
function status(text){$('status').textContent=text;}
function makeMesh(vertices,indices,color,opacity=1){const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geom.setIndex(indices);geom.computeVertexNormals();return new THREE.Mesh(geom,new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1,roughness:.83}));}
function finish(){if(typeof workshopRoot==='undefined')document.body.dataset.ready='true';else workshopRoot.host.dataset.ready='true';}
window.lab={};


function tubeWallGeometry(radius,length,wall=.13,segments=48,rings=28){
 const v=[],indices=[],inner=Math.max(.01,radius-wall);
 for(const r of [radius,inner])for(let j=0;j<=rings;j++)for(let i=0;i<segments;i++){
   const a=i/segments*Math.PI*2;v.push(r*Math.cos(a),(j/rings-.5)*length,r*Math.sin(a));
 }
 const layer=(rings+1)*segments;
 for(const offset of [0,layer])for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){
   const a=offset+j*segments+i,b=offset+j*segments+(i+1)%segments,c=a+segments,d=b+segments;
   if(offset)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
 }
 for(const end of [0,rings])for(let i=0;i<segments;i++){
   const a=end*segments+i,b=end*segments+(i+1)%segments,c=a+layer,d=b+layer;
   if(end)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}
