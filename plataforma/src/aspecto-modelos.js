// Shared presentation only. Hulls reuse geometry, never mutate anatomical data.
const modelDefinition=(()=>{
  const ramp=new THREE.DataTexture(new Uint8Array([52,110,180,245]),4,1,THREE.RedFormat);
  ramp.minFilter=ramp.magFilter=THREE.NearestFilter;ramp.generateMipmaps=false;ramp.needsUpdate=true;
  function ink(mesh,width=.018){
    const material=new THREE.MeshBasicMaterial({color:0x090e14,side:THREE.BackSide,depthWrite:true,clippingPlanes:mesh.material.clippingPlanes});
    material.onBeforeCompile=shader=>{shader.uniforms.inkWidth={value:width};shader.vertexShader='uniform float inkWidth;\n'+shader.vertexShader.replace('#include <begin_vertex>','vec3 transformed = position + normal * inkWidth;');};
    material.customProgramCacheKey=()=> 'ecocorazon-outline-v1';
    const outline=new THREE.Mesh(mesh.geometry,material);outline.name='Borde oscuro';outline.userData.presentationOnly=true;
    outline.onBeforeRender=()=>{if(material.clippingPlanes!==mesh.material.clippingPlanes){material.clippingPlanes=mesh.material.clippingPlanes;material.needsUpdate=true;}};
    mesh.add(outline);return outline;
  }
  function probeMaterial(color){return new THREE.MeshToonMaterial({color,gradientMap:ramp});}
  return{ink,probeMaterial};
})();
