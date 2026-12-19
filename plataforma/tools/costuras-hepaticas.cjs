'use strict';
// Auditoría de solo lectura. El puente proporciona los índices exactos que
// se enviarían a Blender. Ninguna pieza de ensayo se devuelve al exportador.
const assert=require('node:assert/strict');
const {Vector3}=require('../vendor/three-inline.js');
const threshold=1e-8; // longitud del producto vectorial, doble área en cm²
function analyse(mesh){
  const {vertices:v,indices:t,outerFaces=Infinity}=mesh;
  const n=v.length/3,edges=new Map(),small=[],twiceArea=[];
  const point=i=>new Vector3().fromArray(v,3*i);
  const edgeKey=(a,b)=>Math.min(a,b)*n+Math.max(a,b);
  const normal=(a,b,c)=>point(b).sub(point(a)).cross(point(c).sub(point(a)));
  let total=0;
  for(let k=0;k<t.length;k+=3){
    const area=normal(t[k],t[k+1],t[k+2]).length();
    total+=area/2;twiceArea.push(area);
    if(area<threshold)small.push(k/3);
    for(let j=0;j<3;j++){
      const a=t[k+j],b=t[k+(j+1)%3],key=edgeKey(a,b);
      if(!edges.has(key))edges.set(key,[]);
      edges.get(key).push({a,b,c:t[k+(j+2)%3],face:k/3});
    }
  }
  const stats={openOuter:0,openInner:0,sameDirection:0,multiple:0,smallOuter:0,smallInner:0};
  for(const k of small)stats[k<outerFaces?'smallOuter':'smallInner']++;
  const border=[],from=new Map();
  for(const list of edges.values()){
    if(list.length>2){stats.multiple++;continue;}
    if(list.length===2){if(list[0].a===list[1].a)stats.sameDirection++;continue;}
    const edge=list[0];
    if(edge.face<outerFaces){stats.openOuter++;continue;}
    stats.openInner++;
    border.push(edge);
    if(!from.has(edge.a))from.set(edge.a,[]);
    from.get(edge.a).push(edge);
  }
  return {stats,border,from,point,normal,edges,edgeKey,total,twiceArea,small};
}
// Admitir solo una cadena de borde en sentido opuesto al lado largo.
// Las proyecciones deben avanzar sin retroceso. No fusionar por distancia.
function oppositeChain(edge,src,tolerance){
  const {a,b}=edge,start=src.point(b),axis=src.point(a).sub(start),length=axis.length();
  if(length<=tolerance)return;
  axis.normalize();
  let origin=b,d=0,maxDeviation=0;
  const chain=[b],used=new Set([edge.face]);
  for(;;){
    let chosen;
    for(const step of src.from.get(origin)??[]){
      if(used.has(step.face))continue;
      const delta=src.point(step.b).sub(start),along=delta.dot(axis);
      if(along<=d||step.b!==a&&along>=length)continue;
      const deviation=delta.addScaledVector(axis,-along).length();
      if(deviation>tolerance)continue;
      if(chosen)return; // bifurcación ambigua
      chosen={step,along,deviation};
    }
    if(!chosen)return;
    const {step,along,deviation}=chosen;
    chain.push(step.b);used.add(step.face);
    maxDeviation=Math.max(maxDeviation,deviation);
    if(step.b===a)return chain.length>2?{vertices:chain.reverse(),maxDeviation,used}:undefined;
    origin=step.b;d=along;
  }
}
function trial(id,mesh,audit,tolerance=2e-6,detail=false){
  const src=analyse(mesh),before=audit(mesh);
  const indices=Array.from(mesh.indices),occupied=new Set(),reserved=new Set(),changes=[];
  let split=0,maxDrift=0;
  for(const edge of src.border){
    const {a,b,c,face}=edge;
    if(occupied.has(face)||src.twiceArea[face]<threshold)continue;
    const candidate=oppositeChain(edge,src,tolerance);
    if(!candidate||[...candidate.used].some(f=>occupied.has(f)))continue;
    const nodes=candidate.vertices,spokes=nodes.slice(1,-1).map(i=>src.edgeKey(i,c));
    if(nodes.includes(c)||spokes.some(k=>src.edges.has(k)||reserved.has(k)))continue;
    const original=src.normal(a,b,c),add=[];
    let area=0;
    for(let i=1;i<nodes.length;i++){
      const piece=[nodes[i-1],nodes[i],c],cross=src.normal(...piece);
      if(cross.length()<threshold||cross.dot(original)<=0){add.length=0;break;}
      add.push(piece);area+=cross.length();
    }
    if(!add.length||Math.abs(area-original.length())>1e-6*original.length())continue;
    for(const f of candidate.used)occupied.add(f);
    for(const k of spokes)reserved.add(k);
    for(let i=0;i<3;i++)indices[3*face+i]=add[0][i];
    for(const part of add.slice(1))indices.push(...part);
    maxDrift=Math.max(maxDrift,candidate.maxDeviation);
    changes.push({face,edge:[a,b],inserted:nodes.slice(1,-1),firstNewFace:indices.length/3-add.length+1});
    split+=nodes.length;
  }
  const sample={...mesh,indices:Uint32Array.from(indices)};
  const after=audit(sample),dst=analyse(sample);
  for(const name of ['components','vertices','degenerate'])assert.equal(after[name],before[name],id+' · '+name);
  for(const name of ['openOuter','multiple','sameDirection'])assert.equal(dst.stats[name],src.stats[name],id+' · '+name);
  assert.equal(before.errors-after.errors,split);
  assert.equal(src.stats.openInner-dst.stats.openInner,split);
  assert.deepEqual(dst.small,src.small);
  assert.ok(Math.abs(dst.total-src.total)<=Math.max(1,src.total)*1e-6);
  if(mesh.outerFaces)assert.deepEqual(sample.indices.subarray(0,3*mesh.outerFaces),mesh.indices.subarray(0,3*mesh.outerFaces));
  return {id,before:src.stats,after:dst.stats,components:before.components,
    dividedFaces:changes.length,addedFaces:after.triangles-before.triangles,
    removedOpenEdges:split,maxDriftCm:maxDrift,areaDeltaCm2:dst.total-src.total,
    ...(detail?{changes,smallFaces:src.small}:{})};
}

// Diagnóstico independiente del hígado fuente. Los índices del informe siguen
// apuntando a la referencia, incluso después de compactar la copia de prueba.
function repeatedFaces(t){
  const bySet=new Map(),pairs=[];
  for(let k=0;k<t.length;k+=3){
    const ids=[t[k],t[k+1],t[k+2]],low=ids.indexOf(Math.min(...ids));
    const next=ids[(low+1)%3],key=ids.sort((a,b)=>a-b).join(',');
    if(!bySet.has(key))bySet.set(key,[]);
    bySet.get(key).push({face:k/3,next});
  }
  for(const list of bySet.values()){
    if(list.length===2&&list[0].next!==list[1].next)pairs.push(list.map(x=>x.face));
  }
  return pairs;
}
// Aunque cada arista tenga dos usos opuestos, dos hojas pueden tocarse en
// un vértice. Alrededor de cada punto exigir un único ciclo de vecinos.
function brokenLinks(indices,n){
  const links=Array.from({length:n},()=>new Map()),bad=new Set();
  for(let k=0;k<indices.length;k+=3)for(let i=0;i<3;i++){
    const a=indices[k+i],b=indices[k+(i+1)%3],c=indices[k+(i+2)%3];
    if(links[a].has(b))bad.add(a);
    links[a].set(b,c);
  }
  links.forEach((next,id)=>{
    const start=next.keys().next().value,seen=new Set();
    let v=start;
    while(next.has(v)&&!seen.has(v)){seen.add(v);v=next.get(v);}
    if(!seen.size||seen.size!==next.size||v!==start)bad.add(id);
  });
  return [...bad].sort((a,b)=>a-b);
}
function sourceTrial(mesh,audit,detail){
  const {vertices:v,indices:t}=mesh,src=analyse(mesh),initial=audit(mesh);
  const pairs=repeatedFaces(t),omit=new Set(pairs.flat());
  const multiple=[...src.edges.values()].filter(group=>group.length>2);
  const support=multiple.map(group=>({
    edge:[group[0].a,group[0].b],faces:group.map(e=>e.face),
    usesAfterPairs:group.filter(e=>!omit.has(e.face)).length
  }));
  const residual=support.filter(e=>e.usesAfterPairs>2);
  function test(){
    const used=new Set(),unused=[],remap=new Map(),positions=[],faces=[];
    for(let k=0;k<t.length;k++)if(!omit.has(Math.floor(k/3)))used.add(t[k]);
    for(let i=0;i<v.length/3;i++){
      if(!used.has(i)){unused.push(i);continue;}
      remap.set(i,remap.size);positions.push(v[3*i],v[3*i+1],v[3*i+2]);
    }
    for(let k=0;k<t.length;k++)if(!omit.has(Math.floor(k/3)))faces.push(remap.get(t[k]));
    const copy={vertices:Float64Array.from(positions),indices:Uint32Array.from(faces)};
    const check=audit(copy),dst=analyse(copy),original=[...remap.keys()];
    const links=brokenLinks(copy.indices,original.length).map(i=>original[i]);
    assert.equal(check.components,initial.components);
    assert.equal(check.degenerate,initial.degenerate);
    for(const key of ['openOuter','sameDirection'])assert.equal(dst.stats[key],src.stats[key]);
    assert.equal(check.triangles+omit.size,initial.triangles);
    return {...check,unreferenced:unused.length,areaRemovedCm2:src.total-dst.total,
      invalidVertexLinks:links.length,...(detail?{unused,links}:{})};
  }
  const afterPairs=test();
  assert.equal(afterPairs.signedVolumeCm3,initial.signedVolumeCm3);
  assert.equal(afterPairs.errors,residual.length);
  // Ensayo localizado, sin búsqueda ni supresión automática de otros islotes.
  // En esta referencia las dos aristas residuales pertenecen a un tetraedro.
  const shell=[1061,1062,1063,1064],corners=[848,849,850,851];
  const shellIndices=shell.flatMap(i=>Array.from(t.subarray(i*3,i*3+3)));
  assert.deepEqual([...new Set(shellIndices)].sort((a,b)=>a-b),corners,'Cambió el parche hepático. Revisar la procedencia.');
  assert.ok(shell.every(i=>!omit.has(i)));
  assert.equal(residual.length,2);
  for(const {faces,usesAfterPairs} of residual){
    assert.equal(usesAfterPairs,4);
    assert.equal(faces.filter(i=>shell.includes(i)).length,2);
  }
  const cell={vertices:Float64Array.from(corners.flatMap(i=>src.point(i).toArray())),
    indices:Uint32Array.from(shellIndices,i=>corners.indexOf(i))};
  const check=audit(cell);
  assert.equal(check.errors,0);assert.equal(check.degenerate,0);
  assert.equal(check.euler,2);assert.deepEqual(brokenLinks(cell.indices,4),[]);
  for(const i of shell)omit.add(i);
  const withoutCell=test();
  assert.equal(withoutCell.errors,0);
  assert.equal(withoutCell.euler,2);
  assert.equal(withoutCell.invalidVertexLinks,0);
  assert.equal(withoutCell.components,1);
  assert.ok(Math.abs(initial.signedVolumeCm3-withoutCell.signedVolumeCm3-check.signedVolumeCm3)<2e-5);
  return {scope:'Dos hipótesis en memoria. Sin cambiar la fuente ni los segmentos.',
    oppositePairs:pairs.length,retiredEdges:support.filter(e=>e.usesAfterPairs===0).length,
    normalizedEdges:support.filter(e=>e.usesAfterPairs===2).length,
    afterPairs,residual,cell:{faces:shell,vertices:corners,signedVolumeCm3:check.signedVolumeCm3},
    withoutCell,...(detail?{pairs,support}:{})};
}

// Casos discriminantes pequeños para detectar soldaduras accidentales.
function verify(audit){
  assert.deepEqual(repeatedFaces([0,1,2,1,0,2]),[[0,1]]);
  assert.deepEqual(repeatedFaces([0,1,2,1,2,0]),[]);
  assert.deepEqual(repeatedFaces([0,1,2,1,0,2,0,2,1]),[]);
  const tetra=[0,1,2,0,2,3,0,3,1,1,3,2];
  assert.deepEqual(brokenLinks(tetra,4),[]);
  assert.deepEqual(brokenLinks([...tetra,...tetra.map(i=>i?i+3:0)],7),[0]);
  function sample(delta=0,outerFaces=0,flipped=false){
    const vertices=Float32Array.from([0,0,0,2,0,0,0,1,0,1,0,delta,0,-1,0]);
    const indices=Uint32Array.from(flipped?[0,1,2,3,1,4,0,3,4]:[0,1,2,1,3,4,3,0,4]);
    const original=indices.slice();
    const result=trial('banco', {vertices,indices,outerFaces},audit);
    assert.deepEqual(indices,original);
    return result;
  }
  const aligned=sample();
  assert.equal(aligned.removedOpenEdges,3);
  assert.equal(aligned.addedFaces,1);
  assert.equal(aligned.maxDriftCm,0);
  for(const other of [sample(1e-4),sample(0,1),sample(0,0,true)])assert.equal(other.dividedFaces,0);
}
function create(liver,audit,detail){
  verify(audit);
  const tolerance=2e-6;
  const reference=analyse(liver).stats,referenceTrial=sourceTrial(liver,audit,detail);
  const segments=[];
  function add(id,mesh){segments.push(trial(id,mesh,audit,tolerance,detail));}
  function report(){
    assert.equal(segments.length,9);
    const sum=get=>segments.reduce((n,item)=>n+get(item),0);
    const totals={};
    for(const key of ['before','after']){
      const stats={};
      for(const field of Object.keys(reference))stats[field]=sum(piece=>piece[key][field]);
      totals[key]={...stats,errors:stats.openOuter+stats.openInner+stats.sameDirection+stats.multiple};
    }
    return {scope:'Ensayo temporal. Sin escribir mallas ni exportar a Blender.',toleranceCm:tolerance,
      reference,referenceTrial,totals,dividedFaces:sum(r=>r.dividedFaces),addedFaces:sum(r=>r.addedFaces),
      maxDriftCm:Math.max(...segments.map(r=>r.maxDriftCm)),segments};
  }
  return {add,report};
}
// Comparación opcional. Se llama solo desde el puente de ensayo. Las mallas
// alternativas conservan índices nativos para aislar el efecto de retirar caras.
function compareCuts(ref,{context,model,heart,thorax,D,frames,samples,detail,oblique=false}){
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
  const base=path.resolve(__dirname,'../laboratorios');
  const sources={};
  function load(file){
    const data=fs.readFileSync(path.resolve(base,file));
    sources[file]=require('node:crypto').createHash('sha256').update(data).digest('hex');
    return data.toString('utf8');
  }
  for(const file of ['11-secciones-hra/integracion-motores.js','12-fisica-acustica/fisica.js',
    '13-motor-bmode/motor.js','../src/compresion-practica.js','19-drenaje-hepatico/contacto.js',
    '19-drenaje-hepatico/cortes.js'])vm.runInContext(load(file),context,{filename:file});
  const {C,K,B}=vm.runInContext('({C:hepaticSections,K:hepaticSkin,B:bmodeEngine})',context);
  const practice=JSON.parse(load('../data/practica-transductor.json'));
  const angle=practice.probes.find(p=>p.id==='sector-adult').sector;
  const skin=K.create(model,heart,thorax,practice),field=D.create(heart);
  const mesh=model.liver,t=mesh.indices;
  const pairs=repeatedFaces(t).flat(),shell=ref.cell.faces;
  const filtered=removed=>{
    const skip=new Set(removed);
    const indices=t.filter((_,i)=>!skip.has(Math.floor(i/3)));
    assert.equal(indices.length,t.length-3*skip.size);
    return {...mesh,indices};
  };
  const variants=[mesh,filtered(pairs),filtered([...pairs,...shell])];
  const living={...model},targets=['surface','ra'].map(id=>{
    const input=model[id].vertices,out=new Float32Array(input.length);
    living[id]={...model[id],vertices:out};
    return {data:field.prepare(input,id==='surface'),out};
  });
  // El control atraviesa la zona del tetraedro. Se usa el paso del selector
  // real. En los otros cuatro planos el apoyo se conserva entre fotogramas.
  const target=new Vector3();
  for(const i of ref.cell.vertices)target.add(new Vector3().fromArray(mesh.vertices,3*i));
  target.multiplyScalar(1/ref.cell.vertices.length);
  const diff=(a,b,stride=1)=>{
    assert.equal(a.length,b.length);
    let changed=0;
    for(let i=0;i<a.length;i+=stride)if(a[i]!==b[i])changed++;
    return changed;
  };
  const runs=[],anchors=new Map();
  const tilts=oblique?[-5,0,5]:[0];
  const views=oblique?['junction','sagittal']:['junction','sagittal','transverse','portal','cell','cellFull'];
  for(const name of views)for(const tilt of tilts){
    const control=name==='cell'||name==='cellFull',preview=name!=='cellFull';
    const key=control?'portal':name,rows=[];
    let maxDriftCm=0;
    for(const i of samples){
      const state=D.state(i*36/frames,i*7/frames);
      field.set(state);
      for(const item of targets)field.apply(item.data,item.out,state);
      const plane=slide=>C.plane(key,slide,tilt,-1,null,field,angle);
      const rest=plane(0);
      const slide=control?Math.round(20*target.clone().add(field.shift).sub(rest.origin).dot(rest.n))/20:0;
      assert.ok(Math.abs(slide)<=5);
      const p=skin.attach(slide?plane(slide):rest,slide,.6);
      if(oblique){
        if(!anchors.has(key))anchors.set(key,p.origin.clone());
        maxDriftCm=Math.max(maxDriftCm,p.origin.distanceTo(anchors.get(key)));
        assert.ok(maxDriftCm<1e-9,'Se desplazó el apoyo en '+key);
        const measured=Math.atan2(p.d.dot(p.restN),p.d.dot(p.restD))*180/Math.PI;
        assert.ok(Math.abs(measured-tilt)<1e-9,'Inclinación incorrecta en '+key);
      }
      let gates;
      const results=variants.map(liver=>{
        const cut=C.cut({...living,liver},p,field);
        if(oblique){
          const mask=key==='sagittal'?C.poolMask(cut,p,528,360):null;
          const sample=D.traceSample(p,cut,key,mask,528,360);
          if(gates)assert.deepEqual(sample,gates,'Cambió el trazado al ensayar la malla hepática');
          else gates=sample;
        }
        const scan=C.ultrasound(cut,p,preview);
        assert.equal(scan.width,preview?264:528);assert.equal(scan.height,preview?180:360);
        const mask=B.rasterize([{material:'muscle',loops:cut.liver.loops}],scan.width,scan.height,p.width/2,p.depth,'unassigned').grid;
        for(let y=0;y<scan.height;y++)for(let x=0;x<scan.width;x++){
          if(!C.inField(p,((x+.5)/scan.width-.5)*p.width,(y+.5)/scan.height*p.depth))mask[y*scan.width+x]=B.ids.unassigned;
        }
        return {edges:cut.liver.edges.length,loops:cut.liver.loops.length,mask,pixels:scan.pixels,
          materials:scan.raster.grid,interfaces:scan.raster.interfaceGrid,hash:scan.hash};
      });
      const row={frame:i+1,slideCm:slide,edges:results.map(x=>x.edges),loops:results.map(x=>x.loops),
        hashes:results.map(x=>x.hash),differences:[]};
      if(oblique)row.trace=D.traceStatus(gates);
      for(const [a,b] of [[0,1],[1,2],[0,2]]){
        const x=results[a],y=results[b];
        const material=diff(x.materials,y.materials),interfaces=diff(x.interfaces,y.interfaces);
        const bmode=diff(x.pixels,y.pixels,4);
        if(!material&&!interfaces)assert.equal(bmode,0,'El modo B cambió con la misma entrada acústica');
        row.differences.push({mask:diff(x.mask,y.mask),material,interfaces,bmode});
      }
      rows.push(row);
    }
    const {frame,...first}=rows[0],{frame:lastFrame,...last}=rows.at(-1);
    assert.equal(frame,1);assert.equal(lastFrame,frames+1);
    assert.deepEqual(first,last,'No se reproduce el primer corte al cerrar el ciclo en '+name);
    const summarize=(a,b,k)=>{
      const count=predicate=>rows.filter(predicate).length;
      const max=field=>Math.max(...rows.map(r=>r.differences[k][field]));
      return {edgesChanged:count(r=>r.edges[a]!==r.edges[b]),loopsChanged:count(r=>r.loops[a]!==r.loops[b]),
        maskChanged:count(r=>r.differences[k].mask>0),maxMaskPixels:max('mask'),
        maxMaterialCells:max('material'),maxInterfaceCells:max('interfaces'),
        bmodeChanged:count(r=>r.differences[k].bmode>0),maxBmodePixels:max('bmode')};
    };
    if(control)assert.ok(rows.every(r=>r.edges[1]>r.edges[2]),'El control no atravesó el tetraedro');
    const traceCounts={};
    if(oblique)for(const {trace} of rows)traceCounts[trace]=(traceCounts[trace]??0)+1;
    runs.push({name,...(oblique?{tiltDeg:tilt,maxDriftCm,traceCounts}:{}),dimensions:preview?[264,180]:[528,360],pairs:summarize(0,1,0),cell:summarize(1,2,1),both:summarize(0,2,2),...(detail?{rows}:{})});
  }
  return {scope:oblique?'Barrido de inclinación con apoyo fijo por ventana. Trazado en 528 × 360 y modo B de previsualización.':
      'Cortes pareados en memoria. Los controles cell y cellFull ajustan el desplazamiento en cada fase.',
    frames:samples.map(i=>i+1),sectorDeg:angle,compression:.6,tiltDeg:oblique?tilts:0,sources,runs};
}
module.exports={create,compareCuts};
