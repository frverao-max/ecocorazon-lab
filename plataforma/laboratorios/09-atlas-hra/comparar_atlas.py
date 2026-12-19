"""Compare the official static HRA heart against our static educational model.

Coordinates are centimetres. The registration is a descriptive uniform
similarity based on nine bounding-box centres, not clinical registration.
Original files remain intact. No export to the integrated application.
"""
import hashlib
import json
import struct
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
PLATFORM = HERE.parents[1]
SOURCE = HERE / "3d-vh-m-heart.glb"
NAMES = {
    "VH_M_mitral_valve": "mitral_valve",
    "VH_M_tricuspid_valve": "tricuspid_valve",
    "VH_M_aortic_valve": "aortic_valve",
    "VH_M_pulmonary_valve": "pulmonary_valve",
    "VH_M_left_cardiac_atrium": "left_cardiac_atrium",
    "VH_M_right_cardiac_atrium": "right_cardiac_atrium",
    "VH_M_heart_right_ventricle": "right_ventricle",
    "VH_M_interventricular_septum": "interventricular_septum",
    "VH_M_heart_left_ventricle": "left_ventricle",
}


def main():
    blob = SOURCE.read_bytes()
    assert blob[:4] == b"glTF"
    version, size, chunk, kind = struct.unpack_from("<4I", blob, 4)
    assert version == 2 and size == len(blob) and kind == 0x4E4F534A
    gltf = json.loads(blob[20:20 + chunk])
    current = {
        part["key"]: np.array(part["v"], dtype=float).reshape(-1, 3)
        for part in json.loads((PLATFORM / "data" / "anatomia.json").read_text(encoding="utf8"))
        if part["key"] in NAMES.values()
    }
    rows, a, b = [], [], []
    for mesh in gltf["meshes"]:
        if mesh["name"] not in NAMES:
            continue
        accessor = gltf["accessors"][mesh["primitives"][0]["attributes"]["POSITION"]]
        lo, hi = np.asarray(accessor["min"]) * 100, np.asarray(accessor["max"]) * 100
        key = NAMES[mesh["name"]]
        own_lo, own_hi = current[key].min(axis=0), current[key].max(axis=0)
        a.append((lo + hi) / 2)
        b.append((own_lo + own_hi) / 2)
        rows.append({"key": key, "source_name": mesh["name"],
                     "atlas_extent_cm": (hi - lo).tolist(),
                     "ecocorazon_extent_cm": (own_hi - own_lo).tolist(),
                     "atlas_vertices": accessor["count"], "ecocorazon_vertices": len(current[key])})
    a, b = np.asarray(a), np.asarray(b)
    x, y = a - a.mean(axis=0), b - b.mean(axis=0)
    u, singular, vt = np.linalg.svd(x.T @ y)
    sign = np.ones(3)
    sign[-1] = np.linalg.det(u @ vt)
    rotation = u @ np.diag(sign) @ vt
    scale = float(np.dot(singular, sign) / np.sum(x ** 2))
    translation = b.mean(axis=0) - scale * a.mean(axis=0) @ rotation
    predicted = scale * a @ rotation + translation
    residuals = np.linalg.norm(predicted - b, axis=1)
    for row, error in zip(rows, residuals):
        row["centre_residual_cm"] = float(error)
    transform = np.eye(4)
    transform[:3, :3] = scale * rotation.T
    transform[:3, 3] = translation
    assert np.linalg.det(transform[:3, :3]) > 0
    output = {"source": "https://purl.humanatlas.io/ref-organ/heart-male/v1.3",
              "doi": "10.48539/HBM564.WKNG.249", "license": "CC BY 4.0",
              "source_sha256": hashlib.sha256(blob).hexdigest(),
              "units": "cm", "mesh_count": len(gltf["meshes"]),
              "method": "Uniform similarity (nine matching bounding-box centres)",
              "rms_cm": float(np.sqrt(np.mean(residuals ** 2))),
              "scale": scale, "matrix": transform.tolist(), "comparisons": rows,
              "clinical_validation": False}
    (HERE / "registro-comparativo.json").write_text(json.dumps(output, indent=2), encoding="utf8")
    print(json.dumps({"mesh_count": output["mesh_count"], "rms_cm": output["rms_cm"], "scale": scale}, indent=2))


if __name__ == "__main__":
    main()
