const app=sceneSetup({target:[0,0,0],span:14,view:[.28,-1,.18]});
const colors=[0x6ea8d3,0xd98482],ventricles=[],atria=[],valves=[];
for(const [i,x]of [-2.1,2.1].entries()){
 const v=new THREE.Mesh(new THREE.SphereGeometry(1,40,32),new THREE.MeshStandardMaterial({color:colors[i],transparent:true,opacity:.65,roughness:.6}));app.scene.add(v);ventricles.push({v,x});
 const a=new THREE.Mesh(new THREE.SphereGeometry(1.2,36,24),new THREE.MeshStandardMaterial({color:colors[i],transparent:true,opacity:.6,roughness:.65}));a.position.set(x,0,2.15);app.scene.add(a);atria.push(a);
 function valve(atX,z,type){const group=new THREE.Group();group.position.set(atX,-.3,z);app.scene.add(group);const material=new THREE.MeshStandardMaterial({color:0xf7dca4,roughness:.7,side:THREE.DoubleSide});group.add(new THREE.Mesh(new THREE.TorusGeometry(.76,.07,12,48),material));const flaps=[];for(const sign of [-1,1]){const hinge=new THREE.Group();hinge.position.x=sign*.67;group.add(hinge);const flap=new THREE.Mesh(new THREE.SphereGeometry(.59,32,20),material);flap.scale.set(1,.90,.10);flap.position.x=-sign*.34;hinge.add(flap);flaps.push({hinge,sign});}valves.push({type,flaps});}
 valve(x,.85,'av');valve(x+(.85*(i===0?-1:1)),-.25,'sl');
}
let rate=72,phase=0,playing=false,last=0,animation=null;
function render(){const s=cardiacCycleWorkshop.at(phase),radius=Math.cbrt(s.volume/.95);
 for(const {v,x}of ventricles){v.scale.set(1.48*radius,1.2*radius,2.3*radius);v.position.set(x,0,.85-v.scale.z);}
 for(const a of atria)a.scale.setScalar(1-.10*s.atrial);
 for(const valve of valves)for(const {hinge,sign}of valve.flaps)hinge.rotation.y=sign*(valve.type==='av'?s.av:s.sl)*1.16;
 app.render();const phases=[0,.03,.07,.2,.38,.42,.46,.7,.88,.95,.999].map(cardiacCycleWorkshop.at);
 check([['Ningún grupo valvular abre simultáneamente',phases.every(p=>!p.av||!p.sl)],['Volumen fijo durante contracción isovolumétrica',cardiacCycleWorkshop.at(.01).volume===cardiacCycleWorkshop.at(.06).volume],['Volumen fijo durante relajación isovolumétrica',cardiacCycleWorkshop.at(.39).volume===cardiacCycleWorkshop.at(.45).volume],['Cierre del ciclo sin salto de volumen',Math.abs(cardiacCycleWorkshop.at(.99999).volume-cardiacCycleWorkshop.at(0).volume)<1e-6]]);
 status(s.name+'\nMitral y tricúspide: '+(s.av?'abiertas':'cerradas')+'\nAórtica y pulmonar: '+(s.sl?'abiertas':'cerradas')+'\nVolumen ventricular normalizado: '+s.volume.toFixed(2)+'\nFrecuencia: '+rate+' lpm');
 window.lab.snapshot=()=>({...s,rate,playing});
}
const progress=range('phase','Fase del ciclo',0,.999,.001,0,'',v=>{phase=v;render();});
range('rate','Frecuencia',40,140,1,72,' lpm',v=>{rate=v;render();});
function loop(time){if(!playing)return;if(last){phase=(phase+(time-last)/1000*rate/60)%1;progress.set(phase);}last=time;animation=requestAnimationFrame(loop);}
const play=button('Reproducir ciclo',()=>{playing=!playing;play.textContent=playing?'Pausar ciclo':'Reproducir ciclo';if(playing){last=0;animation=requestAnimationFrame(loop);}else{cancelAnimationFrame(animation);render();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)play.click();});render();finish();
