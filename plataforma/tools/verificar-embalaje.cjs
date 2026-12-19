// Check the exact browser-side decompression of the packaged anatomical bytes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const fflate=require('../vendor/fflate-inline.js');
const platform=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(platform,'dist','Corazon interactivo.html'),'utf8');
const data={'data':'anatomia.json','vascular-data':'vasos.json','context-data':'contexto-v2.json',
  'thorax-data':'torax-practica.json','presets':'ventanas-web.json',
  'anatomical-landmarks':'hitos-anatomicos.json','practice-data':'practica-transductor.json'};
let original=0,packaged=0;
for(const [id,name]of Object.entries(data)){
  const raw=fs.readFileSync(path.join(platform,'data',name),'utf8');
  const match=html.match(new RegExp('id="'+id+'" type="application/json">([\\s\\S]*?)</script>'));
  assert.ok(match,'Missing data block '+id);
  const transport=JSON.parse(match[1]);
  const decoded=transport.__eco_gzip_base64?fflate.strFromU8(fflate.gunzipSync(Uint8Array.from(Buffer.from(transport.__eco_gzip_base64,'base64')))):match[1];
  assert.equal(decoded,raw,'Exact decoded bytes '+name);
  original+=Buffer.byteLength(raw);packaged+=Buffer.byteLength(match[1]);
}
assert.ok(packaged<original*.60,'Compressed anatomical transport should decrease the original byte count');
let atlasPacked=0;
for(const [id,name]of [['atlas-packed-heart','hra-cardiac-atlas.bin.gz'],['atlas-packed-thorax','thorax-angiotac.bin.gz']]){
  const match=html.match(new RegExp('id="'+id+'" type="application/octet-stream">([\\s\\S]*?)</script>'));
  assert.ok(match,'Missing registered atlas asset '+id);
  const decoded=Buffer.from(match[1],'base64'),source=fs.readFileSync(path.join(platform,'laboratorios','15-registro-motores',name));
  assert.ok(decoded.equals(source),'Exact bytes for '+name);atlasPacked+=decoded.length;
}
// El documento de hígado usa el marcado de la fuente, los dos atlas ya
// comprobados y exactamente los núcleos probados en el laboratorio 19.
const folder=path.join(platform,'laboratorios','19-drenaje-hepatico');
const liver=fs.readFileSync(path.join(folder,'index.html'),'utf8');
const payload=html.match(/id="hepatic-screen" type="application\/octet-stream">([\s\S]*?)<\/script>/);
assert.ok(payload,'Falta la pantalla hepática publicada');
const page=fflate.strFromU8(fflate.gunzipSync(new Uint8Array(Buffer.from(payload[1],'base64'))));
assert.ok(!/<script\b|<link\b|\bsrc=|\bhref="\.\.|127\.0\.0\.1|localhost/i.test(page));
assert.ok(page.includes('id="return-eco"')&&html.includes('id="model-hepatic-tab"'));
for(const key of ['skinLoad','skinProfile','section','bmode','circuitView','motionTrace','territories','pathPick']){
  assert.equal(page.split('id="'+key+'"').length,2,key);
}
for(const [,name] of liver.matchAll(/<script src="([^"]+\.js)"><\/script>/g)){
  if(name==='directo.js')continue;
  const body=fs.readFileSync(path.resolve(folder,name),'utf8');
  assert.ok(html.includes(body),'El paquete no coincide con '+name);
}
for(const [,name] of liver.matchAll(/<link rel="stylesheet" href="([^"]+)">/g))
  assert.ok(page.includes(fs.readFileSync(path.resolve(folder,name),'utf8')),name);
for(const marker of ['Accesos privados.txt','auth-password','API_TOKEN','ecocorazon:19:vivo:1']){
  assert.ok(!html.includes(marker)&&!page.includes(marker),'Contenido ajeno a la publicación');
}
console.log(JSON.stringify({hepatic_view:true,original_anatomic_bytes:original,transport_bytes:packaged,atlas_binary_bytes:atlasPacked,html_bytes:Buffer.byteLength(html),exact:true}));
