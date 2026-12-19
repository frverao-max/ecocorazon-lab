// Independent hand-practice scene. ASE terminology; illustrative kinematics,
// with a separate synthetic-object cross-section, not clinical acoustics.
const transducerPractice=(()=>{
  const config=readData('practice-data'),stage=el('practice-stage'),image=el('practice-phantom');
  const state={active:false,context:config.default_context,view:config.default_context==='surface'?'oblique':'front',viewLocked:config.default_context==='surface'?false:config.marker_training.view_locked,surfaceFocus:[0,0,0],preparedBase:null,workshopCamera:null,realism:false,mode:'slide',point:[...config.windows[0].point],zoom:1,pan:[0,0],size:1.6,roll:0,tilt:0,rock:0,pressure:0,rotation:[0,0,0,1],sensitivity:1,locked:false,beam:true,guides:true,inspect:false,grid:true,probeType:config.probes[0].id};
  const modes=config.movements;
  const workspace=el('workspace');
  let visibleLayer='all',controlsOpen=false,lastAcquisition=null;
  function setControls(open){
    controlsOpen=open;workspace.dataset.controlsOpen=String(open);
    el('practice-controls-toggle').setAttribute('aria-expanded',String(open));
  }
  el('practice-controls-toggle').onclick=()=>setControls(!controlsOpen);
  el('practice-controls-close').onclick=()=>setControls(false);
  el('practice-layer-view').onchange=()=>{visibleLayer=el('practice-layer-view').value;schedulePractice();};
  function layers(){return {surface:visibleLayer==='all'||visibleLayer==='surface',structures:visibleLayer==='all'||visibleLayer==='structures',probe:visibleLayer==='all'||visibleLayer==='probe'};}
  function acquisition(frame,contactLoad){
    const value={origin:rig.position.clone(),rotation:rig.quaternion.clone(),spec:config.probes.find(p=>p.id===state.probeType),contact:state.pressure>=0,marker:{...orientationLab.settings()},imaging:{...imaging()},frame,contactLoad};
    Object.assign(value,probeKinematics.basis(value.rotation));
    lastAcquisition=value;return value;
  }
  el('practice-annotations').oninput=()=>schedulePractice();
  const imagingByContext={},markerByContext={...config.context_marker_side};
  function imaging(){return imagingByContext[state.context]||(imagingByContext[state.context]={gain:50,depthCm:state.context==='thorax'?22:config.targets.depth_cm});}
  function updateImaging(){
    const settings=imaging();el('practice-gain').value=settings.gain;el('practice-gain-value').textContent=settings.gain+'%';
    el('practice-depth').value=settings.depthCm;el('practice-depth-value').textContent=settings.depthCm.toFixed(1)+' cm';
    probeModel?.setDepth(settings.depthCm/4.8);
  }
  for(const id of ['gain','depth'])el('practice-'+id).oninput=()=>{const n=Number(el('practice-'+id).value);imaging()[id==='gain'?'gain':'depthCm']=clamp(n,id==='gain'?0:4,id==='gain'?100:30);updateImaging();schedulePractice();};
  const inspection=surfaceNavigation.createInspection(schedulePractice),inspectionDisabled=new Map();let markListKey=null;
  const shortcuts={q:'slide',w:'rotate',e:'tilt',r:'rock',t:'angle',y:'press'};
  const markers=new Map(),pointers=new Map(),oldHidden=new Map();
  let gl,scene3,camera3,rig,beam,motionHandles,surfaceLab,surfaceNav,pending=false,layout,drag,pinch,heldKey=null,hover=null,demo=null,renderWidth=0,renderHeight=0,probeModel=null,probeHover=null,objectLab=null,orientationLab=null,screenWindow=null,thoraxLab=null;
  const vector=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(x,min,max)=>Math.max(min,Math.min(max,x)),rad=x=>x*Math.PI/180;
  const wrap=x=>((x+180)%360+360)%360-180;
  const mount=new THREE.Quaternion().setFromUnitVectors(vector(0,0,1),vector(.86,.19,.47).normalize());
  const anchor=config.windows[0].point,labWidth=16,labHeight=14,compressionModel=practiceCompression.create(config.targets.compression);

  function init(){
    if(gl)return;scene3=new THREE.Scene();camera3=new THREE.OrthographicCamera(-1,1,1,-1,.1,2500);
    gl=new THREE.WebGLRenderer({alpha:true,antialias:true});gl.setPixelRatio(Math.min(devicePixelRatio,2));gl.setClearColor?.(0x000000,0);gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.0;gl.localClippingEnabled=true;
    gl.domElement.id='practice-probe-canvas';gl.domElement.tabIndex=0;gl.domElement.dataset.helpCanvas='external';gl.domElement.setAttribute('aria-label','Transductor 3D: arrastra para mover; Q W E R T Y eligen la maniobra');stage.append(gl.domElement);
    scene3.add(new THREE.HemisphereLight(0xf5f8ff,0x3d5268,1.1));
    const light=new THREE.DirectionalLight(0xffffff,2.1);light.position.set(-10,-15,25);scene3.add(light);
    rig=new THREE.Group();scene3.add(rig);
    setProbe(state.probeType);
    objectLab=practiceObjects.create(scene3,config.targets,schedulePractice,stage);screenWindow=practiceScreenWindow.create(schedulePractice);
    orientationLab=probeOrientation.create(stage,config.marker_training,schedulePractice,setOrientationExample);
    motionHandles=probeMotionHandles.create(scene3,schedulePractice);
    surfaceLab=practiceSurface.create(scene3,()=>{stopDemo();schedulePractice();},compressionModel);surfaceLab.useWorkspace(state.context==='surface'?'surface':'practice');
    surfaceNav=surfaceNavigation.create(scene3,schedulePractice);
    for(const mode of ['move','rotate','scale']){const b=el('practice-surface-action-'+mode),action=b.onclick;b.onclick=()=>{surfaceNav.setTool('object');action();};}
    const c=gl.domElement;c.addEventListener('pointerdown',pointerDown);c.addEventListener('pointermove',pointerMove);c.addEventListener('pointerleave',()=>{hover=null;motionHandles?.hover(-1e6,-1e6);clearProbeHover();});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(event,pointerUp);
    c.addEventListener('wheel',e=>{e.preventDefault();stopDemo();zoomAt((inspection.active()?inspection.snapshot().zoom:state.context==='surface'?surfaceNav.snapshot().zoom:state.zoom)*Math.exp(-e.deltaY*.0012),e.clientX,e.clientY);},{passive:false});
    c.addEventListener('contextmenu',e=>e.preventDefault());c.addEventListener('keydown',e=>{
      const dx={ArrowLeft:-1,ArrowRight:1}[e.key]||0,dy={ArrowUp:-1,ArrowDown:1}[e.key]||0;
      if(dx||dy){e.preventDefault();applyMotion(dx*4,dy*4);}else if(e.key===' '){e.preventDefault();demo?stopDemo():startDemo();}
    });
  }
  function viewport(){
    const rect=stage.getBoundingClientRect(),fit=Math.min(rect.width/config.image.width,rect.height/config.image.height),scale=fit*state.zoom,w=config.image.width*scale,h=config.image.height*scale;
    return{width:rect.width,height:rect.height,scale,w,h,left:(rect.width-w)/2+state.pan[0],top:(rect.height-h)/2+state.pan[1],rect};
  }
  function schedulePractice(){
    if(!state.active||pending)return;pending=true;
    requestAnimationFrame(time=>{pending=false;if(!state.active)return;if(demo)stepDemo(time);render();if(demo)schedulePractice();});
  }
  function orientation(){
    return(state.context==='thorax'?thoraxLab.orientation():state.context==='phantom'?mount.clone():surfaceLab.orientation()).multiply(new THREE.Quaternion().fromArray(state.rotation));
  }
  function turn(axis,amount){
    const q=new THREE.Quaternion().fromArray(state.rotation);
    state.rotation=probeKinematics.rotate(q,axis,amount).toArray();
  }
  function baseFixed(){return state.context==='isolated'&&!!state.preparedBase;}
  function render(){
    if(!gl)return;layout=viewport();const{width:w,height:h,left,top}=layout;if(!w||!h)return;if(state.context==='thorax'){renderThorax(w,h);return;}if(thoraxLab?.isVisible()){thoraxLab.setVisible(false);objectLab.invalidate();}el('practice-guide').dataset.context=state.context;
    const surfaceOnly=state.context==='surface',isolated=state.context==='isolated',prepared=baseFixed(),lab=isolated||surfaceOnly;
    if(!isolated)lastAcquisition=null;stage.dataset.context=state.context;
    rig.visible=!surfaceOnly;el('practice-guide').dataset.workspace=surfaceOnly?'surface':'practice';
    image.hidden=lab;Object.assign(image.style,{left:left+'px',top:top+'px',width:layout.w+'px',height:layout.h+'px'});
    for(const window of config.windows){const b=markers.get(window.id);b.hidden=lab;b.style.left=(left+window.point[0]*layout.w)+'px';b.style.top=(top+window.point[1]*layout.h)+'px';}
    if(w!==renderWidth||h!==renderHeight){gl.setSize(w,h,false);renderWidth=w;renderHeight=h;}
    const handX=(state.point[0]-anchor[0])*labWidth,handY=(anchor[1]-state.point[1])*labHeight,contactLoad={enabled:state.realism&&isolated,load:Math.max(0,state.pressure),x:handX,y:handY};
    if(lab){
      if(surfaceOnly||prepared)surfaceNav.apply(camera3,w,h);else{
        const span=20/state.zoom;camera3.left=-span*w/h/2;camera3.right=span*w/h/2;camera3.top=span/2;camera3.bottom=-span/2;
        const eye={oblique:[14,-19,16],front:[0,-24,19],side:[24,0,13],top:[0,0,26]}[state.view];camera3.up.copy(state.view==='top'?vector(0,1,0):vector(0,0,1));camera3.position.set(...eye);camera3.lookAt(0,0,3);
      }
      const x=(state.point[0]-anchor[0])*labWidth,y=(anchor[1]-state.point[1])*labHeight,z=state.pressure<0?-state.pressure*2:-state.pressure*.5;
      surfaceLab.render(surfaceOnly||prepared&&!contactLoad.enabled?0:state.pressure,surfaceOnly?0:x,surfaceOnly?0:y,true,state.grid,prepared,contactLoad);if(!surfaceOnly){rig.position.copy(surfaceLab.toWorld(vector(x,y,z)));rig.scale.setScalar(4.8*state.size/1.35);}
    }else{
      surfaceLab.group.visible=false;
      camera3.left=-w/2;camera3.right=w/2;camera3.top=h/2;camera3.bottom=-h/2;camera3.up.set(0,1,0);camera3.position.set(0,0,1000);camera3.lookAt(0,0,0);
      rig.position.set(left+state.point[0]*layout.w-w/2,h/2-(top+state.point[1]*layout.h),Math.max(0,-state.pressure)*layout.h*.04);rig.scale.setScalar(layout.h*.075*state.size);
    }
    inspection.apply(camera3,w,h);camera3.updateProjectionMatrix();camera3.updateMatrixWorld(true);if(!surfaceOnly)rig.quaternion.copy(orientation());beam.visible=!surfaceOnly&&state.beam&&state.pressure>=0;
    motionHandles.render(rig,state.context==='phantom'?mount:surfaceLab.orientation(),state.context==='phantom'?1:surfaceLab.snapshot().scale,state.mode,!surfaceOnly&&layers().probe&&state.guides&&!state.inspect,camera3,w,h);
    const p=rig.position.clone().project(camera3),contact=el('practice-contact'),cx=(p.x+1)*w/2,cy=(1-p.y)*h/2;contact.style.left=cx+'px';contact.style.top=cy+'px';contact.classList.toggle('fixed',state.locked);contact.hidden=surfaceOnly||!layers().probe||state.pressure<0;
    const caption=el('practice-contact-label');caption.style.left=(cx+13)+'px';caption.style.top=(cy+9)+'px';caption.hidden=surfaceOnly||!layers().probe||state.pressure<0||!el('practice-annotations').checked;
    objectLab.group.visible=isolated&&el('practice-target-visible').checked;el('practice-echo-tools').hidden=!lab;el('practice-live-screen').hidden=!isolated;
    beam.scale.setScalar(isolated?4.8/rig.scale.x:1);
    if(isolated){
      objectLab.draw(acquisition(surfaceLab.matrix(),contactLoad));
      const visibility=layers();surfaceLab.group.visible=visibility.surface;objectLab.group.visible=visibility.structures&&el('practice-target-visible').checked;rig.visible=visibility.probe;
    }
    objectLab.renderLabels(camera3,w,h,isolated&&objectLab.group.visible&&el('practice-annotations').checked);if(isolated){el("practice-echo").dataset.sectionHash=String(objectLab.metrics().hash);el("practice-echo").dataset.acquisitionPose=JSON.stringify([rig.position.toArray(),rig.quaternion.toArray()]);}screenWindow.sync(isolated&&state.active);
    orientationLab.render(probeModel,rig,camera3,w,h,isolated,beam.visible,surfaceLab.matrix(),surfaceLab.orientation());
    el('practice-surface-note').hidden=!surfaceOnly&&!el('practice-annotations').checked;
    el('practice-space-controls').hidden=!lab||prepared;el('practice-edit-target').hidden=!isolated||prepared;
    el('practice-surface-actions').hidden=!surfaceOnly;el('practice-panel').dataset.workspace=surfaceOnly?'surface':'practice';
    el('practice-guide-title').textContent=surfaceOnly?'Capa de superficie':'Ajustes del laboratorio';
    el('practice-hint').textContent=surfaceOnly?'Plano: Mover / Girar / Tamaño. Cámara: botón central para orbitar; Mayús + botón central para desplazar. Rueda: zoom. Pulsa ±X / ±Y / ±Z para orientar solo la vista.':'Pulsa una tecla y arrastra, o mantén la tecla y mueve el ratón. En pantalla táctil: toca una maniobra y arrastra con un dedo. Dos dedos o rueda para acercar.';
    surfaceNav.render(camera3,surfaceLab.matrix(),surfaceOnly||prepared,surfaceOnly);if(prepared&&!el('practice-annotations').checked){el('practice-world-gizmo').hidden=true;el('practice-view-status').hidden=true;}gl.render(scene3,camera3);updateUI();
  }

  function ensureThorax(){
    if(thoraxLab)return;thoraxLab=thoraxPractice.create(scene3,schedulePractice,stage,selectThoraxWindow);
    el('practice-thorax-window').onchange=()=>selectThoraxWindow(el('practice-thorax-window').value);
  }
  function selectThoraxWindow(id){
    if(state.inspect)return;stopDemo();ensureThorax();thoraxLab.chooseWindow(id);resetHand();updateUI();schedulePractice();
  }
  function prepareThorax(){setActive(true);setContext('thorax');selectThoraxWindow('plax');}
  function updateThoraxUI(){
    const active=state.context==='thorax';
    el('practice-thorax').setAttribute('aria-pressed',String(active));el('practice-thorax-tools').hidden=!active;el('practice-window-quick').hidden=!active;
    el('practice-camera-back').disabled=!active;el('practice-camera-right').disabled=!active;el('practice-camera-free').disabled=true;
    el('practice-grid').disabled=active;
    if(!active)return;
    el('practice-location').textContent='Tórax · paciente acostado';el('practice-grid').checked=false;el('practice-camera-control').hidden=false;
    el('practice-pan').hidden=false;el('practice-base-flow').hidden=true;el('practice-panel').dataset.base='thorax';
    el('practice-stage-status').textContent='Tórax fijo · sin latidos';el('practice-surface-note').textContent='Paciente en decúbito supino · +X izquierda · +Y cabeza · +Z anterior';
    if(state.mode==='press'){el('practice-help').textContent='Arrastra hacia arriba para separar la sonda y hacia abajo para apoyarla. La compresión de tejidos se practica con vena y arteria en Solo sonda.';el('practice-stage-direction').textContent='Arriba: separar · abajo: apoyar';}
    el('practice-hint').textContent='Q desliza sobre el tórax; W/E/R/T giran alrededor del apoyo. Desmarca Fijar vista para cambiar cámara: botón central orbita, Mayús + central desplaza. La cámara conserva el corte.';
    el('practice-reset-label').textContent='Restablecer sonda';
  }
  function renderThorax(w,h){
    ensureThorax();stage.dataset.context='thorax';el('practice-guide').dataset.context='thorax';el('practice-guide').dataset.workspace='practice';el('practice-panel').dataset.workspace='practice';
    image.hidden=true;for(const b of markers.values())b.hidden=true;surfaceLab.group.visible=false;
    objectLab.group.visible=false;objectLab.renderLabels(camera3,w,h,false);
    if(w!==renderWidth||h!==renderHeight){gl.setSize(w,h,false);renderWidth=w;renderHeight=h;}
    thoraxLab.setVisible(true);thoraxLab.camera(camera3,w,h,state.view,state.zoom,state.pan);inspection.apply(camera3,w,h);
    rig.visible=true;rig.position.copy(thoraxLab.lift(state.pressure));rig.scale.setScalar(4.8*state.size/1.35);rig.quaternion.copy(orientation());
    beam.visible=state.beam&&state.pressure>=0;beam.scale.setScalar(4.8/rig.scale.x);
    motionHandles.render(rig,new THREE.Quaternion(),1,state.mode,layers().probe&&state.guides&&!state.inspect,camera3,w,h);
    const p=rig.position.clone().project(camera3),cx=(p.x+1)*w/2,cy=(1-p.y)*h/2;
    for(const id of ['practice-contact','practice-contact-label']){const n=el(id);n.hidden=!layers().probe||state.pressure<0||id==='practice-contact-label'&&!el('practice-annotations').checked;n.style.left=(cx+(id==='practice-contact'?0:13))+'px';n.style.top=(cy+(id==='practice-contact'?0:9))+'px';}
    el('practice-contact').classList.toggle('fixed',state.locked);
    el('practice-echo-tools').hidden=false;el('practice-live-screen').hidden=false;
    thoraxLab.draw(acquisition());
    const visibility=layers();thoraxLab.setLayerVisibility(visibility);rig.visible=visibility.probe;
    thoraxLab.renderGuides(camera3,w,h,!!drag||!!heldKey);
    el("practice-echo").dataset.sectionHash=String(thoraxLab.metrics().hash);el("practice-echo").dataset.acquisitionPose=JSON.stringify([rig.position.toArray(),rig.quaternion.toArray()]);screenWindow.sync(state.active);orientationLab.render(probeModel,rig,camera3,w,h,true,beam.visible,new THREE.Matrix4().makeScale(2.5,2.5,2.5),new THREE.Quaternion());
    el('practice-surface-note').hidden=!el('practice-annotations').checked;
    el('practice-space-controls').hidden=true;el('practice-edit-target').hidden=true;el('practice-surface-actions').hidden=true;
    el('practice-guide-title').textContent='Tórax · ventanas y capas';
    surfaceNav.render(camera3,new THREE.Matrix4(),false,false);
    gl.render(scene3,camera3);updateUI();
  }

  function clearProbeHover(){clearTimeout(probeHover);probeHover=null;contextHelp.hide();}
  const monitor=el('practice-echo');let monitorHover=null,monitorDown=null;
  function monitorCoordinates(event){const r=monitor.getBoundingClientRect(),fit=Math.min(r.width/monitor.width,r.height/monitor.height);return[(event.clientX-r.left-(r.width-monitor.width*fit)/2)/fit,(event.clientY-r.top-(r.height-monitor.height*fit)/2)/fit];}
  function screenLab(){return state.context==='thorax'?thoraxLab:objectLab;}
  monitor.addEventListener('pointerup',event=>{if(!monitorDown||event.pointerId!==monitorDown.id)return;const moved=Math.hypot(event.clientX-monitorDown.x,event.clientY-monitorDown.y);monitorDown=null;if(moved>7)return;const p=monitorCoordinates(event),selected=screenLab()?.pick(...p);if(!selected)el('practice-mark-status').textContent='Toca una estructura visible o su rótulo. No se añaden marcas al fondo.';});
  monitor.addEventListener('pointercancel',()=>{monitorDown=null;});
  el('practice-clear-marks').onclick=()=>screenLab()?.clearMarks();el('practice-only-marks').oninput=()=>{objectLab?.invalidate();schedulePractice();};
  function updateMarkUI(){const list=screenLab()?.marks()||[],objects=state.context==='isolated'?objectLab?.snapshot()||[]:[],key=state.context+JSON.stringify([list,objects.map(p=>[p.id,p.name]),state.context==='isolated'?objectLab?.metrics().hits:null]);if(key===markListKey)return;markListKey=key;const row=el('practice-picked-structures');row.replaceChildren();for(const item of list){const button=document.createElement('button');button.type='button';button.textContent=item.name+(item.present?'':' · fuera del corte')+' ×';button.dataset.helpTitle=item.name;button.dataset.help='Estructura marcada por ti. Clic o Intro quita la marca sin cambiar la sonda ni el plano.';button.onclick=()=>screenLab()?.selectStructure(item.key);row.append(button);}const choices=el('practice-object-marks');choices.hidden=state.context!=='isolated';choices.replaceChildren();for(const item of objects){const button=document.createElement('button');button.type='button';button.className='thorax-structure';button.textContent=item.name;button.setAttribute('aria-pressed',String(list.some(p=>p.key===item.id)));button.dataset.helpTitle=item.name;button.dataset.help='Marca esta estructura en la imagen. Si está fuera del plano no se inventa su imagen: mueve después la sonda hasta encontrarla. Clic o Intro alterna la marca.';button.onclick=()=>objectLab.selectStructure(item.id);choices.append(button);}el('practice-mark-status').textContent=list.length?list.length+' marcada(s). Clic de nuevo para desmarcar.':'Sin marcas. Clic en la imagen o en la lista de estructuras.';el('practice-clear-marks').disabled=!list.length;}

  monitor.addEventListener('pointermove',event=>{clearTimeout(monitorHover);if(!contextHelp.enabled||event.buttons||pointers.size||demo)return;const px=event.clientX,py=event.clientY;monitorHover=setTimeout(()=>{const r=monitor.getBoundingClientRect(),fit=Math.min(r.width/monitor.width,r.height/monitor.height),x=(px-r.left-(r.width-monitor.width*fit)/2)/fit,y=(py-r.top-(r.height-monitor.height*fit)/2)/fit;const info=state.context==='thorax'?thoraxLab?.screenHelp(x,y):objectLab?.screenHelp(x,y);if(info)contextHelp.show(info,px,py,monitor);},420);});
  monitor.addEventListener('pointerleave',()=>{clearTimeout(monitorHover);contextHelp.dismiss();});monitor.addEventListener('pointerdown',event=>{clearTimeout(monitorHover);contextHelp.hide();monitorDown={id:event.pointerId,x:event.clientX,y:event.clientY};});
  function setProbe(id){
    const spec=config.probes.find(p=>p.id===id);if(!spec||state.inspect)return;stopDemo();clearProbeHover();state.probeType=id;
    if(rig){if(probeModel){rig.remove(probeModel.group);probeModel.dispose();}probeModel=probeModels.build({...spec,scanDepth:imaging().depthCm/4.8});rig.add(probeModel.group);beam=probeModel.beam;}
    updateUI();schedulePractice();
  }
  function queueProbeHover(event){
    clearTimeout(probeHover);if(!contextHelp.enabled||heldKey||pointers.size||demo||event.buttons)return;
    const x=event.clientX,y=event.clientY;
    probeHover=setTimeout(()=>{
      if(!state.active||heldKey||pointers.size||demo)return;const rect=gl.domElement.getBoundingClientRect();
      const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(2*(x-rect.left)/rect.width-1,1-2*(y-rect.top)/rect.height),camera3);
      const handle=motionHandles?.info();if(handle){contextHelp.show({title:handle.name,text:state.mode==='angle'?'Selecciona y arrastra esta guía. Se destaca este movimiento y se atenúan los demás; la cámara y la base no cambian. Esc libera la selección.':'Esta guía muestra la dirección de la maniobra elegida. Arrastra en el visor para practicarla. Pulsa T si quieres seleccionar una flecha o arco concreto.'},x,y,gl.domElement);return;}
      const hit=state.context==='surface'?null:ray.intersectObjects(probeModel.parts,false)[0];
      const info=hit?.object.userData.help||(state.context==='thorax'?thoraxLab?.helpAt(ray):objectLab?.helpAt(ray))||(state.context!=='phantom'?{title:'1 · Capa de superficie',text:'El rectángulo cuadriculado representa la piel. Debajo están las estructuras; la lámina celeste muestra el plano de imagen y el contorno amarillo señala su corte. Editar superficie permite moverla o girarla; Fijar superficie conserva esa referencia mientras usas la sonda.'}:{title:'Fantoma',text:'Apoya y desliza la sonda sobre la imagen. Las etiquetas señalan ventanas orientativas.'});
      if(hit&&info.title==='Mango del transductor'){const spec=config.probes.find(p=>p.id===state.probeType),profile=contextHelp.probeDescription(spec,config.frequency_help,config.pocus_help);contextHelp.show(profile,x,y,gl.domElement);}else contextHelp.show(info,x,y,gl.domElement);
    },500);
  }
  function updateUI(){
    updateImaging();
    const surfaceOnly=state.context==='surface',isolated=state.context==='isolated',prepared=baseFixed(),m=demo?.mode==='sweep'?config.sequences.sweep:modes[state.mode],spec=config.probes.find(p=>p.id===state.probeType);stage.dataset.motion=state.mode;workspace.dataset.practiceContext=state.context;el('practice-layer-control').hidden=!isolated&&state.context!=='thorax';
    el('practice-probe-type').value=state.probeType;el('practice-probe-name').textContent=spec.name;el('practice-frequency').textContent=spec.frequency.join('–')+' MHz';el('practice-probe-use').textContent=spec.use;el('practice-probe-reference').textContent=spec.reference+' · ficha';el('practice-probe-reference').href=spec.source;
    const profileHelp=contextHelp.probeDescription(spec,config.frequency_help,config.pocus_help);
    for(const id of ['practice-probe-type','practice-probe-name','practice-probe-use'])contextHelp.annotate(el(id),profileHelp);
    contextHelp.annotate(el('practice-frequency'),contextHelp.probeDescription(spec,config.frequency_help,config.pocus_help,true));
    contextHelp.annotate(el('practice-probe-reference'),{title:spec.reference+' · fuente',text:'Abre la ficha que respalda la banda '+spec.frequency.join('–')+' MHz. Las aplicaciones se explican en la ayuda de '+spec.name+'.'});
    el('practice-realism-card').hidden=!isolated;el('practice-realism').checked=state.realism;el('practice-contact-load').value=state.pressure;el('practice-contact-load').disabled=!state.realism;el('practice-load-value').textContent=state.pressure<0?'Sin apoyo':state.pressure<.05?'En apoyo':state.pressure<.35?'Leve':state.pressure<.7?'Media':'Alta';
    const handle=motionHandles?.info(),handleStatus=el('practice-handle-status');handleStatus.hidden=surfaceOnly||!state.guides||!handle?.selected&&!el('practice-annotations').checked;handleStatus.textContent=handle?handle.name+' · '+(handle.dragging?'moviendo':handle.selected?'seleccionado':'clic para seleccionar'):state.mode==='angle'?'T · Libre: elige una flecha o arco':'Arrastra para esta maniobra · T: seleccionar guías';handleStatus.style.color=handle?.color||'#b8d0db';
    el('practice-guides').checked=state.guides;el('practice-grid').checked=state.grid;el('practice-contact-label').textContent=state.locked?'Apoyo fijo':'Apoyo';
    el('practice-sweep').setAttribute('aria-pressed',String(demo?.mode==='sweep'));
    el('practice-mode').value=state.mode;for(const key of Object.keys(modes))el('practice-'+key).setAttribute('aria-pressed',String(state.mode===key));
    el('practice-surface-only').setAttribute('aria-pressed',String(surfaceOnly));el('practice-isolated').setAttribute('aria-pressed',String(isolated));el('practice-phantom-view').setAttribute('aria-pressed',String(state.context==='phantom'));el('practice-camera').value=state.view;el('practice-camera').disabled=state.viewLocked;el('practice-lock-view').checked=state.viewLocked;el('practice-camera-control').hidden=state.context==='phantom';
    el('practice-action').textContent=m.name;el('practice-help').textContent=m.help;el('practice-direction').textContent=m.drag;
    el('practice-stage-action').textContent=m.name;el('practice-stage-direction').textContent=demo?'Observa · toca o arrastra para tomar el control':m.drag;
    el('practice-lock').setAttribute('aria-pressed',String(state.locked));el('practice-lock').textContent=state.locked?'Apoyo fijo':'Fijar apoyo';
    el('practice-pan').hidden=isolated||surfaceOnly;el('practice-pan').setAttribute('aria-pressed',String(state.mode==='pan'));
    el('practice-zoom-value').textContent=Math.round(((surfaceOnly||prepared)&&surfaceNav?surfaceNav.snapshot().zoom:state.zoom)*100)+'%';el('practice-size').value=state.size;el('practice-size-value').textContent=state.size.toFixed(2).replace(/0$/,'')+'×';
    el('practice-sensitivity-value').textContent=state.sensitivity<.6?'Fino':state.sensitivity>1.15?'Rápido':'Normal';
    for(const key of ['roll','tilt','rock']){el('practice-'+key+'-range').value=state[key];el('practice-'+key+'-value').textContent=state[key].toFixed(1).replace('.0','')+'°';}
    el('practice-pressure-range').value=state.pressure;el('practice-pressure-value').textContent=state.pressure<-.05?'Separada':state.pressure>.05?'Presión simulada':'En apoyo';
    const nearest=config.windows.find(w=>Math.hypot((w.point[0]-state.point[0])*config.image.width,(w.point[1]-state.point[1])*config.image.height)<38);
    el('practice-location').textContent=isolated?'Laboratorio de la sonda':nearest?nearest.name:'Ubicación libre';
    el('practice-position').textContent=state.pressure<-.05?'Sonda elevada · sin apoyo':state.mode==='press'?'Apoyo fijo · presiona o libera':state.locked?'Apoyo fijo · cambia la orientación':'Apoyo libre · puedes deslizar';
    el('practice-demo').textContent=demo?'■ Yo controlo':'▶ Ver movimiento';el('practice-demo').setAttribute('aria-pressed',String(!!demo));
    el('practice-stage-status').textContent=demo?'Demostración':state.locked?'Apoyo fijo':'Control manual';
    if((isolated||surfaceOnly)&&surfaceLab?.isEditing()){el('practice-stage-status').textContent='Editando 1 · Superficie';el('practice-stage-action').textContent='Capa de superficie';el('practice-stage-direction').textContent='Arrastra según el ajuste de superficie · luego Fijar superficie';}
    if(surfaceOnly)for(const mode of ['move','rotate','scale'])el('practice-surface-action-'+mode).setAttribute('aria-pressed',String(surfaceNav?.tool()==='object'&&surfaceLab?.snapshot().mode===mode));
    if(surfaceOnly){const tool=surfaceNav?.tool()||'orbit';el('practice-stage-status').textContent=tool==='object'?(surfaceLab?.snapshot().locked?'Plano fijo':'Editas el plano'):'Cámara · plano intacto';el('practice-stage-action').textContent=tool==='object'?'Capa de superficie':tool==='orbit'?'Orbitar vista':'Desplazar vista';el('practice-stage-direction').textContent='Centro del plano blanco · ejes del mundo fijos';el('practice-center').textContent='Encuadrar';}else el('practice-center').textContent='Centrar';
    el('practice-panel').dataset.base=prepared?'fixed':'editing';el('practice-base-flow').hidden=!surfaceOnly&&!prepared;el('practice-use-base').hidden=!surfaceOnly;el('practice-edit-base').hidden=!prepared;
    el('practice-base-title').textContent=prepared?'2 · Base fijada · usa el transductor':'1 · Prepara la capa y el encuadre';
    el('practice-base-detail').textContent=prepared?(state.realism?'Base y vista fijas; piel y vasos se deforman al presionar.':'La capa y la vista se conservan. Ahora mueves solo la sonda.'):'Acomoda la capa y el ángulo de vista. Cuando estén listos, fija esta base para practicar.';
    for(const id of ['practice-zoom-in','practice-zoom-out','practice-center'])el(id).disabled=prepared;
    el('practice-reset-label').textContent=prepared?'Restablecer sonda':'Restablecer';el('practice-reset').setAttribute('aria-label',prepared?'Restablecer solo la sonda, conservando la base':'Restablecer práctica');
    if(prepared){el('practice-stage-status').textContent='Base y vista fijadas';el('practice-stage-direction').textContent='Mueves solo la sonda · Editar base para cambiar capa o cámara';}
    el('practice-surface-note').textContent='1 · Capa de superficie · cuadrícula 2 cm'+(surfaceLab&&surfaceLab.snapshot().scale!==1?' × '+surfaceLab.snapshot().scale.toFixed(2):'');updateThoraxUI();updateInspectionUI();updateMarkUI();
  }
  function setOrientationExample(example){
    if(state.inspect)return;stopDemo();clearKeyboard();pointers.clear();drag=pinch=null;const angle=example==='longitudinal'?-90:0;state.rotation=new THREE.Quaternion().setFromAxisAngle(vector(0,0,1),rad(angle)).toArray();state.roll=angle;state.tilt=state.rock=0;chooseMode('rotate');
  }
  function chooseMode(mode){
    if(!modes[mode]||state.inspect)return;stopDemo();surfaceLab?.edit(false);clearProbeHover();if(mode==='angle')state.guides=true;state.mode=mode;motionHandles?.clear();
    if(['rotate','tilt','rock','angle','press'].includes(mode))state.locked=true;else if(mode==='slide')state.locked=false;
    updateUI();schedulePractice();
  }
  function labSlide(dx,dy){
    const l=viewport(),scale=15/state.zoom/l.height;
    const right=vector(1,0,0).applyQuaternion(camera3.quaternion),up=vector(0,1,0).applyQuaternion(camera3.quaternion);// Project the camera drag onto the CURRENT surface below, not world XY.
    const worldDelta=right.multiplyScalar(dx*scale).add(up.multiplyScalar(-dy*scale)),delta=worldDelta.applyQuaternion(surfaceLab.orientation().invert()).divideScalar(surfaceLab.snapshot().scale);
    delta.z=0;
    state.point[0]=clamp(state.point[0]+delta.x/labWidth,anchor[0]-.45,anchor[0]+.45);state.point[1]=clamp(state.point[1]-delta.y/labHeight,anchor[1]-.4,anchor[1]+.4);
  }
  function applyMotion(dx,dy){
    if(state.inspect)return;stopDemo();const sensitivity=state.context==='surface'?1:state.sensitivity;dx*=sensitivity;dy*=sensitivity;
    if(state.context==='surface'){if(surfaceNav.tool()==='orbit')surfaceNav.orbit(dx,dy);else if(surfaceNav.tool()==='pan')surfaceNav.pan(dx,dy,camera3);else surfaceLab.drag(dx,dy,camera3,viewport().height,20/surfaceNav.span());return;}
    if(state.context==='isolated'&&surfaceLab.isEditing()){surfaceLab.drag(dx,dy,camera3,viewport().height,state.zoom);return;}
    if(state.mode==='slide'){
      if(!state.locked){if(state.context==='thorax'){const l=viewport();thoraxLab.slide(dx,dy,camera3,l.width,l.height);}else if(state.context==='isolated')labSlide(dx,dy);else{const l=viewport();state.point[0]=clamp(state.point[0]+dx/l.w,0,1);state.point[1]=clamp(state.point[1]+dy/l.h,0,1);}}
    }else if(state.mode==='pan'){state.pan[0]+=dx;state.pan[1]+=dy;}
    else if(state.mode==='press')state.pressure=clamp(state.pressure+dy*.008,-.6,1);
    else{
      if(state.mode==='rotate'){turn(vector(0,0,1),dx*.6);state.roll=wrap(state.roll+dx*.6);}
      if(['tilt','angle'].includes(state.mode)){turn(vector(1,0,0),dy*.35);state.tilt=wrap(state.tilt+dy*.35);}
      if(['rock','angle'].includes(state.mode)){turn(vector(0,1,0),dx*.35);state.rock=wrap(state.rock+dx*.35);}
    }
    updateUI();schedulePractice();
  }
  function applyHandle(dx,dy){
    if(state.inspect)return;const m=motionHandles.movement(dx*state.sensitivity,dy*state.sensitivity);if(!m)return;
    if(m.action==='slide'){
      state.locked=false;if(state.context==='thorax'){thoraxLab.slideAxis(m.axis,m.amount);}else if(state.context==='isolated'){
        if(m.axis===0)state.point[0]=clamp(state.point[0]+m.amount/labWidth,anchor[0]-.45,anchor[0]+.45);
        else state.point[1]=clamp(state.point[1]-m.amount/labHeight,anchor[1]-.4,anchor[1]+.4);
      }else{const l=viewport();state.point[m.axis]=clamp(state.point[m.axis]+(m.axis===0?dx/l.w:dy/l.h),0,1);}
    }else if(m.action==='press'){state.locked=true;state.pressure=clamp(state.pressure+m.amount,-.6,1);}
    else{state.locked=true;const key={rotate:'roll',tilt:'tilt',rock:'rock'}[m.action];turn(m.action==='rotate'?vector(0,0,1):m.action==='tilt'?vector(1,0,0):vector(0,1,0),m.amount);state[key]=wrap(state[key]+m.amount);}
    updateUI();schedulePractice();
  }
  function zoomAt(zoom,clientX,clientY){
    if(state.inspect){inspection.zoomTo(zoom);updateUI();return;}if(baseFixed())return;
    if(state.context==='surface'){surfaceNav.zoomTo(zoom);return;}
    const before=viewport(),next=clamp(zoom,.65,2.4);
    if(state.context!=='phantom'){state.zoom=next;updateUI();schedulePractice();return;}
    const x=clientX===undefined?before.width/2:clientX-before.rect.left,y=clientY===undefined?before.height/2:clientY-before.rect.top,ix=(x-before.left)/before.w,iy=(y-before.top)/before.h;
    state.zoom=next;const after=viewport();state.pan[0]+=x-(after.left+ix*after.w);state.pan[1]+=y-(after.top+iy*after.h);updateUI();schedulePractice();
  }
  function stopDemo(restore=false){
    if(!demo)return;if(restore)Object.assign(state,demo.base,{point:[...demo.base.point],rotation:[...demo.base.rotation]});demo=null;updateUI();
  }
  function startDemo(sequence){
    if(state.inspect)return;clearProbeHover();
    if(sequence==='sweep')chooseMode('tilt');
    if(state.mode==='pan')chooseMode('slide');stopDemo();clearKeyboard();pointers.clear();drag=pinch=null;
    demo={mode:sequence==='sweep'?'sweep':state.mode,start:performance.now(),duration:5200,base:{point:[...state.point],roll:state.roll,tilt:state.tilt,rock:state.rock,pressure:state.pressure,rotation:[...state.rotation]}};updateUI();schedulePractice();
  }
  function stepDemo(time){
    const d=demo,t=clamp((time-d.start)/d.duration,0,1),u=t*t*(3-2*t),wave=Math.sin(2*Math.PI*u),b=d.base;
    state.point=[...b.point];state.rotation=[...b.rotation];state.roll=b.roll;state.tilt=b.tilt;state.rock=b.rock;state.pressure=b.pressure;
    if(d.mode==='slide')state.point[0]=b.point[0]+.15*wave;
    if(d.mode==='rotate')state.roll=wrap(b.roll+75*wave);
    if(d.mode==='tilt'||d.mode==='sweep')state.tilt=wrap(b.tilt+(d.mode==='sweep'?38:28)*wave);
    if(d.mode==='rock')state.rock=wrap(b.rock+28*wave);
    if(d.mode==='angle'){state.tilt=wrap(b.tilt+20*wave);state.rock=wrap(b.rock+14*(1-Math.cos(2*Math.PI*u)));}
    if(d.mode==='rotate')turn(vector(0,0,1),75*wave);
    if(d.mode==='tilt'||d.mode==='sweep')turn(vector(1,0,0),(d.mode==='sweep'?38:28)*wave);
    if(d.mode==='rock')turn(vector(0,1,0),28*wave);
    if(d.mode==='angle'){turn(vector(1,0,0),20*wave);turn(vector(0,1,0),14*(1-Math.cos(2*Math.PI*u)));}
    if(d.mode==='press')state.pressure=clamp(b.pressure+.8*(1-Math.cos(2*Math.PI*u))/2,-.6,1);
    if(t===1)stopDemo(true);
  }
  function clearKeyboard(){heldKey=null;hover=null;}
  function editable(target){return target?.isContentEditable||/^textarea$/i.test(target?.tagName||'')||/^input$/i.test(target?.tagName||'')&&!/^(range|checkbox|radio|button)$/i.test(target.getAttribute?.('type')||target.type||'text');}
  document.addEventListener('keydown',e=>{
    if(!state.active||document.hidden||editable(e.target))return;if(state.inspect){if(e.key==='Escape'){e.preventDefault();setInspect(false);}else if(!e.ctrlKey&&!e.metaKey&&!e.altKey){const dx={ArrowLeft:-12,ArrowRight:12}[e.key]||0,dy={ArrowUp:-12,ArrowDown:12}[e.key]||0;if(dx||dy){e.preventDefault();inspection.orbit(dx,dy);}}return;}
    if(state.context==='surface'){
      if(e.metaKey||e.altKey)return;const view={Numpad1:e.ctrlKey?'yp':'yn',Numpad3:e.ctrlKey?'xn':'xp',Numpad7:e.ctrlKey?'zn':'zp'}[e.code];if(view){e.preventDefault();surfaceNav.preset(view);return;}if(e.ctrlKey)return;
      const mode={g:'move',r:'rotate',s:'scale'}[e.key.toLowerCase()];if(mode){e.preventDefault();el('practice-surface-action-'+mode).click();}return;
    }
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'){motionHandles?.clear();clearKeyboard();updateUI();schedulePractice();return;}
    const key=e.key.toLowerCase();if(key==='u'){e.preventDefault();if(!e.repeat)startDemo('sweep');return;}const mode=shortcuts[key];if(!mode)return;e.preventDefault();if(heldKey!==key){heldKey=key;hover=null;}chooseMode(mode);
  });
  document.addEventListener('keyup',e=>{if(e.key.toLowerCase()===heldKey)clearKeyboard();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearKeyboard();stopDemo();}});globalThis.addEventListener?.('blur',()=>{clearKeyboard();stopDemo();});
  function pointerDown(e){
    if(!state.inspect&&state.context==='thorax'&&state.viewLocked&&e.button!==0)return;
    if(e.button!==0&&e.button!==2&&!((state.inspect||['surface','thorax'].includes(state.context))&&e.button===1))return;e.preventDefault();clearProbeHover();stopDemo();gl.domElement.setPointerCapture(e.pointerId);gl.domElement.focus({preventScroll:true});hover=null;pointers.set(e.pointerId,[e.clientX,e.clientY]);
    if(pointers.size===2){motionHandles?.end();const[a,b]=[...pointers.values()];pinch={distance:Math.hypot(a[0]-b[0],a[1]-b[1]),zoom:state.inspect?inspection.snapshot().zoom:state.context==='surface'?surfaceNav.snapshot().zoom:state.zoom};drag=null;return;}
    const rect=gl.domElement.getBoundingClientRect(),handle=!state.inspect&&state.context!=='surface'&&state.mode==='angle'&&motionHandles.begin(e.clientX-rect.left,e.clientY-rect.top,e.pointerType==='touch');
    drag={handle,id:e.pointerId,x:e.clientX,y:e.clientY,pan:state.context==='phantom'&&(e.shiftKey||e.button===2),surfacePan:state.context==='surface'&&e.button===0&&e.shiftKey,navigation:state.inspect?(e.shiftKey||e.button===2?'inspect-pan':'inspect-orbit'):state.context==='thorax'&&!state.viewLocked?(e.button===1?(e.shiftKey?'pan':'orbit'):e.button===2?'pan':e.altKey?'orbit':null):state.context==='surface'?(e.button===1?(e.shiftKey?'pan':'orbit'):e.button===2?'pan':e.altKey?'orbit':surfaceNav.tool()==='object'?null:surfaceNav.tool()):null};
  }
  function pointerMove(e){
    if(!pointers.size){if(!state.inspect&&state.context!=='surface'){const r=gl.domElement.getBoundingClientRect();motionHandles.hover(e.clientX-r.left,e.clientY-r.top,e.pointerType==='touch');}if(!heldKey)queueProbeHover(e);}
    if(!pointers.has(e.pointerId)){
      if(!heldKey||!state.active||document.hidden||e.pointerType==='touch')return;
      const next=[e.clientX,e.clientY];if(hover)applyMotion(next[0]-hover[0],next[1]-hover[1]);hover=next;return;
    }
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    if(pinch&&pointers.size===2){const[a,b]=[...pointers.values()];zoomAt(pinch.zoom*Math.hypot(a[0]-b[0],a[1]-b[1])/Math.max(1,pinch.distance),(a[0]+b[0])/2,(a[1]+b[1])/2);return;}
    if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
    if(state.inspect){if(drag.navigation==='inspect-pan')inspection.pan(dx,dy,camera3,viewport().height);else inspection.orbit(dx,dy);schedulePractice();return;}
    if(drag.handle){applyHandle(dx,dy);return;}
    if(drag.navigation&&state.context==='thorax'){if(drag.navigation==='orbit'){state.view='free';thoraxLab.orbit(dx,dy);}else{state.pan[0]+=dx;state.pan[1]+=dy;}schedulePractice();return;}
    if(drag.navigation){if(drag.navigation==='orbit')surfaceNav.orbit(dx,dy);else surfaceNav.pan(dx,dy,camera3);return;}
    if(drag.surfacePan){surfaceLab.drag(dx,dy,camera3,viewport().height,20/surfaceNav.span(),'move');return;}
    if(drag.pan||state.mode==='pan'){state.pan[0]+=dx;state.pan[1]+=dy;updateUI();schedulePractice();}else applyMotion(dx,dy);
  }
  function pointerUp(e){hover=null;pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;if(drag?.id===e.pointerId){if(drag.handle)motionHandles.end();drag=null;updateUI();}}
  function setContext(context){
    if(!['surface','isolated','phantom','thorax'].includes(context))return;if(state.inspect)setInspect(false);if(context==='thorax')ensureThorax();const wasThorax=state.context==='thorax';if(orientationLab)markerByContext[state.context]=orientationLab.settings().side;stopDemo();const wasSurface=state.context==='surface';if(state.context==='surface'&&context!=='surface')state.workshopCamera=surfaceNav.snapshot();state.context=context;visibleLayer='all';el('practice-layer-view').value='all';setControls(context==='surface');orientationLab?.setSide(markerByContext[context]||config.marker_training.side);if(context==='thorax'){state.view='front';state.viewLocked=true;resetHand();setProbe('sector-adult');}else if(wasThorax){state.view='front';setProbe(state.probeType);}motionHandles?.clear();surfaceLab?.useWorkspace(context==='surface'?'surface':'practice');if(context==='surface'){if(state.workshopCamera)surfaceNav.restore(state.workshopCamera);state.view='oblique';state.viewLocked=false;}else if(wasSurface){state.view='front';state.viewLocked=true;}if(context==='isolated'&&state.preparedBase){surfaceLab.restorePractice(state.preparedBase.surface);surfaceNav.restore(state.preparedBase.camera);}state.zoom=1;state.pan=[0,0];clearKeyboard();pointers.clear();drag=pinch=null;if(state.mode==='pan')chooseMode('slide');updateUI();schedulePractice();
  }
  function reset(){if(state.inspect)return;stopDemo();if(state.context==='thorax'){selectThoraxWindow(el('practice-thorax-window').value);return;}if(baseFixed()){resetHand();return;}surfaceLab?.reset();if(state.context==='surface'){surfaceNav.setTool('object');updateUI();schedulePractice();return;}Object.assign(state,{point:[...anchor],zoom:1,pan:[0,0],size:1.6,roll:0,tilt:0,rock:0,pressure:0,rotation:[0,0,0,1],locked:false});chooseMode('slide');}
  function resetHand(){Object.assign(state,{point:[...anchor],size:1.6,roll:0,tilt:0,rock:0,pressure:0,rotation:[0,0,0,1],locked:false});chooseMode('slide');}
  function prepareCompression(){
    setActive(true);
    if(!state.preparedBase){setContext('surface');prepareBase();}else{setContext('isolated');resetHand();}
    objectLab.prepareVascularPair();setProbe('linear');state.realism=true;state.pressure=0;state.grid=true;state.beam=true;
    el('practice-target-visible').checked=true;el('practice-target-labels').checked=true;chooseMode('press');screenWindow.open();updateUI();schedulePractice();
  }
  function prepareBase(){if(state.context!=='surface')return;stopDemo();state.preparedBase={surface:surfaceLab.preparePractice(),camera:surfaceNav.snapshot()};setContext('isolated');state.viewLocked=true;resetHand();}
  function editBase(){if(!state.preparedBase)return;setContext('surface');surfaceLab.edit(true);surfaceNav.setTool('orbit');}
  function setActive(active){
    if(!active){if(state.inspect)setInspect(false);screenWindow?.close();lastAcquisition=null;}
    if(active===state.active)return;if(active)init();state.active=active;
    el('model-practice-tab').setAttribute('aria-pressed',String(active));el('model-heart-tab').setAttribute('aria-pressed',String(!active));el('practice-panel').hidden=!active;el('practice-guide').hidden=!active;el('workspace').classList.toggle('practice-active',active);
    for(const id of ['heart-model','echo-panel','adjustment-dock','window-bar','probe-orientation','note','subxiphoid-reference']){const node=el(id);if(active){oldHidden.set(id,node.hidden);node.hidden=true;}else node.hidden=oldHidden.get(id)||false;}
    pointers.clear();drag=pinch=null;clearKeyboard();clearProbeHover();stopDemo();if(active){setControls(state.context==='surface');updateUI();schedulePractice();}else schedule();
  }
  for(const window of config.windows){
    const button=document.createElement('button');button.type='button';button.className='practice-window';button.id='practice-window-'+window.id;button.textContent=window.label;button.setAttribute('aria-label','Colocar sonda en '+window.name);
    button.dataset.helpTitle=window.name;button.dataset.help='Lleva el apoyo a esta ventana del fantoma. Desde ahí puedes deslizar u orientar la sonda; es una posición ilustrativa.';button.onclick=()=>{stopDemo();state.point=[...window.point];chooseMode('slide');};stage.append(button);markers.set(window.id,button);
  }
  function setInspect(active){
    if(active===state.inspect||active&&!['isolated','thorax'].includes(state.context))return;
    stopDemo();clearKeyboard();pointers.clear();drag=pinch=null;motionHandles?.clear();clearProbeHover();
    if(active){const centre=state.context==='thorax'?vector(0,-4,0):surfaceLab.toWorld(vector(0,0,0)),direction=vector(0,0,-1).applyQuaternion(camera3.quaternion),distance=Math.max(.1,centre.clone().sub(camera3.position).dot(direction)),target=camera3.position.clone().addScaledVector(direction,distance);inspection.begin(camera3,target);state.inspect=true;}else{state.inspect=false;inspection.end();for(const [node,disabled]of inspectionDisabled)node.disabled=disabled;inspectionDisabled.clear();}
    updateUI();schedulePractice();
  }
  function updateInspectionUI(){
    const active=state.inspect;el('practice-live-title').textContent=active?'Corte fijado · vista 360°':'Corte en tiempo real';el('practice-floating-title').textContent=active?'Ecografía · corte fijo':'Ecografía · en directo';el('practice-screen-floating').setAttribute('aria-label',active?'Pantalla ecográfica fija durante inspección 360°':'Pantalla ecográfica flotante, en directo');el('practice-inspect').hidden=!['isolated','thorax'].includes(state.context);el('practice-inspect').setAttribute('aria-pressed',String(active));el('practice-inspect').textContent=active?'Volver a usar transductor':'Fijar sonda · vista 360°';el('practice-inspect-home').hidden=!active;
    const ids=['practice-mode','practice-probe-type','practice-reset','practice-demo','practice-sweep','practice-size','practice-lock','practice-lock-view','practice-camera','practice-edit-base','practice-thorax-window','practice-gain','practice-depth','practice-contact-load','practice-realism','practice-pressure-range','practice-roll-range','practice-tilt-range','practice-rock-range',...Object.keys(modes).map(key=>'practice-'+key)];
    const controls=[...ids.map(el),...document.querySelectorAll('#practice-realism-card button,#practice-echo-tools input,#practice-echo-tools select,#practice-echo-tools button,#practice-thorax-tools button,#practice-marker-controls input')].filter(n=>n&&n.id!=='practice-target-labels');
    if(active){el('practice-zoom-in').disabled=false;el('practice-zoom-out').disabled=false;for(const node of controls){if(!inspectionDisabled.has(node))inspectionDisabled.set(node,!!node.disabled);node.disabled=true;}el('practice-camera-control').hidden=true;el('practice-stage-status').textContent='VISTA 360° · SONDA Y CORTE FIJOS';el('practice-stage-action').textContent='Girar la vista';el('practice-stage-direction').textContent='Arrastra para orbitar · Mayús para desplazar';el('practice-hint').textContent='Sonda, apoyo y plano congelados. Arrastra con ratón o un dedo para girar 360°; Mayús + arrastre desplaza, rueda/dos dedos acercan. Flechas del teclado giran. Esc o Volver a usar transductor recuperan el encuadre previo.';}
  }
  el('practice-inspect').onclick=()=>setInspect(!state.inspect);el('practice-inspect-home').onclick=()=>inspection.reset();
  el('practice-mode').onchange=()=>chooseMode(el('practice-mode').value);for(const mode of Object.keys(modes))el('practice-'+mode).onclick=()=>chooseMode(mode);
  for(const key of ['roll','tilt','rock'])el('practice-'+key+'-range').oninput=()=>{stopDemo();const next=Number(el('practice-'+key+'-range').value);turn(key==='roll'?vector(0,0,1):key==='tilt'?vector(1,0,0):vector(0,1,0),next-state[key]);state[key]=next;state.locked=true;updateUI();schedulePractice();};
  el('practice-pressure-range').oninput=()=>{stopDemo();state.pressure=Number(el('practice-pressure-range').value);updateUI();schedulePractice();};
  el('practice-realism').oninput=()=>{state.realism=el('practice-realism').checked;updateUI();schedulePractice();};el('practice-contact-load').oninput=()=>{stopDemo();state.pressure=Number(el('practice-contact-load').value);updateUI();schedulePractice();};
  el('practice-size').oninput=()=>{state.size=Number(el('practice-size').value);updateUI();schedulePractice();};el('practice-sensitivity').oninput=()=>{state.sensitivity=Number(el('practice-sensitivity').value);updateUI();};
  el('practice-beam').oninput=()=>{state.beam=el('practice-beam').checked;schedulePractice();};el('practice-guides').oninput=()=>{state.guides=el('practice-guides').checked;schedulePractice();};
  el('practice-grid').oninput=()=>{state.grid=el('practice-grid').checked;schedulePractice();};el('practice-probe-type').onchange=()=>setProbe(el('practice-probe-type').value);
  el('practice-lock').onclick=()=>{stopDemo();state.locked=!state.locked;updateUI();schedulePractice();};el('practice-demo').onclick=()=>demo?stopDemo():startDemo();el('practice-sweep').onclick=()=>demo?.mode==='sweep'?stopDemo():startDemo('sweep');
  el('practice-camera').onchange=()=>{if(state.viewLocked){el('practice-camera').value=state.view;return;}state.view=el('practice-camera').value;schedulePractice();};
  el('practice-lock-view').oninput=()=>{state.viewLocked=el('practice-lock-view').checked;updateUI();};
  el('practice-use-base').onclick=prepareBase;el('practice-edit-base').onclick=editBase;
  el('practice-surface-only').onclick=()=>setContext('surface');el('practice-isolated').onclick=()=>setContext('isolated');el('practice-phantom-view').onclick=()=>setContext('phantom');el('practice-thorax').onclick=()=>setContext('thorax');
  el('practice-zoom-in').onclick=()=>zoomAt((state.inspect?inspection.snapshot().zoom:state.context==='surface'?surfaceNav.snapshot().zoom:state.zoom)*1.2);el('practice-zoom-out').onclick=()=>zoomAt((state.inspect?inspection.snapshot().zoom:state.context==='surface'?surfaceNav.snapshot().zoom:state.zoom)/1.2);el('practice-center').onclick=()=>{if(baseFixed())return;state.zoom=1;state.pan=[0,0];if(state.context==='surface')surfaceNav.frame(surfaceLab.corners());updateUI();schedulePractice();};el('practice-reset').onclick=reset;
  el('model-practice-tab').onclick=()=>setActive(true);el('model-heart-tab').onclick=()=>setActive(false);image.addEventListener('load',schedulePractice);new ResizeObserver(schedulePractice).observe(stage);
  return{acquisition:()=>lastAcquisition?{origin:lastAcquisition.origin.toArray(),rotation:lastAcquisition.rotation.toArray(),probe:lastAcquisition.spec.id,planeNormal:lastAcquisition.normal.toArray(),contact:lastAcquisition.contact,marker:{...lastAcquisition.marker},imaging:{...lastAcquisition.imaging}}:null,setInspect,inspection:()=>inspection.snapshot(),prepareThorax,thorax:()=>thoraxLab?.diagnostics(),prepareCompression,screenWindow:()=>screenWindow?.snapshot(),motionHandles:()=>motionHandles?.diagnostics(),surfaceGeometry:()=>surfaceLab?.diagnostics(),worldReference:()=>surfaceNav?.worldMatrix().elements,surfaceCamera:()=>({projection:camera3.projectionMatrix.elements.slice(),locked:baseFixed(),state:surfaceNav.snapshot(),position:camera3.position.toArray(),up:camera3.up.toArray(),quaternion:camera3.quaternion.toArray()}),markerSettings:()=>orientationLab?.settings(),objects:()=>objectLab?.snapshot()||[],echo:()=>state.context==='thorax'?thoraxLab?.metrics():objectLab?.metrics(),addObject:kind=>objectLab?.add(kind),setActive,setContext,setProbe,chooseMode,applyMotion,zoomAt,startDemo,stopDemo,snapshot:()=>structuredClone({...state,surface:surfaceLab?.snapshot(),surfaceNavigation:surfaceNav?.snapshot(),demonstrating:!!demo}),pose:()=>({tip:rig.position.toArray(),axis:vector(0,0,1).applyQuaternion(rig.quaternion).toArray(),planeNormal:vector(0,1,0).applyQuaternion(rig.quaternion).toArray()})};
})();

// Focused entry point; the ordinary root URL still opens the complete 08 viewer.
(()=>{const openPractice=()=>{const hash=globalThis.location?.hash;if(hash==='#torax'){transducerPractice.prepareThorax();return;}if(hash==='#solo-sonda'){transducerPractice.prepareCompression();return;}if(!hash&&globalThis.location&& !globalThis.location.search){transducerPractice.prepareThorax();return;}if(hash!=='#capa-superficie')return;transducerPractice.setActive(true);transducerPractice.setContext('surface');if(!transducerPractice.snapshot().surface.locked)el('practice-surface-edit').click();el('practice-nav-orbit').click();};globalThis.addEventListener?.('hashchange',openPractice);openPractice();})();
