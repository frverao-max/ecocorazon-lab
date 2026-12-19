const controls=[
 ['probe-size','Tamaño de sonda','×',.6,4,1.6,.1],
 ['position-x','Posición libre · derecha ↔ izquierda',' cm',-25,25,0,.1],
 ['position-y','Posición libre · pies ↔ cabeza',' cm',-25,25,0,.1],
 ['position-z','Posición libre · posterior ↔ anterior',' cm',-25,25,0,.1],
 ['roll','Rotación de la marca','°',-180,180,0,.5],['tilt','Inclinación · tilt','°',-45,45,0,.5],
 ['sweep','Balanceo · rocking','°',-45,45,0,.5],
 ['slide-cranial','Deslizar · pies ↔ cabeza',' cm',-7,7,0,.1],
 ['slide-lateral','Deslizar · derecha ↔ izquierda del paciente',' cm',-7,7,0,.1],
 ['depth','Profundidad',' cm',8,32,22,.5],['angle','Apertura','°',35,115,85,1],
];
const sliderGroups=new Map();
for(const [key,title,opened] of [['angles','Orientar sonda',true],['position','Mover sonda',false],['beam','Ajustar imagen',false]]){
 const section=document.createElement('details'),summary=document.createElement('summary');section.className='slider-group';section.open=opened;summary.textContent=title;section.append(summary);el('sliders').append(section);sliderGroups.set(key,section);
}
for(const [id,name,unit,min,max,initial,step] of controls){
  const label=document.createElement('label');label.className='range';
  const out=document.createElement('output');out.id=id+'-out';
  const input=document.createElement('input');
  Object.assign(input,{id,type:'range',min,max,step,value:initial});
  label.append(name,out,input);if(id==='probe-size'){label.replaceChildren(input,out);el('probe-size-slot').append(label);input.oninput=schedule;continue;}sliderGroups.get(['roll','tilt','sweep'].includes(id)?'angles':['depth','angle'].includes(id)?'beam':'position').append(label);
  input.oninput=schedule;
}
for(const p of presets)el('views').add(new Option(p.name,p.id));
el('views').value='plax';
const groups=new Map();
for(const p of parts){
  if(p.key==='liver'){p.check={checked:true};continue;}
  if(!groups.has(p.group)){
    const details=document.createElement('details');
    const title=document.createElement('summary');title.textContent=p.group;
    const buttons=document.createElement('div');buttons.className='group-actions';
    for(const [label,state] of [['Mostrar',true],['Ocultar',false]]) {
      const button=document.createElement('button');button.textContent=label;button.dataset.helpTitle=label+' '+p.group;button.dataset.help=(state?'Muestra':'Oculta')+' todas las estructuras de este grupo en el visor.';
      button.onclick=()=>{for(const part of groups.get(p.group).items){part.check.checked=state;part.visible=state}schedule()};
      buttons.append(button);
    }
    details.append(title,buttons);el('pieces').append(details);
    groups.set(p.group,{details,items:[]});
  }
  const group=groups.get(p.group);group.items.push(p);
  const label=document.createElement('label'), color=document.createElement('i');
  p.check=document.createElement('input');p.check.type='checkbox';p.check.checked=p.visible;p.check.dataset.helpTitle=p.name;p.check.dataset.help='Muestra u oculta '+p.name+' en el modelo educativo.';
  p.check.onchange=()=>{p.visible=p.check.checked;schedule()};
  color.style.background='#'+p.color;
  label.append(p.check,color,p.name);group.details.append(label);
}
function frame(){
  const view=presets.find(p=>p.id===el('views').value);
  const origin=vec(view.origin), target=vec(view.target);
  const forward=target.clone().sub(origin).normalize();
  let normal;
  if(view.through){
    const anchor=vec(view.through), cross=vec(view.cross);
    normal=cross.sub(anchor).cross(target.clone().sub(anchor)).normalize();
    origin.addScaledVector(normal,-origin.clone().sub(anchor).dot(normal));
    forward.copy(target).sub(origin).normalize();
  }else normal=forward.clone().cross(vec(view.cross).sub(origin)).normalize();
  const side=normal.clone().cross(forward).normalize();
  const markerToward=view.marker?vec(view.marker):view.id==='plax'?V(-1,1,0):V(1,0,0);
  if(side.dot(markerToward)<0){side.negate();normal.negate()}
  const slide=V(+el('slide-lateral').value,+el('slide-cranial').value,0);
  origin.add(slide).add(V(+el('position-x').value,+el('position-y').value,+el('position-z').value));
  // Rotation establishes the local marker axis before tilt and rocking.
  side.applyAxisAngle(forward,radians(+el('roll').value));
  normal.crossVectors(forward,side).normalize();
  forward.applyAxisAngle(side,radians(+el('tilt').value));
  normal.crossVectors(forward,side).normalize();
  forward.applyAxisAngle(normal,radians(+el('sweep').value));
  side.crossVectors(normal,forward).normalize();
  normal.crossVectors(forward,side).normalize();
  return {view,origin,slide,forward,side,normal,depth:+el('depth').value,angle:radians(+el('angle').value)/2};
}
function drawFan({origin,forward,side,depth,angle,normal}){
  const arc=[];
  for(let i=0;i<=48;i++){
    const a=-angle+2*angle*i/48;
    arc.push(origin.clone().addScaledVector(side,depth*Math.sin(a)).addScaledVector(forward,depth*Math.cos(a)));
  }
  const surface=[];
  for(let i=1;i<arc.length;i++)surface.push(...origin.toArray(),...arc[i-1].toArray(),...arc[i].toArray());
  fan.geometry.dispose();fan.geometry=new THREE.BufferGeometry();
  fan.geometry.setAttribute('position',new THREE.Float32BufferAttribute(surface,3));
  rim.geometry.dispose();rim.geometry=new THREE.BufferGeometry().setFromPoints([origin,...arc]);
  for(const [i,edge] of thicknessEdges.entries()){
    const sign=i===0?1:-1;
    const boundary=[];
    const offset=d=>sign*(.22+.72*(d/depth-.45)**2);
    for(let j=0;j<=12;j++){
      const d=depth*j/12;
      const direction=forward.clone().multiplyScalar(Math.cos(angle)).addScaledVector(side,-Math.sin(angle));
      boundary.push(origin.clone().addScaledVector(direction,d).addScaledVector(normal,offset(d)));
    }
    for(const p of arc.slice(1))boundary.push(p.clone().addScaledVector(normal,offset(depth)));
    for(let j=11;j>=1;j--){
      const d=depth*j/12;
      const direction=forward.clone().multiplyScalar(Math.cos(angle)).addScaledVector(side,Math.sin(angle));
      boundary.push(origin.clone().addScaledVector(direction,d).addScaledVector(normal,offset(d)));
    }
    edge.geometry.dispose();
    edge.geometry=new THREE.BufferGeometry().setFromPoints(boundary);
    edge.visible=el('beam-thickness').checked;
  }
  const size=+el('probe-size').value;
  probe.scale.setScalar(size);handle.scale.set(1.6*size,size,.65*size);indexDot.scale.setScalar(size);
  probe.position.copy(origin);
  handle.position.copy(origin).addScaledVector(forward,-.73*size);
  handle.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,forward,normal.clone().negate()));
  indexDot.position.copy(origin).addScaledVector(side,.46*size).addScaledVector(forward,-.22*size);
}
let clippingSide=1,clippingInitialized=false;
function updateClipping({normal,origin},viewCamera=camera){
  if(!alignSection&&!el('clip').checked){clippingInitialized=false;return;}
  // Choose the half once and keep its sign attached to the probe. Crossing
  // the camera-facing hemisphere must not swap the retained anatomical half.
  if(!clippingInitialized){
    clippingSide=normal.dot(viewCamera.position.clone().sub(origin))>0?-1:1;
    clippingInitialized=true;
  }
  cuttingPlane.setFromNormalAndCoplanarPoint(normal.clone().multiplyScalar(clippingSide),origin);
}
function showPieces(f){
  const isolate=el('isolate-slice').checked, thickness=+el('thickness').value;
  const split=+el('split').value, explode=+el('explode').value;
  el('export-slice').disabled=!isolate;
  el('thickness-value').textContent=thickness+' cm';
  fan.visible=rim.visible=el('show-fan').checked;
  fan.material.opacity=isolate ? .065 : .16;
  for(const p of parts){
    const visible=p.key==='liver'?el('show-liver').checked:visibleInView(p,f.view);
    p.mesh.visible=visible&&split===0&&!isolate;
    p.slab.visible=visible&&isolate;
    const upper=f.origin.clone().addScaledVector(f.normal,thickness/2);
    const lower=f.origin.clone().addScaledVector(f.normal,-thickness/2);
    p.slab.material.clippingPlanes[0].setFromNormalAndCoplanarPoint(f.normal,lower);
    p.slab.material.clippingPlanes[1].setFromNormalAndCoplanarPoint(f.normal.clone().negate(),upper);
    for(const m of [p.mesh,p.halfA,p.halfB,p.slab]){
      m.material.color.set(selectedStructure===p?selectionColor:'#'+p.color);
      m.material.emissive.set(selectedStructure===p?selectionColor:0x000000);
      m.material.emissiveIntensity=.42;
    }
    p.mesh.position.copy(p.offset).multiplyScalar(explode);

    p.mesh.material.clippingPlanes=(alignSection||el('clip').checked)&&split===0?[cuttingPlane]:[];
    for(const [half,sign] of [[p.halfA,1],[p.halfB,-1]]){
      half.visible=visible&&split>0&&!isolate;
      half.position.copy(f.normal).multiplyScalar(sign*split/2);
      const shifted=f.origin.clone().add(half.position);
      half.material.clippingPlanes[0].setFromNormalAndCoplanarPoint(f.normal.clone().multiplyScalar(sign),shifted);
    }
  }
}
function buildSectionLines(f){
  for(const line of [...sectionLines.children]){
    line.geometry.dispose();line.material.dispose();sectionLines.remove(line);
  }
  if(!alignSection)return;
  for(const part of parts.filter(p=>visibleInView(p,f.view))){
    const points=[];
    segments(part,f,(a,b)=>{
      const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      if(mid[1]<=0||Math.hypot(...mid)>f.depth||Math.abs(Math.atan2(mid[0],mid[1]))>f.angle)return;
      for(const [x,y] of [a,b])points.push(...f.origin.clone().addScaledVector(f.side,x).addScaledVector(f.forward,y).toArray());
    });
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    const material=new THREE.LineBasicMaterial({
      color:part===selectedStructure?selectionColor:'#'+part.color,
      depthTest:false,transparent:true,opacity:selectedStructure&&part!==selectedStructure ? .3 : 1
    });
    const line=new THREE.LineSegments(geometry,material);
    line.renderOrder=part===selectedStructure?5:4;
    sectionLines.add(line);
  }
}
function segments(part,{origin,forward,side,normal},visit){
  const v=part.v,f=part.f;
  const count=v.length/3;
  const heights=new Float64Array(count), xs=new Float64Array(count), ys=new Float64Array(count);
  for(let i=0;i<count;i++){
    const x=v[i*3]-origin.x,y=v[i*3+1]-origin.y,z=v[i*3+2]-origin.z;
    heights[i]=x*normal.x+y*normal.y+z*normal.z;
    xs[i]=x*side.x+y*side.y+z*side.z;
    ys[i]=x*forward.x+y*forward.y+z*forward.z;
  }
  for(let i=0;i<f.length;i+=3){
    const a=f[i],b=f[i+1],c=f[i+2];
    if((heights[a]<0)===(heights[b]<0)&&(heights[b]<0)===(heights[c]<0))continue;
    const points=[];
    for(const [u,w] of [[a,b],[b,c],[c,a]]){
      if((heights[u]<0)===(heights[w]<0))continue;
      const t=heights[u]/(heights[u]-heights[w]);
      points.push([xs[u]+t*(xs[w]-xs[u]),ys[u]+t*(ys[w]-ys[u])]);
    }
    if(points.length===2)visit(points[0],points[1]);
  }
}

