// Qualitative contact model for the teaching phantom, in cm. The load and
// internal support are normalized controls, NOT pressure measurements.
const practiceCompression=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function create(config){
    const c=config;
    function influence(contact,x,y,depth=0){
      if(!contact?.enabled||contact.load<=0)return 0;
      return clamp(contact.load,0,1)*Math.exp(-((x-contact.x)**2+(y-contact.y)**2)/(2*c.footprint_cm**2))*Math.exp(-Math.max(0,depth)/c.depth_decay_cm);
    }
    function indentation(contact,x,y,depth=0){return c.indentation_cm*influence(contact,x,y,depth);}
    function response(type,fill,load){
      const profile=c.profiles[type]||c.profiles.vein;
      const internal=profile.support_base+profile.support_gain*clamp(fill,0,1);
      const t=clamp((load-internal)/profile.transition,0,1),collapse=(1-c.minimum_height)*t*t*(3-2*t);
      return{height:1-collapse,width:1+c.lateral_bulge*collapse,collapse};
    }
    function tube(item,objectMatrix,surfaceMatrix,contact){
      if(!contact?.enabled||item.kind!=='vessel')return null;
      const toSurface=surfaceMatrix.clone().invert().multiply(objectMatrix);
      const worldNormal=V(0,0,1).transformDirection(surfaceMatrix);
      const direction=worldNormal.clone().transformDirection(objectMatrix.clone().invert());
      const radial=Math.hypot(direction.x,direction.z);
      const nx=radial>1e-8?direction.x/radial:0,nz=radial>1e-8?direction.z/radial:1;
      // Translation is expressed in object-local cm; scales are uniform.
      const scale=V().setFromMatrixScale(objectMatrix).x;
      function coefficients(y){
        const centre=V(0,y,0).applyMatrix4(toSurface),depth=Math.max(0,-centre.z);
        const load=influence(contact,centre.x,centre.y,depth)*radial;
        const r=response(item.vesselType||'vein',item.internalSupport??c.profiles.vein.default_fill,load);
        return{...r,shift:-indentation(contact,centre.x,centre.y,depth)*radial/Math.max(.01,scale),load};
      }
      function forward(x,y,z){const r=coefficients(y),d=(x*nx+z*nz)*r.height+r.shift,l=(-x*nz+z*nx)*r.width;return[d*nx-l*nz,y,d*nz+l*nx];}
      function inverse(x,y,z){const r=coefficients(y),d=(x*nx+z*nz-r.shift)/r.height,l=(-x*nz+z*nx)/r.width;return[d*nx-l*nz,y,d*nz+l*nx];}
      return{forward,inverse,coefficients,summary:()=>({type:item.vesselType||'vein',internalSupport:item.internalSupport,radial,...coefficients(0)})};
    }
    return{influence,indentation,response,tube};
  }
  return{create};
})();
