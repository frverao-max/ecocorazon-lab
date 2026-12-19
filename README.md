# EcoCorazón Lab

Simulador educativo de ecografía y anatomía 3D. Mueve el transductor sobre el tórax, sigue el haz y compara las estructuras atravesadas con el corte y la imagen sintética en modo B.

**[Abrir EcoCorazón Lab en GitHub Pages](https://frverao-max.github.io/ecocorazon-lab/)** · [Tórax](https://frverao-max.github.io/ecocorazon-lab/#torax) · [Atlas dinámico](https://frverao-max.github.io/ecocorazon-lab/#atlas-dinamico) · [Hígado y cava](https://frverao-max.github.io/ecocorazon-lab/#higado) · [Práctica de la sonda](https://frverao-max.github.io/ecocorazon-lab/#solo-sonda)

[![Escena hepatocardiaca con sus redes vasculares](Modelos%20de%20Blender/11%20-%20Laboratorio%20hepatocardiaco/Vista.png)](https://frverao-max.github.io/ecocorazon-lab/#higado)

La rama `gh-pages` sirve el simulador estático. El [sitio de PythonAnywhere](https://ecocorazon.pythonanywhere.com/) sigue disponible con el servidor Django.

## Primer recorrido

1. En **Tórax**, elige una ventana y observa el espacio intercostal, el apoyo de la sonda y la orientación del plano.
2. En **Atlas dinámico**, compara el movimiento cardíaco con el respiratorio. La vista 08 de la página principal conserva el corazón estático.
3. En **Hígado y cava**, elige **Cava y corazón**. Inclina la sonda, suelta la compresión y compara el trazado con el corte de la vena cava inferior y la aurícula derecha. Una columna sin señal puede haber perdido el cruce con el vaso.
4. En **Tríada**, distingue la arteria hepática, la vena porta y la vía biliar. Los recorridos de aporte y drenaje venoso están separados. La transición sinusoidal es didáctica.

## Mapa del proyecto

| Área | Dónde empezar | Contenido |
|---|---|---|
| Simulador | [Interfaz y motores](plataforma/src/) · [Datos](plataforma/data/) | Cámara, sonda, cortes, compresión, geometría cardíaca y ventanas |
| Tórax | [Geometría de práctica](plataforma/data/torax-practica.json) · [Registro anatómico](plataforma/laboratorios/15-registro-motores/) | 42 piezas del modelo de práctica, superficie inferida y un conjunto simplificado para el atlas dinámico |
| Corazón y vasos | [Corazón HRA](plataforma/laboratorios/09-atlas-hra/) · [Vasculatura](plataforma/laboratorios/10-vasculatura-hra/) | Mallas GLB, correspondencias entre estructuras y registro espacial |
| Hígado y retorno venoso | [Laboratorio 19](plataforma/laboratorios/19-drenaje-hepatico/) · [Video](Modelos%20de%20Blender/11%20-%20Laboratorio%20hepatocardiaco/Cava%20y%20corazon.mp4) | Ocho segmentos de Couinaud con IVa y IVb separados, cuatro redes, 70 perfiles y conexión con la aurícula derecha |
| Atlas regional | [Anatomy Atlas V2](anatomy-atlas-v2/) · [Datos por región](anatomy-atlas-v2/data/) | 252 registros de brazo, hombro, cuello, corazón, vasos e hígado, con 12 propuestas de corte |
| Escenas editables | [Modelos de Blender](Modelos%20de%20Blender/) | Once escenas, desde el corazón original hasta la integración hepatocardiaca |
| Experimentos | [Guía de los 19 laboratorios](plataforma/laboratorios/README.md) | Superficie, sonda, acústica, modo B, valvas, respiración, rendimiento y pruebas de mallas |
| Servidor opcional | [Django](web/) | Acceso al visor, plantillas y pruebas con una base local |

### Abrir las escenas en Blender

Para empezar, usa [10 · Corazón V2.3](Modelos%20de%20Blender/10%20-%20Corazon%20modelado%20V2.3/) y [11 · Hígado, cava y corazón](Modelos%20de%20Blender/11%20-%20Laboratorio%20hepatocardiaco/). La escena 11 incluye las cuatro redes, los territorios hepáticos y la animación. Las carpetas 01 a 09 conservan la evolución del modelo.

**Compatibilidad de las escenas 04 y 05.** Son archivos históricos de Blender 2.83. Blender 4.5.18 se cerró al intentar cargar los originales en segundo plano. Para estudiar el movimiento en 4.5 usa la escena 06 o las posteriores. Se verificaron la geometría y las formas animadas de las otras nueve escenas en 4.5.18.

## Ejecutar en tu equipo

Con Git y Node.js instalados, abre una terminal. La verificación de esta entrega se hizo con Node.js 26.

```sh
git clone https://github.com/frverao-max/ecocorazon-lab.git
cd ecocorazon-lab
node plataforma/tools/construir.cjs
```

Abre `plataforma/dist/Corazon interactivo.html` en un navegador con WebGL. El HTML se genera desde las fuentes y contiene los datos del simulador. Para explorar los laboratorios independientes, ejecuta en la raíz

```sh
node plataforma/laboratorios/servidor-local.cjs --sin-abrir
```

Abre la dirección local que aparece en la terminal. En Windows también puedes iniciar los laboratorios con [ABRIR - Laboratorios.cmd](plataforma/laboratorios/ABRIR%20-%20Laboratorios.cmd). Mantén la terminal abierta mientras trabajas.

### Comprobar el proyecto

```sh
node plataforma/tools/revisar-proyecto.cjs
node plataforma/tools/puente-hepatico.cjs --costuras
node plataforma/tools/puente-hepatico.cjs --cortes-oblicuos --detalle
```

La primera orden reconstruye la aplicación y genera `plataforma/dist/Revision-proyecto.json`. Las otras dos imprimen JSON y ensayan variantes en memoria sin modificar las escenas. La [guía de laboratorios](plataforma/laboratorios/README.md) describe el cotejo entre Blender y el motor web, las mediciones y sus límites.

### Servidor Python opcional

Usa un entorno virtual con Python y ejecuta estas órdenes después de construir el HTML.

```sh
python -m pip install -r web/requirements.txt
python web/manage.py collectstatic --noinput
python web/manage.py test activity
python web/manage.py migrate
python web/manage.py runserver 127.0.0.1:8000
```

Para ejecutar las pruebas de Django desde la carpeta `web`, usa `python manage.py test`. El servidor de desarrollo usa una base propia. La entrega excluye cuentas, credenciales, registros de acceso, bases y configuración del alojamiento.

## Qué se puede interpretar

Las coordenadas del visor están en centímetros. Las trayectorias, la compresión y las curvas de movimiento son aproximaciones para docencia. La imagen de modo B es sintética. La verificación de continuidad geométrica no valida medidas clínicas, presiones ni Doppler. Las ventanas auxiliares del atlas regional siguen en revisión, en particular tres objetivos de los planos supraclavicular y de cuadrante superior derecho. Las costuras de los segmentos hepáticos también siguen en estudio.

## Procedencia y atribuciones

- Kristen Browne y Heidi Schlehlein, HuBMAP Human Reference Atlas, a partir del Visible Human Dataset de la National Library of Medicine. [Corazón femenino](https://doi.org/10.48539/HBM449.SHRV.225) y [vasculatura femenina](https://doi.org/10.48539/HBM322.KKFC.394). Los [GLB de referencia](fuentes-hra/) se conservan con los modelos derivados. Se adaptaron escala, origen, selección, materiales, válvulas, conexiones y movimiento.
- [Corazón masculino v1.3](plataforma/laboratorios/09-atlas-hra/FUENTE.md) y [vasculatura masculina v1.3](plataforma/laboratorios/10-vasculatura-hra/FUENTE.md), HuBMAP HRA. [Créditos de la adaptación del atlas](plataforma/laboratorios/15-registro-motores/atlas-attribution.md). Los recursos HRA citados conservan su [licencia CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- La [geometría torácica](plataforma/laboratorios/15-registro-motores/thorax-attribution.md) procede del proyecto docente [Atlas SVM](https://github.com/frverao-max/atlas-svm). Se incluyen superficies derivadas, simplificadas y registradas para EcoCorazón. El simulador de ventilación mantiene su desarrollo independiente.
- [Three.js](plataforma/vendor/three-license.txt) y [fflate](plataforma/vendor/fflate-license.txt) conservan sus licencias.
- Esta edición pública agrupa el código vigente, modelos y documentación docente. Se retiraron las rutas locales de los archivos de distribución y se recalcularon sus huellas. Los nombres de carpetas y algunas referencias históricas corresponden al espacio de trabajo original. Los términos de los recursos externos se aplican a esos recursos. Esta entrega no asigna una licencia general nueva al proyecto.
