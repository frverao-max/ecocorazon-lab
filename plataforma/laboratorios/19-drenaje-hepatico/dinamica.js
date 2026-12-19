'use strict';
// Cinemática docente en el marco HRA (+Y craneal). Los coeficientes son
// desplazamientos elegidos para mostrar el mecanismo, no medidas clínicas.
const hepaticMotion=(()=>{
  const H=hepaticAnatomy,M=cardiopulmonaryMotion,R=respiratoryMechanics;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const wrap=t=>t-Math.floor(t);
  const bump=(p,a,b)=>p<=a||p>=b?0:Math.sin(Math.PI*(p-a)/(b-a))**2;
  function state(cardiac,respiratory,bpm=72,heart=true,breathing=true){
    const cycle=M.cycle(heart?cardiac:0,bpm);
    const breath=breathing?R.at(respiratory):0,p=cycle.phase;
    // Modulación fásica pequeña. No convertir esta curva en Doppler o presión.
    const pulse=bump(p,.045,cycle.systolicEnd)+.60*bump(p,cycle.relaxEnd,.86)-.75*cycle.atrial;
    return {cycle,beat:cycle.shortening,atrial:cycle.atrial,breath,pulse,
      respiratory:wrap(respiratory),breathing,inspiring:wrap(respiratory)<.4};
  }
  function advance(clock,seconds){
    if(clock.heart)clock.cardiac=wrap(clock.cardiac+seconds*clock.bpm/60);
    if(clock.breathing)clock.respiratory=wrap(clock.respiratory+seconds*clock.rpm/60);
  }
  function cardiacFrame(records){
    const data=id=>records.find(m=>m.name===id).vertices;
    const center=id=>new THREE.Box3().setFromArray(data(id)).getCenter(V());
    const base=center('mitral').lerp(center('tricuspid'),.5),axis=V(1,-1,1).normalize();
    const lv=data('lv'),q=V(),apex=V();
    let best=-Infinity;
    for(let i=0;i<lv.length;i+=3){
      const d=q.fromArray(lv,i).sub(base).dot(axis);
      if(d>best){best=d;apex.fromArray(lv,i);}
    }
    return M.createFrame(apex.toArray(),base.toArray());
  }
  const segments=H.profiles.map(({path},id)=>path.slice(1).map((b,i)=>{
    const a=path[i],d=H.xyz(b).sub(H.xyz(a));
    return {a,d,r:b[3]-a[3],length2:d.lengthSq(),cava:id===0};
  }));
  // Combinar las contribuciones de los ejes próximos en las uniones. La
  // compresión de la cava es mayor en el componente anteroposterior.
  function squeeze(x,y,z){
    let sx=0,sy=0,sz=0,weight=0;
    for(const line of segments){
      let best=Infinity,px,py,pz;
      for(const {a,d,r,length2} of line){
        const dx=x-a[0],dy=y-a[1],dz=z-a[2];
        const t=Math.max(0,Math.min(1,(dx*d.x+dy*d.y+dz*d.z)/length2));
        const ax=dx-t*d.x,ay=dy-t*d.y,az=dz-t*d.z;
        const score=(ax*ax+ay*ay+az*az)/(a[3]+t*r)**2;
        if(score<best){best=score;px=ax;py=ay;pz=az;}
      }
      if(best>=3.24)continue;
      const w=(1-best/3.24)**3,main=line[0].cava;
      const factor=main?M.smooth((-y-1.1)/2.7):1;
      sx-=w*px*(main ? .15:.115)*factor;
      sy-=w*py*(main ? .34:.115)*factor;
      sz-=w*pz*(main ? .40:.115)*factor;
      weight+=w;
    }
    // Atenuar la deformación radial en la confluencia sin suavizar la malla nativa.
    const tether=1-M.smooth((Math.hypot(x+3.6,z+3.55)-2)/1.6);
    const k=(1-.58*tether)/Math.max(weight,.022);
    return V(sx*k,sy*k,sz*k);
  }
  function create(records){
    const frame=cardiacFrame(records),end=M.cycle(.37),kick=M.cycle(.94),rest=M.cycle(0);
    const origin=V(-3.25,-10.28,-2.09);
    const excursion=V(...R.point(...origin.toArray(),1,'liver')).sub(origin);
    const shift=V();
    let current=state(0,0);
    function set(next){current=next;shift.copy(excursion).multiplyScalar(next.breath);}
    // El extremo auricular hereda el movimiento del corazón. En el abdomen
    // el árbol sigue al hígado. Las ponderaciones dependen del espacio común.
    function coefficients(x,y,z){
      const point=V(x,y,z),k=M.smooth((y+5.3)/3.6);
      if(!k)return [excursion,V(),V()];
      const local=M.smooth((Math.hypot(x+3.55,z+1.6)-.85)/2.9);
      const strength=.32+.57*local;
      const moved=(phase,breath)=>V(...M.deform(x,y,z,frame,phase,breath)).sub(point);
      return [excursion.clone().lerp(moved(rest,1),k),moved(end,0).multiplyScalar(k*strength),
        moved(kick,0).multiplyScalar(k*strength)];
    }
    function prepare(vertices,venous=false){
      const base=Float32Array.from(vertices),resp=new Float32Array(base.length),beat=new Float32Array(base.length),
        atrial=new Float32Array(base.length),radial=venous?new Float32Array(base.length):null;
      for(let i=0;i<base.length;i+=3){
        const x=base[i],y=base[i+1],z=base[i+2];
        const [r,b,a]=coefficients(x,y,z);
        r.toArray(resp,i);b.toArray(beat,i);a.toArray(atrial,i);
        if(radial)squeeze(x,y,z).toArray(radial,i);
      }
      return {base,resp,beat,atrial,radial};
    }
    function apply(field,out,s=current){
      const {base,resp,beat,atrial,radial}=field;
      const {breath,beat:v,atrial:a,pulse}=s;
      const amplitude=breath+.24*pulse;
      if(radial)for(let i=0;i<out.length;i++)out[i]=base[i]+resp[i]*breath+beat[i]*v+atrial[i]*a+radial[i]*amplitude;
      else for(let i=0;i<out.length;i++)out[i]=base[i]+resp[i]*breath+beat[i]*v+atrial[i]*a;
      return out;
    }
    function forward(q){
      if(q.y<=-5.3)return q.clone().add(shift);
      const [r,b,a]=coefficients(q.x,q.y,q.z);
      return q.clone().addScaledVector(r,current.breath).addScaledVector(b,current.beat).addScaledVector(a,current.atrial);
    }
    function inverse(q){
      const v=q.clone().sub(shift);
      if(v.y> -5.3)for(let i=0;i<4;i++)v.add(q.clone().sub(forward(v)));
      return v;
    }
    return {prepare,apply,forward,inverse,set,shift,frame};
  }
  function bind(records,model,vessel,atrium,context,tissue){
    const field=create(records),targets=[];
    let phase=state(0,0);
    const dynamic={...model};
    for(const mesh of [vessel,atrium,...context]){
      const geometry=mesh.geometry,{position,normal}=geometry.attributes;
      const data=field.prepare(position.array,mesh===vessel);
      const key=mesh===vessel?'surface':mesh===atrium?'ra':null;
      if(key)dynamic[key]={...model[key],vertices:position.array};
      geometry.computeBoundingSphere();
      geometry.boundingSphere.radius+=3;
      position.setUsage(THREE.DynamicDrawUsage);
      normal.setUsage(THREE.DynamicDrawUsage);
      const sample=new Float32Array(data.base.length);
      const normals=animatedNormals.calculate(field.apply(data,sample,mesh===vessel?state(.2,.4):state(.37,0)),geometry.index.array);
      targets.push({mesh,data,normals:{rest:normal.array.slice(),closed:normal.array.slice(),opened:normals}});
    }
    function update(next,precise=false){
      phase=next;field.set(next);
      for(const mesh of tissue)mesh.position.copy(field.shift);
      for(const {mesh,data,normals} of targets){
        const g=mesh.geometry;
        const {position,normal}=g.attributes;
        field.apply(data,position.array);
        position.needsUpdate=true;
        if(precise)g.computeVertexNormals();
        else{
          animatedNormals.blend(normals,normal.array,mesh===vessel?(phase.breath+.24*phase.pulse)/1.24:phase.beat);
          normal.needsUpdate=true;
        }
      }
    }
    return {field,dynamic,update};
  }
  // Duraciones entre dos actualizaciones completas. Las pausas y los cambios
  // de plano o modalidad separan las muestras.
  function summary(intervals){
    if(!intervals.length)return null;
    const sorted=intervals.slice().sort((a,b)=>a-b),n=sorted.length;
    return {count:n,fps:1000*n/sorted.reduce((sum,t)=>sum+t,0),
      median:(sorted[(n-1)>>1]+sorted[n>>1])/2,p95:sorted[Math.ceil(.95*n)-1]};
  }
  function controls(saved,render){
    const clock={cardiac:0,respiratory:0,bpm:72,rpm:14,heart:true,breathing:true};
    let running=true,last=0,request=0,previousEnd=0,mode='',measuredAt=0;
    const intervals=[];
    if(saved){
      for(const key of ['cardiac','respiratory'])if(Number.isFinite(saved[key]))clock[key]=wrap(saved[key]);
      for(const key of ['heart','breathing'])if(typeof saved[key]==='boolean')clock[key]=saved[key];
      for(const key of ['bpm','rpm'])if(Number.isFinite(saved[key])){
        $(key).value=saved[key];clock[key]=Number($(key).value);
      }
      running=saved.running!==false;
    }
    $('breathing').checked=clock.breathing;
    $('beating').checked=clock.heart;
    $('motionPanel').hidden=false;
    function showSettings(open){
      $('motionSettings').hidden=!open;
      $('tuneMotion').setAttribute('aria-expanded',String(open));
    }
    showSettings(saved?.open===true);
    const write=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text;};
    function show(seconds=0){
      const s=state(clock.cardiac,clock.respiratory,clock.bpm,clock.heart,clock.breathing);
      const phase=respiratoryLabel(s);
      write('breathText',clock.breathing?phase+' · '+clock.rpm+' resp/min':'Respiración inactiva');
      const names={'Contracción isovolumétrica':'Contracción ventricular','Relajación isovolumétrica':'Relajación ventricular'};
      write('heartText',clock.heart?(names[s.cycle.phaseName]||s.cycle.phaseName)+' · '+clock.bpm+' lat/min':'Latido inactivo');
      if(!$('motionSettings').hidden){
        $('lungPhase').value=100*clock.respiratory;
        $('beatPhase').value=100*clock.cardiac;
        write('beatPct',Math.round(100*clock.cardiac)+' %');
        write('lungPct',Math.round(100*clock.respiratory)+' %');
      }
      render(s,running,seconds);
    }
    function clearTimings(){
      previousEnd=0;intervals.length=0;
      $('motionRate').removeAttribute('aria-label');
      $('motionRate').dataset.help='Frecuencia observada de actualización del modelo y el corte. Ajustar ciclos muestra la mediana y el P95 de los intervalos en milisegundos.';
      write('motionStats',running?'Midiendo los intervalos de actualización…':'Medición detenida junto con los ciclos.');
      write('motionRate',running?'En vivo':!clock.heart&&!clock.breathing?'Reposo':'En pausa');
    }
    function tick(now){
      if(!running||document.hidden)return;
      const elapsed=last?(now-last)/1000:0;
      if(elapsed)advance(clock,elapsed);
      last=now;
      show(elapsed);
      const end=performance.now();
      const key=$('plane').value+'/'+$('bmode').getAttribute('aria-pressed')+'/'+$('showPlane').checked;
      if(!previousEnd||key!==mode){
        clearTimings();mode=key;measuredAt=end;
      }else if(end>previousEnd)intervals.push(end-previousEnd);
      previousEnd=end;
      if(end-measuredAt>=3000&&intervals.length){
        const result=summary(intervals),decimal=n=>n.toFixed(1).replace('.',',');
        const label=decimal(result.fps)+' fps';
        const info=result.count+' intervalos · Mediana '+decimal(result.median)+' ms · P95 '+decimal(result.p95)+' ms';
        write('motionRate',label);write('motionStats',info);
        $('motionRate').setAttribute('aria-label',label+' · '+info);
        $('motionRate').dataset.help=info+'. Actualizaciones del modelo y el corte en la última muestra. El P95 indica el tiempo que no superó el 95 % de los intervalos.';
        measuredAt=end;intervals.length=0;
      }
      request=requestAnimationFrame(tick);
    }
    function setRunning(value){
      cancelAnimationFrame(request);
      running=value&&(clock.heart||clock.breathing);
      last=0;clearTimings();
      $('motionToggle').disabled=!clock.heart&&!clock.breathing;
      $('motionToggle').setAttribute('aria-pressed',String(running));
      write('motionToggle',running?'Ⅱ Pausar ciclos':'▶ Animar ciclos');
      if(running&&!document.hidden)request=requestAnimationFrame(tick);
      else show();
    }
    $('motionToggle').onclick=()=>setRunning(!running);
    $('tuneMotion').onclick=()=>{showSettings($('motionSettings').hidden);if(!running)show();};
    for(const [key,id] of [['heart','beating'],['breathing','breathing']]){
      $(id).onchange=()=>{
        const stopped=!clock.heart&&!clock.breathing;
        clock[key]=$(id).checked;
        setRunning(stopped||running);
      };
    }
    for(const key of ['bpm','rpm']){
      const out=key==='bpm'?'valueBpm':'valueRpm';
      write(out,String(clock[key]));
      $(key).oninput=()=>{
        clock[key]=Number($(key).value);write(out,String(clock[key]));
        if(!running)show();
      };
    }
    function freeze(key,t){
      if(key==='cardiac')$('beating').checked=clock.heart=true;
      else $('breathing').checked=clock.breathing=true;
      clock[key]=t;setRunning(false);
    }
    $('airIn').onclick=()=>freeze('respiratory',.4);
    $('airOut').onclick=()=>freeze('respiratory',0);
    $('atrialKick').onclick=()=>freeze('cardiac',.94);
    $('lungPhase').oninput=()=>freeze('respiratory',Number($('lungPhase').value)/100);
    $('beatPhase').oninput=()=>freeze('cardiac',Number($('beatPhase').value)/100);
    document.addEventListener('visibilitychange',()=>{
      cancelAnimationFrame(request);last=0;previousEnd=0;intervals.length=0;
      if(!document.hidden&&running)request=requestAnimationFrame(tick);
    });
    setRunning(running);
    return ()=>({...clock,running,open:!$('motionSettings').hidden});
  }
  // Intersecciones ordenadas con una línea de profundidad de la sección real.
  function column(edges,x){
    const crossings=[];
    for(const [[ax,ay],[bx,by]] of edges){
      if((ax>x)===(bx>x))continue;
      crossings.push(ay+(by-ay)*(x-ax)/(bx-ax));
    }
    return crossings.sort((a,b)=>a-b);
  }
  // El modelo de cavidad auricular es aproximado. Muestrear el mismo relleno del monitor.
  function maskColumn(mask,width,height,col,depth,blood){
    const limits=[];
    if(!mask||col<0||col>=width)return limits;
    let inside=false;
    for(let row=0;row<=height;row++){
      const on=row<height&&mask[row*width+col]===blood;
      if(on!==inside)limits.push(row*depth/height);
      inside=on;
    }
    return limits;
  }
  function traceSample(p,s,mode,mask,width,height){
    const long=mode==='sagittal';
    const x=long?2.1:0;
    const venous=column(s.vessel.edges,x);
    // La extensión externa traslada las ventanas de lectura al activar piel.
    // La compresión no las persigue, así se observa el cambio de profundidad.
    const extra=p.contact?.extension??0;
    const vein={x,lo:long?5.7+extra:0,hi:long?12+extra:p.depth,cuts:[]};
    for(let i=0;i+1<venous.length;i+=2){
      const a=venous[i],b=venous[i+1];
      if(b<=vein.lo||a>=vein.hi)continue;
      if(long){
        const mid=(Math.max(a,vein.lo)+Math.min(b,vein.hi))/2;
        const hit=hepaticSections.inspect(s,p,.5+x/p.width,mid/p.depth);
        if(hit?.branch?.id!=='ivc')continue;
      }
      vein.cuts.push(a,b);
    }
    if(!long)return {vein};
    const col=Math.floor(width*(.5-4.3/p.width));
    const atrium={x:((col+.5)/width-.5)*p.width,lo:2+extra,hi:9.6+extra,cuts:[]};
    const pool=maskColumn(mask,width,height,col,p.depth,bmodeEngine.ids.blood);
    for(let i=0;i+1<pool.length;i+=2){
      const a=pool[i],b=pool[i+1];
      if(b<=atrium.lo||a>=atrium.hi)continue;
      const mid=(Math.max(a,atrium.lo)+Math.min(b,atrium.hi))/2;
      if(hepaticSections.inspect(s,p,(col+.5)/width,mid/p.depth)?.key==='pool')atrium.cuts.push(a,b);
    }
    return {vein,atrium};
  }
  function traceStatus(sample){
    const v=sample.vein.cuts.length>0;
    if(!sample.atrium)return v?'Luz venosa':'Sin cruce venoso';
    const a=sample.atrium.cuts.length>0;
    return a&&v?'AD estimada y VCI':a?'Sin cruce de VCI':v?'Sin cruce de AD':'Sin cruce de AD ni VCI';
  }
  function respiratoryBand(state){
    return !state.breathing?'Sin respiración':state.inspiring?'Inspiración':'Espiración';
  }
  function respiratoryLabel(s){
    if(!s.breathing)return 'Sin respiración';
    if(s.respiratory===0)return 'Fin de espiración';
    if(s.respiratory===.4)return 'Fin de inspiración';
    return respiratoryBand(s);
  }
  function historyStrip(){
    const canvas=$('motionTrace'),pen=canvas.getContext('2d'),w=canvas.width;
    const offset=78,span=w-offset-4;
    const colors={'Inspiración':'#6de6cf','Espiración':'#ffc27b','Sin respiración':'#9ab3c8'};
    let key='',entries=[];
    function marker(id,gate,p){
      const el=$(id);el.hidden=!gate;
      if(!gate)return;
      el.style.left=(.5+gate.x/p.width)*100+'%';
      el.style.top=gate.lo/p.depth*100+'%';
      el.style.height=(gate.hi-gate.lo)/p.depth*100+'%';
    }
    function stripe(gate,x,width,top,fill,line){
      const height=77;
      for(let j=0;j+1<gate.cuts.length;j+=2){
        const a=gate.cuts[j],b=gate.cuts[j+1];
        const y=d=>top+height*(d-gate.lo)/(gate.hi-gate.lo);
        const start=y(Math.max(a,gate.lo)),end=y(Math.min(b,gate.hi));
        if(end<=start)continue;
        pen.fillStyle=fill;pen.fillRect(x,start,width,end-start);
        pen.fillStyle=line;
        if(a>=gate.lo)pen.fillRect(x,start-1,width,2.5);
        if(b<=gate.hi)pen.fillRect(x,end-1,width,2.5);
      }
    }
    function plot(p,s,seconds,mode,branch,enabled,phase,mask,width,height){
      const long=mode==='sagittal';
      const active=long||mode==='junction'||mode==='short'||(mode==='branch'&&H.profiles.includes(branch));
      const show=active&&enabled;
      $('tracePanel').hidden=!active;
      canvas.hidden=$('respLegend').hidden=!show;
      if(!show){entries=[];$('traceLine').hidden=$('atrialLine').hidden=true;return;}
      const next=[mode,branch?.id,p.sectorDeg,p.contact?.extension,$('tilt').value,$('slide').value].join('/');
      if(key!==next){entries=[];key=next;}
      const sample=traceSample(p,s,mode,mask,width,height);
      marker('traceLine',sample.vein,p);marker('atrialLine',sample.atrium,p);
      const band=respiratoryBand(phase),legend=$('respLegend');
      const phaseLabel=respiratoryLabel(phase);
      const arrow=phaseLabel!==band||!phase.breathing?'':phase.inspiring?' ↗':' ↘';
      const caption=phaseLabel+arrow+' · '+traceStatus(sample);
      const tone=phaseLabel==='Fin de inspiración'?'Inspiración':phaseLabel==='Fin de espiración'?'Espiración':band;
      if(legend.textContent!==caption){legend.textContent=caption;legend.style.color=colors[tone];}
      const now=seconds+(entries.at(-1)?.time??0);
      if(!seconds&&entries.length)entries.pop();
      entries.push({time:now,...sample,band,breath:phase.breath});
      while(entries.length>1&&entries[0].time<now-6)entries.shift();
      const h=long?264:176;
      if(canvas.height!==h)canvas.height=h;
      pen.fillStyle='#081420';pen.fillRect(0,0,w,h);
      const label=(text,x,y,color,font=22)=>{
        pen.font='600 '+font+'px Segoe UI';pen.fillStyle=color;pen.fillText(text,x,y);
      };
      const baseY=long?178:90;
      label('Resp.',7,53,'#cbdce7',21);
      if(long)label('AD',14,137,'#b9baff',24);
      label(long?'VCI':'Luz',12,baseY+49,'#7be3de',24);
      const bands=[];
      for(let i=0;i<entries.length;i++){
        const e=entries[i],x=offset+span*(1-(now-e.time)/6);
        const dx=i===entries.length-1?4:Math.min(span/25,1+(entries[i+1].time-e.time)*span/6);
        const color=colors[e.band];
        pen.fillStyle=color+'18';pen.fillRect(x,0,dx,h);
        if(e.band!=='Sin respiración'){
          pen.fillStyle=color;pen.fillRect(x,66-e.breath*32,dx,4);
        }
        const run=bands.at(-1);
        if(run&&run.name===e.band&&x<=run.end+1)run.end=x+dx;
        else bands.push({name:e.band,x,end:x+dx});
        if(long)stripe(e.atrium,x,dx,90,'#434270','#bdbbff');
        stripe(e.vein,x,dx,baseY,'#164960','#7be3de');
      }
      for(const b of bands){
        const title=b.name==='Inspiración'?'Insp.':b.name==='Espiración'?'Esp.':'Pausa';
        if(b.end-b.x>=56)label(title,(b.x+b.end)/2-23,24,colors[b.name],20);
      }
      pen.fillStyle='#bae0ef36';
      for(let i=0;i<6;i++)pen.fillRect(offset+span*i/6,0,1,h);
      pen.fillRect(0,81,w,1);
      if(long)pen.fillRect(0,170,w,1);
      pen.fillStyle='#d2f4ff';pen.fillRect(w-3,0,2,h);
      return sample;
    }
    return plot;
  }
  return {state,advance,create,bind,controls,column,historyStrip,summary,maskColumn,traceSample,traceStatus,respiratoryBand,respiratoryLabel};
})();
