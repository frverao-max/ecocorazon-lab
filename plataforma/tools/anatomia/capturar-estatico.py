import bpy,json,hashlib,sys
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:];source=Path(args[0]).resolve();output=Path(args[1]).resolve();output.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(source));s=bpy.context.scene;s.frame_set(60);dg=bpy.context.evaluated_depsgraph_get();objects=[]
for o in s.objects:
 key=o.get('ID anatomico')
 if not key or o.type not in ('MESH','CURVE'):continue
 ev=o.evaluated_get(dg);me=ev.to_mesh()
 if not me:continue
 mats=[]
 for mat in me.materials:
  bs=mat.node_tree.nodes.get('Principled BSDF') if mat and mat.use_nodes else None
  mats.append({'name':mat.name if mat else 'Tejido','color':list(bs.inputs['Base Color'].default_value) if bs else [.5,.2,.2,1],'roughness':float(bs.inputs['Roughness'].default_value) if bs else .6})
 objects.append({'id':key,'name':o.name,'v':[list(ev.matrix_world@v.co) for v in me.vertices],'f':[list(p.vertices) for p in me.polygons],'materials':mats,'face_materials':[p.material_index for p in me.polygons]});ev.to_mesh_clear()
output.write_text(json.dumps({'source':str(source),'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'frame':60,'objects':objects},separators=(',',':')),encoding='utf-8');print('CAPTURED',len(objects),output)
