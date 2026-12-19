// Vincular la cara pulsada al perfil que generó la malla, en el marco local del hígado.
const hepaticSelection=(()=>{
  const H=hepaticAnatomy,T=hepaticTriad;
  const groups=[
    {title:'Arterias',mode:'arterial',paths:T.arteries,color:'#ff9084'},
    {title:'Vías biliares y vesícula',mode:'ducts',paths:T.biliary,color:'#ffdd70'},
    {title:'Vena porta',mode:'in',paths:H.trees.portal,color:'#bcff83'},
    {title:'Drenaje venoso',mode:'out',paths:H.profiles,color:'#82caff'}
  ];
  const names={...T.labels,portal:'Vena porta',rpv:'Porta derecha',lpv:'Porta izquierda',
    rpv_ant:'Porta derecha anterior',rpv_post:'Porta derecha posterior',
    ivc:'Vena cava inferior',rhv:'Suprahepática derecha',mhv:'Suprahepática media',lhv:'Suprahepática izquierda',
    v1:'Vena corta del caudado',v7:'V7 superior',v7_inf:'V7 inferior',v6:'V6',v8d:'V8 dorsal',v5d:'V5 derecha',
    v4_sup:'V4 superior',v4_inf:'V4 inferior',v8i:'V8 intermedia',v5:'V5 media',v2:'V2',v3:'V3',v4_l:'V4 izquierda'};
  const groupOf=b=>groups.find(g=>g.paths.includes(b));
  const all=groups.flatMap(g=>g.paths);
  const byId=id=>all.find(b=>b.id===id);
  function name(item){
    if(names[item.id])return names[item.id];
    const t=couinaud.territories[item.segment];
    return {arterial:'Arteria A',ducts:'Conducto B',in:'Porta P'}[groupOf(item).mode]+t.supply.slice(1)+' · '+t.name;
  }
  function journey(item){
    const mode=groupOf(item).mode;
    if(mode==='in')return hepaticTrees.portalRoute(H.trees.portal,item);
    if(mode!=='out')return T.route(item);
    const index=H.profiles.indexOf(item);
    if(index===0)return H.cava.path;
    return index<=3?H.route(H.branches[index-1]):hepaticTrees.venousRoute(item,H.cava,H.branches).path;
  }
  function ancestors(item){
    const result=[];
    while(item){
      result.push(item);
      const i=H.profiles.indexOf(item);
      item=i>=1&&i<=3?H.cava:byId(item.parent);
    }
    return result;
  }
  function identify(hit,labels,paths){
    const point=hit.object.worldToLocal(hit.point.clone());
    const positions=hit.object.geometry.getAttribute('position');
    let best=Infinity,index;
    const temp=new THREE.Vector3();
    for(const vertex of [hit.face.a,hit.face.b,hit.face.c]){
      const d=temp.fromBufferAttribute(positions,vertex).distanceToSquared(point);
      if(d<best){best=d;index=labels[vertex];}
    }
    return paths[index];
  }
  // Ignorar órbitas, incluso si el puntero termina cerca de donde empezó.
  function tapHandler(canvas,choose){
    let start;
    canvas.addEventListener('pointerdown',e=>{
      start=e.isPrimary&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
    });
    function moved(e){
      if(start&&(start.id!==e.pointerId||Math.hypot(start.x-e.clientX,start.y-e.clientY)>4))start=null;
    }
    canvas.addEventListener('pointermove',moved);
    canvas.addEventListener('pointercancel',()=>{start=null;});
    canvas.addEventListener('pointerup',e=>{
      moved(e);
      if(!start)return;
      start=null;
      const bounds=canvas.getBoundingClientRect();
      choose(e.clientX-bounds.left,e.clientY-bounds.top,bounds);
    });
  }
  // Reservar el espacio de las insignias y de la barra de cámara. Si falta espacio,
  // cambiar de lado antes de ocultar el rótulo menos prioritario.
  function arrange(items,badges,width,height,top){
    const occupied=badges.map(({x,y})=>({left:x-15,right:x+15,y}));
    const ordered=[];
    for(const item of items){
      if(item.x<0||item.x>width||item.y<0||item.y>height)continue;
      const length=Math.min(item.length,width*.45);
      let best;
      for(const side of [item.side,-item.side]){
        const left=side<0?8:width-8-length,right=left+length;
        const end=side<0?right:left;
        const relevant=occupied.filter(b=>left<b.right+4&&right>b.left-4);
        const target=Math.max(top,Math.min(height-43,item.y+item.dy));
        const rows=[target,top,height-43,...relevant.flatMap(b=>[b.y-28,b.y+28])];
        for(const y of rows){
          if(y<top||y>height-43||relevant.some(b=>Math.abs(b.y-y)<27.9))continue;
          const covers=items.some(p=>p.x>left-4&&p.x<right+4&&Math.abs(p.y-y)<16);
          const cost=Math.abs(y-target)+.12*Math.abs(end-item.x)+(side===item.side?0:68)+(covers?100:0);
          if(!best||cost<best.cost)best={left,right,y,end,length,cost,item};
        }
      }
      if(best){occupied.push(best);ordered.push(best);}
    }
    return ordered;
  }
  return {groups,groupOf,all,byId,name,journey,ancestors,identify,tapHandler,arrange};
})();
