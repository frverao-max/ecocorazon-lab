// Educational continuous cardiac deformation, defined in patient cm.
const cardiopulmonaryMotion=(()=>{
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const smooth=v=>{const x=clamp(v,0,1);return x*x*(3-2*x);};
  const bump=(p,a,b)=>p<a||p>b?0:Math.sin(Math.PI*(p-a)/(b-a))**2;
  const interval=(p,a,b,edge=.025)=>smooth((p-a)/edge)*smooth((b-p)/edge);
  function cycle(phase,bpm=72){
    const p=((phase%1)+1)%1, systolicEnd=clamp(.34+.0018*(bpm-60),.30,.49),ejectionStart=.07,relaxEnd=systolicEnd+.08;
    let volume;
    if(p<ejectionStart)volume=1;
    else if(p<systolicEnd)volume=1-.58*smooth((p-ejectionStart)/(systolicEnd-ejectionStart));
    else if(p<relaxEnd)volume=.42;
    else if(p<.88)volume=.42+.46*smooth((p-relaxEnd)/(.88-relaxEnd));
    else volume=.88+.12*smooth((p-.88)/.12);
    const contraction=1-volume;
    return{phase:p,systolicEnd,relaxEnd,volume,shortening:contraction/.58,atrial:bump(p,.88,1),av:interval(p,relaxEnd,1),sl:interval(p,ejectionStart,systolicEnd),phaseName:p<ejectionStart?'Contracción isovolumétrica':p<systolicEnd?'Eyección':p<relaxEnd?'Relajación isovolumétrica':p<.88?'Llenado':'Contracción auricular'};
  }
  function respiration(phase){const p=((phase%1)+1)%1;return .5-.5*Math.cos(2*Math.PI*p);}
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const norm=a=>Math.hypot(...a);
  const scale=(a,k)=>a.map(v=>v*k);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  function createFrame(apex,base){const delta=sub(base,apex),length=norm(delta);if(length<1e-7)throw Error('Eje cardíaco degenerado');return{apex:[...apex],axis:scale(delta,1/length),length};}
  function deform(x,y,z,frame,state,breath=0,options={}){
    const {apex,axis,length}=frame,r0=x-apex[0],r1=y-apex[1],r2=z-apex[2];
    const axial=r0*axis[0]+r1*axis[1]+r2*axis[2],t=axial/length;
    const rX=r0-axial*axis[0],rY=r1-axial*axis[1],rZ=r2-axial*axis[2],radius=Math.hypot(rX,rY,rZ);
    const fade=(1-smooth((t-1.08)/.6))*smooth((t+.26)/.26)*(1-smooth((radius-7)/5));
    const s=state.shortening*(options.strength??1)*fade;
    const radial=1-.17*s*(.65+.35*Math.sin(Math.PI*clamp(t,0,1)));
    const angle=(7-12*clamp(t,0,1))*Math.PI/180*s;
    const ca=Math.cos(angle),sa=Math.sin(angle),aX=axis[1]*rZ-axis[2]*rY,aY=axis[2]*rX-axis[0]*rZ,aZ=axis[0]*rY-axis[1]*rX;
    // Apex-relative shortening and smoothly decaying motion of connected vessels.
    const axialNew=axial-.11*s*clamp(t,0,1)*length;
    const atrial=state.atrial*.05*fade*smooth((t-.82)/.3),atrialRadial=radial*(1-atrial);
    const respWeight=(1-smooth((Math.abs(t-.55)-.55)/.8))*(1-smooth((radius-8)/8));
    return[apex[0]+axis[0]*axialNew+atrialRadial*(rX*ca+aX*sa),apex[1]+axis[1]*axialNew+atrialRadial*(rY*ca+aY*sa)-.65*breath*respWeight,apex[2]+axis[2]*axialNew+atrialRadial*(rZ*ca+aZ*sa)+.14*breath*respWeight];
  }
  function deformBuffer(rest,out,frame,state,breath,options){for(let i=0;i<rest.length;i+=3){const p=deform(rest[i],rest[i+1],rest[i+2],frame,state,breath,options);out[i]=p[0];out[i+1]=p[1];out[i+2]=p[2];}return out;}
  // Opening amplitude is a schematic leaflet displacement from atlas rest shape.
  // Rim weights are zero at the footprint; the shared cardiac field still moves the ring.
  function valvePoint(point,center,axis,radius,opening,anchors=[]){
    const d=sub(point,center),h=dot(d,axis),r=sub(d,scale(axis,h)),rho=norm(r),attachment=anchors.reduce((w,a)=>Math.min(w,smooth(norm(sub(point,a))/.65)),1),weight=(1-smooth(rho/Math.max(.01,radius)))*opening*attachment;
    return point.map((v,i)=>v+axis[i]*radius*.36*weight+r[i]*.18*weight);
  }
  function vertex(buffer,index){return Array.from(buffer.subarray(index*3,index*3+3));}
  function gap(a,ai,b,bi){return norm(sub(vertex(a,ai),vertex(b,bi)));}
  function prepare(records,connections){
    const byKey=key=>records.find(r=>r.key===key),pairs=connections.pairs.map(p=>({a:byKey(p.heart.replace('VH_M_','')),b:byKey(p.vessel.replace('VH_M_','')),ai:p.heart_vertex,bi:p.vessel_vertex}));
    for(const p of pairs){p.a.anchors??=[];p.a.anchors.push(vertex(p.a.rest,p.ai));p.initialGap=gap(p.a.rest,p.ai,p.b.rest,p.bi);}
    for(const r of records.filter(r=>/valve/.test(r.key))){
      const target=r.key==='mitral_valve'?'heart_left_ventricle':r.key==='tricuspid_valve'?'heart_right_ventricle':r.key==='aortic_valve'?'ascending_aorta':'pulmonary_trunk';
      const d=sub(byKey(target).center,r.center);r.axis=scale(d,1/norm(d));r.radius=0;
      for(let i=0;i<r.rest.length;i+=3){const delta=sub(vertex(r.rest,i/3),r.center),radial=sub(delta,scale(r.axis,dot(delta,r.axis)));r.radius=Math.max(r.radius,norm(radial));}
      if(typeof valveMechanics!=='undefined')r.valveField=valveMechanics.prepare(r.rest,r.center,r.axis,r.radius,r.anchors,r.key);
    }
    return pairs;
  }
  function prepareField(rest,frame){
    const out=new Float64Array(rest.length/3*14),{apex,axis,length}=frame;
    for(let i=0,k=0;i<rest.length;i+=3,k+=14){
      const delta=[rest[i]-apex[0],rest[i+1]-apex[1],rest[i+2]-apex[2]],axial=dot(delta,axis),t=axial/length,r=sub(delta,scale(axis,axial)),radius=norm(r),a=cross(axis,r);
      const tc=clamp(t,0,1),fade=(1-smooth((t-1.08)/.6))*smooth((t+.26)/.26)*(1-smooth((radius-7)/5));
      out.set([axial,...r,...a,fade,.17*(.65+.35*Math.sin(Math.PI*tc)),(7-12*tc)*Math.PI/180,.11*tc*length,.05*fade*smooth((t-.82)/.3),(1-smooth((Math.abs(t-.55)-.55)/.8))*(1-smooth((radius-8)/8)),0],k);
    }
    return out;
  }
  function updateField(record,output,frame,state,breath,strength){
    if(!state.shortening&&!state.atrial&&!breath||strength===0&&!breath){output.set(record.rest);return output;}
    if(record.fieldFrame!==frame){record.fieldFrame=frame;record.field=prepareField(record.rest,frame);}
    const f=record.field,{apex,axis}=frame,contraction=state.shortening*strength;
    for(let i=0,k=0;i<output.length;i+=3,k+=14){
      const s=contraction*f[k+7],r=(1-f[k+8]*s)*(1-state.atrial*f[k+11]*strength),theta=f[k+9]*s,t2=theta*theta,ca=1-t2/2+t2*t2/24,sa=theta*(1-t2/6+t2*t2/120),axial=f[k]-f[k+10]*s,resp=breath*f[k+12];
      output[i]=apex[0]+axis[0]*axial+r*(f[k+1]*ca+f[k+4]*sa);
      output[i+1]=apex[1]+axis[1]*axial+r*(f[k+2]*ca+f[k+5]*sa)-.65*resp;
      output[i+2]=apex[2]+axis[2]*axial+r*(f[k+3]*ca+f[k+6]*sa)+.14*resp;
    }
    return output;
  }
  function updateRecord(record,output,frame,state,breath,options={}){
    if(!record.axis)return updateField(record,output,frame,state,breath,options.strength??1);
    if(record.valveField&&typeof valveMechanics!=='undefined'){
      const strength=options.strength??1,opening=valveMechanics.state(state.phase,{ejectionStart:.07,systolicEnd:state.systolicEnd,relaxEnd:state.relaxEnd})[record.key];
      updateField(record,output,frame,state,breath,strength);
      return valveMechanics.apply(output,output,record.valveField,opening,strength);
    }
    const opening=(/mitral|tricuspid/.test(record.key)?state.av:state.sl)*(options.strength??1);
    for(let i=0;i<record.rest.length;i+=3){const opened=valvePoint(vertex(record.rest,i/3),record.center,record.axis,record.radius,opening,record.anchors);output.set(deform(...opened,frame,state,breath,options),i);}
    return output;
  }
  return{cycle,respiration,createFrame,deform,deformBuffer,valvePoint,vertex,gap,prepare,updateRecord,smooth};
})();
