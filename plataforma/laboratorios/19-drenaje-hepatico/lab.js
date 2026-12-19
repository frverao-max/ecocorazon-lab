'use strict';
// En el HTML publicado se reciben los mismos datos del Atlas ya empaquetados.
const embedded=typeof hepaticHost!=='undefined'?hepaticHost:null;
const liveView=embedded?null:hepaticLive.connect();

async function readAtlas(name){
  if(embedded)return thoraxBinary.read(fflate.gunzipSync(embedded.binary(name)));
  const response=await fetch('../15-registro-motores/'+name+'.bin.gz');
  if(!response.ok)throw Error('No se pudo abrir '+name);
  const bytes=new Uint8Array(await response.arrayBuffer());
  return thoraxBinary.read(fflate.gunzipSync(bytes));
}

function startLab([heart,thorax,practice]){
  const H=hepaticAnatomy;
  const model=H.load(heart,thorax);
  $('workbench').hidden=false;
  const saved=liveView?.state;
  let cursor=saved?.cursor??null,sample=null,currentSection;
  const initialCamera=saved?.camera??{target:[-3,2,-4.5],span:37,view:[-.28,-1,.17],zoom:1};
  const app=sceneSetup(initialCamera);
  // El encuadre vive en el laboratorio. El motor común mantiene la órbita y la rueda.
  const aim=V(...initialCamera.target);
  let span=initialCamera.span;
  function frameBox(box){
    box.getCenter(aim);
    const size=box.getSize(V());
    span=Math.max(size.x,size.y,size.z)*1.25;
    app.frameBox(box);
  }
  function cameraState(){
    const camera=app.camera;
    const zoom=THREE.MathUtils.clamp(span/(2*Math.min(camera.right,camera.top)),.3,6);
    return {target:aim.toArray(),view:camera.getWorldDirection(V()).negate().toArray(),span,zoom};
  }
  if(initialCamera.zoom!==1){
    // Invertir la escala exponencial de la rueda sin acumular el zoom en el tamaño base.
    app.renderer.domElement.dispatchEvent(new WheelEvent('wheel',{deltaY:-1000*Math.log(initialCamera.zoom)}));
  }
  app.renderer.setClearColor(0,0);
  const world=new THREE.Group();
  world.rotation.x=Math.PI/2;
  app.scene.add(world);
  function organ(data,color,opacity){
    const mesh=makeMesh(data.vertices,Array.from(data.indices),color,opacity);
    mesh.material.side=THREE.FrontSide;
    world.add(mesh);
    return mesh;
  }
  const liver=organ(model.liver,0xc66848,.47);
  let selection=-1,onlyVessels=false;
  const territories=couinaud.territories;
  const lobes=couinaud.build(model.liver).map(({outer,inner},i)=>{
    function makePart(data){
      const geom=new THREE.BufferGeometry();
      geom.setAttribute('position',new THREE.Float32BufferAttribute(data,3));
      geom.computeVertexNormals();
      const material=new THREE.MeshStandardMaterial({color:territories[i].color,transparent:true,
        side:THREE.DoubleSide,depthWrite:false,roughness:.84,emissive:territories[i].color,emissiveIntensity:.15});
      const part=new THREE.Mesh(geom,material);
      world.add(part);
      return part;
    }
    const surface=makePart(outer),cap=makePart(inner);
    surface.material.side=THREE.FrontSide;
    return {surface,cap};
  });
  function liverLayers(){
    const color=$('segmentLayer').checked,alpha=Number($('opacity').value)/100;
    liver.visible=!color&&!onlyVessels;
    liver.material.opacity=alpha;
    lobes.forEach(({surface,cap},i)=>{
      const chosen=selection===i;
      surface.visible=color&&!onlyVessels;
      cap.visible=color&&chosen&&!onlyVessels;
      surface.material.opacity=selection<0?alpha:chosen?Math.min(1,1.42*alpha):alpha*.11;
      cap.material.opacity=.54*alpha;
    });
  }
  liverLayers();
  const atrium=organ(model.ra,0x679ed9,.68);
  const context=heart.filter(r=>['rv','la','lv','aorta','pulmonary','svc','coronaries'].includes(r.name))
    .map(r=>organ(r,['rv','svc','pulmonary'].includes(r.name)?0x879bb6:0xc37974,.55));
  const reference=organ(model.ivc,0xffffff,.32);
  reference.material.wireframe=true;
  reference.visible=false;
  const vessel=organ(model.surface,0xffffff,1);
  const portal=organ(model.portal,0xffffff,1);
  const T=hepaticTriad;
  let picked=null;
  const picker=hepaticSelection,branchName=picker.name;
  for(const {paths:list,title:name} of picker.groups){
    const group=document.createElement('optgroup');group.label=name;
    for(const item of list)group.append(new Option(branchName(item),item.id));
    $('pathPick').append(group);
  }
  function clearPicked(){
    picked=null;$('pathPick').value='';
    $('branchPlane').disabled=true;
    if($('plane').value==='branch')$('plane').value=selection>=0?'segment':'portal';
  }
  function network(data,paths,hex){
    const mesh=organ(data,0xffffff,1),color=new THREE.Color(hex);
    const attribute=new THREE.BufferAttribute(new Float32Array(data.labels.length*3),3);
    mesh.material.vertexColors=true;
    mesh.geometry.setAttribute('color',attribute);
    mesh.highlight=(index,mode)=>{
      const targets=picked?[picked.branch]:mode==='empty'||mode==='cysticA'?paths.filter(p=>['gallbladder','cystic_superficial','cystic_deep'].includes(p.id)):
        paths.filter(p=>p.segment===index);
      const ids=new Set(targets.flatMap(picker.ancestors).map(b=>b.id));
      data.labels.forEach((label,i)=>{
        const factor=ids.size===0||ids.has(paths[label].id)?1:.09;
        attribute.setXYZ(i,color.r*factor,color.g*factor,color.b*factor);
      });
      attribute.needsUpdate=true;
    };
    return mesh;
  }
  const artery=network(model.artery,T.arteries,0xff5141);
  const bile=network(model.bile,T.biliary,0xffd133);
  const movement=hepaticMotion.bind(heart,model,vessel,atrium,context,
    [liver,portal,artery,bile,...lobes.flatMap(l=>[l.surface,l.cap])]);
  const field=movement.field;
  let moving=false,beamPhase=0,cycleState=hepaticMotion.state(0,0);
  const layers={out:'outflowLayer',in:'portalLayer',arterial:'arteryLayer',ducts:'bileLayer',empty:'bileLayer',cysticA:'arteryLayer',circuit:'outflowLayer'};
  const inCircuit=()=>$('routeMode').value==='circuit';
  const flowSteps=Array.from($('flowSteps').children);
  const portalColor=new THREE.Color('#adff68');
  const inflowColors=new THREE.BufferAttribute(new Float32Array(model.portal.labels.length*3),3);
  portal.material.vertexColors=true;
  portal.geometry.setAttribute('color',inflowColors);
  vessel.material.vertexColors=true;
  const colors=new THREE.BufferAttribute(new Float32Array(model.surface.labels.length*3),3);
  vessel.geometry.setAttribute('color',colors);
  const palette=[H.cava,...H.branches].map(p=>new THREE.Color(p.color));
  function paint(active){
    const marked=picked?new Set(picker.ancestors(picked.branch)):null;
    artery.highlight(selection,$('routeMode').value);
    bile.highlight(selection,$('routeMode').value);
    const supply=new Set();
    let branch=H.trees.portal.find(item=>item.segment===selection);
    while(branch){
      supply.add(branch.id);
      branch=H.trees.portal.find(item=>item.id===branch.parent);
    }
    const drainage=H.trees.outflow.filter(item=>item.segment===selection).map(item=>item.owner);
    model.portal.labels.forEach((id,i)=>{
      const full=marked?marked.has(H.trees.portal[id]):selection<0||supply.has(H.trees.portal[id].id);
      const factor=full?1:.095;
      inflowColors.setXYZ(i,portalColor.r*factor,portalColor.g*factor,portalColor.b*factor);
    });
    inflowColors.needsUpdate=true;
    model.surface.labels.forEach((id,i)=>{
      const path=H.profiles[model.surface.paths[i]];
      const inTerritory=path.segment==null ? (!id||drainage.includes(id)) : path.segment===selection;
      const factor=marked?(marked.has(path)?1:.13):selection>=0&&!inTerritory ? .09 : (active && id && id!==active) ? .17 : 1;
      const color=palette[id];
      colors.setXYZ(i,color.r*factor,color.g*factor,color.b*factor);
    });
    colors.needsUpdate=true;
    app.render();
  }
  paint(0);
  $('loading').hidden=true;
  $('checks').textContent='Cuatro redes independientes · '+[model.checks,model.portalChecks,model.arteryChecks,model.bileChecks].reduce((n,c)=>n+c.errors,0)+' aristas inválidas. Separación VCI–AD de '+model.gap.toFixed(3)+' mm entre los dos vértices de referencia.';
  $('opacity').oninput=()=>{
    liverLayers();
    $('percent').value=$('opacity').value+' %';
    app.render();
  };
  function updateLayers(){
    const guided=inCircuit();
    $('flowGuide').hidden=!guided;
    $('circuitView').setAttribute('aria-pressed',String(guided));
    context.forEach(m=>m.material.opacity=guided ? .42 : .55);
    portal.visible=$('portalLayer').checked;
    vessel.visible=$('outflowLayer').checked;
    artery.visible=$('arteryLayer').checked;
    bile.visible=$('bileLayer').checked;
    atrium.visible=!onlyVessels;
    context.forEach(m=>m.visible=!onlyVessels&&$('heart').checked);
    $('vesselsOnly').setAttribute('aria-pressed',String(onlyVessels));
    liverLayers();
    const visible=guided?(portal.visible||artery.visible||vessel.visible):$(layers[$('routeMode').value]).checked;
    $('play').disabled=$('progress').disabled=!visible;
    if(!visible)pause();
    app.render();
  }
  for(const id of new Set(['heart',...Object.values(layers)]))$(id).onchange=updateLayers;
  $('vesselsOnly').onclick=()=>{onlyVessels=!onlyVessels;updateLayers();};
  $('native').onchange=()=>{reference.visible=$('native').checked;app.render();};
  function overview(direction){
    frameBox(new THREE.Box3(V(-16,-10,-19.3),V(10,14,10.3)));
    app.view(direction);
  }
  $('front').onclick=()=>overview([0,-1,0]);
  $('back').onclick=()=>overview([0,1,0]);
  $('liverView').onclick=()=>{
    frameBox(new THREE.Box3(V(-14.3,-9,-20.8),V(7.7,13,1.2)));
    app.view([-.18,-1,-.24]);
  };
  $('focus').onclick=()=>frameBox(new THREE.Box3(V(-10,-3,-11),V(2,9,1)));
  $('reset').onclick=()=>{
    if(embedded)return embedded.reset();
    const url=new URL(location.href);
    if(!url.searchParams.has('cava'))return location.reload();
    url.searchParams.delete('cava');
    url.searchParams.delete('sector');
    location.replace(url);
  };
  const overlay=$('labels'), pen=overlay.getContext('2d');
  const routes=H.trees.outflow.map(branch=>{
    const {path,join}=hepaticTrees.venousRoute(branch,H.cava,H.branches);
    return {branch,points:path.map(H.xyz),join};
  });
  const supplyRoutes=H.trees.portal.filter(b=>b.segment!=null).map(branch=>({
    branch,points:hepaticTrees.portalRoute(H.trees.portal,branch).map(H.xyz),join:H.trees.portal[0].path.length-1
  }));
  function journey(branch){
    const points=T.route(branch).map(H.xyz);
    const key=branch.id==='gallbladder'?'cystic':T.biliary.includes(branch)?'chd':
      branch.id.startsWith('cystic_')?'cystic_artery':'hepatic_proper';
    const target=H.xyz(T.byId(key).path.at(-1));
    const join=points.findIndex(p=>p.distanceTo(target)<1e-6);
    return {branch,points,join};
  }
  const journeys={out:routes,in:supplyRoutes,
    arterial:T.arteries.filter(b=>b.segment!=null).map(journey),
    ducts:T.biliary.filter(b=>b.segment!=null).map(journey),
    empty:[journey(T.byId('gallbladder'))],
    cysticA:['cystic_superficial','cystic_deep'].map(id=>journey(T.byId(id)))};
  let active=0,playing=false,startTime,animation;
  const branches=$('branches');
  for(const [index,b] of [{name:'Todas'},...H.branches].entries()){
    const option=document.createElement('button');
    option.textContent=b.name;
    option.dataset.help=index?'Destacar la suprahepática '+b.name.toLowerCase()+' y seguir su unión con la cava.':'Ver las tres rutas de drenaje simultáneamente.';
    if(index)option.style.setProperty('--branch',b.color);
    option.setAttribute('aria-pressed',String(index===0));
    option.onclick=()=>{
      resetProgress();
      $('routeMode').value='out';
      if(selection>=0||picked){selection=-1;selectTerritory();}
      $('outflowLayer').checked=true;updateLayers();
      active=index;
      Array.from(branches.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)));
      paint(index);
    };
    branches.append(option);
  }
  function project(p,followsLiver=false){
    const point=followsLiver?H.xyz(p).add(field.shift):field.forward(H.xyz(p));
    return app.screen(point.applyMatrix4(world.matrixWorld));
  }
  function drawCircuit(frame,markers){
    const projectPoint=p=>app.screen((frame.index===0?p.clone().add(field.shift):field.forward(p)).applyMatrix4(world.matrixWorld));
    pen.save();
    pen.lineCap='round';pen.lineJoin='round';
    if(!markers){
      // Superposición de ejes proyectados. Cada tramo compartido se pinta una sola vez.
      const drawn=new Set();
      for(const {layer,color,line} of frame.paths){
        if(!$(layer).checked)continue;
        pen.strokeStyle=color;pen.lineWidth=2.4;pen.globalAlpha=.92;
        pen.beginPath();
        let previous;
        for(const node of line.nodes){
          const point=projectPoint(node);
          if(previous){
            const key=previous.join(',')+'|'+point.join(',');
            if(!drawn.has(key)){
              drawn.add(key);
              pen.moveTo(previous[0],previous[1]);pen.lineTo(point[0],point[1]);
            }
          }
          previous=point;
        }
        pen.stroke();
      }
    }else{
      const seen=[];
      for(const {route,point} of frame.marks){
        if(!$(route.layer).checked)continue;
        const [x,y]=projectPoint(point);
        if(seen.some(([a,b])=>Math.hypot(x-a,y-b)<5))continue;
        seen.push([x,y]);
        pen.shadowColor=route.color;pen.shadowBlur=10;
        pen.fillStyle=route.color;pen.strokeStyle='#0a1826';pen.lineWidth=1.6;
        pen.beginPath();pen.arc(x,y,5.5,0,2*Math.PI);pen.fill();pen.stroke();
        pen.fillStyle='#fff';pen.beginPath();pen.arc(x,y,2.6,0,2*Math.PI);pen.fill();
      }
    }
    pen.restore();
  }
  const badges=[],cameraControls=document.querySelector('.camera');
  function guideMark(c,x,y,marker,r){
    c.save();c.translate(x,y);
    c.fillStyle=marker?'#64caff':'#ffca68';c.strokeStyle='#081522';c.lineWidth=2;
    c.beginPath();
    if(marker)c.arc(0,0,r,0,Math.PI*2);
    else{c.moveTo(0,-r);c.lineTo(r,0);c.lineTo(0,r);c.lineTo(-r,0);c.closePath();}
    c.fill();c.stroke();c.restore();
  }
  function depthArrow(c,x,y,a,b){
    const len=Math.hypot(a-x,b-y);
    if(len<6)return;
    c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x));
    c.beginPath();c.moveTo(0,0);c.lineTo(len,0);
    c.moveTo(len-7,-5);c.lineTo(len,0);c.lineTo(len-7,5);
    c.lineJoin='round';c.lineCap='round';
    c.strokeStyle='#07151d';c.lineWidth=5;c.stroke();
    c.strokeStyle='#8dfbeb';c.lineWidth=2.6;c.stroke();c.restore();
  }
  function drawOverlay(){
    badges.length=0;
    const w=overlay.clientWidth,h=overlay.clientHeight,ratio=Math.min(2,devicePixelRatio);
    if(!w||!h)return;
    if(overlay.width!==Math.round(w*ratio)||overlay.height!==Math.round(h*ratio)){
      overlay.width=Math.round(w*ratio);overlay.height=Math.round(h*ratio);
    }
    pen.setTransform(ratio,0,0,ratio,0,0);
    pen.clearRect(0,0,w,h);
    const guide=currentSection?.pose;
    const pins=[];
    if(guide){
      const projectGuide=v=>app.screen(v.clone().applyMatrix4(world.matrixWorld));
      const [a,b]=projectGuide(guide.face);
      const [c,d]=projectGuide(currentSection.p.point(0,currentSection.p.depth*.19));
      if($('showBeam').checked)depthArrow(pen,a,b,c,d);
      if(currentSection.p.sectorDeg){
        pins.push({x:a,y:b});
        pen.save();
        pen.beginPath();pen.arc(a,b,7,0,2*Math.PI);
        pen.fillStyle='#09212c';pen.fill();pen.strokeStyle='#62ffe3';pen.lineWidth=2;pen.stroke();
        pen.beginPath();pen.arc(a,b,2.6,0,2*Math.PI);pen.fillStyle='#e9fffb';pen.fill();
        pen.restore();
      }
      [guide.nearLeft,guide.nearRight].forEach((q,i)=>{
        const [x,y]=projectGuide(q);pins.push({x,y});
        guideMark(pen,x,y,i===0,6);
      });
    }
    const tight=w<535;
    const mode=$('routeMode').value;
    const guided=mode==='circuit'?hepaticCircuit.frame(selection,+$('progress').value/100):null;
    const supplying=mode==='in'||guided?.index===0,draining=mode==='out'||guided?.index>=2;
    if(guided)drawCircuit(guided,false);
    const left=project(H.branches[0].path[4])[0]<project(H.branches[2].path[2])[0] ? -1 : 1;
    const tags=[];
    if(draining&&atrium.visible)tags.push([tight?'AD':'Aurícula derecha',[-4.6,0,.5],'#adceff',left,-34]);
    if(draining&&vessel.visible)tags.push([tight?'VCI':'Cava inferior',H.cava.path[4],H.cava.color,-left,guide&&$('plane').value==='sagittal'?-66:-28]);
    if(portal.visible&&mode!=='empty'&&mode!=='cysticA'&&(!guided||supplying))tags.push(['Vena porta',H.trees.portal[0].path[2],'#bcff83',-left,20]);
    function tag(id,node,side,dy,label){
      const item=T.byId(id),isBile=T.biliary.includes(item);
      if((isBile?bile:artery).visible)tags.push([label||T.labels[id],item.path.at(node),isBile?'#ffdd70':'#ff9084',side,dy]);
    }
    if(mode==='arterial'){
      tag('ha_r',3,left,-85);tag('ha_l',2,-left,-92);
      tag('hepatic_proper',2,-left,-37);tag('hepatic_common',1,-left,44);
      tag('gastroduodenal',2,-left,78);tag('cystic_artery',1,left,-17);
    }else if(mode==='ducts'){
      tag('rhd',1,left,-69);tag('lhd',2,-left,-85);
      tag('chd',1,-left,-34);tag('cystic',2,left,4);
    }else if(mode==='empty'||mode==='cysticA'){
      tag('gallbladder',1,left,-40,'Cuello');tag('gallbladder',4,left,5,'Cuerpo');
      tag('gallbladder',-1,left,36,'Fondo');tag('cystic',2,-left,-49);
      tag('chd',1,-left,-80);tag('cystic_artery',1,left,-82);
      if(mode==='cysticA'){tag('cystic_deep',2,-left,50);tag('cystic_superficial',3,-left,85);}
    }
    if(!['empty','cysticA'].includes(mode))tag('gallbladder',5,left,50);
    if(mode!=='arterial'&&mode!=='cysticA')tag('cbd',2,-left,52);
    if(supplying||draining&&!guided)tag('hepatic_proper',2,-left,-13);
    if(guided&&draining&&vessel.visible&&(selection<0||selection===0))tags.push(['Vena corta',H.trees.outflow.find(b=>b.id==='v1').path[1],H.cava.color,left,41]);
    if(supplying&&portal.visible){
      const side=selection<0?'both':selection<5?'left':'right';
      for(const [id,name,sgn,dy] of [['rpv','Porta derecha',left,-68],['rpv_ant','R. anterior',left,-26],
        ['rpv_post','R. posterior',left,42],['lpv','Porta izquierda',-left,-65]]){
        if((side==='left'&&id!=='lpv')||(side==='right'&&id==='lpv'))continue;
        tags.push([name,H.trees.portal.find(b=>b.id===id).path.at(-1),'#c5ff92',sgn,dy]);
      }
    }
    H.branches.forEach((b,i)=>{
      if(draining&&vessel.visible&&(!active||active===i+1)&&(selection<0||H.trees.outflow.some(p=>p.segment===selection&&p.owner===i+1)))
        tags.push([(tight?'V. ':'V. hepática ')+b.name.toLowerCase(),b.path[i===0?4:2],b.color,i<2?left:-left,i===0?-22:36]);
    });
    if(picked){
      tags.length=0;
      const {mode,color}=picker.groupOf(picked.branch);
      if($(layers[mode]).checked){
        tags.push([branchName(picked.branch),picked.center,color,left,-39]);
        const parent=picker.byId(picked.branch.parent);
        if(parent)tags.push([branchName(parent),parent.path[picked.branch.node],color,-left,34]);
      }
    }
    if($('names').checked){
      const limit=cameraControls.offsetTop+cameraControls.offsetHeight+16;
      if($('segmentLayer').checked && liver.material.opacity>0 && !onlyVessels){
        const shown=[];
        pen.font='bold 12px Segoe UI';pen.textBaseline='middle';pen.textAlign='center';
        for(const t of territories){
          if(selection>=0&&selection!==t.id)continue;
          const anterior=app.camera.position.y<0;
          if(selection<0 && (anterior?[0,6,7]:[3,4,5,8]).includes(t.id))continue;
          const [x,y]=project(t.center,true);
          if(x<18||x>w-18||y<limit||y>h-37)continue;
          if(shown.some(p=>Math.abs(p[0]-x)<31&&Math.abs(p[1]-y)<21)||pins.some(p=>Math.abs(p.x-x)<26&&Math.abs(p.y-y)<20))continue;
          shown.push([x,y]);
          badges.push({x,y,id:t.id});
        }
        pen.textAlign='left';
      }
      pen.font='600 '+(tight?11:13)+'px Segoe UI, sans-serif';
      pen.textBaseline='middle';
      const entries=tags.map(([text,p,color,side,dy])=>{
        const [x,y]=project(p);
        return {text,x,y,color,side,dy,length:pen.measureText(text).width+16};
      });
      const reserved=[...badges,...pins];
      if(sample)reserved.push(markerPosition());
      const arranged=picker.arrange(entries,reserved,w,h,limit);
      for(const {item:{x,y,color},y:top,end} of arranged){
        pen.strokeStyle=color;pen.lineWidth=1;
        pen.beginPath();pen.moveTo(x,y);pen.lineTo((x+end)/2,top);pen.lineTo(end,top);pen.stroke();
        pen.fillStyle=color;pen.beginPath();pen.arc(x,y,2.7,0,Math.PI*2);pen.fill();
      }
      pen.textAlign='left';
      for(const {item:{text,color},left,y:top,length} of arranged){
        pen.fillStyle='#08131fe6';pen.beginPath();pen.roundRect(left,top-12,length,24,6);pen.fill();
        pen.fillStyle=color;pen.fillText(text,left+8,top,length-16);
      }
      pen.font='bold 12px Segoe UI';pen.textAlign='center';
      for(const {x,y,id} of badges){
        const t=territories[id];
        pen.fillStyle='#0b1626f2';pen.strokeStyle=t.color;pen.lineWidth=1;
        pen.beginPath();pen.roundRect(x-15,y-10,30,20,7);pen.fill();pen.stroke();
        pen.fillStyle=t.color;pen.fillText(t.name,x,y);
      }
      pen.textAlign='left';
    }
    function markerPosition(){
      const [x,y]=app.screen(sample.point.clone().applyMatrix4(world.matrixWorld));
      return {x,y};
    }
    if(sample){
      const {x,y}=markerPosition();
      pen.save();pen.translate(x,y);
      pen.beginPath();pen.arc(0,0,9,0,2*Math.PI);
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        pen.moveTo(6*dx,6*dy);pen.lineTo(14*dx,14*dy);
      }
      pen.lineWidth=4;pen.strokeStyle='#062732';pen.stroke();
      pen.lineWidth=2;pen.strokeStyle='#77fff1';pen.stroke();
      pen.fillStyle='white';pen.beginPath();pen.arc(0,0,1.6,0,2*Math.PI);pen.fill();
      pen.restore();
    }
    if(guided){
      if($('flowNote').textContent!==guided.caption||$('location').value!==guided.stage.title){
        $('flowNote').textContent=guided.caption;
        flowSteps.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===guided.index)));
        $('location').value=guided.stage.title;
      }
      drawCircuit(guided,true);
      return;
    }
    const t=+$('progress').value/100;
    $('location').value=supplying?(t<.36?'Vena porta':t<.72?'Ramas portales':territories[selection]?.supply||'Pedículos'):
      (t>=.94?'Aurícula derecha':t>=.56?'Cava inferior':selection===0?'Vena corta':'Suprahepáticas');
    const split=supplying ? .36 : mode==='arterial' ? .42 : mode==='cysticA' ? .65 : .56;
    if(mode==='arterial')$('location').value=t<.2?'Hepática común':t<split?'Hepática propia':'Segmentarias';
    if(mode==='ducts')$('location').value=t<split?'Vías biliares':t<.75?'Hepático común':'Colédoco';
    if(mode==='empty')$('location').value=t<split?'Vesícula':t<.75?'Conducto cístico':'Colédoco';
    if(mode==='cysticA')$('location').value=t<split?'Aporte arterial':'Ramas císticas';
    if(picked)$('location').value={ducts:'Hacia colédoco',arterial:'Aporte arterial',in:'Aporte portal',out:'Hacia la AD'}[mode];
    if(!$(layers[mode]).checked||t===0&&!playing)return;
    (picked?[picked]:journeys[mode]).forEach(({branch,points,join})=>{
      if(selection>=0&&branch.segment!=null&&branch.segment!==selection)return;
      if(draining&&active&&active!==branch.owner)return;
      const start=t<split?0:join, end=t<split?join:points.length-1;
      const section=t<split?t/split:(t-split)/(1-split);
      const along=start+section*(end-start);
      const prev=Math.min(end-1,Math.floor(along));
      const pos=points[prev].clone().lerp(points[prev+1],along-prev);
      const [x,y]=app.screen((draining?field.forward(pos):pos.add(field.shift)).applyMatrix4(world.matrixWorld));
      pen.shadowBlur=12;pen.shadowColor=picked?picker.groupOf(branch).color:supplying?'#adff68':draining?palette[branch.owner].getStyle():T.biliary.includes(branch)?'#ffdc64':'#ff7060';pen.fillStyle='white';
      pen.strokeStyle='#123252';pen.lineWidth=2;pen.beginPath();pen.arc(x,y,5,0,Math.PI*2);pen.fill();pen.stroke();pen.shadowBlur=0;
    });
  }
  app.scene.onAfterRender=drawOverlay;
  function pause(){
    playing=false;
    cancelAnimationFrame(animation);
    $('play').textContent='▶ Recorrer';
  }
  function resetProgress(){
    pause();$('progress').value=0;
  }
  $('routeMode').onchange=()=>{
    resetProgress();
    const mode=$('routeMode').value;
    if(mode==='circuit'){openCircuit();return;}
    $(layers[mode]).checked=true;
    if(['empty','cysticA'].includes(mode)){
      selection=-1;selectTerritory();$('plane').value='vesicle';display();
    }else if(picked)selectTerritory();
    paint(active);updateLayers();
  };
  function followStep(force=false){
    if(!inCircuit())return false;
    const frame=hepaticCircuit.frame(selection,+$('progress').value/100);
    if(!force&&flowSteps[frame.index].getAttribute('aria-pressed')==='true')return false;
    $('plane').value=frame.plane;
    $('slide').value=$('tilt').value=0;
    display();
    return true;
  }
  const msPerPercent=()=>inCircuit()?155:77;
  function advance(now){
    if(!playing)return;
    const next=Math.min(100,(now-startTime)/msPerPercent());
    $('progress').value=next;
    if(!followStep())drawOverlay();
    if(next>=100)pause();
    else animation=requestAnimationFrame(advance);
  }
  $('progress').oninput=()=>{pause();if(!followStep())drawOverlay();};
  $('play').onclick=()=>{
    if(playing){pause();return;}
    if(+$('progress').value===100)$('progress').value=0;
    playing=true;startTime=performance.now()-msPerPercent()*Number($('progress').value);$('play').textContent='Ⅱ Pausar';
    animation=requestAnimationFrame(advance);
  };
  app.render();
  const canvas=$('section'),ctx=canvas.getContext('2d',{willReadFrequently:true});
  const preview=document.createElement('canvas');
  preview.width=264;preview.height=180;
  const previewCtx=preview.getContext('2d');
  const frames=new Map();
  function frameFor(scan){
    const key=scan.width+'x'+scan.height;
    let frame=frames.get(key);
    if(!frame){
      frame=ctx.createImageData(scan.width,scan.height);
      frames.set(key,frame);
    }
    frame.data.set(scan.pixels);
    return frame;
  }
  const sectorDemo=embedded?embedded.demo:new URLSearchParams(location.search).has('sector');
  let bmode=sectorDemo;
  $('bmode').setAttribute('aria-pressed',String(bmode));
  $('sectorProbe').checked=saved?.sectorProbe!==false;
  const mark=$('sampleMark'),readout=$('sampleInfo'),locate=$('locate');
  const emptyReadout=readout.textContent;
  const cm=n=>(Math.abs(n)<.005?0:n).toFixed(2).replace('.',',');
  function sampleSection(){
    sample=cursor?hepaticSections.inspect(currentSection.s,currentSection.p,...cursor):null;
    if(mark.hidden!==!sample)mark.hidden=!sample;
    const pressed=String(!!cursor),caption=cursor?'Quitar':'Localizar';
    if(locate.getAttribute('aria-pressed')!==pressed)locate.setAttribute('aria-pressed',pressed);
    if(locate.textContent!==caption)locate.textContent=caption;
    if(!sample){
      const text=cursor?'Fuera del haz · elige un punto del abanico.':emptyReadout;
      if(readout.textContent!==text)readout.textContent=text;
      return;
    }
    mark.style.left=cursor[0]*100+'%';
    mark.style.top=cursor[1]*100+'%';
    const label=sample.branch?branchName(sample.branch):sample.key==='liver'?'Hígado · '+territories[sample.segment].name:
      {skin:'Piel simulada',ra:'Pared auricular derecha',pool:'Cavidad AD estimada',background:'Fondo del modelo'}[sample.key];
    const distance=currentSection.p.sectorDeg?'Radio '+cm(Math.hypot(sample.x,sample.y)):'Prof. '+cm(sample.y);
    const text=label+'\nLat. '+cm(sample.x)+' cm · '+distance+' cm';
    if(readout.textContent!==text)readout.textContent=text;
  }
  function moveCursor(coords){
    cursor=coords?.map(n=>Math.min(1,Math.max(0,n)))??null;
    sampleSection();drawOverlay();
  }
  locate.onclick=()=>{
    if(cursor)moveCursor(null);
    else{moveCursor([.5,.5]);canvas.focus({preventScroll:true});}
  };
  picker.tapHandler(canvas,(x,y,rect)=>moveCursor([x/rect.width,y/rect.height]));
  canvas.addEventListener('keydown',e=>{
    const offsets={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(e.key==='Escape'){moveCursor(null);return;}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();moveCursor([.5,.5]);return;}
    if(!Object.hasOwn(offsets,e.key))return;
    e.preventDefault();
    const [dx,dy]=offsets[e.key],[u,v]=cursor??[.5,.5],step=e.shiftKey?10:1;
    moveCursor([u+step*dx/canvas.width,v+step*dy/canvas.height]);
  });
  const probeSpec=practice.probes.find(spec=>spec.id==='linear');
  const sectorSpec=practice.probes.find(spec=>spec.id==='sector-adult');
  function guideProbe(spec){
    const model=probeModels.build(spec);
    // La lámina del corte ya es el campo acústico de esta ventana.
    model.beam.visible=false;
    model.marker.material.color.set(0x168bff);
    return model.group;
  }
  const linear=guideProbe(probeSpec),sector=guideProbe(sectorSpec);
  const skin=hepaticSkin.create(model,heart,thorax,practice),skinView=hepaticSkin.build();
  $('skinOn').checked=saved?.skinOn!==false;
  $('skinLoad').value=Number.isFinite(saved?.skinLoad)?saved.skinLoad:(sectorDemo?60:0);
  let displayedContact=null;
  function showContact(p){
    const c=p.contact;
    if($('contactBar').hidden!==!p.sectorDeg)$('contactBar').hidden=!p.sectorDeg;
    if(displayedContact===c)return;
    displayedContact=c;
    skinView.update(c);
    $('contactBar').classList.toggle('inactive',!c);
    $('skinDepth').value=c?(10*c.drop).toFixed(1).replace('.',',')+' mm':'Vista de detalle';
    if(!c)return;
    const percent=Math.round(c.load*100)+' %';
    $('skinValue').value=percent;
    $('skinLoad').setAttribute('aria-valuetext',percent+' · '+$('skinDepth').value+' de hundimiento');
    hepaticSkin.drawProfile($('skinProfile'),c);
  }
  const cutImage=document.createElement('canvas');
  cutImage.width=canvas.width;cutImage.height=canvas.height;
  const cutCtx=cutImage.getContext('2d');
  const mapTexture=new THREE.CanvasTexture(cutImage);
  mapTexture.colorSpace=THREE.SRGBColorSpace;
  mapTexture.flipY=false;mapTexture.generateMipmaps=false;mapTexture.minFilter=THREE.LinearFilter;

  // Construir una sola vez la misma apertura que recibe el trazador de rayos.
  const fan=new Path2D(),fanOutside=new Path2D(),rays=new Path2D();
  const midX=canvas.width/2,radius=canvas.height,halfAngle=sectorSpec.sector*Math.PI/360;
  const fromAngle=Math.PI/2-halfAngle,toAngle=Math.PI/2+halfAngle;
  fan.moveTo(midX,0);fan.arc(midX,0,radius,fromAngle,toAngle);fan.closePath();
  fanOutside.rect(0,0,canvas.width,radius);fanOutside.addPath(fan);
  for(let i=-4;i<=4;i++){
    const a=i*halfAngle/5;
    rays.moveTo(midX,0);rays.lineTo(midX+Math.sin(a)*radius,Math.cos(a)*radius);
  }
  function pulseArc(y,from,to,color,direction){
    const tail=Math.max(0,Math.min(radius,y-direction*24));
    if(tail!==y){
      const glow=ctx.createRadialGradient(midX,0,tail,midX,0,y);
      glow.addColorStop(0,color+'00');glow.addColorStop(1,color+'48');
      ctx.beginPath();ctx.arc(midX,0,y,from,to);ctx.arc(midX,0,tail,to,from,true);
      ctx.closePath();ctx.fillStyle=glow;ctx.fill();
    }
    ctx.beginPath();ctx.arc(midX,0,y,from,to);
    ctx.strokeStyle=color;ctx.lineWidth=2.4;ctx.stroke();
  }
  function capturePlane(p,s){
    if(p.sectorDeg){
      // putImageData ignora clip(). Quitar el exterior también en mapa anatómico.
      ctx.fillStyle='#050d16';ctx.fill(fanOutside,'evenodd');
      ctx.strokeStyle='#47827e';ctx.lineWidth=1.6;ctx.stroke(fan);
    }
    if(!$('showPlane').checked)return;
    const beamOn=$('showBeam').checked;
    if($('beamInfo').hidden===beamOn)$('beamInfo').hidden=!beamOn;
    if(beamOn){
      const {hit,outgoing,echo}=hepaticSections.beamPath(p,s,beamPhase);
      const info=hit?'↑ Eco axial · '+cutNames[hit.key]+' · '+cm(hit.depth)+' cm':'Sin borde en el eje';
      if($('echoInfo').textContent!==info)$('echoInfo').textContent=info;
      const mid=midX,h=radius;
      ctx.save();
      if(p.sectorDeg){
        ctx.clip(fan);
        ctx.strokeStyle='#8ffff02b';ctx.lineWidth=1.3;ctx.stroke(rays);
        ctx.strokeStyle='#69efdd';ctx.lineWidth=3;ctx.stroke(fan);
        if(outgoing!==null)pulseArc(h*outgoing/p.depth,fromAngle,toAngle,'#59ffe7',1);
        // Solo se ilustra el regreso en torno al eje donde se midió el borde.
        if(echo!==null)pulseArc(h*echo/p.depth,Math.PI/2-.105,Math.PI/2+.105,'#ffbe57',-1);
      }else{
        const half=probeSpec.face[0]*hepaticSections.guidePose(p).size*canvas.width/p.width;
        const left=mid-half,w=2*half;
        const glow=ctx.createLinearGradient(left,0,left+w,0);
        for(const [t,alpha] of [[0,.13],[.5,.04],[1,.13]])glow.addColorStop(t,'rgba(83,232,243,'+alpha+')');
        ctx.fillStyle=glow;ctx.fillRect(left,0,w,h);
        for(let i=0;i<=4;i++){
          ctx.fillStyle=i===0||i===4?'#74eee99e':'#89f6ff36';ctx.fillRect(left+i*w/4,0,1.4,h);
        }
        for(const [z,dir,color] of [[outgoing,1,'#59ffe7'],[echo,-1,'#ffbe57']]){
          if(z===null)continue;
          const y=h*z/p.depth,tail=y-28*dir;
          const pulse=ctx.createLinearGradient(0,tail,0,y);
          pulse.addColorStop(0,color+'00');pulse.addColorStop(1,color+'98');
          ctx.fillStyle=pulse;ctx.fillRect(left,tail,w,28*dir);
          ctx.fillStyle=color;ctx.fillRect(left,y-2,w,4);
        }
      }
      if(hit){
        ctx.fillStyle='#ffca6f';
        ctx.beginPath();ctx.arc(mid,h*hit.depth/p.depth,4.5,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
    cutCtx.clearRect(0,0,canvas.width,canvas.height);
    cutCtx.save();
    if(p.sectorDeg)cutCtx.clip(fan);
    cutCtx.drawImage(canvas,0,0);
    cutCtx.restore();
    mapTexture.needsUpdate=true;
  }
  const planeGroup=new THREE.Group();
  world.add(planeGroup);
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({map:mapTexture,side:THREE.DoubleSide,transparent:true,opacity:.52,depthTest:false,depthWrite:false}));
  sheet.renderOrder=3;
  const contours=new THREE.LineSegments(new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({color:0xa1fff4,transparent:true,depthTest:false,opacity:.9}));
  contours.renderOrder=4;
  planeGroup.add(sheet,contours,linear,sector,skinView.group);
  const cutNames={liver:'Hígado',ra:'Aurícula derecha',vessel:'Drenaje venoso',portal:'Porta',artery:'Arteria',bile:'Vía biliar'};
  function drawSpatialCut(p,s,visiblePool){
    if(planeGroup.visible!==$('showPlane').checked)describeProbe();
    planeGroup.visible=$('showPlane').checked;
    if($('planeGuide').hidden===planeGroup.visible)$('planeGuide').hidden=!planeGroup.visible;
    if(!planeGroup.visible)return;
    const pose=hepaticSections.guidePose(p);
    currentSection.pose=pose;
    sector.visible=!!p.sectorDeg;linear.visible=!sector.visible;
    const probe=sector.visible?sector:linear;
    probe.position.copy(pose.face);
    probe.quaternion.copy(pose.orientation);
    probe.scale.setScalar(pose.size);
    sheet.material.opacity=bmode ? .57 : .40;
    sheet.position.copy(p.point(0,p.depth/2));
    sheet.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(p.u,p.d,p.n));
    sheet.scale.set(p.width,p.depth,1);
    const geometry=hepaticSections.spatialLines(p,s,contours.geometry);
    if(geometry!==contours.geometry){
      contours.geometry.dispose();
      contours.geometry=geometry;
    }
    const keys=geometry.userData.cutKeys;
    const names=Object.keys(cutNames).filter(k=>keys.includes(k)||(k==='ra'&&visiblePool)).map(k=>cutNames[k]);
    if(p.contact)names.unshift('Piel');
    const tissues=names.length?'En el corte · '+names.join(' · '):'Sin estructuras modeladas en el campo';
    if($('planeTissues').textContent!==tissues)$('planeTissues').textContent=tissues;
  }
  $('framePlane').onclick=()=>{
    $('showPlane').checked=true;
    display();
    const {p,pose}=currentSection;
    const center=pose.center.clone().addScaledVector(p.d,-pose.size*.9).applyMatrix4(world.matrixWorld);
    const radius=Math.max(p.width,p.depth+3*pose.size)*(p.contact ? .52 : .64);
    frameBox(new THREE.Box3(center.clone().addScalar(-radius),center.clone().addScalar(radius)));
    const view=p.n.clone().negate().addScaledVector(p.u,.32).addScaledVector(p.d,-.46);
    view.transformDirection(world.matrixWorld);
    if(Math.abs(view.z)>.95)view.y+=.5;
    app.view(view.toArray());
  };
  let trace=hepaticMotion.historyStrip();
  function describeProbe(){
    const active=$('sectorProbe').checked;
    $('probeTitle').textContent=active?'Sectorial '+sectorSpec.sector+'° · apoyo fijo':'Lineal · pivote profundo';
    const gripTip=$('skinOn').checked?'Mango ↔ inclinar · ↕ comprimir · fondo para girar':'Arrastra el mango ↔ para inclinar · fondo para girar';
    document.querySelector('.stage-tip').textContent=active&&$('showPlane').checked?
      gripTip:'Toca para elegir · arrastra para girar · rueda para acercar';
  }
  describeProbe();
  $('traceEnabled').checked=saved?.trace!==false;
  $('traceEnabled').onchange=()=>display();
  function display(seconds=0){
    const p=hepaticSections.plane($('plane').value,+$('slide').value,+$('tilt').value,selection,picked?.branch,field,$('sectorProbe').checked?sectorSpec.sector:0);
    if($('skinOn').checked&&p.sectorDeg)skin.attach(p,+$('slide').value,+$('skinLoad').value/100);
    showContact(p);
    const s=hepaticSections.cut(movement.dynamic,p,field);
    const offset=Number($('slide').value).toFixed(2)+' cm',angle=$('tilt').value+'°';
    if($('slideOut').value!==offset){
      $('slideOut').value=offset;$('slide').setAttribute('aria-valuetext',offset);
    }
    if($('tiltOut').value!==angle){
      $('tiltOut').value=angle;$('tilt').setAttribute('aria-valuetext',angle);
    }
    const w=canvas.width,h=canvas.height,scale=w/p.width;
    const poolMask=hepaticSections.poolMask(s,p,w,h);
    const visiblePool=poolMask?.includes(bmodeEngine.ids.blood);
    const gates=trace(p,s,typeof seconds==='number'?seconds:0,$('plane').value,picked?.branch,$('traceEnabled').checked,cycleState,poolMask,w,h);
    let clippedAtrium=false;
    if(p.sectorDeg&&gates?.atrium){
      const gate=gates.atrium;
      const lo=Math.max(gate.lo,Math.abs(gate.x)/p.tangent);
      const hi=Math.min(gate.hi,Math.sqrt(p.depth*p.depth-gate.x*gate.x));
      $('atrialLine').style.top=100*lo/p.depth+'%';
      $('atrialLine').style.height=100*Math.max(0,hi-lo)/p.depth+'%';
      // La rasterización cuantiza el borde a media celda. No confundir
      // ese límite de campo con la pared anterior de la cavidad.
      clippedAtrium=gate.cuts.length>0&&Math.abs(gate.cuts[0]-lo)<=p.depth/(2*h)+1e-9;
    }
    if($('atrialLimit').hidden===clippedAtrium)$('atrialLimit').hidden=!clippedAtrium;
    const fieldLabel=p.sectorDeg?'Radio '+p.depth.toLocaleString('es')+' cm · '+(p.contact?'piel simulada':'apoyo virtual'):
      'Campo de '+p.width.toLocaleString('es')+' × '+p.depth.toLocaleString('es')+' cm';
    let info=fieldLabel+' · '+(bmode?'B-mode sintético · 3 MHz':'Contorno anatómico')+(visiblePool?' · Relleno auricular estimado':'');
    // La extensión conserva la profundidad del objetivo en la vista de detalle
    // y suma el trayecto desde la piel hasta el antiguo origen.
    const branchY=p.contact?(p.depth+p.contact.extension)/2-p.contact.drop:p.depth/2;
    const branchCentered=$('plane').value==='branch'&&
      hepaticSections.inspect(s,p,.5,branchY/p.depth)?.branch?.id===picked.branch.id;
    if($('plane').value==='branch'){
      info+=' · '+(branchCentered?'En el eje · ':'Referencia · ')+branchName(picked.branch);
    }
    if($('cutInfo').textContent!==info)$('cutInfo').textContent=info;
    const accessible=$('plane').selectedOptions[0].textContent+' · '+info;
    if(canvas.getAttribute('aria-label')!==accessible)canvas.setAttribute('aria-label',accessible);
    function region(loops,fill,stroke){
      ctx.beginPath();
      for(const loop of loops){
        loop.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](w/2+x*scale,y*scale));
        ctx.closePath();
      }
      ctx.fillStyle=fill;ctx.fill('evenodd');
      ctx.strokeStyle=stroke;ctx.lineWidth=1.8;ctx.stroke();
    }
    if(bmode){
      const scan=hepaticSections.ultrasound(s,p,moving);
      const frame=frameFor(scan);
      if(moving){previewCtx.putImageData(frame,0,0);ctx.drawImage(preview,0,0,w,h);}
      else ctx.putImageData(frame,0,0);
      capturePlane(p,s);
    }else{
      ctx.fillStyle='#06111b';ctx.fillRect(0,0,w,h);
      region(s.liver.loops,'#764139','#e29b82');
      let numbered;
      if($('segmentLayer').checked){
        const frame=ctx.getImageData(0,0,w,h);
        const map=hepaticSections.territoryMap(s,p,w,h);
        numbered=map;
        for(let n=0;n<map.length;n++){
          if(map[n]<0)continue;
          const i=4*n,t=territories[map[n]],c=t.rgb;
          const factor=selection<0 ? .72 : selection===t.id ? 1 : .26;
          frame.data[i]=(c>>>16)*factor;
          frame.data[i+1]=((c>>>8)&255)*factor;
          frame.data[i+2]=(c&255)*factor;
        }
        ctx.putImageData(frame,0,0);
      }
      if(visiblePool){
        // La misma máscara que usa el B-mode, sin trazar una tapa dentro de la AD.
        const pixels=ctx.getImageData(0,0,w,h);
        for(let i=0;i<poolMask.length;i++){
          if(poolMask[i]!==bmodeEngine.ids.blood)continue;
          pixels.data[4*i]=11;pixels.data[4*i+1]=33;pixels.data[4*i+2]=54;
        }
        ctx.putImageData(pixels,0,0);
      }
      region(s.ra.loops,'#445e87','#afcbf6');
      region(s.vessel.loops,'#0b2136','transparent');
      const outlines=palette.map(()=>new Path2D());
      for(const [[x,y],[x2,y2]] of s.vessel.edges){
        const col=Math.floor(w/2+(x+x2)*scale/2),row=Math.floor((y+y2)*scale/2);
        if(poolMask && col>=0 && col<w && poolMask[col+row*w]===bmodeEngine.ids.blood)continue;
        const mid=p.point((x+x2)/2,(y+y2)/2).sub(field.shift);
        const id=mid.y> -3.45?0:H.ownerAt(mid);
        outlines[id].moveTo(w/2+x*scale,y*scale);
        outlines[id].lineTo(w/2+x2*scale,y2*scale);
      }
      ctx.lineWidth=3;
      ctx.lineCap='round';
      outlines.forEach((path,i)=>{ctx.strokeStyle=palette[i].getStyle();ctx.stroke(path);});
      region(s.portal.loops,'#123927','#b6ff72');
      region(s.artery.loops,'#611e29','#ff796b');
      region(s.bile.loops,'#493610','#ffda53');
      if(p.contact)region(p.contact.loops,'#e3a37f','#ffd7b8');
      capturePlane(p,s);
      if(branchCentered&&$('names').checked){
        ctx.beginPath();ctx.arc(w/2,branchY*scale,Math.max(17,picked.radius*scale+8),0,2*Math.PI);
        ctx.setLineDash([5,5]);ctx.lineWidth=2;
        ctx.strokeStyle=picker.groupOf(picked.branch).color;
        ctx.stroke();ctx.setLineDash([]);
      }
      if(numbered&&$('names').checked && !['junction','hilum','vesicle','branch','short'].includes($('plane').value)){
        // Buscar el punto más interior de cada territorio visible, excluyendo las luces.
        const depth=new Uint16Array(w*h),centers=territories.map(()=>-1);
        const tissue=bmodeEngine.rasterize(s.regions,w,h,p.width/2,p.depth,'unassigned').grid;
        for(let i=w;i<w*(h-1);i++){
          if(i%w<15||i%w>w-35||i<26*w||numbered[i]<0||tissue[i]!==bmodeEngine.ids.muscle)continue;
          depth[i]=1+Math.min(numbered[i]===numbered[i-1]?depth[i-1]:0,numbered[i]===numbered[i-w]?depth[i-w]:0);
        }
        for(let i=w*(h-1)-1;i>=w;i--){
          if(!depth[i])continue;
          const id=numbered[i];
          depth[i]=Math.min(depth[i],1+(id===numbered[i+1]?depth[i+1]:0),1+(id===numbered[i+w]?depth[i+w]:0));
          if(depth[i]>20&&(centers[id]<0||depth[i]>depth[centers[id]]))centers[id]=i;
        }
        ctx.textAlign='center';ctx.font='bold 18px Segoe UI';ctx.lineWidth=4;
        centers.forEach((n,id)=>{
          if(n<0||selection>=0&&id!==selection)return;
          const x=n%w,y=Math.floor(n/w)+6;
          ctx.strokeStyle='#112033bb';ctx.fillStyle='white';
          ctx.strokeText(territories[id].name,x,y);ctx.fillText(territories[id].name,x,y);
        });
      }
      if($('plane').value==='hilum'&&$('names').checked&&+$('tilt').value===0){
        const marks=[[H.trees.portal[0],'Porta','#c5ff92',52,65],[T.byId('hepatic_proper'),'Arteria','#ff9282',48,-45],
          [T.byId('chd'),'Hepático común','#ffdf65',-33,-38]];
        for(const [path,label,color,dx,dy] of marks){
          const hit=T.atY(path,p.origin.y-field.shift.y);
          if(!hit)continue;
          const q=H.xyz(hit).add(field.shift).sub(p.origin);
          const x=w/2+scale*q.dot(p.u),y=scale*q.dot(p.d);
          if(!hepaticSections.inField(p,q.dot(p.u),q.dot(p.d)))continue;
          ctx.lineWidth=2;ctx.strokeStyle=color;ctx.fillStyle=color;
          ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke();
          ctx.font='600 18px Segoe UI';ctx.textAlign=dx<0?'right':'left';
          ctx.strokeStyle='#0c141e';ctx.lineWidth=5;
          ctx.strokeText(label,x+dx,y+dy);ctx.fillText(label,x+dx,y+dy);
        }
      }
      if($('names').checked&&+$('tilt').value===0&&+$('slide').value===0&&['short','sagittal'].includes($('plane').value)){
        // Rotular solo si la sección contiene el tejido en el punto proyectado.
        const short=$('plane').value==='short';
        const targets=short?[
          [picker.byId('v1').path[1],'v1','Vena corta',55,-29],
          [H.cava.path[1],'ivc','VCI',-47,48]
        ]:[];
        for(const [a,id,label,dx,dy] of targets){
          const delta=field.forward(H.xyz(a)).sub(p.origin);
          const x=w/2+delta.dot(p.u)*scale,y=delta.dot(p.d)*scale;
          const hit=hepaticSections.inspect(s,p,x/w,y/h);
          if((hit?.branch?.id??hit?.key)!==id)continue;
          ctx.fillStyle=ctx.strokeStyle='#a3d6ff';ctx.lineWidth=2;
          ctx.beginPath();ctx.arc(x,y,3.4,0,2*Math.PI);ctx.fill();
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke();
          ctx.textAlign=dx<0?'right':dx>0?'left':'center';ctx.font='600 20px Segoe UI';
          ctx.strokeStyle='#06111b';ctx.lineWidth=5;
          ctx.strokeText(label,x+dx,y+dy);ctx.fillText(label,x+dx,y+dy);
        }
        if(!short){
          const line=H.cava.path.slice(4,8).map(a=>{
            const q=field.forward(H.xyz(a)).sub(p.origin);
            return [w/2+q.dot(p.u)*scale,q.dot(p.d)*scale];
          });
          if(line.every(([x,y])=>hepaticSections.inspect(s,p,x/w,y/h)?.branch?.id==='ivc')){
            ctx.strokeStyle='#76e3cf';ctx.lineWidth=3;
            ctx.beginPath();line.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke();
            const [x,y]=line.at(-1),[a,b]=line.at(-2);
            ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(y-b,x-a));
            ctx.beginPath();ctx.moveTo(-10,6);ctx.lineTo(0,0);ctx.lineTo(-10,-6);ctx.stroke();ctx.restore();
          }
        }
      }
      if($('names').checked && $('plane').value==='junction'){
        const offsets=[[-45,-34],[0,77],[45,-34]];
        H.branches.forEach((b,i)=>{
          const delta=field.forward(H.xyz(b.path.at(-1))).sub(p.origin);
          if(Math.abs(delta.dot(p.n))>.001||!hepaticSections.inField(p,delta.dot(p.u),delta.dot(p.d)))return;
          const x=w/2+scale*delta.dot(p.u),y=scale*delta.dot(p.d);
          const [dx,dy]=offsets[i];
          ctx.strokeStyle=ctx.fillStyle=b.color;ctx.lineWidth=1.5;
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke();
          ctx.beginPath();ctx.arc(x,y,5,0,2*Math.PI);ctx.fill();
          ctx.textAlign=dx<0?'right':dx>0?'left':'center';ctx.font='600 20px Segoe UI';
          ctx.strokeStyle='#06111b';ctx.lineWidth=5;
          ctx.strokeText(b.name,x+dx,y+dy+(dy>0?21:-5));
          ctx.fillText(b.name,x+dx,y+dy+(dy>0?21:-5));
        });
      }
    }
    // La misma intersección del trazado ancla los rótulos en los dos modos.
    if($('names').checked&&$('plane').value==='sagittal'){
      const pair=gates??hepaticMotion.traceSample(p,s,'sagittal',poolMask,w,h);
      for(const [gate,name,color] of [[pair.atrium,'Aurícula derecha','#cec4ff'],[pair.vein,'Cava inferior','#8dfff0']]){
        if(!gate.cuts.length)continue;
        const x=w/2+gate.x*scale;
        const upper=gate===pair.atrium;
        const atrialAnchor=p.sectorDeg?(gate.cuts[0]+gate.cuts[1])/2:Math.max(gate.lo,gate.cuts[0]);
        const y=scale*(upper?atrialAnchor:Math.min(gate.hi,gate.cuts.at(-1)));
        if(!hepaticSections.inField(p,gate.x,y/scale))continue;
        const labelY=upper?Math.max(47,y-32):Math.min(h-18,y+47);
        const labelX=x+(upper?-42:59);
        ctx.save();
        ctx.strokeStyle=color;ctx.lineWidth=2;ctx.fillStyle=color;
        ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(labelX,labelY+(upper?9:-10));ctx.stroke();
        ctx.font='600 21px Segoe UI';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.strokeStyle='#06111b';ctx.lineWidth=6;
        ctx.strokeText(name,labelX,labelY);ctx.fillText(name,labelX,labelY);ctx.restore();
      }
    }
    ctx.fillStyle='#eefaff';ctx.font='600 17px Segoe UI';ctx.textAlign='left';
    const aligned=$('showPlane').checked;
    if(aligned){
      guideMark(ctx,17,18,true,8);guideMark(ctx,w-17,18,false,8);
      if($('showBeam').checked)depthArrow(ctx,w/2,5,w/2,34);
    }
    const margin=aligned?34:13;
    ctx.fillText(p.sides[0],margin,24);ctx.textAlign='right';ctx.fillText(p.sides[1],w-margin,24);
    ctx.font='14px Segoe UI';
    for(let cm=1;cm<p.depth;cm++){
      const y=cm*scale;
      ctx.fillRect(w-(cm%5?7:15),y,14,1);
      if(cm%5===0)ctx.fillText(cm,w-19,y+5);
    }
    currentSection={p,s};
    sampleSection();
    drawSpatialCut(p,s,visiblePool);
    app.render();
  }
  $('plane').onchange=()=>{$('showPlane').checked=true;$('slide').value=0;$('tilt').value=0;display();};
  $('showPlane').onchange=()=>{describeProbe();display();};
  $('sectorProbe').onchange=()=>{
    $('showPlane').checked=true;
    trace=hepaticMotion.historyStrip();
    describeProbe();display();
  };
  $('zeroPose').onclick=()=>{
    $('slide').value=$('tilt').value=0;
    $('showPlane').checked=true;
    describeProbe();display();
  };
  $('showBeam').onchange=display;
  $('names').onchange=display;
  $('bmode').onclick=()=>{
    bmode=!bmode;
    $('bmode').setAttribute('aria-pressed',String(bmode));display();
  };
  let queued=false;
  function requestCut(){
    $('showPlane').checked=true;
    // El ciclo activo ya lee la última pose al calcular la sección de cada fotograma.
    if(moving||queued)return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;if(!moving)display();});
  }
  $('slide').oninput=$('tilt').oninput=$('skinLoad').oninput=requestCut;
  $('releaseSkin').onclick=()=>{$('skinLoad').value=0;requestCut();};
  $('skinOn').onchange=()=>{
    $('showPlane').checked=true;
    describeProbe();display();
  };
  const options=$('territories');
  for(const t of [{id:-1,name:'Todos'},...territories]){
    const b=document.createElement('button');
    b.textContent=t.name;
    if(t.color)b.style.setProperty('--t',t.color);
    b.dataset.help=t.id<0?'Mostrar todos los territorios y recuperar el mapa hepático.':'Resaltar '+t.name+' · '+t.title+' y mostrar su cara de corte interior.';
    b.onclick=()=>{
      selection=t.id;
      if(['empty','cysticA'].includes($('routeMode').value))$('routeMode').value='ducts';
      $('segmentLayer').checked=true;
      active=0;
      Array.from(branches.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===0)));
      updateLayers();selectTerritory();
    };
    options.append(b);
  }
  function describeTerritory(){
    clearPicked();
    const t=territories[selection];
    resetProgress();
    Array.from(options.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(selection===i-1)));
    const origin=!t?'':selection===0?'Porta izq.':selection<5?'Porta izq.':[5,8].includes(selection)?'Derecha ant.':'Derecha post.';
    $('territoryInfo').textContent=t?t.name+' · '+t.title+' · '+origin+' → '+t.supply+' / A'+t.supply.slice(1)+' / B'+t.supply.slice(1)+' · '+t.drain:
      'Selecciona un territorio para seguir su tríada. IVa y IVb forman el segmento IV.';
    $('segmentPlane').disabled=!t;
    $('segmentPlane').textContent=t?'Pedículo '+t.supply:'Pedículo segmentario';
    $('plane').value=t?'segment':'portal';
    $('tilt').value=$('slide').value=0;
  }
  function selectTerritory(){
    const progress=Number($('progress').value);
    describeTerritory();
    if(inCircuit()){
      $('progress').value=progress;
      $('plane').value=hepaticCircuit.frame(selection,progress/100).plane;
    }
    liverLayers();paint(active);display();
  }
  $('segmentLayer').onchange=()=>{selection=-1;selectTerritory();};
  function pickBranch(branch,frame,restoring=false){
    selection=branch?.segment??-1;
    active=0;
    Array.from(branches.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===0)));
    if(!branch){selectTerritory();return;}
    const {mode}=picker.groupOf(branch);
    $('routeMode').value=mode;
    $(layers[mode]).checked=true;
    describeTerritory();
    const points=picker.journey(branch).map(H.xyz);
    const {center}=hepaticSections.branchFrame(branch);
    const radius=Math.max(...branch.path.map(p=>p[3]));
    picked={branch,points,center,radius,join:Math.max(1,Math.floor(points.length/2))};
    $('pathPick').value=branch.id;
    $('branchPlane').disabled=false;
    $('plane').value='branch';
    if(selection<0){
      $('territoryInfo').textContent=branchName(branch)+' · '+{ducts:'Salida hacia el colédoco',arterial:'Aporte desde la hepática común',in:'Entrada portal',out:'Drenaje a la aurícula derecha'}[mode];
    }
    if(frame)$('liverView').click();
    if(!restoring){updateLayers();paint(active);display();}
  }
  $('pathPick').onchange=()=>pickBranch(picker.byId($('pathPick').value),true);
  const targets=new Map([
    [artery,[model.artery.labels,T.arteries]],[bile,[model.bile.labels,T.biliary]],
    [portal,[model.portal.labels,H.trees.portal]],[vessel,[model.surface.paths,H.profiles]]
  ]);
  const ray=new THREE.Raycaster();
  const canvas3d=app.renderer.domElement;
  canvas3d.setAttribute('aria-label','Anatomía 3D. Flechas para girar. También puedes elegir una rama en la lista.');
  // Capturar solo el mango visible. La órbita de cámara y los toques de
  // selección conservan sus manejadores cuando el gesto empieza fuera de él.
  const grip=[];
  sector.traverseVisible(o=>{if(o.isMesh)grip.push(o);});
  let dragProbe=null;
  function overProbe(e){
    if(!planeGroup.visible||!sector.visible)return false;
    const r=canvas3d.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),app.camera);
    return ray.intersectObjects(grip,false).length>0;
  }
  canvas3d.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!overProbe(e))return;
    e.stopImmediatePropagation();e.preventDefault();dismiss();
    dragProbe={id:e.pointerId,x:e.clientX,y:e.clientY,angle:Number($('tilt').value),load:Number($('skinLoad').value)};
    canvas3d.setPointerCapture(e.pointerId);
    canvas3d.style.cursor=currentSection.p.contact?'move':'ew-resize';
  },true);
  canvas3d.addEventListener('pointermove',e=>{
    if(!dragProbe){
      if(!e.buttons&&e.pointerType==='mouse')canvas3d.style.cursor=overProbe(e)?(currentSection.p.contact?'move':'ew-resize'):'';
      return;
    }
    if(e.pointerId!==dragProbe.id)return;
    e.stopImmediatePropagation();
    const dx=e.clientX-dragProbe.x,dy=e.clientY-dragProbe.y;
    if(!dragProbe.axis){
      if(Math.max(Math.abs(dx),Math.abs(dy))<3)return;
      dragProbe.axis=currentSection.p.contact&&Math.abs(dy)>Math.abs(dx)?'skinLoad':'tilt';
      canvas3d.style.cursor=dragProbe.axis==='tilt'?'ew-resize':'ns-resize';
    }
    const input=$(dragProbe.axis),before=input.value;
    input.value=Math.round(dragProbe.axis==='tilt'?dragProbe.angle+dx/3:dragProbe.load+dy);
    if(input.value!==before)requestCut();
  },true);
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    canvas3d.addEventListener(event,e=>{
      if(e.pointerId!==dragProbe?.id)return;
      e.stopImmediatePropagation();dragProbe=null;
      canvas3d.style.cursor='';
    },true);
  }
  picker.tapHandler(canvas3d,(x,y,rect)=>{
    const badge=badges.find(b=>Math.abs(b.x-x)<=15&&Math.abs(b.y-y)<=10);
    if(badge){options.children[badge.id+1].click();return;}
    ray.setFromCamera(new THREE.Vector2(2*x/rect.width-1,1-2*y/rect.height),app.camera);
    const enabled=meshes=>meshes.filter(m=>m.visible&&m.material.opacity>0);
    const [hit]=ray.intersectObjects(enabled([...targets.keys()]),false);
    const [tissue]=ray.intersectObjects(enabled([liver,...lobes.flatMap(l=>[l.surface,l.cap])]),false);
    if(hit&&(!tissue||tissue.distance>hit.distance||tissue.object.material.opacity<.98)){
      pickBranch(picker.identify(hit,...targets.get(hit.object)),false);
    }else if(tissue){
      const local=world.worldToLocal(tissue.point.clone()).sub(field.shift);
      const index=lobes.findIndex(l=>l.surface===tissue.object||l.cap===tissue.object);
      options.children[1+(index<0?couinaud.at(local.x,local.y,local.z):index)].click();
    }
  });
  function preset(vesicle){
    selection=-1;active=0;
    Array.from(branches.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===0)));
    $('routeMode').value=vesicle?'empty':'ducts';
    $('portalLayer').checked=$('arteryLayer').checked=$('bileLayer').checked=true;
    $('outflowLayer').checked=false;
    selectTerritory();
    $('plane').value=vesicle?'vesicle':'hilum';
    const center=vesicle?V(-5.4,1,-16.65):V(-4,1,-13.6);
    const r=vesicle?5.85:8.15;
    frameBox(new THREE.Box3(center.clone().addScalar(-r),center.clone().addScalar(r)));
    app.view(vesicle?[.62,-1,-.5]:[-.24,-1,-.48]);
    updateLayers();display();
  }
  $('hilumView').onclick=()=>preset(false);
  $('sacView').onclick=()=>preset(true);
  function openCircuit(){
    pause();
    $('routeMode').value='circuit';
    onlyVessels=false;active=0;cursor=null;
    Array.from(branches.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===0)));
    $('heart').checked=$('outflowLayer').checked=$('arteryLayer').checked=$('portalLayer').checked=true;
    $('bileLayer').checked=false;
    $('segmentLayer').checked=true;
    if(+$('opacity').value>42){
      $('opacity').value=33;$('percent').value='33 %';
    }
    describeTerritory();
    $('progress').value=100;
    frameBox(new THREE.Box3(V(-15,-11,-16),V(9,13,8)));
    // En longitudinal el eje de la cava es vertical y se ve el ancho del corte.
    app.view([-1,-.54,-.22]);
    updateLayers();paint(0);followStep(true);
  }
  $('circuitView').onclick=()=>{
    if(!inCircuit()){openCircuit();return;}
    $('routeMode').value='out';$('routeMode').onchange();
  };
  flowSteps.forEach((button,i)=>{
    button.onclick=()=>{
      pause();
      const stage=hepaticCircuit.stages[i];
      $('progress').value=50*(stage.from+stage.to);
      followStep(true);
    };
  });
  const details=document.querySelector('.checksPanel details');
  if(saved){
    const selected=picker.byId(saved.branch);
    if(selected)pickBranch(selected,false,true);
    else{
      selection=saved.selection;
      active=saved.active;
      Array.from(branches.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)));
      describeTerritory();
      if(Object.hasOwn(layers,saved.mode))$('routeMode').value=saved.mode;
    }
    if(Array.from($('plane').options).some(o=>o.value===saved.plane&&!o.disabled))$('plane').value=saved.plane;
    for(const id of hepaticLive.toggles)$(id).checked=saved.checks[id];
    if(!saved.guideVersion)$('showPlane').checked=true;
    $('showBeam').checked=saved.showBeam!==false;
    for(const id of hepaticLive.meters)$(id).value=saved.values[id];
    onlyVessels=saved.onlyVessels;
    bmode=saved.bmode;
    $('bmode').setAttribute('aria-pressed',String(bmode));
    reference.visible=$('native').checked;
    $('percent').value=$('opacity').value+' %';
    details.open=saved.details;
    updateLayers();paint(active);display();
    window.scrollTo(0,saved.scroll);
    if(saved.playing&&!$('play').disabled&&+$('progress').value<100)$('play').click();
  }else if(embedded?embedded.demo:new URLSearchParams(location.search).has('cava')){
    openCircuit();
  }else{
    selectTerritory();
    $('liverView').click();
  }
  if(!saved&&sectorDemo)$('framePlane').click();
  describeProbe();
  const snapshotCycles=hepaticMotion.controls(saved?.cycles,(state,playingCycles,seconds)=>{
    moving=playingCycles;
    cycleState=state;
    if(playingCycles&&seconds>0)beamPhase=(beamPhase+seconds*.43)%1;
    movement.update(state,!moving);
    display(seconds);
  });
  liveView?.ready(()=>({
    skinOn:$('skinOn').checked,skinLoad:+$('skinLoad').value,
    guideVersion:1,sectorProbe:$('sectorProbe').checked,showBeam:$('showBeam').checked,cycles:snapshotCycles(),trace:$('traceEnabled').checked,
    camera:cameraState(),selection,active,onlyVessels,bmode,playing,cursor,
    mode:$('routeMode').value,plane:$('plane').value,branch:picked?.branch.id??'',
    checks:Object.fromEntries(hepaticLive.toggles.map(id=>[id,$(id).checked])),
    values:Object.fromEntries(hepaticLive.meters.map(id=>[id,Number($(id).value)])),
    details:details.open,scroll:window.scrollY
  }));

  const hint=$('hint');
  function dismiss(){hint.hidden=true;}
  function explain(event){
    const el=event.target.closest('[data-help]');
    if(!el||!$('help').checked||event.buttons||playing||event.pointerType==='touch')return dismiss();
    const box=el.getBoundingClientRect();
    const x=event.clientX??box.left,y=event.clientY??box.bottom;
    hint.textContent=el.dataset.help;
    hint.hidden=false;
    hint.style.left=Math.max(5,Math.min(innerWidth-hint.offsetWidth-6,x+13))+'px';
    hint.style.top=(y+20+hint.offsetHeight<innerHeight?y+16:Math.max(6,y-hint.offsetHeight-24))+'px';
  }
  document.addEventListener('pointermove',explain);
  document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))explain(e);});
  for(const event of ['pointerdown','focusout','scroll','pointerleave','input','click'])document.addEventListener(event,dismiss);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){dismiss();pause();if(cursor)moveCursor(null);}});
}
if(!embedded&&location.protocol==='file:'){
  $('loading').textContent='Abre «ABRIR - Laboratorios.cmd» en la carpeta superior y elige Drenaje venoso hepático.';
}else{
  Promise.all([readAtlas('hra-cardiac-atlas'),readAtlas('thorax-angiotac'),embedded?embedded.practice:data('practica-transductor.json')]).then(inputs=>{
    if(!embedded||embedded.active())startLab(inputs);
  }).catch(error=>{
    $('loading').hidden=false;
    $('loading').textContent=error.message;
    console.error(error);
  });
}
