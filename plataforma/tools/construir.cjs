const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');
const zlib = require('node:zlib');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist', 'Corazon interactivo.html');
const read = file => {
  const bytes=fs.readFileSync(path.join(root,file));
  if(file.startsWith('laboratorios/15-registro-motores/')&&file.endsWith('.bin.gz'))return bytes.toString('base64');
  if(file.endsWith('.png')) return 'data:image/png;base64,'+bytes.toString('base64');
  if(file.startsWith('data/')&&file.endsWith('.json')&&bytes.length>100000){
    const gzip=zlib.gzipSync(bytes,{level:9});
    return JSON.stringify({__eco_gzip_base64:gzip.toString('base64')});
  }
  return bytes.toString('utf8');
};
// El laboratorio comparte los motores y binarios del visor. El documento
// interior solo lleva marcado y estilos locales, sin scripts ni tráfico propio.
const template=read('src/index.template.html');
const liverDir='laboratorios/19-drenaje-hepatico/';
const liverScreen=read(liverDir+'index.html')
  .replace(/<link rel="stylesheet" href="(\.\.\/comun\/estilo\.css|estilo\.css)">/g,
    (_,file)=>'<style>'+read(liverDir+file)+'</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>{
    const file=path.posix.normalize(liverDir+src);
    if(file!==liverDir+'directo.js'&&!template.includes('{{'+file+'}}'))
      throw Error('Dependencia hepática sin empaquetar: '+src);
    return '';
  })
  .replace(/<a href="\.\.\/index\.html"[^>]*>[^<]*<\/a>/,
    '<a id="return-eco" href="#" data-help="Vuelve al simulador principal de EcoCorazón.">‹ Volver a EcoCorazón</a>');
if(!liverScreen.includes('id="return-eco"')||/<(?:script|link)\b|\bsrc=|\bhref="\.\./i.test(liverScreen))
  throw Error('La pantalla hepática conserva una dependencia local.');
const packedScreen=zlib.gzipSync(Buffer.from(liverScreen),{level:9}).toString('base64');
const html = template.replace('{{hepatic-screen}}',packedScreen).replace(
  /\{\{((?:src|vendor|data)\/[\w.-]+|laboratorios\/[\w.-]+\/[\w.-]+)\}\}/g,
  (_, file) => read(file)
);
if (/\{\{(?:src|vendor|data|laboratorios)\//.test(html)) throw Error('Plantillas sin resolver.');
for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(match[1]);
const fingerprint = crypto.createHash('sha256').update(html).digest('hex');
if(process.argv.includes('--verificar-base')){
  const baseline = crypto.createHash('sha256').update(read('referencia/Corazon interactivo.html')).digest('hex');
  if (fingerprint !== baseline) throw Error('La compilación difiere de la versión de referencia.');
  console.log('HTML idéntico a la versión de referencia.');
}
fs.mkdirSync(path.dirname(output), {recursive:true});
fs.writeFileSync(output, html);
// El acceso local es un lanzador pequeño, no otra copia del programa.
fs.writeFileSync(path.join(root,'Corazon interactivo.html'), '<!doctype html><html lang="es"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=dist/Corazon%20interactivo.html"><title>EcoCorazón</title><a href="dist/Corazon%20interactivo.html">Abrir EcoCorazón local</a></html>');
const provenancePath=path.join(root,'data','procedencia.json');
const provenance=JSON.parse(fs.readFileSync(provenancePath,'utf8'));
provenance.html_sha256=fingerprint;fs.writeFileSync(provenancePath,JSON.stringify(provenance,null,2));
console.log(output);
console.log('SHA-256 '+fingerprint);
