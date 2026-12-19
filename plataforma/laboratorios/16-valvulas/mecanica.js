// Kinematic leaflet bending with a fixed annular footprint and distinct valve timing.
const valveMechanics=(()=>{
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=v=>{const x=clamp(v,0,1);return x*x*(3-2*x);};
 const ramp=(p,a,b)=>smooth((p-a)/(b-a));
 function gate(p,a,b,up,down){return ramp(p,a,a+up)*(1-ramp(p,b-down,b));}
 function state(phase,ends){
  const p=((phase%1)+1)%1,{ejectionStart,systolicEnd,relaxEnd}=ends;
  function av(start,end){const g=gate(p,start,end,.035,.025),t=clamp((p-start)/(end-start),0,1),early=Math.exp(-(((t-.23)/.19)**2)),late=Math.exp(-(((t-.82)/.13)**2));return g*(.37+.63*Math.max(early,late));}
  return{mitral_valve:av(relaxEnd,1),tricuspid_valve:av(relaxEnd+.008,1),aortic_valve:gate(p,ejectionStart,systolicEnd,.025,.032),pulmonary_valve:gate(p,ejectionStart+.008,systolicEnd+.008,.028,.035)};
 }
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=a=>Math.hypot(...a);
 function prepare(rest,center,axis,radius,anchors=[],type='mitral_valve'){
  const count=rest.length/3,field=new Float32Array(count*7),semilunar=/aortic|pulmonary/.test(type);let free=0;
  for(let i=0,j=0;i<rest.length;i+=3,j+=7){
   const p=[rest[i],rest[i+1],rest[i+2]],d=sub(p,center),height=dot(d,axis),r=d.map((v,k)=>v-height*axis[k]),rho=norm(r),relative=rho/Math.max(.01,radius);
   const attach=anchors.reduce((w,a)=>Math.min(w,smooth(norm(sub(p,a))/.75)),1),weight=(1-smooth((relative-.30)/.54))*attach;
   const radialScale=relative<.03?0:Math.min(.8,relative);
   // The free margin is driven outward and downstream when open; the closed configuration
   // moves it gently inward. The outer annular footprint and explicit vessel anchors stay fixed.
   field.set([r[0],r[1],r[2],rho,weight,radialScale,weight*radius],j);free+=weight;
  }
  return{field,axis,radius,semilunar,freeWeight:free/count};
 }
 function apply(rest,out,model,opening,strength=1){
  const g=clamp(opening,0,1),{field,axis,semilunar}=model;
  const radial=semilunar?-.46+.94*g:-.35+.79*g;
  const axial=semilunar?.42*g:.60*g;
  for(let i=0,j=0;i<rest.length;i+=3,j+=7){
   const m=field[j+4]*strength,weight=field[j+6]*strength,dR=radial*m,dA=axial*weight;
   out[i]=rest[i]+field[j]*dR+axis[0]*dA;
   out[i+1]=rest[i+1]+field[j+1]*dR+axis[1]*dA;
   out[i+2]=rest[i+2]+field[j+2]*dR+axis[2]*dA;
  }
  return out;
 }
 function metrics(rest,output,model){let rimError=0,freeShift=0,radialShift=0,total=0;for(let i=0,j=0;i<rest.length;i+=3,j+=7){const dx=output[i]-rest[i],dy=output[i+1]-rest[i+1],dz=output[i+2]-rest[i+2],d=Math.hypot(dx,dy,dz),w=model.field[j+4],rho=model.field[j+3];if(w<1e-6)rimError=Math.max(rimError,d);else{freeShift=Math.max(freeShift,d);if(rho>.001){radialShift+=w*(dx*model.field[j]+dy*model.field[j+1]+dz*model.field[j+2])/rho;total+=w;}}}return{rimError,freeShift,radialShift:radialShift/Math.max(1e-10,total)};}
 return{state,prepare,apply,metrics};
})();
