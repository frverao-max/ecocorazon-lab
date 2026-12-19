// Partición docente en cm. El marco del registro es X izquierda, Y craneal, Z anterior.
// Los planos y los centros de rotulación se ajustan al hígado del laboratorio 15.
const couinaud=(()=>{
  const territories=[
    ['I','Caudado','#f6cc6f',[-3.1,-8,-2.65],'P1','Vena corta → VCI'],
    ['II','Lateral izquierdo superior','#3ec6c3',[3.6,-7.8,1.1],'P2','Vena izquierda'],
    ['III','Lateral izquierdo inferior','#488fd8',[3.5,-12.75,2.85],'P3','Vena izquierda'],
    ['IVa','Medial izquierdo superior','#ad95ee',[-4.8,-8,1.9],'P4a','Vena media'],
    ['IVb','Medial izquierdo inferior','#8664ca',[-5.1,-13.8,3.25],'P4b','Venas media e izquierda'],
    ['V','Anterior derecho inferior','#df9162',[-10.95,-14.8,.1],'P5','Venas media y derecha'],
    ['VI','Posterior derecho inferior','#c45974',[-10.5,-14.25,-6.7],'P6','Vena derecha'],
    ['VII','Posterior derecho superior','#e37f95',[-9.75,-7.4,-7.25],'P7','Vena derecha'],
    ['VIII','Anterior derecho superior','#e4b659',[-10.8,-5.9,-1.6],'P8','Venas derecha y media']
  ].map(([name,title,color,center,supply,drain],id)=>({
    id,key:'seg_'+name,name,title,color,center,supply,drain,rgb:new THREE.Color(color).getHex()
  }));
  // Una sola regla para la superficie, los tabiques interiores y el corte. IV tiene dos porciones.
  const planes=[
    [1,0,0,5.185],[1,0,0,.825],[0,0,1,1.205],[0,1,0,10.705], // caudado
    [1,0,.86,7.04],[-.032,0,1,4.475],[1,0,-.16,2.425],       // divisiones longitudinales
    [0,1,0,11.435],[0,1,0,10.905],[0,1,-.32,10.165]            // nivel de los pedículos
  ];
  // Facetas oblicuas alrededor del pedículo P1, conservando la cara posterior nativa.
  // Evitan proyectar una caja rectangular hasta el hilio y la cúpula.
  for(const [x,y,z] of [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],
      [1,0,1],[-1,0,1],[0,1,1],[0,-1,1]]){
    const a=x/2.18,b=y/3.35,c=z/1.95;
    planes.push([a,b,c,3.005*a+7.355*b+3.155*c-Math.SQRT2]);
  }
  const dist=([a,b,c,d],x,y,z)=>a*x+b*y+c*z+d;
  function caudate(x,y,z){
    if(x< -5.185||x>-.825||z> -1.205||y< -10.705)return false;
    for(let i=10;i<planes.length;i++)if(dist(planes[i],x,y,z)>0)return false;
    return true;
  }
  function at(x,y,z){
    if(caudate(x,y,z))return 0;
    if(dist(planes[4],x,y,z)<0){
      const superior=dist(planes[7],x,y,z)>0;
      return dist(planes[5],x,y,z)<0?(superior?7:6):(superior?8:5);
    }
    if(dist(planes[6],x,y,z)>0)return dist(planes[9],x,y,z)>0?1:2;
    return dist(planes[8],x,y,z)>0?3:4;
  }
  const point=v=>new THREE.Vector3(...v);
  function divide(poly,plane){
    const d=poly.map(p=>dist(plane,p.x,p.y,p.z));
    if(Math.min(...d)>=-1e-8||Math.max(...d)<=1e-8)return [poly];
    const plus=[],minus=[];
    for(let i=0;i<poly.length;i++){
      const j=(i+1)%poly.length;
      if(d[i]>=-1e-8)plus.push(poly[i]);
      if(d[i]<=1e-8)minus.push(poly[i]);
      if((d[i]>1e-8&&d[j]<-1e-8)||(d[i]<-1e-8&&d[j]>1e-8)){
        const cut=poly[i].clone().lerp(poly[j],d[i]/(d[i]-d[j]));
        plus.push(cut);minus.push(cut);
      }
    }
    return [plus,minus];
  }
  function build(liver){
    const buffers=territories.map(()=>({outer:[],inner:[]}));
    function emit(out,poly){
      for(let j=1;j<poly.length-1;j++)for(const p of [poly[0],poly[j],poly[j+1]])out.push(p.x,p.y,p.z);
    }
    function partition(triangle,normal,skip){
      let pieces=[triangle];
      for(let k=0;k<planes.length;k++){
        if(k===skip)continue;
        const next=[];
        for(const poly of pieces)next.push(...divide(poly,planes[k]));
        pieces=next;
      }
      for(const poly of pieces){
        const c=poly.reduce((s,v)=>s.add(v),new THREE.Vector3()).multiplyScalar(1/poly.length);
        if(!normal){emit(buffers[at(c.x,c.y,c.z)].outer,poly);continue;}
        c.addScaledVector(normal,.00001);
        const a=at(c.x,c.y,c.z);
        c.addScaledVector(normal,-.00002);
        const b=at(c.x,c.y,c.z);
        if(a!==b){emit(buffers[b].inner,poly);emit(buffers[a].inner,poly.slice().reverse());}
      }
    }
    const {vertices,indices}=liver;
    const pts=Array.from({length:vertices.length/3},(_,i)=>new THREE.Vector3().fromArray(vertices,3*i));
    for(let i=0;i<indices.length;i+=3)partition([pts[indices[i]],pts[indices[i+1]],pts[indices[i+2]]]);
    // Cortar cada plano en la malla original y repartir sus caras entre territorios vecinos.
    planes.forEach(([a,b,c,d],k)=>{
      const normal=point([a,b,c]),origin=normal.clone().multiplyScalar(-d/normal.lengthSq());
      normal.normalize();
      const u=normal.clone().cross(Math.abs(a)<.5?point([1,0,0]):point([0,1,0])).normalize();
      const v=normal.clone().cross(u);
      const loops=sectionWorkbench.loops(sectionWorkbench.intersect(vertices,indices,origin,u,v,normal));
      for(const loop of loops){
        const flat=loop.slice(0,-1).map(([x,y])=>new THREE.Vector2(x,y));
        const pts=flat.map(p=>origin.clone().addScaledVector(u,p.x).addScaledVector(v,p.y));
        for(const face of THREE.ShapeUtils.triangulateShape(flat,[]))partition(face.map(i=>pts[i]),normal,k);
      }
    });
    return buffers;
  }
  // En una fila del monitor, cada semiespacio solo puede cambiar al cruzar
  // su plano. Señalar las dos columnas del cruce para resolver también los empates.
  function scanRows(u,step,width){
    const divisions=new Uint8Array(width);
    const slopes=planes.map(p=>step*(p[0]*u.x+p[1]*u.y+p[2]*u.z));
    return q=>{
      divisions.fill(0);
      for(let i=0;i<planes.length;i++){
        const d=dist(planes[i],q.x,q.y,q.z),s=slopes[i];
        if(Math.abs(s)<1e-12){
          if(Math.abs(d)<1e-8)divisions.fill(1);
          continue;
        }
        const x=Math.floor(-d/s);
        if(x>=0&&x<width)divisions[x]=1;
        if(x>=-1&&x+1<width)divisions[x+1]=1;
      }
      return divisions;
    };
  }
  return {territories,at,build,scanRows};
})();
