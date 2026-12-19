let pending=false;
function schedule(){
  if(pending)return;pending=true;
  requestAnimationFrame(()=>{
    pending=false;
    for(const [id,,unit] of controls)el(id+'-out').textContent=el(id).value+unit;
    for(const [id,value,negative,positive] of [
      ['slide-cranial',+el('slide-cranial').value,'pies','cabeza'],
      ['slide-lateral',+el('slide-lateral').value,'derecha','izquierda']
    ]){
      el(id+'-out').textContent=value===0?'0 cm':Math.abs(value)+' cm hacia '+(value<0?negative:positive);
    }
    const f=frame();lastFrame=f;el('section-title').textContent=f.view.name;
    const direction=v=>{
      const a=v.toArray(),m=Math.max(...a.map(Math.abs)),names=[['izquierda del paciente','derecha del paciente'],['cabeza','pies'],['anterior','posterior']];
      return a.map((x,i)=>Math.abs(x)>=m*.55?names[i][x>=0?0:1]:null).filter(Boolean).join(' y ');
    };
    el('probe-orientation').textContent='Marca / dock → '+direction(f.side)+' · derecha de pantalla. Haz → '+direction(f.forward)+'.';
    const rect=el('world').getBoundingClientRect();
    if(!rect.width||!rect.height)return; // The anatomical pane is hidden during photo-based hand practice.
    renderer.setSize(rect.width,rect.height,false);
    camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix();
    drawFan(f);
    showPieces(f);
    buildSectionLines(f);
    orbit();
    refreshPhysics(f);
    drawSection(f);
    drawTorso(f);

    const adjusted=['position-x','position-y','position-z','roll','tilt','sweep','slide-cranial','slide-lateral'].some(id=>Math.abs(+el(id).value)>.01);
    el('note').textContent=adjusted
      ? 'Plano ajustado desde '+f.view.name+'. Los rótulos identifican las estructuras que cruza el sector actual; la disposición de la vista inicial ya no se aplica.'
      : f.view.note;
    const reference=el('subxiphoid-reference');
    reference.hidden=!isSubxiphoid(f.view);
    if(isSubxiphoid(f.view)){
      reference.href='https://nysora.com/pocus/essential-cardiac-ultrasound/';
    }
  });
}
function reset(){clippingInitialized=false;for(const [id,,,,,initial] of controls)el(id).value=initial;const view=presets.find(p=>p.id===el('views').value);el('depth').value=view.depth||22;el('angle').value=view.angle||85;schedule()}

el('views').onchange=reset;el('reset').onclick=reset;
for(const id of ['clip','gray','labels','show-fan'])el(id).oninput=schedule;
el('show-arteries').oninput=el('show-veins').oninput=()=>{
  if(selectedStructure&&!visibleInView(selectedStructure,frame().view))selectedStructure=null;
  schedule();
};
el('split').oninput=()=>{el('isolate-slice').checked=false;el('explode').value=0;el('clip').checked=false;schedule()};
el('explode').oninput=()=>{el('isolate-slice').checked=false;el('split').value=0;schedule()};
el('clip').addEventListener('input',()=>{if(el('clip').checked){el('isolate-slice').checked=false;el('split').value=0;}schedule()});
el('assemble').onclick=()=>{
  el('explode').value=0;el('split').value=0;el('clip').checked=false;el('isolate-slice').checked=false;
  selectedStructure=null;
  for(const p of parts){p.visible=p.defaultVisible!==false;p.check.checked=p.visible}
  schedule();
};
const windowInfo={
  plax:['Paraesternal · eje largo','3.er–4.º espacio intercostal, junto al borde izquierdo del esternón. Índice hacia el hombro derecho del paciente.'],
  psax:['Paraesternal · eje corto','Misma ventana, 3.er–4.º espacio junto al esternón izquierdo. Gira el índice hacia el hombro izquierdo del paciente.'],
  a4c:['Apical · cuatro cámaras','Empieza en el 5.º espacio del lado izquierdo, cerca del impulso apical; ajusta según la anatomía. Marca hacia el lado izquierdo del paciente; confirma su correspondencia con el indicador de pantalla.'],
  a5c:['Apical · cinco cámaras','Apoya la cara activa de la sonda en el ápex izquierdo, con la marca hacia el lado izquierdo del paciente, igual que en cuatro cámaras. Desde cuatro cámaras, inclina el haz hacia anterior hasta ver el tracto de salida y la válvula aórtica. La muesca corresponde al lado derecho de la pantalla.'],
  sub4:['Subxifoidea · cuatro cámaras','Paciente boca arriba. Apoya la cara activa justo debajo del xifoides, con el mango bajo sobre el abdomen. Muesca hacia el flanco izquierdo. Dirige el haz hacia el hombro izquierdo, a través del hígado.'],
  'sub-ivc':['Subxifoidea · cava inferior','Busca la cava ligeramente a la derecha del paciente bajo el xifoides. Gira a longitudinal con la marca hacia la cabeza (NYSORA); balancea hasta seguir su unión con la AD. Con marca de pantalla a la derecha, cabeza y AD quedan hacia ese lado. La porta es un vaso diferente.']
};
const bodyPoints={plax:[114,87],psax:[114,87],a4c:[151,105],sub4:[100,169]};
function drawTorso({view,slide,side,forward,origin}){
  const {id}=view;
  const k=id.startsWith('psax')?'psax':id;
  const positionKey=k==='a5c'?'a4c':k==='sub-ivc'?'sub4':k;
  const [title,text]=windowInfo[k];
  el('plax-guide').hidden=k!=='plax';
  el('window-name').textContent=title;
  el('plax-movement').textContent=slide.lengthSq()===0
    ?'Punto de apoyo inicial. La flecha amarilla señala la muesca.'
    :'El punto turquesa muestra dónde apoya ahora la sonda. Los ejemplos hacia el ápex y la aorta combinan deslizamiento e inclinación.';

  el('window-details').textContent=text;
  const canvas=el('torso'), rect=canvas.getBoundingClientRect(), px=Math.min(devicePixelRatio,2);
  canvas.width=rect.width*px;canvas.height=rect.height*px;
  const g=canvas.getContext('2d');g.scale(canvas.width/350,canvas.height/213);
  g.fillStyle='#101b25';g.fillRect(0,0,350,213);
  function line(points,color='#4e6c7f',w=1.5){
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=w;g.stroke();
  }
  function label(text,x,y,color='#dce9f0',size=10){
    g.font='600 '+size+'px Segoe UI';g.fillStyle=color;g.fillText(text,x,y);
  }
  function arrow(x,y,a,b,color){
    line([[x,y],[a,b]],color,2);
    const t=Math.atan2(b-y,a-x);
    line([[a-7*Math.cos(t-.43),b-7*Math.sin(t-.43)],[a,b],[a-7*Math.cos(t+.43),b-7*Math.sin(t+.43)]],color,2);
  }
  g.strokeStyle='#7795a5';g.lineWidth=2;
  g.beginPath();g.moveTo(83,16);g.quadraticCurveTo(80,36,50,39);g.quadraticCurveTo(19,39,23,88);
  g.lineTo(34,179);g.quadraticCurveTo(100,202,166,179);g.lineTo(177,88);g.quadraticCurveTo(181,39,150,39);
  g.quadraticCurveTo(120,36,117,16);g.stroke();
  line([[100,42],[100,153]],'#9db2bc',4);
  g.fillStyle='#9db2bc';g.beginPath();g.moveTo(96,152);g.lineTo(104,152);g.lineTo(100,160);g.fill();
  for(let i=0;i<6;i++){
    const y=52+i*15;
    for(const side of [-1,1]){
      g.beginPath();g.moveTo(100+side*7,y);g.quadraticCurveTo(100+side*44,y-13,100+side*67,y+4);g.strokeStyle='#496475';g.lineWidth=1.4;g.stroke();
    }
    label(String(i+2),42,y+2,'#8faab7',8);
  }
  label('Hombro der.',15,29);label('Hombro izq.',133,29);
  label('Esternón',71,54,'#9db2bc',8);label('Xifoides',57,158,'#9db2bc',8);
  const dots=[['plax','3.º–4.º EIC',120,78],['a4c','5.º EIC',155,122],['sub4','Subxifoidea',110,180]];
  for(const [key,caption,lx,ly] of dots){
    const [x,y]=bodyPoints[key],active=key===positionKey||(key==='plax'&&k==='psax');
    g.fillStyle=active?'#7ce1d6':'#688492';g.beginPath();g.arc(x,y,active?5:3,0,Math.PI*2);g.fill();
    label(caption,lx,ly,active?'#a5f7e9':'#a1b8c3');
  }
  const [baseX,baseY]=bodyPoints[positionKey];
  const displacement=origin.clone().sub(vec(view.origin));
  const x=baseX+displacement.x*2.5;
  const y=baseY-displacement.y*2.5;
  if(x!==baseX||y!==baseY){
    line([[baseX,baseY],[x,y]],'#7ce1d6');
    g.fillStyle='#7ce1d6';g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fill();
  }
  label('Cabeza',82,11,'#a9c3ce',9);
  label('Hacia los pies',72,209,'#a9c3ce',9);
  const index=[x+side.x*38,y-side.y*38];
  if(isSubxiphoid(view))arrow(x,y,x+forward.x*36,y-forward.y*36,'#7ce1d6');
  arrow(x,y,...index,'#ffda6d');
  if(isSubxiphoid(view))label('Haz',125,194,'#7ce1d6',9);
  line([[200,20],[200,190]],'#334d5b');
  label('Vista desde tu mano',219,26,'#edf5f7',11);
  label('Muesca / índice',244,55,'#ffda6d');
  g.fillStyle='#708b9b';g.beginPath();g.roundRect(220,65,85,23,7);g.fill();
  g.fillStyle='#ffda6d';g.beginPath();g.arc(293,69,4,0,Math.PI*2);g.fill();
  line([[293,58],[293,65]],'#ffda6d');
  arrow(293,91,316,115,'#ffda6d');
  label('Pantalla',219,115,'#edf5f7',10);
  line([[216,120],[334,120],[334,196],[216,196],[216,120]],'#658597');
  label('Cerca',224,137,'#a9c3ce');label('Lejos',224,184,'#a9c3ce');
  arrow(275,132,275,182,'#7ce1d6');
  g.fillStyle='#ffda6d';g.beginPath();g.arc(317,130,4,0,Math.PI*2);g.fill();
  label('Lado del índice',246,208,'#ffda6d',9);
  label('Profundidad',281,159,'#a9c3ce',8);
}
el('isolate-slice').oninput=()=>{
  if(el('isolate-slice').checked){
    el('split').value=el('explode').value=0;el('clip').checked=false;
  }
  schedule();
};
el('thickness').oninput=schedule;
el('beam-thickness').oninput=schedule;
for(const [button,lateral,cranial,tilt] of [['toward-apex',2.1,-2.2,8],['start-plax',0,0,0],['toward-aorta',-2.1,2.2,-6]]){
  el(button).onclick=()=>{
    cancelAnimationFrame(cameraFlight);
    reset();
    el('slide-lateral').value=lateral;
    el('slide-cranial').value=cranial;
    el('tilt').value=tilt;
    schedule();
  };
}
el('export-slice').onclick=()=>{
  const f=frame(), half=+el('thickness').value/2;
  const lines=['# Lámina de anatomía · unidades: metros',
    '# Human Reference Atlas, Kristen Browne y Heidi Schlehlein, CC BY 4.0',
    '# https://doi.org/10.48539/HBM449.SHRV.225 · https://doi.org/10.48539/HBM322.KKFC.394',
    '# Traslado del origen y recorte de superficies, sin tapas'];
  let index=1;
  function clip(poly,sign){
    const output=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i], b=poly[(i+1)%poly.length];
      const u=half+sign*a.clone().sub(f.origin).dot(f.normal);
      const v=half+sign*b.clone().sub(f.origin).dot(f.normal);
      if(u>=0)output.push(a);
      if((u>=0)!==(v>=0))output.push(a.clone().lerp(b,u/(u-v)));
    }
    return output;
  }
  for(const p of parts.filter(p=>visibleInView(p,f.view))){
    lines.push('o '+p.key);
    for(let i=0;i<p.f.length;i+=3){
      const tri=p.f.slice(i,i+3).map(j=>vec(p.v.slice(j*3,j*3+3)));
      const poly=clip(clip(tri,1),-1);
      if(poly.length<3)continue;
      for(const v of poly)lines.push('v '+[v.x/100,-v.z/100,v.y/100].map(x=>x.toFixed(7)).join(' '));
      lines.push('f '+poly.map(()=>index++).join(' '));
    }
  }
  const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain'}));
  const link=document.createElement('a');link.href=url;link.download='Lamina-corazon-'+f.view.id+'.obj';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
};
