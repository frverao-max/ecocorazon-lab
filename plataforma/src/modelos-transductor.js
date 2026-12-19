// Reproducible generic training probes. The acoustic-face centre is (0,0,0):
// changing the probe must never move the support or alter hand orientation.
const probeModels=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function rounded(w,h,r){
    const s=new THREE.Shape();s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);return s;
  }
  function curveZ(x,spec){const radius=spec.curve||0;return radius?radius-Math.sqrt(Math.max(.0001,radius*radius-x*x)):0;}
  function bodyGeometry(spec){
    const curve=new THREE.CatmullRomCurve3(spec.profile.map(([z,w,h])=>V(w,h,z)),false,'centripetal');
    const n=64,m=80,vertices=[],indices=[];
    for(let j=0;j<=m;j++){
      const p=curve.getPoint(j/m),w=Math.max(.05,p.x),h=Math.max(.05,p.y);
      for(let i=0;i<n;i++){
        const a=2*Math.PI*i/n,c=Math.cos(a),s=Math.sin(a),x=w*Math.sign(c)*Math.abs(c)**.65,y=h*Math.sign(s)*Math.abs(s)**.65;
        vertices.push(x,y,p.z+curveZ(x,spec)*Math.max(0,1-j/m*5));
      }
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;indices.push(a,b,a+n,b,b+n,a+n);}
    for(const [j,flip]of [[0,true],[m,false]]){const centre=vertices.length/3;vertices.push(0,0,spec.profile[j===0?0:spec.profile.length-1][0]);for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;indices.push(centre,flip?b:a,flip?a:b);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();return g;
  }
  function acousticFace(spec){
    const [w,h]=spec.face;
    if(!spec.curve){const g=new THREE.ExtrudeGeometry(rounded(w,h,Math.min(.055,h*.42)),{depth:.045,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.012,bevelThickness:.01,curveSegments:12});g.translate(0,0,.01);return g;}
    const v=[],f=[],n=48;
    for(let side=0;side<2;side++)for(let i=0;i<=n;i++){const x=-w+2*w*i/n;for(const y of [-h,h])v.push(x,y,curveZ(x,spec)+side*.055);}
    const row=(n+1)*2;
    for(let i=0;i<n;i++){
      const a=i*2,b=a+2;f.push(a,b,a+1,b,b+1,a+1,a+row,a+1+row,b+row,b+row,a+1+row,b+1+row);
      f.push(a,a+row,b,b,a+row,b+row,a+1,b+1,a+1+row,b+1,b+1+row,a+1+row);
    }
    for(const a of [0,n*2])f.push(a,a+1,a+row,a+1,a+1+row,a+row);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(f);g.computeVertexNormals();return g;
  }
  function beamGeometry(spec){
    const v=[],depth=spec.scanDepth||1.65,[w]=spec.face;
    if(spec.kind==='linear')v.push(-w,0,0,w,0,0,-w,0,-depth,w,0,0,w,0,-depth,-w,0,-depth);
    else for(let i=0;i<48;i++){
      const a=(-spec.sector/2+spec.sector*i/48)*Math.PI/180,b=(-spec.sector/2+spec.sector*(i+1)/48)*Math.PI/180;
      if(spec.curve){const x1=-w+2*w*i/48,x2=-w+2*w*(i+1)/48,z1=curveZ(x1,spec),z2=curveZ(x2,spec);v.push(x1,0,z1,x2,0,z2,x1+Math.sin(a)*depth,0,z1-Math.cos(a)*depth,x2,0,z2,x2+Math.sin(b)*depth,0,z2-Math.cos(b)*depth,x1+Math.sin(a)*depth,0,z1-Math.cos(a)*depth);}
      else v.push(0,0,0,Math.sin(a)*depth,0,-Math.cos(a)*depth,Math.sin(b)*depth,0,-Math.cos(b)*depth);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));return g;
  }
  function build(spec){
    const group=new THREE.Group(),parts=[];
    const shellMat=modelDefinition.probeMaterial(0xd1d9df);
    function mesh(geometry,material,title,text){const m=new THREE.Mesh(geometry,material);m.userData.help={title,text};group.add(m);parts.push(m);if(title==='Mango del transductor'||title==='Cara acústica'||title==='Alivio de tensión')modelDefinition.ink(m,title==='Mango del transductor'?.011:.006);return m;}
    mesh(bodyGeometry(spec),shellMat,'Mango del transductor','Es la parte que sujetas. La rotación y las inclinaciones actúan alrededor del centro de la cara acústica.');
    const face=mesh(acousticFace(spec),new THREE.MeshStandardMaterial({color:0x253747,roughness:.88,metalness:0}),'Cara acústica','Esta cara se apoya sobre la piel con gel. El centro señalado es el punto de apoyo de esta práctica.');
    const [w,h]=spec.face,contour=rounded(w+.025,h+.025,Math.min(.065,h*.45)).getPoints(64).map(p=>V(p.x,p.y,.085+curveZ(p.x,spec)));
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(contour,true),100,.013,7,true),new THREE.MeshStandardMaterial({color:0x15202c,roughness:.85}),'Borde de la cara acústica','Delimita la superficie de contacto. No es el indicador de orientación.');
    const p=spec.profile[Math.min(3,spec.profile.length-1)],marker=mesh(new THREE.SphereGeometry(.064,24,18),new THREE.MeshStandardMaterial({color:0x168bff,roughness:.38}),'Marca de orientación','La marca azul docente identifica un lado del transductor y del plano del haz. Al usar Rotate gira con la sonda.');
    marker.position.set(-p[1]*.78,-p[2]*.9,p[0]);marker.scale.set(.75,.65,1);
    const length=spec.profile.at(-1)[0];
    const neck=mesh(new THREE.CylinderGeometry(.108,.15,.25,32),new THREE.MeshStandardMaterial({color:0x8496a4,roughness:.74}),'Alivio de tensión','La unión flexible protege la salida del cable. El cable no define el eje de giro de la sonda.');neck.rotation.x=Math.PI/2;neck.position.z=length+.08;
    for(let i=0;i<4;i++){const ring=mesh(new THREE.TorusGeometry(.108-i*.005,.009,6,32),new THREE.MeshStandardMaterial({color:0x596c7c,roughness:.9}),'Alivio de tensión','Anillos flexibles de la salida del cable.');ring.position.z=length+.03+i*.045;}
    const cable=new THREE.CubicBezierCurve3(V(0,0,length+.19),V(0,0,length+.66),V(1.0,-.13,length+.68),V(1.42,-.32,length+.02));
    mesh(new THREE.TubeGeometry(cable,64,.055,14,false),new THREE.MeshStandardMaterial({color:0xa9b8c2,roughness:.75}),'Cable','Conecta la sonda al equipo. Aquí acompaña a la pieza para ayudar a reconocer la orientación.');
    const beam=new THREE.Mesh(beamGeometry(spec),new THREE.MeshBasicMaterial({color:0x36c8e8,transparent:true,opacity:.19,depthWrite:false,side:THREE.DoubleSide}));group.add(beam);
    const angle=-(spec.sector||80)*Math.PI/360,deep=spec.scanDepth||1.65;
    const start=spec.kind==='sector'?V(0,0,0):V(-w,0,curveZ(-w,spec));
    const end=spec.kind==='linear'?V(-w,0,-deep):start.clone().add(V(Math.sin(angle)*deep,0,-Math.cos(angle)*deep));
    const edge=new THREE.Line(new THREE.BufferGeometry().setFromPoints([start,end]),new THREE.LineBasicMaterial({color:0xffb000,transparent:true,opacity:.95,depthTest:false}));edge.renderOrder=39;beam.add(edge);
    let currentDepth=spec.scanDepth||1.65;
    function setDepth(depth){
      if(Math.abs(depth-currentDepth)<1e-8)return;currentDepth=depth;
      const geometry=beamGeometry({...spec,scanDepth:depth});beam.geometry.dispose();beam.geometry=geometry;
      const end=spec.kind==='linear'?V(-w,0,-depth):start.clone().add(V(Math.sin(angle)*depth,0,-Math.cos(angle)*depth));
      edge.geometry.dispose();edge.geometry=new THREE.BufferGeometry().setFromPoints([start,end]);
    }
    return{group,parts,beam,marker,edge,face,setDepth,dispose(){const geometries=new Set(),materials=new Set();group.traverse(m=>{if(m.geometry)geometries.add(m.geometry);if(m.material)for(const material of Array.isArray(m.material)?m.material:[m.material])materials.add(material);});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}};
  }
  // The transducer geometry is the source for both geometric acquisition engines.
  function fieldTrianglesCm(spec,depthCm){
    const units=4.8,geometry=beamGeometry({...spec,scanDepth:depthCm/units}),positions=geometry.attributes.position;
    const triangles=[];
    for(let i=0;i<positions.count;i+=3){
      triangles.push([0,1,2].map(k=>[positions.getX(i+k)*units,-positions.getZ(i+k)*units]));
    }
    geometry.dispose();return triangles;
  }
  return{build,fieldGeometry:beamGeometry,fieldTrianglesCm};
})();
