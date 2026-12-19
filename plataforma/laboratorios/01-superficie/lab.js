const app=sceneSetup({span:23,view:[.65,-1,.8]});
const g=new THREE.Group(),geometry=new THREE.PlaneGeometry(18,14,36,28),rest=geometry.attributes.position.array.slice();
const pad=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:0x94b8ad,side:THREE.DoubleSide,roughness:.85,transparent:true,opacity:.78}));g.add(pad);
const gridVertices=[];for(let x=-9;x<=9;x+=2)for(let y=-7;y<7;y+=.5)gridVertices.push(x,y,.02,x,y+.5,.02);
for(let y=-7;y<=7;y+=2)for(let x=-9;x<9;x+=.5)gridVertices.push(x,y,.02,x+.5,y,.02);
const gridGeometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(gridVertices,3));
const wire=new THREE.LineSegments(gridGeometry,new THREE.LineBasicMaterial({color:0x395e5c,transparent:true,opacity:.64}));g.add(wire);
const centre=new THREE.Mesh(new THREE.SphereGeometry(.18,16,12),new THREE.MeshStandardMaterial({color:0xffe4a4}));g.add(centre);app.scene.add(g,new THREE.AxesHelper(6));
let locked=false,offset=V(),angles=V(),scale=1,load=0;
const config={indentation_cm:.5,footprint_cm:2.7,depth_decay_cm:10};
const physics=practiceCompression.create(config);
function update(){g.position.copy(offset);g.rotation.set(rad(angles.x),rad(angles.y),rad(angles.z));g.scale.setScalar(scale);const p=geometry.attributes.position;
 for(let i=0;i<p.count;i++){const x=rest[i*3],y=rest[i*3+1];p.setZ(i,-physics.indentation({enabled:true,load,x:0,y:0},x,y));}p.needsUpdate=true;geometry.computeVertexNormals();const grid=gridGeometry.attributes.position;for(let i=0;i<grid.count;i++)grid.setZ(i,.02-physics.indentation({enabled:true,load,x:0,y:0},grid.getX(i),grid.getY(i)));grid.needsUpdate=true;g.updateMatrixWorld(true);
 const point=V(3,2,0),round=point.clone().applyMatrix4(g.matrixWorld).applyMatrix4(g.matrixWorld.clone().invert()),mid=physics.indentation({enabled:true,load,x:0,y:0},0,0),outer=physics.indentation({enabled:true,load,x:0,y:0},9,7);
 app.render();check([['Transformación invertible',point.distanceTo(round)<1e-8],['Centro fijo en coordenadas locales',centre.position.length()<1e-9],['Depresión local reversible y decreciente',mid>=outer&&mid>=0&&mid<=.5]]);
 status('Centro mundial: '+g.position.toArray().map(n=>n.toFixed(1)).join(', ')+' cm\nDepresión central: '+mid.toFixed(2)+' cm (modelo cualitativo)');
 window.lab.snapshot=()=>({position:offset.toArray(),angles:angles.toArray(),scale,load,mid,outer,locked});
}
const edits=[];for(const [i,name]of ['X','Y','Z'].entries()){edits.push(range('position-'+i,'Traslación '+name,-7,7,.1,0,' cm',v=>{offset.setComponent(i,v);update();}));}
for(const [i,name]of ['X','Y','Z'].entries()){edits.push(range('angle-'+i,'Giro '+name,-180,180,1,0,'°',v=>{angles.setComponent(i,v);update();}));}
edits.push(range('scale','Escala uniforme',.6,1.6,.05,1,'×',v=>{scale=v;update();}));
range('load','Carga central relativa',0,1,.05,0,'',v=>{load=v;update();});
select('drag-mode','Arrastre directo',[['orbit','Órbita de cámara'],['move','Trasladar superficie'],['rotate','Girar superficie'],['scale','Escalar superficie']],mode=>app.dragMode(mode==='orbit'?null:(dx,dy)=>{if(locked)return;if(mode==='move'){edits[0].set(offset.x+dx*.03);edits[1].set(offset.y-dy*.03);}else if(mode==='rotate'){edits[3].set(angles.x+dy*.4);edits[5].set(angles.z+dx*.4);}else edits[6].set(scale*Math.exp((dx-dy)*.004));}));
const lock=button('Fijar superficie',()=>{locked=!locked;for(const e of edits)e.input.disabled=locked;lock.textContent=locked?'Editar superficie':'Fijar superficie';update();});
button('Vista superior',()=>app.view([0,-.01,1]));button('Vista oblicua',()=>app.view([.65,-1,.8]));update();finish();
