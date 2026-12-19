"""Construcción reproducible del contexto torácico de EcoCorazón 08.

Abrir la fuente actual de SVM con Blender --background y ejecutar este script
con --python. Opcional: -- --output <ruta>. Verificar la escena y las mallas
antes de ejecutarlo. No exporta imágenes clínicas, DICOM, propiedades de objetos
ni rutas privadas al JSON; no modifica ni guarda el archivo Blender de SVM.
Conserva la malla cardíaca de EcoCorazón: solo produce una matriz conjunta.
"""
"""Read the selected current SVM scene; export only geometry, never the source file."""
import bpy,json,math,hashlib,numpy as np
from pathlib import Path
from mathutils import Vector
import argparse,sys
parser=argparse.ArgumentParser(description='Extrae las mallas torácicas vigentes sin guardar el blend original.')
parser.add_argument('--output',type=Path)
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
root=Path(__file__).resolve().parents[3]
destination=args.output or root/'plataforma/data/torax-practica.json'
assert bpy.data.filepath, 'Abre primero el archivo Blender fuente de SVM.'
assert json.loads((root/'plataforma/data/hitos-anatomicos.json').read_text(encoding='utf-8'))['heartbeat'] is False

scene=bpy.data.scenes.get('24 · EcoCorazón y parrilla de TC')
assert scene is not None, 'La fuente no contiene la escena torácica esperada.'
bpy.context.window.scene=scene
heart=json.loads((root/'plataforma/data/anatomia.json').read_text(encoding='utf-8'))
source=[];target=[];counts=[]
for i,key in [(0,'interventricular_septum'),(1,'left_cardiac_atrium'),(2,'left_ventricle'),(3,'right_cardiac_atrium'),(4,'right_ventricle')]:
 p=next(p for p in heart if p['key']==key);o=next(o for o in scene.objects if o.name.startswith(f'E{i+1:02} '))
 a=np.array(p['v']).reshape(-1,3);b=np.array([tuple(o.matrix_world@v.co) for v in o.data.vertices]);b=b[:,[0,2,1]]*np.array([100,100,-100])
 counts.append([key,len(a),len(b)])
 if len(a)==len(b):source.append(a[::13]);target.append(b[::13])
a=np.concatenate(source);b=np.concatenate(target);ac=a.mean(0);bc=b.mean(0);u,s,vt=np.linalg.svd((a-ac).T@(b-bc));rot=vt.T@u.T
if np.linalg.det(rot)<0:vt[-1]*=-1;rot=vt.T@u.T
scale=sum(s)/np.sum((a-ac)**2);trans=bc-scale*rot@ac
matrix=np.eye(4);matrix[:3,:3]=rot*scale;matrix[:3,3]=trans
error=np.linalg.norm(a@matrix[:3,:3].T+trans-b,axis=1)
info={'counts':counts,'uniform_scale':scale,'matrix':matrix.tolist(),'rms_cm':float(np.sqrt(np.mean(error**2))),'max_cm':float(max(error))}
landmarks={}
hitos=json.loads((root/'plataforma/data/hitos-anatomicos.json').read_text(encoding='utf-8'))
for key,v in hitos.items():
 if isinstance(v,list) and len(v)==3 and isinstance(v[0],(float,int)):landmarks[key]=(matrix@np.array([*v,1]))[:3].tolist()
info['hitos_keys']=list(hitos);info['landmarks']=landmarks
for key in ['left_ventricle','right_ventricle','left_cardiac_atrium','right_cardiac_atrium']:
 p=next(p for p in heart if p['key']==key);a=np.array(p['v']).reshape(-1,3)@matrix[:3,:3].T+trans
 info[key]={'bounds':np.array([a.min(0),a.max(0)]).tolist(),'centroid':a.mean(0).tolist()}
records=[]
for original in scene.objects:
 if original.type!='MESH' or original.name.startswith(('E','001 ','002 ')):continue
 obj=original.copy();obj.data=original.data.copy();obj.parent=None;obj.matrix_world=original.matrix_world.copy();scene.collection.objects.link(obj)
 obj.hide_set(False);obj.hide_viewport=False
 kind='lung' if original.name.startswith(('003 ','004 ')) else 'cartilage' if original.name.startswith('117 ') else 'bone'
 limit=2200 if kind=='lung' else 1700 if kind=='cartilage' else 500 if 'Costilla' in original.name else 650 if original.name.startswith('116 ') else 180
 tris=sum(len(p.vertices)-2 for p in obj.data.polygons)
 if tris>limit:
  mod=obj.modifiers.new('Web teaching simplification','DECIMATE');mod.ratio=limit/tris;mod.use_collapse_triangulate=True
 evaluated=obj.evaluated_get(bpy.context.evaluated_depsgraph_get());mesh=evaluated.to_mesh();mesh.calc_loop_triangles()
 coords=[obj.matrix_world@v.co for v in mesh.vertices]
 v=[round(float(n),5) for p in coords for n in (100*p.x,100*p.z,-100*p.y)]
 f=[int(n) for p in mesh.loop_triangles for n in p.vertices]
 source_id=str(original.get('SVM_id',''))
 records.append({'key':'torax_'+source_id.lower(),'source_id':source_id,'name':original.name.split(' · ',1)[1],'kind':kind,'v':v,'f':f})
 evaluated.to_mesh_clear();bpy.data.objects.remove(obj,do_unlink=True)
info['thorax_parts']=len(records);info['thorax_triangles']=sum(len(p['f'])//3 for p in records)
info['rib_landmarks']={}
for p in records:
 if 'Costilla 0' in p['name'] and 'izquierda' in p['name']:
  a=np.array(p['v']).reshape(-1,3);front=a[(a[:,0]>1.5)&(a[:,0]<10)&(a[:,2]>6)]
  if len(front):info['rib_landmarks'][p['name']]={'front_bounds':np.array([front.min(0),front.max(0)]).tolist(),'centroid':front.mean(0).tolist()}

assert float(np.sqrt(np.mean(error**2)))<.5, 'La correspondencia con el corazón actual cambió; revisar antes de exportar.'
data={'units':'cm','axes':{'x':'izquierda del paciente','y':'cabeza','z':'anterior'},'heart_matrix':matrix.tolist(),'parts':records}
matrix=np.array(data['heart_matrix']);hitos=json.loads((root/'plataforma/data/hitos-anatomicos.json').read_text(encoding='utf-8'))
point=lambda p:(matrix@np.array([*p,1]))[:3]
pivot=point(hitos['rings']['mitral_valve']['center_cm']);apex=point(hitos['apex_reference_cm'])
ribs={}
for num in [5,6]:
 p=next(p for p in data['parts'] if p['name']==f'Costilla {num:02} · izquierda')
 v=np.array(p['v']).reshape(-1,3);a=v[(v[:,0]>7.5)&(v[:,0]<10.5)&(v[:,2]>8)]
 ribs[num]=float(np.median(a[:,1]))
target_y=(ribs[5]+ribs[6])/2;v=apex-pivot;angle=math.asin((target_y-pivot[1])/math.hypot(v[0],v[1]))-math.atan2(v[1],v[0])
rot=np.eye(4);rot[:3,:3]=[[math.cos(angle),-math.sin(angle),0],[math.sin(angle),math.cos(angle),0],[0,0,1]]
before=np.eye(4);before[:3,3]=-pivot;after=np.eye(4);after[:3,3]=pivot
corrected=after@rot@before@matrix
data['heart_matrix']=corrected.round(10).tolist()
data['registration']={'method':'Ajuste conjunto por correspondencia con SVM; escala uniforme. Orientación inferior del ápex hacia la referencia del quinto espacio intercostal izquierdo.','source_fit_rms_cm':round(float(np.sqrt(np.mean(error**2))),4),'apex_reference_before_cm':apex.tolist(),'apex_reference_after_cm':(corrected@np.array([*hitos['apex_reference_cm'],1]))[:3].tolist(),'rib5_front_y_cm':ribs[5],'rib6_front_y_cm':ribs[6],'rotation_adjustment_deg':math.degrees(angle),'clinically_validated':False,'heartbeat':False}
data['skin']={'description':'Superficie de apoyo docente inferida por fuera de las costillas; no procede de segmentación de piel.','x_radius':18.6,'y_min':-22,'y_max':14,'anterior_radius':12.6,'posterior_radius':11,'center_z':0,'rings':48,'segments':72,'cross_section_power':4}
data['references']=[{'title':'Anatomy of the human heart · Weinhaus y Roberts, University of Minnesota','url':'https://experts.umn.edu/en/publications/anatomy-of-the-human-heart-2/','review':'Resumen: corazón retroesternal, oblicuo y en mediastino medio; relación con diafragma.'},{'title':'ASE · Comprehensive TTE 2019','url':'https://www.asecho.org/wp-content/uploads/2019/01/2019_Comprehensive-TTE.pdf','review':'Sección II y V: ventanas, orientación del marcador y PLAX. Referencia docente, no registro del mismo paciente.'},{'title':'Netter · Anterior Relations of the Heart','url':'https://www.netterimages.com/lungs-in-situ-anterior-view-unlabeled-cardiology-hypertension-frank-h-netter-847.html','review':'Catálogo de la lámina localizado; sin redistribuir su ilustración.'}]
data['source']={'project':'SVM','scene':'24 · EcoCorazón y parrilla de TC','geometry_only':True,'personal_data':False,'limits':'Segmentación educativa simplificada. Piel inferida y encaje por referencias; sin pericardio ni registro con un único estudio clínico.','date':'2026-12-16'}

current_path=root/'plataforma/data/torax-practica.json'
assert current_path.exists(), 'Falta la configuración revisada de ventanas y registro vascular.'
current=json.loads(current_path.read_text(encoding='utf-8'))
assert 'vascular_registration' in current and 'window_recipes' in current
data['body_reference_matrix']=matrix.round(10).tolist()
vascular=dict(current['vascular_registration']);shift=float(vascular['body_lateral_shift_cm'])
shift_matrix=np.eye(4);shift_matrix[0,3]=shift
vascular['matrix']=(shift_matrix@matrix@np.linalg.inv(corrected)).round(10).tolist()
vascular['native_body_matrix']=matrix.round(10).tolist()
data['vascular_registration']=vascular
for key in ['surface_windows','window_recipes','window_alignment','skin','window_guide','training_windows','structure_help']:
 data[key]=current[key]
data['references']=current['references']
data['source']['date']='2026-12-17'
data['registration']['view_calibration_status']=current['registration']['view_calibration_status']
destination.parent.mkdir(parents=True,exist_ok=True)
destination.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print(json.dumps({'output':str(destination),'parts':len(records),'triangles':sum(len(p['f'])//3 for p in records),'registration':data['registration']},ensure_ascii=False,indent=2))
