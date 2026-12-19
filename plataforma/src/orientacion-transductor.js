// Patient reference chosen for this synthetic supine teaching phantom only:
// +X left, +Y head, +Z anterior. Do not apply to the unregistered photograph.
const probeOrientation=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function direction(v){
    const axes=[['Izquierda del paciente','Derecha del paciente'],['Cabeza','Pies'],['Anterior','Posterior']];
    return v.toArray().map((n,i)=>({n:Math.abs(n),name:axes[i][n>=0?0:1]})).filter(p=>p.n>.24).sort((a,b)=>b.n-a.n).map(p=>p.name).join(' + ');
  }
  function calculate(q,side='left'){
    const marked=V(-1,0,0).applyQuaternion(q),opposite=marked.clone().negate(),depth=V(0,0,-1).applyQuaternion(q);
    return{marked:direction(marked),opposite:direction(opposite),left:direction(side==='left'?marked:opposite),right:direction(side==='right'?marked:opposite),depth:direction(depth),markedVector:marked.toArray(),depthVector:depth.toArray()};
  }
  function create(stage,config,onChange,onExample){
    const state={...config},labels=[];
    for(const [id,text,position]of [['head','Cabeza',[0,5.8,.04]],['feet','Pies',[0,-5.8,.04]],['left','Izq. del paciente',[7.4,0,.04]],['right','Der. del paciente',[-7.4,0,.04]]]){
      const node=document.createElement('span');node.id='practice-patient-'+id;node.className='practice-patient-direction';node.textContent=text;node.dataset.helpTitle=text;node.dataset.help='Dirección fija del paciente acostado en este fantoma esquemático. La dirección acompaña a la superficie si la editas; no gira con la mano ni con la cámara.';stage.append(node);labels.push({node,position:V(...position)});
    }
    function updateControls(){
      el('practice-marker-size').value=state.size;el('practice-marker-size-value').textContent=state.size.toFixed(1)+'×';el('practice-marker-color').value=state.color;el('practice-screen-marker').value=state.side;el('practice-marker-teaching').checked=state.teaching;
    }
    function change(){updateControls();onChange();}
    el('practice-marker-size').oninput=()=>{state.size=Math.max(1,Math.min(4,Number(el('practice-marker-size').value)));change();};
    el('practice-marker-color').onchange=()=>{const value=el('practice-marker-color').value;if(['#ffb000','#ff4fbb','#38bfff'].includes(value))state.color=value;change();};
    el('practice-screen-marker').onchange=()=>{state.side=el('practice-screen-marker').value==='right'?'right':'left';change();};
    el('practice-marker-teaching').oninput=()=>{state.teaching=el('practice-marker-teaching').checked;change();};
    el('practice-example-transverse').onclick=()=>onExample('transverse');el('practice-example-longitudinal').onclick=()=>onExample('longitudinal');
    function place(node,p,camera,w,h){const point=p.clone().project(camera);node.hidden=point.z<-1||point.z>1||Math.abs(point.x)>1||Math.abs(point.y)>1;node.style.left=Math.max(6,Math.min(w-110,(point.x+1)*w/2))+'px';node.style.top=Math.max(6,Math.min(h-25,(1-point.y)*h/2))+'px';}
    function render(model,rig,camera,width,height,isolated,beamVisible,frame=new THREE.Matrix4(),frameRotation=new THREE.Quaternion()){
      const q=isolated?frameRotation.clone().invert().multiply(rig.quaternion):rig.quaternion,mapping=calculate(q,state.side);
      model.marker.scale.set(.75*state.size,.65*state.size,state.size);model.marker.material.color.set(state.color);
      // Highlight mode is intentionally visible through the housing for learning.
      model.marker.material.depthTest=!(state.teaching&&el('practice-annotations').checked);model.marker.renderOrder=state.teaching?40:0;
      model.edge.material.color.set(state.color);model.edge.visible=state.teaching&&beamVisible&&el('practice-annotations').checked;
      model.marker.userData.help={title:'Probe marker · Marca de orientación',text:'Identifica un lado del transductor y del haz; corresponde al indicador de la pantalla. Puede ser un relieve, una muesca (notch), un punto o una línea. Aquí está ampliada para aprender. No es el número del modelo ni el punto de apoyo.'};
      const annotations=el('practice-annotations').checked; // Physical marker only: no floating badge over the probe.
      for(const item of labels){item.node.hidden=!state.teaching||!isolated||!annotations;if(state.teaching&&isolated&&annotations)place(item.node,item.position.clone().applyMatrix4(frame),camera,width,height);}
      el('practice-orientation-map').hidden=!isolated||!state.teaching;
      el('practice-orientation-left').textContent=mapping.left;el('practice-orientation-right').textContent=mapping.right;el('practice-orientation-depth').textContent=mapping.depth;
      for(const side of ['left','right']){const n=el('practice-orientation-'+side);n.style.color=state.side===side?state.color:'#c4d5dd';n.style.borderColor=state.side===side?state.color:'#4a616e';n.dataset.marked=String(state.side===side);}
      el('practice-marker-relation').textContent='La marca apunta hacia '+mapping.marked.toLowerCase()+'. Ese lado aparece a la '+(state.side==='left'?'izquierda':'derecha')+' de la imagen.';
      return mapping;
    }
    updateControls();return{render,settings:()=>({...state}),setSide(side){state.side=side==='right'?'right':'left';change();},calculate};
  }
  return{calculate,direction,create};
})();
