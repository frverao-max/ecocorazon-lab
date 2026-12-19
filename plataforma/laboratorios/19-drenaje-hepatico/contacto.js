'use strict';
// Contacto cuasiestático local del 19. Marco en cm: u lateral, n deslizamiento,
// d hacia dentro. El apoyo no persigue la excursión cardiopulmonar.
const hepaticSkin=(()=>{
  const X=4,Y=7.5;
  const clamp=t=>Math.max(0,Math.min(1,t));
  function fade(distance,range){
    const t=clamp(distance/range);
    return 1-t*t*(3-2*t);
  }
  function create(model,heart,thorax,practice){
    const compression=practiceCompression.create(practice.targets.compression);
    const spec=practice.probes.find(q=>q.id==='sector-adult');
    const surfaces=[...thorax,...heart,model.surface,model.portal,model.artery,model.bile];
    let base=null,last=null;
    // La ventana de detalle puede empezar en el interior de un órgano.
    // Calcular una cota de referencia sobre todo el recorrido antes de deslizar.
    function reference(p,slide){
      const {u,restD:d,restN:n}=p;
      const zero=p.origin.clone().addScaledVector(n,-slide);
      if(base&&zero.distanceToSquared(base.zero)<1e-16&&u.equals(base.u)&&d.equals(base.d))return base;
      let nearest=Infinity;
      for(const {vertices:v} of surfaces){
        for(let i=0;i<v.length;i+=3){
          const a=v[i]-zero.x,b=v[i+1]-zero.y,c=v[i+2]-zero.z;
          if(Math.abs(a*u.x+b*u.y+c*u.z)>X+.8||Math.abs(a*n.x+b*n.y+c*n.z)>Y+.8)continue;
          nearest=Math.min(nearest,a*d.x+b*d.y+c*d.z);
        }
      }
      const extension=Math.max(0,Math.ceil((2-nearest)*10)/10);
      const origin=zero.clone().addScaledVector(d,-extension);
      base={zero,u,d,n,origin,extension,nearest};
      last=null;
      return base;
    }
    function attach(p,slide,value){
      if(!p.sectorDeg)return p;
      const ref=reference(p,slide),load=clamp(value);
      const cosine=p.d.dot(ref.d),sine=p.d.dot(ref.n);
      const depth=p.depth+ref.extension;
      if(!last||last.slide!==slide||last.load!==load||last.sine!==sine||last.depth!==depth){
        const touch={enabled:true,x:0,y:0,load};
        const drop=compression.indentation(touch,0,0);
        const size=Math.min(3,Math.max(1.45,depth*22/15*.165));
        const halfX=spec.face[0]*size,halfY=spec.face[1]*size;
        // En la huella, la tangente es la cara rígida inclinada. Fuera, unir
        // de forma suave al campo de compresión y al borde fijo de la ventana.
        function height(x,y){
          const dx=Math.max(0,Math.abs(x)-halfX-.08);
          const dy=Math.max(0,Math.abs(y)-halfY*cosine-.065);
          const normal=compression.indentation(touch,dx,dy);
          const slope=-y*sine/cosine*fade(dx,.85)*fade(dy,.68);
          return (normal+slope)*fade(Math.abs(x)-2,2)*fade(Math.abs(y+slide)-5.9,1.6);
        }
        function thickness(x,y){
          return .22*(1-.22*compression.influence(touch,x,y));
        }
        // Intersección del plano inclinado con la cara interna del estrato.
        function inner(x){
          let a=0,b=1;
          for(let i=0;i<20;i++){
            const r=(a+b)/2,y=r*sine;
            if(drop+r*cosine<height(x,y)+thickness(x,y))a=r;else b=r;
          }
          return (a+b)/2;
        }
        const border=Array.from({length:33},(_,i)=>[(i-16)/16,inner((i-16)/16)]);
        const loops=[[[-1,0],...border,[1,0]]];
        const resting=ref.origin.clone().addScaledVector(ref.n,slide);
        const pivot=resting.clone().addScaledVector(ref.d,drop);
        last={ref,slide,depth,load,sine,cosine,halfX,halfY,drop,height,thickness,
          loops,resting,pivot,extension:ref.extension};
      }
      p.origin.copy(last.pivot);
      p.contact=last;
      p.depth=depth;p.width=depth*22/15;
      return p;
    }
    return {attach};
  }
  // Malla reutilizable. Las filas se concentran alrededor del apoyo para que
  // una fila y una columna pasen exactamente por él a cualquier desplazamiento.
  function build(){
    const group=new THREE.Group(),nx=80,ny=160,stride=nx+1;
    const geometry=new THREE.PlaneGeometry(2*X,2*Y,nx,ny);
    const vertices=geometry.getAttribute('position').setUsage(THREE.DynamicDrawUsage);
    const colors=new THREE.BufferAttribute(new Float32Array(vertices.count*3),3);
    geometry.setAttribute('color',colors);
    const patch=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({
      color:0xffffff,vertexColors:true,side:THREE.DoubleSide,transparent:true,
      opacity:.63,roughness:.83,depthWrite:false}));
    patch.renderOrder=2;
    group.add(patch);
    const rim=[];
    for(let i=0;i<=nx;i++)rim.push(i);
    for(let i=1;i<=ny;i++)rim.push(i*stride+nx);
    for(let i=nx-1;i>=0;i--)rim.push(ny*stride+i);
    for(let i=ny-1;i>0;i--)rim.push(i*stride);
    const lineGeo=new THREE.BufferGeometry();
    const line=new THREE.BufferAttribute(new Float32Array(rim.length*3),3);
    lineGeo.setAttribute('position',line);
    const outline=new THREE.LineLoop(lineGeo,new THREE.LineBasicMaterial({
      color:0xffccaa,transparent:true,opacity:.75,depthWrite:false}));
    group.add(outline);
    // Mostrar la huella del cabezal y el perfil transversal en la superficie.
    const trackGeo=new THREE.BufferGeometry();
    const track=new THREE.BufferAttribute(new Float32Array((ny+1)*3),3);
    trackGeo.setAttribute('position',track);
    const profile=new THREE.Line(trackGeo,new THREE.LineBasicMaterial({
      color:0xffddbc,transparent:true,opacity:.88,depthWrite:false}));
    profile.renderOrder=3;
    group.add(profile);
    const warm=new THREE.Color(0xeeb493),deep=new THREE.Color(0xba715f),shade=new THREE.Color();
    let prev;
    function update(c){
      group.visible=!!c;
      if(!c||c===prev)return;
      prev=c;
      const ref=c.ref;
      group.position.copy(ref.origin);
      group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ref.u,ref.n,ref.d.clone().negate()));
      for(let j=0;j<=ny;j++){
        const t=1-2*j/ny;
        const y=t*(1.6+(Y-Math.sign(t)*c.slide-1.6)*Math.abs(t));
        const v=c.slide+y;
        const half=X-1.1*(1-fade(Math.abs(v)-Y+1.1,1.1));
        for(let i=0;i<=nx;i++){
          const x=(2*i/nx-1)*half,k=j*stride+i,z=c.height(x,y);
          vertices.setXYZ(k,x,v,-z);
          shade.copy(warm).lerp(deep,clamp(z*1.38));
          colors.setXYZ(k,shade.r,shade.g,shade.b);
          if(i===nx/2)track.setXYZ(j,x,v,-z+.006);
        }
      }
      rim.forEach((index,i)=>line.copyAt(i,vertices,index));
      for(const attr of [vertices,colors,line,track])attr.needsUpdate=true;
      geometry.computeVertexNormals();
      for(const g of [geometry,lineGeo,trackGeo])g.computeBoundingSphere();
    }
    return {group,update,vertices,centerIndex:ny/2*stride+nx/2};
  }
  // Vista ampliada en el plano de inclinación. La escala es uniforme en cm.
  function drawProfile(canvas,c){
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,k=w/6.8;
    ctx.clearRect(0,0,w,h);
    ctx.save();ctx.translate(w/2,h*.57);ctx.scale(k,k);
    const path=(bottom=false)=>{
      ctx.beginPath();
      for(let i=-90;i<=90;i++){
        const y=i*.04;
        ctx.lineTo(y,c.height(0,y)+(bottom?c.thickness(0,y):0));
      }
      ctx.lineTo(3.6,4);ctx.lineTo(-3.6,4);ctx.closePath();
    };
    path();ctx.fillStyle='#f0ad89';ctx.fill();
    path(true);ctx.fillStyle='#834f45';ctx.fill();
    ctx.setLineDash([.12,.09]);ctx.strokeStyle='#ffe5ce';ctx.lineWidth=.035;
    ctx.beginPath();ctx.moveTo(-3.6,0);ctx.lineTo(3.6,0);ctx.stroke();ctx.setLineDash([]);
    ctx.translate(0,c.drop);ctx.rotate(-Math.atan2(c.sine,c.cosine));
    const b=c.halfY;
    ctx.fillStyle='#c1d2de';
    ctx.beginPath();ctx.moveTo(-b,-.12);ctx.bezierCurveTo(-b,-.6,-.94,-1,-.77,-3.6);
    ctx.lineTo(.77,-3.6);ctx.bezierCurveTo(.94,-1,b,-.6,b,-.12);ctx.closePath();ctx.fill();
    ctx.fillStyle='#354957';ctx.fillRect(-b,-.17,2*b,.17);
    ctx.strokeStyle='#86ffe9';ctx.lineWidth=.05;
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,3.6);ctx.stroke();
    ctx.fillStyle='#083b42';ctx.beginPath();ctx.arc(0,0,.115,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.restore();
  }
  return {create,build,drawProfile};
})();
