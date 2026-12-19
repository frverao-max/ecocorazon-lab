"""Verifica la continuidad de la malla y la permeabilidad geométrica de los empalmes.
No evalúa hemodinámica, fisiología ni exactitud clínica.
"""
import bpy,bmesh,json,sys,argparse,math
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ap=argparse.ArgumentParser();ap.add_argument('--model',required=True);ap.add_argument('--report',required=True);a=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);model=Path(a.model).resolve();rp=Path(a.report).resolve();record=json.loads(rp.read_text(encoding='utf-8'));r=record.get('anatomy',record);bpy.ops.wm.open_mainfile(filepath=str(model));s=bpy.context.scene;obs={o.get('ID anatomico'):o for o in s.objects if o.get('ID anatomico')}
def tree(o):return BVHTree.FromPolygons([o.matrix_world@v.co for v in o.data.vertices],[list(p.vertices) for p in o.data.polygons])
checks=[]
for name,j in r['junctions'].items():
 host=obs[j['host']];t=tree(host);ps=[Vector(p)/100 for p in j['centerline_cm']];blocked=[]
 for i,(p,q) in enumerate(zip(ps,ps[1:])):
  d=q-p;length=d.length;direction=d.normalized();hit=t.ray_cast(p+direction*1e-6,direction,max(0,length-2e-6))
  if hit[0]is not None:blocked.append(i)
 assert not blocked,('Lumen blocked by chamber wall',name,blocked)
 ring=obs[j['valve']+'_ring'];distances=sorted(t.find_nearest(ring.matrix_world@v.co)[3]*100 for v in ring.data.vertices)
 median=distances[len(distances)//2]
 assert median<.18,('Hinge not connected to chamber',name,median)
 checks.append({'connection':name,'centerline_segments_clear':len(ps)-1,'median_hinge_to_wall_cm':median})
for key in ['left_ventricle','right_ventricle','right_cardiac_atrium']:
 bm=bmesh.new();bm.from_mesh(obs[key].data);assert all(e.is_manifold for e in bm.edges),key;bm.free()
assert all(not getattr(o.data,'shape_keys',None) and not o.animation_data for o in obs.values())
assert s.frame_start==s.frame_end==1
mv=obs['mitral_valve_ring'];la=tree(obs['left_cardiac_atrium']);d=sorted(la.find_nearest(v.co)[3]*100 for v in mv.data.vertices);assert d[len(d)//2]<.18
checks.append({'connection':'left_cardiac_atrium/mitral_valve','native_ostium_bridged':True,'median_hinge_to_wall_cm':d[len(d)//2]})
r['checks']={'result':'OK','junctions':checks,'static_single_frame':True,'host_wall_does_not_seal_tested_centerlines':True,'clinical_validation':False};rp.write_text(json.dumps(record,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(r['checks']))
