'use strict';
// Lee las mallas vigentes, sin depender del DOM ni ejecutar exportadores históricos.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),zlib=require('node:zlib');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const THREE=require('../vendor/three-inline.js');
const root=path.resolve(__dirname,'../laboratorios'),lab='19-drenaje-hepatico/',atlas='15-registro-motores/';
const context=vm.createContext({THREE,TextDecoder});
const hashes={};
function read(name){
  const data=fs.readFileSync(path.join(root,name));
  hashes[name]=crypto.createHash('sha256').update(data).digest('hex');
  return data;
}
for(const file of [atlas+'torax-bin.js','11-secciones-hra/seccion.js','14-cinematica-cardiopulmonar/motor.js','17-respiracion/mecanica.js',
  ...['arboles','triada','anatomia','couinaud','seleccion','dinamica'].map(n=>lab+n+'.js')])
  vm.runInContext(read(file).toString('utf8'),context,{filename:file});
const {H,S,P,D,decode}=vm.runInContext('({H:hepaticAnatomy,S:couinaud,P:hepaticSelection,D:hepaticMotion,decode:thoraxBinary.read})',context);
const heart=decode(zlib.gunzipSync(read(atlas+'hra-cardiac-atlas.bin.gz')));
const thorax=decode(zlib.gunzipSync(read(atlas+'thorax-angiotac.bin.gz')));
const model=H.load(heart,thorax),motion=D.create(heart);
const full=process.argv.includes('--datos');
const encoded=a=>full?Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64'):undefined;
const fps=30,seconds=30,frames=fps*seconds;
const timeline=Array.from({length:frames+1},(_,i)=>{
  const s=D.state(i*36/frames,i*7/frames);
  return [s.breath,s.beat,s.atrial,s.breath+.24*s.pulse];
});
assert.deepEqual(timeline[0],timeline[frames]);
const samples=[0,5,10,23,51,102,203,432,698,899,900];
const specs=[
  ['ra','Aurícula derecha','#699ded'],['rv','Ventrículo derecho','#447ac1'],
  ['la','Aurícula izquierda','#df8692'],['lv','Ventrículo izquierdo','#bf5569'],
  ['svc','Vena cava superior','#4a99d3'],['aorta','Aorta','#f06464'],
  ['pulmonary','Arteria pulmonar','#719cd1'],['coronaries','Coronarias','#f89a72'],
  ['surface','VCI y suprahepáticas','#56c5dc','out'],['portal','Porta y ramas','#86c36f','in'],
  ['artery','Arteria hepática y ramas','#ff5947','arterial'],['bile','Vía biliar y vesícula','#f3be50','ducts'],
  ['liver','Hígado · Couinaud','#b76a58']
];
function audit({vertices:v,indices:t}){
  let degenerate=0,vol=0;
  const a=new THREE.Vector3(),b=a.clone(),c=a.clone(),normal=a.clone();
  for(let i=0;i<t.length;i+=3){
    a.fromArray(v,3*t[i]);b.fromArray(v,3*t[i+1]);c.fromArray(v,3*t[i+2]);
    normal.crossVectors(b.sub(a),c.sub(a));
    if(normal.lengthSq()<1e-16)degenerate++;
    vol+=normal.dot(a)/6;
  }
  return {vertices:v.length/3,triangles:t.length/3,degenerate,signedVolumeCm3:+vol.toFixed(5),...H.topology({vertices:v,indices:t})};
}
function build([id,name,color,mode,segment]){
  const data=segment??model[id]??heart.find(m=>m.name===id);
  const {vertices,indices}=data;
  const stats=audit(data);
  assert.ok(vertices.every(Number.isFinite));
  const groups=[];
  let labels;
  if(mode){
    const {paths}=P.groups.find(g=>g.mode===mode);
    labels=id==='surface'?data.paths:data.labels;
    for(const branch of paths)groups.push({id:branch.id,name:P.name(branch),color:branch.color||color});
    assert.equal(stats.components,1);assert.equal(stats.errors,0);assert.equal(stats.euler,2);
  }else if(id==='liver'){
    for(const t of S.territories)groups.push({id:t.key,name:t.name+' · '+t.title,color:t.color});
    labels=Uint8Array.from({length:stats.vertices},(_,i)=>S.at(...vertices.subarray(i*3,i*3+3)));
  }
  if(labels){
    assert.equal(labels.length,stats.vertices);
    for(const group of groups)group.count=0;
    for(const n of labels)groups[n].count++;
  }
  const rigid=!!segment||['liver','portal','artery','bile'].includes(id);
  const f=rigid?null:motion.prepare(vertices,id==='surface');
  motion.set(D.state(0,.4));
  const resp=rigid?Float32Array.from(vertices,(_,i)=>motion.shift.getComponent(i%3)):f.resp;
  const fields=rigid?[resp]:[resp,f.beat,f.atrial,...(f.radial?[f.radial]:[])];
  const check=[];
  if(full)for(const i of samples){
    const state=D.state(i*36/frames,i*7/frames);
    motion.set(state);
    const v=rigid?Float32Array.from(vertices,(x,j)=>x+motion.shift.getComponent(j%3)):
      motion.apply(f,new Float32Array(vertices.length),state);
    check.push(encoded(v));
  }
  return {id,name,color,mode,groups,stats,outerFaces:segment?.outerFaces,vertices:encoded(vertices),indices:encoded(Uint32Array.from(indices)),
    labels:labels&&encoded(labels),fields:fields.map(encoded),check};
}
const pieces=specs.map(build);
// Los recortes del visor son triángulos sin índices. Compartir solo puntos
// idénticos a precisión Float32. No soldar estructuras vecinas por distancia.
function territorialMesh({outer,inner}){
  const coords=[],ids=[],lookup=new Map();
  function append(flat){
    const src=Float32Array.from(flat);
    for(let i=0;i<src.length;i+=9){
      const points=[0,3,6].map(k=>src.subarray(i+k,i+k+3));
      const keys=points.map(q=>q.join(','));
      if(new Set(keys).size<3)continue;
      keys.forEach((k,n)=>{
        if(!lookup.has(k)){lookup.set(k,coords.length/3);coords.push(...points[n]);}
        ids.push(lookup.get(k));
      });
    }
  }
  append(outer);
  const outerFaces=ids.length/3;
  append(inner);
  assert.ok(outerFaces>0&&ids.length/3>outerFaces);
  return {vertices:Float32Array.from(coords),indices:Uint32Array.from(ids),outerFaces};
}
// Ensayo optativo y aislado. Las piezas exportadas conservan sus índices.
const oblique=process.argv.includes('--cortes-oblicuos');
const compareSource=process.argv.includes('--cortes-fuente')||oblique;
const seams=process.argv.includes('--costuras')||compareSource?
  require('./costuras-hepaticas.cjs').create(model.liver,audit,process.argv.includes('--detalle')):null;
S.build(model.liver).forEach((parts,i)=>{
  const t=S.territories[i],mesh=territorialMesh(parts);
  seams?.add(t.key,mesh);
  pieces.push(build([t.key,t.name+' · '+t.title,t.color,null,mesh]));
});
const ids=pieces.filter(m=>m.mode).flatMap(m=>m.groups.map(g=>g.id));
assert.equal(new Set(ids).size,70);
assert.deepEqual(ids.sort(),Array.from(P.all,b=>b.id).sort());
const anchors=H.branches.map(b=>({id:b.id,point:b.path.at(-1).slice(0,3),cavaNode:b.junction}));
const summary={fps,seconds,frames,samples,hashes,anchors,gapNativeMm:model.gap,pieces};
if(seams)summary.costuras=seams.report();
if(compareSource)summary.costuras.cuts=require('./costuras-hepaticas.cjs').compareCuts(
  summary.costuras.referenceTrial,{context,model,heart,thorax,D,frames,samples,oblique,detail:process.argv.includes('--detalle')});
if(full)summary.timeline=timeline;
if(require.main===module)process.stdout.write(JSON.stringify(summary));
