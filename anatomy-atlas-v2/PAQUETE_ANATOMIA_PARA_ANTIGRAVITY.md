# PAQUETE_ANATOMIA_PARA_ANTIGRAVITY

**EcoCardio Studio · WebGL2 y ecografía 2D · 19 de diciembre de 2026**

Leer las cinco secciones como un solo contrato. Cruzar inventario, geometría y acústica por `id`. Las listas son exhaustivas para los 252 registros de Anatomy Atlas V2 ampliado. La carpeta local es `anatomy-atlas-v2`. La sección 5 identifica todos los archivos, las mallas binarias y las comprobaciones reproducibles.

## SECCIÓN 1 · Inventario completo por región y capa

Las 252 entradas incluyen 18 referencias a mallas cardíacas y 234 reconstrucciones. Varias describen la misma estructura con resoluciones diferentes. Las cuatro mallas torácicas externas se documentan aparte. Los nombres de columna conservan las claves JSON. Cada `shortLabel` es idéntico al campo `name` de su fila. El nombre de la región en el JSON coincide con el del archivo sin extensión. Las ramas terminales del plexo permanecen en su módulo cervical incluso cuando sus puntos pertenecen a `arm`.

| Zona de lectura | region | surface | structures | Total |
| --- | --- | --- | --- | --- |
| Brazo derecho, codo, antebrazo, muñeca y mano | `right-arm-shoulder` | 1 | 39 | 40 |
| Hombro, axila y cintura escapular | `right-arm-shoulder` | 0 | 14 | 14 |
| Cuello derecho, plexo y ramas terminales | `neck-brachial-plexus` | 0 | 43 | 43 |
| Corazón, grandes vasos, pericardio y diafragma | `heart-great-vessels-anchors` | 0 | 45 | 45 |
| Arterias generales | `systemic-arteries-veins` | 0 | 27 | 27 |
| Venas generales | `systemic-arteries-veins` | 0 | 15 | 15 |
| Hígado, drenaje, tríada, vesícula y región hepatorrenal | `liver-complete-vasculature` | 0 | 68 | 68 |

A identifica la geometría de un activo consultado. B identifica un perfil sintético, una propiedad asignada o una inferencia. En las entradas A, la geometría válida reside en el GLB. Sus dos puntos auxiliares y todos los perfiles ecográficos pertenecen a B.

| materialId | Asignación del contrato | Entradas |
| --- | --- | --- |
| 1 | Hueso | 11 |
| 2 | Cartílago | 4 |
| 3 | Músculo o miocardio | 53 |
| 4 | Vaso | 99 |
| 5 | Válvula o tendón | 11 |
| 6 | Piel, fascia o pericardio | 35 |
| 7 | Hígado | 13 |
| 8 | Pulmón o pleura | 1 |
| 9 | Diafragma | 1 |
| 10 | Nervio | 24 |

Los colores son tripletas RGB normalizadas. La opacidad es adimensional. `layer` distingue la superficie seleccionable de las estructuras internas. La columna de grupo conserva la clasificación del generador, incluida la etiqueta genérica `solid`.

### Brazo derecho, codo, antebrazo, muñeca y mano

Datos de `data/right-arm-shoulder.json` · 40 registros.

| id | name = shortLabel | layer | group | materialId | color3D | opacity3D | couinaudSegment | Origen |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `skin` | Piel | surface | skin | 6 | [0.82,0.63,0.51] | 0.35 | null | B |
| `subcutis` | Subcutáneo | structures | fascia | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `brachial_fascia` | Fascia braquial | structures | fascia | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `antebrachial_fascia` | Fascia antebraquial | structures | fascia | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `cephalic_sheath` | Fascia cefálica | structures | fascia | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `basilic_sheath` | Fascia basílica | structures | fascia | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `bicipital_aponeurosis` | Aponeurosis bicipital | structures | tendon | 5 | [0.83,0.79,0.65] | 1 | null | B |
| `cubital_tunnel` | Túnel cubital | structures | fascia | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `flexor_retinaculum` | Retináculo flexor | structures | tendon | 5 | [0.83,0.79,0.65] | 1 | null | B |
| `guyon` | Canal de Guyon | structures | fascia | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `humerus` | Húmero | structures | bone | 1 | [0.85,0.78,0.63] | 1 | null | B |
| `radius` | Radio | structures | bone | 1 | [0.85,0.78,0.63] | 1 | null | B |
| `ulna` | Cúbito | structures | bone | 1 | [0.85,0.78,0.63] | 1 | null | B |
| `carpus` | Carpo | structures | bone | 1 | [0.85,0.78,0.63] | 1 | null | B |
| `joint_cartilage` | Cartílago articular | structures | cartilage | 2 | [0.6,0.75,0.8] | 1 | null | B |
| `tfcc` | Fibrocartílago triangular | structures | cartilage | 2 | [0.6,0.75,0.8] | 1 | null | B |
| `interosseous` | Membrana interósea | structures | fascia | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `biceps_long` | Bíceps cabeza larga | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `biceps_short` | Bíceps cabeza corta | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `brachialis` | Braquial | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `triceps_long` | Tríceps cabeza larga | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `triceps_lateral` | Tríceps cabeza lateral | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `triceps_medial` | Tríceps cabeza medial | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `brachioradialis` | Braquiorradial | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `pronator_teres` | Pronador redondo | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `pronator_quadratus` | Pronador cuadrado | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `fds` | Flexor superficial dedos | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `fdp` | Flexor profundo dedos | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `fpl` | Flexor largo pulgar | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `fcr` | Flexor radial carpo | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `fcu` | Flexor cubital carpo | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `palmaris` | Palmar largo | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `edc` | Extensor común dedos | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `ecrl` | Extensor radial largo | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `ecrb` | Extensor radial corto | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `ecu` | Extensor cubital carpo | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `supinator` | Supinador | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `thenar` | Tenar | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `hypothenar` | Hipotenar | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `biceps_tendon` | Tendón distal bíceps | structures | tendon | 5 | [0.83,0.79,0.65] | 1 | null | B |

### Hombro, axila y cintura escapular

Datos de `data/right-arm-shoulder.json` · 14 registros.

| id | name = shortLabel | layer | group | materialId | color3D | opacity3D | couinaudSegment | Origen |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `clavipectoral` | Fascia clavipectoral | structures | fascia | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `clavicle` | Clavícula | structures | bone | 1 | [0.85,0.78,0.63] | 1 | null | B |
| `scapula` | Escápula | structures | bone | 1 | [0.85,0.78,0.63] | 1 | null | B |
| `labrum` | Labrum glenoideo | structures | cartilage | 2 | [0.6,0.75,0.8] | 1 | null | B |
| `deltoid` | Deltoides | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `pec_major` | Pectoral mayor | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `pec_minor` | Pectoral menor | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `subscapularis` | Subescapular | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `supraspinatus` | Supraespinoso | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `infraspinatus` | Infraespinoso | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `teres_minor` | Redondo menor | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `teres_major` | Redondo mayor | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `latissimus` | Dorsal ancho | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `coracobrachialis` | Coracobraquial | structures | muscle | 3 | [0.65,0.26,0.23] | 1 | null | B |

### Cuello derecho, plexo y ramas terminales

Datos de `data/neck-brachial-plexus.json` · 43 registros.

| id | name = shortLabel | layer | group | materialId | color3D | opacity3D | couinaudSegment | Origen |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `platysma` | Platisma | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `cervical_fascia` | Fascia cervical | structures | solid | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `carotid_sheath` | Vaina carotídea | structures | solid | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `scm_sternal` | ECM esternal | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `scm_clavicular` | ECM clavicular | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `scalene_ant` | Escaleno anterior | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `scalene_mid` | Escaleno medio | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `scalene_post` | Escaleno posterior | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `omohyoid` | Omohioideo | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `infrahyoid` | Infrahioideos | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `thyroid` | Tiroides derecha | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `trachea` | Tráquea | structures | air | 2 | [0.6,0.75,0.8] | 1 | null | B |
| `esophagus` | Esófago | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `pleural_dome` | Cúpula pleural derecha | structures | solid | 8 | [0.72,0.48,0.48] | 1 | null | B |
| `vagus` | Vago | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `phrenic` | Frénico | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `c4` | Vértebra C4 | structures | solid | 1 | [0.85,0.78,0.63] | 1 | null | B |
| `c5` | Vértebra C5 | structures | solid | 1 | [0.85,0.78,0.63] | 1 | null | B |
| `c6` | Vértebra C6 | structures | solid | 1 | [0.85,0.78,0.63] | 1 | null | B |
| `c7` | Vértebra C7 | structures | solid | 1 | [0.85,0.78,0.63] | 1 | null | B |
| `first_rib` | Primera costilla derecha | structures | solid | 1 | [0.85,0.78,0.63] | 1 | null | B |
| `root_C5` | C5 | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `root_C6` | C6 | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `root_C7` | C7 | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `root_C8` | C8 | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `root_T1` | T1 | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `upper` | Tronco superior | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `middle` | Tronco medio | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `lower` | Tronco inferior | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `upper_ant` | upper división ant | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `upper_post` | upper división post | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `middle_ant` | middle división ant | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `middle_post` | middle división post | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `lower_ant` | lower división ant | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `lower_post` | lower división post | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `lat_cord` | Fascículo lateral | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `med_cord` | Fascículo medial | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `post_cord` | Fascículo posterior | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `median` | Mediano | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `ulnar` | Cubital | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `radial` | Radial | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `axillary_n` | Axilar | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |
| `musculocut` | Musculocutáneo | structures | solid | 10 | [0.92,0.74,0.22] | 1 | null | B |

### Corazón, grandes vasos, pericardio y diafragma

Datos de `data/heart-great-vessels-anchors.json` · 45 registros.

| id | name = shortLabel | layer | group | materialId | color3D | opacity3D | couinaudSegment | Origen |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hra_desc_aorta` | desc_aorta | structures | asset | 4 | [0.72,0.12,0.15] | 1 | null | A |
| `hra_la` | la | structures | asset | 3 | [0.65,0.26,0.23] | 1 | null | A |
| `hra_ra` | ra | structures | asset | 3 | [0.65,0.26,0.23] | 1 | null | A |
| `hra_pulmonary_veins` | pulmonary_veins | structures | asset | 4 | [0.72,0.12,0.15] | 1 | null | A |
| `hra_svc` | svc | structures | asset | 4 | [0.72,0.12,0.15] | 1 | null | A |
| `hra_ivc` | ivc | structures | asset | 4 | [0.72,0.12,0.15] | 1 | null | A |
| `hra_pulmonary` | pulmonary | structures | asset | 4 | [0.72,0.12,0.15] | 1 | null | A |
| `hra_aorta` | aorta | structures | asset | 4 | [0.72,0.12,0.15] | 1 | null | A |
| `hra_lv` | lv | structures | asset | 3 | [0.65,0.26,0.23] | 1 | null | A |
| `hra_rv` | rv | structures | asset | 3 | [0.65,0.26,0.23] | 1 | null | A |
| `hra_septum` | septum | structures | asset | 3 | [0.65,0.26,0.23] | 1 | null | A |
| `hra_papillary` | papillary | structures | asset | 3 | [0.65,0.26,0.23] | 1 | null | A |
| `hra_coronaries` | coronaries | structures | asset | 4 | [0.72,0.12,0.15] | 1 | null | A |
| `hra_cardiac_veins` | cardiac_veins | structures | asset | 4 | [0.72,0.12,0.15] | 1 | null | A |
| `hra_tricuspid` | tricuspid | structures | asset | 5 | [0.83,0.79,0.65] | 1 | null | A |
| `hra_pulmonary_valve` | pulmonary_valve | structures | asset | 5 | [0.83,0.79,0.65] | 1 | null | A |
| `hra_mitral` | mitral | structures | asset | 5 | [0.83,0.79,0.65] | 1 | null | A |
| `hra_aortic_valve` | aortic_valve | structures | asset | 5 | [0.83,0.79,0.65] | 1 | null | A |
| `pericardium` | Pericardio | structures | solid | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `diaphragm` | Diafragma | structures | solid | 9 | [0.58,0.34,0.3] | 1 | null | B |
| `central_tendon` | Centro tendinoso | structures | solid | 5 | [0.83,0.79,0.65] | 1 | null | B |
| `ascending_aorta` | Aorta ascendente | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `aortic_arch` | Arco aórtico | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `pulmonary_trunk` | Tronco pulmonar | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `rpa` | Pulmonar derecha | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `lpa` | Pulmonar izquierda | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `right_sup_pv` | Pulmonar superior derecha | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `right_inf_pv` | Pulmonar inferior derecha | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `left_sup_pv` | Pulmonar superior izquierda | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `left_inf_pv` | Pulmonar inferior izquierda | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `coronary_sinus` | Seno coronario | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `left_main` | Tronco coronario izquierdo | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `lad` | Descendente anterior | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `circumflex` | Circunfleja | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `rca` | Coronaria derecha | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `ivc_intrathoracic` | VCI intratorácica | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `svc_intrathoracic` | VCS intratorácica | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `rv_inf` | Infundíbulo VD | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `moderator` | Banda moderadora | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `papillary_al` | Papilar anterolateral VI | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `papillary_pm` | Papilar posteromedial VI | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `chordae_mitral_a` | Cuerdas mitrales anteriores | structures | solid | 5 | [0.83,0.79,0.65] | 1 | null | B |
| `chordae_mitral_p` | Cuerdas mitrales posteriores | structures | solid | 5 | [0.83,0.79,0.65] | 1 | null | B |
| `chordae_tricuspid` | Cuerdas tricuspídeas | structures | solid | 5 | [0.83,0.79,0.65] | 1 | null | B |
| `serous_pericardium` | Pericardio seroso | structures | solid | 6 | [0.82,0.63,0.51] | 1 | null | B |

### Arterias generales

Datos de `data/systemic-arteries-veins.json` · 27 registros.

| id | name = shortLabel | layer | group | materialId | color3D | opacity3D | couinaudSegment | Origen |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `arch_out` | Salida arco | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `bct` | Tronco braquiocefálico | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `cca` | Carótida común derecha | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `ica` | Carótida interna | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `eca` | Carótida externa | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `subclavian_a` | Subclavia derecha | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `vertebral` | Vertebral | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `thyrocervical` | Tirocervical | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `axillary_a` | Axilar | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `brachial` | Braquial | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `profunda` | Braquial profunda | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `radial_a` | Radial | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `ulnar_a` | Cubital | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `palmar_superficial` | Arco palmar superficial | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `palmar_deep` | Arco palmar profundo | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `descending` | Aorta abdominal proximal | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `celiac` | Tronco celíaco | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `hepatic_common` | Hepática común | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `hepatic_proper` | Hepática propia | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `sma` | Mesentérica superior | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `lcca` | Carótida común izquierda | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `lsubclavian` | Subclavia izquierda | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `splenic_a` | Esplénica arterial | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `left_gastric` | Gástrica izquierda | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `gastroduodenal` | Gastroduodenal | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `renal_right_a` | Renal derecha | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `renal_left_a` | Renal izquierda | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |

### Venas generales

Datos de `data/systemic-arteries-veins.json` · 15 registros.

| id | name = shortLabel | layer | group | materialId | color3D | opacity3D | couinaudSegment | Origen |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `svc_out` | VCS proximal | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `bcv` | Braquiocefálica derecha | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `ijv` | Yugular interna | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `subclavian_v` | Subclavia | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `ejv` | Yugular externa | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `axillary_v` | Axilar venosa | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `brachial_v_a` | Vena braquial a | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `radial_v_a` | Vena radial a | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `ulnar_v_a` | Vena ulnar a | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `brachial_v_b` | Vena braquial b | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `radial_v_b` | Vena radial b | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `ulnar_v_b` | Vena ulnar b | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `basilic` | Basílica | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `cephalic` | Cefálica | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `median_cubital` | Mediana cubital | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |

### Hígado, drenaje, tríada, vesícula y región hepatorrenal

Datos de `data/liver-complete-vasculature.json` · 68 registros.

| id | name = shortLabel | layer | group | materialId | color3D | opacity3D | couinaudSegment | Origen |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `right_lobe` | Lóbulo derecho | structures | parenchyma | 7 | [0.48,0.22,0.17] | 1 | null | B |
| `left_lobe` | Lóbulo izquierdo | structures | parenchyma | 7 | [0.48,0.22,0.17] | 1 | null | B |
| `caudate` | Lóbulo caudado | structures | parenchyma | 7 | [0.48,0.22,0.17] | 1 | null | B |
| `quadrate` | Lóbulo cuadrado | structures | parenchyma | 7 | [0.48,0.22,0.17] | 1 | null | B |
| `seg_I` | Couinaud I | structures | segment | 7 | [0.48,0.22,0.17] | 1 | I | B |
| `seg_II` | Couinaud II | structures | segment | 7 | [0.48,0.22,0.17] | 1 | II | B |
| `seg_III` | Couinaud III | structures | segment | 7 | [0.48,0.22,0.17] | 1 | III | B |
| `seg_IVa` | Couinaud IVa | structures | segment | 7 | [0.48,0.22,0.17] | 1 | IVa | B |
| `seg_IVb` | Couinaud IVb | structures | segment | 7 | [0.48,0.22,0.17] | 1 | IVb | B |
| `seg_V` | Couinaud V | structures | segment | 7 | [0.48,0.22,0.17] | 1 | V | B |
| `seg_VI` | Couinaud VI | structures | segment | 7 | [0.48,0.22,0.17] | 1 | VI | B |
| `seg_VII` | Couinaud VII | structures | segment | 7 | [0.48,0.22,0.17] | 1 | VII | B |
| `seg_VIII` | Couinaud VIII | structures | segment | 7 | [0.48,0.22,0.17] | 1 | VIII | B |
| `retro_ivc` | VCI retrohepática | structures | hepatic | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `rhv` | Hepática derecha | structures | hepatic | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `mhv` | Hepática media | structures | hepatic | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `lhv` | Hepática izquierda | structures | hepatic | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `accessory_hv` | Hepática accesoria | structures | hepatic | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `caudate_hv` | Caudada | structures | hepatic | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `portal` | Porta principal | structures | portal | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `splenic` | Esplénica | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `smv` | Mesentérica superior venosa | structures | vein | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `rpv` | Porta derecha | structures | portal | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `lpv` | Porta izquierda | structures | portal | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `rpv_ant` | Portal anterior | structures | portal | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `rpv_post` | Portal posterior | structures | portal | 4 | [0.12,0.35,0.7] | 1 | null | B |
| `pv_I` | Portal I | structures | portal | 4 | [0.12,0.35,0.7] | 1 | I | B |
| `pv_II` | Portal II | structures | portal | 4 | [0.12,0.35,0.7] | 1 | II | B |
| `pv_III` | Portal III | structures | portal | 4 | [0.12,0.35,0.7] | 1 | III | B |
| `pv_IVa` | Portal IVa | structures | portal | 4 | [0.12,0.35,0.7] | 1 | IVa | B |
| `pv_IVb` | Portal IVb | structures | portal | 4 | [0.12,0.35,0.7] | 1 | IVb | B |
| `pv_V` | Portal V | structures | portal | 4 | [0.12,0.35,0.7] | 1 | V | B |
| `pv_VI` | Portal VI | structures | portal | 4 | [0.12,0.35,0.7] | 1 | VI | B |
| `pv_VII` | Portal VII | structures | portal | 4 | [0.12,0.35,0.7] | 1 | VII | B |
| `pv_VIII` | Portal VIII | structures | portal | 4 | [0.12,0.35,0.7] | 1 | VIII | B |
| `ha_r` | Hepática derecha | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `ha_l` | Hepática izquierda | structures | artery | 4 | [0.72,0.12,0.15] | 1 | null | B |
| `common_hepatic_duct` | Hepático común | structures | duct | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `cbd` | Colédoco | structures | duct | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `gallbladder` | Vesícula biliar | structures | duct | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `cystic` | Conducto cístico | structures | duct | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `falciform` | Ligamento falciforme | structures | solid | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `teres` | Ligamento redondo | structures | solid | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `venosum` | Ligamento venoso | structures | solid | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `right_kidney` | Riñón derecho | structures | solid | 3 | [0.65,0.26,0.23] | 1 | null | B |
| `morison` | Espacio de Morison | structures | solid | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `ha_I` | Arteria segmentaria I | structures | artery | 4 | [0.72,0.12,0.15] | 1 | I | B |
| `bd_I` | Conducto biliar I | structures | duct | 6 | [0.82,0.63,0.51] | 1 | I | B |
| `ha_II` | Arteria segmentaria II | structures | artery | 4 | [0.72,0.12,0.15] | 1 | II | B |
| `bd_II` | Conducto biliar II | structures | duct | 6 | [0.82,0.63,0.51] | 1 | II | B |
| `ha_III` | Arteria segmentaria III | structures | artery | 4 | [0.72,0.12,0.15] | 1 | III | B |
| `bd_III` | Conducto biliar III | structures | duct | 6 | [0.82,0.63,0.51] | 1 | III | B |
| `ha_IVa` | Arteria segmentaria IVa | structures | artery | 4 | [0.72,0.12,0.15] | 1 | IVa | B |
| `bd_IVa` | Conducto biliar IVa | structures | duct | 6 | [0.82,0.63,0.51] | 1 | IVa | B |
| `ha_IVb` | Arteria segmentaria IVb | structures | artery | 4 | [0.72,0.12,0.15] | 1 | IVb | B |
| `bd_IVb` | Conducto biliar IVb | structures | duct | 6 | [0.82,0.63,0.51] | 1 | IVb | B |
| `ha_V` | Arteria segmentaria V | structures | artery | 4 | [0.72,0.12,0.15] | 1 | V | B |
| `bd_V` | Conducto biliar V | structures | duct | 6 | [0.82,0.63,0.51] | 1 | V | B |
| `ha_VI` | Arteria segmentaria VI | structures | artery | 4 | [0.72,0.12,0.15] | 1 | VI | B |
| `bd_VI` | Conducto biliar VI | structures | duct | 6 | [0.82,0.63,0.51] | 1 | VI | B |
| `ha_VII` | Arteria segmentaria VII | structures | artery | 4 | [0.72,0.12,0.15] | 1 | VII | B |
| `bd_VII` | Conducto biliar VII | structures | duct | 6 | [0.82,0.63,0.51] | 1 | VII | B |
| `ha_VIII` | Arteria segmentaria VIII | structures | artery | 4 | [0.72,0.12,0.15] | 1 | VIII | B |
| `bd_VIII` | Conducto biliar VIII | structures | duct | 6 | [0.82,0.63,0.51] | 1 | VIII | B |
| `right_hepatic_duct` | Conducto hepático derecho | structures | duct | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `left_hepatic_duct` | Conducto hepático izquierdo | structures | duct | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `gallbladder_fundus` | Fondo vesicular | structures | duct | 6 | [0.82,0.63,0.51] | 1 | null | B |
| `gallbladder_neck` | Cuello vesicular | structures | duct | 6 | [0.82,0.63,0.51] | 1 | null | B |

### Mapa de Couinaud y ramas de la tríada

Ocho segmentos anatómicos se expresan mediante nueve volúmenes porque IV se divide en IVa y IVb. Cada punto es el centro geométrico interpolado entre los extremos del perfil del segmento. Los volúmenes pueden solaparse. El parénquima de referencia y los territorios paramétricos tienen límites distintos.

| Segmento | Territorio | Volumen | Centro cm | Centro mm | Portal y origen | Arteria y origen | Biliar |
| --- | --- | --- | --- | --- | --- | --- | --- |
| I | Caudado | `seg_I` | [-3,-7,-2] | [-30,-70,-20] | `pv_I` ← `portal` | `ha_I` ← `ha_l` | `bd_I` |
| II | Izquierdo lateral superior | `seg_II` | [0.1,-6.7,1] | [1,-67,10] | `pv_II` ← `lpv` | `ha_II` ← `ha_l` | `bd_II` |
| III | Izquierdo lateral inferior | `seg_III` | [0.1,-9,1] | [1,-90,10] | `pv_III` ← `lpv` | `ha_III` ← `ha_l` | `bd_III` |
| IVa | Izquierdo medial superior | `seg_IVa` | [-2,-6.8,1.5] | [-20,-68,15] | `pv_IVa` ← `lpv` | `ha_IVa` ← `ha_l` | `bd_IVa` |
| IVb | Izquierdo medial inferior, cuadrado | `seg_IVb` | [-2,-9,1.5] | [-20,-90,15] | `pv_IVb` ← `lpv` | `ha_IVb` ← `ha_l` | `bd_IVb` |
| V | Derecho anterior inferior | `seg_V` | [-6,-9,2] | [-60,-90,20] | `pv_V` ← `rpv_ant` | `ha_V` ← `ha_r` | `bd_V` |
| VI | Derecho posterior inferior | `seg_VI` | [-7,-9,-2] | [-70,-90,-20] | `pv_VI` ← `rpv_post` | `ha_VI` ← `ha_r` | `bd_VI` |
| VII | Derecho posterior superior | `seg_VII` | [-7,-6.7,-2] | [-70,-67,-20] | `pv_VII` ← `rpv_post` | `ha_VII` ← `ha_r` | `bd_VII` |
| VIII | Derecho anterior superior | `seg_VIII` | [-6,-6.7,2] | [-60,-67,20] | `pv_VIII` ← `rpv_ant` | `ha_VIII` ← `ha_r` | `bd_VIII` |

El trayecto derecho de la porta continúa por `rpv_ant` hacia V y VIII y por `rpv_post` hacia VI y VII. El izquierdo se curva en [-2,-8,1] cm y termina en [-1,-8,1.5] cm. El receso de Rex carece de un ID propio. El segmento I recibe una rama directa de `portal` en esta reconstrucción. Los nueve conductos segmentarios llegan al mismo punto [-4,-9,0.8] cm que los conductos derecho e izquierdo. Esta simplificación pierde las confluencias biliares intermedias. El perfil `gallbladder` representa también el cuerpo de la vesícula.

## SECCIÓN 2 · Coordenadas, trayectos y nodos de anclaje

**Unidades.** 1 cm = 10 mm. Una fila de `centerlineCm` contiene [x,y,z,radioX,radioZ] en cm. Los dos últimos valores son semiejes exteriores en el plano perpendicular a la tangente. El generador transporta la base local al avanzar. Los diámetros en mm se obtienen multiplicando cada radio en cm por 20. El orden de los puntos define el recorrido de construcción. El sentido Doppler figura en la sección 3.

| Marco | −X | +X | −Y | +Y | −Z | +Z |
| --- | --- | --- | --- | --- | --- | --- |
| trunk | Derecha del paciente | Izquierda del paciente | Caudal | Cefálico | Posterior | Anterior |
| arm | Lateral, radial, pulgar | Medial, cubital, meñique | Distal | Proximal | Dorsal | Volar |

En el brazo derecho en supinación, el sentido radial corresponde a la izquierda de la pantalla en los 5 cortes locales. Los hitos del encargo son mano −24.5 a −13 cm (−245 a −130 mm), muñeca −11.4 cm (−114 mm), antebrazo medio −2 cm (−20 mm), codo +7 cm (+70 mm), brazo medio +18.5 cm (+185 mm), axila y hombro +28 a +35 cm (+280 a +350 mm), cuello +36 a +46 cm (+360 a +460 mm). La piel anterior solicitada situaba Z entre 5.05 y 5.70 cm (50.5 a 57 mm). El cilindro entregado tiene radio constante de 5.6 cm (56 mm) y abarca Y de −24 a +32 cm. La muñeca y la axila de los cortes originales usan Y = −11 y +27 cm.

**Registro B.** `shoulderToTrunkTransform` en orden de columnas WebGL, con vectores columna y w = 1 para los puntos, w = 0 para las direcciones. `[1,0,0,0,0,1,0,0,0,0,1,0,-13,-21,0,1]`. Aplicar una sola vez a los registros `frame=arm`. Obtener el punto en tronco con [x−13,y−21,z] cm, equivalente a restar [130,210,0] mm. Para invertir, sumar [13,21,0] cm. El bloque lineal es identidad. Este registro hace coincidir los nodos definidos en V2. Su exactitud respecto a `src/right-arm-anatomy.js` queda sin determinar.

**Mallas B.** El constructor usa tramos rectos y anillos de 24 lados por defecto, con un mínimo de 8. Para `hollowLumen=true` usa una superficie interna de radio 0.78 veces el exterior y una pared de espesor radial 0.22 veces el radio. Cierra los extremos de pared mediante coronas y los sólidos mediante tapas. Genera `Float32Array` para posiciones y normales y `Uint32Array` para índices. Los perfiles A con `geometryMode=asset-reference` requieren buscar `assetMeshId` en el GLB.

Cada tabla conserva los números de los JSON, sin redondear los puntos originales. La columna de radios está en mm y respeta la secuencia de puntos. `null` significa que el archivo no declara un padre. Los 18 perfiles A son marcadores de 0.01 cm (0.1 mm) de longitud centrados en la caja del activo con un extremo en su centro. Excluirlos de la generación de tubos, de la estimación de diámetros y de los cortes.

### Brazo derecho, codo, antebrazo, muñeca y mano

| id | frame | parentAnchorId | centerlineCm · [x,y,z,rx,rz] | [rx,rz] mm por punto |
| --- | --- | --- | --- | --- |
| `skin` | arm | `null` | `[[0,-24,0,5.6,5.6],[0,4,0,5.6,5.6],[0,32,0,5.6,5.6]]` | `[[56,56],[56,56],[56,56]]` |
| `subcutis` | arm | `null` | `[[0,-13,0,4.8,4.8],[0,9.5,0,4.8,4.8],[0,32,0,4.8,4.8]]` | `[[48,48],[48,48],[48,48]]` |
| `brachial_fascia` | arm | `null` | `[[0,7,0,4.4,4.4],[0,17.5,0,4.4,4.4],[0,28,0,4.4,4.4]]` | `[[44,44],[44,44],[44,44]]` |
| `antebrachial_fascia` | arm | `null` | `[[0,-11,0,3.8,3.8],[0,-2,0,3.8,3.8],[0,7,0,3.8,3.8]]` | `[[38,38],[38,38],[38,38]]` |
| `cephalic_sheath` | arm | `null` | `[[-3,-10,3,0.45,0.45],[-3,8.5,3,0.45,0.45],[-3,27,3,0.45,0.45]]` | `[[4.5,4.5],[4.5,4.5],[4.5,4.5]]` |
| `basilic_sheath` | arm | `null` | `[[3,-10,3,0.45,0.45],[3,4,3,0.45,0.45],[3,18,3,0.45,0.45]]` | `[[4.5,4.5],[4.5,4.5],[4.5,4.5]]` |
| `bicipital_aponeurosis` | arm | `null` | `[[1,5,2,0.4,0.4],[1,6.5,2,0.4,0.4],[1,8,2,0.4,0.4]]` | `[[4,4],[4,4],[4,4]]` |
| `cubital_tunnel` | arm | `null` | `[[3,5,-0.5,0.4,0.4],[3,7,-0.5,0.4,0.4],[3,9,-0.5,0.4,0.4]]` | `[[4,4],[4,4],[4,4]]` |
| `flexor_retinaculum` | arm | `null` | `[[0,-13,2,0.7,0.7],[0,-12,2,0.7,0.7],[0,-11,2,0.7,0.7]]` | `[[7,7],[7,7],[7,7]]` |
| `guyon` | arm | `null` | `[[2,-14,2,0.5,0.5],[2,-12.5,2,0.5,0.5],[2,-11,2,0.5,0.5]]` | `[[5,5],[5,5],[5,5]]` |
| `humerus` | arm | `null` | `[[0,7,-1,1.25,1.25],[0,19,-1,1.25,1.25],[0,31,-1,1.25,1.25]]` | `[[12.5,12.5],[12.5,12.5],[12.5,12.5]]` |
| `radius` | arm | `null` | `[[-1.6,-12,-1,0.65,0.65],[-1.6,-3,-1,0.65,0.65],[-1.6,6,-1,0.65,0.65]]` | `[[6.5,6.5],[6.5,6.5],[6.5,6.5]]` |
| `ulna` | arm | `null` | `[[1.6,-12,-1,0.65,0.65],[1.6,-2.5,-1,0.65,0.65],[1.6,7,-1,0.65,0.65]]` | `[[6.5,6.5],[6.5,6.5],[6.5,6.5]]` |
| `carpus` | arm | `null` | `[[0,-14,-1,1.3,1.3],[0,-13,-1,1.3,1.3],[0,-12,-1,1.3,1.3]]` | `[[13,13],[13,13],[13,13]]` |
| `joint_cartilage` | arm | `null` | `[[0,6,-1,0.4,0.4],[0,6.5,-1,0.4,0.4],[0,7,-1,0.4,0.4]]` | `[[4,4],[4,4],[4,4]]` |
| `tfcc` | arm | `null` | `[[1.5,-13,-1,0.35,0.35],[1.5,-12.5,-1,0.35,0.35],[1.5,-12,-1,0.35,0.35]]` | `[[3.5,3.5],[3.5,3.5],[3.5,3.5]]` |
| `interosseous` | arm | `null` | `[[0,-11,-1,0.25,0.25],[0,-3,-1,0.25,0.25],[0,5,-1,0.25,0.25]]` | `[[2.5,2.5],[2.5,2.5],[2.5,2.5]]` |
| `biceps_long` | arm | `null` | `[[-1,8,1.7,1,1],[-1,19,1.7,1,1],[-1,30,1.7,1,1]]` | `[[10,10],[10,10],[10,10]]` |
| `biceps_short` | arm | `null` | `[[1,8,1.7,1,1],[1,18.5,1.7,1,1],[1,29,1.7,1,1]]` | `[[10,10],[10,10],[10,10]]` |
| `brachialis` | arm | `null` | `[[0,7,0.3,0.9,0.9],[0,14.5,0.3,0.9,0.9],[0,22,0.3,0.9,0.9]]` | `[[9,9],[9,9],[9,9]]` |
| `triceps_long` | arm | `null` | `[[1,8,-2.5,1,1],[1,18.5,-2.5,1,1],[1,29,-2.5,1,1]]` | `[[10,10],[10,10],[10,10]]` |
| `triceps_lateral` | arm | `null` | `[[-1.4,8,-2.5,1,1],[-1.4,17.5,-2.5,1,1],[-1.4,27,-2.5,1,1]]` | `[[10,10],[10,10],[10,10]]` |
| `triceps_medial` | arm | `null` | `[[0,7,-2.1,0.8,0.8],[0,13.5,-2.1,0.8,0.8],[0,20,-2.1,0.8,0.8]]` | `[[8,8],[8,8],[8,8]]` |
| `brachioradialis` | arm | `null` | `[[-2.6,-9,0,0.7,0.7],[-2.6,1,0,0.7,0.7],[-2.6,11,0,0.7,0.7]]` | `[[7,7],[7,7],[7,7]]` |
| `pronator_teres` | arm | `null` | `[[1,-1,1.8,0.7,0.7],[1,3,1.8,0.7,0.7],[1,7,1.8,0.7,0.7]]` | `[[7,7],[7,7],[7,7]]` |
| `pronator_quadratus` | arm | `null` | `[[0,-11,0.6,0.6,0.6],[0,-9.5,0.6,0.6,0.6],[0,-8,0.6,0.6,0.6]]` | `[[6,6],[6,6],[6,6]]` |
| `fds` | arm | `null` | `[[0.8,-10,2,0.85,0.85],[0.8,-2,2,0.85,0.85],[0.8,6,2,0.85,0.85]]` | `[[8.5,8.5],[8.5,8.5],[8.5,8.5]]` |
| `fdp` | arm | `null` | `[[0.8,-11,0.8,0.7,0.7],[0.8,-3,0.8,0.7,0.7],[0.8,5,0.8,0.7,0.7]]` | `[[7,7],[7,7],[7,7]]` |
| `fpl` | arm | `null` | `[[-1.3,-11,0.9,0.5,0.5],[-1.3,-3.5,0.9,0.5,0.5],[-1.3,4,0.9,0.5,0.5]]` | `[[5,5],[5,5],[5,5]]` |
| `fcr` | arm | `null` | `[[-1.5,-11,2,0.5,0.5],[-1.5,-3,2,0.5,0.5],[-1.5,5,2,0.5,0.5]]` | `[[5,5],[5,5],[5,5]]` |
| `fcu` | arm | `null` | `[[2.4,-11,1,0.6,0.6],[2.4,-3,1,0.6,0.6],[2.4,5,1,0.6,0.6]]` | `[[6,6],[6,6],[6,6]]` |
| `palmaris` | arm | `null` | `[[0,-11,2.7,0.35,0.35],[0,-3,2.7,0.35,0.35],[0,5,2.7,0.35,0.35]]` | `[[3.5,3.5],[3.5,3.5],[3.5,3.5]]` |
| `edc` | arm | `null` | `[[0,-11,-2.6,0.7,0.7],[0,-2.5,-2.6,0.7,0.7],[0,6,-2.6,0.7,0.7]]` | `[[7,7],[7,7],[7,7]]` |
| `ecrl` | arm | `null` | `[[-2,-11,-2,0.5,0.5],[-2,-2,-2,0.5,0.5],[-2,7,-2,0.5,0.5]]` | `[[5,5],[5,5],[5,5]]` |
| `ecrb` | arm | `null` | `[[-1.6,-11,-2.2,0.45,0.45],[-1.6,-3,-2.2,0.45,0.45],[-1.6,5,-2.2,0.45,0.45]]` | `[[4.5,4.5],[4.5,4.5],[4.5,4.5]]` |
| `ecu` | arm | `null` | `[[2,-11,-2,0.5,0.5],[2,-2.5,-2,0.5,0.5],[2,6,-2,0.5,0.5]]` | `[[5,5],[5,5],[5,5]]` |
| `supinator` | arm | `null` | `[[-1.5,0,-0.4,0.85,0.85],[-1.5,3,-0.4,0.85,0.85],[-1.5,6,-0.4,0.85,0.85]]` | `[[8.5,8.5],[8.5,8.5],[8.5,8.5]]` |
| `thenar` | arm | `null` | `[[-1.8,-21,1,0.8,0.8],[-1.8,-17.5,1,0.8,0.8],[-1.8,-14,1,0.8,0.8]]` | `[[8,8],[8,8],[8,8]]` |
| `hypothenar` | arm | `null` | `[[1.8,-21,1,0.8,0.8],[1.8,-17.5,1,0.8,0.8],[1.8,-14,1,0.8,0.8]]` | `[[8,8],[8,8],[8,8]]` |
| `biceps_tendon` | arm | `null` | `[[0,5,2,0.25,0.25],[0,7,2,0.25,0.25],[0,9,2,0.25,0.25]]` | `[[2.5,2.5],[2.5,2.5],[2.5,2.5]]` |

### Hombro, axila y cintura escapular

| id | frame | parentAnchorId | centerlineCm · [x,y,z,rx,rz] | [rx,rz] mm por punto |
| --- | --- | --- | --- | --- |
| `clavipectoral` | arm | `null` | `[[1,27,3,1,1],[1,29.5,3,1,1],[1,32,3,1,1]]` | `[[10,10],[10,10],[10,10]]` |
| `clavicle` | arm | `null` | `[[1,31,2.5,0.6,0.6],[1,33,2.5,0.6,0.6],[1,35,2.5,0.6,0.6]]` | `[[6,6],[6,6],[6,6]]` |
| `scapula` | arm | `null` | `[[1,23,-3,1.2,1.2],[1,27.5,-3,1.2,1.2],[1,32,-3,1.2,1.2]]` | `[[12,12],[12,12],[12,12]]` |
| `labrum` | arm | `null` | `[[0,30,-1,0.4,0.4],[0,31,-1,0.4,0.4],[0,32,-1,0.4,0.4]]` | `[[4,4],[4,4],[4,4]]` |
| `deltoid` | arm | `null` | `[[-2.5,23,0,1.5,1.5],[-2.5,27.5,0,1.5,1.5],[-2.5,32,0,1.5,1.5]]` | `[[15,15],[15,15],[15,15]]` |
| `pec_major` | arm | `null` | `[[2,25,3,1.3,1.3],[2,29.5,3,1.3,1.3],[2,34,3,1.3,1.3]]` | `[[13,13],[13,13],[13,13]]` |
| `pec_minor` | arm | `null` | `[[2,27,1.6,0.7,0.7],[2,30,1.6,0.7,0.7],[2,33,1.6,0.7,0.7]]` | `[[7,7],[7,7],[7,7]]` |
| `subscapularis` | arm | `null` | `[[2,24,-2,0.9,0.9],[2,28,-2,0.9,0.9],[2,32,-2,0.9,0.9]]` | `[[9,9],[9,9],[9,9]]` |
| `supraspinatus` | arm | `null` | `[[0,29,-2,0.8,0.8],[0,31,-2,0.8,0.8],[0,33,-2,0.8,0.8]]` | `[[8,8],[8,8],[8,8]]` |
| `infraspinatus` | arm | `null` | `[[0,24,-3,0.8,0.8],[0,27,-3,0.8,0.8],[0,30,-3,0.8,0.8]]` | `[[8,8],[8,8],[8,8]]` |
| `teres_minor` | arm | `null` | `[[-1,23,-3,0.6,0.6],[-1,26,-3,0.6,0.6],[-1,29,-3,0.6,0.6]]` | `[[6,6],[6,6],[6,6]]` |
| `teres_major` | arm | `null` | `[[1,22,-3,0.8,0.8],[1,25,-3,0.8,0.8],[1,28,-3,0.8,0.8]]` | `[[8,8],[8,8],[8,8]]` |
| `latissimus` | arm | `null` | `[[2,20,-3,1,1],[2,24.5,-3,1,1],[2,29,-3,1,1]]` | `[[10,10],[10,10],[10,10]]` |
| `coracobrachialis` | arm | `null` | `[[2,16,1,0.65,0.65],[2,22.5,1,0.65,0.65],[2,29,1,0.65,0.65]]` | `[[6.5,6.5],[6.5,6.5],[6.5,6.5]]` |

### Cuello derecho, plexo y ramas terminales

| id | frame | parentAnchorId | centerlineCm · [x,y,z,rx,rz] | [rx,rz] mm por punto |
| --- | --- | --- | --- | --- |
| `platysma` | trunk | `null` | `[[-4,12,3,0.6,0.6],[-4,24,3,0.6,0.6]]` | `[[6,6],[6,6]]` |
| `cervical_fascia` | trunk | `null` | `[[-3,12,1,3,3],[-3,24,1,3,3]]` | `[[30,30],[30,30]]` |
| `carotid_sheath` | trunk | `null` | `[[-4.4,14,-0.1,1,1],[-4.4,22,-0.1,1,1]]` | `[[10,10],[10,10]]` |
| `scm_sternal` | trunk | `null` | `[[-3,12,2.4,0.85,0.85],[-3,24,2.4,0.85,0.85]]` | `[[8.5,8.5],[8.5,8.5]]` |
| `scm_clavicular` | trunk | `null` | `[[-5,12,2.6,0.9,0.9],[-5,24,2.6,0.9,0.9]]` | `[[9,9],[9,9]]` |
| `scalene_ant` | trunk | `null` | `[[-5.8,12,-0.4,0.55,0.55],[-5.8,22,-0.4,0.55,0.55]]` | `[[5.5,5.5],[5.5,5.5]]` |
| `scalene_mid` | trunk | `null` | `[[-7,12,-1.5,0.6,0.6],[-7,22,-1.5,0.6,0.6]]` | `[[6,6],[6,6]]` |
| `scalene_post` | trunk | `null` | `[[-7.6,12,-2.6,0.45,0.45],[-7.6,22,-2.6,0.45,0.45]]` | `[[4.5,4.5],[4.5,4.5]]` |
| `omohyoid` | trunk | `null` | `[[-5,12,2,0.25,0.25],[-5,18,2,0.25,0.25]]` | `[[2.5,2.5],[2.5,2.5]]` |
| `infrahyoid` | trunk | `null` | `[[-1.7,13,2,0.55,0.55],[-1.7,22,2,0.55,0.55]]` | `[[5.5,5.5],[5.5,5.5]]` |
| `thyroid` | trunk | `null` | `[[-2,16,1,0.95,0.95],[-2,20,1,0.95,0.95]]` | `[[9.5,9.5],[9.5,9.5]]` |
| `trachea` | trunk | `null` | `[[0,10,0,1,1],[0,24,0,1,1]]` | `[[10,10],[10,10]]` |
| `esophagus` | trunk | `null` | `[[0,10,-2,0.6,0.6],[0,24,-2,0.6,0.6]]` | `[[6,6],[6,6]]` |
| `pleural_dome` | trunk | `null` | `[[-7,9,-2,1.2,1.2],[-7,12,-2,1.2,1.2]]` | `[[12,12],[12,12]]` |
| `vagus` | trunk | `null` | `[[-4.4,12,-1.1,0.12,0.12],[-4.4,24,-1.1,0.12,0.12]]` | `[[1.2,1.2],[1.2,1.2]]` |
| `phrenic` | trunk | `null` | `[[-5.8,10,0.3,0.09,0.09],[-5.8,22,0.3,0.09,0.09]]` | `[[0.9,0.9],[0.9,0.9]]` |
| `c4` | trunk | `null` | `[[0,24,-4,1.1,1.1],[0,23.1,-4,1.1,1.1]]` | `[[11,11],[11,11]]` |
| `c5` | trunk | `null` | `[[0,21.9,-4,1.1,1.1],[0,21,-4,1.1,1.1]]` | `[[11,11],[11,11]]` |
| `c6` | trunk | `null` | `[[0,19.8,-4,1.1,1.1],[0,18.900000000000002,-4,1.1,1.1]]` | `[[11,11],[11,11]]` |
| `c7` | trunk | `null` | `[[0,17.7,-4,1.1,1.1],[0,16.8,-4,1.1,1.1]]` | `[[11,11],[11,11]]` |
| `first_rib` | trunk | `null` | `[[-3,10,-3,0.4,0.4],[-7.5,10,-3.5,0.4,0.4],[-11,10,-2,0.4,0.4]]` | `[[4,4],[4,4],[4,4]]` |
| `root_C5` | trunk | `null` | `[[-5.4,22,-2.1,0.16,0.16],[-6.5,15,-0.9,0.16,0.16]]` | `[[1.6,1.6],[1.6,1.6]]` |
| `root_C6` | trunk | `null` | `[[-5.4,20.1,-2.1,0.16,0.16],[-6.5,14.45,-0.9,0.16,0.16]]` | `[[1.6,1.6],[1.6,1.6]]` |
| `root_C7` | trunk | `null` | `[[-5.4,18.2,-2.1,0.16,0.16],[-6.5,13.9,-0.9,0.16,0.16]]` | `[[1.6,1.6],[1.6,1.6]]` |
| `root_C8` | trunk | `null` | `[[-5.4,16.3,-2.1,0.16,0.16],[-6.5,13.35,-0.9,0.16,0.16]]` | `[[1.6,1.6],[1.6,1.6]]` |
| `root_T1` | trunk | `null` | `[[-5.4,14.4,-2.1,0.16,0.16],[-6.5,12.8,-0.9,0.16,0.16]]` | `[[1.6,1.6],[1.6,1.6]]` |
| `upper` | trunk | `root_C5` | `[[-6.5,15,-0.9,0.2,0.2],[-7.6,13,-0.6,0.2,0.2]]` | `[[2,2],[2,2]]` |
| `middle` | trunk | `root_C7` | `[[-6.5,13.9,-0.9,0.2,0.2],[-8,12.8,-0.8,0.2,0.2]]` | `[[2,2],[2,2]]` |
| `lower` | trunk | `root_C8` | `[[-6.5,13.35,-0.9,0.2,0.2],[-8.3,12.4,-1,0.2,0.2]]` | `[[2,2],[2,2]]` |
| `upper_ant` | trunk | `upper` | `[[-7.6,13,-0.6,0.13,0.13],[-10,11,0.4,0.13,0.13]]` | `[[1.3,1.3],[1.3,1.3]]` |
| `upper_post` | trunk | `upper` | `[[-7.6,13,-0.6,0.13,0.13],[-10,11,-0.8,0.13,0.13]]` | `[[1.3,1.3],[1.3,1.3]]` |
| `middle_ant` | trunk | `middle` | `[[-8,12.8,-0.8,0.13,0.13],[-10,11,0.4,0.13,0.13]]` | `[[1.3,1.3],[1.3,1.3]]` |
| `middle_post` | trunk | `middle` | `[[-8,12.8,-0.8,0.13,0.13],[-10,11,-0.8,0.13,0.13]]` | `[[1.3,1.3],[1.3,1.3]]` |
| `lower_ant` | trunk | `lower` | `[[-8.3,12.4,-1,0.13,0.13],[-10,11,0.4,0.13,0.13]]` | `[[1.3,1.3],[1.3,1.3]]` |
| `lower_post` | trunk | `lower` | `[[-8.3,12.4,-1,0.13,0.13],[-10,11,-0.8,0.13,0.13]]` | `[[1.3,1.3],[1.3,1.3]]` |
| `lat_cord` | trunk | `upper_ant` | `[[-10,11,0.4,0.2,0.2],[-11.5,9,1.3,0.2,0.2]]` | `[[2,2],[2,2]]` |
| `med_cord` | trunk | `lower_ant` | `[[-10,11,0.4,0.2,0.2],[-10.6,9,1.2,0.2,0.2]]` | `[[2,2],[2,2]]` |
| `post_cord` | trunk | `middle_post` | `[[-10,11,-0.8,0.2,0.2],[-10.9,9,-0.4,0.2,0.2]]` | `[[2,2],[2,2]]` |
| `median` | arm | `lat_cord` | `[[1.5,30,1.3,0.15,0.15],[1.7,20,1.5,0.15,0.15],[0,7,2,0.15,0.15],[0,-12,2,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5],[1.5,1.5],[1.5,1.5]]` |
| `ulnar` | arm | `med_cord` | `[[2.4000000000000004,30,1.2,0.15,0.15],[3,19,0.4,0.15,0.15],[3,7,-0.5,0.15,0.15],[2,-12,1,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5],[1.5,1.5],[1.5,1.5]]` |
| `radial` | arm | `post_cord` | `[[2.0999999999999996,30,-0.4,0.15,0.15],[-2,22,-1.8,0.15,0.15],[-2.5,7,0,0.15,0.15],[-2,-11,1,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5],[1.5,1.5],[1.5,1.5]]` |
| `axillary_n` | arm | `post_cord` | `[[2.0999999999999996,30,-0.4,0.15,0.15],[-2,27,-1,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `musculocut` | arm | `lat_cord` | `[[1.5,30,1.3,0.15,0.15],[2,27,1,0.15,0.15],[1,17,1.2,0.15,0.15],[-1,7,2,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5],[1.5,1.5],[1.5,1.5]]` |

### Corazón, grandes vasos, pericardio y diafragma

| id | frame | parentAnchorId | centerlineCm · [x,y,z,rx,rz] | [rx,rz] mm por punto |
| --- | --- | --- | --- | --- |
| `hra_desc_aorta` | trunk | `null` | `[[-0.2025,-0.26,-6.2275,0.1,0.1],[-0.2025,-0.25,-6.2275,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_la` | trunk | `null` | `[[-1.0625,1.6625,-2.755,0.1,0.1],[-1.0625,1.6725,-2.755,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_ra` | trunk | `null` | `[[-3.2375,0.49,-0.1625,0.1,0.1],[-3.2375,0.5,-0.1625,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_pulmonary_veins` | trunk | `null` | `[[-1.075,2.905,-4.07,0.1,0.1],[-1.075,2.9149999999999996,-4.07,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_svc` | trunk | `null` | `[[-4.04,5.665,-1.605,0.1,0.1],[-4.04,5.675,-1.605,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_ivc` | trunk | `null` | `[[-7.21,-8.515,-0.0575,0.1,0.1],[-7.21,-8.505,-0.0575,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_pulmonary` | trunk | `null` | `[[0.0975,4.8225,-2.55,0.1,0.1],[0.0975,4.8325,-2.55,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_aorta` | trunk | `null` | `[[-1.0825,6.655,-2.8875,0.1,0.1],[-1.0825,6.665,-2.8875,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_lv` | trunk | `null` | `[[2.7725,-1.17,0.545,0.1,0.1],[2.7725,-1.16,0.545,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_rv` | trunk | `null` | `[[0.265,-0.38,2.1525,0.1,0.1],[0.265,-0.37,2.1525,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_septum` | trunk | `null` | `[[1.7575,-1.275,1.4125,0.1,0.1],[1.7575,-1.265,1.4125,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_papillary` | trunk | `null` | `[[1.8725,-1.85,1.84,0.1,0.1],[1.8725,-1.84,1.84,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_coronaries` | trunk | `null` | `[[0.335,-0.8525,0.5075,0.1,0.1],[0.335,-0.8425,0.5075,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_cardiac_veins` | trunk | `null` | `[[1.1325,-0.635,0.3825,0.1,0.1],[1.1325,-0.625,0.3825,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_tricuspid` | trunk | `null` | `[[-2.05,-1.605,0.97,0.1,0.1],[-2.05,-1.595,0.97,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_pulmonary_valve` | trunk | `null` | `[[0.2225,3.25,0.6275,0.1,0.1],[0.2225,3.26,0.6275,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_mitral` | trunk | `null` | `[[0.765,0.1075,-2.4325,0.1,0.1],[0.765,0.1175,-2.4325,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `hra_aortic_valve` | trunk | `null` | `[[-0.8175,2.3225,-0.7375,0.1,0.1],[-0.8175,2.3324999999999996,-0.7375,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `pericardium` | trunk | `null` | `[[0,-5,0,6,6],[0,0,0,6,6],[0,5,0,6,6]]` | `[[60,60],[60,60],[60,60]]` |
| `diaphragm` | trunk | `null` | `[[-8,-5,-2,2,2],[0,-6,-1,2,2],[8,-5,-2,2,2]]` | `[[20,20],[20,20],[20,20]]` |
| `central_tendon` | trunk | `null` | `[[-3,-5,0,1,1],[2,-5,0,1,1]]` | `[[10,10],[10,10]]` |
| `ascending_aorta` | trunk | `null` | `[[-0.8,2.3,-0.7,1.05,1.05],[-1.3,6,-1.2,1.05,1.05],[-1,9,-3,1.05,1.05]]` | `[[10.5,10.5],[10.5,10.5],[10.5,10.5]]` |
| `aortic_arch` | trunk | `null` | `[[-1,9,-3,1.1,1.1],[-1.5,10,-4,1.1,1.1],[-0.2,6.9,-6.2,1.1,1.1]]` | `[[11,11],[11,11],[11,11]]` |
| `pulmonary_trunk` | trunk | `null` | `[[0.2,3.3,0.6,1.05,1.05],[0,5,-0.5,1.05,1.05],[0,5.7,-2.2,1.05,1.05]]` | `[[10.5,10.5],[10.5,10.5],[10.5,10.5]]` |
| `rpa` | trunk | `null` | `[[0,5.7,-2.2,0.65,0.65],[-4,5.2,-3.5,0.65,0.65]]` | `[[6.5,6.5],[6.5,6.5]]` |
| `lpa` | trunk | `null` | `[[0,5.7,-2.2,0.65,0.65],[4,5.2,-3.5,0.65,0.65]]` | `[[6.5,6.5],[6.5,6.5]]` |
| `right_sup_pv` | trunk | `null` | `[[-2.8,3,-3.5,0.5,0.5],[-5.1,5,-4,0.5,0.5]]` | `[[5,5],[5,5]]` |
| `right_inf_pv` | trunk | `null` | `[[-2.8,1.2,-3.8,0.48,0.48],[-5.1,1,-5,0.48,0.48]]` | `[[4.8,4.8],[4.8,4.8]]` |
| `left_sup_pv` | trunk | `null` | `[[1.8,3,-3.8,0.5,0.5],[3.1,5,-4,0.5,0.5]]` | `[[5,5],[5,5]]` |
| `left_inf_pv` | trunk | `null` | `[[1.8,1,-3.8,0.48,0.48],[3.1,1,-5,0.48,0.48]]` | `[[4.8,4.8],[4.8,4.8]]` |
| `coronary_sinus` | trunk | `null` | `[[-3,0,-1.7,0.28,0.28],[0,-0.2,-3,0.28,0.28],[3,0.2,-3,0.28,0.28]]` | `[[2.8,2.8],[2.8,2.8],[2.8,2.8]]` |
| `left_main` | trunk | `null` | `[[-0.3,3,-1,0.23,0.23],[1.1,2.5,0,0.23,0.23]]` | `[[2.3,2.3],[2.3,2.3]]` |
| `lad` | trunk | `null` | `[[1.1,2.5,0,0.17,0.17],[1.4,0,3.4,0.17,0.17],[2,-4,3.4,0.17,0.17]]` | `[[1.7,1.7],[1.7,1.7],[1.7,1.7]]` |
| `circumflex` | trunk | `null` | `[[1.1,2.5,0,0.15,0.15],[4,1,0,0.15,0.15],[4,-1,-2,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5],[1.5,1.5]]` |
| `rca` | trunk | `null` | `[[-1.1,2.7,-0.4,0.18,0.18],[-3,1.5,1,0.18,0.18],[-4,-1,0,0.18,0.18],[-3,-2,-2,0.18,0.18]]` | `[[1.8,1.8],[1.8,1.8],[1.8,1.8],[1.8,1.8]]` |
| `ivc_intrathoracic` | trunk | `null` | `[[-4,-5,-2,0.9,0.9],[-3.4,-3.5,-2,0.9,0.9],[-3,-2,-1.5,0.9,0.9]]` | `[[9,9],[9,9],[9,9]]` |
| `svc_intrathoracic` | trunk | `null` | `[[-4,8.9,-1.6,0.9,0.9],[-4,6,-1.6,0.9,0.9],[-3.6,3.4,-1.1,0.9,0.9]]` | `[[9,9],[9,9],[9,9]]` |
| `rv_inf` | trunk | `null` | `[[0,0,2,0.9,0.9],[0.25,3,0.7,0.9,0.9]]` | `[[9,9],[9,9]]` |
| `moderator` | trunk | `null` | `[[1,-3,2.3,0.22,0.22],[-1,-2,2,0.22,0.22]]` | `[[2.2,2.2],[2.2,2.2]]` |
| `papillary_al` | trunk | `null` | `[[3,-3,1,0.35,0.35],[2.5,-1.5,0,0.35,0.35]]` | `[[3.5,3.5],[3.5,3.5]]` |
| `papillary_pm` | trunk | `null` | `[[3,-3,-1,0.35,0.35],[1.8,-1.5,-2,0.35,0.35]]` | `[[3.5,3.5],[3.5,3.5]]` |
| `chordae_mitral_a` | trunk | `null` | `[[2.5,-1.5,0,0.05,0.05],[0.7,0,-2.4,0.05,0.05]]` | `[[0.5,0.5],[0.5,0.5]]` |
| `chordae_mitral_p` | trunk | `null` | `[[1.8,-1.5,-2,0.05,0.05],[0.8,0,-2.4,0.05,0.05]]` | `[[0.5,0.5],[0.5,0.5]]` |
| `chordae_tricuspid` | trunk | `null` | `[[-1,-3,1,0.06,0.06],[-2,-1.5,1,0.06,0.06]]` | `[[0.6,0.6],[0.6,0.6]]` |
| `serous_pericardium` | trunk | `null` | `[[0,-5,0,5.8,5.8],[0,0,0,5.8,5.8],[0,5,0,5.8,5.8]]` | `[[58,58],[58,58],[58,58]]` |

### Arterias generales

| id | frame | parentAnchorId | centerlineCm · [x,y,z,rx,rz] | [rx,rz] mm por punto |
| --- | --- | --- | --- | --- |
| `arch_out` | trunk | `null` | `[[-1,9,-3,0.9,0.9],[-2,10,-2,0.9,0.9]]` | `[[9,9],[9,9]]` |
| `bct` | trunk | `arch_out` | `[[-2,10,-2,0.65,0.65],[-3.6,13,-1,0.65,0.65]]` | `[[6.5,6.5],[6.5,6.5]]` |
| `cca` | trunk | `bct` | `[[-3.6,13,-1,0.36,0.36],[-3.6,17,-1,0.36,0.36],[-3.5,22,-1,0.36,0.36]]` | `[[3.6,3.6],[3.6,3.6],[3.6,3.6]]` |
| `ica` | trunk | `cca` | `[[-3.5,22,-1,0.32,0.32],[-4,25,-1.5,0.32,0.32]]` | `[[3.2,3.2],[3.2,3.2]]` |
| `eca` | trunk | `cca` | `[[-3.5,22,-1,0.28,0.28],[-3,25,0,0.28,0.28]]` | `[[2.8,2.8],[2.8,2.8]]` |
| `subclavian_a` | trunk | `bct` | `[[-3.6,13,-1,0.48,0.48],[-7,12,-0.7,0.48,0.48],[-11,10,-0.2,0.48,0.48]]` | `[[4.8,4.8],[4.8,4.8],[4.8,4.8]]` |
| `vertebral` | trunk | `bct` | `[[-3.6,13,-1,0.15,0.15],[-4.8,16,-2,0.15,0.15],[-4.8,22,-2,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5],[1.5,1.5]]` |
| `thyrocervical` | trunk | `bct` | `[[-3.6,13,-1,0.15,0.15],[-5,15,0.3,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `axillary_a` | arm | `subclavian_a` | `[[2,31,-0.2,0.43,0.43],[2,28,1,0.43,0.43],[2,25,1.3,0.43,0.43]]` | `[[4.3,4.3],[4.3,4.3],[4.3,4.3]]` |
| `brachial` | arm | `axillary_a` | `[[2,25,1.3,0.3,0.3],[2,17,1.6,0.3,0.3],[1.4,7,2,0.3,0.3]]` | `[[3,3],[3,3],[3,3]]` |
| `profunda` | arm | `axillary_a` | `[[2,25,1.3,0.19,0.19],[2.5,22,-0.1,0.19,0.19],[2.5,14,-0.2,0.19,0.19]]` | `[[1.9,1.9],[1.9,1.9],[1.9,1.9]]` |
| `radial_a` | arm | `brachial` | `[[1.4,7,2,0.16,0.16],[-1.9,1,2,0.16,0.16],[-2,-11,2,0.16,0.16],[-1.8,-15,1.7,0.16,0.16]]` | `[[1.6,1.6],[1.6,1.6],[1.6,1.6],[1.6,1.6]]` |
| `ulnar_a` | arm | `brachial` | `[[1.4,7,2,0.17,0.17],[2.5,1,2,0.17,0.17],[2.5,-11,2,0.17,0.17],[1.7,-15,1.7,0.17,0.17]]` | `[[1.7,1.7],[1.7,1.7],[1.7,1.7],[1.7,1.7]]` |
| `palmar_superficial` | arm | `ulnar_a` | `[[1.7,-15,1.7,0.13,0.13],[0,-18,2,0.13,0.13],[-1.8,-15,1.7,0.13,0.13]]` | `[[1.3,1.3],[1.3,1.3],[1.3,1.3]]` |
| `palmar_deep` | arm | `radial_a` | `[[-1.8,-15,1.7,0.11,0.11],[0,-16,1,0.11,0.11],[1.7,-15,1.7,0.11,0.11]]` | `[[1.1,1.1],[1.1,1.1],[1.1,1.1]]` |
| `descending` | trunk | `null` | `[[-0.2,-7.4,-6.2,1,1],[-0.2,-11,-6,1,1],[-0.2,-14,-6,1,1]]` | `[[10,10],[10,10],[10,10]]` |
| `celiac` | trunk | `descending` | `[[-0.2,-14,-6,0.38,0.38],[-0.3,-13,-4,0.38,0.38]]` | `[[3.8,3.8],[3.8,3.8]]` |
| `hepatic_common` | trunk | `celiac` | `[[-0.3,-13,-4,0.24,0.24],[-3,-12,-2,0.24,0.24]]` | `[[2.4,2.4],[2.4,2.4]]` |
| `hepatic_proper` | trunk | `hepatic_common` | `[[-3,-12,-2,0.2,0.2],[-4,-10,-0.5,0.2,0.2]]` | `[[2,2],[2,2]]` |
| `sma` | trunk | `descending` | `[[-0.2,-14,-6,0.35,0.35],[0,-17,-4,0.35,0.35]]` | `[[3.5,3.5],[3.5,3.5]]` |
| `lcca` | trunk | `arch_out` | `[[-2,10,-2,0.36,0.36],[1,13,-2,0.36,0.36],[2,22,-1,0.36,0.36]]` | `[[3.6,3.6],[3.6,3.6],[3.6,3.6]]` |
| `lsubclavian` | trunk | `arch_out` | `[[-2,10,-2,0.48,0.48],[4,11,-2,0.48,0.48],[10,10,-0.3,0.48,0.48]]` | `[[4.8,4.8],[4.8,4.8],[4.8,4.8]]` |
| `splenic_a` | trunk | `celiac` | `[[-0.3,-13,-4,0.24,0.24],[2,-13,-3,0.24,0.24],[5,-12,-3,0.24,0.24]]` | `[[2.4,2.4],[2.4,2.4],[2.4,2.4]]` |
| `left_gastric` | trunk | `celiac` | `[[-0.3,-13,-4,0.17,0.17],[1,-11,-3,0.17,0.17]]` | `[[1.7,1.7],[1.7,1.7]]` |
| `gastroduodenal` | trunk | `hepatic_common` | `[[-3,-12,-2,0.16,0.16],[-3,-15,-1,0.16,0.16]]` | `[[1.6,1.6],[1.6,1.6]]` |
| `renal_right_a` | trunk | `descending` | `[[-0.2,-14,-6,0.32,0.32],[-6,-14,-4,0.32,0.32]]` | `[[3.2,3.2],[3.2,3.2]]` |
| `renal_left_a` | trunk | `descending` | `[[-0.2,-14,-6,0.32,0.32],[5,-14,-4,0.32,0.32]]` | `[[3.2,3.2],[3.2,3.2]]` |

### Venas generales

| id | frame | parentAnchorId | centerlineCm · [x,y,z,rx,rz] | [rx,rz] mm por punto |
| --- | --- | --- | --- | --- |
| `svc_out` | trunk | `null` | `[[-4,8.9,-1.6,0.9,0.9],[-4,10,-1.2,0.9,0.9]]` | `[[9,9],[9,9]]` |
| `bcv` | trunk | `svc_out` | `[[-4,10,-1.2,0.65,0.65],[-5,12,0.4,0.65,0.65]]` | `[[6.5,6.5],[6.5,6.5]]` |
| `ijv` | trunk | `bcv` | `[[-5,12,0.4,0.6,0.6],[-5,16,0.3,0.6,0.6],[-5,22,0.2,0.6,0.6]]` | `[[6,6],[6,6],[6,6]]` |
| `subclavian_v` | trunk | `bcv` | `[[-5,12,0.4,0.55,0.55],[-8,12,1,0.55,0.55],[-11,10,1.1,0.55,0.55]]` | `[[5.5,5.5],[5.5,5.5],[5.5,5.5]]` |
| `ejv` | trunk | `subclavian_v` | `[[-11,10,1.1,0.22,0.22],[-8,15,2,0.22,0.22],[-6,22,2,0.22,0.22]]` | `[[2.2,2.2],[2.2,2.2],[2.2,2.2]]` |
| `axillary_v` | arm | `subclavian_v` | `[[2,31,1.1,0.48,0.48],[2.8,27,1.8,0.48,0.48],[2.8,24,2,0.48,0.48]]` | `[[4.8,4.8],[4.8,4.8],[4.8,4.8]]` |
| `brachial_v_a` | arm | `axillary_v` | `[[2.8,24,2,0.22,0.22],[2.3,17,2,0.22,0.22],[2.3,7,2.5,0.22,0.22]]` | `[[2.2,2.2],[2.2,2.2],[2.2,2.2]]` |
| `radial_v_a` | arm | `brachial_v_a` | `[[2.3,7,2.5,0.13,0.13],[-2.5,0,2.7,0.13,0.13],[-2.5,-12,2.7,0.13,0.13]]` | `[[1.3,1.3],[1.3,1.3],[1.3,1.3]]` |
| `ulnar_v_a` | arm | `brachial_v_a` | `[[2.3,7,2.5,0.13,0.13],[2.8,0,2.7,0.13,0.13],[2.8,-12,2.7,0.13,0.13]]` | `[[1.3,1.3],[1.3,1.3],[1.3,1.3]]` |
| `brachial_v_b` | arm | `axillary_v` | `[[2.8,24,2,0.22,0.22],[3.1,17,2,0.22,0.22],[3.1,7,2.5,0.22,0.22]]` | `[[2.2,2.2],[2.2,2.2],[2.2,2.2]]` |
| `radial_v_b` | arm | `brachial_v_b` | `[[3.1,7,2.5,0.13,0.13],[-2.5,0,1.5,0.13,0.13],[-2.5,-12,1.5,0.13,0.13]]` | `[[1.3,1.3],[1.3,1.3],[1.3,1.3]]` |
| `ulnar_v_b` | arm | `brachial_v_b` | `[[3.1,7,2.5,0.13,0.13],[2.8,0,1.5,0.13,0.13],[2.8,-12,1.5,0.13,0.13]]` | `[[1.3,1.3],[1.3,1.3],[1.3,1.3]]` |
| `basilic` | arm | `axillary_v` | `[[2.8,24,2,0.25,0.25],[3.6,18,2.5,0.25,0.25],[3.7,7,3.5,0.25,0.25],[3,-11,3.2,0.25,0.25]]` | `[[2.5,2.5],[2.5,2.5],[2.5,2.5],[2.5,2.5]]` |
| `cephalic` | arm | `axillary_v` | `[[2.8,24,2,0.24,0.24],[-2.8,27,3.5,0.24,0.24],[-3.7,17,3.5,0.24,0.24],[-3.7,7,3.5,0.24,0.24],[-3,-11,3.2,0.24,0.24]]` | `[[2.4,2.4],[2.4,2.4],[2.4,2.4],[2.4,2.4],[2.4,2.4]]` |
| `median_cubital` | arm | `null` | `[[-3.7,7,3.5,0.21,0.21],[0,7,4,0.21,0.21],[3.7,7,3.5,0.21,0.21]]` | `[[2.1,2.1],[2.1,2.1],[2.1,2.1]]` |

### Hígado, drenaje, tríada, vesícula y región hepatorrenal

| id | frame | parentAnchorId | centerlineCm · [x,y,z,rx,rz] | [rx,rz] mm por punto |
| --- | --- | --- | --- | --- |
| `right_lobe` | trunk | `null` | `[[-6,-10.8,0.2,4,4],[-6,-8,0.4,4,4],[-6,-5.2,0.1,4,4]]` | `[[40,40],[40,40],[40,40]]` |
| `left_lobe` | trunk | `null` | `[[-1,-10,1,2,2.8],[-0.6,-7,1,2,2.8],[-0.1,-5.5,1,2,2.8]]` | `[[20,28],[20,28],[20,28]]` |
| `caudate` | trunk | `null` | `[[-3,-9,-2,1,1],[-3,-6,-2,1,1]]` | `[[10,10],[10,10]]` |
| `quadrate` | trunk | `null` | `[[-3,-10,2,1,1],[-3,-8,2,1,1]]` | `[[10,10],[10,10]]` |
| `seg_I` | trunk | `null` | `[[-3,-7.9,-2,1.2,1.2],[-3,-6.1,-2,1.2,1.2]]` | `[[12,12],[12,12]]` |
| `seg_II` | trunk | `null` | `[[0.1,-7.6000000000000005,1,1.2,1.2],[0.1,-5.8,1,1.2,1.2]]` | `[[12,12],[12,12]]` |
| `seg_III` | trunk | `null` | `[[0.1,-9.9,1,1.2,1.2],[0.1,-8.1,1,1.2,1.2]]` | `[[12,12],[12,12]]` |
| `seg_IVa` | trunk | `null` | `[[-2,-7.7,1.5,1.2,1.2],[-2,-5.8999999999999995,1.5,1.2,1.2]]` | `[[12,12],[12,12]]` |
| `seg_IVb` | trunk | `null` | `[[-2,-9.9,1.5,1.2,1.2],[-2,-8.1,1.5,1.2,1.2]]` | `[[12,12],[12,12]]` |
| `seg_V` | trunk | `null` | `[[-6,-9.9,2,1.2,1.2],[-6,-8.1,2,1.2,1.2]]` | `[[12,12],[12,12]]` |
| `seg_VI` | trunk | `null` | `[[-7,-9.9,-2,1.2,1.2],[-7,-8.1,-2,1.2,1.2]]` | `[[12,12],[12,12]]` |
| `seg_VII` | trunk | `null` | `[[-7,-7.6000000000000005,-2,1.2,1.2],[-7,-5.8,-2,1.2,1.2]]` | `[[12,12],[12,12]]` |
| `seg_VIII` | trunk | `null` | `[[-6,-7.6000000000000005,2,1.2,1.2],[-6,-5.8,2,1.2,1.2]]` | `[[12,12],[12,12]]` |
| `retro_ivc` | trunk | `null` | `[[-5,-12,-2,0.9,0.9],[-5,-8,-2,0.9,0.9],[-4,-5,-2,0.9,0.9]]` | `[[9,9],[9,9],[9,9]]` |
| `rhv` | trunk | `retro_ivc` | `[[-4,-5,-2,0.35,0.35],[-8,-7,-0.5,0.35,0.35]]` | `[[3.5,3.5],[3.5,3.5]]` |
| `mhv` | trunk | `retro_ivc` | `[[-4,-5,-2,0.35,0.35],[-4,-7,1,0.35,0.35]]` | `[[3.5,3.5],[3.5,3.5]]` |
| `lhv` | trunk | `retro_ivc` | `[[-4,-5,-2,0.35,0.35],[-0.2,-7,0,0.35,0.35]]` | `[[3.5,3.5],[3.5,3.5]]` |
| `accessory_hv` | trunk | `retro_ivc` | `[[-4,-5,-2,0.16,0.16],[-8,-10,-1,0.16,0.16]]` | `[[1.6,1.6],[1.6,1.6]]` |
| `caudate_hv` | trunk | `retro_ivc` | `[[-4,-5,-2,0.16,0.16],[-3,-8,-2,0.16,0.16]]` | `[[1.6,1.6],[1.6,1.6]]` |
| `portal` | trunk | `null` | `[[-2,-13,-2,0.58,0.58],[-4,-10,0,0.58,0.58]]` | `[[5.8,5.8],[5.8,5.8]]` |
| `splenic` | trunk | `null` | `[[3,-13,-3,0.4,0.4],[-2,-13,-2,0.4,0.4]]` | `[[4,4],[4,4]]` |
| `smv` | trunk | `null` | `[[-2,-17,-2,0.45,0.45],[-2,-13,-2,0.45,0.45]]` | `[[4.5,4.5],[4.5,4.5]]` |
| `rpv` | trunk | `portal` | `[[-4,-10,0,0.4,0.4],[-6,-8,0,0.4,0.4]]` | `[[4,4],[4,4]]` |
| `lpv` | trunk | `portal` | `[[-4,-10,0,0.34,0.34],[-2,-8,1,0.34,0.34],[-1,-8,1.5,0.34,0.34]]` | `[[3.4,3.4],[3.4,3.4],[3.4,3.4]]` |
| `rpv_ant` | trunk | `rpv` | `[[-6,-8,0,0.27,0.27],[-6,-8,2,0.27,0.27]]` | `[[2.7,2.7],[2.7,2.7]]` |
| `rpv_post` | trunk | `rpv` | `[[-6,-8,0,0.27,0.27],[-7,-8,-2,0.27,0.27]]` | `[[2.7,2.7],[2.7,2.7]]` |
| `pv_I` | trunk | `portal` | `[[-4,-10,0,0.15,0.15],[-3,-7,-2,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `pv_II` | trunk | `lpv` | `[[-1,-8,1.5,0.15,0.15],[0.1,-6.7,1,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `pv_III` | trunk | `lpv` | `[[-1,-8,1.5,0.15,0.15],[0.1,-9,1,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `pv_IVa` | trunk | `lpv` | `[[-1,-8,1.5,0.15,0.15],[-2,-6.8,1.5,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `pv_IVb` | trunk | `lpv` | `[[-1,-8,1.5,0.15,0.15],[-2,-9,1.5,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `pv_V` | trunk | `rpv_ant` | `[[-6,-8,2,0.15,0.15],[-6,-9,2,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `pv_VI` | trunk | `rpv_post` | `[[-7,-8,-2,0.15,0.15],[-7,-9,-2,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `pv_VII` | trunk | `rpv_post` | `[[-7,-8,-2,0.15,0.15],[-7,-6.7,-2,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `pv_VIII` | trunk | `rpv_ant` | `[[-6,-8,2,0.15,0.15],[-6,-6.7,2,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `ha_r` | trunk | `hepatic_proper` | `[[-4,-10,-0.5,0.15,0.15],[-6,-8,0.4,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `ha_l` | trunk | `hepatic_proper` | `[[-4,-10,-0.5,0.15,0.15],[-1,-8,1,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `common_hepatic_duct` | trunk | `null` | `[[-4,-9,0.8,0.18,0.18],[-4,-11,0.8,0.18,0.18]]` | `[[1.8,1.8],[1.8,1.8]]` |
| `cbd` | trunk | `null` | `[[-4,-11,0.8,0.24,0.24],[-3,-14,0.6,0.24,0.24]]` | `[[2.4,2.4],[2.4,2.4]]` |
| `gallbladder` | trunk | `null` | `[[-5,-11,2.5,0.7,0.7],[-4.8,-10,2,0.7,0.7],[-4.3,-9,1.5,0.7,0.7]]` | `[[7,7],[7,7],[7,7]]` |
| `cystic` | trunk | `null` | `[[-4.3,-9,1.5,0.13,0.13],[-4,-11,0.8,0.13,0.13]]` | `[[1.3,1.3],[1.3,1.3]]` |
| `falciform` | trunk | `null` | `[[-2,-10,3,0.15,0.15],[-2,-5,3,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `teres` | trunk | `null` | `[[-2,-12,2,0.15,0.15],[-2,-8,2,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `venosum` | trunk | `null` | `[[-2,-8,-1,0.12,0.12],[-3,-6,-2,0.12,0.12]]` | `[[1.2,1.2],[1.2,1.2]]` |
| `right_kidney` | trunk | `null` | `[[-8,-15,-3,2,2],[-8,-11,-3,2,2]]` | `[[20,20],[20,20]]` |
| `morison` | trunk | `null` | `[[-8,-11,-1.2,0.2,0.2],[-8,-10,-1.4,0.2,0.2]]` | `[[2,2],[2,2]]` |
| `ha_I` | trunk | `ha_l` | `[[-1,-8,1,0.1,0.1],[-3,-7,-1.75,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `bd_I` | trunk | `null` | `[[-3,-7,-2.25,0.09,0.09],[-4,-9,0.8,0.09,0.09]]` | `[[0.9,0.9],[0.9,0.9]]` |
| `ha_II` | trunk | `ha_l` | `[[-1,-8,1,0.1,0.1],[0.1,-6.7,1.25,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `bd_II` | trunk | `null` | `[[0.1,-6.7,0.75,0.09,0.09],[-4,-9,0.8,0.09,0.09]]` | `[[0.9,0.9],[0.9,0.9]]` |
| `ha_III` | trunk | `ha_l` | `[[-1,-8,1,0.1,0.1],[0.1,-9,1.25,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `bd_III` | trunk | `null` | `[[0.1,-9,0.75,0.09,0.09],[-4,-9,0.8,0.09,0.09]]` | `[[0.9,0.9],[0.9,0.9]]` |
| `ha_IVa` | trunk | `ha_l` | `[[-1,-8,1,0.1,0.1],[-2,-6.8,1.75,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `bd_IVa` | trunk | `null` | `[[-2,-6.8,1.25,0.09,0.09],[-4,-9,0.8,0.09,0.09]]` | `[[0.9,0.9],[0.9,0.9]]` |
| `ha_IVb` | trunk | `ha_l` | `[[-1,-8,1,0.1,0.1],[-2,-9,1.75,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `bd_IVb` | trunk | `null` | `[[-2,-9,1.25,0.09,0.09],[-4,-9,0.8,0.09,0.09]]` | `[[0.9,0.9],[0.9,0.9]]` |
| `ha_V` | trunk | `ha_r` | `[[-6,-8,0.4,0.1,0.1],[-6,-9,2.25,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `bd_V` | trunk | `null` | `[[-6,-9,1.75,0.09,0.09],[-4,-9,0.8,0.09,0.09]]` | `[[0.9,0.9],[0.9,0.9]]` |
| `ha_VI` | trunk | `ha_r` | `[[-6,-8,0.4,0.1,0.1],[-7,-9,-1.75,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `bd_VI` | trunk | `null` | `[[-7,-9,-2.25,0.09,0.09],[-4,-9,0.8,0.09,0.09]]` | `[[0.9,0.9],[0.9,0.9]]` |
| `ha_VII` | trunk | `ha_r` | `[[-6,-8,0.4,0.1,0.1],[-7,-6.7,-1.75,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `bd_VII` | trunk | `null` | `[[-7,-6.7,-2.25,0.09,0.09],[-4,-9,0.8,0.09,0.09]]` | `[[0.9,0.9],[0.9,0.9]]` |
| `ha_VIII` | trunk | `ha_r` | `[[-6,-8,0.4,0.1,0.1],[-6,-6.7,2.25,0.1,0.1]]` | `[[1,1],[1,1]]` |
| `bd_VIII` | trunk | `null` | `[[-6,-6.7,1.75,0.09,0.09],[-4,-9,0.8,0.09,0.09]]` | `[[0.9,0.9],[0.9,0.9]]` |
| `right_hepatic_duct` | trunk | `null` | `[[-6,-8,0.7,0.15,0.15],[-4,-9,0.8,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `left_hepatic_duct` | trunk | `null` | `[[-1,-8,1,0.15,0.15],[-4,-9,0.8,0.15,0.15]]` | `[[1.5,1.5],[1.5,1.5]]` |
| `gallbladder_fundus` | trunk | `null` | `[[-5.2,-11.7,2.8,0.55,0.55],[-5,-11,2.5,0.55,0.55]]` | `[[5.5,5.5],[5.5,5.5]]` |
| `gallbladder_neck` | trunk | `null` | `[[-4.8,-10,2,0.32,0.32],[-4.3,-9,1.5,0.32,0.32]]` | `[[3.2,3.2],[3.2,3.2]]` |

### Anclajes declarados y transformación conjunta

Validación de los 84 enlaces. Usar el último punto de la línea padre y el primer punto de la hija. Llevar ambos a tronco antes de medir la distancia euclídea. Tolerancia 0.05 cm (0.5 mm). Distancia máxima 0 / 0 cm / mm. Los centros coinciden. La conexión de las superficies internas y externas en las bifurcaciones requiere una operación topológica adicional.

| parentAnchorId | id hijo | Posición común en tronco cm | Posición común mm | Separación mm | Radio final padre / inicial hijo mm |
| --- | --- | --- | --- | --- | --- |
| `retro_ivc` | `rhv` | [-4,-5,-2] | [-40,-50,-20] | 0 | 9 / 3.5 |
| `retro_ivc` | `mhv` | [-4,-5,-2] | [-40,-50,-20] | 0 | 9 / 3.5 |
| `retro_ivc` | `lhv` | [-4,-5,-2] | [-40,-50,-20] | 0 | 9 / 3.5 |
| `retro_ivc` | `accessory_hv` | [-4,-5,-2] | [-40,-50,-20] | 0 | 9 / 1.6 |
| `retro_ivc` | `caudate_hv` | [-4,-5,-2] | [-40,-50,-20] | 0 | 9 / 1.6 |
| `portal` | `rpv` | [-4,-10,0] | [-40,-100,0] | 0 | 5.8 / 4 |
| `portal` | `lpv` | [-4,-10,0] | [-40,-100,0] | 0 | 5.8 / 3.4 |
| `rpv` | `rpv_ant` | [-6,-8,0] | [-60,-80,0] | 0 | 4 / 2.7 |
| `rpv` | `rpv_post` | [-6,-8,0] | [-60,-80,0] | 0 | 4 / 2.7 |
| `portal` | `pv_I` | [-4,-10,0] | [-40,-100,0] | 0 | 5.8 / 1.5 |
| `lpv` | `pv_II` | [-1,-8,1.5] | [-10,-80,15] | 0 | 3.4 / 1.5 |
| `lpv` | `pv_III` | [-1,-8,1.5] | [-10,-80,15] | 0 | 3.4 / 1.5 |
| `lpv` | `pv_IVa` | [-1,-8,1.5] | [-10,-80,15] | 0 | 3.4 / 1.5 |
| `lpv` | `pv_IVb` | [-1,-8,1.5] | [-10,-80,15] | 0 | 3.4 / 1.5 |
| `rpv_ant` | `pv_V` | [-6,-8,2] | [-60,-80,20] | 0 | 2.7 / 1.5 |
| `rpv_post` | `pv_VI` | [-7,-8,-2] | [-70,-80,-20] | 0 | 2.7 / 1.5 |
| `rpv_post` | `pv_VII` | [-7,-8,-2] | [-70,-80,-20] | 0 | 2.7 / 1.5 |
| `rpv_ant` | `pv_VIII` | [-6,-8,2] | [-60,-80,20] | 0 | 2.7 / 1.5 |
| `hepatic_proper` | `ha_r` | [-4,-10,-0.5] | [-40,-100,-5] | 0 | 2 / 1.5 |
| `hepatic_proper` | `ha_l` | [-4,-10,-0.5] | [-40,-100,-5] | 0 | 2 / 1.5 |
| `ha_l` | `ha_I` | [-1,-8,1] | [-10,-80,10] | 0 | 1.5 / 1 |
| `ha_l` | `ha_II` | [-1,-8,1] | [-10,-80,10] | 0 | 1.5 / 1 |
| `ha_l` | `ha_III` | [-1,-8,1] | [-10,-80,10] | 0 | 1.5 / 1 |
| `ha_l` | `ha_IVa` | [-1,-8,1] | [-10,-80,10] | 0 | 1.5 / 1 |
| `ha_l` | `ha_IVb` | [-1,-8,1] | [-10,-80,10] | 0 | 1.5 / 1 |
| `ha_r` | `ha_V` | [-6,-8,0.4] | [-60,-80,4] | 0 | 1.5 / 1 |
| `ha_r` | `ha_VI` | [-6,-8,0.4] | [-60,-80,4] | 0 | 1.5 / 1 |
| `ha_r` | `ha_VII` | [-6,-8,0.4] | [-60,-80,4] | 0 | 1.5 / 1 |
| `ha_r` | `ha_VIII` | [-6,-8,0.4] | [-60,-80,4] | 0 | 1.5 / 1 |
| `root_C5` | `upper` | [-6.5,15,-0.9] | [-65,150,-9] | 0 | 1.6 / 2 |
| `root_C7` | `middle` | [-6.5,13.9,-0.9] | [-65,139,-9] | 0 | 1.6 / 2 |
| `root_C8` | `lower` | [-6.5,13.35,-0.9] | [-65,133.5,-9] | 0 | 1.6 / 2 |
| `upper` | `upper_ant` | [-7.6,13,-0.6] | [-76,130,-6] | 0 | 2 / 1.3 |
| `upper` | `upper_post` | [-7.6,13,-0.6] | [-76,130,-6] | 0 | 2 / 1.3 |
| `middle` | `middle_ant` | [-8,12.8,-0.8] | [-80,128,-8] | 0 | 2 / 1.3 |
| `middle` | `middle_post` | [-8,12.8,-0.8] | [-80,128,-8] | 0 | 2 / 1.3 |
| `lower` | `lower_ant` | [-8.3,12.4,-1] | [-83,124,-10] | 0 | 2 / 1.3 |
| `lower` | `lower_post` | [-8.3,12.4,-1] | [-83,124,-10] | 0 | 2 / 1.3 |
| `upper_ant` | `lat_cord` | [-10,11,0.4] | [-100,110,4] | 0 | 1.3 / 2 |
| `lower_ant` | `med_cord` | [-10,11,0.4] | [-100,110,4] | 0 | 1.3 / 2 |
| `middle_post` | `post_cord` | [-10,11,-0.8] | [-100,110,-8] | 0 | 1.3 / 2 |
| `lat_cord` | `median` | [-11.5,9,1.3] | [-115,90,13] | 0 | 2 / 1.5 |
| `med_cord` | `ulnar` | [-10.6,9,1.2] | [-106,90,12] | 0 | 2 / 1.5 |
| `post_cord` | `radial` | [-10.9,9,-0.4] | [-109,90,-4] | 0 | 2 / 1.5 |
| `post_cord` | `axillary_n` | [-10.9,9,-0.4] | [-109,90,-4] | 0 | 2 / 1.5 |
| `lat_cord` | `musculocut` | [-11.5,9,1.3] | [-115,90,13] | 0 | 2 / 1.5 |
| `arch_out` | `bct` | [-2,10,-2] | [-20,100,-20] | 0 | 9 / 6.5 |
| `bct` | `cca` | [-3.6,13,-1] | [-36,130,-10] | 0 | 6.5 / 3.6 |
| `cca` | `ica` | [-3.5,22,-1] | [-35,220,-10] | 0 | 3.6 / 3.2 |
| `cca` | `eca` | [-3.5,22,-1] | [-35,220,-10] | 0 | 3.6 / 2.8 |
| `bct` | `subclavian_a` | [-3.6,13,-1] | [-36,130,-10] | 0 | 6.5 / 4.8 |
| `bct` | `vertebral` | [-3.6,13,-1] | [-36,130,-10] | 0 | 6.5 / 1.5 |
| `bct` | `thyrocervical` | [-3.6,13,-1] | [-36,130,-10] | 0 | 6.5 / 1.5 |
| `subclavian_a` | `axillary_a` | [-11,10,-0.2] | [-110,100,-2] | 0 | 4.8 / 4.3 |
| `axillary_a` | `brachial` | [-11,4,1.3] | [-110,40,13] | 0 | 4.3 / 3 |
| `axillary_a` | `profunda` | [-11,4,1.3] | [-110,40,13] | 0 | 4.3 / 1.9 |
| `brachial` | `radial_a` | [-11.6,-14,2] | [-116,-140,20] | 0 | 3 / 1.6 |
| `brachial` | `ulnar_a` | [-11.6,-14,2] | [-116,-140,20] | 0 | 3 / 1.7 |
| `ulnar_a` | `palmar_superficial` | [-11.3,-36,1.7] | [-113,-360,17] | 0 | 1.7 / 1.3 |
| `radial_a` | `palmar_deep` | [-14.8,-36,1.7] | [-148,-360,17] | 0 | 1.6 / 1.1 |
| `descending` | `celiac` | [-0.2,-14,-6] | [-2,-140,-60] | 0 | 10 / 3.8 |
| `celiac` | `hepatic_common` | [-0.3,-13,-4] | [-3,-130,-40] | 0 | 3.8 / 2.4 |
| `hepatic_common` | `hepatic_proper` | [-3,-12,-2] | [-30,-120,-20] | 0 | 2.4 / 2 |
| `descending` | `sma` | [-0.2,-14,-6] | [-2,-140,-60] | 0 | 10 / 3.5 |
| `svc_out` | `bcv` | [-4,10,-1.2] | [-40,100,-12] | 0 | 9 / 6.5 |
| `bcv` | `ijv` | [-5,12,0.4] | [-50,120,4] | 0 | 6.5 / 6 |
| `bcv` | `subclavian_v` | [-5,12,0.4] | [-50,120,4] | 0 | 6.5 / 5.5 |
| `subclavian_v` | `ejv` | [-11,10,1.1] | [-110,100,11] | 0 | 5.5 / 2.2 |
| `subclavian_v` | `axillary_v` | [-11,10,1.1] | [-110,100,11] | 0 | 5.5 / 4.8 |
| `axillary_v` | `brachial_v_a` | [-10.2,3,2] | [-102,30,20] | 0 | 4.8 / 2.2 |
| `brachial_v_a` | `radial_v_a` | [-10.7,-14,2.5] | [-107,-140,25] | 0 | 2.2 / 1.3 |
| `brachial_v_a` | `ulnar_v_a` | [-10.7,-14,2.5] | [-107,-140,25] | 0 | 2.2 / 1.3 |
| `axillary_v` | `brachial_v_b` | [-10.2,3,2] | [-102,30,20] | 0 | 4.8 / 2.2 |
| `brachial_v_b` | `radial_v_b` | [-9.9,-14,2.5] | [-99,-140,25] | 0 | 2.2 / 1.3 |
| `brachial_v_b` | `ulnar_v_b` | [-9.9,-14,2.5] | [-99,-140,25] | 0 | 2.2 / 1.3 |
| `axillary_v` | `basilic` | [-10.2,3,2] | [-102,30,20] | 0 | 4.8 / 2.5 |
| `axillary_v` | `cephalic` | [-10.2,3,2] | [-102,30,20] | 0 | 4.8 / 2.4 |
| `arch_out` | `lcca` | [-2,10,-2] | [-20,100,-20] | 0 | 9 / 3.6 |
| `arch_out` | `lsubclavian` | [-2,10,-2] | [-20,100,-20] | 0 | 9 / 4.8 |
| `celiac` | `splenic_a` | [-0.3,-13,-4] | [-3,-130,-40] | 0 | 3.8 / 2.4 |
| `celiac` | `left_gastric` | [-0.3,-13,-4] | [-3,-130,-40] | 0 | 3.8 / 1.7 |
| `hepatic_common` | `gastroduodenal` | [-3,-12,-2] | [-30,-120,-20] | 0 | 2.4 / 1.6 |
| `descending` | `renal_right_a` | [-0.2,-14,-6] | [-2,-140,-60] | 0 | 10 / 3.2 |
| `descending` | `renal_left_a` | [-0.2,-14,-6] | [-2,-140,-60] | 0 | 10 / 3.2 |

### Nodos compartidos por coordenada, incluidos los enlaces implícitos

Se compararon todos los puntos de vasos, nervios y conductos B en el mismo marco. Los índices entre corchetes empiezan en 0. Los 49 nodos de esta tabla incluyen las coincidencias de la tabla anterior. Una coincidencia permite buscar candidatos para un empalme. El sistema, el tipo de tejido y el sentido deben concordar antes de conectar luces. En particular, en [−1,−8,1] cm coinciden arteria y conducto biliar, que deben conservar luces separadas.

| Punto tronco cm | Punto tronco mm | id e índice de cada punto |
| --- | --- | --- |
| [-1,9,-3] | [-10,90,-30] | `ascending_aorta[2]`, `aortic_arch[0]`, `arch_out[0]` |
| [0,5.7,-2.2] | [0,57,-22] | `pulmonary_trunk[2]`, `rpa[0]`, `lpa[0]` |
| [1.1,2.5,0] | [11,25,0] | `left_main[1]`, `lad[0]`, `circumflex[0]` |
| [-4,-5,-2] | [-40,-50,-20] | `ivc_intrathoracic[0]`, `retro_ivc[2]`, `rhv[0]`, `mhv[0]`, `lhv[0]`, `accessory_hv[0]`, `caudate_hv[0]` |
| [-4,8.9,-1.6] | [-40,89,-16] | `svc_intrathoracic[0]`, `svc_out[0]` |
| [-2,-13,-2] | [-20,-130,-20] | `portal[0]`, `splenic[1]`, `smv[1]` |
| [-4,-10,0] | [-40,-100,0] | `portal[1]`, `rpv[0]`, `lpv[0]`, `pv_I[0]` |
| [-6,-8,0] | [-60,-80,0] | `rpv[1]`, `rpv_ant[0]`, `rpv_post[0]` |
| [-1,-8,1.5] | [-10,-80,15] | `lpv[2]`, `pv_II[0]`, `pv_III[0]`, `pv_IVa[0]`, `pv_IVb[0]` |
| [-6,-8,2] | [-60,-80,20] | `rpv_ant[1]`, `pv_V[0]`, `pv_VIII[0]` |
| [-7,-8,-2] | [-70,-80,-20] | `rpv_post[1]`, `pv_VI[0]`, `pv_VII[0]` |
| [-4,-10,-0.5] | [-40,-100,-5] | `ha_r[0]`, `ha_l[0]`, `hepatic_proper[1]` |
| [-6,-8,0.4] | [-60,-80,4] | `ha_r[1]`, `ha_V[0]`, `ha_VI[0]`, `ha_VII[0]`, `ha_VIII[0]` |
| [-1,-8,1] | [-10,-80,10] | `ha_l[1]`, `ha_I[0]`, `ha_II[0]`, `ha_III[0]`, `ha_IVa[0]`, `ha_IVb[0]`, `left_hepatic_duct[0]` |
| [-4,-9,0.8] | [-40,-90,8] | `common_hepatic_duct[0]`, `bd_I[1]`, `bd_II[1]`, `bd_III[1]`, `bd_IVa[1]`, `bd_IVb[1]`, `bd_V[1]`, `bd_VI[1]`, `bd_VII[1]`, `bd_VIII[1]`, `right_hepatic_duct[1]`, `left_hepatic_duct[1]` |
| [-4,-11,0.8] | [-40,-110,8] | `common_hepatic_duct[1]`, `cbd[0]`, `cystic[1]` |
| [-5,-11,2.5] | [-50,-110,25] | `gallbladder[0]`, `gallbladder_fundus[1]` |
| [-4.8,-10,2] | [-48,-100,20] | `gallbladder[1]`, `gallbladder_neck[0]` |
| [-4.3,-9,1.5] | [-43,-90,15] | `gallbladder[2]`, `cystic[0]`, `gallbladder_neck[1]` |
| [-6.5,15,-0.9] | [-65,150,-9] | `root_C5[1]`, `upper[0]` |
| [-6.5,13.9,-0.9] | [-65,139,-9] | `root_C7[1]`, `middle[0]` |
| [-6.5,13.35,-0.9] | [-65,133.5,-9] | `root_C8[1]`, `lower[0]` |
| [-7.6,13,-0.6] | [-76,130,-6] | `upper[1]`, `upper_ant[0]`, `upper_post[0]` |
| [-8,12.8,-0.8] | [-80,128,-8] | `middle[1]`, `middle_ant[0]`, `middle_post[0]` |
| [-8.3,12.4,-1] | [-83,124,-10] | `lower[1]`, `lower_ant[0]`, `lower_post[0]` |
| [-10,11,0.4] | [-100,110,4] | `upper_ant[1]`, `middle_ant[1]`, `lower_ant[1]`, `lat_cord[0]`, `med_cord[0]` |
| [-10,11,-0.8] | [-100,110,-8] | `upper_post[1]`, `middle_post[1]`, `lower_post[1]`, `post_cord[0]` |
| [-11.5,9,1.3] | [-115,90,13] | `lat_cord[1]`, `median[0]`, `musculocut[0]` |
| [-10.6,9,1.2] | [-106,90,12] | `med_cord[1]`, `ulnar[0]` |
| [-10.9,9,-0.4] | [-109,90,-4] | `post_cord[1]`, `radial[0]`, `axillary_n[0]` |
| [-2,10,-2] | [-20,100,-20] | `arch_out[1]`, `bct[0]`, `lcca[0]`, `lsubclavian[0]` |
| [-3.6,13,-1] | [-36,130,-10] | `bct[1]`, `cca[0]`, `subclavian_a[0]`, `vertebral[0]`, `thyrocervical[0]` |
| [-3.5,22,-1] | [-35,220,-10] | `cca[2]`, `ica[0]`, `eca[0]` |
| [-11,10,-0.2] | [-110,100,-2] | `subclavian_a[2]`, `axillary_a[0]` |
| [-11,4,1.3] | [-110,40,13] | `axillary_a[2]`, `brachial[0]`, `profunda[0]` |
| [-11.6,-14,2] | [-116,-140,20] | `brachial[2]`, `radial_a[0]`, `ulnar_a[0]` |
| [-14.8,-36,1.7] | [-148,-360,17] | `radial_a[3]`, `palmar_superficial[2]`, `palmar_deep[0]` |
| [-11.3,-36,1.7] | [-113,-360,17] | `ulnar_a[3]`, `palmar_superficial[0]`, `palmar_deep[2]` |
| [-0.2,-14,-6] | [-2,-140,-60] | `descending[2]`, `celiac[0]`, `sma[0]`, `renal_right_a[0]`, `renal_left_a[0]` |
| [-0.3,-13,-4] | [-3,-130,-40] | `celiac[1]`, `hepatic_common[0]`, `splenic_a[0]`, `left_gastric[0]` |
| [-3,-12,-2] | [-30,-120,-20] | `hepatic_common[1]`, `hepatic_proper[0]`, `gastroduodenal[0]` |
| [-4,10,-1.2] | [-40,100,-12] | `svc_out[1]`, `bcv[0]` |
| [-5,12,0.4] | [-50,120,4] | `bcv[1]`, `ijv[0]`, `subclavian_v[0]` |
| [-11,10,1.1] | [-110,100,11] | `subclavian_v[2]`, `ejv[0]`, `axillary_v[0]` |
| [-10.2,3,2] | [-102,30,20] | `axillary_v[2]`, `brachial_v_a[0]`, `brachial_v_b[0]`, `basilic[0]`, `cephalic[0]` |
| [-10.7,-14,2.5] | [-107,-140,25] | `brachial_v_a[2]`, `radial_v_a[0]`, `ulnar_v_a[0]` |
| [-9.9,-14,2.5] | [-99,-140,25] | `brachial_v_b[2]`, `radial_v_b[0]`, `ulnar_v_b[0]` |
| [-9.3,-14,3.5] | [-93,-140,35] | `basilic[2]`, `median_cubital[2]` |
| [-16.7,-14,3.5] | [-167,-140,35] | `cephalic[3]`, `median_cubital[0]` |

### Mallas cardíacas A · coordenadas reales del GLB

El GLB de trabajo contiene 18 nodos con el mismo nombre que sus mallas. Los valores de posición ya están expresados en cm en este activo derivado. Los campos min, max y center corresponden al manifiesto en cm. La columna final muestra la longitud de la caja por eje en mm. Las etiquetas clínicas identifican el conjunto geométrico de cada nodo.

| id | assetMeshId | Estructura | Vértices | Triángulos | min cm | max cm | center cm | Extensión XYZ mm |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hra_desc_aorta` | `desc_aorta` | Aorta descendente | 2546 | 4984 | [-1.115,-7.435,-7.455] | [0.71,6.915,-5] | [-0.2025,-0.26,-6.2275] | [18.25,143.5,24.55] |
| `hra_la` | `la` | Aurícula izquierda | 16967 | 33946 | [-4.71,-1.945,-5.105] | [2.585,5.27,-0.405] | [-1.0625,1.6625,-2.755] | [72.95,72.15,47] |
| `hra_ra` | `ra` | Aurícula derecha | 24068 | 48186 | [-5.845,-4.3,-3.305] | [-0.63,5.28,2.98] | [-3.2375,0.49,-0.1625] | [52.15,95.8,62.85] |
| `hra_pulmonary_veins` | `pulmonary_veins` | Venas pulmonares agrupadas | 4895 | 9806 | [-5.37,0.015,-6.035] | [3.22,5.795,-2.105] | [-1.075,2.905,-4.07] | [85.9,57.8,39.3] |
| `hra_svc` | `svc` | Vena cava superior | 5636 | 11222 | [-5.435,2.325,-3.135] | [-2.645,9.005,-0.075] | [-4.04,5.665,-1.605] | [27.9,66.8,30.6] |
| `hra_ivc` | `ivc` | Vena cava inferior y ramificaciones del activo | 6344 | 12438 | [-12.69,-15.155,-5.645] | [-1.73,-1.875,5.53] | [-7.21,-8.515,-0.0575] | [109.6,132.8,111.75] |
| `hra_pulmonary` | `pulmonary` | Tronco y árbol pulmonar agrupado | 6204 | 12436 | [-4.035,2.895,-6.37] | [4.23,6.75,1.27] | [0.0975,4.8225,-2.55] | [82.65,38.55,76.4] |
| `hra_aorta` | `aorta` | Aorta proximal y arco | 3336 | 6341 | [-3.04,2.405,-6.145] | [0.875,10.905,0.37] | [-1.0825,6.655,-2.8875] | [39.15,85,65.15] |
| `hra_lv` | `lv` | Ventrículo izquierdo | 4677 | 9350 | [-1.045,-5.01,-4.085] | [6.59,2.67,5.175] | [2.7725,-1.17,0.545] | [76.35,76.8,92.6] |
| `hra_rv` | `rv` | Ventrículo derecho | 13761 | 27622 | [-3.89,-5.265,-1.115] | [4.42,4.505,5.42] | [0.265,-0.38,2.1525] | [83.1,97.7,65.35] |
| `hra_septum` | `septum` | Septo interventricular | 4039 | 8074 | [-0.835,-4.9,-1.925] | [4.35,2.35,4.75] | [1.7575,-1.275,1.4125] | [51.85,72.5,66.75] |
| `hra_papillary` | `papillary` | Papilares agrupados | 1059 | 2015 | [-0.765,-4.46,-1.255] | [4.51,0.76,4.935] | [1.8725,-1.85,1.84] | [52.75,52.2,61.9] |
| `hra_coronaries` | `coronaries` | Coronarias agrupadas | 23898 | 47163 | [-4.28,-5.105,-4.105] | [4.95,3.4,5.12] | [0.335,-0.8525,0.5075] | [92.3,85.05,92.25] |
| `hra_cardiac_veins` | `cardiac_veins` | Venas cardíacas agrupadas | 2759 | 5409 | [-4.15,-5.23,-4.34] | [6.415,3.96,5.105] | [1.1325,-0.635,0.3825] | [105.65,91.9,94.45] |
| `hra_tricuspid` | `tricuspid` | Válvula tricúspide | 6245 | 12490 | [-3.935,-3.915,-0.91] | [-0.165,0.705,2.85] | [-2.05,-1.605,0.97] | [37.7,46.2,37.6] |
| `hra_pulmonary_valve` | `pulmonary_valve` | Válvula pulmonar | 6644 | 13288 | [-1.065,2.04,-0.525] | [1.51,4.46,1.78] | [0.2225,3.25,0.6275] | [25.75,24.2,23.05] |
| `hra_mitral` | `mitral` | Válvula mitral | 3234 | 6468 | [-1.065,-1.945,-3.955] | [2.595,2.16,-0.91] | [0.765,0.1075,-2.4325] | [36.6,41.05,30.45] |
| `hra_aortic_valve` | `aortic_valve` | Válvula aórtica | 1372 | 2680 | [-2.05,1.05,-1.81] | [0.415,3.595,0.335] | [-0.8175,2.3225,-0.7375] | [24.65,25.45,21.45] |

Total de 137684 vértices y 273918 triángulos. El centro aproximado del corazón [0.5,−0.5,0.5] cm del encargo es una referencia inicial. Cada nodo tiene su propia caja. En particular, `hra_ivc` ocupa una región amplia por sus ramificaciones. Un punto medio de caja no identifica un ostium.

### Pares de vértices de uniones.json verificados en el GLB

Los números de vértice son índices locales de POSITION con base cero. Las etiquetas del archivo de pares usan la nomenclatura de procedencia. La tabla las traduce a los ID cargables y vuelve a calcular la norma de la diferencia en las posiciones Float32. El contacto de un par de vértices no demuestra por sí solo continuidad de un anillo.

| Origen y destino del registro | Malla e índice A | XYZ A cm | Malla e índice B | XYZ B cm | Brecha cm | Brecha mm |
| --- | --- | --- | --- | --- | --- | --- |
| aortic_valve → ascending_aorta | `hra_aortic_valve[154]` | `[-1.0049999952316284,3.2200000286102295,-0.03500000014901161]` | `hra_aorta[839]` | `[-1.0049999952316284,3.2200000286102295,-0.03500000014901161]` | 0 | 0 |
| pulmonary_valve → pulmonary_trunk | `hra_pulmonary_valve[4467]` | `[-0.25,2.940000057220459,-0.2800000011920929]` | `hra_pulmonary[441]` | `[-0.24500000476837158,2.944999933242798,-0.2800000011920929]` | 0.007070976775175128 | 0.0707097678 |
| right_cardiac_atrium → superior_vena_cava | `hra_ra[15349]` | `[-3.065000057220459,4.465000152587891,-1.840000033378601]` | `hra_svc[5065]` | `[-3.065000057220459,4.465000152587891,-1.850000023841858]` | 0.009999990463256836 | 0.0999999046 |
| right_cardiac_atrium → inferior_vena_cava_a | `hra_ra[11102]` | `[-2.7950000762939453,-2.115000009536743,-3.184999942779541]` | `hra_ivc[2240]` | `[-2.7950000762939453,-2.119999885559082,-3.180000066757202]` | 0.00707089248097567 | 0.0707089248 |
| left_cardiac_atrium → pulmonary_vein | `hra_la[12072]` | `[1.5449999570846558,2.869999885559082,-4.835000038146973]` | `hra_pulmonary_veins[1121]` | `[1.5449999570846558,2.869999885559082,-4.835000038146973]` | 0 | 0 |

### Tórax e hígado de referencia en el mismo marco

Activos de `plataforma/laboratorios/15-registro-motores/` registrados mediante escala 0.90 y traslación [−0.35,+4.45,−1.65] cm ([−3.5,+44.5,−16.5] mm) respecto al contorno cardíaco de origen. Los valores binarios ya incluyen el registro. La cuantización int16 usa un paso de 0.005 cm (0.05 mm). Se incluyen tanto las cajas publicadas como los extremos leídos. El prefijo `thorax_` distingue estas mallas en las tablas de cortes.

| ID externo | Vértices | Triángulos | min → max manifiesto cm | min → max decodificados cm | min → max decodificados mm |
| --- | --- | --- | --- | --- | --- |
| `thorax_sternum` | 2635 | 5300 | [-3.509,-4.909,1.705] → [2.104,10.605,7.906] | [-3.51,-4.91,1.705] → [2.105,10.605,7.905] | [-35.1,-49.1,17.05] → [21.05,106.05,79.05] |
| `thorax_costal_cartilage` | 5091 | 10396 | [-12.964,-13.181,0.972] → [10.308,10.577,9.097] | [-12.965,-13.18,0.97] → [10.31,10.575,9.095] | [-129.65,-131.8,9.7] → [103.1,105.75,90.95] |
| `thorax_ribs` | 13622 | 28011 | [-15.671,-13.164,-11.039] → [13.307,15.316,7.786] | [-15.67,-13.165,-11.04] → [13.305,15.315,7.785] | [-156.7,-131.65,-110.4] → [133.05,153.15,77.85] |
| `thorax_liver` | 5879 | 11846 | [-15.145,-19.726,-10.358] → [8.639,-0.84,6.176] | [-15.145,-19.725,-10.36] → [8.64,-0.84,6.175] | [-151.45,-197.25,-103.6] → [86.4,-8.4,61.75] |

El encargo situaba el lóbulo derecho entre X −10 y −3 cm, el izquierdo entre −3 y +1.5 cm, Y entre −11 y −5 cm y Z entre −4 y +5.5 cm. El archivo hepático de referencia rebasa esos límites. Conservar la caja completa. El objeto externo es un contorno de hígado, separado de las nueve aproximaciones segmentarias. No existe en el paquete una partición por vértice del contorno de referencia.

### Distancias en la región supraclavicular

Separación mínima entre las superficies trianguladas de `pleural_dome` y los perfiles indicados en posición de reposo. Se verificaron intersecciones de aristas con caras, proyecciones de vértices sobre caras y pares de aristas. Un valor cero significa contacto o penetración geométrica. La cúpula y la subclavia se intersectan en B. Estas distancias describen el modelo y carecen de valor para guiar procedimientos.

| id frente a pleural_dome | Distancia cm | Distancia mm |
| --- | --- | --- |
| `subclavian_a` | 0 | 0 |
| `root_C5` | 2.963775 | 29.637747 |
| `root_C6` | 2.405715 | 24.05715 |
| `root_C7` | 1.843354 | 18.433542 |
| `root_C8` | 1.272717 | 12.727175 |
| `root_T1` | 0.686842 | 6.86842 |
| `upper` | 0.924032 | 9.240318 |
| `middle` | 0.69388 | 6.9388 |
| `lower` | 0.386359 | 3.863595 |
| `upper_ant` | 0.808894 | 8.088942 |
| `upper_post` | 0.657097 | 6.570971 |
| `middle_ant` | 0.722878 | 7.228779 |
| `middle_post` | 0.64982 | 6.498204 |
| `lower_ant` | 0.479641 | 4.796406 |
| `lower_post` | 0.472993 | 4.72993 |
| `lat_cord` | 2.500269 | 25.00269 |
| `med_cord` | 2.471046 | 24.710457 |
| `post_cord` | 1.862399 | 18.623987 |

### Continuidad pendiente al combinar geometrías

La aorta paramétrica termina su arco en [−0.2,6.9,−6.2] cm y el perfil abdominal comienza en [−0.2,−7.4,−6.2] cm. Son 14.3 cm (143 mm) entre esos dos extremos. La porción torácica reside en `hra_desc_aorta`. El perfil `arch_out` comparte punto con `ascending_aorta` y `aortic_arch`. La VCS intratorácica comparte el punto inicial con `svc_out`. La VCI retrohepática termina donde se inicia `ivc_intrathoracic`. Estas coincidencias se observan aunque falte un padre declarado.

Los vasos pulmonares derechos e izquierdos B y los orígenes coronarios carecen de soldadura a los ostia del GLB. La malla `hra_pulmonary_veins` agrupa las venas. Las líneas `rhv`, `mhv`, `lhv`, `accessory_hv` y `caudate_hv` convergen en un único punto de la VCI [−4,−5,−2] cm. Las variantes de orificios separados y el foramen diafragmático a nivel T8 no están individualizados.

El generador asigna `vertebral` y `thyrocervical` al extremo braquiocefálico y `profunda` al extremo axilar. Las raíces C6 y T1 quedan sin enlace declarado a los troncos, el mediano deriva de un solo fascículo y las divisiones anteriores comparten un punto común. La mediana cubital sí comparte dos puntos intermedios con cefálica y basílica. El modelo concentra en la misma coordenada las dos braquiales, la basílica y la cefálica al llegar a la axilar.

## SECCIÓN 3 · Propiedades ecográficas por estructura

Todos los parámetros acústicos y Doppler son B, también para las entradas con geometría A. Los valores están reproducidos tal como se almacenaron. `echogenicity` y `wallEchogenicity` son intensidades relativas de 0 a 1. `acousticImpedance` se expresa en MRayl. En las tablas, 1 significa verdadero y 0 falso. Las siguientes columnas describen cada registro de manera independiente.

| Columna | Clave literal | Interpretación |
| --- | --- | --- |
| Eco | `echogenicity` | Intensidad del tejido |
| Pared | `wallEchogenicity` | Intensidad de la interfaz |
| Z | `acousticImpedance` | Impedancia acústica en MRayl |
| Luz | `hollowLumen` | Luz hueca en el constructor |
| Sombra | `acousticShadow` | Sombra posterior señalada |
| Aire | `isAirArtifact` | Artefacto de aire señalado |
| Comp | `compressibleVein` | Vena marcada como compresible |
| Pulso | `pulsatileArtery` | Arteria marcada como pulsátil |
| Nervio | `isNerve` | Nervio |
| Tendón | `isTendon` | Tendón |

Cada vector es `dopplerFlowDir.vector` en el marco de la estructura. `peakVelocityCmS` está en cm/s y el equivalente en mm/s se obtiene multiplicando por diez. `pattern` identifica el patrón programado. Un vector [0,0,0] y una velocidad cero significan que falta un perfil de flujo. En perfiles con velocidad positiva se verificó norma unitaria. Las etiquetas de flujo no contienen muestras temporales.

### Brazo derecho, codo, antebrazo, muñeca y mano

| id | Eco | Pared | Z | Luz | Sombra | Aire | Comp | Pulso | Nervio | Tendón | vector [x,y,z] | Pico cm/s | Pico mm/s | pattern |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `skin` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `subcutis` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `brachial_fascia` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `antebrachial_fascia` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `cephalic_sheath` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `basilic_sheath` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `bicipital_aponeurosis` | 0.8 | 0.65 | 1.8 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | `[0,0,0]` | 0 | 0 | none |
| `cubital_tunnel` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `flexor_retinaculum` | 0.8 | 0.65 | 1.8 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | `[0,0,0]` | 0 | 0 | none |
| `guyon` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `humerus` | 0.95 | 0.65 | 7.8 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `radius` | 0.95 | 0.65 | 7.8 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ulna` | 0.95 | 0.65 | 7.8 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `carpus` | 0.95 | 0.65 | 7.8 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `joint_cartilage` | 0.25 | 0.65 | 2.1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `tfcc` | 0.25 | 0.65 | 2.1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `interosseous` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `biceps_long` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `biceps_short` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `brachialis` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `triceps_long` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `triceps_lateral` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `triceps_medial` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `brachioradialis` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `pronator_teres` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `pronator_quadratus` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `fds` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `fdp` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `fpl` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `fcr` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `fcu` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `palmaris` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `edc` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ecrl` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ecrb` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ecu` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `supinator` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `thenar` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hypothenar` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `biceps_tendon` | 0.8 | 0.65 | 1.8 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | `[0,0,0]` | 0 | 0 | none |

### Hombro, axila y cintura escapular

| id | Eco | Pared | Z | Luz | Sombra | Aire | Comp | Pulso | Nervio | Tendón | vector [x,y,z] | Pico cm/s | Pico mm/s | pattern |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `clavipectoral` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `clavicle` | 0.95 | 0.65 | 7.8 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `scapula` | 0.95 | 0.65 | 7.8 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `labrum` | 0.25 | 0.65 | 2.1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `deltoid` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `pec_major` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `pec_minor` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `subscapularis` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `supraspinatus` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `infraspinatus` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `teres_minor` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `teres_major` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `latissimus` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `coracobrachialis` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |

### Cuello derecho, plexo y ramas terminales

| id | Eco | Pared | Z | Luz | Sombra | Aire | Comp | Pulso | Nervio | Tendón | vector [x,y,z] | Pico cm/s | Pico mm/s | pattern |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `platysma` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `cervical_fascia` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `carotid_sheath` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `scm_sternal` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `scm_clavicular` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `scalene_ant` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `scalene_mid` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `scalene_post` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `omohyoid` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `infrahyoid` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `thyroid` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `trachea` | 0.25 | 0.65 | 2.1 | 1 | 1 | 1 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `esophagus` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `pleural_dome` | 0.85 | 0.65 | 0.0004 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `vagus` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `phrenic` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `c4` | 0.95 | 0.65 | 7.8 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `c5` | 0.95 | 0.65 | 7.8 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `c6` | 0.95 | 0.65 | 7.8 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `c7` | 0.95 | 0.65 | 7.8 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `first_rib` | 0.95 | 0.65 | 7.8 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `root_C5` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `root_C6` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `root_C7` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `root_C8` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `root_T1` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `upper` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `middle` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `lower` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `upper_ant` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `upper_post` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `middle_ant` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `middle_post` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `lower_ant` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `lower_post` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `lat_cord` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `med_cord` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `post_cord` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `median` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ulnar` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `radial` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `axillary_n` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |
| `musculocut` | 0.58 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | `[0,0,0]` | 0 | 0 | none |

### Corazón, grandes vasos, pericardio y diafragma

| id | Eco | Pared | Z | Luz | Sombra | Aire | Comp | Pulso | Nervio | Tendón | vector [x,y,z] | Pico cm/s | Pico mm/s | pattern |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hra_desc_aorta` | 0.05 | 0.65 | 1.61 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_la` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_ra` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_pulmonary_veins` | 0.05 | 0.65 | 1.61 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_svc` | 0.05 | 0.65 | 1.61 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_ivc` | 0.05 | 0.65 | 1.61 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_pulmonary` | 0.05 | 0.65 | 1.61 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_aorta` | 0.05 | 0.65 | 1.61 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_lv` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_rv` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_septum` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_papillary` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_coronaries` | 0.05 | 0.65 | 1.61 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_cardiac_veins` | 0.05 | 0.65 | 1.61 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_tricuspid` | 0.8 | 0.65 | 1.8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_pulmonary_valve` | 0.8 | 0.65 | 1.8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_mitral` | 0.8 | 0.65 | 1.8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `hra_aortic_valve` | 0.8 | 0.65 | 1.8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `pericardium` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `diaphragm` | 0.5 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `central_tendon` | 0.8 | 0.65 | 1.8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ascending_aorta` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.02822225044448677,0.9454453898903071,-0.3245558801115979]` | 65 | 650 | pulsatile |
| `aortic_arch` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.20459086771502577,-0.5370510277519426,-0.8183634708601031]` | 65 | 650 | pulsatile |
| `pulmonary_trunk` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.05415303610738823,0.6498364332886588,-0.7581425055034353]` | 65 | 650 | pulsatile |
| `rpa` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.9443843292997713,-0.11804804116247142,-0.30692490702242564]` | 65 | 650 | pulsatile |
| `lpa` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.9443843292997713,-0.11804804116247142,-0.30692490702242564]` | 65 | 650 | pulsatile |
| `right_sup_pv` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[0.7446524944739025,-0.6475239082381762,0.16188097705954405]` | 22 | 220 | monophasic |
| `right_inf_pv` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[0.883961808327701,0.07686624420240877,0.46119746521445276]` | 22 | 220 | monophasic |
| `left_sup_pv` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0.5430827910876639,-0.8355119862887137,0.08355119862887145]` | 22 | 220 | monophasic |
| `left_inf_pv` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0.7348034446274879,-0,0.6782801027330658]` | 22 | 220 | monophasic |
| `coronary_sinus` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0.9768049410826111,-0.032560164702753705,0.21164107056789908]` | 22 | 220 | monophasic |
| `left_main` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.7814038010603267,-0.27907278609297376,0.5581455721859475]` | 65 | 650 | pulsatile |
| `lad` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.12177738993197867,-0.8795033717309572,0.46004791752080837]` | 65 | 650 | pulsatile |
| `circumflex` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.583984690219171,-0.7048091088852064,-0.40274806222011794]` | 65 | 650 | pulsatile |
| `rca` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.3574106770559635,-0.8841211485068572,-0.3009774122576535]` | 65 | 650 | pulsatile |
| `ivc_intrathoracic` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0.31234752377721214,-0.9370425713316364,-0.15617376188860607]` | 22 | 220 | monophasic |
| `svc_intrathoracic` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0.07223936438307697,0.9932912602673085,-0.09029920547884623]` | 22 | 220 | monophasic |
| `rv_inf` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `moderator` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `papillary_al` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `papillary_pm` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `chordae_mitral_a` | 0.8 | 0.65 | 1.8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `chordae_mitral_p` | 0.8 | 0.65 | 1.8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `chordae_tricuspid` | 0.8 | 0.65 | 1.8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `serous_pericardium` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |

### Arterias generales

| id | Eco | Pared | Z | Luz | Sombra | Aire | Comp | Pulso | Nervio | Tendón | vector [x,y,z] | Pico cm/s | Pico mm/s | pattern |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `arch_out` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.5773502691896258,0.5773502691896258,0.5773502691896258]` | 65 | 650 | pulsatile |
| `bct` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.4514661183864803,0.8464989719746505,0.28216632399155017]` | 65 | 650 | pulsatile |
| `cca` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.011110425303554926,0.9999382773199424,0]` | 65 | 650 | pulsatile |
| `ica` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.16222142113076254,0.9733285267845753,-0.16222142113076254]` | 65 | 650 | pulsatile |
| `eca` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.15617376188860607,0.9370425713316364,0.31234752377721214]` | 65 | 650 | pulsatile |
| `subclavian_a` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.9221228546165695,-0.37383358970942004,0.09968895725584535]` | 65 | 650 | pulsatile |
| `vertebral` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.13136936429533155,0.9852702322149869,-0.10947447024610965]` | 65 | 650 | pulsatile |
| `thyrocervical` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.506171068243531,0.7231015260621871,0.47001599194042165]` | 65 | 650 | pulsatile |
| `axillary_a` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0,-0.970142500145332,0.242535625036333]` | 65 | 650 | pulsatile |
| `brachial` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.03328969489741438,-0.9986908469224313,0.038837977380316774]` | 65 | 650 | pulsatile |
| `profunda` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.04499212706658475,-0.9898267954648645,-0.13497638119975425]` | 65 | 650 | pulsatile |
| `radial_a` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.1439267419415187,-0.989496350847941,-0.013493132057017378]` | 65 | 650 | pulsatile |
| `ulnar_a` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.013633828655959667,-0.9998141014370421,-0.013633828655959667]` | 65 | 650 | pulsatile |
| `palmar_superficial` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-1,0,0]` | 65 | 650 | pulsatile |
| `palmar_deep` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[1,0,0]` | 65 | 650 | pulsatile |
| `descending` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0,-0.9995411791453813,0.03028912664076916]` | 65 | 650 | pulsatile |
| `celiac` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.04467670516087702,0.4467670516087703,0.8935341032175406]` | 65 | 650 | pulsatile |
| `hepatic_common` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.7701721722699248,0.28524895269256473,0.5704979053851295]` | 65 | 650 | pulsatile |
| `hepatic_proper` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.3713906763541037,0.7427813527082074,0.5570860145311556]` | 65 | 650 | pulsatile |
| `sma` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.055384877562171135,-0.8307731634325669,0.5538487756217113]` | 65 | 650 | pulsatile |
| `lcca` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.31524416249564025,0.9457324874869207,0.07881104062391006]` | 65 | 650 | pulsatile |
| `lsubclavian` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.9901138386947149,0,0.14026612714841794]` | 65 | 650 | pulsatile |
| `splenic_a` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.9661949778010385,0.18230093920774312,0.18230093920774312]` | 65 | 650 | pulsatile |
| `left_gastric` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.5026090374675883,0.773244673027059,0.3866223365135295]` | 65 | 650 | pulsatile |
| `gastroduodenal` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0,-0.9486832980505138,0.31622776601683794]` | 65 | 650 | pulsatile |
| `renal_right_a` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.945372981626272,0,0.3259906833194042]` | 65 | 650 | pulsatile |
| `renal_left_a` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.9333456062030595,0,0.358979079308869]` | 65 | 650 | pulsatile |

### Venas generales

| id | Eco | Pared | Z | Luz | Sombra | Aire | Comp | Pulso | Nervio | Tendón | vector [x,y,z] | Pico cm/s | Pico mm/s | pattern |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `svc_out` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0,-0.939793423488437,-0.34174306308670455]` | 22 | 220 | monophasic |
| `bcv` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[0.363696483726654,-0.727392967453308,-0.5819143739626463]` | 22 | 220 | monophasic |
| `ijv` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0,-0.9998000599800071,0.01999600119960014]` | 22 | 220 | monophasic |
| `subclavian_v` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[0.9429254593193204,0.31430848643977344,-0.11000797025392073]` | 22 | 220 | monophasic |
| `ejv` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0.3836969732651754,-0.9208727358364209,-0.06906545518773156]` | 22 | 220 | monophasic |
| `axillary_v` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0.11263137907364762,0.9855245668944169,-0.12671030145785359]` | 22 | 220 | monophasic |
| `brachial_v_a` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[0.029386354969211666,0.9991360689531967,-0.029386354969211666]` | 22 | 220 | monophasic |
| `radial_v_a` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[0.24492346274627147,0.9694887067039912,-0.010205144281094654]` | 22 | 220 | monophasic |
| `ulnar_v_a` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0.026305225783864555,0.9995985797868531,-0.010522090313545831]` | 22 | 220 | monophasic |
| `brachial_v_b` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0.017636687351094606,0.9994122832286935,-0.029394478918490983]` | 22 | 220 | monophasic |
| `radial_v_b` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[0.2823533399527425,0.9579845462682335,0.050420239277275444]` | 22 | 220 | monophasic |
| `ulnar_v_b` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[0.015765690235254416,0.9984937148994455,0.05255230078418134]` | 22 | 220 | monophasic |
| `basilic` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0.005710836943935786,0.9993964651887617,-0.03426502166361469]` | 22 | 220 | monophasic |
| `cephalic` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[0.16339130230437432,0.9859819966643278,-0.03380509702849124]` | 22 | 220 | monophasic |
| `median_cubital` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-1,-0,-0]` | 22 | 220 | monophasic |

### Hígado, drenaje, tríada, vesícula y región hepatorrenal

| id | Eco | Pared | Z | Luz | Sombra | Aire | Comp | Pulso | Nervio | Tendón | vector [x,y,z] | Pico cm/s | Pico mm/s | pattern |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `right_lobe` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `left_lobe` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `caudate` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `quadrate` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `seg_I` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `seg_II` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `seg_III` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `seg_IVa` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `seg_IVb` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `seg_V` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `seg_VI` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `seg_VII` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `seg_VIII` | 0.55 | 0.65 | 1.65 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `retro_ivc` | 0.05 | 0.35 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[-0.1414213562373095,-0.9899494936611665,-0]` | 22 | 220 | triphasic |
| `rhv` | 0.05 | 0.35 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0.847998304005088,0.423999152002544,-0.31799936400190804]` | 22 | 220 | triphasic |
| `mhv` | 0.05 | 0.35 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[-0,0.5547001962252291,-0.8320502943378437]` | 22 | 220 | triphasic |
| `lhv` | 0.05 | 0.35 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[-0.8021806287494233,0.4222003309207491,-0.4222003309207491]` | 22 | 220 | triphasic |
| `accessory_hv` | 0.05 | 0.35 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0.6172133998483676,0.7715167498104595,-0.1543033499620919]` | 22 | 220 | triphasic |
| `caudate_hv` | 0.05 | 0.35 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[-0.31622776601683794,0.9486832980505138,-0]` | 22 | 220 | triphasic |
| `portal` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[-0.48507125007266594,0.7276068751089989,0.48507125007266594]` | 22 | 220 | monophasic |
| `splenic` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[0.9805806756909202,-0,-0.19611613513818404]` | 22 | 220 | monophasic |
| `smv` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | `[-0,-1,-0]` | 22 | 220 | monophasic |
| `rpv` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[-0.7071067811865475,0.7071067811865475,0]` | 22 | 220 | monophasic |
| `lpv` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0.7682212795973759,0.5121475197315839,0.3841106397986879]` | 22 | 220 | monophasic |
| `rpv_ant` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,1]` | 22 | 220 | monophasic |
| `rpv_post` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[-0.4472135954999579,0,-0.8944271909999159]` | 22 | 220 | monophasic |
| `pv_I` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0.2672612419124244,0.8017837257372732,-0.5345224838248488]` | 22 | 220 | monophasic |
| `pv_II` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0.6197797868009123,0.7324670207647144,-0.28171808490950556]` | 22 | 220 | monophasic |
| `pv_III` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0.7013343843696721,-0.6375767130633383,-0.31878835653166915]` | 22 | 220 | monophasic |
| `pv_IVa` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[-0.6401843996644798,0.7682212795973759,0]` | 22 | 220 | monophasic |
| `pv_IVb` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[-0.7071067811865475,-0.7071067811865475,0]` | 22 | 220 | monophasic |
| `pv_V` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,-1,0]` | 22 | 220 | monophasic |
| `pv_VI` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,-1,0]` | 22 | 220 | monophasic |
| `pv_VII` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,1,0]` | 22 | 220 | monophasic |
| `pv_VIII` | 0.05 | 0.88 | 1.61 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,1,0]` | 22 | 220 | monophasic |
| `ha_r` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.6738171205292091,0.6738171205292091,0.3032177042381441]` | 65 | 650 | pulsatile |
| `ha_l` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.7682212795973759,0.5121475197315839,0.3841106397986879]` | 65 | 650 | pulsatile |
| `common_hepatic_duct` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `cbd` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `gallbladder` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `cystic` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `falciform` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `teres` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `venosum` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `right_kidney` | 0.4 | 0.65 | 1.7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `morison` | 0.62 | 0.65 | 1.6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ha_I` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.5642764926868786,0.2821382463434393,-0.775880177444458]` | 65 | 650 | pulsatile |
| `bd_I` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ha_II` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.6390921831515396,0.7552907619063648,0.14524822344353172]` | 65 | 650 | pulsatile |
| `bd_II` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ha_III` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0.7296939394873254,-0.6633581268066594,0.16583953170166485]` | 65 | 650 | pulsatile |
| `bd_III` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ha_IVa` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.5771098568247612,0.6925318281897136,0.4328323926185709]` | 65 | 650 | pulsatile |
| `bd_IVa` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ha_IVb` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.6246950475544243,-0.6246950475544243,0.4685212856658182]` | 65 | 650 | pulsatile |
| `bd_IVb` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ha_V` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0,-0.47551703436547405,0.8797065135761271]` | 65 | 650 | pulsatile |
| `bd_V` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ha_VI` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.38858767028940044,-0.38858767028940044,-0.8354634911222109]` | 65 | 650 | pulsatile |
| `bd_VI` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ha_VII` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[-0.36980013081681945,0.4807401700618652,-0.7950702812561617]` | 65 | 650 | pulsatile |
| `bd_VII` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `ha_VIII` | 0.05 | 0.65 | 1.61 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | `[0,0.5749455167129003,0.818191696860666]` | 65 | 650 | pulsatile |
| `bd_VIII` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `right_hepatic_duct` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `left_hepatic_duct` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `gallbladder_fundus` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |
| `gallbladder_neck` | 0.62 | 0.65 | 1.6 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | `[0,0,0]` | 0 | 0 | none |

### Venas hepáticas, sistema portal y tríada

La pared de todas las ramas del grupo portal vale 0.88. La de la VCI retrohepática y las tres suprahepáticas principales, la accesoria y la caudada vale 0.35. Las ramas hepáticas arteriales usan 0.65. La porta recibe las líneas esplénica y mesentérica superior en [−2,−13,−2] cm. La tríada se define con la porta principal, la arteria hepática propia y los conductos. El colédoco arranca en [−4,−11,0.8] cm donde terminan el hepático común y el cístico.

| Conducto vascular | Grupo | Inicio cm | Final cm | Diámetro exterior mm | Diámetro de luz B mm | Pared | Patrón |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `hepatic_proper` | artery | [-3,-12,-2] | [-4,-10,-0.5] | 4 | 3.12 | 0.65 | pulsatile |
| `retro_ivc` | hepatic | [-5,-12,-2] | [-4,-5,-2] | 18 | 14.04 | 0.35 | triphasic |
| `rhv` | hepatic | [-4,-5,-2] | [-8,-7,-0.5] | 7 | 5.46 | 0.35 | triphasic |
| `mhv` | hepatic | [-4,-5,-2] | [-4,-7,1] | 7 | 5.46 | 0.35 | triphasic |
| `lhv` | hepatic | [-4,-5,-2] | [-0.2,-7,0] | 7 | 5.46 | 0.35 | triphasic |
| `accessory_hv` | hepatic | [-4,-5,-2] | [-8,-10,-1] | 3.2 | 2.496 | 0.35 | triphasic |
| `caudate_hv` | hepatic | [-4,-5,-2] | [-3,-8,-2] | 3.2 | 2.496 | 0.35 | triphasic |
| `portal` | portal | [-2,-13,-2] | [-4,-10,0] | 11.6 | 9.048 | 0.88 | monophasic |
| `splenic` | vein | [3,-13,-3] | [-2,-13,-2] | 8 | 6.24 | 0.65 | monophasic |
| `smv` | vein | [-2,-17,-2] | [-2,-13,-2] | 9 | 7.02 | 0.65 | monophasic |
| `rpv` | portal | [-4,-10,0] | [-6,-8,0] | 8 | 6.24 | 0.88 | monophasic |
| `lpv` | portal | [-4,-10,0] | [-1,-8,1.5] | 6.8 | 5.304 | 0.88 | monophasic |
| `rpv_ant` | portal | [-6,-8,0] | [-6,-8,2] | 5.4 | 4.212 | 0.88 | monophasic |
| `rpv_post` | portal | [-6,-8,0] | [-7,-8,-2] | 5.4 | 4.212 | 0.88 | monophasic |
| `pv_I` | portal | [-4,-10,0] | [-3,-7,-2] | 3 | 2.34 | 0.88 | monophasic |
| `pv_II` | portal | [-1,-8,1.5] | [0.1,-6.7,1] | 3 | 2.34 | 0.88 | monophasic |
| `pv_III` | portal | [-1,-8,1.5] | [0.1,-9,1] | 3 | 2.34 | 0.88 | monophasic |
| `pv_IVa` | portal | [-1,-8,1.5] | [-2,-6.8,1.5] | 3 | 2.34 | 0.88 | monophasic |
| `pv_IVb` | portal | [-1,-8,1.5] | [-2,-9,1.5] | 3 | 2.34 | 0.88 | monophasic |
| `pv_V` | portal | [-6,-8,2] | [-6,-9,2] | 3 | 2.34 | 0.88 | monophasic |
| `pv_VI` | portal | [-7,-8,-2] | [-7,-9,-2] | 3 | 2.34 | 0.88 | monophasic |
| `pv_VII` | portal | [-7,-8,-2] | [-7,-6.7,-2] | 3 | 2.34 | 0.88 | monophasic |
| `pv_VIII` | portal | [-6,-8,2] | [-6,-6.7,2] | 3 | 2.34 | 0.88 | monophasic |
| `ha_r` | artery | [-4,-10,-0.5] | [-6,-8,0.4] | 3 | 2.34 | 0.65 | pulsatile |
| `ha_l` | artery | [-4,-10,-0.5] | [-1,-8,1] | 3 | 2.34 | 0.65 | pulsatile |

Las intensidades de la luz de los 17 perfiles biliares se deben tratar por separado del valor 0.62 del material 6 asignado a su pared. El generador proporciona superficies y metadatos. No incluye un clasificador de píxeles del lumen. La tráquea activa aire y sombra con material 2. La cúpula pleural tiene material 8 e impedancia 0.0004 MRayl y conserva sus indicadores aire y sombra en falso. Los tendones se marcan por grupo. La categoría 5 por sí sola también incluye válvulas y cuerdas.

### Control de orientación Doppler antes de usar BART

En B se calculó una dirección global por cuerda de extremo a extremo. Para `vein` y `hepatic` el generador invirtió esa cuerda de manera uniforme. Cinco perfiles ya estaban construidos hacia su destino venoso. Aplicar la inversión de signo que se muestra abajo únicamente como corrección propuesta en memoria. Los vectores de las tablas precedentes conservan el dato original. Para un recorrido curvo, la velocidad local se orienta según la tangente de cada tramo, respetando el sentido de flujo.

| id | Destino esperado | Vector del JSON | Propuesta B normalizada |
| --- | --- | --- | --- |
| `retro_ivc` | VCI intratorácica | [-0.1414213562373095,-0.9899494936611665,0] | [0.1414213562373095,0.9899494936611665,0] |
| `ivc_intrathoracic` | Aurícula derecha desde caudal | [-0.31234752377721214,-0.9370425713316364,-0.15617376188860607] | [0.31234752377721214,0.9370425713316364,0.15617376188860607] |
| `svc_intrathoracic` | Aurícula derecha desde craneal | [-0.07223936438307697,0.9932912602673085,-0.09029920547884623] | [0.07223936438307697,-0.9932912602673085,0.09029920547884623] |
| `splenic` | Confluencia portal | [0.9805806756909202,0,-0.19611613513818404] | [-0.9805806756909202,0,0.19611613513818404] |
| `smv` | Confluencia portal | [0,-1,0] | [0,1,0] |

Con el haz unitario dirigido desde la sonda al tejido, el producto escalar de la velocidad y el haz da la componente axial. En la convención BART sin inversión de mapa, un producto negativo representa aproximación en rojo y uno positivo, alejamiento en azul. Con producto cero no hay componente axial. La VJI lleva el indicador de compresibilidad. La distensión por Valsalva y la respuesta a la carga requieren un modelo adicional. Los valores sintéticos de 22 y 65 cm/s y las etiquetas mono, tri o pulsátil no constituyen una evaluación VExUS. Referencias de orientación y drenaje. [Anatomía vascular ecográfica](https://pmc.ncbi.nlm.nih.gov/articles/PMC3478706/) · [Doppler y VExUS](https://pmc.ncbi.nlm.nih.gov/articles/PMC11576717/).

## SECCIÓN 4 · Cortes y relaciones espaciales

Los 12 cortes B de `data/ultrasound-cross-sections.json` son transversales de Y constante. Cada plano usa normal [0,1,0], lateral [1,0,0], profundidad [0,0,−1], ancho 12 cm (120 mm), Doppler habilitado con convención BART y modelo de compresión `qualitative`. El eje u parte del centro de la cara de la sonda y crece hacia +X. El eje d crece hacia el dorso. Se obtiene el punto 3D con origen + u por lateral + d por dirección de profundidad. En brazo u negativo es radial y positivo cubital. En tronco un u negativo apunta a la derecha del paciente. A la derecha de la línea media, u positivo apunta hacia medial hasta cruzar X = 0.

Se compararon directamente los triángulos de reposo con el plano y su campo. En los 12 planos originales cruzan 34 de 37 objetivos. Diez planos contienen todos sus objetivos. Las tablas de las dos variantes oblicuas se identifican por separado. El criterio exige intersección física con el campo, aunque solo atraviese una pared. Una estructura puede cumplirlo y permanecer oculta en B-mode por atenuación, sombra o prioridad de otra superficie.

| Corte | Nombre | frame | originCm | Origen mm | Fondo cm / mm | Compresión | Objetivos en campo | targets originales |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `wrist` | Muñeca | arm | [0,-11,5.5] | [0,-110,55] | 8 / 80 | Sí | 3/3 | `radial_a`, `ulnar_a`, `median` |
| `forearm` | Antebrazo | arm | [0,-2,5.5] | [0,-20,55] | 8 / 80 | Sí | 3/3 | `radius`, `ulna`, `radial_a` |
| `elbow` | Codo | arm | [0,7,5.7] | [0,70,57] | 8 / 80 | Sí | 3/3 | `brachial`, `median`, `biceps_tendon` |
| `arm` | Brazo medio | arm | [0,18.5,5.7] | [0,185,57] | 9 / 90 | Sí | 3/3 | `brachial`, `humerus`, `biceps_long` |
| `axilla` | Axila | arm | [0,27,5.7] | [0,270,57] | 10 / 100 | Sí | 3/3 | `axillary_a`, `axillary_v`, `pec_major` |
| `interscalene` | Interescalénico | trunk | [-6,17,4] | [-60,170,40] | 9 / 90 | No | 3/3 | `scalene_ant`, `scalene_mid`, `root_C5` |
| `supraclavicular` | Supraclavicular | trunk | [-8,12.8,4] | [-80,128,40] | 10 / 100 | No | 1/3 | `subclavian_a`, `upper`, `pleural_dome` |
| `infraclavicular` | Infraclavicular | trunk | [-11,10,4] | [-110,100,40] | 9 / 90 | No | 3/3 | `axillary_a`, `lat_cord`, `post_cord` |
| `jugular` | Yugular derecha | trunk | [-4,17,4] | [-40,170,40] | 9 / 90 | Sí | 3/3 | `cca`, `ijv`, `vagus` |
| `hepatic` | Confluencia hepática | trunk | [-5,-7,6] | [-50,-70,60] | 13 / 130 | No | 4/4 | `retro_ivc`, `rhv`, `mhv`, `lhv` |
| `portal` | Bifurcación portal | trunk | [-4,-9.8,6] | [-40,-98,60] | 13 / 130 | No | 3/3 | `rpv`, `lpv`, `portal` |
| `ruq` | Hepatorrenal derecha | trunk | [-8,-10.5,6] | [-80,-105,60] | 13 / 130 | No | 2/3 | `right_lobe`, `right_kidney`, `morison` |

### Referencia para las profundidades

**Piel del brazo.** Para cada u se intersecta la cara volar del anillo de 24 lados de `skin` en el mismo rayo que el punto medido. A u = 0, Z de piel es 5.6 cm (56 mm). Los orígenes Z = 5.5 y 5.7 cm difieren en 1 mm de la piel central y la curvatura modifica la diferencia lateralmente.

**Abdomen.** La columna de piel se calcula como estimación B a partir de la envolvente torácica del laboratorio 15. Se aplica R = 15.8 × (1 − 0.10 × max(0,(abs(y) − 10) / 8)) en cm. La superficie anterior es Z = 9.1 × max(0,1 − (abs(x) / R)^2.8)^(1 / 2.8) cm. Se mide a lo largo de cada rayo, también en los planos oblicuos. La fórmula describe un apoyo externo aproximado. El JSON de abdomen no incluye una piel segmentada.

**Cuello y región clavicular.** Los cortes cervicales tienen origen nominal Z = 4 cm (40 mm). Falta una superficie cervical individual. Se conserva la profundidad desde ese origen y se marca la profundidad cutánea como ND. Para cualquier región, ND significa que falta la geometría requerida para esa medición. Los datos nunca se rellenan con cero.

**Lectura de tablas.** Los intervalos u y d son extremos de los triángulos recortados al campo. La profundidad de la cara se calcula en el u del punto que alcanza la d mínima. La del eje se mide en el u de la intersección de la línea central con el plano. Las dos medidas pueden corresponder a rayos diferentes. Los números calculados se redondean hasta seis decimales. Las pequeñas diferencias de redondeo provienen de las posiciones Float32.

### Muñeca · `wrist`

Radial y cubital comparten d = 3.5 cm con el mediano. La radial está 2 cm (20 mm) hacia −X y la cubital 2.5 cm (25 mm) hacia +X respecto del mediano.

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `radial_a` | -2.15999 a -1.83995 | 3.34003 a 3.6602 | -2.000542 / -20.00542 | 3.020918 / 30.209178 | [-2,3.5] | 3.181113 / 31.81113 |
| `ulnar_a` | 2.32851 a 2.66979 | 3.33003 a 3.67021 | 2.500195 / 25.001952 | 2.803956 / 28.039557 | [2.5,3.5] | 2.974006 / 29.740064 |
| `median` | -0.14999 a 0.14999 | 3.35 a 3.65 | -0.000354 / -0.003542 | 3.449955 / 34.499546 | [0,3.5] | 3.6 / 35.999999 |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `skin` | B | -5.6 a 5.6 | 0 a 8 | 0 a 80 |
| `subcutis` | B | -4.8 a 4.8 | 0.7 a 8 | 7 a 80 |
| `antebrachial_fascia` | B | -3.8 a 3.8 | 1.7 a 8 | 17 a 80 |
| `basilic` | B | 2.90236 a 3.25018 | 2.04998 a 2.52782 | 20.49976 a 25.27819 |
| `cephalic` | B | -3.23917 a -2.90576 | 2.06096 a 2.51988 | 20.60962 a 25.19884 |
| `palmaris` | B | -0.35 a 0.35 | 2.45 a 3.15 | 24.5 a 31.5 |
| `ulnar_v_a` | B | 2.67 a 2.93 | 2.67 a 2.93 | 26.70001 a 29.29999 |
| `radial_v_a` | B | -2.62967 a -2.37033 | 2.67 a 2.93 | 26.70002 a 29.29999 |
| `flexor_retinaculum` | B | -0.7 a 0.7 | 2.8 a 4.2 | 28 a 42 |
| `guyon` | B | 1.5 a 2.5 | 3 a 4 | 30 a 40 |
| `fcr` | B | -2 a -1 | 3 a 4 | 30 a 40 |
| `ulnar_a` | B | 2.32851 a 2.66979 | 3.33003 a 3.67021 | 33.3003 a 36.7021 |
| `radial_a` | B | -2.15999 a -1.83995 | 3.34003 a 3.6602 | 33.40029 a 36.60196 |
| `median` | B | -0.14999 a 0.14999 | 3.35 a 3.65 | 33.50001 a 36.49999 |
| `ulnar_v_b` | B | 2.67 a 2.93 | 3.87002 a 4.12998 | 38.70015 a 41.29985 |
| `radial_v_b` | B | -2.62953 a -2.37048 | 3.87004 a 4.12996 | 38.70044 a 41.29957 |
| `fcu` | B | 1.8 a 3 | 3.9 a 5.1 | 39 a 51 |
| `fdp` | B | 0.1 a 1.5 | 4 a 5.4 | 40 a 54 |
| `fpl` | B | -1.8 a -0.8 | 4.1 a 5.1 | 41 a 51 |
| `pronator_quadratus` | B | -0.6 a 0.6 | 4.3 a 5.5 | 43 a 55 |
| `ulnar` | B | 1.90243 a 2.20284 | 4.4285 a 4.7294 | 44.28495 a 47.29399 |
| `radial` | B | -2.15002 a -1.86683 | 4.43341 a 4.6502 | 44.33412 a 46.50196 |
| `radius` | B | -2.25 a -0.95 | 5.85 a 7.15 | 58.5 a 71.5 |
| `ulna` | B | 0.95 a 2.25 | 5.85 a 7.15 | 58.5 a 71.5 |
| `interosseous` | B | -0.25 a 0.25 | 6.25 a 6.75 | 62.5 a 67.5 |
| `ecrl` | B | -2.5 a -1.5 | 7 a 8 | 70 a 80 |
| `ecu` | B | 1.5 a 2.5 | 7 a 8 | 70 a 80 |
| `ecrb` | B | -2.05 a -1.15 | 7.25 a 8 | 72.5 a 80 |
| `edc` | B | -0.68683 a 0.68683 | 7.4 a 8 | 74 a 80 |

### Antebrazo · `forearm`

El radio queda 3.2 cm (32 mm) lateral al cúbito. El eje arterial está 0.325 cm (3.25 mm) más radial y 3 cm (30 mm) más superficial que el del radio.

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `radius` | -2.25 a -0.95 | 5.85 a 7.15 | -1.6 / -16 | 5.696798 / 56.967984 | [-1.6,6.5] | 6.346798 / 63.467984 |
| `ulna` | 0.95 a 2.25 | 5.85 a 7.15 | 1.6 / 16 | 5.696798 / 56.967984 | [1.6,6.5] | 6.346798 / 63.467984 |
| `radial_a` | -2.0831 a -1.76691 | 3.34001 a 3.65999 | -1.925135 / -19.251355 | 3.05213 / 30.521302 | [-1.925,3.5] | 3.212179 / 32.12179 |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `skin` | B | -5.6 a 5.6 | 0 a 8 | 0 a 80 |
| `subcutis` | B | -4.8 a 4.8 | 0.7 a 8 | 7 a 80 |
| `antebrachial_fascia` | B | -3.8 a 3.8 | 1.7 a 8 | 17 a 80 |
| `basilic` | B | 3.09984 a 3.60016 | 1.90008 a 2.39992 | 19.0008 a 23.9992 |
| `cephalic` | B | -3.58916 a -3.11084 | 1.91096 a 2.38904 | 19.10964 a 23.89035 |
| `cephalic_sheath` | B | -3.45 a -2.55 | 2.05 a 2.95 | 20.5 a 29.5 |
| `basilic_sheath` | B | 2.55 a 3.45 | 2.05 a 2.95 | 20.5 a 29.5 |
| `palmaris` | B | -0.35 a 0.35 | 2.45 a 3.15 | 24.5 a 31.5 |
| `fds` | B | -0.05 a 1.65 | 2.65 a 4.35 | 26.5 a 43.5 |
| `ulnar_v_a` | B | 2.67004 a 2.92996 | 2.67001 a 2.92999 | 26.70006 a 29.29994 |
| `radial_v_a` | B | -2.62671 a -2.37331 | 2.67001 a 2.92999 | 26.70007 a 29.29993 |
| `fcr` | B | -2 a -1 | 3 a 4 | 30 a 40 |
| `ulnar_a` | B | 2.33029 a 2.66971 | 3.33001 a 3.66999 | 33.30007 a 36.69992 |
| `radial_a` | B | -2.0831 a -1.76691 | 3.34001 a 3.65999 | 33.40007 a 36.59993 |
| `median` | B | -0.14989 a 0.14989 | 3.35001 a 3.64999 | 33.5001 a 36.4999 |
| `ulnar_v_b` | B | 2.67001 a 2.92999 | 3.87015 a 4.12985 | 38.7015 a 41.2985 |
| `radial_v_b` | B | -2.62554 a -2.37449 | 3.87017 a 4.12983 | 38.70166 a 41.29834 |
| `fcu` | B | 1.8 a 3 | 3.9 a 5.1 | 39 a 51 |
| `fdp` | B | 0.1 a 1.5 | 4 a 5.4 | 40 a 54 |
| `fpl` | B | -1.8 a -0.8 | 4.1 a 5.1 | 41 a 51 |
| `brachioradialis` | B | -3.3 a -1.9 | 4.8 a 6.2 | 48 a 62 |
| `radial` | B | -2.39999 a -2.10001 | 4.84984 a 5.15016 | 48.49836 a 51.50164 |
| `ulnar` | B | 2.37612 a 2.67651 | 5.13915 a 5.4398 | 51.39147 a 54.398 |
| `radius` | B | -2.25 a -0.95 | 5.85 a 7.15 | 58.5 a 71.5 |
| `ulna` | B | 0.95 a 2.25 | 5.85 a 7.15 | 58.5 a 71.5 |
| `interosseous` | B | -0.25 a 0.25 | 6.25 a 6.75 | 62.5 a 67.5 |
| `ecrl` | B | -2.5 a -1.5 | 7 a 8 | 70 a 80 |
| `ecu` | B | 1.5 a 2.5 | 7 a 8 | 70 a 80 |
| `ecrb` | B | -2.05 a -1.15 | 7.25 a 8 | 72.5 a 80 |
| `edc` | B | -0.68683 a 0.68683 | 7.4 a 8 | 74 a 80 |

### Codo · `elbow`

El mediano y el tendón distal coinciden en u = 0 y d = 3.7 cm (37 mm). Es una superposición artificial. La braquial se sitúa 1.4 cm (14 mm) hacia cubital.

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `brachial` | 1.23466 a 1.70054 | 3.45199 a 4.00024 | 1.56534 / 15.653402 | 3.113147 / 31.13147 | [1.4,3.7] | 3.415686 / 34.156863 |
| `median` | -0.14979 a 0.15083 | 3.55002 a 3.85007 | -0.000236 / -0.002357 | 3.449988 / 34.499876 | [0,3.7] | 3.6 / 35.999999 |
| `biceps_tendon` | -0.25 a 0.25 | 3.45 a 3.95 | 0 / 0 | 3.35 / 33.499999 | [0,3.7] | 3.6 / 35.999999 |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `skin` | B | -5.6 a 5.6 | 0.1 a 8 | 1 a 80 |
| `thorax_liver` | A externo | -1.90123 a 6 | 0.71827 a 8 | 7.18269 a 80 |
| `subcutis` | B | -4.8 a 4.8 | 0.9 a 8 | 9 a 80 |
| `brachial_fascia` | B | -4.4 a 4.4 | 1.3 a 8 | 13 a 80 |
| `median_cubital` | B | -3.72812 a 3.72812 | 1.49 a 2.40811 | 14.9 a 24.08108 |
| `antebrachial_fascia` | B | -3.8 a 3.8 | 1.9 a 8 | 19 a 80 |
| `basilic` | B | 3.44986 a 3.94989 | 1.95018 a 2.45047 | 19.50184 a 24.5047 |
| `cephalic` | B | -3.93893 a -3.46085 | 1.96102 a 2.43903 | 19.61019 a 24.39033 |
| `cephalic_sheath` | B | -3.45 a -2.55 | 2.25 a 3.15 | 22.5 a 31.5 |
| `basilic_sheath` | B | 2.55 a 3.45 | 2.25 a 3.15 | 22.5 a 31.5 |
| `ulnar_v_a` | B | 2.25213 a 2.43033 | 3.06995 a 3.31968 | 30.69947 a 33.1968 |
| `radial_v_a` | B | 2.14247 a 2.30539 | 3.06996 a 3.32938 | 30.69964 a 33.29379 |
| `radial_v_b` | B | 2.93366 a 3.12266 | 3.07312 a 3.33081 | 30.73116 a 33.30806 |
| `ulnar_v_b` | B | 2.96988 a 3.22405 | 3.16278 a 3.33132 | 31.62784 a 33.31316 |
| `brachial_v_a` | B | 2.08008 a 2.52 | 3.2 a 3.42027 | 31.99996 a 34.20274 |
| `brachial_v_b` | B | 2.88 a 3.31995 | 3.2 a 3.42027 | 31.99996 a 34.20274 |
| `pronator_teres` | B | 0.3 a 1.7 | 3.2 a 4.6 | 32 a 46 |
| `bicipital_aponeurosis` | B | 0.6 a 1.4 | 3.3 a 4.1 | 33 a 41 |
| `biceps_tendon` | B | -0.25 a 0.25 | 3.45 a 3.95 | 34.5 a 39.5 |
| `brachial` | B | 1.23466 a 1.70054 | 3.45199 a 4.00024 | 34.51992 a 40.0024 |
| `ulnar_a` | B | 1.4 a 1.57283 | 3.53 a 3.87 | 35.3 a 38.7 |
| `radial_a` | B | 1.21751 a 1.4 | 3.54 a 3.86 | 35.4 a 38.6 |
| `median` | B | -0.14979 a 0.15083 | 3.55002 a 3.85007 | 35.50019 a 38.50072 |
| `musculocut` | B | -1.05524 a -0.84703 | 3.56191 a 3.85047 | 35.6191 a 38.50474 |
| `brachialis` | B | -0.9 a 0.9 | 4.5 a 6.3 | 45 a 63 |
| `brachioradialis` | B | -3.3 a -1.9 | 5 a 6.4 | 50 a 64 |
| `humerus` | B | -1.25 a 1.25 | 5.45 a 7.95 | 54.5 a 79.5 |
| `radial` | B | -2.64996 a -2.35003 | 5.54987 a 5.85095 | 55.49868 a 58.50948 |
| `cubital_tunnel` | B | 2.6 a 3.4 | 5.8 a 6.6 | 58 a 66 |
| `ulnar` | B | 2.84982 a 3.14992 | 6.0498 a 6.34975 | 60.498 a 63.49755 |
| `ulna` | B | 0.95 a 2.25 | 6.05 a 7.35 | 60.5 a 73.5 |
| `joint_cartilage` | B | -0.4 a 0.4 | 6.3 a 7.1 | 63 a 71 |
| `right_kidney` | B | 3.14369 a 6 | 6.7 a 8 | 67 a 80 |
| `triceps_medial` | B | -0.8 a 0.8 | 7 a 8 | 70 a 80 |
| `ecrl` | B | -2.5 a -1.5 | 7.2 a 8 | 72 a 80 |

### Brazo medio · `arm`

El eje braquial está 2 cm (20 mm) hacia medial respecto al húmero y 2.54375 cm (25.4375 mm) por delante. La cabeza larga ocupa el lado radial del centro.

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `brachial` | 1.70014 a 2.29987 | 3.85604 a 4.45646 | 2 / 20 | 3.337152 / 33.371525 | [2,4.15625] | 3.637363 / 36.37363 |
| `humerus` | -1.25 a 1.25 | 5.45 a 7.95 | 0 / 0 | 5.35 / 53.499999 | [0,6.7] | 6.6 / 65.999999 |
| `biceps_long` | -2 a 0 | 3 a 5 | -1 / -10 | 2.768347 / 27.683473 | [-1,4] | 3.768347 / 37.683473 |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `thorax_ribs` | A externo | -1.70039 a 1.76937 | 0 a 7.94841 | 0 a 79.48409 |
| `skin` | B | -5.6 a 5.6 | 0.1 a 9 | 1 a 90 |
| `subcutis` | B | -4.8 a 4.8 | 0.9 a 9 | 9 a 90 |
| `brachial_fascia` | B | -4.4 a 4.4 | 1.3 a 9 | 13 a 90 |
| `cephalic` | B | -3.79744 a -3.33287 | 1.96241 a 2.43757 | 19.62412 a 24.37568 |
| `cephalic_sheath` | B | -3.45 a -2.55 | 2.25 a 3.15 | 22.5 a 31.5 |
| `basilic` | B | 3.28185 a 3.78482 | 2.99082 a 3.49251 | 29.90819 a 34.92514 |
| `biceps_long` | B | -2 a 0 | 3 a 5 | 30 a 50 |
| `biceps_short` | B | 0 a 2 | 3 a 5 | 30 a 50 |
| `brachial_v_a` | B | 2.18673 a 2.62755 | 3.48007 a 3.91993 | 34.80075 a 39.19925 |
| `brachial_v_b` | B | 2.81557 a 3.25586 | 3.48007 a 3.91993 | 34.80075 a 39.19925 |
| `brachial` | B | 1.70014 a 2.29987 | 3.85604 a 4.45646 | 38.56039 a 44.56461 |
| `median` | B | 1.3529 a 1.65479 | 3.99221 a 4.29241 | 39.92206 a 42.9241 |
| `coracobrachialis` | B | 1.35 a 2.65 | 4.05 a 5.35 | 40.5 a 53.5 |
| `thorax_liver` | A externo | 0.47458 a 6 | 4.20771 a 9 | 42.07708 a 90 |
| `musculocut` | B | 0.99945 a 1.30055 | 4.38003 a 4.67997 | 43.80035 a 46.79965 |
| `brachialis` | B | -0.9 a 0.9 | 4.5 a 6.3 | 45 a 63 |
| `ulnar` | B | 2.85005 a 3.14995 | 5.18711 a 5.48789 | 51.87107 a 54.87892 |
| `humerus` | B | -1.25 a 1.25 | 5.45 a 7.95 | 54.5 a 79.5 |
| `profunda` | B | 2.31015 a 2.68985 | 5.65457 a 6.03293 | 56.54571 a 60.32935 |
| `radial` | B | -2.26518 a -1.96816 | 6.92958 a 7.23042 | 69.29579 a 72.30421 |
| `triceps_medial` | B | -0.8 a 0.8 | 7 a 8.6 | 70 a 86 |
| `triceps_long` | B | 0 a 2 | 7.2 a 9 | 72 a 90 |
| `triceps_lateral` | B | -2.4 a -0.4 | 7.2 a 9 | 72 a 90 |

### Axila · `axilla`

La vena axilar está 0.8 cm (8 mm) medial y 0.7 cm (7 mm) por delante de la arteria. El pectoral mayor está a 2.7 cm (27 mm) del origen en el eje arterial.

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `axillary_a` | 1.57 a 2.43 | 4.17077 a 5.02898 | 2 / 20 | 3.65188 / 36.5188 | [2,4.6] | 4.081113 / 40.81113 |
| `axillary_v` | 2.31215 a 3.27685 | 3.41989 a 4.38658 | 2.788094 / 27.880941 | 2.574562 / 25.745625 | [2.8,3.9] | 3.049742 / 30.497424 |
| `pec_major` | 0.7 a 3.3 | 1.4 a 4 | 2 / 20 | 0.881113 / 8.811129 | [2,2.7] | 2.181113 / 21.81113 |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `skin` | B | -5.6 a 5.6 | 0.1 a 10 | 1 a 100 |
| `subcutis` | B | -4.8 a 4.8 | 0.9 a 10 | 9 a 100 |
| `brachial_fascia` | B | -4.4 a 4.4 | 1.3 a 10 | 13 a 100 |
| `pec_major` | B | 0.7 a 3.3 | 1.4 a 4 | 14 a 40 |
| `clavipectoral` | B | 0 a 2 | 1.7 a 3.7 | 17 a 37 |
| `cephalic` | B | -2.99108 a -2.63136 | 1.96292 a 2.43703 | 19.62919 a 24.37027 |
| `cephalic_sheath` | B | -3.45 a -2.55 | 2.25 a 3.15 | 22.5 a 31.5 |
| `thorax_ribs` | A externo | 0.08447 a 2.91135 | 2.96927 a 8.65944 | 29.69271 a 86.59444 |
| `biceps_long` | B | -2 a 0 | 3 a 5 | 30 a 50 |
| `biceps_short` | B | 0 a 2 | 3 a 5 | 30 a 50 |
| `pec_minor` | B | 1.3 a 2.7 | 3.4 a 4.8 | 34 a 48 |
| `axillary_v` | B | 2.31215 a 3.27685 | 3.41989 a 4.38658 | 34.19889 a 43.86584 |
| `coracobrachialis` | B | 1.35 a 2.65 | 4.05 a 5.35 | 40.5 a 53.5 |
| `axillary_a` | B | 1.57 a 2.43 | 4.17077 a 5.02898 | 41.70767 a 50.28979 |
| `median` | B | 1.41013 a 1.70987 | 4.18997 a 4.49003 | 41.89972 a 44.90027 |
| `deltoid` | B | -4 a -1 | 4.2 a 7.2 | 42 a 72 |
| `musculocut` | B | 1.84953 a 2.14893 | 4.54989 a 4.84997 | 45.49888 a 48.49972 |
| `ulnar` | B | 2.41343 a 2.71384 | 4.56779 a 4.86858 | 45.67787 a 48.68577 |
| `humerus` | B | -1.25 a 1.25 | 5.45 a 7.95 | 54.5 a 79.5 |
| `radial` | B | 0.39639 a 0.7287 | 6.47403 a 6.77596 | 64.74031 a 67.75963 |
| `axillary_n` | B | -2.02156 a -1.74598 | 6.54784 a 6.8473 | 65.47838 a 68.473 |
| `subscapularis` | B | 1.1 a 2.9 | 6.8 a 8.6 | 68 a 86 |
| `triceps_long` | B | 0 a 2 | 7.2 a 9.2 | 72 a 92 |
| `triceps_lateral` | B | -2.4 a -0.4 | 7.2 a 9.2 | 72 a 92 |
| `scapula` | B | -0.2 a 2.2 | 7.5 a 9.9 | 75 a 99 |
| `latissimus` | B | 1 a 3 | 7.7 a 9.7 | 77 a 97 |
| `infraspinatus` | B | -0.8 a 0.8 | 7.9 a 9.5 | 79 a 95 |
| `teres_major` | B | 0.2 a 1.8 | 7.9 a 9.5 | 79 a 95 |
| `teres_minor` | B | -1.6 a -0.4 | 8.1 a 9.3 | 81 a 93 |

### Interescalénico · `interscalene`

C5 queda entre ambos escalenos en u. Respecto del anterior, su eje está a −0.385714 cm en u y +0.842857 cm en d. Respecto del medio, a +0.814286 cm en u y −0.257143 cm en d.

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `scalene_ant` | -0.35 a 0.75 | 3.85 a 4.95 | 0.2 / 1.999998 | ND | [0.2,4.4] | ND |
| `scalene_mid` | -1.6 a -0.4 | 4.9 a 6.1 | -1 / -10 | ND | [-1,5.5] | ND |
| `root_C5` | -0.34768 a -0.02375 | 5.08058 a 5.40514 | -0.185714 / -1.857144 | ND | [-0.185714,5.242857] | ND |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `cervical_fascia` | B | 0 a 6 | 0 a 6 | 0 a 60 |
| `platysma` | B | 1.4 a 2.6 | 0.4 a 1.6 | 4 a 16 |
| `scm_clavicular` | B | 0.1 a 1.9 | 0.5 a 2.3 | 5 a 23 |
| `scm_sternal` | B | 2.15 a 3.85 | 0.75 a 2.45 | 7.5 a 24.5 |
| `infrahyoid` | B | 3.75 a 4.85 | 1.45 a 2.55 | 14.5 a 25.5 |
| `omohyoid` | B | 0.75 a 1.25 | 1.75 a 2.25 | 17.5 a 22.5 |
| `ejv` | B | -1.65623 a -1.20088 | 1.78039 a 2.21961 | 17.80386 a 22.19613 |
| `thyroid` | B | 3.05 a 4.95 | 2.05 a 3.95 | 20.5 a 39.5 |
| `trachea` | B | 5 a 6 | 3 a 5 | 30 a 50 |
| `carotid_sheath` | B | 0.6 a 2.6 | 3.1 a 5.1 | 31 a 51 |
| `ijv` | B | 0.4 a 1.6 | 3.11659 a 4.31675 | 31.16586 a 43.16747 |
| `phrenic` | B | 0.11 a 0.29 | 3.61 a 3.79 | 36.1 a 37.9 |
| `scalene_ant` | B | -0.35 a 0.75 | 3.85 a 4.95 | 38.5 a 49.5 |
| `cca` | B | 2.04002 a 2.76006 | 4.64 a 5.36 | 46.4 a 53.6 |
| `scalene_mid` | B | -1.6 a -0.4 | 4.9 a 6.1 | 49 a 61 |
| `vagus` | B | 1.48 a 1.72 | 4.98 a 5.22 | 49.8 a 52.2 |
| `root_C5` | B | -0.34768 a -0.02375 | 5.08058 a 5.40514 | 50.80579 a 54.05135 |
| `root_C6` | B | -0.16654 a 0.15946 | 5.27815 a 5.60503 | 52.78153 a 56.05033 |
| `esophagus` | B | 5.4 a 6 | 5.4 a 6.6 | 54 a 66 |
| `root_C7` | B | 0.12787 a 0.45818 | 5.59937 a 5.93086 | 55.99372 a 59.30861 |
| `vertebral` | B | 1.0512 a 1.34879 | 5.85081 a 6.14919 | 58.50811 a 61.49193 |
| `scalene_post` | B | -2.05 a -1.15 | 6.15 a 7.05 | 61.5 a 70.5 |
| `c7` | B | 4.9 a 6 | 6.9 a 9 | 69 a 90 |

### Supraclavicular · `supraclavicular`

La subclavia cruza el plano original. El mínimo Y de la malla del tronco superior es 12.90099 cm y la cúpula termina en Y = 12 cm. Y = 12.8 cm deja ambos fuera. La altura de la primera costilla tampoco coincide con este plano.

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `subclavian_a` | 2.02425 a 4.49614 | 4.43895 a 5.44106 | 3.280422 / 32.804224 | ND | [3.72,4.94] | ND |
| `upper` | Fuera de plano | ND | ND | ND | ND | ND |
| `pleural_dome` | Fuera de plano | ND | ND | ND | ND | ND |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `cervical_fascia` | B | 2 a 6 | 0 a 6 | 0 a 60 |
| `pec_major` | B | -4.3 a -1.7 | 0 a 2.3 | 0 a 23 |
| `platysma` | B | 3.4 a 4.6 | 0.4 a 1.6 | 4 a 16 |
| `scm_clavicular` | B | 2.1 a 3.9 | 0.5 a 2.3 | 5 a 23 |
| `scm_sternal` | B | 4.15 a 5.85 | 0.75 a 2.45 | 7.5 a 24.5 |
| `clavicle` | B | -4.6 a -3.4 | 0.9 a 2.1 | 9 a 21 |
| `omohyoid` | B | 2.75 a 3.25 | 1.75 a 2.25 | 17.5 a 22.5 |
| `ejv` | B | -1.5751 a -1.065 | 2.17383 a 2.61818 | 21.7383 a 26.18176 |
| `ijv` | B | 2.4 a 3.6 | 3.01981 a 4.22019 | 30.19814 a 42.20186 |
| `phrenic` | B | 2.11 a 2.29 | 3.61 a 3.79 | 36.1 a 37.9 |
| `scalene_ant` | B | 1.65 a 2.75 | 3.85 a 4.95 | 38.5 a 49.5 |
| `upper_ant` | B | -0.04307 a 0.36307 | 4.35523 a 4.64477 | 43.55229 a 46.44771 |
| `bct` | B | 3.85176 a 5.24333 | 4.38742 a 5.7475 | 43.87424 a 57.47501 |
| `subclavian_a` | B | 2.02425 a 4.49614 | 4.43895 a 5.44106 | 44.38954 a 54.41055 |
| `upper_post` | B | -0.04307 a 0.36307 | 4.48973 a 4.75027 | 44.89734 a 47.50266 |
| `middle` | B | -0.01325 a 0.3382 | 4.60132 a 5.00029 | 46.01318 a 50.00289 |
| `middle_ant` | B | -0.19433 a 0.06637 | 4.64452 a 4.91061 | 46.44518 a 49.10615 |
| `middle_post` | B | -0.19433 a 0 | 4.67 a 4.93 | 46.7 a 49.3 |
| `lower` | B | 0.02941 a 0.88638 | 4.75765 a 5.15814 | 47.57654 a 51.58136 |
| `root_T1` | B | 1.38306 a 1.69417 | 4.79281 a 5.09928 | 47.92809 a 50.99278 |
| `scalene_mid` | B | 0.4 a 1.6 | 4.9 a 6.1 | 49 a 61 |
| `vagus` | B | 3.48 a 3.72 | 4.98 a 5.22 | 49.8 a 52.2 |
| `thorax_ribs` | A externo | -0.22597 a 4.81735 | 5.68575 a 10 | 56.85754 a 100 |
| `scalene_post` | B | -0.05 a 0.85 | 6.15 a 7.05 | 61.5 a 70.5 |

### Infraclavicular · `infraclavicular`

El eje del fascículo lateral queda a u = +0.25 cm y 1.05 cm (10.5 mm) más superficial que el origen axilar. El posterior está 0.4 cm (4 mm) más profundo que ese origen.

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `axillary_a` | -0.43 a 0.43 | 3.7371 a 4.2 | 0 / 0 | ND | [0,4.2] | ND |
| `lat_cord` | 0 a 0.5 | 2.9307 a 3.3693 | 0.185296 / 1.852956 | ND | [0.25,3.15] | ND |
| `post_cord` | 0.33068 a 0.76932 | 4.3967 a 4.8033 | 0.55 / 5.499999 | ND | [0.55,4.6] | ND |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `skin` | B | -6 a 3.6 | 0 a 9 | 0 a 90 |
| `subcutis` | B | -6 a 2.8 | 0 a 8.8 | 0 a 88 |
| `clavipectoral` | B | -2 a 0 | 0 a 2 | 0 a 20 |
| `pec_major` | B | -1.3 a 1.3 | 0 a 2.3 | 0 a 23 |
| `clavicle` | B | -1.6 a -0.4 | 0.9 a 2.1 | 9 a 21 |
| `thorax_ribs` | A externo | 0.14085 a 6 | 1.33668 a 9 | 13.36677 a 90 |
| `pec_minor` | B | -0.7 a 0.7 | 1.7 a 3.1 | 17 a 31 |
| `thorax_costal_cartilage` | A externo | 5.455 a 6 | 1.81434 a 2.90118 | 18.14342 a 29.01185 |
| `subclavian_v` | B | -0.01827 a 0.98208 | 2.35141 a 3.44795 | 23.51411 a 34.47948 |
| `axillary_v` | B | -0.31373 a 0.48947 | 2.41299 a 3.25855 | 24.12993 a 32.5855 |
| `deltoid` | B | -6 a -3 | 2.5 a 5.5 | 25 a 55 |
| `ejv` | B | -0.06312 a 0.2565 | 2.6774 a 3.11038 | 26.77399 a 31.10384 |
| `lat_cord` | B | 0 a 0.5 | 2.9307 a 3.3693 | 29.30702 a 33.69298 |
| `med_cord` | B | 0.49119 a 0.90881 | 2.98582 a 3.41418 | 29.85823 a 34.14177 |
| `phrenic` | B | 5.11 a 5.29 | 3.61 a 3.79 | 36.1 a 37.9 |
| `subclavian_a` | B | -0.05929 a 1.07242 | 3.72568 a 4.69462 | 37.25684 a 46.94624 |
| `axillary_a` | B | -0.43 a 0.43 | 3.7371 a 4.2 | 37.37098 a 42 |
| `humerus` | B | -3.25 a -0.75 | 3.75 a 6.25 | 37.5 a 62.5 |
| `post_cord` | B | 0.33068 a 0.76932 | 4.3967 a 4.8033 | 43.96701 a 48.03299 |
| `labrum` | B | -2.4 a -1.6 | 4.6 a 5.4 | 46 a 54 |
| `pleural_dome` | B | 2.8 a 5.2 | 4.8 a 7.2 | 48 a 72 |
| `subscapularis` | B | -0.9 a 0.9 | 5.1 a 6.9 | 51 a 69 |
| `supraspinatus` | B | -2.8 a -1.2 | 5.2 a 6.8 | 52 a 68 |
| `first_rib` | B | -0.15757 a 6 | 5.63234 a 7.89691 | 56.32342 a 78.96911 |
| `scapula` | B | -2.2 a 0.2 | 5.8 a 8.2 | 58 a 82 |

### Yugular derecha · `jugular`

La yugular interna está 1.4 cm (14 mm) hacia lateral y 1.28333 cm (12.8333 mm) por delante de la carótida. El vago queda entre ambas en u y a d = 5.1 cm (51 mm).

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `cca` | 0.04002 a 0.76006 | 4.64 a 5.36 | 0.4 / 4.000001 | ND | [0.4,5] | ND |
| `ijv` | -1.6 a -0.4 | 3.11659 a 4.31675 | -1 / -10 | ND | [-1,3.716667] | ND |
| `vagus` | -0.52 a -0.28 | 4.98 a 5.22 | -0.4 / -4.000001 | ND | [-0.4,5.1] | ND |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `cervical_fascia` | B | -2 a 4 | 0 a 6 | 0 a 60 |
| `platysma` | B | -0.6 a 0.6 | 0.4 a 1.6 | 4 a 16 |
| `scm_clavicular` | B | -1.9 a -0.1 | 0.5 a 2.3 | 5 a 23 |
| `scm_sternal` | B | 0.15 a 1.85 | 0.75 a 2.45 | 7.5 a 24.5 |
| `infrahyoid` | B | 1.75 a 2.85 | 1.45 a 2.55 | 14.5 a 25.5 |
| `omohyoid` | B | -1.25 a -0.75 | 1.75 a 2.25 | 17.5 a 22.5 |
| `ejv` | B | -3.65623 a -3.20088 | 1.78039 a 2.21961 | 17.80386 a 22.19613 |
| `thyroid` | B | 1.05 a 2.95 | 2.05 a 3.95 | 20.5 a 39.5 |
| `trachea` | B | 3 a 5 | 3 a 5 | 30 a 50 |
| `carotid_sheath` | B | -1.4 a 0.6 | 3.1 a 5.1 | 31 a 51 |
| `ijv` | B | -1.6 a -0.4 | 3.11659 a 4.31675 | 31.16586 a 43.16747 |
| `phrenic` | B | -1.89 a -1.71 | 3.61 a 3.79 | 36.1 a 37.9 |
| `scalene_ant` | B | -2.35 a -1.25 | 3.85 a 4.95 | 38.5 a 49.5 |
| `cca` | B | 0.04002 a 0.76006 | 4.64 a 5.36 | 46.4 a 53.6 |
| `scalene_mid` | B | -3.6 a -2.4 | 4.9 a 6.1 | 49 a 61 |
| `vagus` | B | -0.52 a -0.28 | 4.98 a 5.22 | 49.8 a 52.2 |
| `root_C5` | B | -2.34768 a -2.02375 | 5.08058 a 5.40514 | 50.80579 a 54.05135 |
| `lcca` | B | 5.08738 a 5.80165 | 5.19443 a 5.91668 | 51.94428 a 59.16683 |
| `root_C6` | B | -2.16654 a -1.84054 | 5.27815 a 5.60503 | 52.78153 a 56.05033 |
| `esophagus` | B | 3.4 a 4.6 | 5.4 a 6.6 | 54 a 66 |
| `root_C7` | B | -1.87213 a -1.54182 | 5.59937 a 5.93086 | 55.99372 a 59.30861 |
| `vertebral` | B | -0.9488 a -0.65121 | 5.85081 a 6.14919 | 58.50811 a 61.49193 |
| `scalene_post` | B | -4.05 a -3.15 | 6.15 a 7.05 | 61.5 a 70.5 |
| `c7` | B | 2.9 a 5.1 | 6.9 a 9 | 69 a 90 |

### Confluencia hepática · `hepatic`

Los ejes de las suprahepáticas derecha, media e izquierda cruzan en u = −3, +1 y +4.8 cm. Los tres están por delante de la VCI en este plano. La desembocadura común está en Y = −5 cm, 2 cm (20 mm) por encima del plano.

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `retro_ivc` | -0.60428 a 1.27278 | 7.1 a 8.9 | 0.333333 / 3.333333 | 10.091978 / 100.91978 | [0.333333,8] | 10.991978 / 109.91978 |
| `rhv` | -3.12189 a -2.21738 | 6.17497 a 6.9371 | -2.878114 / -28.781143 | 8.78889 / 87.888899 | [-3,6.5] | 9.091413 / 90.914129 |
| `mhv` | 0.65 a 1.35 | 5 a 5.63097 | 1.35 / 13.499999 | 8.046001 / 80.46001 | [1,5] | 8.03011 / 80.301096 |
| `lhv` | 4.04852 a 4.96224 | 5.69174 a 6.49202 | 4.637759 / 46.377589 | 8.791659 / 87.916588 | [4.8,6] | 9.099984 / 90.999842 |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `skin` | B | -6 a -2.4 | 0.81889 a 11.18111 | 8.18887 a 111.81113 |
| `subcutis` | B | -6 a -3.2 | 1.67739 a 10.32261 | 16.77393 a 103.22607 |
| `right_lobe` | B | -5 a 3 | 1.69545 a 9.72111 | 16.95454 a 97.21115 |
| `brachial_fascia` | B | -6 a -3.6 | 2.10665 a 9.89335 | 21.06645 a 98.93355 |
| `left_lobe` | B | 2.38601 a 6 | 2.2 a 7.8 | 22 a 78 |
| `thorax_liver` | A externo | -6 a 6 | 2.41768 a 13 | 24.17683 a 130 |
| `basilic_sheath` | B | -5.45 a -4.55 | 2.55 a 3.45 | 25.5 a 34.5 |
| `seg_VIII` | B | -2.2 a 0.2 | 2.8 a 5.2 | 28 a 52 |
| `falciform` | B | 2.85 a 3.15 | 2.85 a 3.15 | 28.5 a 31.5 |
| `basilic` | B | -4.61344 a -4.11383 | 2.88555 a 3.38718 | 28.85549 a 33.8718 |
| `seg_IVa` | B | 1.8 a 4.2 | 3.3 a 5.7 | 33 a 57 |
| `brachial_v_b` | B | -5.11998 a -4.68002 | 3.62976 a 4.07024 | 36.29758 a 40.70242 |
| `brachial_v_a` | B | -5.91993 a -5.48007 | 3.62976 a 4.07024 | 36.29758 a 40.70241 |
| `seg_II` | B | 3.9 a 6 | 3.8 a 6.2 | 38 a 62 |
| `pv_VIII` | B | -1.15 a -0.85 | 3.85 a 4.15 | 38.5 a 41.5 |
| `ha_VIII` | B | -1.1 a -0.9 | 4.00299 a 4.35085 | 40.02993 a 43.50853 |
| `brachial` | B | -6 a -5.87954 | 4.04324 a 4.51762 | 40.43238 a 45.17621 |
| `ha_IVa` | B | 3.0365 a 3.29684 | 4.25749 a 4.49251 | 42.57495 a 44.92505 |
| `bd_VIII` | B | -0.8584 a -0.61986 | 4.27654 a 4.47128 | 42.76542 a 44.71285 |
| `biceps_short` | B | -6 a -6 | 4.3 a 4.3 | 43 a 43 |
| `pv_IVa` | B | 2.97141 a 3.36192 | 4.35 a 4.65 | 43.5 a 46.5 |
| `hra_ivc` | A | -3.22529 a 3.138 | 4.47636 a 11.62883 | 44.76364 a 116.2883 |
| `bd_IVa` | B | 2.69655 a 2.93981 | 4.69978 a 4.88204 | 46.99781 a 48.82038 |
| `ha_II` | B | 4.71516 a 4.97715 | 4.70662 a 4.90876 | 47.0662 a 49.08764 |
| `pv_II` | B | 4.64966 a 5.04265 | 4.72397 a 5.04527 | 47.23965 a 50.45265 |
| `mhv` | B | 0.65 a 1.35 | 5 a 5.63097 | 50 a 56.30972 |
| `bd_II` | B | 4.38126 a 4.74917 | 5.15347 a 5.33348 | 51.53473 a 53.33483 |
| `diaphragm` | B | -3.12262 a 6 | 5.26795 a 8.82839 | 52.67949 a 88.28392 |
| `lhv` | B | 4.04852 a 4.96224 | 5.69174 a 6.49202 | 56.91742 a 64.9202 |
| `ulnar` | B | -5.14994 a -4.85006 | 5.82486 a 6.12514 | 58.24857 a 61.25143 |
| `profunda` | B | -5.68997 a -5.31039 | 6.01001 a 6.20003 | 60.10012 a 62.00031 |
| `rhv` | B | -3.12189 a -2.21738 | 6.17497 a 6.9371 | 61.74972 a 69.37098 |
| `seg_I` | B | 0.8 a 3.2 | 6.8 a 9.2 | 68 a 92 |
| `seg_VII` | B | -3.2 a -0.8 | 6.8 a 9.2 | 68 a 92 |
| `caudate` | B | 1 a 3 | 7 a 9 | 70 a 90 |
| `ha_VII` | B | -1.89539 a -1.64307 | 7.06064 a 7.44705 | 70.60641 a 74.47051 |
| `retro_ivc` | B | -0.60428 a 1.27278 | 7.1 a 8.9 | 71 a 89 |
| `venosum` | B | 2.36584 a 2.63416 | 7.36608 a 7.63392 | 73.66081 a 76.33919 |
| `accessory_hv` | B | -0.8049 a -0.3951 | 7.43806 a 7.76194 | 74.38061 a 77.61939 |
| `ha_I` | B | 1.9198 a 2.22361 | 7.45773 a 7.80833 | 74.57731 a 78.08329 |
| `bd_VII` | B | -1.75662 a -1.46077 | 7.70343 a 8.00092 | 77.0343 a 80.00918 |
| `pv_I` | B | 1.84189 a 2.13364 | 7.82038 a 8.06682 | 78.2038 a 80.66822 |
| `caudate_hv` | B | 1.49801 a 1.83532 | 7.84 a 8.16 | 78.4 a 81.6 |
| `pv_VII` | B | -2.15 a -1.85 | 7.85 a 8.15 | 78.5 a 81.5 |
| `bd_I` | B | 1.89938 a 2.08521 | 8.08708 a 8.27794 | 80.87084 a 82.77938 |
| `triceps_long` | B | -6 a -6 | 8.5 a 8.5 | 85 a 85 |
| `hra_desc_aorta` | A | 4.13097 a 5.51113 | 11.23661 a 12.65161 | 112.36613 a 126.51613 |

### Bifurcación portal · `portal`

Las dos ramas tienen una separación lateral de 0.4 cm (4 mm). Las paredes de la porta principal intersectan este plano, pero su eje termina en Y = −10 cm, 0.2 cm (2 mm) más caudal.

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `rpv` | -0.76569 a 0.2 | 5.6 a 6.4 | -0.2 / -2 | 8.619797 / 86.197967 | [-0.2,6] | 9.019797 / 90.197967 |
| `lpv` | -0.25172 a 0.67905 | 5.52093 a 6.27938 | 0.324095 / 3.24095 | 8.565846 / 85.658459 | [0.2,5.9] | 8.939516 / 89.395163 |
| `portal` | -0.20074 a 0.56374 | 5.79945 a 6.56283 | 0.500549 / 5.005493 | 8.851488 / 88.514877 | Solo superficie | ND |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `hra_ivc` | A | -5.885 a 0.83019 | 1.24214 a 4.22283 | 12.42143 a 42.22826 |
| `thorax_liver` | A externo | -6 a 6 | 1.27 a 13 | 12.7 a 130 |
| `skin` | B | -6 a -3.4 | 1.30372 a 10.69628 | 13.03723 a 106.96277 |
| `right_lobe` | B | -6 a 2 | 1.72487 a 9.7341 | 17.24866 a 97.34101 |
| `left_lobe` | B | 1.5 a 5.04368 | 2.2 a 7.8 | 22 a 78 |
| `subcutis` | B | -6 a -4.2 | 2.30347 a 9.69653 | 23.03474 a 96.96526 |
| `basilic_sheath` | B | -6 a -5.55 | 2.55 a 3.45 | 25.5 a 34.5 |
| `basilic` | B | -5.58802 a -5.08834 | 2.63114 a 3.1325 | 26.31142 a 31.32496 |
| `seg_V` | B | -3.2 a -0.8 | 2.8 a 5.2 | 28 a 52 |
| `brachial_fascia` | B | -6 a -4.6 | 2.80335 a 9.19665 | 28.0335 a 91.9665 |
| `falciform` | B | 1.85 a 2.15 | 2.85 a 3.15 | 28.5 a 31.5 |
| `quadrate` | B | 0 a 2 | 3 a 5 | 30 a 50 |
| `seg_IVb` | B | 0.8 a 3.2 | 3.3 a 5.7 | 33 a 57 |
| `gallbladder` | B | -1.46829 a 0.07476 | 3.32044 a 4.87954 | 33.20436 a 48.79539 |
| `brachial_v_b` | B | -6 a -5.68001 | 3.48975 a 3.93025 | 34.89745 a 39.30255 |
| `gallbladder_neck` | B | -1.05777 a -0.34223 | 3.74288 a 4.45712 | 37.42882 a 44.57118 |
| `seg_III` | B | 2.9 a 5.3 | 3.8 a 6.2 | 38 a 62 |
| `teres` | B | 1.85 a 2.15 | 3.85 a 4.15 | 38.5 a 41.5 |
| `cystic` | B | -0.31145 a -0.04855 | 4.64243 a 4.91757 | 46.42433 a 49.17567 |
| `common_hepatic_duct` | B | -0.18 a 0.18 | 5.02 a 5.38 | 50.2 a 53.8 |
| `lpv` | B | -0.25172 a 0.67905 | 5.52093 a 6.27938 | 55.20931 a 62.79383 |
| `rpv` | B | -0.76569 a 0.2 | 5.6 a 6.4 | 56 a 64 |
| `portal` | B | -0.20074 a 0.56374 | 5.79945 a 6.56283 | 57.99451 a 65.62835 |
| `pv_I` | B | -0.09145 a 0.22478 | 5.95371 a 6.31295 | 59.53714 a 63.12953 |
| `ulnar` | B | -6 a -5.85007 | 6.03501 a 6.33494 | 60.35012 a 63.34941 |
| `ha_l` | B | 0.02958 a 0.57042 | 6.1625 a 6.5375 | 61.625 a 65.375 |
| `ha_r` | B | -0.41213 a 0.01213 | 6.2456 a 6.5744 | 62.45599 a 65.74401 |
| `seg_VI` | B | -4.2 a -1.8 | 6.8 a 9.2 | 68 a 92 |
| `accessory_hv` | B | -4.0449 a -3.6351 | 6.87806 a 7.20194 | 68.78061 a 72.01939 |
| `retro_ivc` | B | -1.89518 a -0.10514 | 7.1 a 8.9 | 71 a 89 |
| `descending` | B | 2.8 a 4.8 | 11.06534 a 13 | 110.6534 a 130 |

### Hepatorrenal derecha · `ruq`

El perfil de Morison está 1.52143 cm (15.2143 mm) por detrás del eje del lóbulo derecho. El riñón termina en Y = −11 cm. El plano Y = −10.5 cm lo omite por 0.5 cm (5 mm).

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `right_lobe` | -2 a 6 | 1.77133 a 9.78866 | 2 / 20 | 4.646536 / 46.465359 | [2,5.778571] | 8.653775 / 86.537745 |
| `right_kidney` | Fuera de plano | ND | ND | ND | ND | ND |
| `morison` | -0.2 a 0.2 | 7.09604 a 7.50396 | 0 / 0 | 9.677948 / 96.779481 | [0,7.3] | 9.881909 / 98.81909 |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `thorax_costal_cartilage` | A externo | -4.61066 a -3.61271 | 0 a 0.54368 | 0 a 5.43684 |
| `thorax_ribs` | A externo | -6 a -4.11431 | 0.16661 a 4.12557 | 1.66613 a 41.25574 |
| `skin` | B | -6 a 0.6 | 0.4 a 11.6 | 4 a 116 |
| `hra_ivc` | A | -4.20663 a 4.665 | 0.65531 a 11.02077 | 6.55313 a 110.20769 |
| `thorax_liver` | A externo | -6 a 6 | 1.03602 a 13 | 10.36017 a 130 |
| `subcutis` | B | -6 a -0.2 | 1.2 a 10.8 | 12 a 108 |
| `brachial_fascia` | B | -6 a -0.6 | 1.6 a 10.4 | 16 a 104 |
| `right_lobe` | B | -2 a 6 | 1.77133 a 9.78866 | 17.71333 a 97.88665 |
| `basilic_sheath` | B | -2.45 a -1.55 | 2.55 a 3.45 | 25.5 a 34.5 |
| `basilic` | B | -1.58167 a -1.08197 | 2.56754 a 3.06882 | 25.6754 a 30.68825 |
| `gallbladder` | B | 2.38804 a 3.80996 | 2.9704 a 4.52957 | 29.70402 a 45.2957 |
| `biceps_long` | B | -6 a -5 | 3.3 a 5.3 | 33 a 53 |
| `biceps_short` | B | -5 a -3 | 3.3 a 5.3 | 33 a 53 |
| `brachial_v_b` | B | -2.11999 a -1.68001 | 3.45474 a 3.89526 | 34.54742 a 38.95258 |
| `brachial_v_a` | B | -2.91997 a -2.48003 | 3.45474 a 3.89526 | 34.54742 a 38.95258 |
| `brachial` | B | -3.6905 a -3.0895 | 3.83976 a 4.44024 | 38.3976 a 44.4024 |
| `teres` | B | 5.85 a 6 | 3.85 a 4.15 | 38.5 a 41.5 |
| `median` | B | -4.69317 a -4.39144 | 3.98453 a 4.2847 | 39.84534 a 42.84696 |
| `musculocut` | B | -5.4529 a -5.1471 | 4.12955 a 4.43045 | 41.29548 a 44.30451 |
| `brachialis` | B | -5.9 a -4.1 | 4.8 a 6.6 | 48 a 66 |
| `cystic` | B | 3.79355 a 4.05645 | 4.88743 a 5.16257 | 48.87433 a 51.62567 |
| `common_hepatic_duct` | B | 3.82 a 4.18 | 5.02 a 5.38 | 50.2 a 53.8 |
| `portal` | B | 3.63626 a 5.03041 | 5.63717 a 7.0295 | 56.37165 a 70.29501 |
| `humerus` | B | -6 a -3.75 | 5.75 a 8.25 | 57.5 a 82.5 |
| `ulnar` | B | -2.14993 a -1.85007 | 6.08755 a 6.38745 | 60.87551 a 63.87449 |
| `hepatic_proper` | B | 4.02639 a 4.47361 | 6.62501 a 7.12499 | 66.25012 a 71.24988 |
| `morison` | B | -0.2 a 0.2 | 7.09604 a 7.50396 | 70.96039 a 75.03961 |
| `retro_ivc` | B | 2.10329 a 3.8965 | 7.1 a 8.9 | 71 a 89 |
| `triceps_medial` | B | -5.8 a -4.2 | 7.3 a 8.9 | 73 a 89 |
| `triceps_long` | B | -5 a -3 | 7.5 a 9.5 | 75 a 95 |
| `triceps_lateral` | B | -6 a -5.4 | 7.59255 a 9.40745 | 75.92553 a 94.07447 |

### Dos variantes B verificadas por intersección

Se conservan sin cambios los doce registros de entrada. Las variantes que siguen se calcularon para recuperar los tres objetivos omitidos. Comparten el marco de tronco, el ancho, la profundidad, la compresión y la convención Doppler del plano del que derivan. La captura de los tres objetivos en cada caso corresponde al modelo geométrico en reposo. Estas orientaciones son propuestas docentes para el simulador.

#### `supraclavicular_oblique`

Cada componente se conserva como número de precisión doble. El origen está en cm y los vectores son unitarios.

| Clave | Valor |
| --- | --- |
| `id` | `"supraclavicular_oblique"` |
| `frame` | `"trunk"` |
| `originCm` | `[-5.279276978422942,13.726578417261646,4.339260277475669]` |
| `normal` | `[0.7154547587901781,0.5723638070321424,-0.4006546649224997]` |
| `lateral` | `[0.6246950475544243,-0.7808688094430304,0]` |
| `depthDirection` | `[-0.31285873119582863,-0.2502869849566629,-0.9162291413592125]` |
| `depthCm` | `10` |
| `widthCm` | `12` |
| `targets` | `["subclavian_a","upper","pleural_dome"]` |
| `provenance` | `"B"` |
| `compression` | `{"enabled":false,"model":"qualitative"}` |
| `doppler` | `{"enabled":true,"convention":"BART"}` |

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `subclavian_a` | -0.1578 a 0.87687 | 5.01551 a 6.02646 | 0.442338 / 4.423379 | ND | [0.3594,5.520989] | ND |
| `upper` | -1.14012 a -0.70759 | 5.19912 a 5.61365 | -0.958301 / -9.583012 | ND | [-0.923854,5.406384] | ND |
| `pleural_dome` | -0.28373 a 2.73584 | 5.63912 a 8.22858 | 0.403628 / 4.036276 | ND | [0.710591,6.918859] | ND |

| Par de ejes | Δu cm / mm | Δd cm / mm | Distancia en el plano cm / mm |
| --- | --- | --- | --- |
| `subclavian_a` → `upper` | -1.283254 / -12.832537 | -0.114605 / -1.146054 | 1.288361 / 12.883612 |
| `subclavian_a` → `pleural_dome` | 0.351191 / 3.511907 | 1.39787 / 13.9787 | 1.44131 / 14.413103 |
| `upper` → `pleural_dome` | 1.634444 / 16.344445 | 1.512475 / 15.124754 | 2.226879 / 22.268791 |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `thorax_sternum` | A externo | 3.99592 a 6 | 0.41773 a 2.69117 | 4.17726 a 26.91169 |
| `cervical_fascia` | B | 0.41077 a 1.98708 | 0.69892 a 4.01067 | 6.98924 a 40.10666 |
| `scm_clavicular` | B | -0.12118 a 1.85383 | 0.91599 a 2.8009 | 9.15994 a 28.009 |
| `platysma` | B | 1.76727 a 1.89753 | 0.97831 a 1.3394 | 9.78313 a 13.39405 |
| `omohyoid` | B | 1.30379 a 1.47571 | 2.29433 a 2.61941 | 22.94326 a 26.19415 |
| `ejv` | B | -3.18871 a -2.63433 | 2.31357 a 2.79269 | 23.1357 a 27.92687 |
| `subclavian_v` | B | 0.21619 a 1.59599 | 3.53019 a 4.63481 | 35.3019 a 46.34812 |
| `thorax_ribs` | A externo | -1.06173 a 2.68284 | 3.92725 a 9.49925 | 39.27252 a 94.99254 |
| `phrenic` | B | 1.22244 a 1.52622 | 4.31034 a 4.5068 | 43.10341 a 45.06799 |
| `hra_svc` | A | 4.6825 a 6 | 4.85528 a 7.87084 | 48.55277 a 78.70837 |
| `subclavian_a` | B | -0.1578 a 0.87687 | 5.01551 a 6.02646 | 50.15507 a 60.26465 |
| `upper` | B | -1.14012 a -0.70759 | 5.19912 a 5.61365 | 51.99117 a 56.1365 |
| `middle` | B | -1.15753 a -0.7572 | 5.42173 a 5.84888 | 54.21733 a 58.48885 |
| `svc_out` | B | 3.67916 a 4.79034 | 5.46368 a 6.6541 | 54.63675 a 66.54097 |
| `svc_intrathoracic` | B | 4.02441 a 6 | 5.50043 a 7.46247 | 55.0043 a 74.62465 |
| `lower` | B | -0.88807 a -0.48049 | 5.55639 a 6.00327 | 55.56395 a 60.03268 |
| `pleural_dome` | B | -0.28373 a 2.73584 | 5.63912 a 8.22858 | 56.39119 a 82.28575 |
| `scalene_mid` | B | -0.57534 a 0.37095 | 5.71829 a 6.84714 | 57.18286 a 68.47139 |
| `scalene_post` | B | -0.68138 a -0.06195 | 7.08257 a 7.88483 | 70.82574 a 78.84834 |
| `first_rib` | B | 1.51809 a 2.6093 | 7.9924 a 8.90844 | 79.92398 a 89.08435 |

#### `ruq_oblique`

Cada componente se conserva como número de precisión doble. El origen está en cm y los vectores son unitarios.

| Clave | Valor |
| --- | --- |
| `id` | `"ruq_oblique"` |
| `frame` | `"trunk"` |
| `originCm` | `[-8,-7.3170825813696165,5.9953720414008504]` |
| `normal` | `[0,0.9119215051751063,-0.41036467732879783]` |
| `lateral` | `[1,0,0]` |
| `depthDirection` | `[0,-0.41036467732879783,-0.9119215051751063]` |
| `depthCm` | `13` |
| `widthCm` | `12` |
| `targets` | `["right_lobe","right_kidney","morison"]` |
| `provenance` | `"B"` |
| `compression` | `{"enabled":false,"model":"qualitative"}` |
| `doppler` | `{"enabled":true,"convention":"BART"}` |

| Objetivo | u en campo cm | d desde origen cm | u de cara cm / mm | Piel a cara cm / mm | Eje [u,d] cm | Piel a eje cm / mm |
| --- | --- | --- | --- | --- | --- | --- |
| `right_lobe` | -2 a 6 | 1.75817 a 8.19528 | 2 / 20 | 4.920535 / 49.205352 | [2,6.284309] | 9.446676 / 94.466765 |
| `right_kidney` | -2 a 2 | 8.97474 a 12.05737 | -1.810291 / -18.102911 | 11.347467 / 113.474675 | [0,9.864196] | 12.710977 / 127.109766 |
| `morison` | -0.2 a 0.2 | 7.77469 a 8.18507 | 0 / 0 | 10.621467 / 106.214671 | [0,7.979879] | 10.82666 / 108.266602 |

| Par de ejes | Δu cm / mm | Δd cm / mm | Distancia en el plano cm / mm |
| --- | --- | --- | --- |
| `right_lobe` → `right_kidney` | -2 / -20 | 3.579887 / 35.798867 | 4.100681 / 41.006815 |
| `right_lobe` → `morison` | -2 / -20 | 1.69557 / 16.955703 | 2.622014 / 26.220142 |
| `right_kidney` → `morison` | 0 / 0 | -1.884316 / -18.843164 | 1.884316 / 18.843164 |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u sigue el vector lateral.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `thorax_ribs` | A externo | -6 a -3.56818 | 0 a 2.75714 | 0 a 27.57135 |
| `skin` | B | -6 a 0.6 | 0.43356 a 12.71532 | 4.33559 a 127.15318 |
| `subcutis` | B | -6 a -0.2 | 1.31083 a 11.83805 | 13.10828 a 118.3805 |
| `brachial_fascia` | B | -6 a -0.6 | 1.74946 a 11.39942 | 17.49462 a 113.99415 |
| `right_lobe` | B | -2 a 6 | 1.75817 a 8.19528 | 17.58168 a 81.95283 |
| `thorax_liver` | A externo | -6 a 6 | 2.10541 a 13 | 21.05405 a 130 |
| `hra_ivc` | A | -4.4556 a 5.30719 | 2.75229 a 12.0451 | 27.52286 a 120.45096 |
| `basilic_sheath` | B | -2.45 a -1.55 | 2.79122 a 3.77815 | 27.91218 a 37.78145 |
| `basilic` | B | -1.59838 a -1.09874 | 3.00473 a 3.53302 | 30.0473 a 35.33019 |
| `left_lobe` | B | 5.04053 a 6 | 3.03377 a 6.21297 | 30.33771 a 62.12972 |
| `seg_V` | B | 0.8 a 3.2 | 3.06536 a 5.69717 | 30.65365 a 56.9717 |
| `falciform` | B | 5.85 a 6 | 3.12019 a 3.44917 | 31.20194 a 34.4917 |
| `quadrate` | B | 4 a 6 | 3.28468 a 5.47785 | 32.84682 a 54.77853 |
| `seg_IVb` | B | 4.8 a 6 | 3.61366 a 6.24546 | 36.13658 a 62.45463 |
| `biceps_long` | B | -6 a -5 | 3.61366 a 5.80683 | 36.13658 a 58.06829 |
| `biceps_short` | B | -5 a -3 | 3.61366 a 5.80683 | 36.13658 a 58.06829 |
| `brachial_v_b` | B | -2.11998 a -1.68002 | 3.87078 a 4.3432 | 38.70778 a 43.43197 |
| `brachial_v_a` | B | -2.91995 a -2.48005 | 3.87078 a 4.3432 | 38.70778 a 43.43197 |
| `gallbladder` | B | 2.79892 a 4.32601 | 4.07957 a 5.47519 | 40.79568 a 54.75194 |
| `ha_V` | B | 1.90049 a 2.09951 | 4.10908 a 4.2302 | 41.09079 a 42.30197 |
| `teres` | B | 5.85 a 6 | 4.21678 a 4.54576 | 42.1678 a 45.45755 |
| `brachial` | B | -3.61257 a -3.0116 | 4.26833 a 4.91517 | 42.68334 a 49.15169 |
| `median` | B | -4.52294 a -4.22118 | 4.42201 a 4.74557 | 44.22013 a 47.45574 |
| `gallbladder_neck` | B | 3.21168 a 3.91077 | 4.4577 a 5.09706 | 44.57699 a 50.97063 |
| `musculocut` | B | -5.20973 a -4.90417 | 4.63568 a 4.95416 | 46.35681 a 49.54163 |
| `cystic` | B | 3.62854 a 3.89253 | 4.90539 a 5.2635 | 49.05394 a 52.63504 |
| `brachialis` | B | -5.9 a -4.1 | 5.25854 a 7.23239 | 52.58536 a 72.3239 |
| `common_hepatic_duct` | B | 3.82 a 4.18 | 5.49978 a 5.89456 | 54.99785 a 58.94556 |
| `lpv` | B | 3.78475 a 4.5647 | 6.04869 a 6.81985 | 60.48688 a 68.19846 |
| `rpv` | B | 3.422 a 4.141 | 6.1358 a 6.93075 | 61.35804 a 69.3075 |
| `portal` | B | 3.51384 a 4.84997 | 6.24736 a 7.68069 | 62.47364 a 76.80687 |
| `humerus` | B | -6 a -3.75 | 6.30029 a 9.04176 | 63.00292 a 90.41756 |
| `pv_I` | B | 3.96347 a 4.15066 | 6.46738 a 6.71752 | 64.67377 a 67.17517 |
| `ulnar` | B | -2.14993 a -1.85007 | 6.63249 a 6.97289 | 66.32489 a 69.72888 |
| `hepatic_proper` | B | 3.92197 a 4.4403 | 7.00689 a 7.83446 | 70.06886 a 78.34458 |
| `morison` | B | -0.2 a 0.2 | 7.77469 a 8.18507 | 77.74686 a 81.85072 |
| `retro_ivc` | B | 2.10238 a 3.89747 | 7.78068 a 9.75454 | 77.80683 a 97.54537 |
| `triceps_medial` | B | -5.8 a -4.2 | 8 a 9.75454 | 80 a 97.54537 |
| `triceps_long` | B | -5 a -3 | 8.21932 a 10.41249 | 82.19317 a 104.12488 |
| `triceps_lateral` | B | -6 a -5.4 | 8.32081 a 10.311 | 83.2081 a 103.10996 |
| `right_kidney` | B | -2 a 2 | 8.97474 a 12.05737 | 89.74743 a 120.57367 |

### Ocho ventanas cardíacas de referencia y dos apoyos subcostales

Fuente A documental del laboratorio 15, con poses y parámetros docentes B. Se conservan los campos de `ventanas-referencia.json`. El origen se expresa en cm, la apertura en grados, el marcador de torso en coordenadas de interfaz, los vectores en el marco del tronco y la puerta PW y la caja de color en grados y cm. Se usa el haz normalizado y se ortogonaliza la marca respecto a él. El sector incluye puntos con d positiva dentro de la apertura y distancia radial hasta la profundidad nominal. Los rangos de d son proyecciones axiales de las intersecciones, independientes de la escala de pantalla.

Las poses originales y las poses que ajusta el laboratorio se distinguen mediante el sufijo `_lab`. El laboratorio busca apoyo intercostal en las paraesternales, retrasa el origen apical 1.4 cm (14 mm) y gira A5C −12°. Las tablas de las ocho referencias emplean la pose del JSON sin esos ajustes. En las dos subcostales se incluyen también los resultados con el apoyo ajustado en reposo. La comparación superpone todas las geometrías para detectar intrusiones. Los contornos del brazo que aparezcan en una ventana cardíaca proceden de la traslación B provisional.

#### Paraesternal · eje largo · `plax`

Profundidad 17 / 170 cm / mm. Apertura 84°. Los textos de colocación y las notas pertenecen al catálogo de referencia.

| Campo | Valor del catálogo |
| --- | --- |
| `id` | plax |
| `name` | Paraesternal · eje largo |
| `shortName` | PLAX |
| `groupLabel` | Paraesternal |
| `placementGuide` | 3.er–4.º espacio intercostal izquierdo, borde esternal. Índice hacia el hombro derecho (10–11 h). |
| `clinicalNotes` | Plano exacto por ápex VI, válvula mitral y válvula aórtica de la anatomía real. VD en campo cercano; septo continuo con aorta; AI y aorta descendente atrás. |
| `indexClockLabel` | Hombro derecho (10–11 h) |
| `defaultDepthCm` | `17` |
| `defaultApertureDeg` | `84` |
| `showLiverByDefault` | `false` |
| `torsoMarker` | `{"x":0.56,"y":0.42,"angleDeg":-38}` |
| `basePose` | `{"origin":[0.29358,2.40963,6.89883],"beamDir":[0.16061,-0.38328,-0.90956],"markDir":[-0.64122,0.66005,-0.39137],"planeNormal":[0.75036,0.64609,-0.13976]}` |
| `defaultPwGate` | `{"angleDeg":16,"depthCm":7.3}` |
| `defaultColorBox` | `{"angleDeg":10,"depthCm":7.5,"widthDeg":36,"heightCm":5.8}` |
| `quickTilts` | `[{"label":"Hacia el ápex","tiltDeg":0,"rockDeg":-14},{"label":"Apoyo inicial","tiltDeg":0,"rockDeg":0},{"label":"Hacia la aorta","tiltDeg":0,"rockDeg":14}]` |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u apunta hacia la marca.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `pericardium` | B | -6.35116 a 8.32375 | 0.71261 a 13.6433 | 7.1261 a 136.43304 |
| `serous_pericardium` | B | -6.13191 a 8.18147 | 0.8783 a 13.41083 | 8.78299 a 134.10828 |
| `hra_rv` | A | -3.50562 a 3.81652 | 3.64005 a 6.8058 | 36.40047 a 68.05801 |
| `hra_cardiac_veins` | A | -3.46331 a 1.39724 | 4.02737 a 11.848 | 40.27373 a 118.48 |
| `hra_coronaries` | A | -3.69084 a -3.51446 | 4.09379 a 4.17788 | 40.93793 a 41.77875 |
| `hra_lv` | A | -6.43608 a 2.51662 | 4.2938 a 11.87782 | 42.93804 a 118.77818 |
| `lad` | B | -0.8592 a -0.19357 | 4.31143 a 4.78927 | 43.11428 a 47.89272 |
| `hra_septum` | A | -4.05756 a 2.4232 | 4.41694 a 7.11176 | 44.16936 a 71.1176 |
| `rv_inf` | B | 0.34186 a 2.89308 | 4.46992 a 6.26335 | 44.69916 a 62.6335 |
| `hra_aorta` | A | 4.06149 a 6.05799 | 5.22413 a 7.47514 | 52.24128 a 74.75138 |
| `hra_aortic_valve` | A | 2.46568 a 4.70466 | 5.5127 a 7.9428 | 55.12698 a 79.42797 |
| `ascending_aorta` | B | 3.37013 a 5.17026 | 5.69426 a 7.70952 | 56.9426 a 77.0952 |
| `rca` | B | 3.75371 a 4.1134 | 6.03277 a 6.42497 | 60.32769 a 64.24967 |
| `hra_pulmonary` | A | 6.67983 a 7.82434 | 7.48369 a 8.70899 | 74.83694 a 87.08987 |
| `hra_papillary` | A | -2.59098 a -1.03467 | 7.6627 a 9.16757 | 76.62703 a 91.67569 |
| `hra_la` | A | 0.90037 a 6.75154 | 7.71686 a 11.45202 | 77.16861 a 114.52016 |
| `papillary_al` | B | -2.39672 a -1.20682 | 7.72484 a 8.46277 | 77.24841 a 84.62766 |
| `hra_mitral` | A | 0.39164 a 3.35298 | 7.8177 a 11.47664 | 78.17703 a 114.76639 |
| `right_sup_pv` | B | 6.47886 a 6.57304 | 8.6324 a 8.80216 | 86.32399 a 88.02157 |
| `chordae_mitral_a` | B | 1.63857 a 1.79339 | 9.3802 a 9.45916 | 93.80203 a 94.59161 |
| `diaphragm` | B | -7.3232 a -2.69654 | 9.50724 a 13.64166 | 95.07243 a 136.41659 |
| `papillary_pm` | B | -2.10067 a -0.05784 | 9.51572 a 10.14485 | 95.15717 a 101.44849 |
| `chordae_mitral_p` | B | 0.59694 a 1.25334 | 9.54483 a 9.71286 | 95.44831 a 97.12863 |
| `coronary_sinus` | B | 1.65936 a 2.32868 | 9.74909 a 10.30161 | 97.49094 a 103.0161 |
| `thorax_liver` | A externo | -9.80122 a -3.69784 | 10.04945 a 12.94684 | 100.49451 a 129.46843 |
| `hra_desc_aorta` | A | 3.12011 a 5.11948 | 12.31199 a 14.04022 | 123.11995 a 140.40218 |
| `thorax_ribs` | A externo | 10.01916 a 10.80372 | 13.12553 a 13.62422 | 131.25532 a 136.24224 |

#### Paraesternal · eje corto (válvula aórtica) · `psax_ao`

Profundidad 16 / 160 cm / mm. Apertura 84°. Los textos de colocación y las notas pertenecen al catálogo de referencia.

| Campo | Valor del catálogo |
| --- | --- |
| `id` | psax_ao |
| `name` | Paraesternal · eje corto (válvula aórtica) |
| `shortName` | PSAX · Ao |
| `groupLabel` | Paraesternal |
| `placementGuide` | 3.er–4.º espacio intercostal izquierdo, rotando 90° horario desde eje largo. Índice hacia hombro izquierdo (1–2 h). |
| `clinicalNotes` | Corte transversal basal centrado en la válvula aórtica (3 velos), rodeada por AI posterior, AD, tricúspide, TSVD, válvula pulmonar y arteria pulmonar. |
| `indexClockLabel` | Hombro izquierdo (1–2 h) |
| `defaultDepthCm` | `16` |
| `defaultApertureDeg` | `84` |
| `showLiverByDefault` | `false` |
| `torsoMarker` | `{"x":0.56,"y":0.4,"angleDeg":45}` |
| `basePose` | `{"origin":[-2.07811,7.27405,4.88446],"beamDir":[0.16554,-0.65185,-0.74006],"markDir":[0.79746,0.52997,-0.28842],"planeNormal":[0.58021,-0.54243,0.60756]}` |
| `defaultPwGate` | `{"angleDeg":0,"depthCm":8.5}` |
| `defaultColorBox` | `{"angleDeg":0,"depthCm":8.5,"widthDeg":34,"heightCm":5.8}` |
| `quickTilts` | `[{"label":"Más basal (pulmonar)","tiltDeg":-10,"rockDeg":0},{"label":"Nivel aórtico","tiltDeg":0,"rockDeg":0},{"label":"Hacia mitral","tiltDeg":14,"rockDeg":0}]` |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u apunta hacia la marca.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `thorax_sternum` | A externo | -0.50976 a 0.87786 | 0.56615 a 0.98677 | 5.66149 a 9.86766 |
| `serous_pericardium` | B | -6.75714 a 6.51106 | 2.01415 a 15.11076 | 20.1415 a 151.10757 |
| `pericardium` | B | -7.03652 a 6.66581 | 2.01415 a 15.4223 | 20.1415 a 154.22299 |
| `hra_ra` | A | -6.32091 a -0.70572 | 4.79781 a 11.97867 | 47.97806 a 119.78666 |
| `hra_pulmonary` | A | 0.10362 a 2.89452 | 4.80864 a 7.16427 | 48.08643 a 71.64274 |
| `pulmonary_trunk` | B | 0.25798 a 2.71982 | 4.92579 a 7.01881 | 49.25792 a 70.18809 |
| `hra_rv` | A | -0.07273 a 0.18729 | 5.26817 a 6.11144 | 52.68169 a 61.11439 |
| `hra_la` | A | -1.52413 a 3.59604 | 6.13283 a 11.72763 | 61.32832 a 117.27627 |
| `ascending_aorta` | B | -0.84526 a 1.274 | 6.19766 a 8.27462 | 61.97662 a 82.74623 |
| `hra_aortic_valve` | A | -0.96868 a 1.24378 | 6.3609 a 8.78659 | 63.60899 a 87.86587 |
| `rca` | B | -2.31776 a -0.08017 | 6.52202 a 7.13486 | 65.22015 a 71.3486 |
| `left_main` | B | 0.68323 a 1.16679 | 7.18093 a 7.641 | 71.80926 a 76.40997 |
| `hra_coronaries` | A | 1.02739 a 1.67995 | 7.58972 a 7.83092 | 75.89718 a 78.30922 |
| `lpa` | B | 5.62009 a 6.20107 | 8.08742 a 8.82128 | 80.87415 a 88.21276 |
| `thorax_liver` | A externo | -7.73284 a -5.6421 | 8.58819 a 14.58441 | 85.88191 a 145.84405 |
| `skin` | B | -9.70148 a -8.72262 | 9.68746 a 12.72326 | 96.87455 a 127.2326 |
| `coronary_sinus` | B | -1.96569 a -0.45426 | 9.84603 a 10.84316 | 98.4603 a 108.43163 |
| `diaphragm` | B | -10.27557 a -5.57692 | 10.276 a 14.28698 | 102.76001 a 142.86982 |
| `ivc_intrathoracic` | B | -4.92285 a -3.35952 | 10.31595 a 11.9888 | 103.1595 a 119.88804 |
| `hra_ivc` | A | -6.27311 a -3.00486 | 10.51016 a 15.27092 | 105.10158 a 152.70922 |
| `left_inf_pv` | B | 2.09498 a 3.81865 | 10.93429 a 12.46999 | 109.34287 a 124.69994 |
| `right_lobe` | B | -9.99483 a -6.72975 | 11.10038 a 14.39805 | 111.0038 a 143.98054 |
| `subcutis` | B | -10.38848 a -10.08299 | 11.19829 a 12.1688 | 111.98294 a 121.68795 |
| `hra_pulmonary_veins` | A | 2.59183 a 3.56853 | 11.47703 a 12.32899 | 114.7703 a 123.28991 |
| `seg_VII` | B | -10.06556 a -7.96337 | 12.07853 a 13.77144 | 120.78529 a 137.71436 |
| `hra_desc_aorta` | A | -1.66809 a 0.13819 | 14.68643 a 15.99899 | 146.86432 a 159.98993 |

#### Paraesternal · eje corto (válvula mitral) · `psax_mv`

Profundidad 16 / 160 cm / mm. Apertura 84°. Los textos de colocación y las notas pertenecen al catálogo de referencia.

| Campo | Valor del catálogo |
| --- | --- |
| `id` | psax_mv |
| `name` | Paraesternal · eje corto (válvula mitral) |
| `shortName` | PSAX · Mitral |
| `groupLabel` | Paraesternal |
| `placementGuide` | Misma ventana paraesternal en eje corto, inclinando el haz ligeramente hacia el ápex hasta ver ambos velos mitrales. |
| `clinicalNotes` | Anillo ventricular izquierdo circular rodeando los velos mitrales («boca de pez» en diástole) con el VD semilunar en campo cercano. |
| `indexClockLabel` | Hombro izquierdo (1–2 h) |
| `defaultDepthCm` | `16` |
| `defaultApertureDeg` | `84` |
| `showLiverByDefault` | `false` |
| `torsoMarker` | `{"x":0.57,"y":0.43,"angleDeg":48}` |
| `basePose` | `{"origin":[-0.075,4.47368,4.82645],"beamDir":[0.16554,-0.65185,-0.74006],"markDir":[0.79746,0.52997,-0.28842],"planeNormal":[0.58021,-0.54243,0.60756]}` |
| `defaultPwGate` | `{"angleDeg":0,"depthCm":8.5}` |
| `defaultColorBox` | `{"angleDeg":0,"depthCm":8.5,"widthDeg":34,"heightCm":5.8}` |
| `quickTilts` | `[{"label":"Hacia aórtica","tiltDeg":-14,"rockDeg":0},{"label":"Nivel mitral","tiltDeg":0,"rockDeg":0},{"label":"Hacia papilares","tiltDeg":14,"rockDeg":0}]` |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u apunta hacia la marca.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `hra_rv` | A | -4.28928 a 1.83394 | 2.95351 a 8.87993 | 29.53507 a 88.79925 |
| `rv_inf` | B | -2.02108 a 0.46366 | 3.72973 a 5.67991 | 37.29727 a 56.79908 |
| `hra_tricuspid` | A | -4.43188 a -1.57548 | 4.57457 a 8.75599 | 45.74574 a 87.55989 |
| `lad` | B | 0.40965 a 0.80032 | 4.60977 a 4.94698 | 46.09767 a 49.46982 |
| `hra_septum` | A | -2.16508 a 1.44793 | 5.03207 a 8.58722 | 50.32067 a 85.87219 |
| `hra_coronaries` | A | -2.41602 a 3.52061 | 5.05512 a 9.20419 | 50.55117 a 92.04191 |
| `hra_cardiac_veins` | A | -3.5988 a 3.11035 | 5.1363 a 9.94807 | 51.36304 a 99.48066 |
| `hra_lv` | A | -2.32995 a 3.47277 | 5.18373 a 11.24424 | 51.83732 a 112.44241 |
| `circumflex` | B | 1.82541 a 2.1756 | 5.57874 a 5.90349 | 55.78744 a 59.0349 |
| `serous_pericardium` | B | -7.55524 a 5.75782 | 6.39471 a 14.10634 | 63.94708 a 141.06341 |
| `chordae_tricuspid` | B | -3.65696 a -3.53702 | 6.49474 a 6.64987 | 64.94741 a 66.49873 |
| `pericardium` | B | -7.55524 a 5.90674 | 6.5601 a 14.24307 | 65.60099 a 142.43075 |
| `hra_papillary` | A | 1.00284 a 1.44466 | 7.01704 a 7.47643 | 70.17039 a 74.76432 |
| `hra_ra` | A | -6.71253 a -2.93828 | 7.11186 a 9.4293 | 71.11858 a 94.29297 |
| `thorax_liver` | A externo | -8.40374 a -5.15352 | 7.60756 a 13.64341 | 76.07558 a 136.43413 |
| `chordae_mitral_a` | B | 0.25807 a 0.35744 | 8.11375 a 8.21421 | 81.13751 a 82.14212 |
| `right_lobe` | B | -7.93949 a -5.24697 | 8.50736 a 13.89116 | 85.07364 a 138.91164 |
| `central_tendon` | B | -5.76255 a -4.96494 | 8.57928 a 10.09068 | 85.79282 a 100.90677 |
| `diaphragm` | B | -8.65274 a -3.1853 | 8.64179 a 12.72846 | 86.41786 a 127.28457 |
| `chordae_mitral_p` | B | 0.26061 a 0.36084 | 9.10648 a 9.21905 | 91.0648 a 92.19049 |
| `mhv` | B | -7.45155 a -6.61538 | 9.80639 a 10.53817 | 98.06385 a 105.38165 |
| `lhv` | B | -6.15043 a -5.4177 | 10.35524 a 11.05851 | 103.5524 a 110.58505 |
| `seg_I` | B | -7.7503 a -5.00534 | 10.65875 a 13.44902 | 106.58745 a 134.49017 |
| `caudate` | B | -7.47093 a -5.09043 | 10.69929 a 13.14913 | 106.9929 a 131.49129 |
| `rpv_post` | B | -10.16183 a -9.72185 | 10.83354 a 11.34629 | 108.33538 a 113.46286 |
| `retro_ivc` | B | -9.83246 a -6.89129 | 11.00092 a 13.58254 | 110.00924 a 135.82543 |
| `bd_VII` | B | -9.35599 a -9.17644 | 11.16263 a 11.34217 | 111.62633 a 113.42166 |
| `hra_ivc` | A | -5.44637 a -4.9974 | 11.31413 a 11.86541 | 113.14133 a 118.65409 |
| `venosum` | B | -6.07675 a -5.83131 | 11.32154 a 11.5734 | 113.21544 a 115.73404 |
| `ha_VI` | B | -10.44179 a -10.29861 | 11.43776 a 11.59678 | 114.37763 a 115.96778 |
| `caudate_hv` | B | -6.8132 a -6.47395 | 11.59166 a 12.03508 | 115.91665 a 120.35078 |
| `seg_VI` | B | -10.67348 a -9.86543 | 11.85411 a 12.59656 | 118.54106 a 125.96556 |
| `thorax_ribs` | A externo | 9.81759 a 10.37795 | 12.11528 a 12.63388 | 121.15279 a 126.33879 |
| `bd_VI` | B | -10.23681 a -10.09975 | 12.27928 a 12.40238 | 122.79276 a 124.02381 |
| `hra_desc_aorta` | A | -3.61165 a -2.45265 | 14.80435 a 15.78806 | 148.0435 a 157.88058 |
| `descending` | B | -4.15411 a -3.55174 | 15.10223 a 15.51606 | 151.0223 a 155.16057 |

#### Paraesternal · eje corto (músculos papilares) · `psax_pm`

Profundidad 15 / 150 cm / mm. Apertura 82°. Los textos de colocación y las notas pertenecen al catálogo de referencia.

| Campo | Valor del catálogo |
| --- | --- |
| `id` | psax_pm |
| `name` | Paraesternal · eje corto (músculos papilares) |
| `shortName` | PSAX · Papilares |
| `groupLabel` | Paraesternal |
| `placementGuide` | Desde eje corto mitral, continuar basculando suavemente hacia el ápex hasta visualizar el tercio medio del VI. |
| `clinicalNotes` | Evalúa engrosamiento miocárdico concéntrico del VI y los músculos papilares reales junto al septo interventricular y el VD. |
| `indexClockLabel` | Hombro izquierdo (1–2 h) |
| `defaultDepthCm` | `15` |
| `defaultApertureDeg` | `82` |
| `showLiverByDefault` | `false` |
| `torsoMarker` | `{"x":0.58,"y":0.46,"angleDeg":50}` |
| `basePose` | `{"origin":[0.72121,2.71294,7.02042],"beamDir":[0.16554,-0.65185,-0.74006],"markDir":[0.79746,0.52997,-0.28842],"planeNormal":[0.58021,-0.54243,0.60756]}` |
| `defaultPwGate` | `{"angleDeg":0,"depthCm":8.5}` |
| `defaultColorBox` | `{"angleDeg":0,"depthCm":8.5,"widthDeg":34,"heightCm":5.8}` |
| `quickTilts` | `[{"label":"Hacia mitral","tiltDeg":-15,"rockDeg":0},{"label":"Nivel papilar","tiltDeg":0,"rockDeg":0},{"label":"Hacia ápex","tiltDeg":15,"rockDeg":0}]` |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u apunta hacia la marca.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `thorax_costal_cartilage` | A externo | -0.15431 a 0.36579 | 0.17751 a 0.42079 | 1.77514 a 4.20795 |
| `pericardium` | B | -6.0265 a 5.19733 | 1.35853 a 13.58721 | 13.58534 a 135.87213 |
| `serous_pericardium` | B | -6.0265 a 4.95862 | 1.67008 a 13.46139 | 16.70076 a 134.61394 |
| `hra_rv` | A | -4.63808 a 1.59915 | 3.77825 a 9.20644 | 37.78246 a 92.06443 |
| `hra_cardiac_veins` | A | -4.75197 a 4.16747 | 4.51893 a 9.78004 | 45.18927 a 97.8004 |
| `hra_coronaries` | A | -4.75615 a 1.7088 | 4.68106 a 9.37417 | 46.81063 a 93.74173 |
| `lad` | B | -0.27208 a 0.13181 | 4.69268 a 5.14756 | 46.9268 a 51.47557 |
| `hra_lv` | A | -1.786 a 4.50425 | 4.83576 a 10.72963 | 48.3576 a 107.29628 |
| `hra_septum` | A | -1.66054 a 1.7276 | 4.9221 a 8.91018 | 49.22096 a 89.10181 |
| `hra_papillary` | A | -3.32131 a 2.28886 | 5.16397 a 8.5432 | 51.63966 a 85.43199 |
| `moderator` | B | -1.89529 a -1.40011 | 6.86965 a 7.3404 | 68.69648 a 73.40399 |
| `right_lobe` | B | -6.78799 a -5.64308 | 7.80869 a 13.49255 | 78.08695 a 134.92554 |
| `left_lobe` | B | -6.84925 a -1.89532 | 7.96527 a 13.95262 | 79.65273 a 139.52617 |
| `papillary_al` | B | 0.45485 a 1.20785 | 8.06014 a 8.76733 | 80.60138 a 87.67332 |
| `thorax_liver` | A externo | -7.05062 a 1.58581 | 8.09567 a 14.40624 | 80.95673 a 144.06238 |
| `seg_IVa` | B | -7.0392 a -4.13954 | 8.38946 a 11.31213 | 83.89459 a 113.12129 |
| `central_tendon` | B | -3.64692 a -0.46494 | 9.20692 a 11.28607 | 92.06921 a 112.86068 |
| `diaphragm` | B | -5.06282 a 2.84254 | 9.58436 a 13.86588 | 95.84356 a 138.65877 |
| `seg_II` | B | -4.36112 a -2.77535 | 9.60147 a 11.05067 | 96.01468 a 110.50672 |
| `quadrate` | B | -8.00607 a -6.90185 | 9.94784 a 10.9173 | 99.47842 a 109.17303 |
| `hra_ivc` | A | -6.31373 a -5.40212 | 9.95451 a 10.42184 | 99.54508 a 104.21836 |
| `bd_IVa` | B | -7.35552 a -5.51922 | 9.97626 a 11.01535 | 99.76264 a 110.15353 |
| `gallbladder` | B | -9.72875 a -8.53664 | 10.21926 a 11.60123 | 102.19256 a 116.01234 |
| `seg_V` | B | -9.62576 a -9.12006 | 10.49143 a 11.50412 | 104.91426 a 115.04116 |
| `gallbladder_neck` | B | -9.14762 a -8.60714 | 10.59953 a 11.19635 | 105.9953 a 111.96349 |
| `seg_IVb` | B | -7.02335 a -6.35545 | 10.87793 a 11.42095 | 108.77933 a 114.20945 |
| `cystic` | B | -8.71634 a -8.54622 | 10.89562 a 11.01449 | 108.9562 a 110.14487 |
| `lhv` | B | -4.36872 a -3.636 | 10.97568 a 11.67895 | 109.75682 a 116.78946 |
| `bd_II` | B | -7.88081 a -7.12457 | 11.22897 a 11.4499 | 112.28974 a 114.49898 |
| `left_hepatic_duct` | B | -8.1779 a -7.46169 | 11.26596 a 11.57214 | 112.65958 a 115.72145 |
| `bd_IVb` | B | -8.13789 a -7.88127 | 11.36704 a 11.54654 | 113.67035 a 115.46537 |
| `common_hepatic_duct` | B | -8.59123 a -8.08836 | 11.37515 a 11.93593 | 113.75153 a 119.35928 |
| `ha_I` | B | -5.50698 a -5.30648 | 11.40932 a 11.61841 | 114.09321 a 116.18414 |
| `bd_III` | B | -8.1018 a -7.79295 | 11.41334 a 11.60137 | 114.13344 a 116.0137 |
| `lpv` | B | -8.53526 a -6.88603 | 11.52175 a 12.72687 | 115.21748 a 127.26867 |
| `rpv` | B | -8.58668 a -8.18524 | 12.28568 a 12.48701 | 122.85676 a 124.87009 |
| `ha_l` | B | -7.86386 a -7.21288 | 12.32917 a 12.80319 | 123.29169 a 128.03187 |
| `portal` | B | -8.0558 a -7.88866 | 12.56991 a 12.7581 | 125.69909 a 127.58098 |

#### Apical · cuatro cámaras · `a4c`

Profundidad 18 / 180 cm / mm. Apertura 84°. Los textos de colocación y las notas pertenecen al catálogo de referencia.

| Campo | Valor del catálogo |
| --- | --- |
| `id` | a4c |
| `name` | Apical · cuatro cámaras |
| `shortName` | A4C |
| `groupLabel` | Apical |
| `placementGuide` | 5.º espacio intercostal en línea medioclavicular izquierda (punto de impulso máximo). Índice hacia la izquierda del paciente (3 h). |
| `clinicalNotes` | Plano por ápex VI, válvula mitral y válvula tricúspide: muestra simultáneamente VI, VD, AI, AD, septo vertical y ambas válvulas AV. |
| `indexClockLabel` | Izquierda / camilla (3 h) |
| `defaultDepthCm` | `18` |
| `defaultApertureDeg` | `84` |
| `showLiverByDefault` | `false` |
| `torsoMarker` | `{"x":0.72,"y":0.57,"angleDeg":90}` |
| `basePose` | `{"origin":[6.32617,-4.23027,5.23564],"beamDir":[-0.66775,0.40685,-0.62337],"markDir":[0.74136,0.28804,-0.60615],"planeNormal":[-0.06705,-0.86689,-0.49396]}` |
| `defaultPwGate` | `{"angleDeg":10,"depthCm":10.4}` |
| `defaultColorBox` | `{"angleDeg":4,"depthCm":10,"widthDeg":38,"heightCm":6.4}` |
| `quickTilts` | `[{"label":"Hacia posterior","tiltDeg":-12,"rockDeg":0},{"label":"4 cámaras","tiltDeg":0,"rockDeg":0},{"label":"Abrir 5.ª cámara","tiltDeg":14,"rockDeg":0}]` |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u apunta hacia la marca.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `hra_lv` | A | -1.24659 a 4.47971 | 0.76195 a 10.52419 | 7.61946 a 105.24187 |
| `hra_coronaries` | A | -5.81829 a 3.78301 | 1.60932 a 9.69518 | 16.09322 a 96.95175 |
| `hra_cardiac_veins` | A | -5.70152 a 4.11819 | 1.69168 a 9.83026 | 16.91677 a 98.30259 |
| `hra_rv` | A | -5.62184 a -0.38296 | 1.89114 a 10.10091 | 18.91135 a 101.00909 |
| `hra_septum` | A | -1.58622 a 0.47752 | 2.0471 a 9.99 | 20.47101 a 99.9 |
| `pericardium` | B | -6.83495 a 5.80265 | 2.30605 a 15.49565 | 23.06046 a 154.95648 |
| `serous_pericardium` | B | -6.62432 a 5.59203 | 2.52587 a 15.27582 | 25.25873 a 152.75821 |
| `hra_papillary` | A | 0.79961 a 2.45748 | 3.9438 a 7.94096 | 39.43797 a 79.4096 |
| `lad` | B | -1.99318 a -1.65201 | 4.52407 a 4.90893 | 45.2407 a 49.08934 |
| `circumflex` | B | 3.2246 a 3.5247 | 7.08646 a 7.37366 | 70.86458 a 73.73662 |
| `moderator` | B | -2.93965 a -2.66157 | 7.57464 a 7.84742 | 75.74644 a 78.47419 |
| `hra_tricuspid` | A | -5.20999 a -0.53882 | 7.94 a 10.17044 | 79.39996 a 101.70444 |
| `hra_mitral` | A | -0.3361 a 3.62449 | 8.9425 a 10.70607 | 89.425 a 107.06073 |
| `hra_ra` | A | -6.12088 a 0.08351 | 9.39681 a 14.16053 | 93.96815 a 141.60534 |
| `hra_la` | A | -1.44805 a 4.21445 | 9.57699 a 15.74623 | 95.76985 a 157.46227 |
| `left_inf_pv` | B | 3.66814 a 4.51655 | 10.36924 a 11.18711 | 103.69236 a 111.87106 |
| `hra_pulmonary_veins` | A | -2.15361 a 5.37455 | 11.11257 a 16.17722 | 111.12566 a 161.77225 |
| `rca` | B | -3.56755 a -3.23533 | 11.2456 a 11.60479 | 112.45603 a 116.04792 |
| `skin` | B | -10.67473 a -4.13784 | 11.83554 a 17.51794 | 118.35538 a 175.17942 |
| `subcutis` | B | -11.5496 a -5.00212 | 12.71484 a 17.291 | 127.14844 a 172.91002 |
| `thorax_ribs` | A externo | 8.74808 a 10.43927 | 13.09259 a 14.4693 | 130.92595 a 144.69301 |
| `brachial_fascia` | B | -11.96949 a -5.45143 | 13.1545 a 17.15465 | 131.54498 a 171.54647 |
| `basilic` | B | -9.51328 a -8.99301 | 13.30684 a 13.90367 | 133.06838 a 139.03674 |
| `right_inf_pv` | B | -0.03034 a 0.4602 | 13.9458 a 14.30055 | 139.45798 a 143.00555 |
| `brachial_v_b` | B | -9.49361 a -9.03497 | 13.95403 a 14.44391 | 139.54031 a 144.43913 |
| `hra_desc_aorta` | A | 3.50388 a 5.09699 | 14.06826 a 15.5839 | 140.68257 a 155.83902 |
| `brachial_v_a` | B | -9.83706 a -9.36528 | 14.28965 a 14.76346 | 142.89648 a 147.63456 |
| `biceps_short` | B | -10.24998 a -9.73341 | 14.79655 a 15.14136 | 147.9655 a 151.4136 |
| `brachial` | B | -9.81697 a -9.24548 | 14.99388 a 15.44043 | 149.93878 a 154.40432 |
| `coracobrachialis` | B | -9.68482 a -8.51177 | 15.02262 a 15.85783 | 150.22621 a 158.5783 |
| `ulnar` | B | -8.33301 a -8.02548 | 15.34624 a 15.67273 | 153.46244 a 156.72727 |
| `profunda` | B | -7.98789 a -7.8553 | 16.13042 a 16.1955 | 161.30417 a 161.955 |

#### Apical · cinco cámaras · `a5c`

Profundidad 17 / 170 cm / mm. Apertura 84°. Los textos de colocación y las notas pertenecen al catálogo de referencia.

| Campo | Valor del catálogo |
| --- | --- |
| `id` | a5c |
| `name` | Apical · cinco cámaras |
| `shortName` | A5C |
| `groupLabel` | Apical |
| `placementGuide` | Desde apical 4 cámaras, inclinar la cola de la sonda hacia abajo para dirigir el haz anteriormente hacia el TSVI y válvula aórtica. |
| `clinicalNotes` | Incorpora el TSVI y la válvula/raíz aórtica («quinta cámara») alineados con el haz: ventana clave para Doppler PW de VTI del TSVI. |
| `indexClockLabel` | Izquierda / camilla (3 h) |
| `defaultDepthCm` | `17` |
| `defaultApertureDeg` | `84` |
| `showLiverByDefault` | `false` |
| `torsoMarker` | `{"x":0.72,"y":0.58,"angleDeg":84}` |
| `basePose` | `{"origin":[7.50021,-5.74847,4.946],"beamDir":[-0.66021,0.57752,-0.48019],"markDir":[0.72922,0.646,-0.22567],"planeNormal":[0.17987,-0.49916,-0.84764]}` |
| `defaultPwGate` | `{"angleDeg":2,"depthCm":11.4}` |
| `defaultColorBox` | `{"angleDeg":2,"depthCm":11.2,"widthDeg":30,"heightCm":6.2}` |
| `quickTilts` | `[{"label":"Volver a 4C","tiltDeg":-14,"rockDeg":0},{"label":"5 cámaras","tiltDeg":0,"rockDeg":0},{"label":"Más anterior","tiltDeg":10,"rockDeg":0}]` |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u apunta hacia la marca.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `hra_lv` | A | -1.70955 a 3.53006 | 2.32741 a 12.43162 | 23.27406 a 124.31616 |
| `hra_cardiac_veins` | A | -5.94751 a 3.31655 | 2.61524 a 11.93233 | 26.15237 a 119.32331 |
| `pericardium` | B | -8.43537 a 7.15088 | 2.91096 a 16.93371 | 29.10964 a 169.33713 |
| `hra_coronaries` | A | -6.15045 a 2.03927 | 2.9722 a 12.37019 | 29.72202 a 123.70189 |
| `serous_pericardium` | B | -8.27505 a 6.99056 | 3.07477 a 16.93371 | 30.74771 a 169.33713 |
| `hra_rv` | A | -5.8277 a -0.49607 | 3.27173 a 11.84184 | 32.71728 a 118.41842 |
| `hra_septum` | A | -2.28979 a 1.64607 | 3.37514 a 11.75308 | 33.75137 a 117.53082 |
| `left_lobe` | B | -6.24636 a -4.64651 | 5.16452 a 7.6494 | 51.6452 a 76.49397 |
| `hra_papillary` | A | -4.43722 a 1.2633 | 5.3387 a 7.68621 | 53.38703 a 76.86213 |
| `falciform` | B | -6.58271 a -6.32143 | 7.10282 a 7.36719 | 71.02816 a 73.67186 |
| `thorax_liver` | A externo | -7.24796 a -6.62112 | 7.9164 a 15.57374 | 79.16404 a 155.73739 |
| `right_lobe` | B | -10.75949 a -6.34544 | 7.95275 a 13.16182 | 79.5275 a 131.61819 |
| `circumflex` | B | 2.56741 a 2.92602 | 8.68977 a 9.3326 | 86.8977 a 93.32596 |
| `hra_tricuspid` | A | -5.83016 a -1.04848 | 9.02746 a 11.75785 | 90.27456 a 117.57853 |
| `chordae_tricuspid` | B | -3.47971 a -3.35615 | 9.70841 a 9.93919 | 97.0841 a 99.39187 |
| `hra_ra` | A | -6.60304 a -0.29851 | 9.82701 a 15.97597 | 98.2701 a 159.75966 |
| `skin` | B | -10.40283 a -6.37998 | 11.55351 a 15.75741 | 115.53514 a 157.57406 |
| `hra_la` | A | 0.50124 a 4.63381 | 11.84051 a 15.05723 | 118.40507 a 150.57232 |
| `hra_aortic_valve` | A | -0.42185 a 1.4594 | 12.03767 a 13.75257 | 120.37674 a 137.52567 |
| `subcutis` | B | -10.94281 a -8.05165 | 12.15322 a 14.97234 | 121.5322 a 149.72339 |
| `brachial_fascia` | B | -11.2128 a -9.09096 | 12.45307 a 14.36504 | 124.53073 a 143.65042 |
| `rca` | B | -4.30568 a -3.98962 | 12.50081 a 12.8616 | 125.00805 a 128.61598 |
| `ascending_aorta` | B | 0.08414 a 1.20535 | 12.66593 a 13.68509 | 126.65931 a 136.85094 |
| `hra_pulmonary_veins` | A | -2.03339 a 5.41717 | 12.87787 a 16.94754 | 128.77868 a 169.47544 |
| `lpa` | B | 3.83268 a 6.05151 | 12.90225 a 14.84699 | 129.02247 a 148.4699 |
| `hra_pulmonary` | A | 0.0219 a 5.63046 | 13.90909 a 16.90211 | 139.09093 a 169.02112 |
| `hra_svc` | A | -1.44799 a -0.93014 | 15.84161 a 16.04532 | 158.41607 a 160.45322 |
| `hra_aorta` | A | 4.8024 a 5.35139 | 16.12178 a 16.30757 | 161.21784 a 163.07573 |
| `rpa` | B | 1.06337 a 1.92298 | 16.61737 a 16.96671 | 166.17372 a 169.6671 |

#### Subxifoidea · cuatro cámaras · `subx_4c`

Profundidad 21 / 210 cm / mm. Apertura 86°. Los textos de colocación y las notas pertenecen al catálogo de referencia.

| Campo | Valor del catálogo |
| --- | --- |
| `id` | subx_4c |
| `name` | Subxifoidea · cuatro cámaras |
| `shortName` | Subx · 4C |
| `groupLabel` | Subxifoidea |
| `placementGuide` | Región subcostal/epigástrica bajo apófisis xifoides, apuntando hacia el hombro izquierdo. Índice hacia la izquierda (3 h). |
| `clinicalNotes` | Utiliza el lóbulo izquierdo hepático como ventana acústica. El VD y la AD quedan adyacentes al hígado; excelente para valorar septo interauricular. |
| `indexClockLabel` | Izquierda del paciente (3 h) |
| `defaultDepthCm` | `21` |
| `defaultApertureDeg` | `86` |
| `showLiverByDefault` | `true` |
| `torsoMarker` | `{"x":0.5,"y":0.69,"angleDeg":88}` |
| `basePose` | `{"origin":[-2.2,-11.4,5.2],"beamDir":[0.2092,0.89102,-0.4029],"markDir":[0.97443,-0.22451,0.00945],"planeNormal":[-0.08203,-0.39457,-0.9152]}` |
| `defaultPwGate` | `{"angleDeg":0,"depthCm":8.5}` |
| `defaultColorBox` | `{"angleDeg":0,"depthCm":8.5,"widthDeg":34,"heightCm":5.8}` |
| `quickTilts` | `[{"label":"Más hepática","tiltDeg":-10,"rockDeg":0},{"label":"4 cámaras subx.","tiltDeg":0,"rockDeg":0},{"label":"Más anterior","tiltDeg":12,"rockDeg":0}]` |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u apunta hacia la marca.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `thorax_liver` | A externo | -2.25841 a 4.50372 | 0.90451 a 6.58106 | 9.04507 a 65.81059 |
| `hra_ivc` | A | -1.59567 a -1.37277 | 1.47211 a 1.77598 | 14.7211 a 17.75981 |
| `right_lobe` | B | -5.49692 a -2.092 | 2.98535 a 6.71671 | 29.85352 a 67.16709 |
| `left_lobe` | B | -1.0353 a 2.33751 | 3.49112 a 6.97772 | 34.91119 a 69.77724 |
| `seg_VIII` | B | -4.74573 a -4.49528 | 4.97014 a 5.15228 | 49.7014 a 51.52285 |
| `falciform` | B | -1.13461 a -0.78979 | 5.06743 a 5.80831 | 50.67432 a 58.08307 |
| `pericardium` | B | -7.24993 a 6.24969 | 6.05072 a 19.32145 | 60.50722 a 193.21455 |
| `serous_pericardium` | B | -7.03425 a 6.03268 | 6.10149 a 19.27069 | 61.01488 a 192.70689 |
| `hra_rv` | A | -3.07572 a 2.77791 | 7.46145 a 13.34673 | 74.61447 a 133.46734 |
| `hra_coronaries` | A | -3.22016 a 3.08155 | 7.59629 a 16.15668 | 75.96291 a 161.56682 |
| `hra_ra` | A | -6.15277 a -1.70295 | 7.60933 a 16.9493 | 76.09332 a 169.49297 |
| `hra_cardiac_veins` | A | -3.05618 a 6.34776 | 7.68346 a 16.67395 | 76.83464 a 166.73951 |
| `hra_papillary` | A | 0.31082 a 3.7767 | 7.94669 a 13.32165 | 79.46693 a 133.21654 |
| `skin` | B | -9.89451 a -7.44333 | 7.982 a 18.52292 | 79.81997 a 185.22922 |
| `hra_tricuspid` | A | -3.12814 a -0.32297 | 8.08366 a 12.98799 | 80.83663 a 129.87989 |
| `hra_lv` | A | -1.58374 a 6.11384 | 8.35183 a 15.80612 | 83.51833 a 158.06118 |
| `hra_septum` | A | -1.4717 a 2.55999 | 8.59317 a 15.14536 | 85.93171 a 151.45357 |
| `subcutis` | B | -10.62138 a -8.36352 | 8.96878 a 18.11591 | 89.68781 a 181.15912 |
| `brachial_fascia` | B | -11.02645 a -8.82362 | 9.46217 a 17.88538 | 94.62173 a 178.85382 |
| `papillary_al` | B | 2.50775 a 3.42704 | 10.1313 a 11.41037 | 101.31297 a 114.10372 |
| `chordae_tricuspid` | B | -2.03022 a -1.69915 | 10.23514 a 10.52633 | 102.35141 a 105.26332 |
| `ulnar` | B | -10.67562 a -10.40902 | 11.16231 a 11.4596 | 111.62308 a 114.59601 |
| `rca` | B | -4.13791 a -3.7959 | 11.57029 a 12.04612 | 115.70291 a 120.46121 |
| `profunda` | B | -11.36588 a -11.01469 | 11.82865 a 12.21311 | 118.2865 a 122.1311 |
| `hra_aortic_valve` | A | -3.01057 a -0.59459 | 13.72585 a 16.3097 | 137.25853 a 163.09702 |
| `humerus` | B | -13.37391 a -12.89084 | 13.82374 a 16.19069 | 138.23738 a 161.90694 |
| `circumflex` | B | 3.18759 a 3.44203 | 14.04212 a 14.36053 | 140.42121 a 143.60526 |
| `thorax_ribs` | A externo | -13.77164 a 12.24209 | 14.08051 a 16.39582 | 140.80506 a 163.95816 |
| `hra_svc` | A | -7.09544 a -4.52557 | 14.4638 a 19.51353 | 144.63797 a 195.13529 |
| `ascending_aorta` | B | -4.06368 a -0.80797 | 14.52894 a 20.82825 | 145.28936 a 208.28251 |
| `hra_aorta` | A | -4.08449 a -1.49026 | 14.76343 a 20.94706 | 147.63428 a 209.47056 |
| `radial` | B | -14.25032 a -13.97213 | 15.0462 a 15.45197 | 150.46201 a 154.51975 |
| `svc_intrathoracic` | B | -6.47206 a -3.91507 | 15.09208 a 18.96632 | 150.92075 a 189.66324 |
| `subscapularis` | B | -13.27163 a -11.76864 | 15.3476 a 17.34126 | 153.476 a 173.41263 |
| `left_main` | B | -1.40702 a -1.26163 | 15.56953 a 15.82153 | 155.69534 a 158.21527 |
| `hra_la` | A | -0.99766 a 0.95488 | 16.62493 a 18.70809 | 166.24934 a 187.08089 |
| `hra_pulmonary` | A | -3.71962 a -0.18025 | 17.12335 a 19.80205 | 171.23352 a 198.02054 |
| `pulmonary_trunk` | B | -2.76307 a -0.73524 | 17.3734 a 18.66261 | 173.73401 a 186.62612 |
| `rpa` | B | -3.68801 a -1.57607 | 17.90246 a 19.30174 | 179.02459 a 193.01736 |
| `lpa` | B | -1.94369 a 1.34414 | 18.05998 a 19.67009 | 180.59977 a 196.70086 |
| `hra_pulmonary_veins` | A | 0.10261 a 1.07493 | 18.20719 a 19.29742 | 182.07186 a 192.9742 |

#### Subxifoidea · vena cava inferior (VCI) · `subx_ivc`

Profundidad 21 / 210 cm / mm. Apertura 82°. Los textos de colocación y las notas pertenecen al catálogo de referencia.

| Campo | Valor del catálogo |
| --- | --- |
| `id` | subx_ivc |
| `name` | Subxifoidea · vena cava inferior (VCI) |
| `shortName` | Subx · VCI |
| `groupLabel` | Subxifoidea |
| `placementGuide` | Desde subxifoidea 4 cámaras, rotar 90° antihorario con el índice apuntando hacia la cabeza del paciente (12 h). |
| `clinicalNotes` | Plano sagital longitudinal que atraviesa el hígado y sigue la desembocadura de la VCI y venas suprahepáticas reales en la aurícula derecha. |
| `indexClockLabel` | Cabeza del paciente (12 h) |
| `defaultDepthCm` | `21` |
| `defaultApertureDeg` | `82` |
| `showLiverByDefault` | `true` |
| `torsoMarker` | `{"x":0.48,"y":0.69,"angleDeg":0}` |
| `basePose` | `{"origin":[-4.8,-12.6,5.6],"beamDir":[0.01446,0.83403,-0.55152],"markDir":[0.09792,0.54775,0.83089],"planeNormal":[0.99509,-0.06602,-0.07375]}` |
| `defaultPwGate` | `{"angleDeg":0,"depthCm":8.5}` |
| `defaultColorBox` | `{"angleDeg":0,"depthCm":8.5,"widthDeg":34,"heightCm":5.8}` |
| `quickTilts` | `[{"label":"Hacia aorta abd.","tiltDeg":14,"rockDeg":0},{"label":"Eje largo VCI","tiltDeg":0,"rockDeg":0},{"label":"Hacia derecha","tiltDeg":-12,"rockDeg":0}]` |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u apunta hacia la marca.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `thorax_liver` | A externo | -8.81624 a 1.36959 | 0.50307 a 12.28205 | 5.03072 a 122.82053 |
| `gallbladder_fundus` | B | -2.32021 a -1.19367 | 2.13637 a 3.13242 | 21.36373 a 31.3242 |
| `right_lobe` | B | -6.31869 a 2.73931 | 2.16127 a 10.98132 | 21.61269 a 109.8132 |
| `gallbladder` | B | -2.4042 a -0.85883 | 2.9366 a 5.55542 | 29.36597 a 55.55422 |
| `seg_V` | B | -1.95321 a -0.78849 | 4.03836 a 5.33948 | 40.38361 a 53.39479 |
| `gallbladder_neck` | B | -1.85905 a -1.26036 | 4.14414 a 4.75338 | 41.44143 a 47.53384 |
| `retro_ivc` | B | -5.76927 a -1.79134 | 5.27777 a 10.80197 | 52.77772 a 108.0197 |
| `bd_V` | B | -1.76888 a -1.58156 | 5.32368 a 5.50944 | 53.23684 a 55.09438 |
| `rpv` | B | -3.14481 a -2.27667 | 5.56455 a 6.57516 | 55.64547 a 65.75163 |
| `right_hepatic_duct` | B | -1.96896 a -1.66773 | 5.88197 a 6.20703 | 58.81971 a 62.07028 |
| `ha_r` | B | -2.94448 a -2.57012 | 5.93635 a 6.27423 | 59.36348 a 62.74226 |
| `bd_VI` | B | -3.00125 a -2.74437 | 6.09846 a 6.30768 | 60.98464 a 63.07682 |
| `bd_VIII` | B | -1.29021 a -1.05707 | 6.11889 a 6.33027 | 61.18886 a 63.30266 |
| `bd_VII` | B | -2.53119 a -2.32754 | 6.6338 a 6.91785 | 66.33805 a 69.17854 |
| `pericardium` | B | -3.25782 a 8.96463 | 7.21518 a 20.03585 | 72.15182 a 200.35849 |
| `serous_pericardium` | B | -3.00886 a 8.74251 | 7.41365 a 19.87235 | 74.13646 a 198.72346 |
| `thorax_costal_cartilage` | A externo | 6.7331 a 10.72147 | 7.74555 a 16.90868 | 77.45548 a 169.0868 |
| `diaphragm` | B | -4.06056 a -0.03181 | 7.97733 a 11.99372 | 79.77331 a 119.93724 |
| `hra_ivc` | A | -5.18122 a -0.2102 | 8.84253 a 13.38505 | 88.42527 a 133.85046 |
| `accessory_hv` | B | -2.78899 a -2.41381 | 9.18448 a 9.70494 | 91.84478 a 97.04945 |
| `hra_ra` | A | -0.67996 a 4.92133 | 9.38799 a 17.06432 | 93.87986 a 170.64321 |
| `rhv` | B | -2.47608 a -1.77505 | 9.57481 a 10.40623 | 95.74812 a 104.06234 |
| `hra_la` | A | -0.08815 a 0.51158 | 16.22542 a 17.55283 | 162.2542 a 175.52827 |
| `hra_pulmonary_veins` | A | -1.25819 a 1.63238 | 16.3379 a 18.46295 | 163.37897 a 184.62947 |
| `hra_svc` | A | 1.8368 a 6.01414 | 16.59359 a 20.51895 | 165.93595 a 205.18949 |
| `right_inf_pv` | B | -1.6964 a -0.5735 | 16.60949 a 17.58475 | 166.09494 a 175.84747 |
| `svc_intrathoracic` | B | 2.6938 a 5.80208 | 16.70921 a 20.6228 | 167.09208 a 206.22799 |
| `thorax_ribs` | A externo | -7.33878 a -4.82408 | 18.03941 a 20.4384 | 180.39411 a 204.38401 |
| `right_sup_pv` | B | 0.98425 a 1.99743 | 18.72555 a 20.00684 | 187.25551 a 200.06838 |

#### `subx_4c_lab` · apoyo de reposo

El blanco se fija a 9 cm (90 mm) del origen original sobre el haz unitario. Se conserva X, se suma 0.5 cm a Y y se limita al intervalo [−11.8,−9.8] cm. Se fija Z = 7.5 cm (75 mm) y se orienta el haz al blanco. La marca se proyecta en el plano ortogonal al haz.

| Campo | Valor |
| --- | --- |
| `id` | `"subx_4c_lab"` |
| `originCm` | `[-2.2,-10.9,7.5]` |
| `frame` | `"trunk"` |
| `depthDirection` | `[0.1929664022256264,0.7706334421115425,-0.6073615607785973]` |
| `lateral` | `[0.972677739085011,-0.23166881973368442,0.015085551089466187]` |
| `normal` | `[0.12908130577496119,0.5936780742645946,0.7942822927882212]` |
| `depthCm` | `21` |
| `angle` | `86` |

Para estimar la profundidad desde la envolvente anterior se prolonga hacia atrás el rayo del sector que llega al punto más cercano de cada contorno. Aquí la distancia es radial, medida a lo largo de ese rayo. El resultado está limitado por la aproximación de superficie del laboratorio.

| id | u del punto cm | d axial cm | Desde la sonda cm / mm | Desde envolvente B cm / mm |
| --- | --- | --- | --- | --- |
| `right_lobe` | -4.9724 | 5.37164 | 7.319793 / 73.197925 | 10.828629 / 108.286293 |
| `left_lobe` | 0.65757 | 6.10826 | 6.143549 / 61.435491 | 8.744663 / 87.446634 |
| `pericardium` | -3.95837 | 6.46607 | 7.581473 / 75.814726 | 10.61938 / 106.193797 |
| `serous_pericardium` | -3.74276 | 6.53089 | 7.527331 / 75.273311 | 10.515314 / 105.153144 |
| `falciform` | -1.20929 | 7.13209 | 7.233885 / 72.338851 | 9.868192 / 98.681924 |
| `hra_rv` | 0.54005 | 8.00788 | 8.026069 / 80.260689 | 10.620573 / 106.20573 |
| `skin` | -7.58036 | 8.12894 | 11.114927 / 111.149266 | 14.635193 / 146.351928 |
| `hra_coronaries` | -3.42033 | 8.32175 | 8.997233 / 89.97233 | 11.804899 / 118.048991 |
| `hra_ra` | -3.74385 | 8.37926 | 9.177604 / 91.776044 | 12.02111 / 120.211096 |
| `hra_papillary` | 0.00859 | 8.42013 | 8.420137 / 84.201367 | 11.012164 / 110.121643 |
| `hra_cardiac_veins` | -3.18235 | 8.48156 | 9.058932 / 90.589319 | 11.833188 / 118.331878 |
| `hra_tricuspid` | -3.22377 | 8.86915 | 9.43687 / 94.3687 | 12.200731 / 122.007312 |
| `subcutis` | -8.40444 | 9.01266 | 12.323253 / 123.232531 | 15.843519 / 158.435192 |
| `hra_lv` | 3.09866 | 9.08125 | 9.595353 / 95.953532 | 12.306457 / 123.064574 |
| `hra_septum` | 2.55725 | 9.31948 | 9.663969 / 96.639694 | 12.331807 / 123.318067 |
| `brachial_fascia` | -8.81648 | 9.45451 | 12.927416 / 129.274164 | 16.447683 / 164.476826 |
| `chordae_tricuspid` | -1.22864 | 10.57272 | 10.643872 / 106.438721 | 13.257476 / 132.574758 |
| `papillary_al` | 2.87251 | 10.91207 | 11.283825 / 112.83825 | 13.945313 / 139.453134 |
| `ulnar` | -10.24085 | 10.98196 | 15.015939 / 150.159391 | 18.536205 / 185.362053 |
| `rca` | -4.1146 | 11.83561 | 12.530429 / 125.304293 | 15.280691 / 152.806914 |
| `profunda` | -10.89668 | 11.93565 | 16.161599 / 161.61599 | 19.649281 / 196.492808 |
| `chordae_mitral_a` | 1.95588 | 13.02077 | 13.166849 / 131.668487 | 15.779077 / 157.790771 |
| `thorax_ribs` | 12.35795 | 13.25227 | 18.120199 / 181.201989 | 21.494794 / 214.947936 |
| `humerus` | -12.50064 | 13.4053 | 18.329429 / 183.294288 | 21.849695 / 218.49695 |
| `hra_mitral` | -1.34606 | 13.86728 | 13.93246 / 139.324597 | 16.540282 / 165.402818 |
| `hra_la` | -1.4707 | 13.96564 | 14.042865 / 140.428649 | 16.653069 / 166.53069 |
| `subscapularis` | -12.5243 | 14.27204 | 18.988131 / 189.881315 | 22.417724 / 224.177245 |
| `triceps_long` | -12.9512 | 14.49651 | 19.439196 / 194.391956 | 22.89466 / 228.946604 |
| `circumflex` | 3.46691 | 14.54729 | 14.954698 / 149.546978 | 17.602942 / 176.02942 |
| `scapula` | -13.04871 | 14.98803 | 19.872337 / 198.723367 | 23.290697 / 232.906968 |
| `latissimus` | -12.09066 | 15.34112 | 19.532898 / 195.328976 | 22.821334 / 228.213339 |
| `hra_svc` | -5.29975 | 15.60661 | 16.481916 / 164.81916 | 19.225451 / 192.254513 |
| `teres_major` | -13.17872 | 15.64339 | 20.454687 / 204.546871 | 23.827901 / 238.279009 |
| `infraspinatus` | -13.8445 | 15.79018 | 21 / 210 | 24.428357 / 244.283566 |
| `right_sup_pv` | -4.47743 | 17.36891 | 17.936739 / 179.36739 | 20.619755 / 206.197546 |
| `hra_pulmonary` | -4.51682 | 17.51793 | 18.090865 / 180.908647 | 20.773917 / 207.739166 |
| `left_sup_pv` | 0.85743 | 18.06843 | 18.088761 / 180.887607 | 20.681407 / 206.814069 |
| `hra_desc_aorta` | -2.04908 | 20.75292 | 20.853836 / 208.538358 | 23.462127 / 234.621274 |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u apunta hacia la marca.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `right_lobe` | B | -5.74858 a -2.78966 | 5.37164 a 6.99057 | 53.71644 a 69.90566 |
| `left_lobe` | B | -0.65821 a 1.91267 | 6.10826 a 7.37874 | 61.08256 a 73.78742 |
| `pericardium` | B | -6.62095 a 6.24683 | 6.46607 a 20.96996 | 64.6607 a 209.69955 |
| `serous_pericardium` | B | -6.40648 a 6.03237 | 6.53089 a 20.86248 | 65.30887 a 208.62483 |
| `falciform` | B | -1.3629 a -1.0972 | 7.13209 a 7.32592 | 71.3209 a 73.25918 |
| `hra_rv` | A | -3.20378 a 3.06613 | 8.00788 a 13.56054 | 80.07879 a 135.60535 |
| `skin` | B | -10.4555 a -7.48173 | 8.12894 a 18.21215 | 81.28943 a 182.12153 |
| `hra_coronaries` | A | -3.47321 a 3.3696 | 8.32175 a 16.508 | 83.21751 a 165.08001 |
| `hra_ra` | A | -6.11019 a -1.20054 | 8.37926 a 16.44678 | 83.79262 a 164.46778 |
| `hra_papillary` | A | -0.0565 a 3.12839 | 8.42013 a 14.3768 | 84.20132 a 143.76796 |
| `hra_cardiac_veins` | A | -3.24168 a 5.80981 | 8.48156 a 16.72432 | 84.81562 a 167.24321 |
| `hra_tricuspid` | A | -3.22791 a -0.30216 | 8.86915 a 13.48119 | 88.69149 a 134.81189 |
| `subcutis` | B | -11.21473 a -8.33958 | 9.01266 a 17.75471 | 90.12657 a 177.54713 |
| `hra_lv` | A | -1.56152 a 5.80994 | 9.08125 a 16.54521 | 90.81251 a 165.45208 |
| `hra_septum` | A | -1.09492 a 2.61558 | 9.31948 a 13.53926 | 93.19484 a 135.39261 |
| `brachial_fascia` | B | -11.62419 a -8.76851 | 9.45451 a 17.48937 | 94.54514 a 174.89374 |
| `chordae_tricuspid` | B | -1.43224 a -1.19209 | 10.57272 a 10.76615 | 105.72723 a 107.66149 |
| `papillary_al` | B | 2.04753 a 3.38181 | 10.91207 a 12.82891 | 109.12074 a 128.2891 |
| `ulnar` | B | -10.51691 a -10.19222 | 10.98196 a 11.40358 | 109.81963 a 114.03578 |
| `rca` | B | -4.27682 a -3.93222 | 11.83561 a 12.23048 | 118.35613 a 122.3048 |
| `profunda` | B | -11.16717 a -10.75818 | 11.93565 a 12.40615 | 119.3565 a 124.06146 |
| `chordae_mitral_a` | B | 1.78813 a 1.98621 | 13.02077 a 13.22721 | 130.20769 a 132.27207 |
| `thorax_ribs` | A externo | -14.27205 a 12.80278 | 13.25227 a 15.56713 | 132.52275 a 155.67127 |
| `humerus` | B | -13.99208 a -12.50064 | 13.4053 a 15.65956 | 134.05296 a 156.59558 |
| `hra_mitral` | A | -1.57651 a 1.61994 | 13.86728 a 16.28753 | 138.67284 a 162.87531 |
| `hra_la` | A | -3.95062 a 1.61104 | 13.96564 a 18.81514 | 139.6564 a 188.15143 |
| `subscapularis` | B | -13.05575 a -11.12558 | 14.27204 a 16.81567 | 142.72039 a 168.15672 |
| `triceps_long` | B | -14.11646 a -12.20392 | 14.49651 a 16.8712 | 144.96512 a 168.71198 |
| `circumflex` | B | 3.31767 a 3.60008 | 14.54729 a 14.84811 | 145.47286 a 148.48109 |
| `scapula` | B | -14.06595 a -12.15197 | 14.98803 a 17.06798 | 149.8803 a 170.67985 |
| `latissimus` | B | -13.22086 a -11.34339 | 15.34112 a 17.53219 | 153.41118 a 175.32188 |
| `hra_svc` | A | -5.40416 a -4.80135 | 15.60661 a 16.37534 | 156.06608 a 163.75336 |
| `teres_major` | B | -13.71756 a -12.5809 | 15.64339 a 16.79994 | 156.43387 a 167.99941 |
| `infraspinatus` | B | -13.8445 a -13.82557 | 15.79018 a 15.80676 | 157.9018 a 158.06762 |
| `right_sup_pv` | B | -6.89374 a -4.29039 | 17.36891 a 19.10914 | 173.68914 a 191.09143 |
| `hra_pulmonary` | A | -5.37428 a 2.46123 | 17.51793 a 20.99941 | 175.17925 a 209.99413 |
| `left_sup_pv` | B | 0.04961 a 1.23728 | 18.06843 a 19.62011 | 180.68428 a 196.20111 |
| `hra_desc_aorta` | A | -2.41631 a -1.54429 | 20.75292 a 20.94314 | 207.52921 a 209.43141 |

#### `subx_ivc_lab` · apoyo de reposo

El blanco se fija a 9 cm (90 mm) del origen original sobre el haz unitario. Se conserva X, se suma 0.5 cm a Y y se limita al intervalo [−11.8,−9.8] cm. Se fija Z = 7.5 cm (75 mm) y se orienta el haz al blanco. La marca se proyecta en el plano ortogonal al haz.

| Campo | Valor |
| --- | --- |
| `id` | `"subx_ivc_lab"` |
| `originCm` | `[-4.8,-11.8,7.5]` |
| `frame` | `"trunk"` |
| `depthDirection` | `[0.013560590213010315,0.6987938880602306,-0.715194527665544]` |
| `lateral` | `[0.10307182546614335,0.7104731618766782,0.6961351054558536]` |
| `normal` | `[-0.994581474384151,0.08315640842786134,0.062391526261400425]` |
| `depthCm` | `21` |
| `angle` | `82` |

Para estimar la profundidad desde la envolvente anterior se prolonga hacia atrás el rayo del sector que llega al punto más cercano de cada contorno. Aquí la distancia es radial, medida a lo largo de ese rayo. El resultado está limitado por la aproximación de superficie del laboratorio.

| id | u del punto cm | d axial cm | Desde la sonda cm / mm | Desde envolvente B cm / mm |
| --- | --- | --- | --- | --- |
| `thorax_liver` | -1.8331 | 2.10874 | 2.794108 / 27.941077 | 4.280359 / 42.803589 |
| `right_lobe` | -1.9025 | 2.97178 | 3.528601 / 35.286012 | 5.041088 / 50.410879 |
| `gallbladder_fundus` | -2.76201 | 3.19036 | 4.219842 / 42.198421 | 5.706235 / 57.062348 |
| `gallbladder` | -2.27811 | 3.90194 | 4.518293 / 45.182926 | 6.044212 / 60.44212 |
| `seg_V` | -2.09451 | 4.84849 | 5.281551 / 52.815506 | 6.864147 / 68.641468 |
| `gallbladder_neck` | -2.29679 | 5.1739 | 5.660781 / 56.607811 | 7.237636 / 72.376356 |
| `bd_V` | -2.37034 | 6.32579 | 6.755299 / 67.552994 | 8.369162 / 83.691625 |
| `retro_ivc` | -5.70042 | 6.55759 | 8.688887 / 86.888873 | 10.175138 / 101.751384 |
| `rpv` | -3.3104 | 6.869 | 7.625084 / 76.250837 | 9.185242 / 91.852416 |
| `right_hepatic_duct` | -2.39399 | 6.95271 | 7.353324 / 73.533241 | 8.986487 / 89.864865 |
| `bd_VIII` | -1.71076 | 7.05672 | 7.261132 / 72.611323 | 8.975306 / 89.753059 |
| `ha_r` | -3.30061 | 7.20877 | 7.928453 / 79.284532 | 9.498907 / 94.989074 |
| `pericardium` | 2.40859 | 7.28221 | 7.670193 / 76.701934 | 10.818801 / 108.188007 |
| `bd_VI` | -3.39823 | 7.39753 | 8.140723 / 81.407227 | 9.710502 / 97.105024 |
| `serous_pericardium` | 2.15936 | 7.5356 | 7.838888 / 78.38888 | 10.769475 / 107.694752 |
| `bd_VII` | -2.82708 | 7.84713 | 8.340859 / 83.408591 | 9.963644 / 99.636441 |
| `diaphragm` | -1.80587 | 8.97325 | 9.153165 / 91.531647 | 10.908392 / 109.083921 |
| `hra_ra` | 2.40568 | 9.49674 | 9.796701 / 97.96701 | 12.582187 / 125.821871 |
| `hra_ivc` | -3.9582 | 10.28355 | 11.019013 / 110.190132 | 12.62684 / 126.268396 |
| `accessory_hv` | -2.53457 | 10.34311 | 10.649127 / 106.491268 | 12.360866 / 123.608655 |
| `rhv` | -1.94547 | 10.61115 | 10.78802 / 107.880195 | 12.562819 / 125.628193 |
| `thorax_costal_cartilage` | 9.37686 | 10.78684 | 14.292702 / 142.927024 | ND |
| `ivc_intrathoracic` | -1.35129 | 11.55291 | 11.631664 / 116.316643 | 13.489183 / 134.891828 |
| `svc_intrathoracic` | 5.50679 | 16.27979 | 17.185932 / 171.859324 | 20.374752 / 203.747519 |
| `hra_svc` | 5.71273 | 16.42974 | 17.394584 / 173.945835 | 20.63541 / 206.354103 |
| `hra_la` | 1.74625 | 16.56495 | 16.656742 / 166.567424 | 18.948004 / 189.480037 |
| `thorax_sternum` | 11.50727 | 16.70697 | 20.286446 / 202.864461 | 27.418342 / 274.183419 |
| `hra_pulmonary_veins` | 2.29806 | 16.79938 | 16.955831 / 169.55831 | 19.334515 / 193.345152 |
| `right_inf_pv` | 0.69437 | 17.19902 | 17.213031 / 172.130305 | 19.346871 / 193.46871 |
| `right_sup_pv` | 3.51839 | 18.65438 | 18.983285 / 189.832851 | 21.525412 / 215.25412 |
| `rpa` | 4.46344 | 19.11229 | 19.626564 / 196.26564 | 22.332516 / 223.325163 |
| `thorax_ribs` | -4.62133 | 19.83024 | 20.361606 / 203.616065 | 22.084673 / 220.84673 |

Contornos en el campo, ordenados de menor a mayor profundidad axial. Los intervalos indican la envolvente de cada estructura, incluidos los componentes separados que comparten un ID. El signo +u apunta hacia la marca.

| id | Origen | u mín. a máx. cm | d mín. a máx. cm | d mín. a máx. mm |
| --- | --- | --- | --- | --- |
| `thorax_liver` | A externo | -9.71481 a 1.21209 | 2.10874 a 13.43897 | 21.0874 a 134.38973 |
| `right_lobe` | B | -6.9566 a 2.37733 | 2.97178 a 12.36382 | 29.71784 a 123.63824 |
| `gallbladder_fundus` | B | -3.55106 a -2.4312 | 3.19036 a 4.35926 | 31.90356 a 43.59263 |
| `gallbladder` | B | -3.58307 a -1.77532 | 3.90194 a 6.52583 | 39.01945 a 65.25827 |
| `seg_V` | B | -2.98245 a -1.07475 | 4.84849 a 6.76947 | 48.48486 a 67.69473 |
| `gallbladder_neck` | B | -2.74635 a -2.29631 | 5.1739 a 5.55762 | 51.73895 a 55.57619 |
| `bd_V` | B | -2.46647 a -2.28226 | 6.32579 a 6.51612 | 63.25786 a 65.16124 |
| `retro_ivc` | B | -6.78312 a -1.36128 | 6.55759 a 11.91218 | 65.57586 a 119.12179 |
| `rpv` | B | -3.68921 a -2.77462 | 6.869 a 7.81275 | 68.68998 a 78.12751 |
| `right_hepatic_duct` | B | -2.53902 a -2.23287 | 6.95271 a 7.27148 | 69.52712 a 72.71483 |
| `bd_VIII` | B | -1.80042 a -1.55428 | 7.05672 a 7.2507 | 70.56724 a 72.50703 |
| `ha_r` | B | -3.44952 a -3.05926 | 7.20877 a 7.52432 | 72.08767 a 75.24323 |
| `pericardium` | B | -2.74652 a 10.15626 | 7.28221 a 20.20493 | 72.82209 a 202.04932 |
| `bd_VI` | B | -3.56505 a -3.32777 | 7.39753 a 7.6243 | 73.97529 a 76.24301 |
| `serous_pericardium` | B | -2.53496 a 9.97177 | 7.5356 a 20.02719 | 75.35605 a 200.27195 |
| `bd_VII` | B | -2.94777 a -2.76158 | 7.84713 a 8.13471 | 78.47135 a 81.34714 |
| `diaphragm` | B | -3.80164 a 0.21881 | 8.97325 a 13.00091 | 89.73252 a 130.00914 |
| `hra_ra` | A | 0.17352 a 6.18648 | 9.49674 a 17.06083 | 94.96739 a 170.60826 |
| `hra_ivc` | A | -4.53022 a 0.35618 | 10.28355 a 14.31792 | 102.83545 a 143.17915 |
| `accessory_hv` | B | -2.65641 a -2.22683 | 10.34311 a 10.83515 | 103.43108 a 108.35153 |
| `rhv` | B | -2.22269 a -1.50903 | 10.61115 a 11.43895 | 106.11149 a 114.3895 |
| `thorax_costal_cartilage` | A externo | 9.37423 a 11.99217 | 10.78684 a 15.18423 | 107.86839 a 151.84232 |
| `ivc_intrathoracic` | B | -1.68569 a -1.34112 | 11.55291 a 11.90985 | 115.52906 a 119.09851 |
| `svc_intrathoracic` | B | 4.25255 a 8.05907 | 16.27979 a 20.04655 | 162.79791 a 200.46549 |
| `hra_svc` | A | 3.38036 a 8.44494 | 16.42974 a 20.24495 | 164.29736 a 202.44949 |
| `hra_la` | A | 1.4182 a 2.68169 | 16.56495 a 18.12213 | 165.64954 a 181.22127 |
| `thorax_sternum` | A externo | 11.21519 a 11.91122 | 16.70697 a 17.75442 | 167.06966 a 177.54423 |
| `hra_pulmonary_veins` | A | 0.3277 a 3.32647 | 16.79938 a 19.13244 | 167.99379 a 191.32444 |
| `right_inf_pv` | B | 0.13539 a 1.23223 | 17.19902 a 18.19699 | 171.9902 a 181.96986 |
| `right_sup_pv` | B | 3.03499 a 4.08921 | 18.65438 a 19.87465 | 186.54385 a 198.74653 |
| `rpa` | B | 4.45787 a 5.18183 | 19.11229 a 20.31197 | 191.12292 a 203.1197 |
| `thorax_ribs` | A externo | -5.07276 a -4.0941 | 19.83024 a 20.55727 | 198.30238 a 205.57271 |

## SECCIÓN 5 · Trazabilidad, archivos y comprobaciones

### A · Observación visual y evidencia de archivo

En Visible Body, Atlas de anatomía humana 2026, se consultaron el esqueleto completo, la vista Carótida y yugular y la vista de circulación hepática. La pantalla mostró las relaciones entre yugulares, clavícula, vasos subclavios y cintura escapular, el predominio del lóbulo derecho, la vesícula inferior, el riñón derecho inferior y posterior, la cava y la selección rotulada IVa. La inspección fue cualitativa. La pantalla no proporcionó vértices, diámetros ni posiciones métricas. Las coordenadas del modelo B fueron creadas aparte.

El activo cardíaco de 18 mallas es una exportación derivada de trabajo atribuida a Kristen Browne y colaboradores, NIH HuBMAP HRA v1.3, Visible Human Male. El laboratorio 09 conserva el órgano de referencia y la correspondencia ontológica. El laboratorio 15 contiene el ensamblaje utilizado en este documento. Conservar atribución y licencia. [Referencia HRA](https://doi.org/10.48539/HBM564.WKNG.249) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

La referencia torácica de 4 mallas procede del conjunto docente local que registra esternón, cartílagos costales y costillas de AngioTAC junto al hígado de EcoCorazón. Se consultaron el manifiesto, la atribución, el decodificador, los 8 presets de ventana y el cálculo de pose. Se decodificaron los 27227 vértices y los 55553 triángulos torácicos. El origen del hígado está diferenciado de la reconstrucción costal. [Repositorio indicado por la atribución](https://github.com/frverao-max/atlas-svm).

### B · Reconstrucciones, inferencias y límites

Son B los perfiles paramétricos, los radios, la transformación del brazo, las propiedades ecográficas, las velocidades, la compresibilidad, las intensidades y los patrones de flujo. También son B las relaciones propuestas entre segmentos hepáticos, plexo y territorios distales, las 12 adquisiciones sintéticas, las dos variantes oblicuas y la estimación de profundidad por envolvente. Las medidas derivadas de un triángulo describen su posición en el modelo en reposo. La ecogenicidad no está calibrada contra adquisiciones de pacientes.

Se utilizaron como referencias de organización regional el [estudio del plexo braquial por ecografía y RM](https://pmc.ncbi.nlm.nih.gov/articles/PMC6290743/), la [anatomía segmentaria hepática](https://pmc.ncbi.nlm.nih.gov/articles/PMC8248309/), la [anatomía vascular hepática](https://pmc.ncbi.nlm.nih.gov/articles/PMC3478706/) y la [revisión de VExUS](https://pmc.ncbi.nlm.nih.gov/articles/PMC11891852/). Los valores numéricos asignados por el generador no proceden de una extracción métrica de estas publicaciones.

El inventario refleja lo existente. Faltan perfiles individualizados para acromion, coracoides, glena ósea, surco bicipital, epicóndilos, huesos individuales del carpo, metacarpianos, falanges, anillos traqueales, tubérculo anterior de C6, ápice pulmonar separado, válvulas venosas y piel cervical. Los planos fasciales y grupos musculares están esquematizados. Las regiones I a VIII carecen de una partición cerrada del hígado de referencia y de un mapa de drenaje por vóxel. El perfil de Morison es un marcador volumétrico. Las superficies de la cúpula y la subclavia se intersectan y el mediano y el tendón distal se superponen en el codo.

### Comprobaciones y alcance de la evidencia

| Prueba | Resultado y alcance |
| --- | --- |
| Datos | 252 ID únicos. Los mismos ID aparecen en las secciones 1, 2 y 3. Las entradas de la región de hombro pertenecen al archivo del brazo. |
| Registro | Las cinco matrices coinciden. Las 84 relaciones explícitas enlazan extremos a 0 mm. Los 49 puntos compartidos de vasos, conductos y nervios incluyen coincidencias sin padre. |
| Mallas B | 234 mallas, 20506 vértices y 40512 triángulos. Posiciones y normales finitas, índices internos válidos. |
| Hueso y vaso B | 11 perfiles óseos frente a 91 vasculares en tronco. 0 pares con contacto superficial detectado en las mallas de 24 lados. Se excluyen los activos HRA y las cuatro mallas torácicas externas. La prueba de contacto no evalúa inclusión total. |
| GLB | 18 mallas decodificadas. Cinco pares de vértices medidos, dos con distancia cero. Brecha máxima 0.1 mm. |
| Validador Python previo | El archivo audit/report.json registró 12 planos, cero fallos por intervalo Y ampliado con el radio, cero brechas mayores de 0.5 mm, cero datos inválidos y cero alertas en el cribado hueso-vaso por marco. |
| Intersección recalculada | 34 de 37 objetivos en los planos originales. Ausentes upper y pleural_dome en supraclavicular y right_kidney en ruq. Las dos variantes oblicuas cruzan 6 de 6 objetivos. |
| Adquisición | Los cálculos corresponden a mallas de reposo, sin las deformaciones de fase. Permanecen por comprobar los cortes en el monitor WebGL2 y el resultado acústico en movimiento. |
| Estado de integración | Entrega documental destinada a Antigravity. La continuidad de luces, el registro milimétrico externo y la validación clínica quedan pendientes. |

### Archivos del paquete ampliado

Raíz local exacta `anatomy-atlas-v2`. Los 19 archivos siguientes coinciden byte por byte con la versión 02 del ZIP. Las rutas de la tabla parten de esa raíz. El Markdown es el único archivo nuevo de esta entrega. Las mallas binarias y los programas se localizan por su ruta y huella SHA-256. Este texto conserva las tablas completas y referencia los binarios en disco.

| Ruta relativa | Función | Bytes | SHA-256 |
| --- | --- | --- | --- |
| `README.md` | Guía del atlas previo | 3962 | `a84038e1d8d0b306f810fb0293dc27e17afecb57b5235d60d7984db9cc800622` |
| `assets/atlas-attribution.md` | Créditos HRA | 1051 | `6d1dedfdd58afac12705950a8d1c22359793f60ce35fc2d8d4c68e1da0b015a1` |
| `assets/atlas-manifest.json` | Inventario cardíaco y cajas | 7200 | `86789f33ad310cb27fda4f49469c367b431f8664f3ff4753470d9b67d416e1ff` |
| `assets/hra-cardiac-atlas.glb` | Mallas cardíacas originales del paquete | 6605388 | `f5df5e96de6c6e186ec9ba9c59dd30913aad3cef6db3e319ed542714231afb9a` |
| `assets/uniones.json` | Cinco pares de índices locales | 930 | `6a7345281e478f4b44df3d5f95572aa00f84df2c35f9f2a082b2353e7090986b` |
| `audit/generate_data.py` | Generador de las entradas anatómicas | 20306 | `d4d66c1836e47d0e4c84f66b8d399276bb97a9827774ce74cdde1888ccce681c` |
| `audit/report.json` | Informe previo del validador | 495 | `ccc528da77cc328129db2a9e35fd74f365c24d320ea2729eaad86346b96c2471` |
| `audit/verify_anatomy_continuity.py` | Verificador de enlaces y rangos | 3430 | `358457b2402848e8e11c93caa28b6f9bc23b9c7ff77020e49ef9efaf9f6ffe27` |
| `builders/build-liver-vasculature.mjs` | Entrada ESM hepatobiliar | 80 | `110879b8197978b6ed3dd5f74cb431460fffe89dd77f01a039492d22bf16e2a5` |
| `builders/build-neck-plexus.mjs` | Entrada ESM del cuello | 74 | `92d7f6abc428a6ccc000b739a1db5805c9b15db1b4b19dc67f449a9ecf6d9518` |
| `builders/build-vascular-tree.mjs` | Entrada ESM vascular | 76 | `27fe9001d5e37beda637340aa2e839d221e6689a9ff9e9617677d0228bb39f4b` |
| `builders/mesh.mjs` | Constructor común de superficies | 2821 | `16db99c71a25c871119321a9be7a688ab6088a4ceff2a62f4b2b5387349fc023` |
| `data/heart-great-vessels-anchors.json` | Corazón y anclajes | 61830 | `c73e3ba4ac6e6b204e3f2d53eaa7ff6da238b8713ef45000f12afe9facd06ddb` |
| `data/liver-complete-vasculature.json` | Hígado y red vascular | 81567 | `a4e92e79c84057e3aa885b6b080cb308ee43699a6f87bd745d44f90a04e7f009` |
| `data/neck-brachial-plexus.json` | Cuello y plexo | 50937 | `33146b80381e85ade6c6c63e2d89adf30456b563e9ea99fd40440a1775cfdc43` |
| `data/right-arm-shoulder.json` | Brazo y hombro | 67802 | `f4f5cb17c5f41912aaacb23e6dd6095a748634c2fa6ac6171061ddd4b6633b21` |
| `data/systemic-arteries-veins.json` | Arterias y venas | 54748 | `bec3dff8d66bdc4efe9c2af72ff696051108a21cc1bde2d8e748b9b6214a04a5` |
| `data/ultrasound-cross-sections.json` | 12 planos originales | 8149 | `f590d20c1e4ffb8399678c38224018620ae1f43c9c50958e2b22c16467017417` |
| `schemas/structure-contract.schema.json` | Esquema de una estructura | 2206 | `fdbfb0842847924f8a06f235e8ee9a9a4013b821fda17ee3a13fd60f5ba096d2` |

En módulos ESM, cargar los JSON como datos planos, asociar por id y pasar el objeto completo a `buildAtlas`, `buildNeckPlexus`, `buildVascularTree` o `buildLiverVasculature`. Para una pieza usar `buildStructure`. Resolver las referencias A por nombre dentro del GLB. El generador Python toma archivos del laboratorio 15 mediante rutas relativas al proyecto. El validador usa los archivos de la carpeta del atlas.

### Referencias locales que complementan el ZIP

Las rutas siguientes parten de `.`. Los JSON de ventana y el binario de tórax se consultaron directamente en el laboratorio existente.

| Ruta | Bytes | SHA-256 |
| --- | --- | --- |
| `plataforma/laboratorios/09-atlas-hra/3d-vh-m-heart.glb` | 4071772 | `689df039c8bc264ea06a44cd926762976f0666c0ff2dc532d046409b185e6b0c` |
| `plataforma/laboratorios/09-atlas-hra/crosswalk.csv` | 1216 | `9c8ce8f37228aaeab359ffb7c40b83904062b773bf464a7ca5d5f7f7636f9313` |
| `plataforma/laboratorios/09-atlas-hra/FUENTE.md` | 1050 | `28e07194cd3eaddb54ff782a9e18c5f06471eb71c3ce77df78eaab3685c3bb45` |
| `plataforma/laboratorios/15-registro-motores/atlas-attribution.md` | 1051 | `6d1dedfdd58afac12705950a8d1c22359793f60ce35fc2d8d4c68e1da0b015a1` |
| `plataforma/laboratorios/15-registro-motores/atlas-manifest.json` | 7200 | `86789f33ad310cb27fda4f49469c367b431f8664f3ff4753470d9b67d416e1ff` |
| `plataforma/laboratorios/15-registro-motores/hra-cardiac-atlas.glb` | 6605388 | `f5df5e96de6c6e186ec9ba9c59dd30913aad3cef6db3e319ed542714231afb9a` |
| `plataforma/laboratorios/15-registro-motores/hra-cardiac-atlas.bin.gz` | 1214837 | `3facfd2541d2a61afcc35a2abe47514b3d989ed119715bf1b38d1cb166bee58c` |
| `plataforma/laboratorios/15-registro-motores/uniones.json` | 930 | `6a7345281e478f4b44df3d5f95572aa00f84df2c35f9f2a082b2353e7090986b` |
| `plataforma/laboratorios/15-registro-motores/thorax-angiotac.bin.gz` | 316664 | `239bb508f148b1c711c09c3090e46bba142bd138b688cb6fa2d3022596559bf5` |
| `plataforma/laboratorios/15-registro-motores/thorax-manifest.json` | 2097 | `6fe355c827213d8581dbbd936d4e498a21fcfc7ab4b77c6cf54ae83f26a004cd` |
| `plataforma/laboratorios/15-registro-motores/thorax-attribution.md` | 1188 | `7e63cd05fe82482b12a7155380942306fdb11400bbda2a6876785afbf5627080` |
| `plataforma/laboratorios/15-registro-motores/torax-bin.js` | 1072 | `62189832a315e98111a7596e83d9e74268beb22ef71ce2bb14c468c6be07087d` |
| `plataforma/laboratorios/15-registro-motores/ventanas-referencia.json` | 13274 | `03258bf1b6f93768ef759701b5783bfef375b61bc1bcfb700aab8c5f8df11fd2` |
| `plataforma/laboratorios/15-registro-motores/lab.js` | 23476 | `dc6cce960aed7be2c8cc797311c529169a337480413b09e0ec0c3fccab5d0cda` |

### Entregas y ubicación del texto


| Archivo local | Copia en Descargas | SHA-256 |
| --- | --- | --- |
| `anatomy-atlas-v2.zip` | `01 - Anatomy Atlas V2.zip` | `b1e49774a2d52134409d5deddc006924ccf08b472f9885d8ff23cc1d202bc1bb` |
| `anatomy-atlas-v2-ampliado.zip` | `02 - Anatomy Atlas V2 ampliado.zip` | `0919eda9c2b74b4b59c2e7f092d3c8df52c49adbb56c3f26abb7c3998f6056d8` |

