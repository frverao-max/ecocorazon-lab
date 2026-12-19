(async()=>{
 const [heart,vascular,thorax,context,landmarks]=await Promise.all([data('anatomia.json'),data('vasos.json'),data('torax-practica.json'),data('contexto-v2.json'),data('hitos-anatomicos.json')]);
 const app=sceneSetup({target:[0,0,-4],span:45,view:[0,-.02,1]}); // use patient Y as world-up below by rotating presentation, not data
 const group=new THREE.Group(),registration=thoraxRegistration.create(thorax);
 const records=[];const categories={bone:0xf5e9c3,cartilage:0xadc9c0,lung:0xcaa99c,heart:0xd38c85,liver:0xa87658};
 function add(raw,kind){const vertices=raw.v;
 const color=kind==='heart'?(/vena|atrium|right/.test(raw.key)?0x739ebc:/valve/.test(raw.key)?0xffe5b9:categories.heart):categories[kind]||0xc9b9a1;
 const opacity=kind==='lung'?.16:kind==='bone'?.7:kind==='cartilage'?.8:1;
 const mesh=makeMesh(vertices,raw.f,color,opacity);mesh.userData.name=raw.name||raw.key;mesh.userData.kind=kind;group.add(mesh);records.push({mesh,key:raw.key,kind});}
 for(const raw of [...heart,...vascular])add(registration.registerHeart(raw),'heart');for(const raw of thorax.parts)add(raw,raw.kind);if(context.liver)add(registration.registerLiver(context.liver),'liver');
 // Rotate the presentation frame only: patient +Y (head) becomes world +Z.
 group.rotation.x=Math.PI/2;app.scene.add(group);app.view([0,-1,.02]);
 const references=new THREE.Group(),labels=[];group.add(references);
 const apex=V(...landmarks.apex_reference_cm).applyMatrix4(registration.matrix);
 const rings=Object.fromEntries(Object.entries(landmarks.rings).map(([id,ring])=>[id,V(...ring.center_cm).applyMatrix4(registration.matrix)]));
 const names={mitral_valve:'Mitral',tricuspid_valve:'Tricúspide',aortic_valve:'Aórtica',pulmonary_valve:'Pulmonar'};
 for(const [name,point]of [['Ápex',apex],...Object.entries(rings).map(([id,point])=>[names[id],point])]){
   const dot=new THREE.Mesh(new THREE.SphereGeometry(.22,20,12),new THREE.MeshBasicMaterial({color:0xffbf35,depthTest:false}));dot.position.copy(point);dot.renderOrder=8;references.add(dot);
   const tag=document.createElement('span'),line=document.createElement('span');tag.className='tag';line.className='reference-leader';tag.textContent=name;$('stage').append(line,tag);labels.push({tag,dot,line});
 }
 references.visible=false;
 function updateTags(){
  for(const item of labels){item.tag.hidden=item.line.hidden=true;}
  if(!references.visible)return;
  const visible=labels.map(item=>({...item,screen:app.screen(item.dot.getWorldPosition(V()))})).filter(item=>item.screen[2]>=-1&&item.screen[2]<=1).sort((a,b)=>a.screen[1]-b.screen[1]);
  if(!visible.length)return;
  const labelX=Math.min($('stage').clientWidth-110,Math.max(...visible.map(item=>item.screen[0]))+32),maxY=$('stage').clientHeight-24;
  let labelY=Math.min(visible[0].screen[1]-8,maxY-(visible.length-1)*24);
  for(const {tag,line,screen:[x,y]}of visible){labelY=Math.min(maxY,Math.max(labelY,y-9));tag.hidden=line.hidden=false;tag.style.left=labelX+'px';tag.style.top=labelY+'px';
   const dx=labelX-x,dy=labelY+9-y;line.style.left=x+'px';line.style.top=y+'px';line.style.width=Math.hypot(dx,dy)+'px';line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';labelY+=24;
  }
 }
 app.renderer.domElement.addEventListener('pointermove',updateTags);app.renderer.domElement.addEventListener('wheel',updateTags);
 let visible='all',opacity=.7;function update(){for(const {mesh,kind}of records){mesh.visible=visible==='all'||visible===kind||visible==='thorax'&&['bone','cartilage','lung'].includes(kind);if(kind==='bone'){mesh.material.opacity=opacity;mesh.material.transparent=opacity<1;mesh.material.depthWrite=opacity===1;}}app.render();const determinant=registration.matrix.determinant();
 check([['Registro anatómico no reflejado',determinant>0],['Mallas con identificadores únicos',new Set(records.map(r=>r.key)).size===records.length],['Anatomía finita y triangulada',records.every(r=>r.mesh.geometry.index.count%3===0&&r.mesh.geometry.boundingSphere!==null)],['Ápex izquierdo, inferior y anterior a mitral',apex.x>rings.mitral_valve.x&&apex.y<rings.mitral_valve.y&&apex.z>rings.mitral_valve.z],['Ápex proyectado entre referencias de 5.ª y 6.ª costillas',apex.y<thorax.registration.rib5_front_y_cm&&apex.y>thorax.registration.rib6_front_y_cm]]);updateTags();
 status(records.filter(r=>r.mesh.visible).length+' / '+records.length+' estructuras visibles\nUnidades cm · +X izquierda, +Y cabeza, +Z anterior');
 window.lab.snapshot=()=>({visible,opacity,visibleCount:records.filter(r=>r.mesh.visible).length,count:records.length,determinant});}
 for(const r of records)r.mesh.geometry.computeBoundingSphere();
 select('layer','Aislar grupo',[['all','Anatomía completa'],['heart','Corazón y vasos'],['thorax','Tórax y pulmones'],['bone','Huesos'],['cartilage','Cartílagos'],['lung','Pulmones'],['liver','Hígado']],v=>{visible=v;update();const bounds=new THREE.Box3();for(const r of records)if(r.mesh.visible)bounds.union(new THREE.Box3().setFromObject(r.mesh));app.frameBox(bounds);});
 range('bone-opacity','Opacidad ósea',0,1,.05,.7,'',v=>{opacity=v;update();});
 const markerButton=button('Mostrar referencias valvulares y ápex',()=>{references.visible=!references.visible;markerButton.textContent=references.visible?'Ocultar referencias':'Mostrar referencias valvulares y ápex';app.render();updateTags();});
 button('Anterior',()=>{app.view([0,-1,.02]);updateTags();});button('Lateral',()=>{app.view([1,0,.02]);updateTags();});button('Posterior',()=>{app.view([0,1,.02]);updateTags();});
 app.renderer.domElement.addEventListener('click',e=>{const r=app.renderer.domElement.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),app.camera);const hit=ray.intersectObjects(records.filter(r=>r.mesh.visible).map(r=>r.mesh))[0];if(hit)status('Seleccionada: '+hit.object.userData.name+'\nGrupo: '+hit.object.userData.kind);});
 update();app.frameBox(new THREE.Box3().setFromObject(group));finish();
})().catch(e=>{status(e.message);throw e;});
