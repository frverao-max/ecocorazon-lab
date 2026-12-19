"""Revisión estática de uniones de EcoCorazón 08; geometría docente inferida.
Se ejecuta con Blender. Conserva los identificadores de las estructuras.
"""
import bpy,bmesh,json,math,sys,argparse,hashlib,os,subprocess
import numpy as np
from pathlib import Path
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree

args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
ap=argparse.ArgumentParser();ap.add_argument('--project',required=True);ap.add_argument('--output',required=True);ap.add_argument('--snapshot',required=True);ap.add_argument('--engine-python',required=True);ap.add_argument('--engine-deps',required=True);options=ap.parse_args(args)
P=Path(options.project);OUT=Path(options.output).resolve();OUT.mkdir(parents=True,exist_ok=True)
FILE=P/'Modelos de Blender/10 - Corazon modelado V2.3/EcoCorazon V2.3 - corazon modelado.blend'
snapshot=json.loads(Path(options.snapshot).read_text(encoding='utf-8'))
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.name='EcoCorazon 08 | anatomía estática'
materials={}
for item in snapshot['objects']:
 me=bpy.data.meshes.new(item['name']);me.from_pydata(item['v'],[],item['f']);me.update()
 for mat in item['materials']:
  if mat['name']not in materials:
   m=bpy.data.materials.new(mat['name']);m.use_nodes=True;m.diffuse_color=mat['color'];bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=mat['color'];bs.inputs['Roughness'].default_value=mat['roughness'];materials[mat['name']]=m
  me.materials.append(materials[mat['name']])
 for face,slot in zip(me.polygons,item['face_materials']):face.material_index=slot;face.use_smooth=True
 o=bpy.data.objects.new(item['name'],me);s.collection.objects.link(o);o['ID anatomico']=item['id'];o['Estado']='Estático: pose evaluada del fotograma 60';o['Revision']='08 conexiones'
obs={o.get('ID anatomico'):o for o in s.objects if o.get('ID anatomico')}
report={'revision':'08 · conexiones y orientación','source_sha256':snapshot['sha256'],'static_source_frame':60,'heartbeat':False,'clinical_validation':False,'units':'metres in Blender; centimetres in web data','repairs':[],'registrations':{}}

def world_points(o):return [o.matrix_world@v.co for v in o.data.vertices]
def tree(o):return BVHTree.FromPolygons(world_points(o),[list(p.vertices) for p in o.data.polygons])
def center(o):ps=world_points(o);return sum(ps,Vector())/len(ps)
def recalc(o):
 bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(o.data);bm.free();o.data.update()
def boundaries(o):
 bm=bmesh.new();bm.from_mesh(o.data);todo={v for e in bm.edges if e.is_boundary for v in e.verts};loops=[]
 while todo:
  start=todo.pop();stack=[start];verts=[]
  while stack:
   v=stack.pop();verts.append(v)
   for e in v.link_edges:
    if e.is_boundary:
     w=e.other_vert(v)
     if w in todo:todo.remove(w);stack.append(w)
  ps=[o.matrix_world@v.co for v in verts];c=sum(ps,Vector())/len(ps);loops.append((c,ps))
 bm.free();return loops
def basis(points,direction):
 c=sum(points,Vector())/len(points);vals,axes=np.linalg.eigh(np.cov(np.array(points).T));n=Vector(axes[:,0]).normalized()
 if n.dot(direction)<0:n=-n
 a=Vector(points[0])-c;a=(a-n*a.dot(n)).normalized();b=n.cross(a).normalized()
 return c,a,b,n
def stats(o):
 bm=bmesh.new();bm.from_mesh(o.data);components=0;todo=set(bm.verts)
 while todo:
  components+=1;stack=[todo.pop()]
  while stack:
   v=stack.pop()
   for e in v.link_edges:
    w=e.other_vert(v)
    if w in todo:todo.remove(w);stack.append(w)
 result={'vertices':len(bm.verts),'faces':len(bm.faces),'boundary_edges':sum(e.is_boundary for e in bm.edges),'nonmanifold_edges':sum(not e.is_manifold for e in bm.edges),'components':components,'euler':len(bm.verts)-len(bm.edges)+len(bm.faces)}
 bm.free();return result

s.frame_set(1);s.frame_start=s.frame_end=1
for key in ['left_ventricle','right_ventricle','left_cardiac_atrium','right_cardiac_atrium']:
 report.setdefault('before',{})[key]=stats(obs[key])

print('STEP static complete',flush=True)
# Re-register semilunar packets to their *evaluated* proximal vascular openings.
for valve,vessel,ventricle in [('aortic_valve','ascending_aorta','left_ventricle'),('pulmonary_valve','pulmonary_trunk','right_ventricle')]:
 ring=obs[valve+'_ring'];rp=world_points(ring);oldc,oa,ob,on=basis(rp,center(obs[vessel])-center(obs[ventricle]))
 ports=sorted(boundaries(obs[vessel]),key=lambda item:(item[0]-oldc).length)[:2]
 assert len(ports)==2
 inner=min(ports,key=lambda item:sum((p-item[0]).length for p in item[1])/len(item[1]));c,a,b,n=basis(inner[1],center(obs[vessel])-center(obs[ventricle]));c-=n*.0004
 rotation=on.rotation_difference(n).to_matrix();rad=sum((p-inner[0]).length for p in inner[1])/len(inner[1]);oldrad=sum((p-oldc-on*(p-oldc).dot(on)).length for p in rp)/len(rp);scale=rad/oldrad
 for key,o in obs.items():
  if not key.startswith(valve+'_'):continue
  if o.type!='MESH':continue
  inv=o.matrix_world.inverted()
  for v in o.data.vertices:
   d=rotation@(o.matrix_world@v.co-oldc);v.co=inv@(c+(d-n*d.dot(n))*scale+n*d.dot(n))
  o.data.update()
 report['registrations'][valve]={'old_center_cm':list(oldc*100),'center_cm':list(c*100),'axis':list(n),'radial_scale':scale,'source':'PCA of actual proximal inner opening after evaluating pose'}
print('STEP registered',flush=True)

# Tiny RV boundary defects are away from the valve annuli; close only these defects.
rv=obs['right_ventricle'];bm=bmesh.new();bm.from_mesh(rv.data)
todo=set(bm.verts);components=[]
while todo:
 stack=[todo.pop()];group=[]
 while stack:
  v=stack.pop();group.append(v)
  for e in v.link_edges:
   w=e.other_vert(v)
   if w in todo:todo.remove(w);stack.append(w)
 components.append(group)
components.sort(key=len,reverse=True);small=[v for group in components[1:] if len(group)<len(components[0])*.01 for v in group]
if small:bmesh.ops.delete(bm,geom=small,context='VERTS');report['repairs'].append({'structure':'right_ventricle','removed_disconnected_vertices':len(small)})
edges=[e for e in bm.edges if e.is_boundary]
if edges:
 result=bmesh.ops.holes_fill(bm,edges=edges,sides=64);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(rv.data);report['repairs'].append({'structure':'right_ventricle','closed_boundary_defects':len(result.get('faces',[]))})
bm.free();rv.data.update()

def boolean(host,cutter,operation,final=False):
 print('STEP boolean',host.name,cutter.name,operation,flush=True)
 def triangles(obj):
  me=obj.data;me.calc_loop_triangles();return {'v':[list(p) for p in world_points(obj)],'f':[list(t.vertices) for t in me.loop_triangles]}
 inp=OUT/'operacion.json';res=OUT/'resultado-operacion.json';inp.write_text(json.dumps({'host':triangles(host),'cutter':triangles(cutter),'operation':operation,'clean_small':final},separators=(',',':')),encoding='utf-8')
 env=os.environ.copy();env['PYTHONPATH']=options.engine_deps
 run=subprocess.run([options.engine_python,str(Path(__file__).with_name('union-manifold.py')),str(inp),str(res)],env=env,stdout=subprocess.PIPE,stderr=subprocess.PIPE,universal_newlines=True)
 if run.returncode:raise RuntimeError(run.stderr)
 result=json.loads(res.read_text(encoding='utf-8'))
 if result.get('removed_numerical_fragments'):report['repairs'].append({'structure':host.get('ID anatomico'),'removed_numerical_fragments':result['removed_numerical_fragments']})
 me=bpy.data.meshes.new(host.name+' | unión continua');me.from_pydata(result['v'],[],result['f']);me.update()
 for mat in host.data.materials:me.materials.append(mat)
 host.data=me;host.matrix_world=Matrix.Identity(4)
 print('STEP boolean applied',len(host.data.vertices),flush=True)
 bpy.data.objects.remove(cutter,do_unlink=True)

def solid_loft(name,rings):
 vs=[tuple(v) for ring in rings for v in ring];N=len(rings[0]);faces=[]
 for j in range(len(rings)-1):
  for i in range(N):faces.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
 faces.extend([tuple(reversed(range(N))),tuple((len(rings)-1)*N+i for i in range(N))])
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],faces);me.update();o=bpy.data.objects.new(name,me);s.collection.objects.link(o);recalc(o);return o

def hinge_profile(points,c,a,b,n,angle):
 polar=[(math.atan2((p-c).dot(b),(p-c).dot(a)),math.hypot((p-c).dot(a),(p-c).dot(b)),(p-c).dot(n)) for p in points]
 near=sorted(polar,key=lambda p:abs(math.atan2(math.sin(p[0]-angle),math.cos(p[0]-angle))))[:16]
 return float(np.median([p[1] for p in near])),float(np.median([p[2] for p in near]))

def add_basal_junction(hostkey,valves):
 host=obs[hostkey];original_tree=tree(host);oldcenter=center(host)
 bases={v:basis(world_points(obs[v+'_ring']),oldcenter-center(obs[v+'_ring'])) for v in valves}
 av=bases[valves[0]];c0,a0,b0,n0=av
 # A shared cavity section below the inlet makes both paths join the same chamber.
 seed=c0+n0*.016
 if (seed-oldcenter).length>(c0-oldcenter).length:seed=c0-n0*.016;n0=-n0
 end_a=(a0-n0*a0.dot(n0)).normalized();end_b=n0.cross(end_a).normalized()
 N=64;end_r=[]
 for i in range(N):
  t=2*math.pi*i/N;d=end_a*math.cos(t)+end_b*math.sin(t);hit=original_tree.ray_cast(seed,d,.08)
  end_r.append(hit[3] if hit[0]is not None and .004<hit[3]<.05 else None)
 good=[r for r in end_r if r is not None];assert len(good)>N*.65,(hostkey,'cavity radial coverage',len(good))
 median=float(np.median(good));end_r=[r if r is not None else median for r in end_r]
 # Limit local detail spikes from trabeculae; this collar is an inferred teaching geometry.
 end_r=[min(max(r,median*.65),median*1.45) for r in end_r]
 outer_cutters=[];inner_cutters=[]
 for valve_index,valve in enumerate(valves):
  c,a,b,n=bases[valve]
  if n.dot(seed-c)<0:n=-n;b=-b
  rp=world_points(obs[valve+'_ring']);ra=max(abs((p-c).dot(a)) for p in rp);rb=max(abs((p-c).dot(b)) for p in rp)
  # Ring centreline is the hinge; preserve the valvar opening and add tissue outside it.
  profile=[hinge_profile(rp,c,a,b,n,2*math.pi*i/N) for i in range(N)];start_r=[p[0] for p in profile];start_z=[p[1] for p in profile]
  direction=(seed-c).normalized();h1=c+n*min(.009,(seed-c).length*.35);h2=seed-n0*min(.016,(seed-c).length*.3)
  def point(t):return (1-t)**3*c+3*(1-t)**2*t*h1+3*(1-t)*t*t*h2+t**3*seed
  def tangent(t):return (3*(1-t)**2*(h1-c)+6*(1-t)*t*(h2-h1)+3*t*t*(seed-h2)).normalized()
  frames=[];aa=a.copy();last_n=n.copy()
  for j in range(13):
   nn=tangent(j/12);aa=last_n.rotation_difference(nn)@aa;aa=(aa-nn*aa.dot(nn)).normalized();frames.append((aa.copy(),nn));last_n=nn
  twist=math.atan2(n0.dot(frames[-1][0].cross(end_a)),frames[-1][0].dot(end_a))
  inner=[];outer=[]
  for j in range(13):
   t=j/12;aa,nn=frames[j];aa=aa.copy();aa.rotate(Matrix.Rotation(twist*(t*t*(3-2*t)),3,nn));bb=nn.cross(aa);cc=point(t)
   lumen_end=end_r if valve_index==0 else [min(start_r[i],end_r[i]) for i in range(N)]
   inner.append([cc+nn*start_z[i]*(1-t)**2+(aa*math.cos(2*math.pi*i/N)+bb*math.sin(2*math.pi*i/N))*(start_r[i]*(1-t)+lumen_end[i]*t-.00025*(1-t)) for i in range(N)])
   outer.append([cc+nn*start_z[i]*(1-t)**2+(aa*math.cos(2*math.pi*i/N)+bb*math.sin(2*math.pi*i/N))*(start_r[i]*(1-t)+end_r[i]*t+.0018) for i in range(N)])
  # Extend the lumen cutter beyond both ends so that no cap seals the blood path.
  inner=[[(p-n*.004) for p in inner[0]]]+inner+[[p+n0*.009 for p in inner[-1]]]
  outer_cutters.append(solid_loft('Cuff exterior | '+valve,outer));inner_cutters.append(solid_loft('Luz | '+valve,inner))
  report.setdefault('junctions',{})[hostkey+'/'+valve]={'host':hostkey,'valve':valve,'ring_center_cm':list(c*100),'common_cavity_section_cm':list(seed*100),'start_radius_cm':[ra*100,rb*100],'end_median_radius_cm':median*100,'centerline_cm':[list(point(j/12)*100) for j in range(13)],'geometry':'inferred local basal cuff, not patient measurement'}
 for cutter in outer_cutters:boolean(host,cutter,'UNION')
 for index,cutter in enumerate(inner_cutters):boolean(host,cutter,'DIFFERENCE',final=index==len(inner_cutters)-1)
 recalc(host)
 report.setdefault('after',{})[hostkey]=stats(host)
 assert report['after'][hostkey]['components']==1,('Disconnected final junction',hostkey,report['after'][hostkey])
 assert report['after'][hostkey]['nonmanifold_edges']==0,('Invalid final junction',hostkey,report['after'][hostkey])

add_basal_junction('left_ventricle',['mitral_valve','aortic_valve'])
add_basal_junction('right_ventricle',['tricuspid_valve','pulmonary_valve'])
add_basal_junction('right_cardiac_atrium',['tricuspid_valve'])

def atrial_mitral_collar():
 host=obs['left_cardiac_atrium'];c,a,b,n=basis(world_points(obs['mitral_valve_ring']),center(host)-center(obs['mitral_valve_ring']))
 rp=world_points(obs['mitral_valve_ring']);ra=max(abs((p-c).dot(a)) for p in rp);rb=max(abs((p-c).dot(b)) for p in rp)
 bm=bmesh.new();bm.from_mesh(host.data);bm.verts.ensure_lookup_table();todo={e for e in bm.edges if e.is_boundary};loops=[]
 while todo:
  e=todo.pop();start=e.verts[0];cur=e.verts[1];ordered=[start,cur]
  while cur!=start:
   edges=[x for x in cur.link_edges if x in todo]
   if not edges:break
   edge=edges[0];todo.remove(edge);cur=edge.other_vert(cur)
   if cur!=start:ordered.append(cur)
  if cur==start:loops.append(ordered)
 loops=sorted(loops,key=lambda vs:((sum((v.co for v in vs),Vector())/len(vs))-c).length)[:2];assert sorted(map(len,loops))==[80,94]
 loops.sort(key=lambda vs:sum((v.co-c).length for v in vs)/len(vs),reverse=True)
 ends=[]
 for outer,loop in zip([True,False],loops):
  angles=[math.atan2((v.co-c).dot(b),(v.co-c).dot(a))%(2*math.pi) for v in loop];last=loop
  for step in [1,2,3]:
   t=step/3;fresh=[]
   for v,angle in zip(loop,angles):
    radius,height=hinge_profile(rp,c,a,b,n,angle);r=radius+(.0015 if outer else -.0003)
    target=c+n*height+(a*math.cos(angle)+b*math.sin(angle))*r
    fresh.append(bm.verts.new(v.co.lerp(target,t)))
   for i in range(len(loop)):
    j=(i+1)%len(loop);bm.faces.new((last[i],last[j],fresh[j],fresh[i]))
   last=fresh
  ends.append(sorted(zip(angles,last),key=lambda x:x[0]))
 outer,inner=ends;i=j=0;no,ni=len(outer),len(inner)
 while i<no or j<ni:
  ao=outer[(i+1)%no][0]+((i+1)//no)*2*math.pi if i<no else float('inf');ai=inner[(j+1)%ni][0]+((j+1)//ni)*2*math.pi if j<ni else float('inf')
  if ao<=ai:bm.faces.new((outer[i%no][1],outer[(i+1)%no][1],inner[j%ni][1]));i+=1
  else:bm.faces.new((outer[i%no][1],inner[(j+1)%ni][1],inner[j%ni][1]));j+=1
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(host.data);bm.free();host.data.update()
 report.setdefault('after',{})['left_cardiac_atrium']=stats(host)
 report['repairs'].append({'structure':'left_cardiac_atrium','mitral_connection':'native inner/outer ostial loops bridged to actual mitral hinge; pulmonary venous ostia preserved','native_port_vertices':[no,ni]})
 assert report['after']['left_cardiac_atrium']['boundary_edges']==report['before']['left_cardiac_atrium']['boundary_edges']-no-ni
atrial_mitral_collar()

# The source leaflet/ring/chord apparatus is the active anatomy; remove old hidden proxies.
for key in ['aortic_valve','pulmonary_valve','mitral_valve','tricuspid_valve']:
 if key in obs:bpy.data.objects.remove(obs[key],do_unlink=True)
obs={o.get('ID anatomico'):o for o in s.objects if o.get('ID anatomico')}
for key,o in obs.items():
 if o.type!='MESH':continue
 o.data.update()
 for p in o.data.polygons:p.use_smooth=True
 assert all(math.isfinite(x) for v in o.data.vertices for x in v.co)
 visible=key in {p['key'] for p in json.loads((P/'plataforma/data/anatomia.json').read_text(encoding='utf-8'))} or any(t in key for t in ['_leaflet_','_ring','_chord_'])
 o.hide_render=not visible;o.hide_set(not visible)
 if visible:
  for col in o.users_collection:col.hide_render=False;col.hide_viewport=False
 # Remove stale shape animation in this static revision; the prior source is preserved in history.
s['Revision anatomica']='08 · conexiones estáticas 2026-12-02';s['Latidos']=False;s['Limites']='Uniones basales inferidas para docencia; sin validación clínica, hemodinámica ni cuantitativa.'
s.unit_settings.system='METRIC';s.unit_settings.scale_length=1;s.unit_settings.length_unit='CENTIMETERS'
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   sp=area.spaces.active;sp.region_3d.view_rotation=Vector((0,0,1)).to_track_quat('Z','Y');sp.region_3d.view_location=(.005,.015,0);sp.region_3d.view_distance=.34;sp.clip_start=.0005;sp.clip_end=10;sp.shading.type='SOLID';sp.shading.color_type='MATERIAL';sp.overlay.show_floor=False;sp.overlay.show_axis_x=False;sp.overlay.show_axis_y=False
s.frame_set(1);bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/FILE.name))
(OUT/'Verificacion modelo.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print('ANATOMY',json.dumps(report))
