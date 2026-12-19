// Contact reference in cm. Its transform is independent of the hand and camera.
const practiceSurface=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),rad=n=>n*Math.PI/180,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),wrap=n=>((n+180)%360+360)%360-180;
  function create(scene,onChange,compression){
    const fresh=prototype=>({locked:!prototype,editing:prototype,mode:prototype?'rotate':'move',position:[0,0,0],angles:[0,0,0],scale:1});
    const workspaces={practice:fresh(false),surface:fresh(true)};let workspace='practice',state=workspaces.practice;
    const group=new THREE.Group();scene.add(group);
    const pad=new THREE.Mesh(new THREE.PlaneGeometry(18,14,36,28),new THREE.MeshStandardMaterial({color:0x355b70,roughness:.9,transparent:true,opacity:.23,depthWrite:false,side:THREE.DoubleSide}));group.add(pad);
    const lines=[],gridLineX=[];for(let x=-9;x<=9;x+=2){gridLineX.push(x);for(let y=-7;y<7;y+=.5)lines.push(x,y,.02,x,y+.5,.02);}for(let y=-7;y<=7;y+=2)for(let x=-9;x<9;x+=.5)lines.push(x,y,.02,x+.5,y,.02);
    const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(lines,3));
    const grid=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:0x97bfcc,transparent:true,opacity:.58,depthWrite:false}));group.add(grid);
    const border=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([V(-9,-7,.02),V(9,-7,.02),V(9,7,.02),V(-9,7,.02)]),new THREE.LineBasicMaterial({color:0xa9c8d3,transparent:true,opacity:.85}));group.add(border);
    const axes=new THREE.AxesHelper(2.5);axes.setColors(0xff7c73,0x8bea92,0x76aaff);axes.material.toneMapped=false;axes.position.z=.06;group.add(axes);
    const centre=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),new THREE.MeshBasicMaterial({color:0xf1f7fa}));centre.position.z=.06;group.add(centre);
    function update(){
      group.position.set(...state.position);group.quaternion.setFromEuler(new THREE.Euler(...state.angles.map(rad),'XYZ'));group.scale.setScalar(state.scale);group.updateMatrixWorld(true);
      el('practice-surface-edit').textContent=state.locked?(workspace==='surface'?'Editar capa':'Editar superficie'):(workspace==='surface'?'Fijar capa':'Fijar superficie');el('practice-surface-edit').setAttribute('aria-pressed',String(!state.locked));
      el('practice-edit-probe').setAttribute('aria-pressed',String(!state.editing));el('practice-edit-surface').setAttribute('aria-pressed',String(state.editing));
      el('practice-surface-status').textContent=state.locked?(workspace==='surface'?'Plano fijo · la cámara sigue libre':'Fija · puedes mover la sonda'):state.editing?'Editando superficie · arrastra en el visor':'Libre · ajustes de superficie disponibles';
      el('practice-surface-mode').value=state.mode;el('practice-surface-mode').disabled=state.locked;
      for(const [key,values,units]of [['position',state.position,' cm'],['angle',state.angles,'°']])for(let i=0;i<3;i++){
        const id='practice-surface-'+key+'-'+i,input=el(id);input.value=values[i];input.disabled=state.locked;el(id+'-value').textContent=values[i].toFixed(1).replace('.0','')+units;
      }
      el('practice-surface-scale').value=state.scale;el('practice-surface-scale').disabled=state.locked;el('practice-surface-scale-value').textContent=state.scale.toFixed(2)+'×';
      el('practice-surface-reset').disabled=state.locked;for(const mode of ['move','rotate','scale']){const b=el('practice-surface-action-'+mode);b.disabled=state.locked;b.setAttribute('aria-pressed',String(state.mode===mode));}onChange();
    }
    function edit(value){state.editing=!!value;if(value)state.locked=false;update();}
    function reset(){Object.assign(state,fresh(workspace==='surface'));update();}
    function preparePractice(){workspaces.surface.locked=true;workspaces.surface.editing=false;workspaces.practice=structuredClone(workspaces.surface);useWorkspace('practice');return structuredClone(state);}
    function restorePractice(snapshot){workspaces.practice={...structuredClone(snapshot),locked:true,editing:false};useWorkspace('practice');}
    function useWorkspace(name){workspace=name==='surface'?'surface':'practice';state=workspaces[workspace];update();}
    el('practice-edit-probe').onclick=()=>edit(false);el('practice-edit-surface').onclick=()=>edit(true);
    el('practice-surface-edit').onclick=()=>{state.locked=!state.locked;state.editing=!state.locked;update();};
    el('practice-surface-mode').onchange=()=>{if(!state.locked){state.mode=el('practice-surface-mode').value;update();}};
    for(const key of ['position','angle'])for(let i=0;i<3;i++)el('practice-surface-'+key+'-'+i).oninput=()=>{
      if(state.locked)return;const value=Number(el('practice-surface-'+key+'-'+i).value);(key==='position'?state.position:state.angles)[i]=key==='position'?clamp(value,-8,8):wrap(value);update();
    };
    el('practice-surface-scale').oninput=()=>{if(!state.locked){state.scale=clamp(Number(el('practice-surface-scale').value),.6,1.6);update();}};
    el('practice-surface-reset').onclick=reset;
    for(const mode of ['move','rotate','scale'])el('practice-surface-action-'+mode).onclick=()=>{if(!state.locked){state.mode=mode;update();}};
    function drag(dx,dy,camera,height,zoom,override){
      if(state.locked||!state.editing)return;
      const mode=override||state.mode;
      if(mode==='move'){
        const delta=V(1,0,0).applyQuaternion(camera.quaternion).multiplyScalar(dx*20/zoom/height).add(V(0,1,0).applyQuaternion(camera.quaternion).multiplyScalar(-dy*20/zoom/height));
        state.position=state.position.map((n,i)=>clamp(n+delta.getComponent(i),-8,8));
      }else if(mode==='scale')state.scale=clamp(state.scale*Math.exp((dx-dy)*.006),.6,1.6);
      else if(mode==='rotate'){
        const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...state.angles.map(rad),'XYZ'));
        const right=V(1,0,0).applyQuaternion(camera.quaternion),up=V(0,1,0).applyQuaternion(camera.quaternion);
        q.premultiply(new THREE.Quaternion().setFromAxisAngle(up,rad(dx*.45))).premultiply(new THREE.Quaternion().setFromAxisAngle(right,rad(dy*.45))).normalize();
        const e=new THREE.Euler().setFromQuaternion(q,'XYZ');state.angles=[e.x,e.y,e.z].map(n=>wrap(n*180/Math.PI));
      }else{const axis={x:0,y:1,z:2}[mode];if(axis!==undefined)state.angles[axis]=wrap(state.angles[axis]+(dx-dy)*.55);}
      update();
    }
    function diagnostics(){const a=grid.geometry.attributes.position,steps=gridLineX.slice(1).map((x,i)=>x-gridLineX[i]);let minZ=Infinity;for(let i=0;i<a.count;i++)minZ=Math.min(minZ,a.getZ(i));return{cell:2,matrix:group.matrixWorld.elements.slice(),gridZ:a.getZ(0),minZ,gridXSteps:steps,origin:group.position.toArray(),normal:V(0,0,1).applyQuaternion(group.quaternion).toArray()};}
    function corners(){return [[-9,-7,0],[9,-7,0],[9,7,0],[-9,7,0]].map(p=>V(...p).applyMatrix4(group.matrixWorld));}
    function render(pressure,x,y,visible,showGrid,fixedBase=false,contact){
      group.visible=visible;grid.visible=showGrid;axes.visible=false;centre.visible=workspace==='surface'||fixedBase;pad.material.opacity=(workspace==='surface'||fixedBase) ? .48 : .23;
      for(const mesh of [pad,grid]){const attr=mesh.geometry.attributes.position;for(let i=0;i<attr.count;i++){const d=(attr.getX(i)-x)**2+(attr.getY(i)-y)**2;const depression=contact?.enabled?compression.indentation(contact,attr.getX(i),attr.getY(i)):Math.max(0,pressure)*.5*Math.exp(-d/3);attr.setZ(i,(mesh===grid?.02:-.01)-depression);}attr.needsUpdate=true;}
      pad.geometry.computeVertexNormals();group.updateMatrixWorld(true);
    }
    update();return{group,render,drag,edit,reset,useWorkspace,preparePractice,restorePractice,diagnostics,corners,isEditing:()=>state.editing,snapshot:()=>structuredClone(state),matrix:()=>group.matrixWorld.clone(),orientation:()=>group.quaternion.clone(),toWorld:p=>p.clone().applyMatrix4(group.matrixWorld),toLocal:p=>p.clone().applyMatrix4(group.matrixWorld.clone().invert())};
  }
  return{create};
})();
