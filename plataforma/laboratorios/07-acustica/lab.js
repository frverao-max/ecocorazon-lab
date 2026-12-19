(async()=>{
 const config=await data('practica-transductor.json'),app=sceneSetup({target:[0,0,-5],span:18,view:[.5,-1,.2]});
 const bone=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,6,48),new THREE.MeshStandardMaterial({color:0xf2e1bd,roughness:.8})),target=new THREE.Mesh(new THREE.SphereGeometry(1.7,48,32),new THREE.MeshStandardMaterial({color:0xcfa28b,roughness:.75}));app.scene.add(bone,target);target.position.set(0,0,-7);
 const W=256,H=240,can=document.createElement('canvas');can.className='screen lab-monitor';can.width=W;can.height=H;$('stage').append(can);const ctx=can.getContext('2d');let spec=config.probes[0],boneX=0,boneDepth=3,strength=.9,enabled=true;
 const fieldRig=new THREE.Group();app.scene.add(fieldRig);let beam=null,depth=12;
 function draw(){bone.position.set(boneX,0,-boneDepth);bone.visible=enabled;
 if(beam){fieldRig.remove(beam);beam.geometry.dispose();beam.material.dispose();}const tris=probeModels.fieldTrianglesCm(spec,depth),vertices=tris.flatMap(t=>t.flatMap(([x,y])=>[x,0,-y])),geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));beam=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0x37b4b7,transparent:true,opacity:.23,side:THREE.DoubleSide,depthWrite:false}));fieldRig.add(beam);
 const edges=[];if(enabled)for(let i=0;i<96;i++){const a=i/96*Math.PI*2,b=(i+1)/96*Math.PI*2;edges.push([[boneX+1.1*Math.cos(a),boneDepth+1.1*Math.sin(a)],[boneX+1.1*Math.cos(b),boneDepth+1.1*Math.sin(b)]]);}
 const f=practiceObjects.field(spec,depth),shadow=acousticTeaching.shadowProfile(edges,spec.kind,f.span),img=ctx.createImageData(W,H);let behind=0,targetCount=0,targetBlocked=0,clearCount=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,d=(y+.5)/H*f.displayDepth,lateral=((x+.5)/W*2-1)*f.span;let value=0;if(f.mask[i]){const ray=acousticTeaching.rayAt(shadow,spec.kind,f.span,lateral,d),radius=Math.hypot(lateral,d-7),boneDist=Math.hypot(lateral-boneX,d-boneDepth);
 let base=32;if(radius<1.7)base=radius>1.53?195:92;if(enabled&&boneDist<1.1)base=boneDist>.94?245:55;
 const blocked=ray.distance>ray.first+.2;if(blocked)behind++;else clearCount++;if(radius<1.7){targetCount++;if(blocked)targetBlocked++;}
 value=acousticTeaching.intensity(base,ray,acousticTeaching.noise(x,y),strength);}
 img.data.set([value,value,value,255],i*4);}
 ctx.putImageData(img,0,0);app.render();const front=acousticTeaching.rayAt(shadow,spec.kind,f.span,0,.1),after=acousticTeaching.rayAt(shadow,spec.kind,f.span,0,7);
 check([['La sombra comienza detrás del primer reflector',!enabled||front.distance<front.first||!Number.isFinite(front.first)],['Retirar el reflector elimina la sombra',enabled||behind===0],['Sin sombra la intensidad base se conserva en promedio',acousticTeaching.intensity(100,{distance:7,first:Infinity},.5,strength)===100],['La atenuación posterior es reversible',acousticTeaching.intensity(100,{distance:7,first:3},.5,strength)<=100]]);
 status('Píxeles posteriores: '+behind+' · sin sombra: '+clearCount+'\nObjetivo bajo sombra: '+(targetCount?100*targetBlocked/targetCount:0).toFixed(1)+'%\nRayo axial: '+(Number.isFinite(after.first)?after.first.toFixed(2)+' cm':'sin reflector'));
 window.lab.snapshot=()=>({boneX,boneDepth,strength,enabled,behind,targetCount,targetBlocked});
 }
 select('probe','Tipo de haz',config.probes.filter(p=>p.kind==='sector'||p.kind==='linear').map(p=>[p.id,p.name]),id=>{spec=config.probes.find(p=>p.id===id);draw();});
 range('bone-x','Desplazar reflector',-6,6,.1,0,' cm',v=>{boneX=v;draw();});range('bone-depth','Profundidad reflector',2,5,.1,3,' cm',v=>{boneDepth=v;draw();});range('shadow','Atenuación posterior relativa',0,1,.05,.9,'',v=>{strength=v;draw();});const toggle=button('Retirar reflector',()=>{enabled=!enabled;toggle.textContent=enabled?'Retirar reflector':'Restaurar reflector';draw();});draw();finish();
})().catch(e=>{status(e.message);throw e;});
