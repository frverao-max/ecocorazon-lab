// Independent mathematical checks for the isolated workbenches.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const THREE = require('../vendor/three-inline.js');
const root = path.resolve(__dirname, '..');
const sandbox = vm.createContext({THREE, console, structuredClone});
function read(file) { return JSON.parse(fs.readFileSync(path.join(root,file),'utf8')); }
function load(file) { return new vm.Script(fs.readFileSync(path.join(root,file),'utf8')).runInContext(sandbox); }
for(const file of ['src/compresion-practica.js','src/modelos-transductor.js',
  'src/objetos-practica.js','src/cinematica-transductor.js','src/registro-anatomico.js',
  'src/acustica-docente.js','src/superficie-toracica.js','laboratorios/11-secciones-hra/seccion.js','laboratorios/08-ciclo-cardiaco/modelo.js']) load(file);
const model = vm.runInContext('({practiceCompression,probeModels,practiceObjects,probeKinematics,thoraxRegistration,acousticTeaching,cardiacCycleWorkshop,thoraxSurfaceModel,sectionWorkbench})', sandbox);
const config = read('data/practica-transductor.json');
const compression = model.practiceCompression.create(config.targets.compression);
const contact = {enabled:true,load:1,x:0,y:0};
assert.ok(compression.indentation(contact,0,0)>compression.indentation(contact,8,0));
assert.equal(compression.indentation({...contact,load:0},0,0),0);
const point=new THREE.Vector3(1,2,3),matrix=new THREE.Matrix4().compose(
  new THREE.Vector3(2,-1,4),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),.7),new THREE.Vector3(1.3,1.3,1.3));
assert.ok(point.distanceTo(point.clone().applyMatrix4(matrix).applyMatrix4(matrix.clone().invert()))<1e-9);
const thorax = read('data/torax-practica.json'),landmarks=read('data/hitos-anatomicos.json');
const registration=model.thoraxRegistration.create(thorax);
assert.ok(registration.matrix.determinant()>0);
const apex=new THREE.Vector3(...landmarks.apex_reference_cm).applyMatrix4(registration.matrix);
const mitral=new THREE.Vector3(...landmarks.rings.mitral_valve.center_cm).applyMatrix4(registration.matrix);
assert.ok(apex.x>mitral.x&&apex.y<mitral.y&&apex.z>mitral.z);
assert.ok(apex.y<thorax.registration.rib5_front_y_cm&&apex.y>thorax.registration.rib6_front_y_cm);
const raw=read('data/anatomia.json')[0],registered=registration.registerHeart(raw);
assert.equal(registered.v.length,raw.v.length);assert.ok(registered.v.every(Number.isFinite));
let q=new THREE.Quaternion();
q=model.probeKinematics.rotate(q,new THREE.Vector3(1,0,0),32);
let prior=model.probeKinematics.basis(q);
q=model.probeKinematics.rotate(q,new THREE.Vector3(0,0,1),74);
let after=model.probeKinematics.basis(q);
assert.ok(after.forward.distanceTo(prior.forward)<1e-9);
assert.ok(Math.abs(q.length()-1)<1e-9);
prior=after;q=model.probeKinematics.rotate(q,new THREE.Vector3(0,1,0),24);
after=model.probeKinematics.basis(q);assert.ok(prior.normal.distanceTo(after.normal)<1e-9);
assert.ok(Math.abs(after.normal.dot(after.horizontal))<1e-9);
for(const spec of config.probes){
  const triangles=model.probeModels.fieldTrianglesCm(spec,12);
  assert.ok(triangles.length>0&&triangles.flat(2).every(Number.isFinite));
  const field=model.practiceObjects.field(spec,12);
  assert.equal(field.mask.length,256*240);
  assert.ok(Math.abs(2*field.span/256-field.displayDepth/240)<1e-9);
}
const item={kind:'vessel',vesselType:'vein',internalSupport:.25};
const objectMatrix=new THREE.Matrix4().makeTranslation(-1.4,0,-2.3);
const response=compression.tube(item,objectMatrix,new THREE.Matrix4(),contact);
const artery=compression.tube({...item,vesselType:'artery',internalSupport:.7},objectMatrix,new THREE.Matrix4(),contact);
assert.ok(response.summary().height<artery.summary().height);
const sample=[.5,0,.4],deformed=response.forward(...sample),restored=response.inverse(...deformed);
assert.ok(Math.hypot(...restored.map((v,i)=>v-sample[i]))<1e-9);
const restoredModel=compression.tube(item,objectMatrix,new THREE.Matrix4(),{...contact,load:0});
assert.ok(Math.abs(restoredModel.summary().height-1)<1e-9);
const acoustic=model.acousticTeaching,edges=[[[-1,2],[1,2]]];
for(const kind of ['linear','sector']){
  const profile=acoustic.shadowProfile(edges,kind,4);
  assert.equal(acoustic.rayAt(profile,kind,4,0,5).first,2);
  assert.ok(acoustic.intensity(100,acoustic.rayAt(profile,kind,4,0,5),.5)<20);
  assert.equal(acoustic.intensity(100,acoustic.rayAt(profile,kind,4,0,1),.5),100);
  const clear=acoustic.shadowProfile([],kind,4);
  assert.equal(acoustic.intensity(100,acoustic.rayAt(clear,kind,4,0,5),.5),100);
}
const cycle=model.cardiacCycleWorkshop;
for(let i=0;i<1000;i++){const state=cycle.at(i/1000);assert.ok(!state.av||!state.sl);assert.ok(state.volume>=.45-1e-12&&state.volume<=.95+1e-12);}
assert.equal(cycle.at(.01).volume,cycle.at(.06).volume);
assert.equal(cycle.at(.39).volume,cycle.at(.45).volume);
assert.ok(Math.abs(cycle.at(.99999).volume-cycle.at(0).volume)<1e-6);
const atlasDir=path.join(root,'laboratorios','09-atlas-hra');
const atlas=fs.readFileSync(path.join(atlasDir,'3d-vh-m-heart.glb'));
const atlasComparison=JSON.parse(fs.readFileSync(path.join(atlasDir,'registro-comparativo.json'),'utf8'));
assert.equal(atlas.subarray(0,4).toString(),'glTF');
assert.equal(crypto.createHash('sha256').update(atlas).digest('hex'),atlasComparison.source_sha256);
assert.equal(atlasComparison.mesh_count,14);
assert.equal(atlasComparison.comparisons.length,9);
assert.ok(atlasComparison.matrix.flat().every(Number.isFinite));
assert.ok(new THREE.Matrix4().set(...atlasComparison.matrix.flat()).determinant()>0);
assert.ok(Math.abs(Math.sqrt(atlasComparison.comparisons.reduce((sum,row)=>sum+row.centre_residual_cm**2,0)/9)-atlasComparison.rms_cm)<1e-9);
const vessels = fs.readFileSync(path.join(root,'laboratorios/10-vasculatura-hra/3d-vh-m-blood-vasculature.glb'));
const connections = read('laboratorios/10-vasculatura-hra/conexiones.json');
assert.equal(crypto.createHash('sha256').update(vessels).digest('hex'),connections.vasculature_sha256);
assert.equal(connections.heart_sha256,atlasComparison.source_sha256);
assert.equal(connections.pairs.length,8);
assert.ok(connections.native_frame&&connections.pairs.every(pair=>pair.bounds_overlap&&pair.vertex_gap_cm<.009));
for(const y of [-15,-8,0,8]) for(const x of [0,1,4,6]) {
  const left=model.thoraxSurfaceModel.frontHeight(thorax.skin,-x,y);
  assert.ok(Number.isFinite(left));
  assert.equal(left,model.thoraxSurfaceModel.frontHeight(thorax.skin,x,y));
}
const section=model.sectionWorkbench.intersect([-1,0,-1,1,0,1,1,2,-1],[0,1,2],new THREE.Vector3(),new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1));
assert.equal(section.length,1);
assert.ok(section.flat(2).every(Number.isFinite));
for(const file of ['laboratorios/12-fisica-acustica/fisica.js','laboratorios/13-motor-bmode/motor.js','laboratorios/14-cinematica-cardiopulmonar/motor.js','laboratorios/11-secciones-hra/integracion-motores.js'])load(file);
const engines=vm.runInContext('({acousticPhysics,bmodeEngine,cardiopulmonaryMotion,atlasAcousticRegions})',sandbox);
const physics=engines.acousticPhysics;
for(const m of Object.values(physics.materials)){
  const r=physics.reflection(1.7,m.z);assert.ok(Math.abs(r*r+physics.transmission(1.7,m.z)-1)<1e-12);
}
assert.equal(physics.reflection(1.7,1.7),0);
assert.ok(physics.attenuation(.5,8,2)<physics.attenuation(.5,3,2));
assert.ok(physics.compress(.1,55,2)>physics.compress(.1,55,1));
const trace=(id)=>{const seq=Array(200).fill('muscle');seq.fill(id,40,90);const out=new Float32Array(seq.length);physics.trace(seq,.05,3,out);return out[150];};
assert.ok(trace('fluid')>trace('muscle'));assert.ok(trace('bone')<trace('muscle')*.001);assert.ok(trace('air')<trace('muscle')*.001);
const box=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]];
const regions=[{material:'fluid',loops:[box(-1,3,1,5)]}];
const bmode=engines.bmodeEngine,opts={width:96,height:96,depth:10,kind:'linear',aperture:8,rays:48,samples:80};
const image=bmode.render(regions,opts),again=bmode.render(regions,opts),empty=bmode.render([],opts);
assert.equal(image.hash,again.hash);assert.notEqual(image.hash,empty.hash);assert.equal(image.raster.materialAt(0,4),bmode.ids.fluid);
assert.notEqual(bmode.render([{material:'fibrous',loops:[],edges:[[[-1,4],[1,4]]]}],{...opts,background:'unassigned'}).hash,bmode.render([],{...opts,background:'unassigned'}).hash);
assert.ok(Math.abs(2*image.displaySpan/image.width-image.displayDepth/image.height)<1e-12);
const ring=bmode.rasterize([{material:'myocardium',loops:[box(-2,2,2,6),box(-1,3,1,5)]}],80,80,4,8);
assert.equal(ring.materialAt(0,4),bmode.ids.muscle);assert.equal(ring.materialAt(1.5,4),bmode.ids.myocardium);
const motion=engines.cardiopulmonaryMotion,axis=motion.createFrame([0,0,0],[0,10,0]);
for(const rate of [40,72,140])for(let i=0;i<=1000;i++){const state=motion.cycle(i/1000,rate);assert.equal(state.av*state.sl,0);assert.ok(state.volume>=.42-1e-12&&state.volume<=1+1e-12);}
const systole=motion.cycle(.36,72),rest=motion.cycle(0,72);
assert.ok(motion.deform(0,10,0,axis,systole,0)[1]<10);assert.deepEqual(Array.from(motion.deform(2,3,4,axis,rest,0)),Array.from(motion.deform(2,3,4,axis,motion.cycle(1,72),0)));
assert.deepEqual(Array.from(motion.valvePoint([0,1,0],[0,0,0],[0,1,0],2,1,[[0,1,0]])),[0,1,0]);
assert.ok(engines.atlasAcousticRegions.classify('heart_left_ventricle','heart',[box(-2,2,2,6),box(-1,3,1,5)]).some(r=>r.material==='blood'));
const restBuffer=new Float32Array([2,3,4,1,8,2,-3,13,0]),expectedBuffer=new Float32Array(restBuffer.length),actualBuffer=new Float32Array(restBuffer.length),record={rest:restBuffer};
motion.deformBuffer(restBuffer,expectedBuffer,axis,systole,.8,{strength:1});motion.updateRecord(record,actualBuffer,axis,systole,.8,{strength:1});assert.ok(actualBuffer.every((v,i)=>Math.abs(v-expectedBuffer[i])<1e-6));
const registrationDir=path.join(root,'laboratorios','15-registro-motores'),regAtlas=read('laboratorios/15-registro-motores/atlas-manifest.json'),regThorax=read('laboratorios/15-registro-motores/thorax-manifest.json');
const registeredAtlas=fs.readFileSync(path.join(registrationDir,'hra-cardiac-atlas.glb')),registeredThorax=fs.readFileSync(path.join(registrationDir,'thorax-angiotac.bin.gz'));
assert.equal(crypto.createHash('sha256').update(registeredAtlas).digest('hex'),regAtlas.files.glb.sha256);assert.equal(crypto.createHash('sha256').update(registeredThorax).digest('hex'),regThorax.file.sha256);
const registeredPacked=fs.readFileSync(path.join(registrationDir,'hra-cardiac-atlas.bin.gz'));assert.equal(crypto.createHash('sha256').update(registeredPacked).digest('hex'),regAtlas.files.bin_gz.sha256);
sandbox.TextDecoder=TextDecoder;load('laboratorios/comun/atlas-glb.js');load('laboratorios/15-registro-motores/torax-bin.js');
const readers=vm.runInContext('({atlasGlb,thoraxBinary})',sandbox),zlib=require('node:zlib'),glb=readers.atlasGlb.read(registeredAtlas.buffer.slice(registeredAtlas.byteOffset,registeredAtlas.byteOffset+registeredAtlas.byteLength),1);
const decoded=readers.thoraxBinary.read(zlib.gunzipSync(registeredPacked));assert.equal(decoded.length,18);
for(const item of decoded){const original=glb.mesh(item.name);assert.equal(item.vertices.length,original.vertices.length);assert.equal(item.indices.length,original.indices.length);assert.ok(item.vertices.every((v,i)=>v===original.vertices[i]));assert.ok(item.indices.every((v,i)=>v===original.indices[i]));}
assert.equal(readers.thoraxBinary.read(zlib.gunzipSync(registeredThorax)).length,4);
const sectorTriangles=model.probeModels.fieldTrianglesCm(config.probes[0],12),clipSector=model.sectionWorkbench.sectorClipper(sectorTriangles);
for(const edge of [[[-2,5],[3,7]],[[-10,6],[10,6]],[[0,2],[0,16]],[[-20,0],[-15,0]]]){const fast=clipSector(...edge),plain=model.sectionWorkbench.clip(...edge,sectorTriangles);assert.equal(fast.length,plain.length);if(fast.length)assert.ok(fast.flat(2).every((v,i)=>Math.abs(v-plain.flat(2)[i])<1e-5));}
const windows=read('laboratorios/15-registro-motores/ventanas-referencia.json').windows;assert.equal(windows.length,8);assert.ok(windows.every(w=>w.basePose.origin.every(Number.isFinite)));
const references=read('laboratorios/15-registro-motores/uniones.json');assert.equal(references.pairs.length,5);assert.ok(references.pairs.every(p=>p.vertex_gap_cm<=.011&&Number.isInteger(p.heart_vertex)&&Number.isInteger(p.vessel_vertex)));
load('laboratorios/16-valvulas/mecanica.js');load('laboratorios/17-respiracion/mecanica.js');
const refined=vm.runInContext('({valveMechanics,respiratoryMechanics})',sandbox),valves=refined.valveMechanics,resp=refined.respiratoryMechanics;
for(let i=0;i<=1000;i++){const c=motion.cycle(i/1000,72),a=valves.state(i/1000,{ejectionStart:.07,systolicEnd:c.systolicEnd,relaxEnd:c.relaxEnd});assert.ok(Object.values(a).every(v=>v>=0&&v<=1));assert.equal(Math.max(a.mitral_valve,a.tricuspid_valve)*Math.max(a.aortic_valve,a.pulmonary_valve),0);}
const leaflet=new Float32Array([1,0,0,.4,0,0,0,0,0]),valveField=valves.prepare(leaflet,[0,0,0],[0,1,0],1,[[1,0,0]],'mitral_valve'),closed=new Float32Array(leaflet.length),opened=new Float32Array(leaflet.length);valves.apply(leaflet,closed,valveField,0);valves.apply(leaflet,opened,valveField,1);assert.equal(valves.metrics(leaflet,opened,valveField).rimError,0);assert.ok(valves.metrics(leaflet,opened,valveField).freeShift>valves.metrics(leaflet,closed,valveField).freeShift);
assert.equal(resp.at(0),resp.at(1));assert.equal(resp.at(.4),1);assert.deepEqual(Array.from(resp.point(0,5,-10,1)),[0,5,-10]);assert.ok(resp.point(0,-7,0,1,'diaphragm')[1]<-7);
const chest=new Float32Array([0,4,8,12,-5,0,0,5,-10]),displacement=resp.prepare(chest,'thorax'),expanded=new Float32Array(chest.length);resp.apply(chest,expanded,displacement,1);assert.ok(expanded[2]>8&&expanded[3]>12);resp.apply(chest,expanded,displacement,0);assert.deepEqual(Array.from(expanded),Array.from(chest));
assert.ok(physics.axialWidth(6)<physics.axialWidth(3));assert.ok(physics.speckle(12.5,23.1)>=0);assert.equal(physics.speckle(12.5,23.1),physics.speckle(12.5,23.1));assert.equal(physics.tgc(0,10,[2,1,3]),2);assert.equal(physics.tgc(5,10,[2,1,3]),1);assert.equal(physics.tgc(10,10,[2,1,3]),3);
assert.ok(physics.specularAmplitude(1.7,7.8,1,.25)>physics.specularAmplitude(1.7,7.8,.5,.25)*5);
load('laboratorios/18-rendimiento/normales.js');const normalEngine=vm.runInContext('animatedNormals',sandbox),tri=new Float32Array([0,0,0,1,0,0,0,1,0]),normals=normalEngine.prepare(tri,[0,1,2],tri,tri),normalOutput=new Float32Array(9);normalEngine.blend(normals,normalOutput,.5);assert.deepEqual(Array.from(normalOutput),[0,0,1,0,0,1,0,0,1]);
// 19. La referencia original y el volumen inferido se comprueban por separado.
load('laboratorios/19-drenaje-hepatico/arboles.js');
load('laboratorios/19-drenaje-hepatico/triada.js');
load('laboratorios/19-drenaje-hepatico/anatomia.js');
load('laboratorios/19-drenaje-hepatico/couinaud.js');
load('laboratorios/19-drenaje-hepatico/seleccion.js');
load('laboratorios/19-drenaje-hepatico/directo.js');
load('laboratorios/19-drenaje-hepatico/circulacion.js');
load('laboratorios/19-drenaje-hepatico/dinamica.js');
load('laboratorios/19-drenaje-hepatico/contacto.js');
load('laboratorios/19-drenaje-hepatico/cortes.js');
{
  const live=vm.runInContext('hepaticLive',sandbox);
  let slot;
  const storage={setItem(key,data){slot=data;},getItem(){return slot;},removeItem(){slot=null;}};
  const view={active:0,selection:8,onlyVessels:false,playing:false,bmode:true,details:false,
    mode:'out',plane:'branch',branch:'v8i',scroll:22,cursor:[.25,.72],
    checks:Object.fromEntries(live.toggles.map(id=>[id,true])),
    values:{slide:0,tilt:11,progress:90,opacity:47},
    camera:{target:[-3,2,-4],span:27.5,view:[0,-.8,.6],zoom:1.31}};
  live.save(storage,view,1000);
  const copy=live.take(storage,2000);
  assert.deepEqual(copy,view);
  assert.notEqual(copy.camera,view.camera);
  assert.equal(live.take(storage,2001),undefined);
  live.save(storage,view,1000);
  assert.equal(live.take(storage,46001),undefined);
  for(const patch of [{selection:9},{camera:{...view.camera,zoom:0}},{camera:{...view.camera,view:[0,0,0]}},{checks:null},{cursor:[.4,1.1]}]){
    live.save(storage,{...view,...patch},1000);
    assert.equal(live.take(storage,1500),undefined);
  }
  slot='{';
  assert.equal(live.take(storage,1000),undefined);
  assert.equal(slot,null);
}
{
  const {H,C}=vm.runInContext('({H:hepaticAnatomy,C:hepaticSections})',sandbox);
  const hepaticThorax=readers.thoraxBinary.read(zlib.gunzipSync(registeredThorax));
  const hepatic=H.load(decoded,hepaticThorax);
  assert.equal(H.topology(hepatic.ivc).components,4);
  assert.ok(Math.abs(hepatic.gap-.07071)<.0001);
  assert.equal(hepatic.checks.components,1);
  assert.equal(hepatic.checks.errors,0);
  assert.equal(hepatic.checks.euler,2);
  assert.ok(hepatic.surface.vertices.every(Number.isFinite));
  assert.equal(hepatic.surface.labels.length,hepatic.surface.vertices.length/3);
  assert.ok(hepatic.surface.labels.every(id=>id<=3));
  function checkRims({indices,vertices}){
    const n=vertices.length/3,edges=new Map(),neighbors=new Map();
    for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){
      const a=indices[i+j],b=indices[i+(j+1)%3],k=Math.min(a,b)*n+Math.max(a,b);
      edges.set(k,(edges.get(k)||0)+1);
    }
    for(const [k,count] of edges)if(count===1){
      const a=Math.floor(k/n),b=k%n;
      for(const [from,to] of [[a,b],[b,a]]){
        if(!neighbors.has(from))neighbors.set(from,[]);
        neighbors.get(from).push(to);
      }
    }
    for(const branch of H.branches){
      const ring=new Set([branch.rim]),center=new THREE.Vector3();
      for(const i of ring){
        const adjacent=neighbors.get(i);
        assert.equal(adjacent.length,2);
        for(const j of adjacent)ring.add(j);
        center.add(new THREE.Vector3().fromArray(vertices,i*3));
      }
      assert.equal(ring.size,18);
      center.divideScalar(ring.size);
      assert.ok(center.distanceTo(H.xyz(branch.path.at(-1)))<.001,branch.name);
    }
  }
  function makeRayMesh(m){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.BufferAttribute(m.vertices,3));
    geometry.setIndex(new THREE.BufferAttribute(m.indices,1));
    return new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  }
  function intersections(m,from,vector,far=Infinity){
   return new THREE.Raycaster(H.xyz(from),vector.normalize(),0,far).intersectObject(m,false).map(h=>h.distance);
  }

  checkRims(hepatic.ivc);
  const [parenchyma,atrium,lumen]=[hepatic.liver,hepatic.ra,hepatic.surface].map(makeRayMesh);
  for(const b of H.branches){
    const path=H.route(b);
    assert.equal(intersections(parenchyma,path[0],H.xyz([0,0,1])).length%2,1);
    assert.equal(intersections(lumen,path[0],H.xyz([0,0,1])).length%2,1);
    assert.equal(path[b.path.length],H.cava.path[b.junction]);
    for(let i=1;i<path.length;i++){
      const start=path[i-1],delta=H.xyz(path[i]).sub(H.xyz(start));
      for(const mesh of [lumen,atrium]){
        assert.equal(intersections(mesh,start,delta.clone(),delta.length()).length,0,b.name+' tramo '+i);
      }
    }
  }
  for(const sign of [-1,1]){
    assert.equal(intersections(atrium,H.cava.path.at(-1),H.xyz([0,0,sign])).length,2);
  }
  const transverse=C.plane('transverse',0,0),oblique=C.plane('junction',0,0),longitudinal=C.plane('sagittal',0,0);
  assert.equal(transverse.u.x,1);
  assert.equal(transverse.d.z,-1);
  assert.equal(longitudinal.u.y,-1);
  const cross=C.cut(hepatic,transverse);
  assert.equal(cross.vessel.loops.length,7);
  assert.equal(cross.portal.loops.length,4);
  const labels=new Set(cross.vessel.loops.map(loop=>H.ownerAt(transverse.point(...loop[0]))));
  assert.deepEqual(Array.from(labels).sort(),[0,1,2,3]);
  const confluence=C.cut(hepatic,oblique).vessel.loops;
  assert.equal(confluence.length,4);
  // Las tributarias introducen tres contornos periféricos. Los tres anillos deben seguir
  // incluidos en un único contorno común de la cava.
  const contains=(loop,x,y)=>{
    let inLoop=false;
    for(let i=1;i<loop.length;i++){
      const [u,v]=loop[i-1],[a,b]=loop[i];
      if((v>y)!==(b>y) && x<u+(a-u)*(y-v)/(b-v))inLoop=!inLoop;
    }
    return inLoop;
  };
  assert.equal(confluence.filter(loop=>H.branches.every(b=>{
    const p=H.xyz(b.path.at(-1)).sub(oblique.origin);
    return contains(loop,p.dot(oblique.u),p.dot(oblique.d));
  })).length,1);
  const {couinaud:S,hepaticTrees:trees}=vm.runInContext('({couinaud,hepaticTrees})',sandbox);
  assert.equal(S.territories.length,9);
  assert.equal(new Set(S.territories.map(t=>t.name.replace(/[ab]$/,''))).size,8);
  const patches=S.build(hepatic.liver);
  function area(vertices,indices){
    let sum=0;
    const v=i=>new THREE.Vector3().fromArray(vertices,3*(indices?indices[i]:i));
    for(let i=0;i<(indices?indices.length:vertices.length/3);i+=3){
      const a=v(i);
      sum+=v(i+1).sub(a).cross(v(i+2).sub(a)).length()/2;
    }
    return sum;
  }
  const total=area(hepatic.liver.vertices,hepatic.liver.indices);
  assert.ok(Math.abs(patches.reduce((a,r)=>a+area(r.outer),0)-total)<total*1e-6);
  assert.equal(hepatic.portalChecks.components,1);
  assert.equal(hepatic.portalChecks.errors,0);
  assert.equal(hepatic.portalChecks.euler,2);
  assert.ok(hepatic.portal.vertices.every(Number.isFinite));
  const inflow=makeRayMesh(hepatic.portal);
  const triad=vm.runInContext('hepaticTriad',sandbox);
  const artery=makeRayMesh(hepatic.artery),bile=makeRayMesh(hepatic.bile);
  assert.equal(triad.arteries.length,22);
  assert.equal(triad.biliary.length,17);
  for(const [tree,surface,checks] of [[triad.arteries,hepatic.artery,hepatic.arteryChecks],
    [triad.biliary,hepatic.bile,hepatic.bileChecks]]){
    assert.ok(surface.vertices.every(Number.isFinite));
    assert.equal(new Set(surface.labels).size,tree.length);
    assert.equal(checks.components,1);
    assert.equal(checks.errors,0);
    assert.equal(checks.euler,2);
    assert.equal(tree.filter(b=>b.segment!=null).length,9);
    for(const b of tree){
      if(b.parent)assert.equal(H.xyz(b.path[0]).distanceTo(H.xyz(triad.byId(b.parent).path[b.node])),0,b.id);
      const route=triad.route(b);
      const isBile=tree===triad.biliary;
      assert.equal(H.xyz(route.at(isBile?-1:0)).distanceTo(H.xyz(tree[0].path[0])),0);
      for(let i=1;i<b.path.length;i++){
        const a=b.path[i-1],delta=H.xyz(b.path[i]).sub(H.xyz(a));
        assert.ok(delta.length()>0);
        for(const mesh of [artery,bile,lumen,inflow]){
          assert.equal(intersections(mesh,a,delta.clone(),delta.length()).length,0,b.id+' tramo '+i);
        }
      }
    }
  }
  assert.equal(triad.byId('gallbladder').parent,'cystic');
  assert.equal(triad.byId('cystic').node,triad.byId('chd').node);
  assert.equal(triad.byId('cystic_artery').parent,'ha_r');
  const hilum=C.plane('hilum',0,0),vesicle=C.plane('vesicle',0,0);
  const hilumScan=C.ultrasound(C.cut(hepatic,hilum),hilum);
  const vesicleScan=C.ultrasound(C.cut(hepatic,vesicle),vesicle);
  const materials=engines.bmodeEngine.ids;
  const picker=vm.runInContext('hepaticSelection',sandbox);
  const flow=vm.runInContext('hepaticCircuit',sandbox);
  {
    const D=vm.runInContext('hepaticMotion',sandbox),field=D.create(decoded);
    assert.equal(D.summary([]),null);
    const intervals=[60,40,30,70];
    const timing=D.summary(intervals);
    assert.equal(timing.median,50);assert.equal(timing.p95,70);assert.equal(timing.fps,20);
    assert.equal(D.summary([...Array(19).fill(20),150]).p95,20);
    assert.deepEqual(intervals,[60,40,30,70]);
    let contourGeometry=new THREE.BufferGeometry();
    function checkSpatialLines(s,p){
      const pose=C.guidePose(p),axis=(x,y,z)=>new THREE.Vector3(x,y,z).applyQuaternion(pose.orientation);
      assert.ok(pose.face.distanceTo(p.origin)<1e-8);
      assert.ok(axis(1,0,0).distanceTo(p.u)<1e-8&&axis(0,1,0).distanceTo(p.n)<1e-8);
      assert.ok(axis(0,0,-1).distanceTo(p.d)<1e-8);
      assert.ok(pose.center.distanceTo(p.point(0,p.depth/2))<1e-8);
      for(const [a,b,sign] of [[pose.nearLeft,pose.farLeft,-1],[pose.nearRight,pose.farRight,1]]){
        assert.ok(a.distanceTo(p.point(sign*p.width/2,0))<1e-8);
        assert.ok(b.distanceTo(p.point(sign*p.width/2,p.depth))<1e-8);
      }
      const half=p.width/2,corners=[[-half,0],[half,0],[half,p.depth],[-half,p.depth]];
      const rect=[[corners[0],corners[1],corners[2]],[corners[0],corners[2],corners[3]]];
      const expected=[];
      corners.forEach((a,i)=>expected.push(a,corners[(i+1)%4]));
      for(const part of [s.liver,s.ra,s.vessel,s.portal,s.artery,s.bile])
        for(const [a,b] of part.edges)
          for(const pair of model.sectionWorkbench.clip(a,b,rect))expected.push(...pair);
      const before=contourGeometry,prev=before.getAttribute('position');
      contourGeometry=C.spatialLines(p,s,before);
      const attr=contourGeometry.getAttribute('position');
      if(prev&&prev.count>=expected.length){
        assert.equal(contourGeometry,before);
        assert.equal(attr,prev);
      }else if(before!==contourGeometry)before.dispose();
      assert.equal(attr.usage,THREE.DynamicDrawUsage);
      assert.equal(contourGeometry.drawRange.start,0);
      assert.equal(contourGeometry.drawRange.count,expected.length);
      assert.equal(attr.updateRanges.length,1);
      assert.equal(attr.updateRanges[0].start,0);
      assert.equal(attr.updateRanges[0].count,3*expected.length);
      const q=new THREE.Vector3();
      let maxError=0;
      for(let i=0;i<expected.length;i++){
        q.fromBufferAttribute(attr,i);
        maxError=Math.max(maxError,p.point(...expected[i]).distanceTo(q));
        assert.ok(contourGeometry.boundingSphere.containsPoint(q));
      }
      assert.ok(maxError<.00001,'Plano 3D desalineado con los seis contornos');
    }
    function compareSection(section,plane){
      checkSpatialLines(section,plane);
      for(const key of ['liver','ra','vessel','portal','artery','bile']){
        const part=section[key],reference=model.sectionWorkbench.loops(part.edges);
        assert.equal(part.loops.length,reference.length,key);
        for(let n=0;n<reference.length;n++){
          assert.equal(part.loops[n].length,reference[n].length);
          assert.ok(part.loops[n].every((pt,i)=>pt===reference[n][i]),key+' · orden del contorno');
        }
      }
      const w=132,h=90,step=plane.width/w;
      const map=C.territoryMap(section,plane,w,h);
      const grid=engines.bmodeEngine.rasterize([{material:'muscle',loops:section.liver.loops}],w,h,plane.width/2,plane.depth,'unassigned').grid;
      const start=plane.point(-plane.width/2+step/2,step/2).sub(field.shift);
      for(let row=0;row<h;row++){
        const q=start.clone().addScaledVector(plane.d,row*step);
        for(let col=0;col<w;col++,q.addScaledVector(plane.u,step)){
          const i=row*w+col;
          assert.equal(map[i],grid[i]===materials.muscle?S.at(q.x,q.y,q.z):-1);
        }
      }
    }
    const vascular=field.prepare(hepatic.surface.vertices,true),wall=field.prepare(hepatic.ra.vertices);
    const output=new Float32Array(vascular.base.length),auricle=new Float32Array(wall.base.length);
    const dynamic={...hepatic,surface:{...hepatic.surface,vertices:output},ra:{...hepatic.ra,vertices:auricle}};
    const index=hepatic.surface.indices;
    const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),restNormal=new THREE.Vector3();
    function normal(v,i){
      a.fromArray(v,3*index[i]);b.fromArray(v,3*index[i+1]);c.fromArray(v,3*index[i+2]);
      return b.sub(a).cross(c.sub(a));
    }
    const raPoint=new THREE.Vector3().fromArray(hepatic.ra.vertices,3*11102);
    const ivcPoint=new THREE.Vector3().fromArray(hepatic.ivc.vertices,3*2240);
    const opening=config.probes.find(spec=>spec.id==='sector-adult').sector;
    assert.equal(opening,80);
    const fixed=(key,slide,tilt)=>C.plane(key,slide,tilt,4,H.profiles[2],field,opening);
    const views=['sagittal','junction','transverse','short','portal','hilum','segment','branch','vesicle'];
    const references=views.map(key=>C.plane(key,0,0,4,H.profiles[2]));
    const Skin=vm.runInContext('hepaticSkin',sandbox);
    const support=Skin.create(hepatic,decoded,hepaticThorax,config);
    const contactPlane=(key,slide,angle,load)=>support.attach(fixed(key,slide,angle),slide,load);
    const contactMesh=Skin.build();
    for(const key of views){
      const base=contactPlane(key,0,0,0);
      assert.ok(base.contact.ref.nearest+base.contact.extension>=2-1e-8);
      for(const slide of [-5,0,5])for(const angle of [-55,-20,0,20,55]){
        for(const load of [0,.6,1]){
          const p=contactPlane(key,slide,angle,load),c=p.contact,pose=C.guidePose(p);
          const expected=base.origin.clone().addScaledVector(base.n,slide).addScaledVector(base.d,.5*load);
          assert.ok(expected.distanceTo(pose.face)<1e-9,key+' · deriva del contacto');
          assert.ok(p.point(0,0).distanceTo(pose.face)<1e-9);
          assert.ok(Math.abs(c.height(0,0)-.5*load)<1e-9);
          assert.ok(Math.abs(c.height(4,0))<1e-9&&Math.abs(c.height(0,7.5-slide))<1e-9);
          for(const x of [-c.halfX,0,c.halfX])for(const y of [-c.halfY,0,c.halfY]){
            const face=pose.face.clone().addScaledVector(p.u,x).addScaledVector(p.n,y);
            const patch=c.resting.clone().addScaledVector(base.u,x).addScaledVector(base.n,y*c.cosine)
              .addScaledVector(base.d,c.height(x,y*c.cosine));
            assert.ok(face.distanceTo(patch)<1e-8,'Contacto discontinuo en la huella');
          }
          if(key==='sagittal'){
            contactMesh.update(c);
            const q=new THREE.Vector3().fromBufferAttribute(contactMesh.vertices,contactMesh.centerIndex);
            assert.ok(contactMesh.group.localToWorld(q).distanceTo(pose.face)<1e-6);
          }
        }
      }
      const returned=contactPlane(key,0,0,0);
      assert.ok(returned.origin.distanceTo(base.origin)<1e-9&&returned.d.equals(base.d));
    }
    function checkLoadedWindow(fullScan){
      let initial;
      for(const load of [0,.6,1,0]){
        const plane=contactPlane('sagittal',0,0,load),slice=C.cut(dynamic,plane,field);
        const mask=C.poolMask(slice,plane,528,360);
        const gates=D.traceSample(plane,slice,'sagittal',mask,528,360);
        assert.equal(D.traceStatus(gates),'AD estimada y VCI');
        initial??=gates.vein.cuts[0];
        assert.ok(Math.abs(initial-gates.vein.cuts[0]-.5*load)<1e-6,'Profundidad de VCI y apoyo');
        assert.equal(C.inspect(slice,plane,.5,.1/plane.depth).key,'skin');
        if(fullScan){
          for(const preview of [true,false]){
            const scan=C.ultrasound(slice,plane,preview);
            assert.equal(scan.raster.materialAt(0,.1),materials.fibrous);
            assert.equal(scan.raster.materialAt(0,.4),materials.fat);
            assert.ok(Math.abs(scan.displayDepth-plane.depth)<1e-9);
          }
        }
      }
    }
    function checkSectorPose(){
      for(const [i,key] of views.entries()){
        const ref=references[i];
        for(const angle of [-55,-19,0,10,19,55]){
          const p=fixed(key,0,angle),guide=C.guidePose(p);
          assert.ok(guide.face.distanceTo(ref.origin)<1e-9,key+' · apoyo móvil');
          const rotated=ref.d.clone().applyAxisAngle(ref.u,angle*Math.PI/180);
          assert.ok(rotated.distanceTo(p.d)<1e-9);
          assert.ok(new THREE.Vector3(0,0,-1).applyQuaternion(guide.orientation).distanceTo(p.d)<1e-9);
          const left=guide.farLeft.clone().sub(guide.face),right=guide.farRight.clone().sub(guide.face);
          assert.ok(left.dot(p.u)<0&&right.dot(p.u)>0);
          assert.ok(Math.abs(left.angleTo(right)*180/Math.PI-opening)<1e-8);
          assert.ok(Math.abs(left.length()-p.depth)<1e-8&&Math.abs(right.length()-p.depth)<1e-8);
          for(const cm of [-1,1]){
            const moved=fixed(key,cm,angle);
            assert.ok(moved.origin.distanceTo(ref.origin.clone().addScaledVector(ref.n,cm))<1e-9);
            assert.ok(moved.d.distanceTo(p.d)<1e-9);
          }
        }
      }
    }
    function checkSectorScan(s,p){
      const pixelsPerCm=360/p.depth;
      for(const preview of [true,false]){
        const image=C.ultrasound(s,p,preview);
        assert.equal(image.width,preview?264:528);assert.equal(image.height,preview?180:360);
        assert.ok(Math.abs(image.displaySpan-p.width/2)<1e-9&&Math.abs(image.displayDepth-p.depth)<1e-9);
        assert.ok(Math.abs(image.span-p.depth*Math.sin(Math.PI*opening/360))<1e-9);
        const step=(preview?2:1)/pixelsPerCm;
        let bright=0;
        for(let row=0;row<image.height;row++)for(let col=0;col<image.width;col++){
          const x=(col+.5-image.width/2)*step,y=(row+.5)*step;
          const value=image.pixels[(row*image.width+col)*4];
          if(Math.abs(Math.atan2(x,y))>Math.PI*opening/360||Math.hypot(x,y)>p.depth)assert.equal(value,0);
          else if(value>0)bright++;
        }
        assert.ok(bright>1000);
      }
      const geometry=C.spatialLines(p,s,new THREE.BufferGeometry());
      const attr=geometry.getAttribute('position');
      assert.ok(geometry.userData.cutKeys.includes('vessel')&&geometry.userData.cutKeys.includes('ra'));
      for(let i=0;i<geometry.drawRange.count;i++){
        const v=new THREE.Vector3().fromBufferAttribute(attr,i).sub(p.origin);
        assert.ok(Math.abs(v.dot(p.n))<1e-5&&v.length()<=p.depth+1e-5);
        assert.ok(Math.abs(v.dot(p.u))<=v.dot(p.d)*Math.tan(40*Math.PI/180)+1e-5);
      }
      geometry.dispose();
      const empty={edges:[]},outside={edges:[[[4,1],[5,1]]]};
      const example={liver:empty,ra:empty,portal:outside,bile:empty,artery:empty,vessel:empty};
      let g=C.spatialLines(p,example,new THREE.BufferGeometry());
      const start=g.drawRange.count;
      assert.equal(g.userData.cutKeys.length,0);
      example.vessel={edges:[[[-16,5],[16,5]],[[0,-1],[0,17]]]};
      g=C.spatialLines(p,example,g);
      assert.equal(g.drawRange.count,start+4);
      assert.deepEqual(Array.from(g.userData.cutKeys),['vessel']);
      for(const [i,x,y] of [[0,-5*p.tangent,5],[1,5*p.tangent,5],[2,0,0],[3,0,15]]){
        const point=new THREE.Vector3().fromBufferAttribute(g.getAttribute('position'),start+i);
        assert.ok(point.distanceTo(p.point(x,y))<1e-5);
      }
      g.dispose();
    }
    const configs=[[0,0],[0,.4],[.21,0],[.21,.4],[.36,.4],[.55,.17],[.66,.83],[.94,.4],[.94,0]];
    const spans=[];
    for(const [pulse,respPhase] of configs){
      const state=D.state(pulse,respPhase);
      field.set(state);field.apply(vascular,output);field.apply(wall,auricle);
      assert.ok(output.every(Number.isFinite)&&auricle.every(Number.isFinite));
      const gap=field.forward(raPoint).distanceTo(field.forward(ivcPoint))*10;
      assert.ok(gap<.09,'Registro móvil de VCI y AD');
      for(let i=0;i<index.length;i+=3){
        restNormal.copy(normal(vascular.base,i));
        assert.ok(restNormal.dot(normal(output,i))>0,'Inversión en cara '+i/3);
      }
      const p=C.plane('sagittal',0,0,-1,null,field),s=C.cut(dynamic,p,field);
      assert.equal(p.origin.x,-3.57);
      for(const q of H.cava.path){
        const delta=field.forward(H.xyz(q)).sub(p.origin);
        assert.equal(C.inspect(s,p,.5+delta.dot(p.u)/p.width,delta.dot(p.d)/p.depth).branch?.id,'ivc');
      }
      const ends=D.column(s.vessel.edges,2.1);
      assert.equal(ends.length,2);
      const widths=[ends[1]-ends[0]];
      const mask=engines.bmodeEngine.rasterize([s.pool],528,360,p.width/2,p.depth,'unassigned').grid;
      const gates=D.traceSample(p,s,'sagittal',mask,528,360);
      assert.deepEqual(Array.from(gates.vein.cuts),Array.from(ends));
      assert.ok(gates.atrium.cuts.length>=2&&Math.abs(gates.atrium.x+4.3)<p.width/528);
      for(const gate of [gates.vein,gates.atrium]){
        const y=(gate.cuts[0]+gate.cuts[1])/2;
        const hit=C.inspect(s,p,.5+gate.x/p.width,y/p.depth);
        assert.equal(hit.branch?.id??hit.key,gate===gates.vein?'ivc':'pool');
      }
      const empty=D.traceSample(p,{...s,vessel:{edges:[]}},'sagittal',null,528,360);
      assert.equal(empty.vein.cuts.length+empty.atrium.cuts.length,0);
      assert.equal(D.traceStatus(empty),'Sin cruce de AD ni VCI');
      assert.equal(D.traceStatus(gates),'AD estimada y VCI');
      checkSectorPose();
      const fan=fixed('sagittal',0,0),pool=C.poolMask(s,fan,528,360);
      const radialGates=D.traceSample(fan,s,'sagittal',pool,528,360);
      assert.equal(D.traceStatus(radialGates),'AD estimada y VCI');
      assert.equal(C.inspect(s,fan,.1,.1),null);
      assert.equal(C.inspect(s,fan,.8,.95),null);
      assert.ok(C.inspect(s,fan,.5,.5));
      for(const gate of [radialGates.vein,radialGates.atrium]){
        const y=(gate.cuts[0]+gate.cuts[1])/2;
        const hit=C.inspect(s,fan,.5+gate.x/fan.width,y/fan.depth);
        assert.equal(hit?.branch?.id??hit?.key,gate===radialGates.vein?'ivc':'pool');
        assert.ok(gate.cuts[0]>=Math.abs(gate.x)/fan.tangent-fan.depth/360);
      }
      if(!pulse&&!respPhase)checkSectorScan(s,fan);
      checkLoadedWindow(!pulse&&!respPhase);
      const tilted=fixed('sagittal',0,10),off=C.cut(dynamic,tilted,field);
      assert.equal(D.traceStatus(D.traceSample(tilted,off,'sagittal',C.poolMask(off,tilted,528,360),528,360)),'Sin cruce de VCI');
      assert.equal(D.traceStatus({...gates,vein:empty.vein}),'Sin cruce de VCI');
      assert.equal(D.traceStatus({...gates,atrium:empty.atrium}),'Sin cruce de AD');
      const ob=C.plane('junction',0,0,-1,null,field),cut=C.cut(dynamic,ob,field);
      compareSection(s,p);
      compareSection(cut,ob);
      for(const branch of H.branches){
        const delta=field.forward(H.xyz(branch.path.at(-1))).sub(ob.origin);
        assert.ok(Math.abs(delta.dot(ob.n))<1e-6);
        assert.equal(C.inspect(cut,ob,.5+delta.dot(ob.u)/ob.width,delta.dot(ob.d)/ob.depth).branch?.id,branch.id);
        const path=picker.byId(branch.id),plane=C.plane('branch',0,0,-1,path,field);
        const column=D.column(C.cut(dynamic,plane,field).vessel.edges,0);
        assert.equal(column.length,2);widths.push(column[1]-column[0]);
      }
      spans.push(widths);
    }
    for(let j=0;j<4;j++){
      assert.ok(spans[1][j]<spans[0][j]&&spans[3][j]<spans[2][j]);
      assert.ok(spans[2][j]<spans[8][j]);
    }
    const clock={cardiac:0,respiratory:0,bpm:72,rpm:14,heart:true,breathing:true};
    for(const [key,i] of ['transverse','short','portal','hilum','segment','branch','vesicle'].map((name,i)=>[name,i])){
      const p=C.plane(key,.6*(i-3),8*(i-3),4,H.profiles[2],field);
      compareSection(C.cut(dynamic,p,field),p);
    }
    // La vista anterior era más extensa. Mostrar solo el marco y los nuevos cruces.
    {
      const empty={edges:[]},p=C.plane('junction',0,0,-1,null,field);
      const lateral=p.width;
      const vessel={edges:[[[-lateral,1],[lateral,1]],[[0,-1],[0,p.depth+1]],[[lateral,1],[lateral,3]]]};
      const section={liver:empty,ra:empty,vessel,portal:empty,artery:empty,bile:empty};
      checkSpatialLines(section,p);assert.equal(contourGeometry.drawRange.count,12);
      assert.deepEqual(Array.from(contourGeometry.userData.cutKeys),['vessel']);
      const beam=C.beamPath(p,section,.75/p.depth);
      assert.equal(beam.hit.key,'vessel');assert.equal(beam.hit.depth,1);
      assert.ok(Math.abs(beam.outgoing-1.5)<1e-8&&Math.abs(beam.echo-.5)<1e-8);
      assert.equal(C.beamPath(p,section,0).echo,null);
      assert.equal(C.beamPath(p,section,.8).outgoing,null);
      assert.equal(C.beamPath(p,{...section,vessel:empty},.7).hit,null);
      checkSpatialLines({...section,vessel:empty},p);assert.equal(contourGeometry.drawRange.count,8);
      assert.equal(contourGeometry.userData.cutKeys.length,0);
      contourGeometry.dispose();
    }
    D.advance(clock,.5);
    assert.ok(Math.abs(clock.cardiac-.6)<1e-9&&Math.abs(clock.respiratory-14/120)<1e-9);
    clock.heart=false;D.advance(clock,.5);assert.equal(clock.cardiac,.6);
    const quiet=D.state(.21,.4,72,false,false);
    assert.equal(D.respiratoryLabel(quiet),'Sin respiración');
    assert.equal(D.respiratoryLabel(D.state(0,0)),'Fin de espiración');
    assert.equal(D.respiratoryLabel(D.state(0,.39)),'Inspiración');
    assert.equal(D.respiratoryLabel(D.state(0,.4)),'Fin de inspiración');
    assert.equal(D.respiratoryLabel(D.state(0,.41)),'Espiración');
    assert.equal(D.respiratoryBand(D.state(0,.4)),'Espiración');
    assert.deepEqual(Array.from(D.maskColumn([1,0,0,1,0,1,1,0],2,4,0,8,1)),[0,2,6,8]);
    field.apply(vascular,output,quiet);
    const sameMesh=()=>Buffer.from(output.buffer).equals(Buffer.from(hepatic.surface.vertices.buffer,
      hepatic.surface.vertices.byteOffset,hepatic.surface.vertices.byteLength));
    assert.ok(sameMesh(),'Reposo sin ciclos, identidad byte por byte');
    field.apply(vascular,output,D.state(1,1));
    assert.ok(sameMesh(),'Retorno de los ciclos, identidad byte por byte');
  }
  assert.equal(flow.sets.length,10);
  assert.equal(flow.sets[0].supply.length,18);
  assert.equal(flow.sets[0].drain.length,13);
  assert.equal(flow.frame(0,.55).plane,'short');
  assert.equal(flow.frame(8,.55).plane,'junction');
  assert.equal(oblique.width,11);
  for(const [i,set] of flow.sets.entries()){
    const segment=i-1;
    assert.equal(set.supply.length,segment<0?18:2);
    assert.equal(set.supply.filter(r=>r.layer==='arteryLayer').length,set.supply.length/2);
    assert.equal(set.supply.filter(r=>r.layer==='portalLayer').length,set.supply.length/2);
    assert.equal(set.drain.length,H.trees.outflow.filter(b=>segment<0||b.segment===segment).length);
    for(const route of set.supply){
      const origin=route.layer==='arteryLayer'?triad.byId('hepatic_common'):H.trees.portal[0];
      assert.ok(route.line.at(0).distanceTo(H.xyz(origin.path[0]))<1e-7);
      assert.ok(route.line.at(1).distanceTo(H.xyz(route.branch.path.at(-1)))<1e-7);
      for(const exit of set.drain)assert.ok(route.line.at(1).distanceTo(exit.line.at(0))>.01);
    }
    for(const exit of set.drain){
      assert.ok(exit.line.at(0).distanceTo(H.xyz(exit.branch.path.at(-1)))<1e-7);
      assert.ok(exit.line.at(1).distanceTo(H.xyz(H.cava.path[exit.node]))<1e-7);
      assert.ok(set.cava.line.nodes[exit.node-set.start].distanceTo(exit.line.at(1))<1e-7);
      assert.equal(exit.node,exit.branch.owner?H.branches[exit.branch.owner-1].junction:0);
    }
    const exchange=flow.frame(segment,.39);
    assert.equal(exchange.paths.length,0);
    assert.equal(exchange.marks.length,0);
    const end=flow.frame(segment,1);
    assert.equal(end.marks.length,1);
    assert.ok(end.marks[0].point.distanceTo(H.xyz(H.cava.path.at(-1)))<1e-7);
    for(let n=0;n<=100;n++){
      const frame=flow.frame(segment,n/100);
      assert.ok(frame.marks.every(m=>m.point.toArray().every(Number.isFinite)));
      if(frame.index>=2)assert.ok(frame.marks.every(m=>m.route.layer==='outflowLayer'));
    }
  }
  const shortPlane=C.plane('short',0,0),shortSlice=C.cut(hepatic,shortPlane);
  assert.ok(Math.abs(shortPlane.width-7.92)<1e-6);
  for(const [q,id] of [[picker.byId('v1').path[1],'v1'],[H.cava.path[1],'ivc']]){
    const delta=H.xyz(q).sub(shortPlane.origin);
    assert.ok(Math.abs(delta.dot(shortPlane.n))<.03);
    const hit=C.inspect(shortSlice,shortPlane,.5+delta.dot(shortPlane.u)/shortPlane.width,delta.dot(shortPlane.d)/shortPlane.depth);
    assert.equal(hit.branch.id,id);
  }
  assert.equal(picker.all.length,70);
  assert.equal(new Set(picker.all.map(picker.name)).size,70);
  assert.equal(new Set(picker.all.map(b=>b.id)).size,70);
  const registered={out:[lumen,hepatic.surface.paths],in:[inflow,hepatic.portal.labels],
    arterial:[artery,hepatic.artery.labels],ducts:[bile,hepatic.bile.labels]};
  for(const group of picker.groups){
    const [mesh,labels]=registered[group.mode];
    const pos=mesh.geometry.getAttribute('position'),idx=mesh.geometry.index.array;
    const found=new Set();
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i],b=idx[i+1],c=idx[i+2];
      if(found.has(labels[a]))continue;
      const hit={object:mesh,face:{a,b,c},point:new THREE.Vector3().fromBufferAttribute(pos,a)};
      const item=picker.identify(hit,labels,group.paths);
      assert.equal(item,group.paths[labels[a]]);
      found.add(labels[a]);
    }
    assert.equal(found.size,group.paths.length);
  }
  const events={},clicks=[];
  picker.tapHandler({addEventListener:(name,fn)=>{events[name]=fn;},getBoundingClientRect:()=>({left:8,top:10})},
    (x,y)=>clicks.push([x,y]));
  const pointer={pointerId:3,isPrimary:true,button:0,clientX:20,clientY:47};
  events.pointerdown(pointer);events.pointermove({...pointer,clientX:101});events.pointerup(pointer);
  events.pointerdown(pointer);events.pointercancel();events.pointerup(pointer);
  assert.equal(clicks.length,0);
  events.pointerdown(pointer);events.pointerup(pointer);
  assert.deepEqual(clicks,[[12,37]]);
  for(const item of picker.all){
    assert.equal(picker.byId(item.id),item);
    const mode=picker.groupOf(item).mode;
    const path=picker.journey(item);
    assert.ok(path.length>1&&path.every(q=>q.every(Number.isFinite)),item.id);
    if(mode==='out')assert.equal(path.at(-1),H.cava.path.at(-1));
    if(mode==='in')assert.equal(path[0],H.trees.portal[0].path[0]);
    const frame=C.branchFrame(item),p=C.plane('branch',0,0,-1,item);
    assert.ok(p.point(0,p.depth/2).distanceTo(H.xyz(frame.center))<1e-6,item.id);
    for(const v of [p.u,p.d,p.n])assert.ok(Math.abs(v.length()-1)<1e-6,item.id);
    assert.ok(Math.abs(p.u.dot(p.d))<1e-6,item.id);
    const section=C.cut(hepatic,p);
    const shape={arterial:section.artery,ducts:section.bile,in:section.portal,out:section.vessel}[mode];
    const sample=C.inspect(section,p,.5,.5);
    assert.equal(sample.branch,item,'Localizador 2D de '+item.id);
    assert.ok(sample.point.distanceTo(H.xyz(frame.center))<1e-6);
    assert.ok(shape.loops.some(loop=>contains(loop,0,p.depth/2)),item.id);
    const grid=engines.bmodeEngine.rasterize(section.regions,132,90,p.width/2,p.depth,'fat');
    assert.equal(grid.materialAt(0,p.depth/2),mode==='ducts'?materials.fluid:materials.blood,item.id);
    for(const sign of [-1,1]){
      const moved=C.plane('branch',sign,0,-1,item);
      const delta=moved.point(0,p.depth/2).sub(H.xyz(frame.center));
      assert.ok(Math.abs(delta.dot(p.n)-sign)<1e-6,item.id);
      const inclined=C.plane('branch',0,sign*20,-1,item);
      assert.ok(inclined.point(0,p.depth/2).distanceTo(H.xyz(frame.center))<1e-6,item.id);
    }
  }
  function sampleAt(scan,p,q){
    const v=H.xyz(q).sub(p.origin);
    return scan.raster.materialAt(v.dot(p.u),v.dot(p.d));
  }
  const [vp,ha,chd]=[H.trees.portal[0],triad.byId('hepatic_proper'),triad.byId('chd')].map(b=>triad.atY(b,hilum.origin.y));
  assert.ok(vp[2]<ha[2]&&vp[2]<chd[2]&&ha[0]>chd[0]);
  assert.equal(sampleAt(hilumScan,hilum,vp),materials.blood);
  assert.equal(sampleAt(hilumScan,hilum,ha),materials.blood);
  assert.equal(sampleAt(hilumScan,hilum,chd),materials.fluid);
  const hilumSection=C.cut(hepatic,hilum);
  for(const [q,id] of [[vp,'portal'],[ha,'hepatic_proper'],[chd,'chd']]){
    const delta=H.xyz(q).sub(hilum.origin);
    const reading=C.inspect(hilumSection,hilum,.5+delta.dot(hilum.u)/hilum.width,delta.dot(hilum.d)/hilum.depth);
    assert.equal(reading.branch.id,id);
    assert.ok(reading.point.distanceTo(H.xyz(q))<1e-6);
  }
  assert.equal(C.inspect(hilumSection,hilum,.99,.99).key,'background');
  assert.equal(C.inspect(hilumSection,hilum,.20,.61).segment,5);
  for(const bad of [-.001,1.001,NaN,Infinity]){
    assert.equal(C.inspect(hilumSection,hilum,bad,.5),null);
    assert.equal(C.inspect(hilumSection,hilum,.5,bad),null);
  }
  for(const q of triad.byId('gallbladder').path)assert.equal(sampleAt(vesicleScan,vesicle,q),materials.fluid);
  assert.notEqual(hilumScan.hash,vesicleScan.hash);
  const paths=H.trees.portal;
  assert.equal(paths.length,14);
  assert.equal(H.trees.outflow.length,13);
  const present=Array.from(new Set(hepatic.portal.labels));
  assert.equal(present.length,paths.length);
  assert.equal(new Set(hepatic.surface.paths).size,H.profiles.length);
  const expected=['lpv','lpv','lpv','lpv','lpv','rpv_ant','rpv_post','rpv_post','rpv_ant'];
  for(const item of [...paths.slice(1),...H.trees.outflow]){
    const parent=[...paths,...H.profiles].find(p=>p.id===item.parent);
    assert.equal(H.xyz(item.path[0]).distanceTo(H.xyz(parent.path[item.node])),0);
  }
  for(const t of S.territories){
    assert.equal(S.at(...t.center),t.id);
    assert.ok(patches[t.id].inner.length && patches[t.id].outer.length);
    const pedicle=paths.find(r=>r.segment===t.id);
    assert.equal(pedicle.parent,expected[t.id]);
    const tips=H.trees.outflow.filter(r=>r.segment===t.id);
    assert.ok(tips.length);
    for(const item of [pedicle,...tips]){
      const isPortal=item===pedicle,end=item.path.at(-1);
      assert.equal(S.at(...end),t.id,item.id);
      assert.equal(intersections(parenchyma,end,H.xyz([0,0,1])).length%2,1,item.id);
      const journey=isPortal?trees.portalRoute(paths,item):trees.venousRoute(item,H.cava,H.branches).path;
      for(let i=1;i<journey.length;i++){
        const a=journey[i-1],d=H.xyz(journey[i]).sub(H.xyz(a));
        assert.ok(d.length()>0);
        for(const mesh of [lumen,inflow]){
          assert.equal(intersections(mesh,a,d.clone(),d.length()).length,0,item.id+' tramo '+i);
        }
      }
    }
    const cut=C.plane('segment',0,0,t.id),slice=C.cut(hepatic,cut),pos=H.xyz(pedicle.path.at(-1)).sub(cut.origin);
    assert.ok(Math.abs(pos.dot(cut.n))<1e-6);
    const x=pos.dot(cut.u),y=pos.dot(cut.d);
    const map=C.territoryMap(slice,cut,528,360);
    assert.equal(map[Math.floor(y*20)*528+264+Math.floor(x*20)],t.id);
    const raster=engines.bmodeEngine.rasterize(slice.regions,528,360,cut.width/2,cut.depth,'fat');
    assert.equal(raster.materialAt(x,y),engines.bmodeEngine.ids.blood);
    for(const tree of [triad.arteries,triad.biliary]){
      const tip=tree.find(b=>b.segment===t.id).path.at(-1);
      assert.equal(S.at(...tip),t.id,t.name);
      assert.equal(intersections(parenchyma,tip,H.xyz([0,0,1])).length%2,1,t.name);
      assert.equal(tip[1],pedicle.path.at(-1)[1]);
      assert.equal(sampleAt({raster},cut,tip),tree===triad.arteries?materials.blood:materials.fluid,t.name);
    }
  }
  for(const b of H.branches){
    const delta=H.xyz(b.path.at(-1)).sub(oblique.origin);
    assert.ok(Math.abs(delta.dot(oblique.n))<1e-6);
    assert.ok(Math.abs(delta.dot(oblique.u))<oblique.width/2 && delta.dot(oblique.d)>0 && delta.dot(oblique.d)<oblique.depth);
  }
  const sagittal=C.cut(hepatic,longitudinal);
  for(const [i,q] of [...H.cava.path,[-3.57,.65,-.5]].entries()){
    const delta=H.xyz(q).sub(longitudinal.origin);
    const hit=C.inspect(sagittal,longitudinal,.5+delta.dot(longitudinal.u)/longitudinal.width,delta.dot(longitudinal.d)/longitudinal.depth);
    assert.equal(hit.branch?.id??hit.key,i<H.cava.path.length?'ivc':'pool');
  }
  assert.ok(sagittal.ra.loops.length && sagittal.vessel.loops.length && sagittal.liver.loops.length);
  const raster=engines.bmodeEngine.rasterize(sagittal.regions,528,360,11,15,'fat');
  // Continuidad en la imagen desde el segmento retrohepático hasta más allá del extremo superior.
  for(const [i,point] of [...H.cava.path,[-3.57,.65,-.5]].entries()){
    const offset=H.xyz(point).sub(longitudinal.origin);
    assert.equal(raster.materialAt(offset.dot(longitudinal.u),offset.dot(longitudinal.d)),engines.bmodeEngine.ids.blood,
      'Corte de la VCI y la AD, punto '+i);
  }
  const signal=C.ultrasound(cross,transverse);
  assert.equal(signal.pixels.length,528*360*4);
  assert.equal(C.ultrasound(cross,transverse).hash,signal.hash);
  for(const [shift,angle] of [[-1,0],[1,0],[0,-15],[0,15]]){
    const p=C.plane('transverse',shift,angle),slice=C.cut(hepatic,p);
    assert.ok(Math.abs(p.n.dot(p.d))<1e-10);
    assert.ok(Math.abs(p.point(0,7.5).y+7.12-shift)<1e-10);
    assert.notEqual(C.ultrasound(slice,p).hash,signal.hash);
  }
}
console.log('Diecinueve laboratorios: geometría, pulso-eco, B-mode, cinemática, uniones, registro, rendimiento, drenaje hepático y tríada portal comprobados.');
