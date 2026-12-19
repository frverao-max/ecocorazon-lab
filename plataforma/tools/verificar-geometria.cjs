const fs=require('node:fs'), assert=require('node:assert/strict'), vm=require('node:vm');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const THREE=require('../vendor/three-inline.js'), V=(...a)=>new THREE.Vector3(...a), vec=a=>V(...a);
const html=fs.readFileSync(path.join(root,'dist','Corazon interactivo.html'),'utf8');
const extract=id=>{const value=JSON.parse(html.match(new RegExp('id="'+id+'" type="application/json">([\\s\\S]*?)</script>'))[1]);return value.__eco_gzip_base64?JSON.parse(require('node:zlib').gunzipSync(Buffer.from(value.__eco_gzip_base64,'base64')).toString('utf8')):value;};
for(const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script[1]);
const parts=extract('data'), presets=extract('presets');
const expanded=extract('vascular-data');
const keys=new Set(parts.map(part=>part.key));
for(const part of expanded){
  assert.ok(!keys.has(part.key), 'Identificador vascular duplicado: '+part.key);
  keys.add(part.key);
  assert.equal(part.v.length,part.normal.length);
  assert.ok(part.f.every(index=>Number.isInteger(index)&&index>=0&&index<part.v.length/3));
}
const proximal=parts.find(p=>p.key==='inferior_vena_cava_a');
const distal=expanded.find(p=>p.key==='inferior_vena_cava_b');
const yRange=part=>part.v.reduce(([min,max],value,index)=>
  index%3===1?[Math.min(min,value),Math.max(max,value)]:[min,max],
  [Infinity,-Infinity]);
assert.ok(yRange(distal)[0]<yRange(proximal)[0]-15);
assert.ok(yRange(distal)[1]>=yRange(proximal)[0]);
console.log(expanded.length+' mallas vasculares verificadas');
parts.push(...expanded);
new Function('THREE','parts','V','contextData',html.slice(html.indexOf('const liverShape'),html.indexOf('const scene=')))(THREE,parts,V,extract('context-data'));
let id;
const adjustments={};
const el=key=>({value:adjustments[key]??{views:id,depth:18,angle:85}[key]??0}), radians=x=>x*Math.PI/180;
const frame=new Function('presets','el','V','vec','radians',html.slice(html.indexOf('function frame()'),html.indexOf('function drawFan('))+'; return frame;')(presets,el,V,vec,radians);
const segments=new Function(html.slice(html.indexOf('function segments('),html.indexOf('function drawSection('))+'; return segments;')();
for(const key of ['a4c','a5c','sub4','sub-ivc']){
  id=key;
  const f=frame();
  for(const [control,axis] of [['slide-lateral',0],['slide-cranial',1]]){
    for(const amount of [-2,2]){
      adjustments[control]=amount;
      const moved=frame();
      const expectedSlide=[0,0,0];expectedSlide[axis]=amount;
      assert.ok(moved.origin.clone().sub(f.origin).distanceTo(V(...expectedSlide))<1e-8);
      assert.ok(moved.forward.distanceTo(f.forward)<1e-8);
      assert.ok(moved.side.distanceTo(f.side)<1e-8);
    }
    delete adjustments[control];
  }
  const hits=parts.filter(part=>{
    let found=false;
    segments(part,f,(p,q)=>{
      const x=(p[0]+q[0])/2,y=(p[1]+q[1])/2;
      if(y>0&&Math.hypot(x,y)<=f.depth&&Math.abs(Math.atan2(x,y))<=f.angle)found=true;
    });
    return found;
  }).map(p=>p.key);
  const expected={
    a4c:['left_ventricle','right_ventricle','left_cardiac_atrium','right_cardiac_atrium','mitral_valve','tricuspid_valve'],
    a5c:['left_ventricle','right_ventricle','left_cardiac_atrium','right_cardiac_atrium','mitral_valve','aortic_valve','ascending_aorta'],
    sub4:['liver','left_ventricle','right_ventricle','left_cardiac_atrium','right_cardiac_atrium','tricuspid_valve','mitral_valve'],
    'sub-ivc':['liver','inferior_vena_cava_a','inferior_vena_cava_b','right_cardiac_atrium']
  }[key];
  assert.ok(expected.every(k=>hits.includes(k)),key+' missing '+expected.filter(k=>!hits.includes(k)).join(', '));
  if(key==='a5c'){

    // A5C must preserve the apical contact point and a visible mitral/outflow
    // section. A single grazing triangle is insufficient for this regression.
    id='a4c';const apicalContact=frame().origin;id='a5c';
    assert.ok(f.origin.distanceTo(apicalContact)<1e-8,'A4C/A5C: same apical contact point');
    const cutEdges=k=>{
      const edges=[];
      segments(parts.find(p=>p.key===k),f,(a,b)=>{
        const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
        if(y>0&&Math.hypot(x,y)<=f.depth&&Math.abs(Math.atan2(x,y))<=f.angle)edges.push([a,b]);
      });return edges;
    };
    const mitralEdges=cutEdges('mitral_valve'),aorticEdges=cutEdges('aortic_valve');
    const length=edges=>edges.reduce((total,[a,b])=>total+Math.hypot(a[0]-b[0],a[1]-b[1]),0);
    assert.ok(length(mitralEdges)>1.5,'A5C: visible mitral section, not a grazing contact');
    assert.ok(length(aorticEdges)>1.5,'A5C: visible aortic section, not a grazing contact');
    const pointDistance=(p,a,b)=>{
      const dx=b[0]-a[0],dy=b[1]-a[1];
      const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
      return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);
    };
    const gap=(first,second)=>{
      let distance=Infinity;
      for(const [p,q]of first)for(const [a,b]of second)distance=Math.min(distance,pointDistance(p,a,b),pointDistance(q,a,b),pointDistance(a,p,q),pointDistance(b,p,q));
      return distance;
    };
    // Geometric continuity tolerance in cm, not a clinical measurement.
    assert.ok(gap(cutEdges('left_ventricle'),aorticEdges)<.15,'A5C: LV outflow reaches aortic valve');
    assert.ok(gap(aorticEdges,cutEdges('ascending_aorta'))<.15,'A5C: aortic valve reaches proximal aorta');

    assert.ok(f.side.z<0, 'A5C: índice hacia la camilla');
    const meanSide=k=>{
      let total=0,count=0;
      segments(parts.find(part=>part.key===k),f,(p,q)=>{total+=(p[0]+q[0])/2;count++});
      return total/count;
    };
    assert.ok(meanSide('left_ventricle')>meanSide('right_ventricle'));
    assert.ok(meanSide('left_cardiac_atrium')>meanSide('right_cardiac_atrium'));
  }
  else if(key==='a4c'){
    function centroid(k){const p=parts.find(p=>p.key===k),c=V(0,0,0);for(let i=0;i<p.v.length;i+=3)c.add(vec(p.v.slice(i,i+3)));return c.multiplyScalar(3/p.v.length);}
    assert.ok(centroid('right_ventricle').sub(centroid('left_ventricle')).dot(f.side)<0,'A4C: VD a la izquierda del VI en pantalla');
    assert.ok(centroid('left_cardiac_atrium').sub(centroid('left_ventricle')).dot(f.forward)>0,'A4C: AI mas profunda que VI');
    assert.ok(!hits.includes('aortic_valve'),'A4C: no introducir la aorta como quinta camara');
  }
  else {
    function center(k){
      let x=0,y=0,weight=0;
      segments(parts.find(p=>p.key===k),f,(p,q)=>{
        const sx=(p[0]+q[0])/2,sy=(p[1]+q[1])/2;
        if(sy<=0||Math.hypot(sx,sy)>f.depth||Math.abs(Math.atan2(sx,sy))>f.angle)return;
        const w=Math.hypot(p[0]-q[0],p[1]-q[1]);
        x+=sx*w;y+=sy*w;weight+=w;
      });
      return [x/weight,y/weight];
    }
    assert.ok(f.forward.y>0);
    if(key==='sub4'){
      assert.ok(f.side.x>0&&f.side.x>Math.abs(f.side.y)&&f.side.x>Math.abs(f.side.z)&&f.forward.x>0,'Sub4: marca predominantemente hacia izquierda del paciente');
      assert.ok(center('liver')[1]<center('right_ventricle')[1]);
      assert.ok(center('right_ventricle')[1]<center('left_ventricle')[1]);
      assert.ok(center('left_ventricle')[0]>center('right_ventricle')[0]);
    }else{
      assert.ok(f.side.y>.7,'VCI: marca hacia cabeza, convencion NYSORA');
      assert.ok(center('right_cardiac_atrium')[0]>center('inferior_vena_cava_a')[0]);
      assert.ok(center('liver')[1]<center('inferior_vena_cava_a')[1]);
      // Portal visibility follows actual intersections of the atlas mesh.
    }
  }
  console.log(key,expected.join(', '));
}

// Tilt and rocking must follow the rotated marker, with a fixed contact point.
id='sub4';for(const roll of [-90,0,90]){
 adjustments.roll=roll;adjustments.tilt=0;adjustments.sweep=0;const neutral=frame();
 adjustments.tilt=12;const tilted=frame();
 assert.ok(tilted.origin.distanceTo(neutral.origin)<1e-9);
 assert.ok(tilted.forward.distanceTo(neutral.forward.clone().applyAxisAngle(neutral.side,radians(12)))<1e-9);
 adjustments.tilt=0;adjustments.sweep=12;const rocked=frame();
 assert.ok(rocked.forward.distanceTo(neutral.forward.clone().applyAxisAngle(neutral.normal,radians(12)))<1e-9);
 assert.ok(Math.abs(rocked.forward.dot(rocked.side))<1e-9);
}
console.log('Tilt y rocking siguen el eje local de la marca a -90, 0 y 90 grados.');
for(const k of Object.keys(adjustments))delete adjustments[k];
for(const view of ['sub4','sub-ivc']){
 id=view;const f=frame(),edges=[],adj=new Map(),key=p=>p.map(x=>Math.round(x*10000)).join(',');
 segments(parts.find(p=>p.key==='liver'),f,(a,b)=>{const ka=key(a),kb=key(b),i=edges.length;edges.push({ka,kb,used:false});for(const k of [ka,kb]){if(!adj.has(k))adj.set(k,[]);adj.get(k).push(i);}});
 let closed=0;for(const first of edges){if(first.used)continue;first.used=true;let end=first.kb;for(let j=0;j<edges.length&&end!==first.ka;j++){const i=(adj.get(end)||[]).find(i=>!edges[i].used);if(i===undefined)break;const e=edges[i];e.used=true;end=e.ka===end?e.kb:e.ka;}if(end===first.ka)closed++;}
 console.log(view,'bucles hepaticos cerrados',closed);assert.ok(closed>0,'El higado debe tener contorno cerrado para rellenar la seccion');
}

// Called by verificar-geometria.cjs: verify the Blender / JSON / GLB contract.
{
 const crypto=require('node:crypto');
 const modelDir=path.resolve(root,'../Modelos de Blender/10 - Corazon modelado V2.3');
 const report=JSON.parse(fs.readFileSync(path.join(modelDir,'Verificacion modelo.json'),'utf8'));
 const landmarks=JSON.parse(fs.readFileSync(path.join(root,'data/hitos-anatomicos.json'),'utf8'));
 const fingerprint=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
 assert.equal(fingerprint(path.join(modelDir,report.source)),report.source_sha256,'Blender source changed without re-export');
 assert.equal(landmarks.source_sha256,report.source_sha256);
 assert.equal(report.heartbeat,false);assert.equal(report.animation,false);assert.equal(report.anatomy.checks.result,'OK');
 for(const key of ['left_ventricle','right_ventricle','right_cardiac_atrium']){
  const mesh=report.anatomy.after[key];assert.equal(mesh.components,1);assert.equal(mesh.boundary_edges,0);assert.equal(mesh.nonmanifold_edges,0);
 }
 for(const [key,count] of Object.entries({mitral_valve:2,tricuspid_valve:3,aortic_valve:3,pulmonary_valve:3})){
  const ring=landmarks.rings[key];assert.ok(ring.components.includes(key+'_ring'));
  assert.equal(ring.components.filter(id=>new RegExp('^'+key+'_leaflet_\\d+$').test(id)).length,count);
  const data=parts.find(p=>p.key===key);assert.equal(data.vertexColors.length,data.v.length);
 }
 const glbPath=path.join(modelDir,'Corazon V2.3 - estatico.glb'),glb=fs.readFileSync(glbPath);
 assert.equal(fingerprint(glbPath),report.glb_sha256);assert.equal(glb.readUInt32LE(0),0x46546c67);assert.equal(glb.readUInt32LE(8),glb.length);
 const jsonLength=glb.readUInt32LE(12),g=JSON.parse(glb.subarray(20,20+jsonLength).toString('utf8')),binaryStart=20+jsonLength+8;
 assert.ok(!g.animations?.length);assert.equal(g.nodes.length,54);
 for(const node of g.nodes){
  const part=parts.find(p=>p.key===node.extras.anatomical_id);assert.ok(part);
  const primitive=g.meshes[node.mesh].primitives[0],pos=g.accessors[primitive.attributes.POSITION],indices=g.accessors[primitive.indices];
  assert.equal(pos.count,part.v.length/3);assert.equal(indices.count,part.f.length);
  const posStart=binaryStart+g.bufferViews[pos.bufferView].byteOffset+(pos.byteOffset||0),indexStart=binaryStart+g.bufferViews[indices.bufferView].byteOffset+(indices.byteOffset||0);
  for(let i=0;i<part.v.length;i++)assert.ok(Math.abs(glb.readFloatLE(posStart+i*4)*100-part.v[i])<1e-5,'Web / GLB coordinate mismatch: '+part.key);
  for(let i=0;i<part.f.length;i++)assert.equal(glb.readUInt32LE(indexStart+i*4),part.f[i]);
 }
 console.log('Fuente Blender, anillos, continuidad y 54 geometrías GLB/web sincronizadas; sin animaciones.');
}
