// Los dos monitores y el plano 3D comparten la misma base ortonormal, en cm.
const hepaticSections=(()=>{
  const vector=hepaticAnatomy.xyz;
  const [right,middle,left]=hepaticAnatomy.branches.map(b=>vector(b.path.at(-1)));
  const sac=hepaticTriad.biliary.find(b=>b.id==='gallbladder').path;
  const neck=vector(sac[0]),fundus=vector(sac.at(-1));
  const shortVein=hepaticAnatomy.trees.outflow.find(b=>b.id==='v1');
  const caudal=vector(shortVein.path[0]),tip=vector(shortVein.path.at(-1));
  const presets={
    short:{center:caudal.clone().lerp(tip,.4).toArray(),height:5.4,
      lateral:caudal.clone().sub(vector(hepaticAnatomy.cava.path[2])).toArray(),
      depth:caudal.clone().sub(tip).toArray(),sides:['Craneal','Caudal']},
    hilum:{center:[-4.04,-13.2,-2.75],lateral:[1,0,0],depth:[0,0,-1],sides:['D','I'],height:6},
    vesicle:{center:neck.clone().lerp(fundus,.56).toArray(),lateral:fundus.clone().sub(neck).toArray(),
      depth:[0,0,-1],sides:['Cuello','Fondo'],height:9},
    transverse:{center:[-5,-7.12,-2],lateral:[1,0,0],depth:[0,0,-1],sides:['D','I']},
    portal:{center:[-3.35,-11.45,-2],lateral:[1,0,0],depth:[0,0,-1],sides:['D','I']},
    junction:{center:middle.toArray(),height:7.5,lateral:left.clone().sub(right).toArray(),
      depth:right.clone().lerp(left,.5).sub(middle).toArray(),sides:['D','I']},
    sagittal:{center:[-3.57,-3.65,-2],lateral:[0,-1,0],depth:[0,0,-1],sides:['Craneal','Caudal']}
  };
  // Sección normal al eje local en la mitad de la longitud de la rama elegida.
  // Se excluyen los trayectos de los padres para no centrar siempre el tronco.
  function branchFrame(item){
    const points=item.path.map(vector);
    const lengths=points.slice(1).map((p,i)=>p.distanceTo(points[i]));
    let distance=lengths.reduce((sum,len)=>sum+len,0)/2,i=0;
    while(i<lengths.length-1&&distance>lengths[i])distance-=lengths[i++];
    const center=points[i].clone().lerp(points[i+1],distance/lengths[i]);
    const tangent=points[i+1].clone().sub(points[i]).normalize();
    const d=Math.abs(tangent.z)<.95?vector([0,0,-1]):vector([0,-1,0]);
    d.addScaledVector(tangent,-d.dot(tangent)).normalize();
    const side=d.clone().cross(tangent);
    if(side.x<0)side.negate();
    return {center:center.toArray(),lateral:side.toArray(),depth:d.toArray(),sides:['',''],height:4.5};
  }
  function plane(key,offset,angle,selection=-1,item=null,motion=null,sectorDeg=0){
    // El apoyo pertenece al marco del laboratorio. Solo se sigue al tejido
    // en el explorador rectangular, donde el pivote está en profundidad.
    if(sectorDeg)motion=null;
    const branch=hepaticAnatomy.trees.portal.find(b=>b.segment===selection);
    const preset=key==='branch'?branchFrame(item):key==='segment'?{...presets.portal,center:[-3.35,branch?.path.at(-1)[1]??-11.45,-2]}:presets[key];
    let center=vector(preset.center);
    const u=vector(preset.lateral).normalize(),d=vector(preset.depth);
    // Mantener los tres ostios en su oblicuo durante todo el ciclo.
    // El longitudinal, el transversal y el hilio quedan fijos en el espacio.
    if(motion&&key==='junction'){
      const [r,m,l]=[right,middle,left].map(q=>motion.forward(q));
      center=m;
      u.subVectors(l,r).normalize();
      d.copy(r).lerp(l,.5).sub(m);
    }else if(motion&&key==='short'){
      const a=motion.forward(caudal),b=motion.forward(tip);
      center=a.clone().lerp(b,.4);
      u.subVectors(a,motion.forward(vector(hepaticAnatomy.cava.path[2]))).normalize();
      d.subVectors(a,b);
    }else if(motion&&key==='branch'&&hepaticAnatomy.profiles.includes(item)){
      const anchor=motion.forward(center);
      u.copy(motion.forward(center.clone().addScaledVector(u,.05))).sub(anchor).normalize();
      d.copy(motion.forward(center.clone().addScaledVector(d,.05))).sub(anchor);
      center=anchor;
    }else if(motion&&(key==='segment'||key==='branch'))center.add(motion.shift);
    d.addScaledVector(u,-d.dot(u)).normalize();
    const n=u.clone().cross(d);
    const wide=key==='portal'||key==='segment';
    const depth=preset.height??(wide?18:15),width=depth*22/15;
    const halfAngle=sectorDeg*Math.PI/360;
    if(!(halfAngle>=0&&halfAngle<Math.PI/2&&Math.sin(halfAngle)<=width/(2*depth)))
      throw RangeError('El sector excede el ancho del monitor a escala uniforme');
    const restD=d.clone(),restN=n.clone();
    const origin=center.addScaledVector(n,offset);
    if(sectorDeg)origin.addScaledVector(d,-depth/2);
    d.applyAxisAngle(u,angle*Math.PI/180);
    n.crossVectors(u,d).normalize();
    if(!sectorDeg)origin.addScaledVector(d,-depth/2);
    return {origin,u,d,n,restD,restN,width,depth,sectorDeg,halfAngle,tangent:Math.tan(halfAngle),sides:preset.sides,
      point:(x,y)=>origin.clone().addScaledVector(u,x).addScaledVector(d,y)};
  }
  // El sector tiene límites rectos en los laterales y profundidad radial.
  function inField(p,x,y){
    if(y<0||y>p.depth||Math.abs(x)>p.width/2)return false;
    return !p.sectorDeg||(Math.abs(x)<=y*p.tangent+1e-10&&x*x+y*y<=p.depth*p.depth+1e-10);
  }
  function maskField(p,grid,w,h,empty){
    if(!p.sectorDeg)return grid;
    for(let row=0;row<h;row++){
      const y=(row+.5)*p.depth/h;
      const limit=Math.min(p.tangent*y,Math.sqrt(p.depth*p.depth-y*y));
      const margin=Math.max(0,Math.ceil(w*(.5-limit/p.width)-.5));
      grid.fill(empty,row*w,row*w+margin);
      grid.fill(empty,(row+1)*w-margin,(row+1)*w);
    }
    return grid;
  }
  function poolMask(s,p,w,h){
    if(!s.pool)return null;
    const grid=bmodeEngine.rasterize([s.pool],w,h,p.width/2,p.depth,'unassigned').grid;
    return maskField(p,grid,w,h,bmodeEngine.ids.unassigned);
  }
  // Los orificios de la AD pueden dejar varios arcos de pared separados.
  // Aproximar solo el área entre ellos en la sección, sin editar la malla.
  function atrialPool(loops){
    const points=loops.flat().sort((a,b)=>a[0]-b[0] || a[1]-b[1]);
    if(points.length<3)return null;
    const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    function chain(list){
      const side=[];
      for(const q of list){
        while(side.length>=2&&turn(side.at(-2),side.at(-1),q)<=0)side.pop();
        side.push(q);
      }
      return side.slice(0,-1);
    }
    const border=chain(points).concat(chain(points.reverse()));
    if(border.length<3)return null;
    return {material:'blood',mode:'cavity',loops:[border,...loops]};
  }
  // Misma tolerancia y orden de recorrido que el laboratorio 11.
  // Índices compactos para no crear cadenas y conjuntos por cada arista móvil.
  function contourLoops(edges){
    if(!edges.length)return [];
    const heads=new Map(),next=new Int32Array(2*edges.length);
    const keys=new Float64Array(next.length),used=new Uint8Array(edges.length);
    for(let i=next.length-1;i>=0;i--){
      const point=edges[i>>1][i&1];
      const x=Math.round(point[0]*1000),y=Math.round(point[1]*1000);
      if(!(Math.abs(x)<524288&&Math.abs(y)<524288))return sectionWorkbench.loops(edges);
      const key=x*1048576+y;
      keys[i]=key;
      next[i]=heads.get(key)??-1;
      heads.set(key,i);
    }
    const loops=[];
    for(let i=0;i<edges.length;i++){
      if(used[i])continue;
      used[i]=1;
      const loop=[edges[i][0],edges[i][1]],start=keys[2*i];
      let last=keys[2*i+1];
      while(last!==start){
        let entry=heads.get(last);
        while(entry!==-1&&used[entry>>1])entry=next[entry];
        if(entry===-1)break;
        const id=entry>>1,other=entry^1;
        used[id]=1;
        loop.push(edges[id][other&1]);
        last=keys[other];
      }
      if(last===start&&loop.length>3)loops.push(loop);
    }
    return loops;
  }
  function cut(model,p,motion=null){
    const tissueOrigin=motion?p.origin.clone().sub(motion.shift):p.origin;
    const slice=({vertices,indices},origin=tissueOrigin)=>{
      const edges=sectionWorkbench.intersect(vertices,indices,origin,p.u,p.d,p.n);
      return {edges,loops:contourLoops(edges)};
    };
    const liver=slice(model.liver),ra=slice(model.ra,p.origin),vessel=slice(model.surface,p.origin),portal=slice(model.portal);
    const artery=slice(model.artery),bile=slice(model.bile);
    const pool=atrialPool(ra.loops);
    const regions=[...atlasAcousticRegions.classify('liver','liver',liver.loops),
      ...(pool?[pool,{material:'myocardium',loops:ra.loops}]:[]),
      ...atlasAcousticRegions.classify('ivc','vessel',vessel.loops),
      ...atlasAcousticRegions.classify('portal','vessel',portal.loops),
      {material:'fibrous',loops:[],edges:portal.edges},
      {material:'blood',loops:artery.loops},
      {material:'fluid',loops:bile.loops},
      {material:'fibrous',loops:[],edges:bile.edges}];
    // Capa superficial sintética. La clasificación se comparte con el modo B.
    if(p.contact)regions.push({material:'fibrous',loops:p.contact.loops});
    return {liver,ra,vessel,regions,pool,portal,artery,bile,motion};
  }
  // Mapa anatómico independiente del color de presentación y del eco sintético.
  function territoryMap(section,p,w,h){
    const grid=bmodeEngine.rasterize([{material:'muscle',loops:section.liver.loops}],w,h,p.width/2,p.depth,'unassigned').grid;
    const step=p.width/w;
    const indices=new Int8Array(w*h).fill(-1);
    const center=p.point(-p.width/2+step/2,step/2);
    if(section.motion)center.sub(section.motion.shift);
    const scan=couinaud.scanRows(p.u,step,w);
    for(let row=0;row<h;row++){
      const q=center.clone().addScaledVector(p.d,row*step);
      const divisions=scan(q);
      let territory=-1;
      for(let col=0;col<w;col++,q.addScaledVector(p.u,step)){
        const i=row*w+col;
        if(divisions[col])territory=-1;
        if(grid[i]!==bmodeEngine.ids.muscle)continue;
        if(territory===-1)territory=couinaud.at(q.x,q.y,q.z);
        indices[i]=territory;
      }
    }
    return maskField(p,indices,w,h,-1);
  }
  // La identificación usa el relleno par-impar del corte, no la intensidad de eco.
  // Solo se busca un perfil si el punto está dentro de la luz de esa red.
  function inside(loops,x,y){
    let hit=false;
    for(const loop of loops){
      for(let i=0,j=loop.length-1;i<loop.length;j=i++){
        const [ax,ay]=loop[i],[bx,by]=loop[j];
        if((ay>y)!==(by>y)&&x<ax+(bx-ax)*(y-ay)/(by-ay))hit=!hit;
      }
    }
    return hit;
  }
  function inspect(section,p,u,v){
    if(![u,v].every(n=>Number.isFinite(n)&&n>=0&&n<=1))return null;
    const x=(u-.5)*p.width,y=v*p.depth;
    if(!inField(p,x,y))return null;
    const point=p.point(x,y);
    const H=hepaticAnatomy,T=hepaticTriad,position={x,y,point};
    if(p.contact&&inside(p.contact.loops,x,y))return {...position,key:'skin'};
    for(const [key,paths] of [['bile',T.biliary],['artery',T.arteries],['portal',H.trees.portal],['vessel',H.profiles]]){
      if(!inside(section[key].loops,x,y))continue;
      const rest=!section.motion?point:key==='vessel'?section.motion.inverse(point):point.clone().sub(section.motion.shift);
      return {...position,key,branch:H.nearestProfile(rest,paths).branch};
    }
    if(inside(section.ra.loops,x,y))return {...position,key:'ra'};
    if(section.pool&&inside(section.pool.loops,x,y))return {...position,key:'pool'};
    if(inside(section.liver.loops,x,y)){
      const q=section.motion?point.clone().sub(section.motion.shift):point;
      return {...position,key:'liver',segment:couinaud.at(q.x,q.y,q.z)};
    }
    return {...position,key:'background'};
  }
  function ultrasound(section,p,preview=false){
    const scan=p.sectorDeg?{kind:'sector',angle:p.sectorDeg/2}:{kind:'linear',aperture:p.width};
    const quality=preview?{width:264,height:180,rays:132,samples:180}:{width:528,height:360,rays:240,samples:340};
    return bmodeEngine.render(section.regions,{...quality,...scan,
      depth:p.depth,frequency:3,focus:8,gain:2.1,background:'fat'});
  }
  function radial(p,a,fraction=1){
    return [Math.sin(a)*p.depth*fraction,Math.cos(a)*p.depth*fraction];
  }
  // Recortar incluso si ambos extremos están fuera. Intersección del segmento
  // con los dos semiplanos de apertura y con el disco de profundidad.
  function clipSector(p,a,b,vertex){
    const [x,y]=a,dx=b[0]-x,dy=b[1]-y;
    let lo=0,hi=1;
    for(let sign=-1;sign<=1;sign+=2){
      const start=y*p.tangent+sign*x,end=b[1]*p.tangent+sign*b[0];
      if(start<0&&end<0)return;
      if(start<0)lo=Math.max(lo,start/(start-end));
      if(end<0)hi=Math.min(hi,start/(start-end));
    }
    if(hi<=lo)return;
    const r2=p.depth*p.depth;
    if(x*x+y*y>r2||b[0]*b[0]+b[1]*b[1]>r2){
      const A=dx*dx+dy*dy,B=x*dx+y*dy,C=x*x+y*y-r2;
      const disc=B*B-A*C;
      if(!A||disc<=0)return;
      const root=Math.sqrt(disc);
      lo=Math.max(lo,(-B-root)/A);hi=Math.min(hi,(-B+root)/A);
      if(hi<=lo)return;
    }
    vertex(x+lo*dx,y+lo*dy);vertex(x+hi*dx,y+hi*dy);
  }
  // Actualizar el campo y sus intersecciones sin recrear geometría en cada fase.
  // El número de extremos cambia incluso cuando la sonda permanece fija.
  function spatialLines(p,s,geometry){
    const half=p.width/2,h=p.depth;
    const corners=[[-half,0],[half,0],[half,h],[-half,h]];
    const rect=[[corners[0],corners[1],corners[2]],[corners[0],corners[2],corners[3]]];
    let position=geometry.getAttribute('position');
    let data=position?.array??new Float32Array(768),used=0;
    function vertex(x,y){
      if(used===data.length){
        const grown=new Float32Array(2*data.length);
        grown.set(data);data=grown;
      }
      data[used++]=p.origin.x+x*p.u.x+y*p.d.x;
      data[used++]=p.origin.y+x*p.u.y+y*p.d.y;
      data[used++]=p.origin.z+x*p.u.z+y*p.d.z;
    }
    function segment(a,b){vertex(a[0],a[1]);vertex(b[0],b[1]);}
    function outside(x,y){
      return (x< -half?1:x>half?2:0)|(y<0?4:y>h?8:0);
    }
    if(p.sectorDeg){
      let a=[0,0];
      for(let i=0;i<=96;i++){
        const b=radial(p,p.halfAngle*(i/48-1));
        segment(a,b);a=b;
      }
      segment(a,[0,0]);
    }else corners.forEach((a,i)=>segment(a,corners[(i+1)%4]));
    const cutKeys=[];
    for(const key of ['liver','ra','vessel','portal','artery','bile']){
      const startIndex=used,part=s[key];
      for(const [a,b] of part.edges){
        if(p.sectorDeg){clipSector(p,a,b,vertex);continue;}
        const ma=outside(a[0],a[1]),mb=outside(b[0],b[1]);
        if(ma&mb)continue;
        if(!(ma|mb)){segment(a,b);continue;}
        for(const [start,end] of sectionWorkbench.clip(a,b,rect))segment(start,end);
      }
      if(used>startIndex||inside(part.loops??[],0,h/2))cutKeys.push(key);
    }
    if(position?.array!==data){
      if(position)geometry=new THREE.BufferGeometry();
      position=new THREE.BufferAttribute(data,3).setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('position',position);
    }
    position.clearUpdateRanges();position.addUpdateRange(0,used);
    position.needsUpdate=true;
    geometry.setDrawRange(0,used/3);
    geometry.userData.cutKeys=cutKeys;
    // La parte inactiva conserva puntos viejos y no debe afectar al encuadre.
    geometry.boundingSphere??=new THREE.Sphere();
    geometry.boundingSphere.set(p.point(0,h/2),Math.hypot(half,h/2)+1e-5);
    return geometry;
  }
  // Eco ilustrativo del primer borde real de malla en el eje del haz.
  // El relleno inferido de la AD no genera una pared. La ida y la vuelta
  // comparten la escala temporal normalizada, sin modificar la señal del modo B.
  function beamPath(p,s,phase){
    let hit=null;
    for(const key of ['ra','vessel','portal','artery','bile','liver']){
      for(const [[x0,y0],[x1,y1]] of s[key].edges){
        if((x0>0)===(x1>0))continue;
        const depth=y0-x0*(y1-y0)/(x1-x0);
        if(depth>0&&depth<=p.depth&&(!hit||depth<hit.depth))hit={key,depth};
      }
    }
    const distance=phase*2*p.depth;
    const outgoing=distance<=p.depth?distance:null;
    const echo=hit&&distance>=hit.depth&&distance<=2*hit.depth?2*hit.depth-distance:null;
    return {hit,outgoing,echo};
  }
  // La sonda local tiene la cara en el origen, la marca en −X y el avance en −Z.
  function guidePose(p){
    const basis=new THREE.Matrix4().makeBasis(p.u,p.n,p.d.clone().negate());
    const side=(sign,near)=>p.sectorDeg?p.point(...radial(p,sign*p.halfAngle,near ? .29 : 1)):
      p.point(sign*p.width/2,near?0:p.depth);
    return {face:p.origin.clone(),orientation:new THREE.Quaternion().setFromRotationMatrix(basis),
      nearLeft:side(-1,true),nearRight:side(1,true),
      farLeft:side(-1,false),farRight:side(1,false),
      center:p.point(0,p.depth/2),size:Math.min(3,Math.max(1.45,p.width*.165))};
  }
  return {plane,cut,ultrasound,territoryMap,branchFrame,inspect,spatialLines,guidePose,beamPath,inField,poolMask};
})();
