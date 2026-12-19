"""Inspect the native HRA heart and vessel meshes in their common frame.

Nearest vertex distances and overlapping bounding boxes describe digital
geometry; they do not establish anatomical continuity or clinical accuracy.
"""
import hashlib
import json
import struct
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
HEART = HERE.parent / '09-atlas-hra' / '3d-vh-m-heart.glb'
VESSELS = HERE / '3d-vh-m-blood-vasculature.glb'
PAIRS = [
    ('VH_M_aortic_valve','VH_M_ascending_aorta'),
    ('VH_M_pulmonary_valve','VH_M_pulmonary_trunk'),
    ('VH_M_right_cardiac_atrium','VH_M_superior_vena_cava'),
    ('VH_M_right_cardiac_atrium','VH_M_inferior_vena_cava_a'),
    ('VH_M_left_cardiac_atrium','VH_M_pulmonary_vein_L_sup'),
    ('VH_M_left_cardiac_atrium','VH_M_pulmonary_vein_L_inf'),
    ('VH_M_left_cardiac_atrium','VH_M_pulmonary_vein_R_sup'),
    ('VH_M_left_cardiac_atrium','VH_M_pulmonary_vein_R_inf'),
]


def read(path):
    blob = path.read_bytes()
    assert blob[:4] == b'glTF'
    length, _ = struct.unpack_from('<II',blob,12)
    meta = json.loads(blob[20:20+length])
    def points(name):
        mesh = next(m for m in meta['meshes'] if m['name'] == name)
        a = meta['accessors'][mesh['primitives'][0]['attributes']['POSITION']]
        v = meta['bufferViews'][a['bufferView']]
        assert a['componentType']==5126 and a['type']=='VEC3'
        start = 20+length+8+v.get('byteOffset',0)+a.get('byteOffset',0)
        return np.ndarray((a['count'],3),dtype='<f4',buffer=blob,offset=start,
                          strides=(v.get('byteStride',12),4)).astype(float)*100
    return blob,points


def minimum_vertex_distance(a,b):
    minimum=float('inf')
    pair=(0,0)
    for start in range(0,len(a),96):
        dx=a[start:start+96,None,:]-b[None,:,:]
        distances=np.sum(dx*dx,axis=2)
        row,col=np.unravel_index(distances.argmin(),distances.shape)
        if distances[row,col]<minimum:
            minimum=float(distances[row,col])
            pair=(int(row+start),int(col))
    return minimum**.5,pair


def main():
    h,heart=read(HEART)
    v,vessels=read(VESSELS)
    rows=[]
    for name,vessel in PAIRS:
        a,b=heart(name),vessels(vessel)
        gap,pair=minimum_vertex_distance(a,b)
        overlap=bool(np.all(np.maximum(a.min(axis=0),b.min(axis=0))<=np.minimum(a.max(axis=0),b.max(axis=0))))
        rows.append({'heart':name,'vessel':vessel,'vertex_gap_cm':gap,'heart_vertex':pair[0],'vessel_vertex':pair[1],'bounds_overlap':overlap})
    result={'native_frame':True,'units':'cm','heart_sha256':hashlib.sha256(h).hexdigest(),
            'vasculature_sha256':hashlib.sha256(v).hexdigest(),'pairs':rows,'clinical_validation':False}
    (HERE/'conexiones.json').write_text(json.dumps(result,indent=2),encoding='utf8')
    print(json.dumps(rows,indent=2))


if __name__=='__main__':
    main()
