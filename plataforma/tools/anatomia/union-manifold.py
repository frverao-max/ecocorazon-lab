"""Motor geométrico local. Python >=3.9, numpy y manifold3d==3.5.5."""
import json,sys
from pathlib import Path
import numpy as np
import manifold3d as m
source,destination=map(Path,sys.argv[1:3]);data=json.loads(source.read_text(encoding='utf-8'))
def solid(item):
 mesh=m.Mesh64(np.asarray(item['v'],dtype=np.float64),np.asarray(item['f'],dtype=np.uint64));body=m.Manifold(mesh)
 if body.status()!=m.Error.NoError:raise RuntimeError('Entrada no válida: '+str(body.status()))
 return body
a,b=solid(data['host']),solid(data['cutter'])
result=a+b if data['operation']=='UNION' else a-b
if result.status()!=m.Error.NoError or result.is_empty():raise RuntimeError('Unión fallida: '+str(result.status()))
removed=[]
if data.get('clean_small'):
 pieces=sorted(result.decompose(),key=lambda x:x.num_vert(),reverse=True)
 for piece in pieces[1:]:
  numerical=piece.num_vert()<=pieces[0].num_vert()*.01 and abs(piece.volume())<=min(abs(pieces[0].volume())*1e-4,1e-8)
  enclosed_void=piece.volume()<0 and abs(piece.volume())<min(abs(pieces[0].volume())*.002,5e-7) and piece.num_vert()<pieces[0].num_vert()*.05
  if not(numerical or enclosed_void):
   raise RuntimeError('Componente desconectado significativo; no se elimina automáticamente')
  removed.append({'vertices':piece.num_vert(),'volume_cm3':piece.volume()*1e6,'type':'numerical_fragment' if numerical else 'small_enclosed_wall_void'})
 result=pieces[0]
mesh=result.to_mesh64();out={'v':mesh.vert_properties[:,:3].tolist(),'f':mesh.tri_verts.tolist(),'components':len(result.decompose()),'volume':result.volume(),'status':str(result.status()),'removed_numerical_fragments':removed}
destination.write_text(json.dumps(out,separators=(',',':')),encoding='utf-8');print(json.dumps({k:out[k] for k in ('components','volume','status')}))
