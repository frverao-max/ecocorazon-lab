// Camera presets use the patient axes; they never transform the anatomy or probe.
const anatomicalViews={
 anterior:{direction:[0,0,1],up:[0,1,0]},
 posterior:{direction:[0,0,-1],up:[0,1,0]},
 left:{direction:[1,0,0],up:[0,1,0]},
 right:{direction:[-1,0,0],up:[0,1,0]},
 superior:{direction:[0,1,0],up:[0,0,-1]},
 inferior:{direction:[0,-1,0],up:[0,0,1]}
};
function setAnatomicalView(id){
 const view=anatomicalViews[id];if(!view)return;
 cancelAnimationFrame(cameraFlight);alignSection=false;patientSupine=false;
 freeOrbit=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(vec(view.direction),V(0,0,0),vec(view.up)));
 yaw=0;pitch=0;distance=30;focus.copy(heartCenter);panModel=false;
 el('place-probe').checked=false;modelInteractionMode();el('anatomical-view').value=id;scheduleView();
}
function setFrontalView(){setAnatomicalView('anterior');}
function setSupineView(){setFrontalView();}
function drawAnatomicalCompass(activeCamera){
 const c=el('orientation-axis'),g=c.getContext('2d'),px=Math.min(devicePixelRatio,2),width=154,height=110;
 c.width=width*px;c.height=height*px;g.scale(px,px);g.clearRect(0,0,width,height);
 g.fillStyle='rgba(17,21,25,.72)';g.fillRect(0,0,width,height);g.font='10px Segoe UI';g.fillStyle='#b8c8cd';g.fillText('Ejes del paciente',9,14);
 const inverse=activeCamera.quaternion.clone().invert(),cx=69,cy=63;
 for(const [axis,label,color] of [[[1,0,0],'Izq.','#e4bd70'],[[0,1,0],'Cabeza','#a5d9b8'],[[0,0,1],'Ant.','#9dc9e0']]){
  const p=vec(axis).applyQuaternion(inverse),x=cx+p.x*37,y=cy-p.y*31;
  g.strokeStyle=color;g.fillStyle=color;g.lineWidth=1.6;g.globalAlpha=p.z<-.1?.5:1;
  g.beginPath();g.moveTo(cx,cy);g.lineTo(x,y);g.stroke();g.beginPath();g.arc(x,y,2.5,0,Math.PI*2);g.fill();
  if(Math.hypot(p.x,p.y)<.2){g.fillText(label+(p.z>0?' ⊙':' ⊗'),86,97);}
  else g.fillText(label,Math.max(4,Math.min(115,x+(p.x>=0?5:-31))),Math.max(29,Math.min(95,y+(p.y>=0?-5:13))));
 }
 g.globalAlpha=1;
}
el('anatomical-view').onchange=()=>setAnatomicalView(el('anatomical-view').value);
el('show-liver').checked=false;el('show-fan').checked=true;
el('show-liver').oninput=()=>{showPieces(frame());scheduleView();};
setFrontalView();
