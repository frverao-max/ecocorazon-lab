(async()=>{const config=await data('practica-transductor.json'),app=sceneSetup({target:[0,0,-6],span:38,view:[.7,-1,.4]});
 const rig=new THREE.Group();app.scene.add(rig,new THREE.AxesHelper(5));let spec=config.probes[0],depth=12,angle=0,shape=null;
 function update(){if(shape){rig.remove(shape);shape.geometry.dispose();shape.material.dispose();}const triangles=probeModels.fieldTrianglesCm(spec,depth),points=triangles.flatMap(tri=>tri.flatMap(([x,y])=>[x,0,-y]));const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));shape=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0x19aab2,transparent:true,opacity:.6,side:THREE.DoubleSide}));rig.add(shape);rig.rotation.x=rad(angle);app.render();
 const maxDepth=Math.max(...triangles.flat().map(p=>p[1])),span=Math.max(...triangles.flat().map(p=>Math.abs(p[0])))*2;
 check([['Triángulos finitos',points.every(Number.isFinite)],['Campo contenido en el plano',points.every((v,i)=>i%3!==1||v===0)],['Profundidad y anchura positivas',maxDepth>0&&span>0]]);
 status('Apertura lateral: '+span.toFixed(1)+' cm\nProfundidad axial máxima: '+maxDepth.toFixed(1)+' cm\nAlcance configurado: '+depth.toFixed(1)+' cm');
 window.lab.snapshot=()=>({probe:spec.id,depth,angle,maxDepth,span,triangles:triangles.length});
 }
 select('probe','Tipo de haz',config.probes.map(p=>[p.id,p.name]),id=>{spec=config.probes.find(p=>p.id===id);update();});
 range('depth','Alcance configurado',4,30,.5,depth,' cm',v=>{depth=v;update();});range('tilt','Inclinación',-60,60,1,0,'°',v=>{angle=v;update();});button('Mirar plano del haz',()=>app.view([0,-1,.02]));update();finish();
})().catch(e=>{status(e.message);throw e;});
