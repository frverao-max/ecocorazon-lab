// Reader for the uncompressed GLB v2 reference models used in the workshops.
// Their mesh nodes have identity transformations and indexed triangles.
const atlasGlb=(()=>{
 function read(buffer,unitScale=100){
  const view=new DataView(buffer);
  if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2)throw Error('Se requiere GLB v2');
  const length=view.getUint32(12,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,length))),startBinary=20+length+8;
  function get(id){
   const a=meta.accessors[id],b=meta.bufferViews[a.bufferView],components={SCALAR:1,VEC3:3}[a.type],size={5123:2,5125:4,5126:4}[a.componentType];
   if(!components||!size)throw Error('Accessor no compatible con los modelos de referencia');
   const start=startBinary+(b.byteOffset||0)+(a.byteOffset||0),stride=b.byteStride||size*components,values=[];
   for(let i=0;i<a.count;i++)for(let c=0;c<components;c++){
    const offset=start+i*stride+c*size;values.push(a.componentType===5126?view.getFloat32(offset,true):a.componentType===5123?view.getUint16(offset,true):view.getUint32(offset,true));
   }
   return values;
  }
  return{metadata:meta,mesh(name){
   const m=meta.meshes.find(item=>item.name===name);
   if(!m||m.primitives.length!==1)throw Error('Malla no encontrada o no compatible: '+name);
   const p=m.primitives[0];return{name,vertices:get(p.attributes.POSITION).map(v=>v*unitScale),indices:get(p.indices)};
  }};
 }
 return{read};
})();
