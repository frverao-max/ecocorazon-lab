// Local coordinates (cm). Slide translates; rotations keep the acoustic pivot.
const probeKinematics=(()=>{
 function rotate(rotation,axis,degrees){return rotation.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axis,degrees*Math.PI/180)).normalize();}
 function basis(rotation){return{horizontal:new THREE.Vector3(1,0,0).applyQuaternion(rotation),forward:new THREE.Vector3(0,0,-1).applyQuaternion(rotation),normal:new THREE.Vector3(0,1,0).applyQuaternion(rotation)};}
 function transform(position,rotation){return new THREE.Matrix4().compose(position,rotation,new THREE.Vector3(1,1,1));}
 return{rotate,basis,transform};
})();
