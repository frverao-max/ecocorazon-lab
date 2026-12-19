// Perfiles de luz docentes, en el marco del atlas 15 (+X izquierda, +Y superior, +Z anterior).
// Anillos de entrada medidos en los tres componentes distales de ivc.
// Los radios y el paso intraluminal hacia la AD son inferidos.
const hepaticAnatomy = (() => {
  const branches = [
    {id:'rhv', name:'Derecha', color:'#4bd9db', rim:3074, junction:3,
      path:[[-12.45,-14.7,-4.68,.19],[-12.2,-12,-4.75,.22],[-11.92,-10.5,-4.78,.24],
        [-11.34,-9.46,-4.76,.26],[-10.5,-8.5,-4.8,.26],[-9.3,-7.75,-4.92,.27],
        [-7.6,-7,-5.02,.28],[-6.12,-6.25,-4.92,.29],[-5,-5.5,-4.66,.31],[-4.559,-5.185,-4.564,.32]]},
    {id:'mhv', name:'Media', color:'#ffc46b', rim:5121, junction:1,
      path:[[-10.13,-10.46,2.67,.16],[-9.8,-10,2.33,.2],[-9.02,-9.25,1.48,.23],
        [-7.97,-8.5,.11,.25],[-6.21,-7.75,-1.77,.28],[-4.83,-7,-3,.3],
        [-4.17,-6.5,-3.42,.31],[-3.75,-5.998,-3.666,.32]]},
    {id:'lhv', name:'Izquierda', color:'#c4a3ff', rim:6309, junction:2,
      path:[[-3.6,-10.5,4.22,.17],[-3.19,-9.25,3.85,.2],[-2.88,-8.5,3.23,.22],
        [-2.44,-7.5,1.96,.24],[-2.05,-6.55,.46,.25],[-2.01,-6.25,-.64,.26],
        [-2.25,-5.9,-1.9,.27],[-2.686,-5.637,-2.822,.28]]}
  ];
  const cava = {id:'ivc', name:'Vena cava inferior', color:'#5ca6f7',
    path:[[-3.94,-7.44,-4.68,.78],[-3.79,-6,-4.39,.79],[-3.66,-5.55,-3.97,.84],
      [-3.59,-5.1,-3.68,.9],[-3.55,-4.42,-3.25,1.02],[-3.53,-3.5,-2.62,1.14],
      [-3.55,-2.25,-2.2,.99],[-3.55,-1.45,-1.73,.9],[-3.55,-.5,-1.1,.8]]};
  const xyz = p => new THREE.Vector3(p[0],p[1],p[2]);
  const route = branch => [...branch.path, ...cava.path.slice(branch.junction)];
  const trees=hepaticTrees.create(cava,branches);
  const profiles = [cava,...branches.map(b=>({...b,path:[...b.path,[...cava.path[b.junction].slice(0,3),b.path.at(-1)[3]]]})),...trees.outflow];

  // Clasificar los bordes del corte con el mismo criterio de distancia del volumen.
  const axes=new WeakMap();
  function nearestProfile(point,paths){
    if(!axes.has(paths))axes.set(paths,paths.flatMap((branch,id)=>branch.path.slice(1).map((b,i)=>{
      const a=branch.path[i],delta=xyz(b).sub(xyz(a));
      return {branch,id:branch.owner??id,start:xyz(a),delta,length2:delta.lengthSq(),radius:a[3],dr:b[3]-a[3]};
    })));
    let best=Infinity,nearest;
    const offset=new THREE.Vector3();
    for(const s of axes.get(paths)){
      offset.subVectors(point,s.start);
      const t=Math.max(0,Math.min(1,offset.dot(s.delta)/s.length2));
      const d=offset.addScaledVector(s.delta,-t).length()-s.radius-t*s.dr;
      if(d<best){best=d;nearest=s;}
    }
    return nearest;
  }
  const ownerAt=point=>nearestProfile(point,profiles).id;

  // Unión implícita de segmentos con radio variable. Cada celda de frontera
  // aporta un vértice compartido por sus caras, incluso en la confluencia.
  function lumen(paths,step,smoothing=.18){
    const all=paths.flatMap(b=>b.path);
    const origin=[0,1,2].map(k=>Math.min(...all.map(p=>p[k]-p[3]))-4*step);
    const [nx,ny,nz]=origin.map((o,k)=>Math.ceil((Math.max(...all.map(p=>p[k]+p[3]))-o)/step)+6);
    const stride=[1,nx,nx*ny], size=nx*ny*nz;
    const field=new Float32Array(size).fill(10), owner=new Uint8Array(size);
    const minX=new Uint16Array(ny*nz).fill(nx),maxX=new Uint16Array(ny*nz);
    paths.forEach(({path},id)=>{
      for(let i=1;i<path.length;i++){
        const a=path[i-1], b=path[i], margin=Math.max(a[3],b[3])+2*step;
        const lo=origin.map((o,k)=>Math.floor((Math.min(a[k],b[k])-margin-o)/step));
        const hi=origin.map((o,k)=>Math.ceil((Math.max(a[k],b[k])+margin-o)/step));
        if(lo.some(v=>v<0)||hi.some((v,k)=>v>=[nx,ny,nz][k]))throw Error('El perfil excede el volumen de cálculo');
        const [dx,dy,dz]=b.map((v,k)=>v-a[k]),length2=dx*dx+dy*dy+dz*dz;
        for(let z=lo[2];z<=hi[2];z++)for(let y=lo[1];y<=hi[1];y++){
          const row=y+z*ny;
          minX[row]=Math.min(minX[row],lo[0]);
          maxX[row]=Math.max(maxX[row],hi[0]);
          const py=origin[1]+y*step-a[1],pz=origin[2]+z*step-a[2];
          for(let x=lo[0];x<=hi[0];x++){
            const px=origin[0]+x*step-a[0];
            const t=Math.max(0,Math.min(1,(px*dx+py*dy+pz*dz)/length2));
            const distance=Math.sqrt((px-t*dx)**2+(py-t*dy)**2+(pz-t*dz)**2)-a[3]-t*(b[3]-a[3]);
            const index=x+y*nx+z*nx*ny;
            const blend=Math.max(0,smoothing-Math.abs(distance-field[index]));
            if(distance<field[index])owner[index]=id;
            field[index]=Math.min(distance,field[index])-blend*blend/(4*smoothing);
          }
        }
      }
    });
    // En una cara con signos alternos, unir el par interior por el vértice exterior más cercano.
    // Evita aristas con cuatro caras en la discretización de la desembocadura.
    let changed;
    do {
      changed=false;
      for(let row=ny;row<ny*(nz-2);row++)for(let q=row*nx+minX[row],end=row*nx+maxX[row];q<=end;q++){
        if(field[q]>.2||field[q]<-.2)continue;
        for(let axis=0;axis<3;axis++){
          const u=stride[axis],v=stride[(axis+1)%3];
          const inside=field[q]<0;
          if((field[q+u]<0)===inside||(field[q+v]<0)===inside||(field[q+u+v]<0)!==inside)continue;
          const a=inside?q+u:q, b=inside?q+v:q+u+v;
          field[field[a]<field[b]?a:b]=-.001;
          changed=true;
        }
      }
    }while(changed);
    const offsets=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*ny+nx,nx*ny+nx+1];
    const vertices=[],indices=[],labels=[], cells=new Int32Array(size).fill(-1);
    for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=minX[y+z*ny];x<=maxX[y+z*ny];x++){
      const q=x+y*nx+z*nx*ny;
      if(Math.abs(field[q])>2*step)continue;
      let count=0;
      const sum=[0,0,0];
      for(let corner=0;corner<8;corner++){
        const j=q+offsets[corner];
        for(let axis=0;axis<3;axis++){
          if(corner & (1<<axis))continue;
          const a=field[j],b=field[j+stride[axis]];
          if((a<0)===(b<0))continue;
          for(let k=0;k<3;k++)sum[k]+=(corner>>k)&1;
          sum[axis]+=a/(a-b);
          count++;
        }
      }
      if(!count)continue;
      cells[q]=labels.length;
      labels.push(owner[q]);
      vertices.push(...[x,y,z].map((v,k)=>origin[k]+step*(v+sum[k]/count)));
      for(let axis=0;axis<3;axis++){
        if((field[q]<0)===(field[q+stride[axis]]<0))continue;
        const u=stride[(axis+1)%3],v=stride[(axis+2)%3];
        const a=cells[q],b=cells[q-u],c=cells[q-u-v],d=cells[q-v];
        if(Math.min(a,b,c,d)<0)throw Error('Falta una cara en la unión venosa');
        if(field[q]<0)indices.push(a,b,c,a,c,d);
        else indices.push(a,c,b,a,d,c);
      }
    }
    return {vertices:Float32Array.from(vertices),indices:Uint32Array.from(indices),labels:Uint8Array.from(labels)};
  }

  // Inspección del grafo triangular. Los bordes internos deben usarse dos veces en sentidos opuestos.
  function topology({vertices,indices}){
    const n=vertices.length/3,parents=Int32Array.from({length:n},(_,i)=>i);
    const edges=new Map();
    function root(i){
      while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i];}
      return i;
    }
    for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){
      const a=indices[i+j],b=indices[i+(j+1)%3];
      if(a>=n||b>=n||a===b)throw Error('Índice de superficie inválido');
      parents[root(a)]=root(b);
      const key=Math.min(a,b)*n+Math.max(a,b);
      edges.set(key,(edges.get(key)||0)+(a<b?1:65536));
    }
    let errors=0;
    for(const value of edges.values())if(value!==65537)errors++;
    return {components:new Set(parents.map(root)).size,errors,euler:n-edges.size+indices.length/3};
  }

  function load(heart,thorax){
    const find=(list,name)=>list.find(m=>m.name===name);
    const ra=find(heart,'ra'), ivc=find(heart,'ivc'), liver=find(thorax,'liver');
    const gap= new THREE.Vector3().fromArray(ra.vertices,11102*3)
      .distanceTo(new THREE.Vector3().fromArray(ivc.vertices,2240*3))*10;
    const surface=lumen(profiles,.112),checks=topology(surface);
    const portal=lumen(trees.portal,.108),portalChecks=topology(portal);
    const artery=lumen(hepaticTriad.arteries,.082,.068),arteryChecks=topology(artery);
    const bile=lumen(hepaticTriad.biliary,.082,.076),bileChecks=topology(bile);
    if([checks,portalChecks,arteryChecks,bileChecks].some(t=>t.components!==1||t.errors||t.euler!==2)||!Number.isFinite(gap)||gap>.5)
      throw Error('Revisar continuidad de la luz o registro VCI–AD');
    surface.paths=surface.labels.slice();
    surface.labels=surface.paths.map(id=>profiles[id].owner??id);
    return {ra,ivc,liver,surface,checks,gap,portal,portalChecks,artery,bile,arteryChecks,bileChecks};
  }
  return {load,branches,cava,route,xyz,topology,ownerAt,nearestProfile,trees,profiles};
})();
