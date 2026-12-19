# Laboratorios de componentes de EcoCorazón

## Método de trabajo, 18 de diciembre de 2026

Tras comparar el funcionamiento de EcoCorazón con EcoCardio Studio (https://frverao-max.github.io/ecocardio-studio/), se establece un método de ingeniería por componentes.

1. Aislar cada sistema en su propia subcarpeta, con controles, escena, variables y observaciones.
2. Reconstruir su geometría, mecánica, dinámica y física. Identificar las unidades, los supuestos y la fuente de datos.
3. Manipular el componente en tiempo real. Verificar invariantes observables, por ejemplo, el apoyo de la sonda al girar, la conservación del plano durante la órbita y la reversibilidad de la compresión.
4. Perfeccionar el componente hasta que las pruebas de funcionamiento y la experiencia espacial sean coherentes.
5. Integrar dos componentes mediante sus interfaces comunes y probar sus efectos mutuos. Después incorporar el siguiente componente.
6. Comparar el sistema integrado en navegador con EcoCardio Studio y con los objetivos de aprendizaje de EcoCorazón. Comprobar anatomía, movimientos, campo y corte al mismo tiempo.
7. Guardar, registrar y publicar en el sitio existente solo después de verificar el conjunto en WebGL real. Actualizar el índice y la huella publicada.

Las unidades geométricas son centímetros. Los valores de carga y soporte de los modelos cualitativos se mantienen normalizados. La anatomía docente exige fuentes y comprobación geométrica; sus límites de aplicación se describen junto con el laboratorio.

## Componentes

| Carpeta | Responsabilidad | Invariantes que comprobar |
|---|---|---|
| 01-superficie | Transformación, bloqueo y depresión local | Transformada invertible, centro local fijo y deformación reversible |
| 02-anatomia | Mallas, registro y referencia del paciente | Unidades, lateralidad, identificadores y relaciones espaciales |
| 03-transductor | Geometría y maniobras | Pivote, ortogonalidad y continuidad de las rotaciones |
| 04-haz | Campo geométrico del transductor | Plano, anchura y alcance configurado, consistencia con la cara acústica |
| 05-corte | Corte dinámico de los objetos de práctica | Los píxeles y el haz corresponden al mismo plano y escala |
| 06-compresion | Comparación de tejidos con diferente soporte | Respuesta local, reversibilidad, coherencia entre volumen y sección |
| 07-acustica | Reflexión y sombra posterior relativa | El reflector bloquea el campo posterior, al retirarlo reaparece el objetivo |
| 08-ciclo-cardiaco | Secuencia cinemática de fases y válvulas | Grupos valvulares en contrafase, volumen estable en fases isovolumétricas y continuidad del ciclo |
| 09-atlas-hra | Anatomía cardíaca original HuBMAP | Comparar registro, mallas, medidas de referencia y discrepancias antes de incorporar el nuevo modelo |
| 10-vasculatura-hra | Unión nativa de corazón y vasos | Conservar marco común y medir continuidad geométrica de ocho conexiones |
| 11-secciones-hra | Cortes de anatomía original registrada | Compartir plano, contacto y haz, comprobar ocho ventanas y desplazamiento |
| 12-fisica-acustica | Pulso, reflexión, transmisión y atenuación | Reflexión nula con impedancias iguales y caída de amplitud al elevar la frecuencia |
| 13-motor-bmode | Imagen por líneas, muestras y conversión de barrido | Concordancia con materiales, campo físico, foco y ganancia |
| 14-cinematica-cardiopulmonar | Ciclo y deformación en centímetros | Cierre temporal, eje y distancias entre vértices de referencia |
| 15-registro-motores | Integración en el marco HRA y adquisición dinámica | Ventanas, continuidad, apoyo y correspondencia entre sección e imagen |
| 16-valvulas | Apertura y movimiento de las valvas | Fijación local del anillo, desplazamiento del borde libre y sincronía |
| 17-respiracion | Excursión de caja torácica, diafragma y órganos | Retorno a reposo y apoyo de la cara acústica durante el ciclo |
| 18-rendimiento | Interpolación de normales y coste por etapa | Mediana, P95, calidad y tiempos reales de actualización |
| 19-drenaje-hepatico | Couinaud, tríada portal, vesícula, suprahepáticas, cava y aurícula derecha | Seleccionar el territorio, seguir la luz, comparar con el original y desplazar o inclinar tres cortes en vivo |

Los laboratorios reutilizan los módulos y datos existentes cuando sirven para evaluar el mismo mecanismo. Sus mejoras se transfieren a la integración a través de contratos de adquisición y geometría ya comprobados. Un resultado positivo de las comprobaciones internas acredita propiedades matemáticas del componente. La fidelidad visual, anatómica y física requiere una revisión específica en funcionamiento.

## Ejecución local

Abrir `ABRIR - Laboratorios.cmd` en esta carpeta. El servidor Node local usa un puerto libre en 127.0.0.1 y abre el catálogo en el navegador. Cerrar la ventana del servidor para terminar. También se puede ejecutar `node plataforma/laboratorios/servidor-local.cjs` desde la raíz del proyecto.

## Resultados observados en navegador real · 18 de diciembre de 2026

| Laboratorio | Comprobación observada |
|---|---|
| Superficie | Traslación X de 7 cm, bloqueo de sus transformaciones, depresión central de 0,50 cm con carga relativa máxima y retorno a 0 cm. |
| Anatomía | 97 estructuras registradas, 54 cardíacas/vasculares aisladas, orientación anterior/lateral y referencias valvulares; ápex izquierdo, inferior y anterior a mitral y entre referencias de costillas quinta y sexta. |
| Transductor | Traslación, giro compuesto y cambio a lineal; arrastre Tilt de 24° y apoyo conservado. |
| Haz | Cambio sectorial a convexo y alcance 12,5 cm; anchura 21,6 cm observada en ese ajuste. |
| Corte | Huella 3512371636 preservada durante órbita y 3094501871 al girar 90°; las estructuras salen del plano. Contorno común 3D/2D. |
| Compresión | Carga máxima ilustrativa: vena 7,0% y arteria 84,7% de altura; al liberar ambas regresaron a 100%. Error inverso 3,9e-16. |
| Acústica | Objetivo completamente en sombra con reflector axial, y 0% al desplazarlo fuera de la trayectoria o retirarlo. |
| Ciclo cardíaco | Contracción isovolumétrica, eyección y contracción auricular observadas; válvulas coordinadas y reproducción/pausa probadas. Continúa aislado mientras se estudia la deformación de las mallas reales. |
| Atlas HRA | GLB original de 14 mallas descargado de la fuente primaria y visualizado. Superposición aislada: RMS de 1,02 cm entre nueve centros de cajas envolventes, residual de 1,32 cm en mitral, 1,33 cm en VI y 1,52 cm en pulmonar. No sustituir el modelo integrado por el atlas sin revisar la correspondencia de vasos, válvulas y tórax. |
| Vasculatura HRA | 37 mallas de corazón y vasos proximales, ocho conexiones con cajas solapadas y distancia mínima entre vértices de 0–0,00863 cm. |
| Secciones HRA | Objetivos geométricos observados en las ocho ventanas: PLAX 5/5, PSAX-AV 4/4, PSAX-MV 2/2, PSAX papilar 3/3, A4C 6/6, A5C 7/7, SUB4 6/6 y SUB-IVC 3/3. El ensayo reveló una potencia fraccionaria de X negativo que invalidaba el apoyo; el mecanismo corregido se incorpora al visor. |

En EcoCorazón integrado se observó la vista torácica inicial y las ventanas PLAX, PSAX y apical. Aislar capas y orbitar con la sonda fija conservaron huella 3779502991 y posición; Rotate cambió la huella a 3562792544 con el mismo apoyo. La compresión del par de vasos cambió la huella 1378710835 a 1564804742 y regresó exactamente a 1378710835 al liberar. El monitor y el selector de maniobras permanecieron visibles en la ventana de 1280 × 720.

La publicación final preserva el modelo estático 08. En el sitio público, mediante navegador real, se observaron PLAX (8 estructuras principales), PSAX (7), A4C (7) y SUB4 (7), con el monitor visible y sombra ósea cualitativa. La respuesta pública HTTP 200 sin sesión coincidió byte por byte con el HTML local.

Comprobación reproducible de propiedades matemáticas: `node plataforma/tools/verificar-laboratorios.cjs`. Se ejecuta también desde la revisión habitual del proyecto.

## Aprendizajes técnicos adicionales

- Usar la anatomía original de una fuente identificable, conservar su marco nativo y evaluar el montaje con el tórax antes de sustituir mallas.
- Comprobar ambos signos de cada eje; la superficie usa distancia radial absoluta y una misma función en el laboratorio y el visor.
- Empaquetar los datos grandes de forma comprimida y comprobar su identidad byte por byte al decodificar. La versión comprimida redujo el HTML de 17,19 MB a 9,98 MB conservando las geometrías y su adquisición.
- La intersección de estructuras objetivo en una ventana es una comprobación geométrica. Revisar además morfología, orientación estandarizada y movimientos anatómicos antes de promover el atlas.

## Referencias de control

- [ASE, guía TTE de adultos (2019), ventanas, orientación y maniobras](https://www.asecho.org/wp-content/uploads/2019/01/2019_Comprehensive-TTE.pdf).
- [Intensive Care Ultrasound: Physics, Equipment, and Image Quality](https://pmc.ncbi.nlm.nih.gov/articles/PMC5475422/), principios de sombra posterior.
- [OpenStax, ciclo cardíaco](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle), secuencia de fases y válvulas.
- [HRA Heart Male v1.3, DOI 10.48539/HBM564.WKNG.249](https://doi.org/10.48539/HBM564.WKNG.249), licencia CC BY 4.0, fuente Visible Human Male. Registro y datos en la subcarpeta 09-atlas-hra.
- Mallas propias: EcoCorazón V2.3, contexto torácico de SVM y registro en `plataforma/data/torax-practica.json`. Los puntos son referencias docentes del montaje.

La animación anatómica continua, las propiedades biomecánicas calibradas, la propagación ondulatoria, la validación clínica morfológica y la anatomía de brazo completa de la referencia requieren desarrollo y revisión específicos. Las comprobaciones realizadas son geométricas y cualitativas.

## Ingeniería inversa adicional · 18 de diciembre de 2026

Comparación directa de los dos sitios públicos en navegador y lectura de los módulos públicos de EcoCardio Studio, revisión `20261219m`. En Studio se observó el laboratorio cardíaco, monitor dinámico con cambio de ecotextura y control Freeze que pasó a Unfreeze. En EcoCorazón se observaron PLAX y A4C, corte geométrico en directo con sombra simplificada y corazón estático. Las capturas tuvieron tamaños diferentes de visor. La selección A4C en Studio no confirmó una transición completa en la captura, por lo que esa comparación específica queda pendiente.

| Mecanismo | Diferencia verificable en Studio | Próximo laboratorio que debe comprobarla |
|---|---|---|
| Imagen B-mode | Intersección triángulo-plano, cierre de contornos, rasterización por paridad, perfiles de materiales, muestras por trayectoria, atenuación diferencial, reflexión de interfaces, speckle Rayleigh coherente, foco y compresión logarítmica. | 07-acustica y 11-secciones-hra: probar cada fenómeno y su respuesta independiente antes de construir el B-mode combinado. |
| Anatomía | Atlas cardíaco NIH HRA v1.3 empaquetado, catálogo de identificadores y atlas torácico AngioTAC separado; ventanas registradas en JSON. | 09/10/11: verificar registro y morfología; documentar fuente del tórax y sus licencias antes de incorporarlo. |
| Dinámica | Fases cardíacas, deformación de vértices desde reposo, torsión longitudinal, descenso anular, movimiento de válvulas, coronarias y vasos acoplados, respiración del tórax. | 08-ciclo-cardiaco: medir continuidad temporal, puntos de unión, movimiento valvular y relación volumen-fase sobre geometría real. |
| Interacción | Pose base por ventana, interpolación de movimiento y cámara, adaptación a GPU lenta; mandos de ajuste fino por eje y bloqueo independiente. | 03-transductor y 04-haz: medir respuesta y conservación del apoyo a distintas velocidades. |
| Arquitectura | El orquestador calcula fase, mallas deformadas, pose y parámetros; entrega un contrato de adquisición al motor de monitor separado. | Mantener una fuente de verdad para la geometría de cada instante y comprobar que sección, plano y monitor usan esa misma información. |

Fuentes públicas de la revisión: [orquestador main.js](https://frverao-max.github.io/ecocardio-studio/src/main.js?v=20261219m), [cinemática cardiopulmonar](https://frverao-max.github.io/ecocardio-studio/src/cardiopulmonary-kinematics.js?v=20261219m), [motor B-mode](https://frverao-max.github.io/ecocardio-studio/monitor-ecografia-real/bmode-engine.mjs?v=20261219m), [modelo acústico](https://frverao-max.github.io/ecocardio-studio/monitor-ecografia-real/acoustic-physics.mjs?v=20261219m). Los algoritmos son simulaciones educativas; su inspección no acredita validación clínica.

## Reconstrucción de los tres motores · 18 de diciembre de 2026

Las nuevas responsabilidades se desarrollaron y probaron separadas antes de conectarlas. Cada carpeta conserva un ejecutable local, el núcleo matemático y su adaptador de interfaz.

| Laboratorio | Comprobación real observada |
|---|---|
| [12-fisica-acustica](12-fisica-acustica/index.html) | A 3 MHz, líquido intermedio dio eco posterior 2,199 veces el músculo de referencia; músculo 1,000; hueso y aire prácticamente cero. A 8 MHz el líquido dio 8,283 veces, con menor retorno absoluto. Reflexión y transmisión conservan intensidad en incidencia normal; TGC, foco y rango dinámico son parámetros de recepción. |
| [13-motor-bmode](13-motor-bmode/index.html) | Fantoma WebGL con dos inclusiones y un reflector. El primer motor dio huella 888683454 con sombra y 2301617175 al retirar el reflector. Congelar preservó la huella al mover el plano 2,5 cm y reanudar mostró la sección sin inclusiones. Se añadió escala isotrópica y ecos especulares por segmentos abiertos. |
| [14-cinematica-cardiopulmonar](14-cinematica-cardiopulmonar/index.html) | 35 mallas de corazón y vasos. El ápex-base pasó de 10,58 a 9,41 cm; el VI se desplazó hasta 1,34 cm, regresó al estado inicial en fase 1 y los ocho pares de uniones permanecieron a 0,0099–0,0103 cm en las fases observadas. La respiración relativa produjo desplazamiento del VI de 0,66 cm. Las magnitudes son elegidas para una animación educativa y no se derivan de un paciente. |
| [15-registro-motores](15-registro-motores/index.html) | Atlas preparado de 18 mallas HRA y cuatro mallas torácicas docentes registrados en el mismo sistema de coordenadas. Ocho ventanas verificadas por intersección geométrica; se reprodujo A4C con sonda fija, deformación de malla, cambio de B-mode y cinco conexiones próximas. |

En el laboratorio 11 el motor combinado detectó que la anatomía torácica anterior hacía que el pulmón y el hueso simulado bloquearan la ventana. El laboratorio 15 utiliza geometrías publicadas por el usuario y documentadas en `atlas-attribution.md`, `thorax-attribution.md`, sus manifiestos y ventanas de referencia. El GLB y el atlas comprimido tienen exactamente los mismos índices y posiciones en cm; la revisión compara ambos datos. El registro evita aplicar otra escala a coordenadas que ya están en centímetros. La búsqueda de apoyo parasternal prueba rayos centrales contra las costillas de la anatomía registrada para seleccionar un punto intercostal; PLAX comienza en (2,50; 1,75; 9,08) cm en el montaje docente. A5C requiere un giro relativo de −12° en este montaje, comprobado en navegador.

En el modo integrado de la aplicación principal `#atlas-dinamico`, el PLAX verificado ofrece 5/5 estructuras objetivo, monitor B-mode y cinco uniones con distancia máxima inicial 0,0100 cm. Rotate de 18° mantiene el mismo apoyo, cambia el plano y hace salir la aórtica de la sección. Congelar monitor preserva la imagen mientras cambia la pose, y reanudar actualiza el corte. Las seis estructuras objetivo A4C permanecieron en el plano durante el ciclo observado; las huellas de geometría de reposo, fase 0,35 y retorno a 1 fueron 4029446147, 3346374315 y 4029446147, respectivamente. Se comprobó volver a la práctica 08 y regresar al atlas conservando la sesión del componente.

Aprendizaje: para B-mode, las regiones sin material asignado permanecen oscuras; los ecos de las interfaces abiertas (valvas y otras láminas) deben proceder de segmentos reales intersectados. Un campo lleno de tejido muscular artificial oculta cámaras aunque la geometría de sus paredes sea correcta. Las cavidades inferidas de contornos abiertos están etiquetadas como aproximaciones. Además de pruebas matemáticas, comprobar la correspondencia visual en varias fases y con la marca orientada en pantalla. La edición vigente mantiene la 08 estática y activa cinemática solo explícitamente dentro del modo Atlas dinámico. El núcleo se usa tanto en los laboratorios como en la página publicada, sin un segundo documento ejecutable.

La física de propagación es un esquema de rayos y envolvente, con impedancias y coeficientes ilustrativos. La deformación es cinemática, con valvas aproximadas y respiración del corazón, no biomecánica calibrada ni diagnóstico. Quedan por contrastar con ecografía real la morfología de las cavidades, especialmente en sístole; el seguimiento respiratorio completo del tórax, interfaces especulares angulares y rendimiento constante durante reproducción en equipos de baja potencia. No se representa Doppler cuantificado.

Referencias de mecanismo: [WHO, manual de ecografía diagnóstica](https://iris.who.int/bitstream/handle/10665/43881/9789241547451_eng.pdf), [principios e instrumentación del ultrasonido](https://pmc.ncbi.nlm.nih.gov/articles/PMC10979256/), [deformación miocárdica y resonancia cardíaca](https://pmc.ncbi.nlm.nih.gov/articles/PMC9914753/). Referencia de registro: [atribución del tórax de atlas-svm](https://github.com/frverao-max/ecocardio-studio/blob/main/assets/thorax-angiotac/ATTRIBUTION.md) y [atlas HRA v1.3](https://github.com/frverao-max/ecocardio-studio/tree/main/assets/atlas-nih-v1.3).

Publicación final: https://ecocorazon.pythonanywhere.com/#atlas-dinamico. HTTP 200 anónimo, SHA-256 `b4e9d67c3addfb91119feee61a1a76340d18372b9cf368173aac5215f3727b1a`. Las ocho ventanas y reproducción A4C se comprobaron nuevamente en el sitio público; fase 0,35 conservó apoyo (7,26; −4,80; 6,11) cm y produjo B-mode 1326836004. La reproducción permaneció cualitativa, en el equipo se observaron cálculos alrededor de 97–273 ms en la revisión pública.

## Perfeccionamiento valvular, respiratorio, acústico y rendimiento · 19 de diciembre de 2026

Se comparó de nuevo Studio en vivo, ventanas PLAX y A4C, y consola B-mode Pro (tres bandas TGC, foco y rango dinámico). La consola de Studio mostró 18 FPS junto a parámetros acústicos nominales; no se midió su tasa efectiva con el mismo cronómetro. Los mecanismos nuevos se comprobaron en sus laboratorios antes de integrar en el atlas dinámico.

- **16-valvulas:** campo de desplazamiento de borde libre con inserciones y anclajes preservados; temporización distinta mitral, tricúspide, aórtica y pulmonar, llenado temprano y tardío. Mitral a fase 0,22: apertura relativa 0 y desplazamiento 0,318 cm; a 0,60: apertura 0,952 y desplazamiento 1,444 cm. Desplazamiento máximo en el anillo anclado observado 0,00000088 cm. Las cuatro valvas alternaron sin apertura de los grupos AV y semilunares simultánea. El área de orificio y la coaptación clínica no se deducen de esta prueba.
- **17-respiracion:** campo coordinado de elevación anterior, expansión lateral y descenso diafragmático; a fase 0,40 se observaron +0,237 cm elevación, +0,395 cm expansión anterior, +0,330 cm lateral y 0,850 cm descenso del domo. El punto posterior se conserva y la fase 1 retorna exactamente a la inicial. En A4C, apoyo de espiración (7,26; −4,80; 6,11) cm e inspiración (7,48; −4,62; 6,33) cm, con cambio del corte y máximo de cinco separaciones 0,0111 cm. Reproducción respiratoria independiente mantiene la fase cardíaca seleccionada.
- **12/13 acústica y B-mode:** envolvente de dos campos gaussianos correlacionados, anchura axial/lateral ilustrativa, reflexión especular angular y tres TGC. Hueso, incidencia 0°, 45° y 80°: amplitudes relativas 0,5843; 0,0233; 0,0193, manteniendo sombra posterior. Los tres ajustes TGC cambiaron el hash de imagen sin cambiar la sección A4C ni la pose. Retirar reflector recupera las inclusiones del fantoma; render caliente observado 10,8 ms.
- **18-rendimiento:** reutilizar proyecciones por malla, rasterizar cruces por filas, conservar tabla de scan conversion, speckle y atenuación por configuración, evitar realocación de renderer, cachear secciones de pose estable y mantener un buffer de contorno. Interpolar normales de extremos durante reproducción; recalcular normales exactas al pausar. Muestreo de imagen adaptado en reproducción y detalle al pausar. Banco 61 fotogramas: mediana total 15,1 ms, P95 24,6 ms, sección mediana 4,6 ms, B-mode 10,1 ms. En la integración se observó una muestra activa de 22,2 FPS y 26 ms/cálculo; también caídas de FPS con otras pestañas y control del navegador. La tasa sostenida equivalente a Studio no está establecida.

**Integración final:** se verificaron los ocho objetivos geométricos de las ventanas (5/5, 4/4, 2/2, 3/3, 6/6, 7/7, 6/6, 2/2). En A4C, la cinemática a fase 0,00, 0,35, 0,60 y 1,00 dio las huellas de sección 1524498003, 3135792137, 2837652853 y 1524498003. La respiración en fase 0,40 con fase cardíaca 0,35 produjo 687896082. El modo conserva la edición 08 estática y permite respiración, movimiento cardíaco, sonda y monitor como controles independientes.

Referencias fisiológicas: [Biomecánica valvular](https://pmc.ncbi.nlm.nih.gov/articles/PMC2440402/), [revisión ecocardiográfica mitral](https://academic.oup.com/ejcts/article/50/5/801/2444531), [movimientos costales en humanos supinos](https://journals.physiology.org/doi/10.1152/japplphysiol.01046.2020) y [mecanismos de ultrasonido](https://pmc.ncbi.nlm.nih.gov/articles/PMC3177611/). La comparación acredita funcionamiento educativo, no equivalencia clínica o propagación acústica calibrada.

Publicación verificada: https://ecocorazon.pythonanywhere.com/#atlas-dinamico, HTTP 200 sin sesión, SHA-256 `1d03dc7f191409720424cf82205c3442f09b74682fb10f537d55a820f005f720`. En el sitio público se observaron las ocho ventanas y A4C fase cardiaca 0,35 con respiración 0,40, mismo corte 687896082, B-mode 4078576819, apoyo (7,48; −4,62; 6,33) cm y uniones 0,0111 cm. Reproducción y pausa funcionando. Una muestra pública dio 60 ms de cálculo y 1 FPS observado en navegador integrado, lo que confirma que no se ha demostrado una tasa sostenida equivalente a Studio en todas las condiciones.

## Atlas anatómico aislado · 19 de diciembre de 2026

Antes de incorporar un vaso o una ventana, revisar el [registro de cortes y continuidad del atlas](../../03%20-%20Biblioteca%20privada%20de%20aprendizaje/02%20-%20Aprendizaje/Informe%20de%20aprendizaje.html#aprendizaje-atlas-2026-12-19). El cribado por altura aprobó los 12 cortes. La intersección de triángulos dentro del campo alcanzó 34 de 37 objetivos. Repetir la prueba con la misma pose y fase en el monitor, revisar la luz en cortes vecinos y comprobar la dirección Doppler por tramo. Las dos propuestas oblicuas están en la [sección 4 del paquete](../../anatomy-atlas-v2/PAQUETE_ANATOMIA_PARA_ANTIGRAVITY.md).

## 19 · Drenaje venoso hepático · 19 de diciembre de 2026

**Acceso local.** Ejecutar `ABRIR - Laboratorios.cmd` y elegir **19 · Drenaje venoso hepático**. En `19-drenaje-hepatico/index.html?vivo` se comprueban los archivos del laboratorio y la cámara común cada 2,5 segundos mientras la pestaña está visible y en reposo. Para ir directamente al retorno venoso usar `?vivo&cava`. Quitar `?vivo` desactiva la actualización automática. El servidor acepta `--sin-abrir` para el navegador integrado y permite leer los dos binarios comprimidos del laboratorio 15 por nombre exacto. Se mantiene sin publicar y fuera de la aplicación integrada.

**Procedencia.** Se reutilizan sin desplazar las mallas del registro 15. La superficie hepática procede de [EcoCorazón](15-registro-motores/thorax-attribution.md). La aurícula derecha, los vasos y el contexto cardíaco proceden del [HRA v1.3 de Kristen Browne y colaboradores](https://doi.org/10.48539/HBM564.WKNG.249), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se conservaron centímetros, con +X hacia la izquierda del paciente, +Y craneal y +Z anterior. La rotación del conjunto en Three.js solo cambia la presentación. Se contrastaron las proyecciones ortogonales y la malla de referencia. La observación previa del atlas comercial aporta relaciones cualitativas. Los puntos se obtuvieron del registro local y de la reconstrucción docente.

**Anclajes.** En la pieza original `ivc` hay cuatro componentes separados. En tres se identificó un anillo proximal de 18 vértices por componente. El nombre de cada rama se infirió de su orientación. La [revisión de anatomía vascular ecográfica hepática](https://pmc.ncbi.nlm.nih.gov/articles/PMC3478706/) describe la disposición general y variantes de drenaje. Se trabajó con las tres entradas del registro, sin imponer esa variante a otros sujetos.

| Rama inferida | Vértice de referencia | Centro del anillo [x, y, z] en cm | Nodo de la cava desde cero |
|---|---:|---|---:|
| Derecha | 3074 | [−4,559 / −5,185 / −4,564] | 3 |
| Media | 5121 | [−3,750 / −5,998 / −3,666] | 1 |
| Izquierda | 6309 | [−2,686 / −5,637 / −2,822] | 2 |

**Primera reconstrucción, antes de añadir tributarias.** Los ejes y radios en `anatomia.js` definen un volumen de luz con malla de cálculo de 0,095 cm. Se unen ramas y tramo proximal de la cava al generar la superficie. El extremo superior llega a [−3,55 / −0,50 / −1,10] cm dentro de la aurícula. Los dos vértices testigo de las piezas originales, `ivc[2240]` y `ra[11102]`, distan 0,071 mm. Esta cifra solo describe ese par de vértices. La pared auricular se conserva independiente, sin soldadura ni modificación del original. Los extremos de la luz delimitan el volumen representado.

En `plataforma/tools/verificar-laboratorios.cjs` se comprueban los anillos, el inicio intrahepático de cada ruta y el paso de los ejes sin intersecciones con paredes venosas o auriculares. La luz reconstruida tiene 18 266 vértices, 36 528 triángulos, un componente, característica de Euler 2 y cero aristas con incidencia u orientación incorrecta. Estas pruebas solo se aplican al modelo y a los trayectos ensayados.

**Cortes iniciales.** La misma intersección alimenta el plano en 3D, la vista de contornos y los motores 12 y 13. El transversal de inicio en Y = −7,12 cm da cuatro contornos vasculares. El oblicuo incluye los tres centros y da uno. El longitudinal en X = −3,57 cm incluye hígado, cava y pared auricular. La imagen mide 528 × 360 píxeles para 22 × 15 cm. El origen de profundidad es el borde del campo. El B-mode sintético usa 3 MHz, músculo para el hígado y grasa de fondo. El relleno de la aurícula se estima en cada sección a partir del área conexa mayor entre la envolvente convexa y las paredes. Puede exceder el contorno real en los orificios.

**Interacción observada.** En el navegador integrado se comprobaron la recarga al guardar, el cambio de rama, el recorrido hasta la AD, la vista posterior, la ampliación de la confluencia, la superposición del original, los tres cortes, el plano 3D y el B-mode longitudinal. Con desplazamiento de +1,00 cm e inclinación de −11° cambiaron juntos la intersección y el monitor. El navegador habitual y sus extensiones quedan sin verificar en esta prueba.

**Pendiente de la primera fase.** Revisión experta de trayectos, territorios de drenaje, calibres, variantes y ventanas subcostales antes de integrar. La ampliación siguiente incorpora la segmentación de Couinaud y el árbol portal al registro hepático. El marcador indica el sentido de la ruta en una anatomía estática. No se mide velocidad, Doppler, presión ni respuesta a la respiración.

## Ampliación del laboratorio 19 · Couinaud y árboles vasculares

**Uso.** Abrir **Hígado** para ampliar el parénquima. **Posterior** permite inspeccionar I, VI y VII. Al seleccionar un territorio se destacan su superficie, cara de corte y recorridos de entrada y salida. El selector del monitor pasa por la punta del pedículo. **Todos** recupera la bifurcación portal. En **Porta** se avanza desde el tronco hacia las ramas. En **Drenaje** se sigue la dirección inversa de almacenamiento de las tributarias hasta la VCI y la AD. **Solo redes** y las casillas de los árboles modifican únicamente la presentación 3D. El monitor conserva la anatomía completa.

**Método.** El mapa de la sección 1 de `anatomy-atlas-v2/PAQUETE_ANATOMIA_PARA_ANTIGRAVITY.md` aportó la nomenclatura y el esquema de ramas. Sus perfiles genéricos solapables no se usaron como límites de la malla registrada. `couinaud.js` reparte los triángulos originales entre ocho segmentos mediante planos que aproximan las divisiones venosas derecha y media, la fisura umbilical, los niveles portales y el caudado posterior. IV se presenta como IVa y IVb. Las caras internas se calculan sobre las secciones del hígado original. En el corte 2D se aplica la misma regla de pertenencia a cada muestra del parénquima. El color funcional no altera los materiales acústicos.

**Variante docente en el marco del registro.** Las coordenadas de `arboles.js` fueron ajustadas a la malla actual. Cada rama comparte el centro de su nodo padre. Se representan el tronco, la división derecha e izquierda, las ramas anterior y posterior derechas, el recorrido transverso y umbilical izquierdo y nueve pedículos. El origen de P1 se escogió en la izquierda, una posibilidad anatómica. Los afluentes son ejemplos de drenaje, no una asignación exclusiva para todos los sujetos.

| Territorio | Entrada portal | Drenaje modelado |
|---|---|---|
| I | Izquierda, P1 | Vena corta a la cava |
| II | Izquierda, P2 | V2 a la izquierda |
| III | Izquierda, P3 | V3 a la izquierda |
| IVa | Izquierda, P4a | V4 superior a la media |
| IVb | Izquierda, P4b | V4 inferior a la media y afluente a la izquierda |
| V | Derecha anterior, P5 | V5 a la media y afluente a la derecha |
| VI | Derecha posterior, P6 | V6 a la derecha |
| VII | Derecha posterior, P7 | Dos tributarias a la derecha |
| VIII | Derecha anterior, P8 | V8 intermedia a la media y dorsal a la derecha |

**Resultados actuales.** El drenaje incluye 12 tributarias de las tres suprahepáticas y una vena corta del caudado. Su superficie tiene 20 752 vértices y 41 500 triángulos con paso de 0,112 cm. La porta se calcula por separado con paso de 0,108 cm, 16 648 vértices y 33 292 triángulos. Cada árbol tiene un componente, característica de Euler 2 y cero aristas de incidencia u orientación anómalas. Los extremos acotan la región representada. No se crea una comunicación directa entre las dos redes ni se simulan sinusoides.

El transversal Y = −7,12 cm ahora corta siete contornos de drenaje y cuatro portales. El plano de los tres anillos incluye un contorno central común y tres cortes adicionales de tributarias. El campo de la bifurcación y los pedículos es 26,4 × 18 cm con 528 × 360 muestras de presentación. Los otros campos conservan 22 × 15 cm. En B-mode se agrega un reflector fibroso en los bordes portales como aproximación de contraste.

**Comprobaciones.** La regresión de `verificar-laboratorios.cjs` compara el área exterior repartida con la original, revisa los nodos padre, la orientación de las superficies y los trayectos con rayos. Comprueba que cada extremo portal y venoso corresponda al territorio elegido y que el corte de los nueve pedículos contenga sangre en el punto esperado. Se observó en el navegador integrado el cambio de plano, el caudado en vista posterior, el recorrido portal de VIII, la selección de VII, la vista de vasos aislados y la vuelta al hígado ampliado. El perfil habitual y sus extensiones siguen sin verificarse en este ensayo.

**Fuentes consultadas el 19 de diciembre de 2026.** Se revisaron los criterios de [segmentación de Couinaud](https://radiologyassistant.nl/abdomen/liver/segmental-anatomy), la [división portal y sus variantes](https://pmc.ncbi.nlm.nih.gov/articles/PMC3036482/), el [origen de las ramas del caudado](https://pmc.ncbi.nlm.nih.gov/articles/PMC4038911/) y el [mapa de drenaje por tributarias](https://pmc.ncbi.nlm.nih.gov/articles/PMC5144551/). Estas referencias apoyan la organización anatómica. La geometría, los calibres, los límites y el movimiento de los marcadores son ilustrativos. Quedan pendientes validación experta, comparación con adquisiciones subcostales reales y verificación antes de integrar.

## Ampliación del laboratorio 19 · Tríada portal y vesícula

**Uso.** Pulsar **Tríada** para centrar el hilio y **Vesícula** para ver su eje largo. **Solo redes** permite retirar el parénquima y el corazón. Las casillas de cada red actúan en 3D y mantienen la adquisición del monitor. **Explorar una rama** permite seguir los 22 perfiles arteriales y las 17 estructuras biliares por nombre. Las siglas P, A y B indican porta, arteria y conducto biliar del territorio seleccionado. **Arteria** muestra el aporte desde la hepática común, **Bilis** recorre la salida de los segmentos y **Vesícula** muestra la salida desde el fondo al cístico y el colédoco. El modo **A. cística** permite seguir las dos ramas que llegan a la vesícula.

**Anatomía adoptada.** Se conservan las identificaciones segmentarias del paquete local y el marco registrado en centímetros. Las trayectorias de `triada.js` son nuevas y docentes. La malla del hígado y los dos árboles previos se conservan. La hepática común empieza en su origen celíaco representado. Se incluyen las salidas gastroduodenal, supraduodenal y gástrica derecha. Desde la propia parten la derecha, que cruza detrás del hepático común y da la cística, y la izquierda. La cística se divide en ramas superficial y profunda que se aproximan a la vesícula sin abrir la arteria hacia la bilis.

| Territorio | Arteria del modelo | Salida biliar del modelo |
|---|---|---|
| I | Izquierda → A1 | B1 → hepático izquierdo |
| II | Izquierda → A2 | B2 → hepático izquierdo |
| III | Izquierda → A3 | B3 → hepático izquierdo |
| IVa | Izquierda → rama de IV → A4a | B4a → hepático izquierdo |
| IVb | Izquierda → rama de IV → A4b | B4b → hepático izquierdo |
| V | Derecha → anterior → A5 | B5 → anterior → hepático derecho |
| VI | Derecha → posterior → A6 | B6 → posterior → hepático derecho |
| VII | Derecha → posterior → A7 | B7 → posterior → hepático derecho |
| VIII | Derecha → anterior → A8 | B8 → anterior → hepático derecho |

Los hepáticos derecho e izquierdo confluyen en el hepático común. El cístico une el cuello vesicular al punto de transición entre hepático común y colédoco. El fondo queda caudal y anterior al cuello en relación con el límite de IVb y V. La vesícula es una luz de radio variable con cuello, cuerpo y fondo. La rama arterial de IV y el drenaje de I son opciones entre varias distribuciones posibles.

**Geometría y cortes.** Con paso de 0,082 cm la malla arterial tiene 16 066 vértices y 32 128 triángulos. La biliar tiene 27 334 vértices y 54 664 triángulos. Cada árbol tiene un componente, característica de Euler 2 y cero aristas inválidas. Los nodos hijos comparten el centro del nodo padre. Se revisaron los ejes frente a las cuatro superficies. La prueba de los ejes no certifica separación de todas las paredes en cada punto. El transversal del hilio en Y = −13,2 cm tiene campo de 8,8 × 6 cm y sitúa la porta detrás de la propia y el hepático común. El plano del cuello al fondo comprende 13,2 × 9 cm. La bilis emplea fluido, el árbol arterial sangre y los bordes de los conductos un reflector fibroso ilustrativo. Los nueve cortes por pedículo contienen las tres luces en las coordenadas de sus terminales.

**Observación.** En el navegador integrado se revisaron la tríada rotulada, el eje vesicular anatómico y en B-mode, los trayectos de la cística, la selección de A4b y la salida de B2. El perfil habitual y las extensiones quedan sin verificar en este ensayo. No se han integrado ni publicado estos cambios.

**Alcance.** Se muestran ramas macroscópicas hasta la escala segmentaria y el comienzo de las colaterales digestivas. Quedan fuera el árbol microscópico, las variantes adicionales, la papila duodenal, los órganos digestivos vecinos, las paredes histológicas, la contracción vesicular y los cálculos cuantitativos de flujo. Los extremos delimitan las regiones representadas. La continuidad geométrica y el contraste sintético requieren revisión clínica antes de cualquier uso diferente del educativo.

**Referencias consultadas el 19 de diciembre de 2026.** [Relaciones de la arteria hepática y variantes](https://pmc.ncbi.nlm.nih.gov/articles/PMC9884335/), [organización de las vías biliares](https://pmc.ncbi.nlm.nih.gov/articles/PMC3292642/) y [vesícula, conducto cístico y colédoco](https://pmc.ncbi.nlm.nih.gov/articles/PMC8354732/). Las fuentes respaldan la organización general. Los radios y trayectos concretos pertenecen a la reconstrucción.

**Sección perpendicular de rama.** Al elegir una de las 70 estructuras de la lista, el plano se centra a la mitad de la longitud del tramo específico y su normal sigue el eje local. Se usa un campo de 6,6 × 4,5 cm. Al inclinar se mantiene el centro. Al desplazar el plano, la marca central desaparece. El círculo discontinuo de la vista anatómica es solo una guía de localización. El B-mode permanece libre de esa marca. Puede recuperarse el corte completo del pedículo, el hilio o el eje vesicular desde el selector. Cambiar al modo de drenaje libera la selección específica. La regresión revisa las 70 intersecciones, el material en el centro y ambos sentidos de desplazamiento e inclinación. En el navegador integrado se observó el corte centrado de la supraduodenal.

**Selección 3D, 19 de diciembre de 2026.** La lista incluye 22 perfiles arteriales, 17 biliares, 14 portales y 17 de salida venosa. Ahora se pueden elegir con un clic o toque sobre la malla visible. Con el hígado transparente se prioriza la red más cercana al observador. Con opacidad completa se respeta la superficie que la oculta. Las insignias de los segmentos dan acceso al corte del pedículo. En la unión de dos ramas se usa la etiqueta del vértice más cercano en la cara seleccionada. El toque preserva el ángulo de cámara. Un desplazamiento superior a cuatro píxeles descarta el toque, incluso si vuelve al punto de partida. El selector por nombre sirve como alternativa por teclado y para ramas cubiertas. Se verificaron en el navegador integrado la selección de la vesícula, el segmento VIII, el arrastre sin cambio de pedículo, P8 y V8 intermedia. Se probaron en la regresión las cuatro redes, los 70 planos y sus materiales. El trazado de rótulos reserva espacio para las insignias y la barra de cámara. Si no cabe un nombre, prueba el otro margen o lo omite. Queda por comparar la interacción táctil en un dispositivo físico y medir tiempos en la vista móvil.

### Cava y corazón · 19 de diciembre de 2026

En el laboratorio 19, **Cava y corazón** abre la vista posterior oblicua con el corte longitudinal de la vena cava inferior (VCI) y la aurícula derecha (AD). **Recorrer** reproduce la secuencia. Se puede elegir cualquiera de las cuatro etapas, desplazar el control de progreso y filtrar por territorio de Couinaud. Elegir **Todos** vuelve al conjunto. La lista **Sentido del recorrido** permite salir a un árbol concreto.

| Etapa | Guía 3D | Corte al entrar |
| --- | --- | --- |
| Aporte | Nueve trayectos desde la arteria hepática común y nueve desde la porta, con IVa y IVb separados | Hilio de 8,8 × 6 cm |
| Sinusoides | Explicación de la mezcla y el paso a venas centrales. La animación interrumpe los puntos entre las dos redes. | Bifurcación portal o pedículo elegido, 26,4 × 18 cm |
| Drenaje | Doce tributarias hacia las suprahepáticas derecha, media e izquierda y una vena corta del caudado | Tres desembocaduras, ahora ampliadas a 11 × 7,5 cm sobre los mismos centros HRA. Para el segmento I, vena corta y VCI en 7,92 × 5,4 cm |
| VCI → AD | Los afluentes coinciden con nodos reales del eje de la cava reconstruida. El recorrido común termina en la entrada a la AD. | Longitudinal de 22 × 15 cm en X = −3,57 cm |

**Cómo se representa.** `circulacion.js` interpola por longitud sobre los ejes en centímetros. Los marcadores de salida esperan en su nodo de la VCI hasta que los alcanza el marcador que asciende por ella. El recorrido completo dura 15,5 s por decisión didáctica. Los trazos se superponen para poder seguir el trayecto a través de las capas. La arteria y la porta terminan en sus propias ramas. El paso sinusoidal se explica sin dibujar una comunicación directa con la cava. El modelo representa una variante con desembocaduras separadas y una sola vena corta. Los puntos del recorrido no calculan microcirculación, presión auricular, flujo Doppler ni tiempos fisiológicos. El control de fase de la anatomía funciona por separado.

**Localizador en 2D y 3D.** Tocar el corte o pulsar **Localizar**. Las flechas desplazan el punto un píxel y Mayús más flecha lo desplaza diez. Intro lo centra y Esc retira la marca. El campo comparte coordenadas con el modo B y el plano 3D. La posición lateral se mide desde el centro y la profundidad desde el borde superior, sin referencia cutánea. Al mover el plano se consulta de nuevo el mismo punto relativo de la imagen. La pertenencia se obtiene por paridad sobre los contornos de la sección. Dentro de una luz se estima el perfil por distancia al eje menos el radio interpolado. El rótulo en una bifurcación es aproximado. La identificación consulta el modelo, sin clasificar intensidades ecográficas ni alterar la imagen adquirida.

**Vista en vivo.** `directo.js` espera al final del arrastre y al menos 750 ms después de la última acción de entrada. El cambio de estilo sustituye la hoja. Al recargar por cambios del código se recuperan cámara, selección, capas, corte, marca y progreso mediante una entrada de sesión de un solo uso, válida 45 s. La entrada se elimina al leerla. Con almacenamiento bloqueado se puede perder el encuadre. Restablecer abre la bifurcación portal. El código de cámara común y la huella del simulador integrado se conservaron.

**Comprobaciones.** En el navegador integrado se recorrieron las cuatro etapas hasta la detención al 100 %, se revisaron los segmentos I y VIII, la identificación en el hilio de porta, hepática propia y hepático común, y la localización de la VCI en modo B. Se observó la misma marca con la misma cámara tras la actualización automática. Se verificaron el acceso directo y Restablecer. La prueba de laboratorios comprueba los diez estados de selección, los nodos de entrada y salida de la VCI, los 70 centros de perfiles, el rechazo de posiciones fuera del campo y la caducidad de la vista. Quedan pendientes la comprobación en dispositivo táctil físico, el perfil habitual con extensiones y la revisión clínica. El trabajo permanece local y aislado.

**Fuentes de anatomía.** [Aporte y drenaje del sistema portal](https://www.ncbi.nlm.nih.gov/books/NBK554589/), [sinusoides y venas centrales](https://pmc.ncbi.nlm.nih.gov/articles/PMC6428891/), [VCI y entrada en la AD](https://www.ncbi.nlm.nih.gov/books/NBK482353/) y [venas cortas del caudado y variantes ecográficas](https://pmc.ncbi.nlm.nih.gov/articles/PMC11127201/). Consultadas el 19 de diciembre de 2026. Respaldan las relaciones anatómicas generales. Las medidas de campo, los recorridos, la duración y la partición proceden de esta construcción docente.

### Dinámica de la cava y las suprahepáticas · 19 de diciembre de 2026

**Uso.** Abrir el laboratorio 19 con `?vivo&cava`. En **Cava y corazón** se ven la vena cava inferior (VCI), las suprahepáticas y la aurícula derecha (AD). **Confluencia** acerca la cámara sin girarla. **Respiración** y **Latido** son independientes. Al quitar ambos se recupera la geometría original. **Pausar ciclos** congela la fase y **Ajustar ciclos** permite moverla manualmente. Comparar **Fin espiración** con **Fin inspiración** conserva el instante cardíaco. **Contracción auricular** conserva la fase respiratoria. **Recorrer** mueve los puntos explicativos de la circulación de modo independiente.

**Qué se observó.** Anne Oesterling, Adam Gordon y Babar Fiza, [OpenAnesthesia, Inferior Vena Cava Point-of-Care Ultrasound](https://www.openanesthesia.org/keywords/inferior-vena-cava-point-of-care-ultrasound/). El 19 de diciembre se inspeccionaron las figuras 2 y 4 en navegador, un corte longitudinal subxifoideo y un registro temporal en modo M. La primera muestra la relación hígado, suprahepática, cava y aurícula. La segunda muestra desplazamiento y separación variable de las paredes. Son imágenes fijas, sin revisión de cine completo. La captura de referencia muestra la AD a la derecha. El laboratorio conserva craneal a la izquierda y el plano del atlas en centímetros. Se compararon relaciones y transiciones cualitativas, sin ajustar medidas a las figuras. No se copiaron imágenes al proyecto.

**Fundamento.** En el resumen de [Smith, Grøttum y Simonsen, 1985](https://pubmed.ncbi.nlm.nih.gov/3907280/) se describe la variación del área de la VCI con la respiración y el pulso. [Morales y colaboradores, 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7664751/) describen el estrechamiento inspiratorio de la cava y las venas hepáticas. La [guía de ecocardiografía del corazón derecho de la British Society of Echocardiography](https://pmc.ncbi.nlm.nih.gov/articles/PMC7077526/) distingue las fases de flujo venoso y el componente auricular. Un patrón de velocidad no fija por sí mismo la amplitud de una deformación de pared.

**Qué se ilustró.** `dinamica.js` utiliza los ciclos del laboratorio 14, el perfil espontáneo del 17 y la interpolación de normales del 18. Arranque con 72 latidos y 14 respiraciones por minuto. Frecuencias ajustables de 45 a 120 y de 6 a 30 por minuto. La inspiración ocupa el 40 % de la vuelta. Se usa un descenso caudal hepático de 0,85 cm, con pequeñas componentes lateral y anterior obtenidas del campo respiratorio en un punto de referencia del hígado. Parénquima, porta, arteria y vía biliar se trasladan juntos. La cava y las suprahepáticas forman una superficie compartida, con estrechamiento radial variable y transición suave al movimiento del corazón alrededor del eje entre ápex y base. La modulación de calibre asociada al latido es ilustrativa. El campo radial se atenúa cerca de la confluencia para evitar inversión de caras. Los anillos originales y la pared auricular mantienen su procedencia independiente. Las normales se recalculan en pausa.

**Correspondencia con el monitor.** El longitudinal se mantiene fijo en X = −3,57 cm. El plano de las tres desembocaduras sigue los centros móviles de los anillos. Los cortes de rama, vena corta y pedículo siguen su referencia anatómica. Las intersecciones se calculan con las posiciones de la misma fase que se dibuja en 3D. El modo B usa 264 × 180 píxeles, 132 líneas y 180 muestras en movimiento. En pausa vuelve a 528 × 360, 240 líneas y 340 muestras. La escala física se conserva. El registro **Luz venosa · 6 s** usa cruces de la línea turquesa con la sección de la red venosa, con el presente a la derecha. En longitudinal se usa una línea a +2,1 cm del centro y el intervalo de 5,7 a 12 cm desde el borde superior del campo. En los demás cortes venosos compatibles se usa el centro y toda la profundidad. Se limpia al cambiar de sección. Si faltan fotogramas pueden verse espacios vacíos. Es un historial geométrico, sin adquisición de modo M clínico.

**Pruebas.** Revisión numérica de 600 combinaciones de 40 fases cardíacas, cinco fases respiratorias y tres frecuencias cardíacas (45, 72 y 120). En las 41 500 caras de la superficie venosa, cero cambios de signo del producto escalar con la normal de reposo en esa muestra. El área relativa mínima de cara en la muestra fue 0,301. La separación de los dos vértices nativos de referencia VCI–AD varió entre 0,0667 y 0,0756 mm según el campo de movimiento. Estos valores caracterizan el registro de las mallas. La prueba no excluye todas las intersecciones ni demuestra conservación de volumen. La regresión incorpora nueve combinaciones de fase, los tres ostios, el cambio de calibre en los cuatro perfiles, la identidad binaria de la superficie en reposo y el cierre de ambos ciclos.

**Navegador integrado.** Se compararon los extremos de respiración manteniendo la fase cardíaca, la contracción auricular, la confluencia y la VCI longitudinal. Se comprobó el modo B en movimiento, el historial, la pausa, el reposo y los cuatro estados de activación. El contador usa intervalos reales entre actualizaciones de la vista conjunta. Se observaron lecturas de 9,9 a 19,6 fotogramas por segundo durante las pruebas, con carga variable de CPU. No equivalen a una tasa garantizada ni a una medición de presentación física del monitor. Siguen pendientes el perfil habitual con extensiones, un dispositivo táctil real y la comparación cuantitativa con registros clínicos sincronizados.

**Límites.** Simulación docente de respiración espontánea. Sin ventilación de presión positiva, cálculo de flujo o presión, Doppler, índice de colapso, diagnóstico ni validación clínica. El movimiento no deriva de una serie temporal de paciente. El laboratorio sigue separado de la aplicación integrada y no se publicó.

### Fluidez del corte venoso · 19 de diciembre de 2026

En **Cava y corazón → Ajustar ciclos**, cada muestra de al menos tres segundos indica cuántas actualizaciones se observaron por segundo, cuántos intervalos se midieron y su mediana y percentil 95 en milisegundos. El reloj se lee al terminar el dibujo conjunto del modelo y el corte. La pausa, el cambio de plano o modalidad y la ocultación de la pestaña separan las muestras. El indicador mide el tiempo entre actualizaciones del programa. La presentación física en el monitor no se midió.

**Cálculo del corte.** En `cortes.js` se enlazan los bordes que llegan a cada extremo cuantizado a 0,001 cm. Se conserva el orden de recorrido del laboratorio 11 y se usa su algoritmo fuera del intervalo de las claves numéricas. En `couinaud.js` se recalcula el territorio por fila al cruzar los planos de separación. Se mantienen las posiciones de muestreo, las máscaras y la referencia anatómica. La regresión de `verificar-laboratorios.cjs` compara los contornos de las seis mallas con el recorrido del laboratorio 11 y cada celda de 132 × 90 con la clasificación individual en 25 cortes. Incluye nueve pares de fases en longitudinal y confluencia y siete planos adicionales. También comprueba la mediana, el percentil 95 y la frecuencia ante intervalos desiguales.

**Comprobación adicional en Node.** Se compararon 108 cortes móviles, doce por cada una de nueve orientaciones, con distintas fases, desplazamientos e inclinaciones. Coincidieron las 20 528 640 clasificaciones a 528 × 360 y el recorrido de los 2 031 contornos a partir de 159 782 aristas. Descartados los cuatro primeros cortes del cronometraje, la mediana del mapa pasó de 17,34 a 4,75 ms y el P95 de 39,61 a 7,08 ms. Para el enlace de contornos la mediana pasó de 5,46 a 0,68 ms y el P95 de 13,48 a 1,61 ms. Son tiempos por componente en una ejecución local.

**Vista lateral en vivo.** En el navegador integrado se revisó el longitudinal VCI–aurícula derecha a +0,05 cm y 0°, con 72 latidos y 14 respiraciones por minuto. En modo B se observaron 28,2 y 22,4 actualizaciones por segundo en dos muestras de 85 y 69 intervalos, con medianas de 34,2 y 38,9 ms y P95 de 45,1 y 64,9 ms. El corte anatómico dio 17,8 actualizaciones por segundo en 54 intervalos, mediana de 53,5 ms y P95 de 80,1 ms. Al manejar el panel hubo muestras con P95 de 153,1 y 274 ms. Sigue pendiente reducir esos retrasos y contrastar el rendimiento en el navegador habitual con sus extensiones y en un dispositivo móvil. Esta comparación verifica el cálculo frente a la implementación anterior. La validación clínica sigue pendiente. Laboratorio local aislado, sin publicación.

### Plano 3D de la confluencia en movimiento · 19 de diciembre de 2026

**Correspondencia.** El rectángulo y las intersecciones de hígado, pared auricular, red de drenaje, porta, arteria y vía biliar usan los ejes y la sección del mismo fotograma. En `cortes.js`, `hepaticSections.spatialLines` reutiliza el espacio de posiciones en GPU y amplía la reserva al superar la capacidad. Recorta con el algoritmo del laboratorio 11 los segmentos que pueden cruzar un límite. Se transmiten y dibujan solo los extremos activos. La esfera de encuadre se calcula a partir del plano actual para que la escena anterior no altere los límites. En `lab.js` se reutiliza la imagen por resolución de modo B y se evitan escrituras repetidas de texto y un cálculo extra del corte al mover los deslizadores durante la animación. En pausa los deslizadores siguen solicitando una actualización.

**Pruebas.** La regresión compara los extremos renderizables en los 25 cortes de pruebas con la proyección del recorte de referencia, su esfera envolvente y el intervalo de transferencia. Incluye dos cruces de lado a lado, una línea exterior y la vuelta a un marco vacío después de una sección con muchos segmentos. En una comprobación local adicional con Node se intercalaron el cálculo anterior y el actual en 108 secciones de nueve orientaciones. Coincidieron los 174 430 extremos a precisión Float32. Descartando los cuatro primeros ensayos, la mediana de construcción de las líneas bajó de 0,99 a 0,28 ms y el P95 de 7,72 a 2,01 ms. Este ensayo cronometró la construcción de las posiciones en CPU. No incluye la transferencia a GPU ni el dibujo final.

**Vista lateral en vivo.** Se activó Plano 3D en Cava y corazón con 72 latidos y 14 respiraciones por minuto. En Tres desembocaduras, el contorno anatómico centrado dio una muestra de 27,2 actualizaciones/s, mediana de 31,5 ms y P95 de 59,9 ms. En modo B, tras desplazar +0,05 cm e inclinar +1°, se observaron 26,9 actualizaciones/s, mediana de 33,1 ms y P95 de 59,9 ms. Se verificó el retorno a cero en pausa y se observaron los dos monitores en la misma fase detenida. El longitudinal VCI–AD con plano visible y color segmentario mostró 13,1 actualizaciones/s, mediana de 68,9 ms y P95 de 116,6 ms. Queda pendiente reducir ese coste y medir específicamente la latencia del gesto en equipos distintos. Se restableció el longitudinal con ciclos activos. Laboratorio local, sin integración ni publicación.

### Sonda, haz y trazados de la unión VCI–AD · 19 de diciembre de 2026

En el laboratorio 19, abre **Cava y corazón** y selecciona **4 · VCI → AD**. **Encuadrar** orienta la cámara hacia la sonda y la sección. La marca circular azul corresponde al extremo izquierdo del monitor y el rombo ámbar al derecho. Desplazar plano recorre la normal inicial del corte en cm. Inclinar gira la profundidad en torno al eje lateral que pasa por el centro. Al mover estos controles se activa el plano. Se pueden ocultar el haz, el plano y el trazado. La lista **En el corte** se calcula con los contornos de las seis familias y el relleno visible. Las capas ocultas en el visor siguen presentes en el monitor.

- En `cortes.js`, `guidePose` sitúa la cara acústica en el centro del borde proximal. El modelo lineal reutiliza `practica-transductor.json` y `modelos-transductor.js` como referencia visual escalada. El eje local +X coincide con la horizontal de la imagen y −Z con su profundidad. El plano recibe el contenido del mismo monitor antes de los rótulos. El borde del campo es un origen virtual, sin superficie cutánea ni apoyo físico.
- En `beamPath`, el pulso turquesa avanza y el eco ámbar vuelve desde el primer borde de malla que cruza el eje central. Se ignora el cierre inferido de la cavidad auricular como reflector. Sin intersección no hay eco de referencia. La animación usa tiempo ralentizado y amplitudes ilustrativas. No cambia el cálculo de la imagen sintética de los laboratorios 12 y 13. La banda central solo ilustra una parte del campo rectangular completo.
- En `dinamica.js`, `traceSample` comparte las referencias con los rótulos de los dos modos. El longitudinal de 22 × 15 cm coloca la línea violeta cerca de −4,30 cm, en el centro de la columna más próxima de la máscara de AD estimada, entre 2 y 9,6 cm de profundidad. La línea turquesa se sitúa en +2,10 cm, entre 5,7 y 12 cm, y comprueba la identidad de la VCI. El lateral parte del centro del campo. Las escalas de profundidad son independientes. Si una línea pierde la luz, se interrumpe su franja y se indica la pérdida de cruce. Cambiar de corte, inclinación o desplazamiento reinicia la historia para evitar mezclar posiciones.
- Los seis segundos de historia usan el reloj del modelo. Inspiración en verde hasta el 40 % del ciclo y espiración en ámbar hasta el siguiente ciclo. **Ajustar ciclos** permite detenerse en los dos extremos. La desactivación respiratoria se distingue de la pausa. Los huecos de muestreo prolongados se conservan. Es una lectura geométrica educativa, sin validación clínica de cavidades, calibre, amplitud, modo M o Doppler.

**Comprobaciones.** En `tools/verificar-laboratorios.cjs` se comprueban los ejes y extremos del plano, el recorte de estructuras, el recorrido de ida y vuelta ante un borde conocido, el caso sin borde, el cambio de fase respiratoria y las dos luces en las nueve combinaciones de fases. En el navegador lateral integrado de 948 × 887 se observaron el transductor y el corte en la anatomía y en modo B. Se probó +0,05 cm y +1°, además de −5 y +5 cm. En ambos extremos se perdió el cruce de AD y VCI, al volver al centro reaparecieron. Se comprobó la opción del haz, la respiración inactiva, ambas posiciones de fin de fase y el retorno a 0 cm y 0° con los dos ciclos activos. Una muestra de modo B con plano y haz activos registró 19,8 actualizaciones/s en 60 intervalos, mediana de 44,1 ms y P95 de 91,8 ms. Muestra local, sin garantía de rendimiento. No se comprobó el perfil externo con extensiones. Pendientes la validación anatómica y la integración. Se conserva el acceso público anterior sin publicar el laboratorio.

### Blender · despiece hepatocardíaco y comparación de movimiento · 19 de diciembre de 2026

La [escena de trabajo](../../Modelos%20de%20Blender/11%20-%20Laboratorio%20hepatocardiaco/EcoCorazon%20-%20Higado,%20cava%20y%20corazon.blend) está en **Modelos de Blender / 11 - Laboratorio hepatocardiaco**. Se generó y reabrió en Blender 4.5.18 LTS en segundo plano. La vista inicial muestra las redes. Pulsa Espacio en la vista 3D para reproducir el ciclo. El selector de capa de vista de la esquina superior derecha cambia las piezas visibles. Los objetos se comparten entre capas.

| Capa | Mallas visibles | Uso |
| --- | ---: | --- |
| 01 · Redes | 12 | Cuatro cavidades cardíacas, cuatro referencias vasculares y las cuatro redes hepáticas |
| 02 · Couinaud | 21 | Las doce piezas anteriores y los ocho segmentos, con IVa y IVb separados |
| 03 · Cava y corazón | 9 | Corazón, grandes vasos, coronarias y drenaje de las suprahepáticas |
| 04 · Hígado íntegro | 13 | Redes e hígado original, sin superponer los segmentos |

Cada red es editable y conserva sus bifurcaciones. Selecciona el grupo de vértices por identificador para trabajar sobre una rama. Hay 17 perfiles de drenaje, 14 portales, 22 arteriales y 17 biliares con la vesícula incluida. El atributo de caras `tabique_docente` identifica las superficies de partición internas. La malla de referencia del hígado se conserva aparte. La numeración de los segmentos es una partición docente. Las nueve piezas derivadas comparten coordenadas cuando estas coinciden en precisión Float32 dentro de la misma pieza. Se descartan los triángulos derivados que repetirían un mismo índice. No se intentó cerrar superficies nativas.

**Marco y procedencia.** `tools/puente-hepatico.cjs` lee los dos binarios del laboratorio 15, las redes y la partición del 19 y los motores 14, 17 y 19. HRA en cm pasa a Blender mediante (x, −z, y), con determinante +1 y escala métrica 0,01. En Blender, +X y −X son izquierda y derecha del paciente, +Y y −Y son posterior y anterior, +Z y −Z son superior e inferior. La inversión emplea (X, Z, −Y). Véanse [atribución cardíaca](15-registro-motores/atlas-attribution.md) y [origen del hígado registrado](15-registro-motores/thorax-attribution.md). Corazón adaptado de Kristen Browne y colaboradores, NIH / HuBMAP HRA v1.3, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Colores, ejes, segmentación y deformaciones locales. El DOI cardíaco se conservó de la atribución del proyecto. Las fuentes y sus huellas se documentan en [Verificacion.json](../../Modelos%20de%20Blender/11%20-%20Laboratorio%20hepatocardiaco/Verificacion.json).

**Movimiento.** Las claves de forma representan los campos respiratorio, ventricular y auricular. La red venosa añade la deformación radial, con valores negativos permitidos. Hígado y tríada comparten traslación. Se muestreó el reloj a 30 fps durante 30 s, con 36 ciclos cardíacos y 7 respiratorios. El fotograma 901 cierra las curvas y el intervalo reproducible es 1–900. Los marcadores de fase se redondean al fotograma más próximo. Se compararon los índices de las 22 mallas reabiertas y las posiciones evaluadas de sus 199 927 vértices en los fotogramas 1, 6, 11, 24, 52, 103, 204, 433, 699, 900 y 901. Se contrastaron 6 597 591 coordenadas. El mayor error euclídeo por vértice fue 0,00000219 cm. Esta prueba acredita la correspondencia numérica del muestreo. No demuestra exactitud fisiológica entre fotogramas ni validez clínica.

**Auditoría de malla.** Las cuatro redes reconstruidas presentan una componente por red, aristas compartidas en sentidos opuestos, característica de Euler 2 y cero caras por debajo del umbral. Queda pendiente estudiar autointersecciones. En la geometría de entrada hay 12 906 triángulos con área inferior a 5 × 10⁻⁹ cm² en reposo. Se reparten entre coronarias (10 404), AD (2 324), cava superior (126) y ventrículo derecho (52). El atributo `area_subumbral_reposo` permite localizarlos. Entre las piezas hepáticas derivadas se añaden 10 caras pequeñas y aparecen 1 307 aristas sin la pareja de usos opuestos, con dos componentes en el caudado. El hígado de referencia presenta 101 aristas a revisar. Los bordes de corte y extremos abiertos se investigan antes de cualquier soldadura. No calcular volúmenes clínicos ni atribuir un sellado geométrico al contacto entre VCI y AD.

**Reconstrucción aislada.** Ejecuta desde la raíz con Blender y Node disponibles. Esta receta crea una carpeta de prueba única y evita sustituir escenas anteriores. Para revisar una entrega existente, copia el .blend con su nombre original a la carpeta de ensayo y añade `--verificar` al final de los argumentos. El informe se vuelve a generar en la carpeta de ensayo.

```powershell
$salida = Join-Path ([System.IO.Path]::GetTempPath()) ('EcoCorazon-' + [guid]::NewGuid().ToString('N'))
$script = (Resolve-Path 'plataforma/tools/ensamblar-hepatico.py').Path
$node = (Get-Command node).Source
$blender = (Get-Command blender-launcher.exe).Source
$opciones = @('--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--python',('"' + $script + '"'),'--',('"' + $node + '"'),('"' + $salida + '"'),'--vista')
Start-Process -FilePath $blender -WindowStyle Hidden -ArgumentList $opciones -Wait
Get-Content -LiteralPath (Join-Path $salida 'Verificacion.json')
```

### Evidencia hepatocardiaca y límites de transferencia

- [Sureka y colaboradores, Br J Radiol 2019](https://pubmed.ncbi.nlm.nih.gov/31271536/) observaron en una serie tomográfica de 500 pacientes 405 con tronco común de las venas media e izquierda y 95 con drenaje independiente. El 19 conserva la segunda variante. La próxima variante requiere un nodo de confluencia compartido y volver a verificar el número de ostios, las rutas y el plano oblicuo. La cohorte no fija las proporciones de un modelo individual.
- [Blehar y colaboradores, Crit Ultrasound J 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3463481/) estudiaron a 70 pacientes con respiración tranquila y midieron un desplazamiento medio de la VCI respecto de la sonda de 21,7 mm craneocaudal y 3,9 mm mediolateral. La posición de una línea fija puede cambiar de sección durante la respiración. Para contrastar el simulador, comparar una línea fija con el seguimiento de un mismo punto anatómico a igual fase cardíaca. Registrar desplazamiento y cambio de calibre por separado. No se sustituyeron amplitudes del modelo por estos promedios.
- [Revisión de imagen de donantes hepáticos](https://pmc.ncbi.nlm.nih.gov/articles/PMC9478886/) como referencia para distinguir territorios, drenaje de V y VIII y variantes venosas. Sigue pendiente contrastar la geometría segmentaria contra una referencia independiente con correspondencia de ejes.

Se revisaron las vistas renderizadas de redes y segmentos. El [video de la capa de cava y corazón](../../Modelos%20de%20Blender/11%20-%20Laboratorio%20hepatocardiaco/Cava%20y%20corazon.mp4) muestra los primeros 150 fotogramas a 30 fps, en 800 × 800. Se reabrió en Blender y se comprobó que los fotogramas 8, 52 y 150 difieren del primero. La prueba se realizó en Blender en segundo plano, sin modificar el visor local, el perfil habitual del navegador ni la versión web. Se conservan el laboratorio aislado, las fuentes y el historial.

### Comparación en vivo de la ventana VCI–AD · 19 de diciembre de 2026

Prueba manual en pestañas del navegador integrado. Se usaron los controles visibles de [EcoCardio Studio](https://frverao-max.github.io/ecocardio-studio/), [EcoCorazón público](https://ecocorazon.pythonanywhere.com/) y el laboratorio 19 local. Se probó Tilt a 0°, +1°, +10° y +19° y el retorno al origen. Las fases, el apoyo, la escala y la orientación inicial difieren. Los ángulos permiten comparar cómo responde cada interfaz, sin establecer un umbral anatómico común.

| Experiencia | Observación en el navegador | Límite de la comparación |
| --- | --- | --- |
| Studio, Heart → Subx VCI | Apoyo subxifoideo con sector de 21 cm a 2,5 MHz, indicador de ventana y contacto, corte 3D y contornos. Al inclinar +10° y +19° se veía la etiqueta VCI y dejé de ver AD en esos instantes. B + M y ECG simultáneos. En Free Xros cambié la posición al 48 % y el ángulo a 26° sin mover Tilt. | El porcentaje de contacto seguía cerca del 80 % y la ventana indicaba 94 %. Esos indicadores no garantizan la presencia de ambos objetivos. Los rótulos no bastan para confirmar continuidad de la luz. |
| Studio, Atlas 252 | Se probaron V. Hepáticas y Porta / Tríada con campo curvilíneo, etiquetas y color. La vista ampliada facilitó leer la imagen y ocultó gran parte de la anatomía. | Los nombres y colores visibles no validan la velocidad o dirección física del flujo ni la conectividad de los vasos. |
| EcoCorazón, Atlas dinámico → Subx · VCI | Sector de 21 cm a 3 MHz. En fase 0, el apoyo permaneció en [−4,80, −11,80, 7,50] cm. El contador pasó de 2/2 a 0°, +1° y +10° a 1/2 a +19° por ausencia de AD. A 0° volvieron 2/2 y los mismos identificadores de corte y B-mode, 814440278 y 810442576. Se activaron respiración y reproducción. | El arranque de Práctica del transductor es estático. La ficha del Atlas acredita intersección geométrica de objetivos y no certifica que la ventana sea diagnóstica. |
| Laboratorio 19 → VCI a aurícula derecha | Campo rectangular 22 × 15 cm a 3 MHz, hígado segmentado en 3D y dos líneas geométricas con seis segundos de historia. Se observaron ambos cruces a +19° con ciclos activos. Al volver a 0° y desplazar +5 cm apareció el aviso de ausencia de ambos cruces. En Tres desembocaduras el mapa anatómico identificó derecha, media e izquierda. | Sección geométrica con AD inferida. Las líneas informan de sus cruces locales, no de todo el campo. La imagen de modo B y las franjas de contorno son representaciones distintas. |

El resultado a +19° motivó un ensayo de `hepaticSections.plane('sagittal', 0, ángulo)` con el código local de `cortes.js`. Respecto a 0°, la cara virtual se desplazó 0,13090 cm a +1°, 1,30734 cm a +10° y 2,47571 cm tanto a +19° como a −19°. El punto central a 7,5 cm quedó fijo. El punto del eje a 9 cm se movió 0,49514 cm a 19°. Esta maniobra es útil para estudiar un corte alrededor de un punto profundo. Para entrenar la mano hace falta una opción con el pivote en el centro de la cara y el mismo haz sectorial en 3D y 2D.

**Ensayo aislado del pivote.** Se compararon en memoria 90 cortes con la misma geometría del 19 y se cambió solo el punto de giro. Para la hipótesis de apoyo fijo se mantuvo el origen proximal de la sección longitudinal a 0°, conservando las direcciones rotadas de cada ángulo, el campo rectangular y las líneas de muestreo originales. Se cruzaron las fases cardíacas 0, 0,35 y 0,92 con las respiratorias 0, 0,40 y 0,78. Las nueve combinaciones conservaron ambos cruces a 0° y +1° en las dos configuraciones. A +10° el pivote profundo mantuvo los dos en 9/9 y el apoyo fijo mantuvo solo AD en 9/9. A +19° y −19° el pivote profundo mantuvo ambos en 9/9 para cada signo. Con la cara fija se perdió la línea VCI en todos los casos y la de AD conservó cruce en 8/9 y 4/9 respectivamente. Es un ensayo de sensibilidad de las dos líneas, sin convertirlas en criterios de presencia de toda la estructura. No se cambió la sonda activa ni se añadió una superficie cutánea.

La etapa 4 de la ruta y su descripción de VCI → AD siguieron activas al cambiar manualmente a Tres desembocaduras y a Tríada portal. Identificar el corte libre y ofrecer volver a seguir la ruta evitaría confundir dos selecciones independientes. Conservar las guías de fase al añadir una línea M movible sobre la imagen sintética. Priorizar también rótulos de vena y cámara en los márgenes que se retiren si falta el cruce. Una imagen con buena ventana y otra que contenga el objetivo son verificaciones distintas.

El Atlas mostró en una muestra 6,7 actualizaciones/s en reproducción y el 19 registró 22,4 actualizaciones/s en 68 intervalos al centro con modo B y plano. Studio mostraba FR de adquisición. Las cifras corresponden a cálculos y cargas distintas. Queda pendiente una comparación instrumentada con igual campo, fase, resolución y maniobra. Las pestañas de comparación se dejaron a 0° con la ventana de cava. Sin cambios en los motores ni en la publicación.

### Aprendizaje · apoyo fijo y sector hepático · 19 de diciembre de 2026

**Cómo repetirlo.** Arrancar los laboratorios locales y abrir [la ventana sectorial VCI–AD](19-drenaje-hepatico/?vivo&cava&sector) en ese servidor. La entrada combina el recorrido Cava y corazón, el modo B, el plano 3D y el encuadre de la sonda. El selector «Sectorial 80° · apoyo fijo» está activo inicialmente en el laboratorio 19. Al desactivarlo se recupera el explorador lineal con pivote profundo y seguimiento de los reparos móviles. «Encuadrar» cambia la cámara. «Centrar» devuelve el desplazamiento y la inclinación a cero en la ventana elegida.

**Maniobra.** Arrastrar horizontalmente el mango del cabezal 3D o usar Inclinar. El anillo turquesa marca el centro de la cara acústica. En el mango cada 3 píxeles horizontales corresponden a 1° del control, limitado a ±55°. Desplazar plano mueve el apoyo perpendicularmente a la sección de referencia entre −5 y +5 cm en pasos de 0,05 cm. Arrastrar el fondo orbita la cámara. En la vista sectorial, cambiar de ventana o desplazar la sonda define otro apoyo. La inclinación y los ciclos conservan el actual.

**Lección geométrica.** En el longitudinal, girar sobre el centro del plano de 15 cm movía la cara 2,47571 cm a 19°. En `19-drenaje-hepatico/cortes.js` se resta media profundidad sobre la dirección inicial antes de girar. En reposo la cara queda en [−3,57, −3,65, 5,50] cm en el marco del modelo. Se gira la dirección profunda alrededor del eje lateral. El centro se reconstruye desde la cara y la dirección girada. La anatomía se deforma por separado. En todos los planos sectoriales se conserva el marco de referencia, incluidos los que antes seguían automáticamente una rama.

**Qué se comparte.** El modelo `sector-adult` de `plataforma/data/practica-transductor.json` aporta el cabezal y la apertura total de 80°. El motor 13 recibe 40° por lado. El radio longitudinal es 15 cm. La anchura física entre extremos del arco es 19,284 cm. Los 22 cm del lienzo corresponden a la escala de presentación con márgenes. En `cortes.js`, la selección, los contornos y las máscaras se limitan a los dos lados del sector y al disco de profundidad. Se conservan también los segmentos que cruzan el campo con ambos extremos fuera. Se usa una sola imagen para el monitor y para la textura transparente del sector 3D. Los rótulos y reglas quedan en el monitor. Un punto exterior devuelve «Fuera del haz».

El B-mode sintético se calcula por rayos divergentes a 3 MHz, foco 8 cm, ganancia relativa 2,1, rango 55 dB y TGC [1, 1, 1]. En movimiento usa 132 rayos de 180 muestras y 264 × 180 píxeles. En pausa usa 240 rayos de 340 muestras y 528 × 360 píxeles. Se mantiene la misma escala en los dos ejes. El pulso turquesa y el eco ámbar son guías ralentizadas. El regreso se ilustra en el eje a partir del primer borde de malla. Ocultar la guía conserva el cálculo de la imagen.

**Verificación reproducible.** `node plataforma/tools/verificar-laboratorios.cjs` compara nueve ventanas, seis inclinaciones y nueve combinaciones de fase cardíaca y respiratoria. Comprueba 486 poses centradas con tolerancia inferior a 10⁻⁹ cm, desplazamientos de ±1 cm, orientación del cabezal, escala y negro exterior en ambas resoluciones, recorte de segmentos y correspondencia entre los dos trazados y el corte. A 0° se obtuvieron los dos cruces en 9/9 fases. A +10° persistió el cruce de la aurícula derecha en 9/9 y se perdió el de la vena cava inferior en 9/9. Estos resultados describen las líneas de lectura del modelo.

**En la barra lateral.** En el navegador integrado, un arrastre de 30 píxeles del mango produjo +10° y «Sin cruce de VCI». Centrar recuperó la imagen a 0°. Se probaron la pausa, el mapa anatómico, el modo lineal, el toque exterior, el teclado con +0,05 cm y −1°, la reproducción y una recarga del acceso directo. El trazado se reinicia al cambiar de geometría. La columna auricular, centrada en −4,3125 cm en esta ventana, entra en el haz aproximadamente a 5,14 cm. Cuando el primer píxel de cavidad coincide con la apertura, «AD recortada por el haz» advierte que el borde de la franja puede deberse al campo. La ausencia de un cruce de VCI tampoco demuestra la ausencia de toda la cava.

**Procedencia y límites.** La comparación visual con [EcoCardio Studio](https://frverao-max.github.io/ecocardio-studio/) motivó la maniobra. Se usaron el cabezal, las mallas, los ciclos y el motor propios de EcoCorazón. El apoyo es una referencia virtual. Quedan pendientes el contacto con piel, la línea M orientable y la validación anatómica y acústica. El relleno auricular sigue siendo inferido. Solo se modificó el laboratorio local y su verificación y documentación. La aplicación integrada, la versión 08 y el sitio público conservan su estado anterior.

### Aprendizaje · contacto cutáneo del transductor hepático · 19 de diciembre de 2026

**Acceso.** [Sonda sectorial sobre la piel en VCI–AD](19-drenaje-hepatico/?vivo&cava&sector), desde el servidor local de laboratorios. El acceso de demostración abre a 0°, 60 % de carga y 3 mm de hundimiento. La entrada ordinaria empieza sin carga. Desactivar Piel recupera la vista de detalle. El modo lineal de pivote profundo conserva su comportamiento anterior.

**Separar los grados de libertad.** La primera dirección de arrastre del mango elige inclinación horizontal o carga vertical. Se requieren tres píxeles para fijar el gesto. El avance vertical equivale a un punto porcentual de carga por píxel. La carga varía entre 0 y 100 %. Desplazar plano traslada la referencia tangencialmente. Inclinar gira sobre el centro comprimido. Centrar restaura posición e inclinación y conserva la carga. Soltar quita la carga y mantiene el ángulo. La órbita de cámara no modifica la adquisición.

**Apoyo exterior.** Algunas vistas pequeñas arrancaban dentro de una malla. El módulo `19-drenaje-hepatico/contacto.js` proyecta los vértices de referencia de tórax, corazón y redes hepáticas sobre la dirección inicial de cada ventana. Para cubrir toda la zona de deslizamiento se evalúa una vecindad de ±4,8 por ±8,3 cm. El plano sin carga se coloca al menos 2 cm antes del vértice más cercano de esa vecindad. Se redondea la extensión hacia fuera en décimas de cm. Estos márgenes son decisiones de modelado. Se conserva esa referencia durante el movimiento cardiopulmonar, la inclinación y el desplazamiento lateral. Cambiar de ventana puede definir otra superficie.

La ventana VCI–AD pasa de 15 a 20,3 cm de alcance. El origen de reposo es [−3,57, −3,65, 10,80] cm. El ápice a 60 % está en [−3,57, −3,65, 10,50] cm. La profundidad añadida conserva el campo distal de referencia al descargar. La carga mueve la cara a lo largo de la normal inicial a la piel. Inclinar conserva ese punto y gira la dirección del haz. El mapa de referencia distingue el apoyo del anterior pivote en profundidad.

**Respuesta de la superficie.** Se reutilizan `practiceCompression.create` y los parámetros del fantoma de `plataforma/data/practica-transductor.json`. La depresión máxima nominal es 0,5 cm. El decaimiento lateral usa la escala de 2,7 cm desde la huella con una transición suave hasta el borde fijo. En la huella, la tangente coincide con la cara del cabezal. La malla local de 8 × 15 cm tiene 81 × 161 vértices, con una fila en el apoyo exacto a cualquier desplazamiento. El perfil inferior muestra el mismo campo perpendicular al corte. La línea discontinua representa el nivel sin carga. El color y el perfil son esquemáticos.

**Acoplamiento acústico.** La cara interna de la capa se resuelve por bisección sobre el plano inclinado. Su espesor programado parte de 0,22 cm y se reduce hasta un 22 % local con la carga. El corte, el localizador y el B-mode comparten el contorno, con el material sintético `fibrous` del motor 13. El pulso ámbar de orientación continúa marcando la primera interfaz profunda. El modo B incluye la capa superficial. La apertura sigue siendo 80°. `dinamica.js` desplaza las bandas de análisis por el trayecto exterior añadido y mantiene su referencia al variar la carga. Así se puede distinguir la profundidad aparente del diámetro de una luz.

**Pruebas.** En `plataforma/tools/verificar-laboratorios.cjs` se recorren nueve ventanas, tres desplazamientos (−5, 0 y +5 cm), cinco ángulos (−55°, −20°, 0°, +20° y +55°) y tres cargas (0, 60 y 100 %). Se contrastan 405 poses y nueve puntos de la huella por pose. En el longitudinal también se contrasta el vértice central de la malla 3D con la cara acústica. Se comprueban descarga, correspondencia del tejido superficial en ambas resoluciones y evolución de la línea VCI en nueve pares de fases. En el barrido independiente a 0° se observaron ambos cruces en las nueve fases para cada carga. En la fase inicial la primera intersección VCI se desplazó de 13,796 a 13,296 cm al pasar de 0 a 5 mm de carga geométrica.

**Observación directa.** En el navegador integrado, el arrastre vertical alcanzó 5 mm. El horizontal a +20° conservó los 5 mm y se perdieron ambos cruces de lectura. Soltar devolvió 0 mm conservando +20°. Centrar recuperó los dos cruces. En pausa se verificaron la carga máxima por teclado y el retorno a 15 cm al desactivar Piel. Una recarga del acceso de demostración recuperó 3 mm y los ciclos activos. La consola no registró errores de aplicación durante estas maniobras. No se caracterizaron las extensiones del navegador habitual.

**Alcance.** La piel es una superficie local inferida, con una restricción geométrica de contacto y respuesta cuasiestática reversible. No se dispone de segmentación cutánea individual, colisión volumétrica completa, calibración de fuerza o presión, ni transmisión de carga al hígado y a los vasos. El apoyo a 0 % ya supone contacto. Los datos de tórax ayudan a ubicar la superficie, sin añadir sombra costal a este laboratorio. Se conserva la independencia de la versión 08 y del sitio publicado.

**Trazabilidad Blender.** El cambio de las bandas de lectura afectó a la huella de `dinamica.js`. Se reabrió una copia temporal de la escena hepatocardíaca con Blender en modo de verificación. Se cotejaron 6 597 591 coordenadas con error máximo de 0,00000219 cm. La huella del archivo de Blender permaneció idéntica. En `Modelos de Blender/11 - Laboratorio hepatocardiaco/Verificacion.json` solo cambió la huella del código fuente citado. La escena anterior no contiene la piel interactiva.

### Auditoría de costuras de Couinaud · 19 de diciembre de 2026

**Reproducción.** Desde la raíz, ejecutar `node plataforma/tools/puente-hepatico.cjs --costuras --detalle` y leer el objeto `costuras` del JSON de salida. El ensayo opcional se ejecuta en `plataforma/tools/costuras-hepaticas.cjs` sobre copias de índices en memoria antes de cualquier exportación. Sin `--detalle` se omiten los identificadores individuales. Los índices de cara, de arista y de vértice usan base cero y se refieren a cada pieza del puente. Se incluye la cara de origen de las subdivisiones y la primera cara añadida. Cada arista se cuenta una vez por pieza.

**Diagnóstico.** Las 101 incidencias del hígado fuente corresponden a aristas con más de dos usos. Ninguna es una arista con un solo uso. En las nueve piezas, hay 1 174 bordes libres de tabiques internos, 8 bordes libres exteriores y 125 aristas con más de dos usos. Las 1 307 incidencias requieren estrategias distintas. De las diez caras cuya área queda por debajo de 5 × 10⁻⁹ cm², seis están en la superficie exterior y cuatro en tabiques.

| Pieza | Borde libre interno inicial | Después del ensayo | Caras originales divididas | Caras bajo umbral, exterior e interior |
|---|---:|---:|---:|---:|
| I | 237 | 188 | 10 | 4 y 0 |
| II | 206 | 185 | 4 | 0 y 0 |
| III | 54 | 47 | 2 | 0 y 2 |
| IVa | 252 | 224 | 7 | 0 y 1 |
| IVb | 93 | 81 | 4 | 2 y 1 |
| V | 74 | 60 | 3 | 0 y 0 |
| VI | 32 | 28 | 1 | 0 y 0 |
| VII | 58 | 54 | 1 | 0 y 0 |
| VIII | 168 | 146 | 5 | 0 y 0 |

**Hipótesis ensayada.** Una arista larga de tabique puede coincidir con una cadena de aristas cortas en sentido contrario. Se exige una cadena única, avance monótono entre los mismos índices extremos y distancia perpendicular máxima de 0,000002 cm. Se descartan cambios de orientación, diagonales ya usadas, caras nuevas bajo umbral, conflictos entre subdivisiones y diferencias relativas de área superiores a una millonésima. Se mantienen todos los vértices y las caras externas. Se evita soldar por cercanía. Los cuatro casos sintéticos prueban una subdivisión válida, una separación fuera de tolerancia, una cara exterior y una orientación incompatible.

**Resultado en memoria.** Se dividieron 37 caras, se añadieron 87 triángulos netos y se resolvieron 161 incidencias de borde. La desviación perpendicular máxima de los puntos reutilizados respecto de las aristas largas fue 0,0000006394 cm. Se conservaron las componentes por pieza, los índices de la superficie exterior y las diez caras pequeñas. El caudado aún tiene dos componentes. Permanecen 1 146 incidencias en la copia y 1 307 en los originales. La salida ordinaria del puente coincidió con la del ensayo al excluir el campo adicional de auditoría. Se verificaron la huella de la escena de Blender y sus fuentes.

**Pendiente.** Estudiar las cadenas enfrentadas en las que ambos lados están subdivididos y las incidencias múltiples del hígado fuente. Antes de trasladar cambios al modelo, verificar autointersecciones y cortes homólogos en distintas fases. El ensayo no modifica el visor, la escena .blend, los datos del atlas ni las redes vasculares.

### Publicación de Hígado y cava en PythonAnywhere · 19 de diciembre de 2026

[Abrir el corte entre la cava inferior y la aurícula derecha](https://ecocorazon.pythonanywhere.com/#higado) desde la web o con `ABRIR - Higado y cava.html` en la raíz de EcoCorazon. La entrada general sigue abriendo la versión 08 estática. «Hígado y cava» abre el laboratorio 19 con su propia interfaz y su propio ciclo de animación. «Volver a EcoCorazón» cierra esa vista. Si una pestaña anterior mantiene el menú antiguo, recargar la página completa para obtener el HTML publicado.

**Construcción.** `plataforma/src/higado.js` carga la vista bajo demanda desde el HTML único. `plataforma/tools/construir.cjs` empaqueta la interfaz y el código del laboratorio, comparte los motores y los datos anatómicos con la aplicación y conserva la recarga de desarrollo en el laboratorio local. El sitio recibe únicamente `plataforma/dist/Corazon interactivo.html`. La publicación no requiere el servidor local. Los scripts de trabajo, los archivos de Blender, las pruebas de reparación de malla y la biblioteca privada se mantienen fuera del sitio.

**Comprobación.** La descarga sin sesión respondió HTTP 200 con 12 277 924 bytes y SHA-256 `38a961e2c8cabf7cb06f3e73cfc4dead9cb2a9ef3c59568d9b39d4fc243fc8ab`, igual a la copia local. En el navegador integrado se observaron la escena 3D, el haz sectorial de 80°, el modo B sintético de 20,3 cm de radio, el trazado y los cambios de fase respiratoria. «Soltar» pasó de 3,0 a 0,0 mm de compresión simulada. Tras volver al simulador y seleccionar «Hígado y cava» reapareció el corte con 3,0 mm y los ciclos activos. El comprobador local cubrió 19 laboratorios, incluidas nueve ventanas de contacto y las pruebas de embalaje e integridad.

**Límites.** La consola del navegador integrado registró al abrir el HTML local y el público un error de `MutationObserver.observe` sin origen identificado. Los controles probados siguieron funcionando. El HTML distribuido no contiene la cadena `MutationObserver`. Queda pendiente la prueba en el perfil habitual de Chrome y la comprobación de sus extensiones. La compresión, la anatomía, las fases y el relleno de la aurícula son simulaciones docentes sin validación clínica.

### Aristas múltiples del hígado de referencia · 19 de diciembre de 2026

**Reproducción local.** Ejecutar `node plataforma/tools/puente-hepatico.cjs --costuras --detalle` y abrir `costuras.referenceTrial`. El diagnóstico de la referencia y el de las nueve piezas son experimentos independientes. Se conservan la fuente, los tabiques, las redes y la escena. Los números de cara y vértice corresponden al hígado de entrada antes de compactar y parten de cero.

| Hipótesis de la copia en memoria | Vértices usados | Triángulos | Aristas con incidencia incorrecta | Euler | Área retirada acumulada en cm² |
|---|---:|---:|---:|---:|---:|
| Referencia intacta | 5 879 | 11 846 | 101 | 57 | 0 |
| Omitir los 54 pares de caras opuestas | 5 870 | 11 738 | 2 | 3 | 1,987790 |
| Omitir además el tetraedro identificado | 5 869 | 11 734 | 0 | 2 | 2,171080 |

**Procedencia.** Cada par comparte exactamente tres índices con orden inverso. La prueba exige dos caras por conjunto de índices, descarta las repeticiones del mismo sentido y excluye los grupos de tres o más. Al retirar los 54 pares, 97 aristas recuperan dos usos opuestos y dos pierden todos sus usos. La copia omite nueve puntos sin uso. Quedan cuatro caras incidentes en cada una de las aristas 848–849 y 849–851. Las caras originales 1061 a 1064 forman una envoltura tetraédrica cerrada en los vértices 848, 849, 850 y 851. Este segundo ensayo altera la suma algebraica de volumen en aproximadamente 0,00116 cm³. El valor solo describe la diferencia geométrica.

**Verificación.** La segunda copia conserva una componente y no tiene caras bajo umbral. En cada vértice se comprueba que los vecinos forman un solo ciclo orientado. Dos tetraedros que se tocan en un vértice detectan el fallo que puede ocultar el recuento por aristas. Se verificaron ambos formatos del diagnóstico y la identidad de la salida del puente ordinario al excluir el campo de auditoría. El cotejo de la escena guardada con su informe y sus fuentes fue satisfactorio. Esta inspección de índices por sí sola no determina qué geometría se debe conservar.

**Pendiente.** Antes de cualquier promoción hay que descartar autointersecciones, analizar la geometría local en el atlas de procedencia y comparar los cortes que atraviesan las caras omitidas durante el movimiento. Los 1 307 problemas de las piezas segmentarias originales y los 1 146 del ensayo de tabiques se contabilizan aparte. El simulador y su publicación siguen sin cambios en este ensayo.

### Cortes dinámicos del hígado fuente y reapertura en Blender · 19 de diciembre de 2026

**Decisión de conservación.** Se mantiene el tetraedro en la fuente y en las entregas. Omitirlo mejora los recuentos topológicos y cambia el corte local. La geometría necesita una revisión en la referencia anatómica antes de considerar siquiera una edición.

**Reproducir.** Ejecutar `node plataforma/tools/puente-hepatico.cjs --cortes-fuente --detalle` y consultar `costuras.cuts.runs`. El campo `sources` de `cuts` añade las huellas de los módulos de corte y acústica a las del puente. La secuencia de cada fila es referencia original, copia sin pares y copia sin pares ni tetraedro. Las diferencias se calculan para las comparaciones 0–1, 1–2 y 0–2 en ese orden. La simulación usa el sector de 80°, 60 % de compresión y 0° de inclinación. Los fotogramas 1, 6, 11, 24, 52, 103, 204, 433, 699, 900 y 901 corresponden al mismo reloj que la escena a 30 fps. El último repite la fase inicial para verificar el cierre.

**Planos fijos.** El apoyo se mantiene en cero para la confluencia, el longitudinal VCI–AD, el transversal y la porta. En las 44 comparaciones de referencia frente a copia final, a 264 × 180, se conservan la máscara hepática sectorial, los materiales, las interfaces y todos los píxeles del modo B. En los tres primeros planos varía el número de intersecciones triangulares y en una muestra transversal cambia el número de contornos cerrados. Una imagen coincidente en esa cuadrícula no demuestra identidad de superficies.

**Control que atraviesa la zona de interés.** En la orientación de porta, el control desplaza el apoyo siguiendo la proyección del centro de los cuatro vértices, redondeada al paso de 0,05 cm del mando. Se usan posiciones entre −4,80 y −3,95 cm. Se compara la misma postura en las tres variantes. En cada fase se comprueba que el tetraedro sí intersectó el plano.

| Resolución | Cambios atribuibles a omitir el tetraedro | Píxeles distintos en modo B |
|---|---|---|
| 264 × 180 | La máscara hepática coincide. Una celda material cambia en los fotogramas 204 y 433. | 152 y 151, respectivamente. En los otros nueve fotogramas no varía la imagen. |
| 528 × 360 | En las once muestras cambian de dos a cuatro celdas de la máscara y de los materiales. El mapa de interfaces se conserva. | Entre 264 y 494 por imagen. El máximo aparece en el fotograma 11. |

Las rejillas tienen distinta extensión lateral. La máscara anatómica usa la mitad del ancho del plano y la matriz acústica usa profundidad por seno del semiángulo. Los recuentos de una rejilla no son directamente transferibles a la otra. Esta prueba compara cada una con su homóloga y el brillo final por píxel. La variación del brillo es el resultado del simulador sintético. No establece exactitud clínica. Quedan pendientes los cortes oblicuos y las autointersecciones.

**Blender.** Se reabrió una copia temporal de la escena original en Blender 4.5.18 LTS, con `--disable-autoexec` y `--verificar`. Se cotejaron 6 597 591 coordenadas en las once muestras. El error posicional máximo fue 0,00000218515 cm en el conjunto, 0,00000213249 cm en el hígado y en la red de cava y suprahepáticas, y 0,00000106666 cm en la aurícula derecha, redondeados hacia arriba. La huella de la escena original y de la copia fue idéntica al finalizar. Se comprobó que la salida convencional del puente permanece idéntica al retirar los datos extra del ensayo. La animación contrastada corresponde a la escena conservada.

### Barrido oblicuo con apoyo fijo en confluencia y VCI–AD · 19 de diciembre de 2026

**Reproducción.** Ejecutar `node plataforma/tools/puente-hepatico.cjs --cortes-oblicuos --detalle` y abrir `costuras.cuts.runs`. El selector de ensayo usa −5°, 0° y +5° sobre la misma cara acústica de cada ventana con sector de 80°, compresión del 60 % y desplazamiento de 0 cm. Se mide el ángulo con signo y se compara el punto de apoyo de cada muestra con el inicial en coordenadas de mundo. Se aplican los mismos once tiempos de Blender, incluido el cierre del ciclo. Se usa la cuadrícula del trazado de 528 × 360 y la previsualización B de 264 × 180. El ensayo emplea las funciones del visor sin abrir la interfaz.

| Inclinación | Confluencia, muestras con cruce de luz venosa | Longitudinal, muestras con AD estimada y VCI simultáneas | Longitudinal, solo AD estimada |
|---|---:|---:|---:|
| −5° | 7 de 11 | 0 de 11 | 11 de 11 |
| 0° | 11 de 11 | 11 de 11 | 0 de 11 |
| +5° | 11 de 11 | 0 de 11 | 11 de 11 |

**Resultados.** El desplazamiento máximo del apoyo medido fue 0 cm. En confluencia a −5° la columna central perdió el cruce en los fotogramas 1, 6, 900 y 901. El trazado longitudinal dejó de detectar la VCI en su columna a 2,1 cm del eje en ambas inclinaciones. Conservar el estado «Sin cruce» evita atribuir un diámetro nulo a una medición ausente. Un cruce en la columna central de confluencia tampoco demuestra que se vean simultáneamente los tres ostios.

Las tres variantes geométricas de la prueba anterior dieron los mismos intervalos de trazado, máscaras hepáticas, materiales, interfaces y píxeles de previsualización en las 66 posturas y tiempos comparados. Se comprobó el retorno al estado inicial y la igualdad de la salida normal del puente al excluir la auditoría. El ensayo conserva los originales, la interfaz y la publicación.

**Pendiente.** Para distinguir un desplazamiento lateral de la luz de una salida completa del sector hay que comparar la columna de lectura con el resto del plano e identificar la rama. La observación actual describe el captador sintético y carece de valor clínico.
