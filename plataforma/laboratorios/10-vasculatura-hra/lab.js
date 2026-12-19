(async()=>{
 const binary=path=>fetch(path).then(r=>{if(!r.ok)throw Error('Falta '+path);return r.arrayBuffer();});
 const [heartData,vesselData,connections]=await Promise.all([binary('../09-atlas-hra/3d-vh-m-heart.glb'),binary('3d-vh-m-blood-vasculature.glb'),fetch('conexiones.json').then(r=>r.json())]);
 const heart=atlasGlb.read(heartData),vessels=atlasGlb.read(vesselData),app=sceneSetup({span:28,view:[.2,-1,.12]});
 const group=new THREE.Group();group.rotation.x=Math.PI/2;app.scene.add(group);const records=[];
 const proximal=/aortic_arch|ascending_aorta|descending_aorta_a|pulmonary_trunk|pulmonary_artery|pulmonary_vein|superior_vena_cava|inferior_vena_cava_a|coronary|cardiac_vein|brachiocephalic_artery_a|brachiocephalic_vein/i;
 function add(source,kind,name){const raw=source.mesh(name),color=kind==='heart'?(/valve/.test(name)?0xf5dba6:/right|medial|posterior/.test(name)?0x7097b8:0xc77b74):/vein|vena_cava|sinus|pulmonary_artery|pulmonary_trunk/.test(name)?0x629dcc:0xd08a72;
  const mesh=makeMesh(raw.vertices,raw.indices,color,1);mesh.geometry.computeBoundingSphere();group.add(mesh);records.push({mesh,name,kind});}
 for(const m of heart.metadata.meshes)add(heart,'heart',m.name);
 for(const m of vessels.metadata.meshes.filter(m=>proximal.test(m.name)))add(vessels,'vessel',m.name);
 let mode='all',pair=null;
 function update(reframe=false){for(const r of records){r.mesh.visible=mode==='all'||mode===r.kind||(mode==='pair'&&pair&&[pair.heart,pair.vessel].includes(r.name));}
  if(reframe){const bounds=new THREE.Box3();for(const r of records)if(r.mesh.visible)bounds.union(new THREE.Box3().setFromObject(r.mesh));app.frameBox(bounds);}else app.render();
  const count=records.filter(r=>r.mesh.visible).length;
  status(count+' estructuras visibles en el marco original (cm)'+(pair?'\nSeparación mínima vértice a vértice: '+pair.vertex_gap_cm.toFixed(3)+' cm\nCajas envolventes: '+(pair.bounds_overlap?'se superponen':'no se superponen'):''));
  check([['Mallas de ambos atlas en unidades comunes',connections.native_frame&&connections.units==='cm'],['Geometría finita e indexada',records.every(r=>Number.isFinite(r.mesh.geometry.boundingSphere.radius)&&r.mesh.geometry.index.count%3===0)],['Conexiones calculadas sobre ocho pares',connections.pairs.length===8&&connections.pairs.every(p=>p.vertex_gap_cm>=0)]]);
 }
 const layer=select('model','Modelo visible',[['all','Corazón y vasos próximos'],['heart','Solo corazón'],['vessel','Solo vasos'],['pair','Conexión seleccionada']],v=>{mode=v;if(v==='pair'&&!pair)pair=connections.pairs[0];update(true);});
 select('connection','Examinar par',[['all','Ninguno'],...connections.pairs.map((p,i)=>[String(i),p.heart.replace('VH_M_','').replaceAll('_',' ')+' — '+p.vessel.replace('VH_M_','').replaceAll('_',' ')])],v=>{pair=v==='all'?null:connections.pairs[Number(v)];mode=pair?'pair':'all';layer.value=mode;update(true);});
 button('Vista anterior',()=>app.view([0,-1,.02]));button('Vista lateral',()=>app.view([1,0,.02]));app.view([0,-1,.02]);update(true);finish();
})().catch(e=>{status(e.message);throw e;});
