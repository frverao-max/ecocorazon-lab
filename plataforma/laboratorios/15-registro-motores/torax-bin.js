// Decode the published, attributed thoracic mesh format (coordinates in cm).
const thoraxBinary=(()=>{
  function read(bytes){const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),count=view.getUint32(0,true),list=[];let offset=4;
    for(let j=0;j<count;j++){
      const size=view.getUint8(offset++),name=new TextDecoder().decode(bytes.subarray(offset,offset+size));offset=(offset+size+3)&~3;
      const vertexCount=view.getUint32(offset,true),indexCount=view.getUint32(offset+4,true);offset+=8;
      const vertices=new Float32Array(vertexCount*3),indices=new Uint32Array(indexCount);
      for(let i=0;i<vertices.length;i++,offset+=2)vertices[i]=view.getInt16(offset,true)/200;
      offset=(offset+3)&~3;let index=0;for(let i=0;i<indexCount;i++,offset+=4){index+=view.getInt32(offset,true);if(index<0||index>=vertexCount)throw Error('Índice fuera de malla: '+name);indices[i]=index;}
      list.push({name,vertices,indices});
    }
    if(offset!==bytes.length)throw Error('Longitud anatómica inesperada');return list;
  }
  return{read};
})();
