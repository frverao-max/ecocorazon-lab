// Local lab launcher. Serves only the project platform, on loopback.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const allowed = new Set(['laboratorios', 'data', 'src', 'vendor', 'dist']);
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8', '.png':'image/png', '.glb':'model/gltf-binary', '.csv':'text/csv; charset=utf-8' };

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);res.end();return;
  }
  let decoded;
  try { decoded = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400);res.end();return; }
  const requested = path.resolve(root, '.' + decoded);
  const relative = path.relative(root, requested);
  if (relative.startsWith('..') || path.isAbsolute(relative) || !allowed.has(relative.split(path.sep)[0])) {
    res.writeHead(403);res.end();return;
  }
  let file = requested;
  try {
    if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    const info = fs.statSync(file);
    const type = mime[path.extname(file)];
    const packedAtlas = ['hra-cardiac-atlas.bin.gz','thorax-angiotac.bin.gz'].some(
      name => file === path.join(root,'laboratorios','15-registro-motores',name));
    if (!info.isFile() || (!type && !packedAtlas)) throw Error('Not served');
    res.writeHead(200, {'Content-Type':type || 'application/gzip','Content-Length':info.size,'Cache-Control':'no-store'});
    if (req.method === 'HEAD') res.end();
    else fs.createReadStream(file).pipe(res);
  } catch { res.writeHead(404);res.end('Archivo no encontrado.'); }
});

server.listen(0, '127.0.0.1', () => {
  const url = 'http://127.0.0.1:' + server.address().port + '/laboratorios/';
  console.log('EcoCorazón: '+url+'\nCierra esta ventana para detener el servidor.');
  if (process.platform === 'win32' && !process.argv.includes('--sin-abrir')) spawn('explorer.exe', [url], {stdio:'ignore',detached:true}).unref();
});
