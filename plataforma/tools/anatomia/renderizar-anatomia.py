import bpy,json,sys,math,argparse,bmesh
from pathlib import Path
from mathutils import Vector,Matrix

ap=argparse.ArgumentParser();ap.add_argument('--model',required=True);ap.add_argument('--output',required=True);a=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);out=Path(a.output).resolve();model=Path(a.model).resolve();out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(model));s=bpy.context.scene
obs={o.get('ID anatomico'):o for o in s.objects if o.get('ID anatomico')}
main=['left_ventricle','right_ventricle','left_cardiac_atrium','right_cardiac_atrium','interventricular_septum','ascending_aorta','aortic_arch','descending_aorta_a','pulmonary_trunk','pulmonary_artery_L','pulmonary_artery_R','superior_vena_cava','inferior_vena_cava_a','pulmonary_vein_L_sup','pulmonary_vein_R_sup','pulmonary_vein_L_inf','pulmonary_vein_R_inf']
for k,o in obs.items():
 o.hide_set(False);o.hide_render=not(k in main or any(x in k for x in ['_leaflet_','_ring','_chord_']))
for name,pos,power in [('Principal',(-.3,-.15,.5),5),('Relleno',(.4,.1,.3),4),('Posterior',(-.1,.2,-.5),5)]:
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.size=.6;o=bpy.data.objects.new(name,d);s.collection.objects.link(o);o.location=pos;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
s.render.engine='BLENDER_EEVEE';s.eevee.taa_render_samples=32;s.eevee.use_gtao=True;s.eevee.gtao_distance=.007;s.render.resolution_x=1000;s.render.resolution_y=900;s.render.resolution_percentage=100;s.render.film_transparent=False
if not s.world:s.world=bpy.data.worlds.new('Fondo')
s.world.color=(.035,.045,.055);s.view_settings.view_transform='Standard';s.view_settings.look='Medium High Contrast'
d=bpy.data.cameras.new('Cámara de revisión');cam=bpy.data.objects.new('Cámara de revisión',d);s.collection.objects.link(cam);s.camera=cam;d.type='ORTHO';d.clip_start=.001;d.clip_end=3
def render(name,pos,target=(0,.01,0),scale=.25):
 cam.location=pos;back=(cam.location-Vector(target)).normalized();right=Vector((0,1,0)).cross(back).normalized();up=back.cross(right);cam.rotation_euler=Matrix((right,up,back)).transposed().to_euler();d.ortho_scale=scale;s.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
render('Después - anterior',(0,.01,.7));render('Después - posterior',(0,.01,-.7));render('Después - lateral izquierda',(.7,.01,0))

