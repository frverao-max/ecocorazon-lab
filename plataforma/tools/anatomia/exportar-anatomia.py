"""Exporta una sola pose estática a los datos del visor y a GLB, sin modificar el .blend.
Blender: --python exportar-anatomia.py -- --project RAIZ --model ARCHIVO --output DESTINO
Las unidades del modelo son metros; el contrato del visor usa centímetros.
"""
import bpy,json,math,sys,argparse,hashlib,array,struct
from pathlib import Path
from mathutils import Vector
import numpy as np

ap=argparse.ArgumentParser();ap.add_argument('--project',required=True);ap.add_argument('--model',required=True);ap.add_argument('--output',required=True);a=ap.parse_args(sys.argv[sys.argv.index('--')+1:])
P=Path(a.project).resolve();FILE=Path(a.model).resolve();OUT=Path(a.output).resolve();OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(FILE));s=bpy.context.scene;s.frame_set(1);dg=bpy.context.evaluated_depsgraph_get();obs={o.get('ID anatomico'):o for o in s.objects if o.get('ID anatomico')}

def objects(key):return [o for k,o in obs.items() if k.startswith(key+'_')] if key.endswith('_valve') else [obs[key]]
def export(part):
 key=part['key'];valve=key.endswith('_valve');vs=[];norm=[];faces=[];colors=[]
 for o in objects(key):
  ev=o.evaluated_get(dg);me=ev.to_mesh();me.calc_loop_triangles();me.calc_normals();M=ev.matrix_world;N=M.to_3x3().inverted().transposed();offset=len(vs)//3
  for q in me.vertices:vs.extend(round(x*100,6) for x in M@q.co);norm.extend(round(x,6) for x in (N@q.normal).normalized())
  for tri in me.loop_triangles:faces.extend(offset+i for i in tri.vertices)
  if valve:
   slots=[0]*len(me.vertices)
   for face in me.polygons:
    for i in face.vertices:slots[i]=max(slots[i],face.material_index)
   for i in range(len(me.vertices)):
    mat=me.materials[slots[i]];bs=mat.node_tree.nodes.get('Principled BSDF');colors.extend(round(x,6) for x in bs.inputs['Base Color'].default_value[:3])
  ev.to_mesh_clear()
 assert vs and all(math.isfinite(x) for x in vs) and max(faces)<len(vs)//3
 out={k:v for k,v in part.items() if k not in ['v','f','normal','vertexColors']};out.update(v=vs,normal=norm,f=faces)
 if valve:out['vertexColors']=colors;out['color']='ffffff'
 return out
allparts=[]
for name in ['anatomia.json','vasos.json']:
 old=json.loads((P/'plataforma/data'/name).read_text(encoding='utf-8'));parts=[export(p) for p in old];allparts.extend(parts);(OUT/name).write_text(json.dumps(parts,ensure_ascii=False,separators=(',',':')),encoding='utf-8')

def points(key):return [obs[key].matrix_world@v.co for v in obs[key].data.vertices]
def ring(key,vessel):
 ps=points(key+'_ring');c=sum(ps,Vector())/len(ps);vals,axes=np.linalg.eigh(np.cov(np.array(ps).T));n=Vector(axes[:,0]).normalized();target=sum(points(vessel),Vector())/len(points(vessel))
 if n.dot(target-c)<0:n=-n
 return {'center_cm':list(c*100),'axis':list(n),'components':[o.get('ID anatomico') for o in objects(key)]}
landmarks={'units':'cm','axes':{'x_positive':'izquierda del paciente','y_positive':'cabeza','z_positive':'anterior'},'heartbeat':False,'source_sha256':hashlib.sha256(FILE.read_bytes()).hexdigest(),'rings':{k:ring(k,host) for k,host in [('mitral_valve','left_ventricle'),('tricuspid_valve','right_ventricle'),('aortic_valve','ascending_aorta'),('pulmonary_valve','pulmonary_trunk')]},'inferred_geometry':True,'clinical_validation':False}
presets=json.loads((P/'plataforma/data/ventanas-web.json').read_text(encoding='utf-8'));byid={p['id']:p for p in presets}
mv=Vector(landmarks['rings']['mitral_valve']['center_cm']);av=Vector(landmarks['rings']['aortic_valve']['center_cm']);tv=Vector(landmarks['rings']['tricuspid_valve']['center_cm']);apex=Vector(byid['a4c']['through']);landmarks['apex_reference_cm']=list(apex)
byid['plax'].update(through=list(mv),cross=list(av),target=list((mv+av+apex)/3),marker=[-1,1,0])
axis=Vector(landmarks['rings']['aortic_valve']['axis']);front=Vector((0,0,1));front=(front-axis*front.dot(axis)).normalized();side=axis.cross(front).normalized()
byid['psax-av'].update(origin=list(av+front*12),target=list(av),cross=list(av+side*5))
byid['a5c'].update(target=list(av))
byid['plax']['note']='Corte por ápex, anillo mitral y anillo aórtico de la misma anatomía. TSVI en continuidad con la aorta; VD en campo cercano y AI detrás de la raíz aórtica.'
(OUT/'ventanas-web.json').write_text(json.dumps(presets,ensure_ascii=False,indent=2),encoding='utf-8');(OUT/'hitos-anatomicos.json').write_text(json.dumps(landmarks,ensure_ascii=False,indent=2),encoding='utf-8')

# GLB uses precisely the same 54 parts/valve apparatus as the web export, in metres.
g={'asset':{'version':'2.0','generator':'EcoCorazon 08; static; m; +X patient left, +Y head, +Z anterior'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'materials':[],'accessors':[],'bufferViews':[],'buffers':[]};blob=bytearray()
def acc(values,kind,component,target):
 while len(blob)%4:blob.append(0)
 aa=array.array('f' if component==5126 else 'I',values);offset=len(blob);blob.extend(aa.tobytes());g['bufferViews'].append({'buffer':0,'byteOffset':offset,'byteLength':len(aa)*aa.itemsize,'target':target});n=3 if kind=='VEC3' else 1;item={'bufferView':len(g['bufferViews'])-1,'componentType':component,'count':len(aa)//n,'type':kind}
 if kind=='VEC3':item.update(min=[min(aa[i::3]) for i in range(3)],max=[max(aa[i::3]) for i in range(3)])
 g['accessors'].append(item);return len(g['accessors'])-1
for part in allparts:
 c=[int(part['color'][i:i+2],16)/255 for i in (0,2,4)]+[1];material=len(g['materials']);g['materials'].append({'name':part['name'],'pbrMetallicRoughness':{'baseColorFactor':c,'metallicFactor':0,'roughnessFactor':.6},'doubleSided':True})
 attrs={'POSITION':acc([x/100 for x in part['v']],'VEC3',5126,34962),'NORMAL':acc(part['normal'],'VEC3',5126,34962)}
 if part.get('vertexColors'):attrs['COLOR_0']=acc(part['vertexColors'],'VEC3',5126,34962)
 primitive={'attributes':attrs,'indices':acc(part['f'],'SCALAR',5125,34963),'material':material};g['scenes'][0]['nodes'].append(len(g['nodes']));g['nodes'].append({'name':part['name'],'mesh':len(g['meshes']),'extras':{'anatomical_id':part['key']}});g['meshes'].append({'name':part['name'],'primitives':[primitive]})
g['buffers']=[{'byteLength':len(blob)}];jb=json.dumps(g,separators=(',',':')).encode();jb+=b' '*((-len(jb))%4);blob+=b'\0'*((-len(blob))%4);total=12+8+len(jb)+8+len(blob);glb=struct.pack('<III',0x46546c67,2,total)+struct.pack('<II',len(jb),0x4e4f534a)+jb+struct.pack('<II',len(blob),0x004e4942)+blob
(OUT/'Corazon V2.3 - estatico.glb').write_bytes(glb)
verification={'revision':'08 · conexiones y orientación','heartbeat':False,'animation':False,'source':FILE.name,'source_sha256':landmarks['source_sha256'],'static_source_frame':60,'static_blender_frame':1,'parts':len(allparts),'vertices':sum(len(p['v'])//3 for p in allparts),'triangles':sum(len(p['f'])//3 for p in allparts),'valve_rings_in_web':True,'same_geometry_web_glb':True,'clinical_validation':False,'glb_sha256':hashlib.sha256(glb).hexdigest()}
report_path=FILE.parent/'Verificacion modelo.json'
try:
 previous=json.loads(report_path.read_text(encoding='utf-8'));verification['anatomy']=previous.get('anatomy',previous)
except FileNotFoundError:pass
(OUT/'Verificacion modelo.json').write_text(json.dumps(verification,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(verification))
