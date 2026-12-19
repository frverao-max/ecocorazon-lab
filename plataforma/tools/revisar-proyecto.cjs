const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const app=path.resolve(__dirname,'..'),root=path.dirname(app);
for(const script of ['construir.cjs','verificar-embalaje.cjs','verificar-laboratorios.cjs','verificar-app.cjs','verificar-geometria.cjs']){
 const r=cp.spawnSync(process.execPath,[path.join(__dirname,script)],{encoding:'utf8'});
 if(r.status!==0){process.stderr.write(r.stderr||r.stdout);process.exit(r.status||1);}
}
const load=f=>JSON.parse(fs.readFileSync(path.join(app,f),'utf8'));
const parts=[...load('data/anatomia.json'),...load('data/vasos.json'),load('data/contexto-v2.json').liver];
const keys=new Set();let vertices=0,triangles=0;
for(const p of parts){assert.ok(!keys.has(p.key));keys.add(p.key);assert.equal(p.v.length%3,0);assert.equal(p.normal.length,p.v.length);assert.equal(p.f.length%3,0);assert.ok(p.v.every(Number.isFinite));assert.ok(p.normal.every(Number.isFinite));assert.ok(p.f.every(i=>Number.isInteger(i)&&i>=0&&i<p.v.length/3));vertices+=p.v.length/3;triangles+=p.f.length/3;}

const thorax=load('data/torax-practica.json'),thoraxKeys=new Set();let thoraxTriangles=0;
assert.equal(thorax.units,'cm');assert.equal(thorax.registration.heartbeat,false);assert.equal(thorax.registration.clinically_validated,false);
for(const p of thorax.parts){assert.ok(!thoraxKeys.has(p.key));thoraxKeys.add(p.key);assert.ok(p.key.startsWith('torax_'));assert.equal(p.v.length%3,0);assert.equal(p.f.length%3,0);assert.ok(p.v.every(Number.isFinite));assert.ok(p.f.every(i=>Number.isInteger(i)&&i>=0&&i<p.v.length/3));thoraxTriangles+=p.f.length/3;}
const practiceWindows=thorax.window_guide;assert.equal(practiceWindows.length,15);assert.equal(new Set(practiceWindows.map(w=>w.id)).size,15);assert.ok(practiceWindows.every(w=>w.location&&w.index&&w.goal));
const skin=thorax.skin;let skinChecked=0;for(const p of thorax.parts)if(p.kind==='bone')for(let i=0;i<p.v.length;i+=3){const [x,y,z]=p.v.slice(i,i+3);if(y<skin.y_min||y>skin.y_max)continue;const radius=skin.x_radius*(1-.36*Math.max(0,(y-2)/12)-.1*Math.max(0,(-y-13)/9)),power=skin.cross_section_power,bound=(Math.abs(x)/radius)**power+(Math.abs(z)/(z>=0?skin.anterior_radius:skin.posterior_radius))**power;assert.ok(bound<=1.001,'Inferred surface must surround this rib reference');skinChecked++;}
assert.ok(skinChecked>7000);assert.ok(thorax.surface_windows.apical[0]>0);
const m=thorax.heart_matrix;assert.equal(m.length,4);assert.ok(m.flat().every(Number.isFinite));assert.deepEqual(m[3],[0,0,0,1]);
const dot=(i,j)=>m.slice(0,3).reduce((s,r)=>s+r[i]*r[j],0),scale2=dot(0,0);
for(const i of [1,2])assert.ok(Math.abs(dot(i,i)-scale2)<1e-8,'One uniform scale must preserve relative cardiac dimensions');
for(const [i,j]of [[0,1],[0,2],[1,2]])assert.ok(Math.abs(dot(i,j))<1e-8,'No shear of chambers/valves');
const det=m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);assert.ok(det>0,'No anatomical reflection');
const landmarks=load('data/hitos-anatomicos.json'),transform=p=>m.slice(0,3).map(r=>r[0]*p[0]+r[1]*p[1]+r[2]*p[2]+r[3]),apex=transform(landmarks.apex_reference_cm),mitral=transform(landmarks.rings.mitral_valve.center_cm);
assert.ok(apex[0]>mitral[0]&&apex[1]<mitral[1]&&apex[2]>mitral[2],'Apex points left, inferior and anterior');
assert.ok(apex[1]<thorax.registration.rib5_front_y_cm&&apex[1]>thorax.registration.rib6_front_y_cm,'Projected apex reference lies between the selected fifth/sixth rib references');

const template=fs.readFileSync(path.join(app,'src/index.template.html'),'utf8'),ids=[...template.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);
const generated=fs.readFileSync(path.join(app,'dist/Corazon interactivo.html'));
const hash=crypto.createHash('sha256').update(generated).digest('hex');assert.equal(load('data/procedencia.json').html_sha256,hash);
assert.ok(fs.statSync(path.join(app,'Corazon interactivo.html')).size<1024,'El lanzador local no debe duplicar el HTML de 11 MB');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'proyecto.json'),'utf8'));assert.equal(manifest.plataforma,path.basename(app));assert.ok(fs.existsSync(path.join(root,manifest.indice)));assert.ok(fs.existsSync(path.join(root,'web/urls.py')));
const backendRecord=manifest.ultima_revision?.servidor;
const backendCurrent=backendRecord?crypto.createHash('sha256').update(Buffer.concat(backendRecord.archivos.map(f=>fs.readFileSync(path.join(root,f))))).digest('hex')===backendRecord.sha256:false;
const report={thorax:{practice_windows:practiceWindows.length,window_position_guide:true,inferred_skin_encloses_bone_reference:true,parts:thorax.parts.length,triangles:thoraxTriangles,uniform_registration:true,apex_left_inferior_anterior:true,units:'cm',heartbeat:false,clinical_validation:false,webgl:manifest.ultima_revision?.torax_practica?.webgl?.html_sha256===hash?manifest.ultima_revision.torax_practica.webgl:null},practice_transducer:load('dist/Verificacion-app08.json').practice_transducer,result:'OK',backend_ultima_prueba:backendRecord?{resultado:backendRecord.resultado,pruebas:backendRecord.pruebas,codigo_sin_cambios:backendCurrent}:null,parts:parts.length,vertices,triangles,windows:load('data/ventanas-web.json').length,sha256:hash,public_access:'PythonAnywhere sin sesión',checks:['tórax: registro uniforme, ejes, ápex y mallas de contexto','práctica: apoyo, pantalla, objetos, marca y orientación del paciente','construcción','diecinueve laboratorios: geometría, pulso-eco, B-mode, cinemática valvular, respiración, rendimiento, drenaje hepático, tríada portal, localizador de 70 perfiles, retorno por la VCI a la AD y dinámica respiratoria y cardíaca de las venas, equivalencia de contornos, mapa segmentario, plano 3D móvil, orientación de sonda, apoyo fijo y sector de 80° en 3D y modo B, contacto cutáneo y compresión reversible en nueve ventanas, eco del primer contorno, fases respiratorias, trazados AD y VCI y estadísticas de actualización','embalaje comprimido: identidad byte por byte','datos aislados ante un interceptor de JSON','controles y cámara','ocho ventanas','mallas finitas e índices válidos','fuente Blender y 54 geometrías GLB/web sincronizadas','anillos y uniones valvulares','seis vistas con sonda fija','identificadores sin duplicar','lanzador sin copia de programa','mapa del proyecto'],limits:['Pruebas de interfaz con renderer simulado; inspección visual WebGL registrada por separado.','Geometría educativa aproximada; no valida anatomía clínica ni Doppler.','Diseño móvil completo y validación anatómica clínica pendientes.']};
(async()=>{
 if(process.argv.includes('--web')){const res=await fetch(manifest.url_publica,{redirect:'manual',signal:AbortSignal.timeout(120000)});assert.equal(res.status,200);const online=Buffer.from(await res.arrayBuffer());assert.equal(crypto.createHash('sha256').update(online).digest('hex'),hash,'La web debe coincidir con el HTML local');report.web_anonymous_verified=true;}
 fs.writeFileSync(path.join(app,'dist/Revision-proyecto.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
})().catch(e=>{report.web_anonymous_verified=false;report.web_error=e.message;fs.writeFileSync(path.join(app,'dist/Revision-proyecto.json'),JSON.stringify(report,null,2));console.error(e.message);process.exitCode=1;});
