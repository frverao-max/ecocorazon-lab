(async()=>{
 const [source,fit,own]=await Promise.all([fetch('3d-vh-m-heart.glb').then(r=>{if(!r.ok)throw Error('Atlas no disponible');return r.arrayBuffer();}),fetch('registro-comparativo.json').then(r=>r.json()),data('anatomia.json')]);
 const view=new DataView(source),chunk=view.getUint32(12,true),gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(source,20,chunk))),binaryStart=20+chunk+8;
 const app=sceneSetup({span:24,view:[.25,-1,.12]}),atlas=new THREE.Group(),local=new THREE.Group(),world=new THREE.Group();
 world.add(atlas,local);world.rotation.x=Math.PI/2;app.scene.add(world);
 const M=new THREE.Matrix4().set(...fit.matrix.flat()),records=[],match=new Map(fit.comparisons.map(row=>[row.source_name,row.key]));
 function accessor(id){
  const a=gltf.accessors[id],b=gltf.bufferViews[a.bufferView],components={SCALAR:1,VEC3:3}[a.type],size={5123:2,5125:4,5126:4}[a.componentType];
  if(!components||!size)throw Error('Accessor incompatible con este GLB');
  const start=binaryStart+(b.byteOffset||0)+(a.byteOffset||0),stride=b.byteStride||size*components,values=[];
  for(let i=0;i<a.count;i++)for(let c=0;c<components;c++){const offset=start+i*stride+c*size;values.push(a.componentType===5126?view.getFloat32(offset,true):a.componentType===5123?view.getUint16(offset,true):view.getUint32(offset,true));}
  return values;
 }
 function color(key){return /valve/.test(key)?0xefdbac:/right|medial|posterior/.test(key)?0x6e96b3:/septum/.test(key)?0xca857d:0xcc766d;}
 for(const mesh of gltf.meshes){
  const p=mesh.primitives[0],v=accessor(p.attributes.POSITION),indices=accessor(p.indices),key=match.get(mesh.name)||mesh.name;
  for(let i=0;i<v.length;i+=3){const point=V(v[i]*100,v[i+1]*100,v[i+2]*100).applyMatrix4(M);v[i]=point.x;v[i+1]=point.y;v[i+2]=point.z;}
  const target=makeMesh(v,indices,color(key),1);target.geometry.computeBoundingSphere();atlas.add(target);records.push({target,key,set:'atlas'});
 }
 for(const raw of own.filter(p=>fit.comparisons.some(row=>row.key===p.key))){const target=makeMesh(raw.v,raw.f,0x48aaa3,.60);target.geometry.computeBoundingSphere();local.add(target);records.push({target,key:raw.key,set:'own'});}
 let model='atlas',focus='all';const options=[['all','Todas las estructuras'],...fit.comparisons.map(row=>[row.key,row.key.replaceAll('_',' ')])];
 function render(refit=false){for(const r of records){r.target.visible=(model==='both'||model===r.set)&&(focus==='all'||r.key===focus);if(r.set==='atlas'){r.target.material.opacity=model==='both'?.65:1;r.target.material.transparent=model==='both';r.target.material.depthWrite=model!=='both';}}
  if(refit){const bounds=new THREE.Box3();for(const r of records)if(r.target.visible)bounds.union(new THREE.Box3().setFromObject(r.target));app.frameBox(bounds);}else app.render();
  const row=fit.comparisons.find(row=>row.key===focus);status('Original: '+fit.mesh_count+' mallas independientes\nRMS de centros comparados: '+fit.rms_cm.toFixed(2)+' cm'+(row?'\nResidual de '+focus+': '+row.centre_residual_cm.toFixed(2)+' cm':''));
  check([['GLB v2 y '+fit.mesh_count+' mallas identificadas',view.getUint32(4,true)===2&&atlas.children.length===fit.mesh_count],['Índices y posiciones finitos',records.every(r=>r.target.geometry.index.count%3===0&&Number.isFinite(r.target.geometry.boundingSphere.radius))],['Similitud sin reflexión',M.determinant()>0]]);
 }
 select('model','Modelo visible',[['atlas','Atlas HRA original (registrado)'],['own','Mallas EcoCorazón'],['both','Superposición comparativa']],v=>{model=v;render(true);});
 select('focus','Estructura',options,v=>{focus=v;render(true);});button('Vista anterior',()=>app.view([0,-1,.02]));button('Vista lateral',()=>app.view([1,0,.02]));
 app.view([0,-1,.02]);render(true);finish();
})().catch(e=>{status(e.message);throw e;});
