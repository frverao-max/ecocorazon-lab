const physics={key:'',ray:null,sweep:false,animation:0,elapsed:Infinity,rays:[]};
const caster=new THREE.Raycaster();
function beam(f,a){return f.forward.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.side,Math.sin(a))}
function echoes(f,a){
  const direction=beam(f,a);
  caster.set(f.origin,direction);caster.near=.05;caster.far=f.depth;
  const list=[];
  for(const p of parts.filter(p=>visibleInView(p,f.view))){
    const hits=[];
    const original=p.mesh.matrixWorld.clone();
    p.mesh.matrixWorld.identity();
    caster.intersectObject(p.mesh,false,hits);
    p.mesh.matrixWorld.copy(original);
    let previous=-10;
    for(const hit of hits){
      if(hit.distance-previous<.12)continue;
      previous=hit.distance;
      const cosine=Math.min(1,Math.abs(hit.face.normal.dot(direction)));
      const incidence=Math.acos(cosine)*180/Math.PI;
      const amplitude=(.05+.95*cosine**5)*Math.exp(-.075*hit.distance);
      list.push({p,distance:hit.distance,incidence,amplitude,time:2*hit.distance/100/1540*1e6});
    }
  }
  return list.sort((a,b)=>a.distance-b.distance);
}
function updateEchoTable(){
  const root=el('echo-table');root.replaceChildren();
  if(!physics.ray)return;
  const table=document.createElement('table');
  const header=table.createTHead().insertRow();
  for(const text of ['Interfaz encontrada','Prof.','Ida y vuelta','Incidencia','Retorno relativo']){
    const cell=document.createElement('th');cell.scope='col';cell.textContent=text;header.append(cell);
  }
  const body=table.createTBody();
  for(const e of physics.ray.slice(0,10)){
    const row=body.insertRow();
    for(const text of [e.p.name,e.distance.toFixed(1)+' cm',e.time.toFixed(0)+' µs',e.incidence.toFixed(0)+'°',(e.amplitude*100).toFixed(0)+' %']){
      row.insertCell().textContent=text;
    }
  }
  if(physics.ray.length)root.append(table);
  else root.textContent='La línea no cruza una superficie visible a esta profundidad.';
}
function refreshPhysics(f){
  const visible=el('show-ray').checked;
  const a=+el('ray-angle').value/100*f.angle;
  el('ray-angle-value').textContent=Math.round(a*180/Math.PI)+'°';
  const key=[...f.origin.toArray(),...f.forward.toArray(),...f.side.toArray(),f.depth,f.angle,a,parts.map(p=>+visibleInView(p,f.view)).join('')].join('/');
  if(key!==physics.key){
    cancelAnimationFrame(physics.animation);physics.animation=0;physics.elapsed=Infinity;
    physics.sweep=false;physics.guided=false;physics.guideEcho=null;physics.rays=[];physics.key=key;physics.ray=null;
    pulseDot.visible=false;
    el('pulse-status').textContent='';
    guideText('');
  }
  rayLine.visible=visible;
  if(visible){
    if(!physics.ray)physics.ray=echoes(f,a);
    rayLine.geometry.dispose();
    rayLine.geometry=new THREE.BufferGeometry().setFromPoints([f.origin,f.origin.clone().addScaledVector(beam(f,a),f.depth)]);
  }else pulseDot.visible=false;
  updateEchoTable();
}
const guide=el('pulse-guide');
function guideText(text){
  guide.textContent=text;
  guide.hidden=!text;
}
function drawEchoOverlay(g,f,x,y,s){
  if(physics.sweep){
    for(const {angle,returns} of physics.rays)for(const e of returns){
      g.fillStyle='rgba(245,248,255,'+Math.min(1,e.amplitude*2.2)+')';
      g.fillRect(x+Math.sin(angle)*e.distance*s-1,y+Math.cos(angle)*e.distance*s-1,2.6,2.6);
    }
  }
  if(!el('show-ray').checked||!physics.ray)return;
  const angle=+el('ray-angle').value/100*f.angle;
  const dx=Math.sin(angle)*s,dy=Math.cos(angle)*s;
  g.strokeStyle='#72d9e4';g.lineWidth=1;g.setLineDash([5,5]);g.beginPath();g.moveTo(x,y);g.lineTo(x+dx*f.depth,y+dy*f.depth);g.stroke();g.setLineDash([]);
  for(const e of physics.ray){
    if(e.time>physics.elapsed||(physics.guided&&e!==physics.guideEcho))continue;
    g.fillStyle='rgba(255,255,255,'+Math.max(.14,Math.min(1,e.amplitude*2))+')';
    g.beginPath();g.arc(x+dx*e.distance,y+dy*e.distance,3,0,2*Math.PI);g.fill();
  }
}
el('show-ray').oninput=()=>{if(!el('show-ray').checked)physics.ray=null;schedule()};
el('ray-angle').oninput=()=>{el('show-ray').checked=true;schedule()};
el('guide-pulse').onclick=()=>{
  if(physics.key&&physics.sweep)physics.sweep=false;
  playPulse(true);
};
el('send-pulse').onclick=()=>playPulse(false);
function playPulse(guided){
  cancelAnimationFrame(cameraFlight);
  guideText('');

  el('show-ray').checked=true;
  const f=frame(),angle=+el('ray-angle').value/100*f.angle;
  refreshPhysics(f);
  physics.sweep=false;
  physics.elapsed=0;
  physics.guided=guided;
  const example=physics.ray.find(hit=>hit.amplitude>.12)||physics.ray[0];
  physics.guideEcho=example;
  cancelAnimationFrame(physics.animation);
  if(guided&&!example){
    guideText('Esta línea pasa fuera de las superficies visibles. Cambia la dirección del haz en «Del pulso al píxel» y vuelve a probar.');
    schedule();
    return;
  }
  if(guided)guideText('1 de 3 · El pulso azul sale de la sonda. Sigue el punto en el corazón.');

  const dir=beam(f,angle), total=guided?example.time:2*f.depth/100/1540*1e6, duration=guided?4000:2400;
  const start=performance.now();
  function animate(now){
    const progress=Math.min(1,(now-start)/duration);
    physics.elapsed=total*progress;
    pulseDot.visible=progress<1&&el('show-ray').checked;
    // The cyan pulse travels outward; the yellow marker traces a representative return.
    const e=example;
    const traveled=(guided?e.distance:f.depth)*progress*2;
    const returning=e&&traveled>=e.distance&&traveled<2*e.distance;
    const range=returning?2*e.distance-traveled:Math.min(f.depth,traveled);
    pulseDot.material.color.setHex(returning?0xffdb68:0x77f0ff);
    pulseDot.position.copy(f.origin).addScaledVector(dir,range);
    if(!returning&&traveled>f.depth)pulseDot.visible=false;
    el('pulse-status').textContent=progress===1?'Pulso completo. Los puntos se colocaron por su tiempo de retorno.':
      'Tiempo desde la emisión: '+physics.elapsed.toFixed(0)+' µs · '+(returning?'eco de regreso':'envío y escucha');
    if(guided){
      const message=progress===1
        ?'3 de 3 · El eco llega a la sonda. A la derecha, el punto queda a '+e.distance.toFixed(1)+' cm ('+Math.round(e.time)+' µs de ida y vuelta).'
        :returning?'2 de 3 · Parte del sonido regresa. Sigue el punto amarillo hacia la sonda.'
        :'1 de 3 · El pulso azul sale de la sonda. Sigue el punto en el corazón.';
      if(guide.textContent!==message)guideText(message);
    }
    orbit();drawSection(f);
    if(progress<1)physics.animation=requestAnimationFrame(animate);
  }
  physics.animation=requestAnimationFrame(animate);
  schedule();
}
el('sweep-rays').onclick=()=>{
  const f=frame();refreshPhysics(f);
  cancelAnimationFrame(physics.animation);pulseDot.visible=false;physics.elapsed=Infinity;
  guideText('');
  physics.guided=false;physics.rays=[];physics.sweep=true;
  for(let i=0;i<=60;i++){const a=f.angle*(i/30-1);physics.rays.push({angle:a,returns:echoes(f,a)})}
  el('pulse-status').textContent='61 líneas de pulso y eco reunidas en un sector. Compara el brillo de los retornos con los contornos anatómicos.';
  schedule();
};


