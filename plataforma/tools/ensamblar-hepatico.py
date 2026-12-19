"""Generador aislado para Blender. Ver uso y límites en laboratorios/README.md."""
import bpy
import base64
import hashlib
import json
import subprocess
import sys
from pathlib import Path
from mathutils import Vector
import numpy as np

if not bpy.app.background:
    raise RuntimeError("Usar un proceso nuevo de Blender en segundo plano")
args = sys.argv[sys.argv.index("--")+1:]
node, folder = args[0], Path(args[1]).resolve()
folder.mkdir(exist_ok=True, parents=True)
filename = folder / "EcoCorazon - Higado, cava y corazon.blend"
if filename.exists() and "--verificar" not in args:
    raise FileExistsError("Usa una carpeta de ensayo vacía para conservar el modelo anterior")
tool = Path(__file__).resolve().with_name("puente-hepatico.cjs")
payload = subprocess.run([node, str(tool), "--datos"], check=True, stdout=subprocess.PIPE)
doc = json.loads(payload.stdout.decode("utf-8"))
del payload
pieces = doc["pieces"]
channels = ["Respiración", "Contracción ventricular", "Actividad auricular", "Cambio de calibre"]
def raw(data, dtype="<f4"):
    return np.frombuffer(base64.b64decode(data), dtype=dtype)

def xyz(data):
    # HRA en cm, rotación propia +90° sobre X. No introducir una reflexión.
    a = raw(data).reshape(-1,3)
    return np.stack((a[:,0], -a[:,2], a[:,1]), axis=1).astype(np.float32, copy=False)

def color(value):
    return tuple((int(value[i:i+2],16)/255.)**2.2 for i in (1,3,5)) + (1.,)

def material(obj, name, hexcode):
    m = bpy.data.materials.new(name)
    m.diffuse_color = color(hexcode)
    m.roughness = .56
    obj.data.materials.append(m)

def identify(mesh, vertices, triangles, spec):
    # Indicador de calidad. Mantener vértices y orden de caras de la referencia.
    a,b,c = vertices.astype(np.float64)[triangles].transpose(1,0,2)
    cross = np.cross(b-a, c-a)
    mask = np.sum(cross*cross, axis=1) < 1e-16
    if int(mask.sum()) != spec["stats"]["degenerate"]:
        raise ValueError(("Área",spec["id"],mask.sum()))
    attr = mesh.attributes.new("area_subumbral_reposo", "BOOLEAN", "FACE")
    attr.data.foreach_set("value", mask)
    mesh.polygons.foreach_set("use_smooth", np.ones(len(triangles),dtype=bool))

def groups(obj, spec, triangles):
    if "labels" not in spec:
        return
    labels = raw(spec["labels"], "u1")
    for i,g in enumerate(spec["groups"]):
        indices = np.where(labels==i)[0].tolist()
        if not indices or len(indices)!=g["count"]:
            raise ValueError("Grupo sin soporte " + g["id"])
        obj.vertex_groups.new(name=g["id"]+" · "+g["name"]).add(indices,1.0,"REPLACE")
        if spec["id"] in ("liver","surface"):
            material(obj,g["id"]+" · "+g["name"],g["color"])
    if spec["id"] in ("liver","surface"):
        a,b,c = labels[triangles].T
        choice = np.where(b==c,b,a).astype(np.int32)+1
        obj.data.polygons.foreach_set("material_index",choice)

def animate(obj, spec, base):
    obj.shape_key_add(name="Base · cm",from_mix=False)
    for n,delta in enumerate(spec["fields"]):
        shape = obj.shape_key_add(name=channels[n],from_mix=False)
        shape.slider_min,shape.slider_max = -1,2
        shape.data.foreach_set("co",(base+xyz(delta)).ravel())
        for frame,weights in enumerate(doc["timeline"],start=1):
            shape.value = weights[n]
            shape.keyframe_insert(data_path="value",frame=frame,group="Ciclos docentes")
    obj.data.shape_keys.animation_data.action.name = "Ciclos · "+spec["id"]

def create():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = "EcoCorazón · Retorno hepático"
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = .01
    scene.unit_settings.length_unit = "CENTIMETERS"
    scene.render.fps = doc["fps"]
    scene.frame_start,scene.frame_end = 1,doc["frames"]
    bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
    root = scene.collection
    collections = {}
    for name in ["01 · Corazón", "02 · Drenaje hepático", "03 · Tríada portal","04 · Hígado íntegro","05 · Vista","06 · Couinaud"]:
        col = bpy.data.collections.new(name)
        root.children.link(col)
        collections[int(name[:2])] = col
    for spec in pieces:
        key = spec["id"]
        verts,tri = xyz(spec["vertices"]),raw(spec["indices"],"<u4").reshape(-1,3)
        mesh = bpy.data.meshes.new(key)
        mesh.from_pydata(verts.tolist(),[],tri.tolist())
        mesh.update()
        identify(mesh,verts,tri,spec)
        obj = bpy.data.objects.new(key+" · "+spec["name"],mesh)
        segment = key.startswith("seg_")
        group = 6 if segment else 4 if key=="liver" else 2 if key=="surface" else 3 if spec.get("mode") else 1
        collections[group].objects.link(obj)
        obj["id_lab19"] = key
        obj["origen"] = "19 · Partición docente" if segment else "19 · Perfiles docentes" if spec.get("mode") else "15 · Hígado de referencia" if key=="liver" else "15 · HuBMAP HRA v1.3"
        obj["caras_subumbral"] = spec["stats"]["degenerate"]
        obj["aristas_a_revisar"] = spec["stats"]["errors"]
        obj["componentes"] = spec["stats"]["components"]
        material(obj,spec["name"],spec["color"])
        obj.color = color(spec["color"])
        groups(obj,spec,tri)
        animate(obj,spec,verts)
        if segment:
            cap = np.arange(len(tri)) >= spec["outerFaces"]
            attr = mesh.attributes.new("tabique_docente","BOOLEAN","FACE")
            attr.data.foreach_set("value",cap)
            material(obj,key+" · Plano interno",spec["color"])
            m=obj.data.materials[1]
            m.diffuse_color=tuple(.75*x+.22 for x in m.diffuse_color[:3])+(1.,)
            obj.data.polygons.foreach_set("material_index",cap.astype(np.int32))
            mesh.polygons.foreach_set("use_smooth",~cap)
        if key=="surface":
            bpy.context.view_layer.objects.active=obj
    layers=[("01 · Redes", [4,6]),("02 · Couinaud",[4]),("03 · Cava y corazón",[3,4,6]),("04 · Hígado íntegro",[6])]
    for i,(name,exclude) in enumerate(layers):
        layer=scene.view_layers.new(name) if i else bpy.context.view_layer
        layer.name=name
        layer.use=i==0
        for n in exclude:
            layer.layer_collection.children[collections[n].name].exclude=True
    for i in range(7):
        for phase,title in [(0,"Inspiración"),(.4,"Espiración")]:
            scene.timeline_markers.new(title+" "+str(i+1), frame=1+round((i+phase)*doc["frames"]/7))
    notes=bpy.data.texts.new("LEEME · Fuente, uso y alcance")
    notes.write("""EcoCorazón · Laboratorio 19 · Escena docente local
Espacio reproduce 30 s a 30 fps. El fotograma 901 cierra la curva y el bucle reproduce 1 a 900.
Elige una capa de vista arriba a la derecha. 01 muestra las redes y 02 las piezas de Couinaud.
03 aísla el retorno venoso con el corazón. 04 presenta el hígado de referencia entero.
El render inicial utiliza 01. Cada capa usa los mismos objetos y el mismo reloj.
En Datos de malla, los grupos aíslan 70 perfiles de las cuatro redes. Couinaud tiene nueve piezas de ocho segmentos, con IVa y IVb.
Los tabiques internos son docentes. Se conservaron vértices distintos salvo coincidencia exacta en las piezas derivadas.
Las formas respiratoria, ventricular, auricular y radial siguen los campos de dinamica.js.
El atributo de cara area_subumbral_reposo identifica triángulos de área inferior a 5e-9 cm².
Los contadores describen el modelo de entrada. Las caras originales se conservaron.
Los ejes de Blender corresponden a X izquierda del paciente, Y posterior y Z superior. 1 unidad = 1 cm.
Corazón adaptado del Human Reference Atlas v1.3, Kristen Browne y colaboradores, NIH / HuBMAP.
https://creativecommons.org/licenses/by/4.0/ · DOI 10.48539/HBM564.WKNG.249
Hígado de referencia de EcoCorazón, registro del laboratorio 15. Redes reconstruidas del laboratorio 19.
Modificaciones locales de orientación, materiales, grupos y deformación educativa. Uso local.
La cava y la aurícula son mallas distintas. Tres entradas independientes. Sin calibración clínica.
""")
    camera = bpy.data.objects.new("Vista posterior oblicua",bpy.data.cameras.new("Cámara ortográfica"))
    collections[5].objects.link(camera)
    center = Vector((-3,2,-5.0))
    camera.location = center + Vector((18,55,10))
    camera.rotation_euler = (center-camera.location).to_track_quat("-Z","Y").to_euler()
    camera.data.type="ORTHO"
    camera.data.ortho_scale=38
    camera.hide_set(True)
    scene.camera=camera
    scene.render.engine="BLENDER_WORKBENCH"
    scene.render.resolution_x=1000
    scene.render.resolution_y=1000
    scene.render.resolution_percentage=100
    def shade(s):
        s.light="STUDIO"
        s.color_type="MATERIAL"
        s.show_cavity=True
        s.cavity_type="WORLD"
        s.show_specular_highlight=True
        s.show_object_outline=False
        s.background_type="VIEWPORT"
        s.background_color=(.022,.041,.060)
    shade(scene.display.shading)
    scene.world=bpy.data.worlds.new("Fondo azul noche")
    scene.world.color=(.018,.032,.055)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type!="VIEW_3D":
                continue
            view=area.spaces.active
            view.overlay.show_floor=False
            view.overlay.show_axis_x=False
            view.overlay.show_axis_y=False
            view.overlay.show_cursor=False
            view.overlay.show_relationship_lines=False
            view.shading.type="SOLID"
            shade(view.shading)
            r=view.region_3d
            r.view_rotation=camera.rotation_euler.to_quaternion()
            r.view_location=center
            r.view_distance=25
            r.view_perspective="ORTHO"
    scene.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(filename),compress=True)

def verify():
    bpy.ops.wm.open_mainfile(filepath=str(filename),load_ui=False)
    scene=bpy.context.scene
    lookup={o.get("id_lab19"):o for o in scene.objects if o.type=="MESH"}
    masks={layer.name:sorted(o["id_lab19"] for o in layer.objects if o.type=="MESH") for layer in scene.view_layers}
    assert [len(v) for v in masks.values()]==[12,21,9,13]
    for col in bpy.context.view_layer.layer_collection.children:
        col.exclude=False
    bpy.context.view_layer.update()
    assert len(lookup)==len(pieces) and abs(scene.unit_settings.scale_length-.01)<1e-7
    assert scene.frame_end==900 and scene.render.fps==30
    result={"blender":bpy.app.version_string,"file":filename.name,"layers":masks,
            "sha256":hashlib.sha256(filename.read_bytes()).hexdigest(),"sources":doc["hashes"],"objects":{},
            "atFrames":[i+1 for i in doc["samples"]],"maxErrorCm":0,"coordinatesCompared":0}
    for spec in pieces:
        obj=lookup[spec["id"]]
        count=len(obj.data.vertices)
        assert count==spec["stats"]["vertices"] and len(obj.vertex_groups)==len(spec["groups"])
        assert len(obj.data.polygons)==spec["stats"]["triangles"]
        order=np.empty(len(obj.data.loops),dtype=np.int32)
        obj.data.loops.foreach_get("vertex_index",order)
        assert np.array_equal(order,raw(spec["indices"],"<u4"))
        result["objects"][spec["id"]]={**spec["stats"],"groups":len(obj.vertex_groups),"maxErrorCm":0}
    for ix,frame in enumerate(result["atFrames"]):
        scene.frame_set(frame)
        dg=bpy.context.evaluated_depsgraph_get()
        for spec in pieces:
            key=spec["id"]
            obj=lookup[key].evaluated_get(dg)
            pos=np.empty(len(obj.data.vertices)*3,dtype=np.float32)
            obj.data.vertices.foreach_get("co",pos)
            diff=pos.reshape(-1,3)-xyz(spec["check"][ix])
            error=float(np.max(np.linalg.norm(diff,axis=1)))
            if not error<.00003:
                raise ValueError((key,frame,error))
            report=result["objects"][key]
            report["maxErrorCm"]=max(report["maxErrorCm"],error)
            result["maxErrorCm"]=max(result["maxErrorCm"],error)
            result["coordinatesCompared"]+=pos.size
    (folder/"Verificacion.json").write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf-8")
    print("ECO19 OK",result["maxErrorCm"],result["coordinatesCompared"],flush=True)
    if "--vista" in args:
        scene.frame_set(51)
        for i,name in [(0,"Vista"),(1,"Segmentos")]:
            for obj in lookup.values():
                obj.hide_render=obj["id_lab19"] not in list(masks.values())[i]
            scene.render.filepath=str(folder/(name+".png"))
            bpy.ops.render.render(write_still=True)

if "--verificar" not in args:
    create()
verify()
