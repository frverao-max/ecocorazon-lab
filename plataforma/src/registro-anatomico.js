// Patient frame in cm. Pure registration shared by the anatomy workbench and thorax.
const thoraxRegistration=(()=>{
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
 function create(data){
  const heartMatrix=new THREE.Matrix4().set(...data.heart_matrix.flat()),bodyMatrix=new THREE.Matrix4().set(...data.body_reference_matrix.flat());
  const vascular=data.vascular_registration,vascularKeys=new Set(vascular.keys),vascularMatrix=new THREE.Matrix4().set(...vascular.matrix.flat());
  const checks={proximalMaxDisplacement:0,correctedVertices:0,distal:{}};
  function registerHeart(raw){
   const vertices=new Float32Array(raw.v.length);
   for(let i=0;i<raw.v.length;i+=3){
    const source=V(raw.v[i],raw.v[i+1],raw.v[i+2]),p=source.clone().applyMatrix4(heartMatrix);
    if(vascularKeys.has(raw.key)){
     const native=source.clone().applyMatrix4(bodyMatrix),t=THREE.MathUtils.clamp((vascular.release_y_cm-native.y)/(vascular.release_y_cm-vascular.full_y_cm),0,1),weight=t*t*(3-2*t),original=p.clone();
     p.lerp(p.clone().applyMatrix4(vascularMatrix),weight);
     if(weight>0)checks.correctedVertices++;
     if(t===0)checks.proximalMaxDisplacement=Math.max(checks.proximalMaxDisplacement,p.distanceTo(original));
     if(native.y<vascular.full_y_cm){const a=checks.distal[raw.key]||(checks.distal[raw.key]={x:0,z:0,count:0});a.x+=p.x;a.z+=p.z;a.count++;}
    }
    vertices.set(p.toArray(),i);
   }
   return {...raw,v:vertices,kind:'heart'};
  }
  function registerLiver(raw){
   const v=[];for(let i=0;i<raw.v.length;i+=3)v.push(...V(...raw.v.slice(i,i+3)).applyMatrix4(bodyMatrix).toArray());
   return {...raw,v,kind:'liver'};
  }
  return{matrix:heartMatrix,registerHeart,registerLiver,checks};
 }
 return{create};
})();
