(async()=>{
 const config=await data('practica-transductor.json'),app=sceneSetup({span:30,view:[.8,-1,.65]});
 const rig=new THREE.Group();app.scene.add(rig,new THREE.AxesHelper(4));const pivot=new THREE.Mesh(new THREE.SphereGeometry(.12,20,12),new THREE.MeshStandardMaterial({color:0xffb000}));app.scene.add(pivot);
 const origin=V(),rotation=new THREE.Quaternion();let model=null,spec=config.probes[0],lastPivotError=0,lastPlaneError=0;
 const matrix=()=>probeKinematics.transform(origin,rotation);
 function draw(){rig.position.copy(origin);rig.quaternion.copy(rotation);rig.updateMatrixWorld(true);pivot.position.copy(origin);app.render();
 const basis=probeKinematics.basis(rotation);check([['Pivote coincide con la cara acústica',lastPivotError<1e-9],['Cuaternión unitario',Math.abs(rotation.length()-1)<1e-9],['Ejes del haz ortogonales',Math.abs(basis.normal.dot(basis.forward))<1e-9&&Math.abs(basis.horizontal.dot(basis.forward))<1e-9],['Invariante de la última maniobra',lastPlaneError<1e-8]]);
 status('Apoyo: '+origin.toArray().map(n=>n.toFixed(2)).join(', ')+' cm\n'+spec.name+' · '+spec.frequency.join('–')+' MHz');
 window.lab.snapshot=()=>({origin:origin.toArray(),rotation:rotation.toArray(),axis:basis.forward.toArray(),normal:basis.normal.toArray(),lastPivotError,lastPlaneError,probe:spec.id});
 }
 function build(){if(model){rig.remove(model.group);model.dispose();}model=probeModels.build(spec);model.group.scale.setScalar(4.8);model.beam.visible=false;rig.add(model.group);draw();}
 select('probe','Transductor',config.probes.map(p=>[p.id,p.name]),id=>{spec=config.probes.find(p=>p.id===id);build();});
 const movementControls={};
 for(const [id,axis,label]of [['x',0,'Slide X'],['y',1,'Slide Y']])movementControls[id]=range(id,label,-5,5,.1,0,' cm',v=>{origin.setComponent(axis,v);lastPivotError=0;draw();});
 for(const [id,axis,label,valid]of [['rotate',V(0,0,1),'Rotate',V(0,0,-1)],['tilt',V(1,0,0),'Tilt',V(1,0,0)],['rock',V(0,1,0),'Rock',V(0,1,0)]]){let prev=0;movementControls[id]=range(id,label,-180,180,1,0,'°',v=>{const before=origin.clone(),invariant=valid.clone().applyQuaternion(rotation);rotation.copy(probeKinematics.rotate(rotation,axis,v-prev));prev=v;lastPivotError=origin.distanceTo(before);lastPlaneError=invariant.distanceTo(valid.clone().applyQuaternion(rotation));draw();});}
 const tool=select('gesture','Arrastre directo',[['orbit','Órbita de cámara'],['slide','Q · Slide'],['rotate','W · Rotate'],['tilt','E · Tilt'],['rock','R · Rock']],mode=>app.dragMode(mode==='orbit'?null:(dx,dy)=>{if(mode==='slide'){movementControls.x.set(origin.x+dx*.025);movementControls.y.set(origin.y-dy*.025);}else{const c=movementControls[mode];c.set(c.value+(mode==='tilt'?dy:dx)*.4);}}));
 document.addEventListener('keydown',event=>{if(['INPUT','SELECT','BUTTON'].includes(event.target.tagName))return;const mode={q:'slide',w:'rotate',e:'tilt',r:'rock',o:'orbit'}[event.key.toLowerCase()];if(mode){tool.value=mode;tool.dispatchEvent(new Event('change'));}});
 button('Vista frontal',()=>app.view([0,-1,.05]));button('Vista oblicua',()=>app.view([.8,-1,.65]));build();finish();
})().catch(e=>{status(e.message);throw e;});
