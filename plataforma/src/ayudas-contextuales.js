// Shared descriptions for the current 08 interface, including dynamic controls.
// Delegation avoids adding a listener to every anatomical checkbox.
const contextHelp=(()=>{
  const tips={
    'model-heart-tab':['Modelo 3D','Abre el corazón y sus ocho ventanas. Volver desde la práctica conserva la posición anterior.'],
    'model-practice-tab':['Práctica del transductor','Aprende a colocar y orientar la sonda por separado, con una superficie sencilla o sobre el fantoma.'],
    'show-help':['Ayudas emergentes','Activa las explicaciones al dejar el cursor sobre un control. También aparecen al llegar con el teclado. Escape las cierra.'],
    'views':['Ventana ecocardiográfica','Selecciona el lugar y la orientación inicial de la sonda para obtener un corte anatómico.'],
    'reset':['Restablecer sonda','Devuelve la sonda a la colocación inicial de la ventana seleccionada.'],
    'free-probe':['Sonda libre','Permite colocar la sonda con el ratón en el visor del corazón. No es el giro de la cámara.'],
    'probe-size':['Tamaño visible de la sonda','Amplía o reduce su representación. No cambia la anatomía ni la profundidad del corte.'],
    'orbit-model':['Girar la vista','Arrastra para mirar el corazón desde otro ángulo. La sonda y el corte conservan su posición anatómica.'],
    'move-model':['Desplazar la vista','Arrastra para encuadrar todo el conjunto en la pantalla sin cambiar el corte.'],
    'move-probe':['Mover sonda','Arrastra para cambiar el punto de colocación de la sonda; el plano del corte la acompaña.'],
    'anatomical-view':['Vista anatómica','Cambia desde dónde observas al paciente: anterior, posterior, lateral, cabeza o pies. No recoloca la sonda.'],
    'front':['De frente','Muestra la vista anterior del paciente y centra el corazón.'],
    'save-model-image':['Guardar foto','Descarga una imagen del visor 3D tal como está encuadrado.'],
    'show-liver':['Hígado','Muestra la referencia hepática usada en ventanas subxifoideas. No cambia el centro de giro del conjunto.'],
    'show-fan':['Haz y sonda','Muestra u oculta la sonda y el plano que representa su haz ultrasónico.'],
    'align':['Mirar el corte','Mueve la cámara gradualmente para mirar de frente el plano de la sonda. No gira el corazón dentro del paciente.'],
    'whole-heart':['Corazón completo','Vuelve a mostrar el conjunto anatómico completo.'],
    'roll-model-left':['Inclinar la vista','Inclina el encuadre hacia la izquierda; no es Rotate de la sonda.'],
    'roll-model-right':['Inclinar la vista','Inclina el encuadre hacia la derecha; no es Rotate de la sonda.'],
    'rotation-speed':['Sensibilidad del giro','Controla cuánto gira la cámara por cada movimiento del ratón.'],
    'show-arteries':['Arterias','Muestra u oculta las arterias en el modelo.'],
    'show-veins':['Venas','Muestra u oculta las venas en el modelo.'],
    'clip':['Recortar por el plano','Oculta la mitad del modelo que queda a un lado del plano de la sonda para ver el interior.'],
    'flip-cut':['Cambiar mitad','Invierte el lado del modelo que se oculta al recortar.'],
    'labels':['Nombres del corte','Muestra u oculta las etiquetas de las estructuras intersectadas.'],
    'gray':['Escala de grises','Cambia los colores del corte por tonos grises. Sigue siendo un corte geométrico educativo.'],
    'roll':['Rotate · Rotación','Gira la marca de la sonda alrededor de su eje.'],
    'tilt':['Tilt · Inclinación','Inclina la sonda para explorar planos diferentes desde el apoyo.'],
    'sweep':['Rock · Balanceo','Balancea dentro del plano para cambiar hacia dónde apunta el haz.'],
    'position-x':['Posición derecha–izquierda','Traslada la sonda según los lados del paciente, no según los lados de tu pantalla.'],
    'position-y':['Posición pies–cabeza','Traslada la sonda a lo largo del eje longitudinal del paciente.'],
    'position-z':['Posición posterior–anterior','Acerca o aleja la sonda respecto de la parte anterior del paciente.'],
    'slide-cranial':['Deslizar hacia cabeza o pies','Cambia la colocación de la sonda dentro de la ventana.'],
    'slide-lateral':['Deslizar lateralmente','Cambia la colocación hacia la derecha o la izquierda del paciente.'],
    'depth':['Profundidad','Ajusta hasta dónde llega el sector representado. No cambia el tamaño del corazón.'],
    'angle':['Apertura del sector','Ajusta la amplitud angular del sector. No es la maniobra Angle de la mano.'],
    'isolate-slice':['Aislar lámina','Muestra una lámina del modelo alrededor del plano para estudiar sus relaciones.'],
    'thickness':['Espesor de la lámina','Determina cuánta anatomía se conserva alrededor del plano de corte.'],
    'export-slice':['Guardar lámina','Guarda la geometría de la lámina cuando esta opción está disponible.'],
    'split':['Separar por el plano','Aparta las dos mitades para observar el interior sin modificar los datos anatómicos.'],
    'explode':['Separar por piezas','Aparta las estructuras entre sí para verlas individualmente.'],
    'assemble':['Reensamblar','Devuelve las piezas a su posición conjunta.'],
    'toward-apex':['Hacia el ápex','Orienta el corte paraesternal hacia el extremo ventricular.'],
    'start-plax':['Apoyo inicial PLAX','Recupera la referencia inicial paraesternal de eje largo.'],
    'toward-aorta':['Hacia la aorta','Orienta el corte paraesternal hacia la raíz aórtica.'],
    'beam-thickness':['Bordes del haz','Muestra los bordes de la representación del haz para entender su orientación.'],
    'show-ray':['Línea del haz','Muestra la dirección del rayo didáctico empleado para explicar la formación de ecos.'],
    'ray-angle':['Dirección del rayo','Orienta el rayo didáctico dentro del sector.'],
    'guide-pulse':['Ver un pulso','Abre una explicación guiada de cómo se forman los ecos en este modelo.'],
    'send-pulse':['Emitir pulso','Ejecuta la demostración de un pulso; no equivale a medir una señal clínica.'],
    'sweep-rays':['Construir ecos','Recorre direcciones del sector para mostrar la construcción didáctica de la imagen.'],
    'section':['Corte anatómico','Muestra la intersección del plano de la sonda con las mallas. Los nombres y el sector ayudan a orientarte.'],
    'orientation-axis':['Ejes del paciente','Indican cabeza, lado izquierdo y dirección anterior del paciente.'],
    'torso':['Posición de la ventana','Esquema del punto de apoyo y la marca de la sonda respecto del paciente.'],
    'practice-isolated':['Solo sonda','Practica la mano sin el paciente. La superficie fija hace visible si el apoyo se desliza.'],
    'practice-phantom-view':['Con fantoma','Coloca la misma sonda sobre la imagen frontal del fantoma. Puedes ampliar o desplazar esa imagen.'],
    'practice-probe-type':['Tipo de transductor','Cambia el cabezal 3D. Cada opción muestra el rango de un modelo comercial de referencia; la forma de la práctica es genérica.'],
    'practice-mode':['Movimiento de la mano','Elige una maniobra antes de arrastrar. Q/W/E/R son independientes; T combina dos inclinaciones.'],
    'practice-slide':['Slide · Deslizar','Traslada el apoyo sobre la superficie conservando la orientación de la sonda. Q y arrastrar en cualquier dirección.'],
    'practice-rotate':['Rotate · Rotación','Gira sobre el eje de la propia sonda, aunque ya esté inclinada. El centro de la cara acústica conserva el apoyo. W y arrastrar horizontalmente.'],
    'practice-tilt':['Tilt · Inclinación','Cambia el plano del haz desde el mismo apoyo. E y arrastrar arriba o abajo.'],
    'practice-rock':['Rock · Balanceo','Balancea dentro del plano actual, hacia la marca o en sentido contrario. R y arrastrar horizontalmente.'],
    'practice-angle':['Free · Movimiento libre','T muestra todas las guías de la mano. Selecciona una flecha o arco: su color resalta y los demás se atenúan. Las rotaciones conservan el apoyo; Slide lo desplaza. Arrastrar fuera de las guías combina Tilt y Rock. Esc libera la selección.'],
    'practice-press':['Compression · Compresión','Abajo presiona la superficie de forma ilustrativa; arriba libera o eleva la sonda. Y y arrastrar verticalmente.'],
    'practice-demo':['Ver movimiento','Demuestra la maniobra seleccionada y vuelve al estado previo. Arrastra o pulsa otra maniobra para tomar el control.'],
    'practice-sweep':['Sweep · Barrido','Demuestra una secuencia de Tilt entre varios planos. No es otro eje independiente. Atajo U.'],
    'practice-lock':['Punto de apoyo','Impide deslizar el apoyo en Slide. Rotate, Tilt y Rock mantienen ese punto. En T Libre, las flechas Slide sí lo desplazan.'],
    'practice-beam':['Plano del haz','Muestra la dirección y forma esquemática del campo explorado. Gira e inclina con la sonda.'],
    'practice-guides':['Flechas de movimiento','Muestra los arcos y flechas de la maniobra elegida alrededor del apoyo.'],
    'practice-grid':['Cuadrícula de la superficie','Visible al iniciar: ayuda a distinguir la superficie de contacto del plano del haz. Cada cuadro mide 2 cm antes de escalar la superficie. La cuadrícula acompaña a la superficie al editarla; no sigue las maniobras de la sonda.'],
    'practice-size':['Tamaño visible','Amplía o reduce el modelo de la sonda manteniendo el centro del apoyo.'],
    'practice-sensitivity':['Sensibilidad de la mano','A la izquierda, los mismos movimientos del ratón producen ajustes más pequeños y precisos.'],
    'practice-pan':['Mover imagen','Desplaza el fantoma y su sonda juntos. No cambia la orientación de la mano.'],
    'practice-zoom-in':['Acercar','Amplía la vista del ejercicio.'],
    'practice-zoom-out':['Alejar','Reduce el aumento de la vista del ejercicio.'],
    'practice-center':['Centrar la vista','Devuelve el aumento y el desplazamiento de la vista a su estado inicial.'],
    'practice-reset':['Restablecer práctica','Devuelve el apoyo y la postura de la sonda al estado inicial del ejercicio.'],
    'practice-roll-range':['Giro local aplicado','Ajuste fino de Rotate sobre la postura actual. Para volver a la postura inicial usa Restablecer.'],
    'practice-tilt-range':['Inclinación local aplicada','Ajuste fino de Tilt sobre la postura actual. No es un ángulo global respecto de la pantalla.'],
    'practice-rock-range':['Balanceo local aplicado','Ajuste fino de Rock dentro del plano actual de la sonda.'],
    'practice-pressure-range':['Apoyo, presión y liberación','Modifica la aproximación al apoyo de forma ilustrativa. No mide fuerza real.'],
    'practice-contact-label':['Punto de apoyo','Centro de la cara acústica. Este es el punto que debe quedarse en el mismo sitio al girar o inclinar.'],
    'practice-surface-note':['1 · Superficie de contacto','Representa la piel. Editar superficie permite moverla, girarla 360° y cambiar su tamaño; Fijar superficie conserva esa referencia. Al usar Rotate, Tilt o Rock se mueve solo la sonda sobre su apoyo.'],
    'world':['Visor del corazón','Arrastra para girar la vista; Mayús y arrastrar para desplazarla; rueda para acercar. Detén el cursor sobre una estructura para ver su nombre.']
  };
  const root=document.createElement('div'),heading=document.createElement('strong'),body=document.createElement('p');
  root.id='context-help';root.className='context-help';root.setAttribute('role','tooltip');root.hidden=true;heading.id='context-help-title';body.id='context-help-body';root.append(heading,body);document.body.append(root);
  let enabled=true,owner=null,timer=null,closeTimer=null,expiryTimer=null,fadeTimer=null,anchor={x:0,y:0},lastAnchor={x:0,y:0},lastSignature='',originalTitle=null,previousDescription=null;
  let facts=null;
  function structureDescription(key,name){if(!facts)facts=readData('thorax-data').structure_help||{};const fact=facts[key];return{title:fact?.title||name,text:fact?.text||(/Esternón/.test(name)?'Hueso central de la cara anterior del tórax. Las ventanas paraesternales se buscan en los espacios intercostales de su borde izquierdo.':/Costilla/.test(name)?'Referencia ósea de la caja torácica. La sonda se coloca entre costillas; la numeración ayuda a ubicar la ventana.':'Estructura del modelo anatómico educativo. Señala su posición respecto de las cavidades, las válvulas y el plano del haz.')};}

  function label(node){return node.getAttribute?.('aria-label')||node.labels?.[0]?.innerText?.trim()||node.textContent?.trim()||node.id||'Control';}
  function probeDescription(spec,frequencyHelp,pocusHelp,frequencyOnly=false){
    const title=spec.name+' · '+spec.frequency.join('–')+' MHz',l=spec.learning;
    const text=frequencyOnly?frequencyHelp+'\n\nReferencia: '+spec.reference+'.\n\nPara ver: '+l.structures:
      'Qué es: '+l.shape+'\n\nPara ver: '+l.structures+'\n\nEn POCUS: '+l.pocus+'\n\nElección: '+l.choice+'\n\n'+pocusHelp;
    return{title:frequencyOnly?'Frecuencia · '+spec.frequency.join('–')+' MHz':title,text};
  }
  function annotate(node,content){node.dataset.helpTitle=content.title;node.dataset.help=content.text;}
  function description(node){
    if(node?.id==='practice-thorax-window'){const guide=readData('thorax-data').window_guide?.find(w=>w.id===node.value);if(guide)return{title:guide.name,text:'Apoyo: '+guide.location+'\n\nMarca: '+guide.index+'\n\nQué buscar: '+guide.goal};}
    if(node?.dataset?.help)return{title:node.dataset.helpTitle||label(node),text:node.dataset.help};
    if(node?.id==='practice-mode')return description(el('practice-'+node.value));
    if(node?.id==='views'){const view=presets.find(p=>p.id===node.value),guide=readData('thorax-data').window_guide?.find(w=>w.id===node.value);if(view)return{title:view.name,text:(guide?'Apoyo: '+guide.location+' Marca: '+guide.index+'\n\n':'')+view.note};}
    if(node?.id==='practice-camera'){
      const views={oblique:['Oblique · Oblicua','Mira la sonda en tres cuartos para apreciar sus tres dimensiones.'],front:['Front · Frontal','Mira la sonda de frente.'],side:['Side · Lateral','Mira la sonda desde un costado.'],top:['Top · Superior','Mira desde arriba para reconocer cómo gira la marca.']};const item=views[node.value]||views.oblique;return{title:item[0],text:item[1]+' Cambia la cámara, no la postura ni el punto de apoyo.'};
    }
    if(tips[node?.id])return{title:tips[node.id][0],text:tips[node.id][1]};
    const name=label(node).replace(/\s+/g,' '),tag=node?.tagName?.toLowerCase();
    if(tag==='summary')return{title:name,text:'Abre o cierra este grupo de opciones. Los controles permanecen dentro del mismo simulador.'};
    if(tag==='input'&&(node.type==='checkbox'||node.getAttribute?.('type')==='checkbox'))return{title:name,text:'Muestra, oculta o activa esta opción: '+name+'.'};
    if(tag==='a')return{title:name,text:'Abre la referencia o el recurso indicado por este enlace.'};
    if(tag==='select')return{title:name,text:'Abre la lista y selecciona una de las opciones disponibles.'};
    if(tag==='input')return{title:name,text:'Ajusta este valor arrastrando el control o con las flechas del teclado.'};
    if(tag==='button')return{title:name,text:'Activa «'+name+'».'};return null;
  }
  function position(x,y){const box=root.getBoundingClientRect(),w=globalThis.innerWidth||1200,h=globalThis.innerHeight||800;root.style.left=Math.max(8,Math.min(x+14,w-box.width-8))+'px';root.style.top=Math.max(8,y+18+box.height>h?y-box.height-12:y+18)+'px';}
  function restoreOwner(){
    if(owner){if(originalTitle!==null)owner.dataset.helpNativeTitle=originalTitle;if(previousDescription)owner.setAttribute('aria-describedby',previousDescription);else owner.removeAttribute('aria-describedby');}
    owner=null;originalTitle=null;previousDescription=null;
  }
  function hide(){
    clearTimeout(timer);clearTimeout(closeTimer);clearTimeout(expiryTimer);clearTimeout(fadeTimer);timer=closeTimer=expiryTimer=fadeTimer=null;
    root.hidden=true;root.dataset.state='hidden';restoreOwner();
  }
  function dismiss(delay=160){
    clearTimeout(timer);clearTimeout(closeTimer);clearTimeout(expiryTimer);if(root.hidden)return;
    closeTimer=setTimeout(()=>{root.dataset.state='fading';fadeTimer=setTimeout(hide,900);},delay);
  }
  function show(content,x,y,node){
    if(!enabled||!content?.text)return;
    const signature=(node?.id||'')+'|'+content.title+'|'+content.text;
    if(signature===lastSignature&&Math.hypot(x-lastAnchor.x,y-lastAnchor.y)<18&&!root.hidden)return;
    hide();owner=node||null;lastSignature=signature;lastAnchor={x,y};
    if(owner){originalTitle=owner.getAttribute('title');if(originalTitle)owner.removeAttribute('title');previousDescription=owner.getAttribute('aria-describedby');owner.setAttribute('aria-describedby',((previousDescription||'')+' context-help').trim());}
    heading.textContent=content.title;body.textContent=content.text;root.hidden=false;root.dataset.state='visible';anchor={x,y};position(x,y);
    // Reading time scales with useful text. Dragging/typing closes immediately.
    expiryTimer=setTimeout(()=>dismiss(0),Math.max(4500,Math.min(12000,content.text.length*24)));
  }
  function showFor(node,x,y){const text=description(node);if(text)show(text,x,y,node);}
  const targetSelector='[data-help],button,select,input,summary,a,canvas,[data-help-title],label,output';
  function target(event){
    const node=event.target?.closest?.(targetSelector);if(!node)return null;
    if(node.dataset?.help)return node;
    if(/^(label|output)$/i.test(node.tagName||'')){const label=node.closest('label');return label?.control||label?.querySelector('input,select')||node;}
    return node;
  }
  document.addEventListener('pointerover',event=>{
    if(!enabled||event.pointerType==='touch'||event.buttons)return;const node=target(event);if(!node||node.dataset?.helpCanvas==='external')return;
    if(node===target({target:event.relatedTarget}))return;
    hide();anchor={x:event.clientX,y:event.clientY};timer=setTimeout(()=>showFor(node,anchor.x,anchor.y),420);
  });
  document.addEventListener('pointermove',event=>{anchor={x:event.clientX,y:event.clientY};});
  document.addEventListener('pointerout',event=>{if(root.contains?.(event.relatedTarget))return;const node=target(event);if(node&&node.contains?.(event.relatedTarget))return;dismiss();});
  document.addEventListener('focusin',event=>{const node=target(event);if(!node)return;const r=node.getBoundingClientRect();lastSignature='';showFor(node,r.left+Math.min(r.width/2,100),r.bottom||r.top+r.height);});
  document.addEventListener('click',hide);document.addEventListener('focusout',()=>dismiss());document.addEventListener('pointerdown',hide,true);
  document.addEventListener('keydown',event=>{if(event.key==='F1'){event.preventDefault();const node=target({target:document.activeElement});if(node){lastSignature='';const r=node.getBoundingClientRect();showFor(node,r.left,r.bottom||r.top+r.height);}return;}hide();},true);
  document.addEventListener('scroll',hide,true);globalThis.addEventListener?.('blur',hide);
  root.addEventListener('pointerenter',()=>{clearTimeout(closeTimer);clearTimeout(fadeTimer);clearTimeout(expiryTimer);root.dataset.state='visible';});root.addEventListener('pointerleave',()=>dismiss());
  const toggle=document.getElementById('show-help');if(toggle)toggle.oninput=()=>{enabled=toggle.checked;if(!enabled)hide();};
  return{show,showFor,hide,dismiss,description,structureDescription,probeDescription,annotate,get enabled(){return enabled;}};
})();
