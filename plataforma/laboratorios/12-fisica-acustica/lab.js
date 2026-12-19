(()=>{
 const p=acousticPhysics,canvas=$('graph'),ctx=canvas.getContext('2d');
 let frequency=3,material='fluid',depth=10,focus=5,gain=1,dr=55,angle=0,roughness=.25;
 const N=400,step=.025;
 function draw(){
  const ids=Array.from({length:N},(_,i)=>i*step<depth*.3?'muscle':i*step<depth*.54?material:'muscle');
  const rf=new Float32Array(N),reference=new Float32Array(N);
  const remaining=p.trace(ids,step,frequency,rf,{incidence:()=>Math.cos(angle*Math.PI/180),roughness});p.trace(Array(N).fill('muscle'),step,frequency,reference);
  const rect={x:66,y:118,w:canvas.width-100,h:canvas.height-195},x=i=>rect.x+i/(N-1)*rect.w,y=v=>rect.y+rect.h*(1-v);
  ctx.fillStyle='#081115';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.font='16px system-ui';ctx.fillStyle='#b3d8dc';ctx.fillText('Perfil de tejido y señal retornada',rect.x,34);
  const col={muscle:'#975b52',myocardium:'#c78375',fluid:'#506d8b',bone:'#e2cab2',air:'#29363a',fat:'#beaa70',blood:'#634b6b',fibrous:'#ab8380'};
  for(let i=0;i<N;i++){ctx.fillStyle=col[ids[i]];ctx.fillRect(x(i),55,rect.w/N+1,34);}
  ctx.strokeStyle='#324850';ctx.lineWidth=1;for(let t=0;t<=1.001;t+=.2){ctx.beginPath();ctx.moveTo(rect.x,y(t));ctx.lineTo(rect.x+rect.w,y(t));ctx.stroke();ctx.fillStyle='#8fa8ab';ctx.fillText(t.toFixed(1),22,y(t)+5);}
  for(let i=0;i<=10;i++){ctx.fillStyle='#8fa8ab';ctx.fillText(i+' cm',rect.x+rect.w*i/10-14,rect.y+rect.h+23);}
  function curve(values,color){ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();values.forEach((v,i)=>{const level=p.compress(v,dr,gain);i?ctx.lineTo(x(i),y(level)):ctx.moveTo(x(i),y(level));});ctx.stroke();}
  curve(reference,'#7795a2');curve(rf,'#f2c873');ctx.fillStyle='#f2c873';ctx.fillText('Eco simulado',rect.x,canvas.height-20);ctx.fillStyle='#7795a2';ctx.fillText('Referencia músculo homogéneo',rect.x+170,canvas.height-20);
  const k=Math.round(N*.75),ratio=rf[k]/reference[k],r=p.reflection(p.materials.muscle.z,p.materials[material].z);
  status('Reflexión de intensidad en interfaz: '+(r*r*100).toFixed(2)+' %\nEnergía relativa de retorno al final: '+remaining.toExponential(3)+'\nEco posterior / referencia: '+ratio.toFixed(3)+'\nAnchura ilustrativa en foco: '+p.widthAt(focus,focus,frequency).toFixed(3)+' cm\nResolución axial ilustrativa: '+p.axialWidth(frequency).toFixed(3)+' cm\nEco especular relativo: '+p.specularAmplitude(p.materials.muscle.z,p.materials[material].z,Math.cos(angle*Math.PI/180),roughness).toFixed(4));
  check([['Conservación de reflexión y transmisión',Math.abs(r*r+p.transmission(p.materials.muscle.z,p.materials[material].z)-1)<1e-12],['Atenuación de ida y vuelta creciente con distancia',p.attenuation(.5,frequency,2)<p.attenuation(.5,frequency,1)],['Anchura mínima en foco',p.widthAt(focus,focus,frequency)<p.widthAt(focus+2,focus,frequency)],['Señales finitas',rf.every(Number.isFinite)]]);
  window.lab.snapshot=()=>({frequency,material,ratio,remaining,reflection:r*r});
 }
 select('material','Capa intermedia',Object.keys(p.materials).filter(id=>id!=='gel'&&id!=='unassigned').map(id=>[id,{fluid:'Líquido',muscle:'Músculo',myocardium:'Miocardio',bone:'Hueso',air:'Aire',fat:'Grasa',blood:'Sangre',fibrous:'Tejido fibroso'}[id]]),v=>{material=v;draw();}).value=material;
 range('frequency','Frecuencia',1,12,.5,frequency,' MHz',v=>{frequency=v;draw();});range('depth','Profundidad de la capa',4,10,.1,depth,' cm',v=>{depth=v;draw();});range('focus','Foco',1,9,.2,focus,' cm',v=>{focus=v;draw();});range('gain','Ganancia',.2,4,.1,gain,'×',v=>{gain=v;draw();});range('angle','Ángulo de incidencia',0,80,1,0,'°',v=>{angle=v;draw();});range('roughness','Rugosidad relativa',.05,1,.05,.25,'',v=>{roughness=v;draw();});range('dr','Rango dinámico',35,80,1,dr,' dB',v=>{dr=v;draw();});draw();finish();
})();
