function drawSection(f){
  const canvas=el('section'),rect=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio,2);
  const width=rect.width,height=rect.height;
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  const ctx=canvas.getContext('2d');
  ctx.scale(ratio,ratio);
  const {cx,cy,r}=sectorLayout(width,height,f.angle);
  const scale=r/f.depth;
  function sectorPath(){
    ctx.beginPath();ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,r,Math.PI/2-f.angle,Math.PI/2+f.angle);
    ctx.closePath();
  }
  sectorPath();ctx.fillStyle='#191e1a';ctx.fill();ctx.strokeStyle='#65795e';ctx.stroke();ctx.save();ctx.clip();
  const hits=[];
  const anchors=[];
  const plaxLabels={
    right_ventricle:'VD',
    interventricular_septum:'Septo',
    left_ventricle:'VI',
    left_cardiac_atrium:'AI',
    ascending_aorta:'Raíz aórtica',
    aortic_valve:'Aórtica',
    mitral_valve:'Mitral',
    descending_aorta_a:'Aorta descendente'
  };
  const shortLabels={
    liver:'Hígado', inferior_vena_cava_a:'VCI · cava inferior', 'portal-vein':'Vena porta',
    left_ventricle:'VI',right_ventricle:'VD',
    left_cardiac_atrium:'AI',right_cardiac_atrium:'AD',
    interventricular_septum:'Septo',
    ascending_aorta:'Aorta proximal',
    aortic_valve:'Aórtica',mitral_valve:'Mitral',
    tricuspid_valve:'Tricúspide',pulmonary_valve:'Pulmonar',
    papillary_muscle_of_heart_antlat:'Papilar anterolateral',
    papillary_muscle_of_heart_posmed:'Papilar posteromedial'
  };

  for(const p of parts){
    if(!visibleInView(p,f.view))continue;
    let hit=false, sx=0, sy=0, samples=0; const candidates=[];
    const edges=[];
    ctx.beginPath();
    segments(p,f,(a,b)=>{
      edges.push([a,b]);
      ctx.moveTo(cx+a[0]*scale,cy+a[1]*scale);ctx.lineTo(cx+b[0]*scale,cy+b[1]*scale);
      const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      if(mid[1]>0&&Math.hypot(...mid)<=f.depth&&Math.abs(Math.atan2(mid[0],mid[1]))<=f.angle){
        hit=true;sx+=mid[0];sy+=mid[1];samples++;candidates.push(mid);
      }
    });
    // Even/odd closed contours preserve lumen holes; never fill the convex hull.
    const loops=sectionLoops(edges);
    if(loops.length){
      ctx.beginPath();
      for(const loop of loops){loop.forEach(([x,y],i)=>i?ctx.lineTo(cx+x*scale,cy+y*scale):ctx.moveTo(cx+x*scale,cy+y*scale));ctx.closePath();}
      ctx.fillStyle=el('gray').checked?(p.group==='Válvulas'?'#e7edf1':p.key==='liver'?'#465057':'#89949d'):'#'+p.color;
      ctx.globalAlpha=selectedStructure&&selectedStructure!==p?.23:p.key==='liver'?.5:.62;
      ctx.fill('evenodd');ctx.globalAlpha=1;
    }
    ctx.beginPath();for(const [a,b] of edges){ctx.moveTo(cx+a[0]*scale,cy+a[1]*scale);ctx.lineTo(cx+b[0]*scale,cy+b[1]*scale);}
    ctx.strokeStyle=selectedStructure===p?selectionColor:el('gray').checked?'#e1e8ed':'#'+p.color;
    if(selectedStructure&&selectedStructure!==p)ctx.globalAlpha=.27;
    else if(physics.sweep&&selectedStructure!==p)ctx.globalAlpha=.19;
    ctx.lineWidth=p.key==='portal-vein'?2.1:p.group==='Válvulas'?2.5:1.6;
    if(selectedStructure===p){
      ctx.lineWidth=4;
      ctx.shadowColor=selectionColor;
      ctx.shadowBlur=7;
    }
    ctx.stroke();
    ctx.globalAlpha=1;
    ctx.shadowBlur=0;
    if(hit){
      hits.push(p);
      const name=selectedStructure===p?p.name:(f.view.id==='plax'?plaxLabels:shortLabels)[p.key];
      if(name){
        const center=[sx/samples,sy/samples];
        const closest=candidates.reduce((a,b)=>Math.hypot(a[0]-center[0],a[1]-center[1])<=Math.hypot(b[0]-center[0],b[1]-center[1])?a:b);
        anchors.push({name,x:cx+closest[0]*scale,y:cy+closest[1]*scale,color:selectedStructure===p?selectionColor:'#'+p.color, selected:selectedStructure===p});
      }
    }
  }
  drawEchoOverlay(ctx,f,cx,cy,scale);
  ctx.restore();
  ctx.fillStyle='#a8b1aa';ctx.font='11px Segoe UI';
  ctx.fillText('0 cm',cx-34,cy-7);
  ctx.beginPath();ctx.arc(cx+20,cy-5,4,0,Math.PI*2);
  ctx.fillStyle='#ffd260';ctx.fill();
  ctx.fillText('Índice',cx+28,cy-1);
  ctx.fillStyle='#a8b1aa';
  for(let d=5;d<=f.depth;d+=5){
    const x=cx+d*scale*Math.sin(f.angle),y=cy+d*scale*Math.cos(f.angle);
    ctx.fillText(String(d),Math.min(x+5,width-17),y);
  }
  drawLabels(ctx,el('labels').checked?anchors:anchors.filter(a=>a.selected),width,height,cx);
  const directions=[['izquierda del paciente','derecha del paciente'],['cabeza','pies'],['anterior','posterior']];
  function anatomicalDirection(vector){
    const components=vector.toArray();
    const strongest=Math.max(...components.map(Math.abs));
    return components.map((value,i)=>Math.abs(value)>=strongest*.42?directions[i][value>=0?0:1]:null).filter(Boolean).join(' y ');
  }
  el('sides').textContent='← Izquierda: hacia '+anatomicalDirection(f.side.clone().negate())+' · Derecha / índice: hacia '+anatomicalDirection(f.side)+' →';
  el('screen-depth').textContent='↓ En la línea central, el haz entra hacia '+anatomicalDirection(f.forward)+'.';
  const picked=el('picked-structure');
  picked.hidden=!selectedStructure;
  if(selectedStructure){
    picked.textContent=selectedStructure.name+(hits.includes(selectedStructure)?' · En este corte':' · Fuera de este corte');
  }
  const list=el('intersection');
  if(list.dataset.hits!==hits.map(p=>p.key).join('|')||list.dataset.selected!==(selectedStructure?.key||'')){
    list.dataset.hits=hits.map(p=>p.key).join('|');
    list.dataset.selected=selectedStructure?.key||'';
    list.replaceChildren(hits.length?'En el corte · pulsa un nombre para resaltarlo: ':'El sector no cruza piezas visibles.');
    for(const p of hits){
      const b=document.createElement('button');b.textContent=p.name;b.type='button';
      b.style.borderColor='#'+p.color;b.setAttribute('aria-pressed',String(selectedStructure===p));
      b.onclick=()=>{selectedStructure=selectedStructure===p?null:p;schedule()};
      list.append(b);
    }
  }
}
function drawLabels(ctx,anchors,width,height,cx){
  ctx.font='600 11px Segoe UI';
  for(const right of [false,true]){
    const labels=anchors.filter(a=>(a.x>=cx)===right).sort((a,b)=>a.y-b.y);
    let previous=35;
    const max=height-15;
    labels.forEach((a,i)=>{
      const y=Math.min(max-(labels.length-1-i)*20,Math.max(a.y,previous+20));
      previous=y;
      const w=ctx.measureText(a.name).width+12;
      const x=right?width-w-9:9;
      const end=right?x:x+w;
      ctx.strokeStyle=a.color;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(end,y);ctx.stroke();
      ctx.fillStyle=a.color;ctx.beginPath();ctx.arc(a.x,a.y,2.2,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#111612';ctx.fillRect(x,y-8,w,17);
      ctx.fillStyle='#f0f5f8';ctx.fillText(a.name,x+6,y+4);
    });
  }
}

// Trace connected triangle intersections into actual closed tissue boundaries.
function sectionLoops(edges){
  const key=p=>p.map(x=>Math.round(x*10000)).join(',');
  const items=edges.map(([a,b])=>({a,b,ka:key(a),kb:key(b),used:false}));
  const adjacent=new Map();
  items.forEach((e,i)=>{for(const k of [e.ka,e.kb]){if(!adjacent.has(k))adjacent.set(k,[]);adjacent.get(k).push(i);}});
  const loops=[];
  for(const start of items){
    if(start.used)continue;start.used=true;const points=[start.a,start.b];let end=start.kb;
    for(let j=0;j<items.length&&end!==start.ka;j++){
      const i=(adjacent.get(end)||[]).find(i=>!items[i].used);if(i===undefined)break;
      const e=items[i];e.used=true;const same=e.ka===end;points.push(same?e.b:e.a);end=same?e.kb:e.ka;
    }
    if(end===start.ka&&points.length>3)loops.push(points);
  }
  return loops;
}
