// Screen-selectable hand controls. Camera and surface transforms are read only.
const probeMotionHandles=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),rad=n=>n*Math.PI/180;
  const palette={slide:0x42efbd,rotate:0xc27cff,tilt:0x35baff,rock:0xffb63e,press:0xff7e9d};
  const names={slide:'Slide · Deslizar',rotate:'Rotate · Rotación',tilt:'Tilt · Inclinación',rock:'Rock · Balanceo',press:'Compression · Compresión'};
  function create(scene,onChange){
    const group=new THREE.Group();scene.add(group);const handles=[];
    let hovered=null,selected=null,gesture=null,mode='slide',show=true,camera,width=1,height=1;
    function add(id,action,points,axis){
      if(points.length===2){const [a,b]=points;points=Array.from({length:17},(_,i)=>a.clone().lerp(b,i/16));}
      const node=new THREE.Group(),curve=new THREE.CatmullRomCurve3(points);
      const material=new THREE.MeshBasicMaterial({color:palette[action],transparent:true,opacity:.85,depthTest:false,depthWrite:false,toneMapped:false});
      node.add(new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(1,points.length-1),.016,6,false),material));
      const halo=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(1,points.length-1),.032,6,false),material);halo.visible=false;node.add(halo);
      for(const i of action==='slide'||action==='press'?[points.length-1]:[0,points.length-1]){
        const end=points[i],prev=points[i===0?1:points.length-2],head=new THREE.Mesh(new THREE.ConeGeometry(.07,.19,12),material);
        head.position.copy(end);head.quaternion.setFromUnitVectors(V(0,1,0),end.clone().sub(prev).normalize());node.add(head);
      }
      group.add(node);handles.push({id,action,points,axis,node,material,halo,screen:[]});
    }
    for(const [axis,d]of [[0,V(1,0,0)],[1,V(0,1,0)]])for(const sign of [-1,1])add('slide-'+axis+'-'+sign,'slide',[d.clone().multiplyScalar(.12*sign).add(V(0,0,.04)),d.clone().multiplyScalar(1.12*sign).add(V(0,0,.04))],{index:axis,sign});
    for(const action of ['rotate','tilt','rock']){
      const points=[];for(let i=0;i<=72;i++){const a=rad((action==='rotate'?-140:-65)+(action==='rotate'?280:130)*i/72),r=action==='rotate'?.83:1.24;points.push(action==='rotate'?V(Math.cos(a)*r,Math.sin(a)*r,.34):action==='tilt'?V(0,-Math.sin(a)*r,Math.cos(a)*r):V(Math.sin(a)*r,0,Math.cos(a)*r));}
      add(action,action,points,{radians:rad((action==='rotate'?280:130)/72)});
    }
    add('press','press',[V(1.25,0,1.05),V(1.25,0,.12)],null);
    function current(){return gesture?.id||hovered||selected;}
    function style(){const active=current();for(const h of handles){const focused=h.id===active;h.material.color.setHex(palette[h.action]);h.material.opacity=active?(focused?1:.12):.80;h.halo.visible=focused;h.node.renderOrder=focused?46:44;}return active;}
    function render(rig,surfaceQuaternion,surfaceScale,nextMode,visible,cam,w,h){
      mode=nextMode;show=visible;camera=cam;width=w;height=h;group.visible=visible;
      if(!visible){hovered=selected=null;gesture=null;return;}
      for(const handle of handles){
        handle.node.visible=mode==='angle'||handle.action===mode;
        const onSurface=['slide','press'].includes(handle.action);
        handle.node.position.copy(rig.position);handle.node.quaternion.copy(onSurface?surfaceQuaternion:rig.quaternion);handle.node.scale.copy(rig.scale);handle.node.updateMatrixWorld(true);
        const project=p=>{const q=p.clone().applyMatrix4(handle.node.matrixWorld).project(camera);return[(q.x+1)*width/2,(1-q.y)*height/2,q.z];};
        handle.screen=handle.points.map(project);
        if(onSurface){const origin=project(V(0,0,0)),end=project(handle.action==='press'?V(0,0,-1):handle.axis.index===0?V(1,0,0):V(0,1,0));handle.unit=[end[0]-origin[0],end[1]-origin[1]];handle.surfaceScale=surfaceScale;}
      }
      style();
    }
    function nearest(x,y,touch=false){
      if(!show)return null;let best=null,score=touch?23:13;
      for(const h of handles){if(!h.node.visible)continue;for(let i=0;i<h.screen.length-1;i++){
        const a=h.screen[i],b=h.screen[i+1];if(Math.abs(a[2])>1.1||Math.abs(b[2])>1.1)continue;
        const vx=b[0]-a[0],vy=b[1]-a[1],l=vx*vx+vy*vy;if(l<.02)continue;
        const t=Math.max(0,Math.min(1,((x-a[0])*vx+(y-a[1])*vy)/l)),distance=Math.hypot(x-a[0]-vx*t,y-a[1]-vy*t);
        if(distance<score){score=distance;best={id:h.id,action:h.action,index:i,tangent:[vx,vy],unit:h.unit,scale:h.node.scale.x,surfaceScale:h.surfaceScale,axis:h.axis};}
      }}return best;
    }
    function hover(x,y,touch=false){const next=nearest(x,y,touch)?.id||null;if(next!==hovered){hovered=next;style();onChange();}return info();}
    function begin(x,y,touch=false){const hit=nearest(x,y,touch);selected=hit?.id||null;hovered=selected;gesture=hit;style();onChange();return !!hit;}
    function movement(dx,dy){
      if(!gesture)return null;const h=gesture;
      if(h.action==='slide'||h.action==='press'){
        const [ux,uy]=h.unit||[0,0],den=ux*ux+uy*uy;if(den<.1)return{action:h.action,amount:0,axis:h.axis?.index};
        const units=(dx*ux+dy*uy)/den;
        return{action:h.action,axis:h.axis?.index,amount:h.action==='slide'?units*h.scale/Math.max(.01,h.surfaceScale):units*h.scale/.5};
      }
      const [tx,ty]=h.tangent,den=tx*tx+ty*ty;const amount=(dx*tx+dy*ty)/Math.max(.1,den)*h.axis.radians*180/Math.PI;
      return{action:h.action,amount:Math.max(-25,Math.min(25,amount))};
    }
    function end(){gesture=null;hovered=null;style();onChange();}
    function clear(){hovered=selected=gesture=null;style();onChange();}
    function info(){const h=handles.find(h=>h.id===current());return h?{id:h.id,action:h.action,name:names[h.action],color:'#'+palette[h.action].toString(16),selected:!!selected,dragging:!!gesture}:null;}
    function diagnostics(){return{mode,active:info(),handles:handles.filter(h=>show&&h.node.visible).map(h=>({id:h.id,action:h.action,opacity:h.material.opacity,points:h.screen.map(p=>p.slice(0,2)),color:'#'+h.material.color.getHexString()}))};}
    return{render,hover,begin,movement,end,clear,info,diagnostics};
  }
  return{create};
})();
