const readRegisteredBinary=async path=>{const r=await fetch(path);if(!r.ok)throw Error('Falta '+path);return r.arrayBuffer();};
const readRegisteredJson=async path=>{const r=await fetch(path);if(!r.ok)throw Error('Falta '+path);return r.json();};
data('practica-transductor.json').then(config=>createRegisteredAtlas({binary:readRegisteredBinary,loadJson:readRegisteredJson,config,cardiacIsPacked:true})).catch(e=>{status(e.message);throw e;});
