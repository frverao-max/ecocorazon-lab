// Static thoracic assembly in patient coordinates (cm): +X left, +Y head,
// +Z anterior. One uniform heart registration is shared by meshes and sections.
// This is an exact geometric section of the teaching model, not B-mode acoustics.
const thoraxPractice=(()=>{
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),BASE=4.8,DEPTH=22,W=640,H=560;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const names={left_ventricle:'VI',right_ventricle:'VD',left_cardiac_atrium:'AI',right_cardiac_atrium:'AD',interventricular_septum:'Septo',mitral_valve:'Mitral',aortic_valve:'Aórtica',tricuspid_valve:'Tricúspide',pulmonary_valve:'Pulmonar',ascending_aorta:'Aorta proximal',descending_aorta_a:'Aorta descendente',inferior_vena_cava_a:'VCI proximal',inferior_vena_cava_b:'VCI',aortic_arch:'Arco aórtico',pulmonary_trunk:'Tronco pulmonar',liver:'Hígado',lvot:'TSVI',papillary_muscle_of_heart_antlat:'Papilar AL',papillary_muscle_of_heart_posmed:'Papilar PM'};
  function create(scene,onChange,stage,onWindowChoice){
    const data=readData('thorax-data'),registration=thoraxRegistration.create(data),matrix=registration.matrix;
    const windows=readData('presets').filter(p=>['plax','psax-av','psax-mv','psax-pm','a4c','a5c','sub4','sub-ivc'].includes(p.id)).concat(data.training_windows||[]),landmarks=readData('anatomical-landmarks');
    const landmark=p=>V(...p).applyMatrix4(matrix),rings=Object.fromEntries(Object.entries(landmarks.rings).map(([k,r])=>[k,landmark(r.center_cm)])),apex=landmark(landmarks.apex_reference_cm);
    const group=new THREE.Group();group.name='Tórax · paciente estático';group.visible=false;scene.add(group);
    const body=new THREE.Group(),cut=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xffe16b,depthTest:false,transparent:true,opacity:.9}));group.add(body,cut);cut.renderOrder=29;cut.frustumCulled=false;
    const anatomy=[],skinConfig=data.skin,canvas=el('practice-echo'),ctx=canvas.getContext('2d');
    let selected='plax',point=V(),baseRotation=new THREE.Quaternion(),lastKey='',lastMetrics={},fieldCache=null,previousCanvasSize=[canvas.width,canvas.height],screenRegions=[],labelBoxes=[],screenField=null,labelFont=14;
    const states={azimuth:25,elevation:-12,view:'front',zoom:1,pan:[0,0],visible:false};
    const vascularChecks=registration.checks;
    for(const raw of [...readData('data'),...readData('vascular-data')])addPart(registration.registerHeart(raw));
    for(const raw of data.parts)addPart(raw);
    const liver=readData('context-data').liver;if(liver)addPart(registration.registerLiver(liver));
    function addPart(raw){
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(raw.v,3));geometry.setIndex(raw.f);geometry.computeVertexNormals();geometry.computeBoundingSphere();
      const kind=raw.kind,isVein=/vena_cava|hepatic_vein|renal_vein/.test(raw.key),color=kind==='liver'?0xb18168:kind==='heart'?(isVein?0x739fc2:(raw.group==='Vasos'?0xd49283:raw.group==='Válvulas'?0xead4ac:raw.key.includes('right')?0x859cb8:0xbb747a)):kind==='lung'?0xca9e98:kind==='cartilage'?0x9bb9bd:0xe5dac5;
      const opacity=kind==='liver'?.25:kind==='heart'?1:kind==='lung'?.12:kind==='cartilage'?.57:.60;
      const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:.72,side:THREE.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1,clippingPlanes:[new THREE.Plane(V(0,1,0),22),new THREE.Plane(V(0,-1,0),14)]}));
      mesh.userData.help={title:raw.name,text:kind==='heart'?'Malla del corazón 08, sin latidos. El contorno amarillo y la pantalla se calculan desde esta misma geometría.':'Referencia torácica de SVM, simplificada para este visor. Su transparencia permite ver el corazón.'};body.add(mesh);
      if(kind==='heart'){mesh.material.color.multiplyScalar(.72);modelDefinition.ink(mesh,raw.group==='Válvulas'?.012:.026);}mesh.userData.help=contextHelp.structureDescription(raw.key,raw.name);
      anatomy.push({...raw,v:geometry.attributes.position.array,f:geometry.index.array,mesh,sphere:geometry.boundingSphere,h:new Float64Array(raw.v.length/3),xs:new Float64Array(raw.v.length/3),ys:new Float64Array(raw.v.length/3)});
    }
    function widthAt(y){return thoraxSurfaceModel.widthAt(skinConfig,y);}
    function skinGeometry(){
      const v=[],f=[],rings=skinConfig.rings,n=skinConfig.segments;
      for(let j=0;j<=rings;j++){
        const y=skinConfig.y_min+(skinConfig.y_max-skinConfig.y_min)*j/rings,rx=widthAt(y);
        for(let i=0;i<=n;i++){const a=2*Math.PI*i/n,c=Math.cos(a),s=Math.sin(a);v.push(rx*Math.sign(s)*Math.pow(Math.abs(s),2/skinConfig.cross_section_power),y,(c>=0?skinConfig.anterior_radius:skinConfig.posterior_radius)*Math.sign(c)*Math.pow(Math.abs(c),2/skinConfig.cross_section_power));}
      }
      for(let j=0;j<rings;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;f.push(a,b,a+1,b,b+1,a+1);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(f);g.computeVertexNormals();return g;
    }
    const skin=new THREE.Mesh(skinGeometry(),new THREE.MeshStandardMaterial({color:0xcab5a6,transparent:true,opacity:.08,roughness:.9,side:THREE.DoubleSide,depthWrite:false}));skin.name='Superficie torácica de apoyo · inferida';group.add(skin);skin.updateMatrixWorld(true);
    const skinRay=new THREE.Raycaster();
    const windowSelect=el('practice-thorax-window');for(const p of windows)windowSelect.add(new Option(p.name,p.id));
    for(const w of data.window_guide){const row=document.createElement('div');row.className='thorax-guide-item';const button=document.createElement('button'),text=document.createElement('p'),place=document.createElement('strong');button.textContent=w.name;button.type='button';button.dataset.helpTitle=w.name;button.dataset.help='Apoyo: '+w.location+' Marca: '+w.index+' Objetivo: '+w.goal;button.onclick=()=>onWindowChoice(w.id);place.textContent=w.location;text.append(place,document.createElement('br'),document.createTextNode?.('Marca: '+w.index+' '+w.goal)||Object.assign(document.createElement('span'),{textContent:'Marca: '+w.index+' '+w.goal}));row.append(button,text);el('practice-window-guide-list').append(row);}
    // Thoracic landmarks are a presentation layer: never alter the meshes/beam.
    const guideGroup=new THREE.Group();group.add(guideGroup);
    const landmarkLayer=document.createElement('div');landmarkLayer.className='thorax-landmarks';landmarkLayer.hidden=true;stage.append(landmarkLayer);
    const boneTags=[],windowPins=[],legendRows=new Map(),markedKeys=new Set();let selectedKey=null;
    function frontPoint(x,y){
      skinRay.set(V(x,y,45),V(0,0,-1));skinRay.near=0;skinRay.far=100;
      return skinRay.intersectObject(skin,false)[0]?.point.clone()||V(x,y,thoraxSurfaceModel.frontHeight(skinConfig,x,y));
    }
    function windowPosition(id){
      const name=id.startsWith('a')?'apical':id==='sub4'?'sub4':id==='sub-ivc'?'sub-ivc':id==='suprasternal'?'suprasternal':'parasternal',xy=data.surface_windows[name];return frontPoint(...xy);
    }
    function boneTag(text,position){const n=document.createElement('span');n.className='thorax-bone-tag';n.textContent=text;landmarkLayer.append(n);boneTags.push({node:n,position});}
    for(const p of anatomy.filter(p=>p.kind==='bone'||p.kind==='cartilage')){
      const sternum=p.source_id==='X24',rib=/Costilla (0[2-6])/.exec(p.name);
      if(rib){
        // A smooth line through cross-section centres of this same rib. Avoid
        // displaying all triangulation edges as false anatomical boundaries.
        const bins=new Map();for(let i=0;i<p.v.length;i+=3){const v=V(p.v[i],p.v[i+1],p.v[i+2]),a=Math.atan2(v.x,v.z),bin=Math.floor(a*16);const b=bins.get(bin)||{sum:V(),n:0};b.sum.add(v);b.n++;bins.set(bin,b);}
        const centres=[...bins].sort((a,b)=>a[0]-b[0]).map(([,v])=>v.sum.multiplyScalar(1/v.n));
        if(centres.length>3){const curve=new THREE.CatmullRomCurve3(centres),line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)),new THREE.LineBasicMaterial({color:0xaad5e5,transparent:true,opacity:.8,depthWrite:false,depthTest:false}));line.material.clippingPlanes=p.mesh.material.clippingPlanes;guideGroup.add(line);}
      }
      if(rib){
        const v=p.v,points=[];let max=-Infinity,min=Infinity;for(let i=2;i<v.length;i+=3){max=Math.max(max,v[i]);min=Math.min(min,v[i]);}
        for(let i=0;i<v.length;i+=3)if(v[i+2]>min+.72*(max-min))points.push(V(v[i],v[i+1],v[i+2]));
        points.sort((a,b)=>Math.abs(a.x)-Math.abs(b.x));if(points.length)boneTag(String(+rib[1])+'.ª',points[Math.floor(points.length*.12)]);
      }
      if(sternum){
        const points=[];for(let y=-10;y<=6;y+=.65){const a=[];for(let i=0;i<p.v.length;i+=3)if(Math.abs(p.v[i+1]-y)<.6)a.push(V(p.v[i],p.v[i+1],p.v[i+2]));if(a.length){const xs=a.map(v=>v.x).sort((a,b)=>a-b),zs=a.map(v=>v.z).sort((a,b)=>a-b);points.push(V(xs[Math.floor(xs.length/2)],y,zs[Math.floor((zs.length-1)*.9)]+.04));}}
        guideGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0xffd17a,transparent:true,opacity:.95,depthWrite:false})));if(points.length)boneTag('Esternón',points[Math.floor(points.length*.65)]);
      }
    }
    for(const [family,label,id]of [['parasternal','PLAX / PSAX','plax'],['apical','4C / 5C','a4c'],['sub4','Subxifoidea','sub4']]){
      const button=document.createElement('button');button.id='practice-locator-'+family;button.className='thorax-window-pin';button.type='button';button.textContent=label;
      button.dataset.helpTitle='Ventana '+(family==='parasternal'?'paraesternal':family==='apical'?'apical':'subxifoidea');button.dataset.help=family==='parasternal'?'Largo y corto comparten la región de apoyo. Selecciona PLAX o PSAX en los botones para orientar el plano.':family==='apical'?'Apoyo apical. Cuatro y cinco cámaras se obtienen ajustando la orientación desde esta región.':'Apoyo debajo del xifoides, dirigido hacia el corazón. Seleccionarlo no mueve el tórax.';
      button.onclick=()=>onWindowChoice(id);landmarkLayer.append(button);windowPins.push({node:button,position:windowPosition(id),family});
    }
    for(const [id,view]of [['plax','plax'],['psax','psax-av'],['a4c','a4c'],['sub4','sub4']])el('practice-locate-'+id).onclick=()=>onWindowChoice(view);
    function projectTag(node,position,camera,w,h,show){
      const p=position.clone().project(camera);node.hidden=!show||p.z<-1||p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1;
      node.style.left=((p.x+1)*w/2)+'px';node.style.top=((1-p.y)*h/2)+'px';
    }
    function renderGuides(camera,w,h,moving=false){
      landmarkLayer.hidden=!states.visible;guideGroup.visible=states.visible&&layerVisibility.surface&&el('practice-thorax-guides').checked&&el('practice-thorax-bones').checked;
      for(const tag of boneTags)projectTag(tag.node,tag.position,camera,w,h,guideGroup.visible&&camera.position.z>0&&el('practice-annotations').checked);
      for(const pin of windowPins){const facing=camera.position.z>pin.position.z-2;projectTag(pin.node,pin.position,camera,w,h,layerVisibility.surface&&el('practice-thorax-locators').checked&&facing&&!moving);pin.node.setAttribute('aria-pressed',String(pin.family===(selected.startsWith('a')?'apical':selected==='sub4'?'sub4':'parasternal')));}
      for(const id of ['plax','psax','a4c','sub4'])el('practice-locate-'+id).setAttribute('aria-pressed',String(id==='psax'?selected.startsWith('psax'):id==='a4c'?selected.startsWith('a'):id===selected));
    }
    function selectStructure(key){
      if(!names[key]&&!anatomy.some(p=>p.key===key))return false;
      if(markedKeys.has(key)){markedKeys.delete(key);selectedKey=null;}else{markedKeys.add(key);selectedKey=key;}
      for(const p of anatomy)p.mesh.material.emissive?.setHex(markedKeys.has(p.key)?0x493b0b:0);
      if(!legendRows.has(key))buildLegend();lastKey='';onChange();return true;
    }
    function recipe(){return data.window_recipes[selected]||data.window_recipes.plax;}
    function buildLegend(){
      const list=el('practice-thorax-hits');list.replaceChildren();legendRows.clear();
      el('practice-thorax-goal').textContent=recipe().goal;
      for(const [key,short]of [...recipe().structures,...[...markedKeys].filter(key=>!recipe().structures.some(r=>r[0]===key)).map(key=>[key,names[key]||anatomy.find(p=>p.key===key)?.name||key])]){
        const button=document.createElement('button');button.type='button';button.className='thorax-structure';button.dataset.helpTitle=names[key]||short;button.dataset.help=key==='lvot'?'Tracto de salida del ventrículo izquierdo hacia la válvula aórtica. Se señala como región entre VI y aórtica; no es una quinta cavidad.':'Selecciona para destacar esta estructura en el modelo y en el corte. El estado indica si el plano actual atraviesa su malla.';
        const info=contextHelp.structureDescription(key,names[key]||short);button.dataset.helpTitle=info.title;button.dataset.help=info.text+' Clic o Intro marca esta estructura en 3D y pantalla; repite para quitar la marca. Puedes marcar varias.';
        const title=document.createElement('span'),status=document.createElement('small');title.textContent=names[key]||short;button.append(title,status);button.onclick=()=>selectStructure(key);list.append(button);legendRows.set(key,{button,status});
      }
    }
    function polygonInfo(loop){
      let twice=0,x=0,y=0;for(let i=0;i<loop.length;i++){const a=loop[i],b=loop[(i+1)%loop.length],c=a[0]*b[1]-b[0]*a[1];twice+=c;x+=(a[0]+b[0])*c;y+=(a[1]+b[1])*c;}
      return{area:Math.abs(twice)/2,center:Math.abs(twice)>1e-8?[x/(3*twice),y/(3*twice)]:loop[0]};
    }
    function labelAnchor(part,loops,edges,origin,horizontal,forward,normal){
      const ring=rings[part.key];if(ring){const p=ring.clone().sub(origin);return[p.dot(horizontal),p.dot(forward)];}
      const sorted=loops.map(polygonInfo).sort((a,b)=>b.area-a.area);
      if(sorted.length)return(sorted.length>1&&sorted[1].area>sorted[0].area*.12?sorted[1]:sorted[0]).center;
      const p=part.sphere.center.clone().sub(origin),center=[p.dot(horizontal),p.dot(forward)];
      return edges.reduce((best,e)=>{const p=[(e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2];return Math.hypot(p[0]-center[0],p[1]-center[1])<Math.hypot(best[0]-center[0],best[1]-center[1])?p:best;},edges[0][0]);
    }
    function inside(p,loop){let yes=false;for(let i=0,j=loop.length-1;i<loop.length;j=i++){const a=loop[i],b=loop[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
    function structureAt(x,y){if(!screenField||x<0||x>W||y<0||y>H)return null;for(const box of labelBoxes)if(x>=box.x&&x<=box.x+box.w&&y>=box.y&&y<=box.y+box.h)return box.key;const f=screenField,cm=[(x-f.cx)/f.scale/f.sign,(y-f.cy)/f.scale];if(!clipEdge(cm,[cm[0]+.0001,cm[1]+.0001],f).length)return null;
      const candidates=[];for(const r of screenRegions){let distance=Infinity;for(const [a,b]of r.edges){const vx=b[0]-a[0],vy=b[1]-a[1],den=vx*vx+vy*vy,t=clamp(((cm[0]-a[0])*vx+(cm[1]-a[1])*vy)/Math.max(1e-10,den),0,1);distance=Math.min(distance,Math.hypot(cm[0]-a[0]-vx*t,cm[1]-a[1]-vy*t)*f.scale);}const loops=r.loops.filter(loop=>inside(cm,loop));if(distance<7||loops.length)candidates.push({r,distance,area:loops.length?Math.min(...loops.map(loop=>polygonInfo(loop).area)):Infinity});}
      candidates.sort((a,b)=>(a.distance<7?0:1)-(b.distance<7?0:1)||(a.distance<7?a.distance-b.distance:a.area-b.area));return candidates[0]?.r.p.key||null;}
    function screenHelp(x,y){const key=structureAt(x,y);return key?contextHelp.structureDescription(key,names[key]||anatomy.find(p=>p.key===key)?.name):null;}
    function pick(x,y){const key=structureAt(x,y);return key?selectStructure(key):false;}
    function marks(){const present=new Set([...(lastMetrics.hits||[]).map(p=>p.key),...(lastMetrics.labels||[]).map(p=>p.key)]);return[...markedKeys].map(key=>({key,name:names[key]||anatomy.find(p=>p.key===key)?.name||key,present:present.has(key)}));}
    function clearMarks(){markedKeys.clear();selectedKey=null;for(const p of anatomy)p.mesh.material.emissive?.setHex(0);lastKey='';onChange();}
    function drawLabels(points){labelBoxes=[];
      const used={left:[],right:[]};ctx.font='600 '+labelFont+'px Segoe UI';ctx.textBaseline='alphabetic';
      for(const a of points.sort((a,b)=>a.y-b.y)){
        const side=a.x<W/2?'left':'right',width=ctx.measureText(a.name).width+10;let y=clamp(a.y,48,H-24);
        while(used[side].some(v=>Math.abs(y-v)<labelFont+8)&&y<H-30)y+=labelFont+8;while(used[side].some(v=>Math.abs(y-v)<labelFont+6)&&y>48)y-=labelFont+8;used[side].push(y);
        const x=side==='left'?8:W-width-8,edge=side==='left'?x+width+3:x-3;ctx.strokeStyle=markedKeys.has(a.key)?'#ffe16b':'#9ebbc4';ctx.lineWidth=markedKeys.has(a.key)?2.1:.9;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(edge,y-5);ctx.stroke();
        ctx.fillStyle='#071017ea';ctx.fillRect(x-2,y-labelFont-2,width+4,labelFont+6);labelBoxes.push({key:a.key,name:a.name,x:x-2,y:y-labelFont-2,w:width+4,h:labelFont+6});ctx.fillStyle=markedKeys.has(a.key)?'#ffe16b':'#eaf2f5';ctx.fillText(a.name,x+3,y-1);if(markedKeys.has(a.key)){ctx.beginPath();ctx.arc(a.x,a.y,4,0,Math.PI*2);ctx.fill();}
      }
      ctx.textBaseline='alphabetic';
    }

    function chooseWindow(id){
      const p=windows.find(w=>w.id===id)||windows[0];selected=p.id;windowSelect.value=p.id;
      // Put the foot on a surface window FIRST, then orient using registered
      // anatomical landmarks. Historical abstract probe origins are not skin.
      point.copy(windowPosition(p.id));
      let a=rings.mitral_valve,b=['a4c','a5c','a2c','a4c-rv','sub4'].includes(p.id)?rings.tricuspid_valve:rings.aortic_valve;
      const centre=key=>anatomy.find(p=>p.key===key).sphere.center.clone();
      if(p.id==='rv-inflow'||p.id==='a4c-rv'){a=rings.tricuspid_valve;b=centre('right_ventricle');}
      if(p.id==='rv-outflow'){a=rings.pulmonary_valve;b=centre('right_ventricle');}
      if(p.id==='sub-ivc'){a=centre('inferior_vena_cava_a');const v=anatomy.find(p=>p.key==='inferior_vena_cava_b').v,pts=[];for(let i=0;i<v.length;i+=3)if(v[i+1]>-16&&v[i+1]<-14)pts.push(V(v[i],v[i+1],v[i+2]));b=pts.reduce((s,p)=>s.add(p),V()).multiplyScalar(1/pts.length);}
      if(p.id==='suprasternal'){a=centre('aortic_arch');b=centre('ascending_aorta');}
      let target=a.clone().add(b).multiplyScalar(.5),forward=target.clone().sub(point).normalize(),normal=a.clone().sub(point).cross(b.clone().sub(point)).normalize();
      if(p.id.startsWith('psax')){
        target=p.id==='psax-av'?rings.aortic_valve:p.id==='psax-mv'?rings.mitral_valve:p.id==='psax-apex'?apex.clone().lerp(rings.mitral_valve,.2):apex.clone().add(rings.mitral_valve).multiplyScalar(.5);
        forward=target.clone().sub(point).normalize();normal=rings.mitral_valve.clone().sub(apex).normalize();normal.addScaledVector(forward,-normal.dot(forward)).normalize();
      }
      const side=normal.clone().cross(forward).normalize(),marker=p.id.startsWith('psax')?V(1,1,0):p.id==='a3c'?V(-1,1,0):p.id==='a2c'?V(0,1,0):p.id.startsWith('a')||p.id==='sub4'?V(1,0,0):p.id==='sub-ivc'?V(0,1,0):p.id==='suprasternal'?V(1,1,0):V(-1,1,0);if(side.dot(marker)<0){side.negate();normal.negate();}
      const x=side.clone().negate(),z=forward.clone().negate(),y=z.clone().cross(x).normalize();
      baseRotation.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
      if(p.id==='a2c'){
        const axis=rings.mitral_valve.clone().sub(point).normalize();baseRotation.premultiply(new THREE.Quaternion().setFromAxisAngle(axis,-Math.PI/3));
        const ny=V(0,1,0).applyQuaternion(baseRotation),nz=axis.clone().negate(),nx=ny.clone().cross(nz).normalize();
        if(nx.clone().negate().dot(V(0,1,0))<0)nx.negate();const y=nz.clone().cross(nx).normalize();baseRotation.setFromRotationMatrix(new THREE.Matrix4().makeBasis(nx,y,nz));
      }
      const correction=data.window_alignment?.[p.id];if(correction){baseRotation.multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),(correction.roll_deg||0)*Math.PI/180)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),correction.tilt_deg*Math.PI/180)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),correction.rock_deg*Math.PI/180)).normalize();}
      lastKey='';selectedKey=null;for(const p of anatomy)p.mesh.material.emissive?.setHex(markedKeys.has(p.key)?0x493b0b:0);buildLegend();syncVisibility();
      const guide=data.window_guide.find(w=>w.id===selected);el('practice-thorax-window-note').textContent='Apoyo: '+guide.location;el('practice-thorax-marker-note').textContent='Marca: '+guide.index;

      return{point:point.toArray(),quaternion:baseRotation.toArray()};
    }
    function setVisible(visible){if(visible===states.visible)return;states.visible=visible;group.visible=visible;landmarkLayer.hidden=!visible;if(!visible){canvas.width=previousCanvasSize[0];canvas.height=previousCanvasSize[1];lastKey='';return;}previousCanvasSize=[canvas.width,canvas.height];canvas.width=W;canvas.height=H;syncVisibility();}
    let layerVisibility={surface:true,structures:true,probe:true};
    function setLayerVisibility(value){
      if(layerVisibility.surface===value.surface&&layerVisibility.structures===value.structures)return;
      layerVisibility=value;syncVisibility();
    }
    function syncVisibility(){
      for(const p of anatomy){const toggle=p.kind==='bone'||p.kind==='cartilage'?'practice-thorax-bones':p.kind==='lung'?'practice-thorax-lungs':null;p.mesh.visible=(p.kind==='bone'||p.kind==='cartilage'?layerVisibility.surface:layerVisibility.structures)&&(p.kind==='liver'?(selected==='sub4'||selected==='sub-ivc'):!toggle||el(toggle).checked);}
      skin.visible=layerVisibility.surface;skin.material.opacity=Number(el('practice-thorax-skin').value);lastKey='';
    }
    for(const id of ['practice-thorax-bones','practice-thorax-lungs','practice-thorax-skin','practice-thorax-guides','practice-thorax-locators','practice-thorax-focus','practice-acoustic'])el(id).oninput=()=>{syncVisibility();onChange();};
    function camera(camera,w,h,view,zoom,pan){
      states.view=view;
      const choices={front:V(0,0,1),back:V(0,0,-1),side:V(1,0,0),right:V(-1,0,0),top:V(0,1,0)};
      const az=states.azimuth*Math.PI/180,e=states.elevation*Math.PI/180;
      const d=choices[view]||V(Math.sin(az)*Math.cos(e),Math.sin(e),Math.cos(az)*Math.cos(e));
      const span=Math.max(43,45*h/w)/zoom;camera.left=-span*w/h/2+span*w/h*.10;camera.right=span*w/h/2+span*w/h*.10;camera.top=span/2;camera.bottom=-span/2;
      const target=V(0,-4,0);camera.up.copy(Math.abs(d.y)>.999?V(0,0,-1):V(0,1,0));camera.position.copy(target.clone().addScaledVector(d,95));camera.lookAt(target);camera.updateMatrixWorld(true);
      const delta=V(1,0,0).applyQuaternion(camera.quaternion).multiplyScalar(-pan[0]*span/h).add(V(0,1,0).applyQuaternion(camera.quaternion).multiplyScalar(pan[1]*span/h));camera.position.add(delta);camera.lookAt(target.add(delta));camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    }
    function orbit(dx,dy){
      const start={front:[0,0,1],back:[0,0,-1],side:[1,0,0],right:[-1,0,0],top:[0,1,0]}[states.view];
      if(start){states.azimuth=Math.atan2(start[0],start[2])*180/Math.PI;states.elevation=Math.asin(start[1])*180/Math.PI;}
      states.view='free';states.azimuth-=dx*.35;states.elevation=clamp(states.elevation+dy*.3,-89.5,89.5);
    }
    function slide(dx,dy,camera,w,h){
      const p=point.clone().project(camera),mouse=new THREE.Vector2(p.x+dx/w*2,p.y-dy/h*2);skinRay.setFromCamera(mouse,camera);
      const hit=skinRay.intersectObject(skin,false)[0];if(hit){point.copy(hit.point);lastKey='';}
    }
    function slideAxis(axis,amount){
      const d=V(axis===0?1:0,axis===1?1:0,0).applyQuaternion(baseRotation);
      const x=clamp(point.x+d.x*amount,-widthAt(point.y)*.97,widthAt(point.y)*.97),y=clamp(point.y+d.y*amount,skinConfig.y_min+.5,skinConfig.y_max-.5);
      const z=thoraxSurfaceModel.frontHeight(skinConfig,x,y);point.set(x,y,z);lastKey='';
    }
    function lift(pressure){return point.clone().addScaledVector(V(0,0,1).applyQuaternion(baseRotation),Math.max(0,-pressure)*2);}
    function field(spec,depthCm){
      const id=spec.id+':'+depthCm;if(fieldCache?.id===id)return fieldCache;
      const triangles=probeModels.fieldTrianglesCm(spec,depthCm);
      let span=0,depth=depthCm;
      for(const triangle of triangles)for(const [x,y] of triangle){span=Math.max(span,Math.abs(x));depth=Math.max(depth,y);}
      const pixelsPerCm=Math.min((W-42)/(2*span),(H-54)/depth),cx=W/2,cy=28;
      fieldCache={id,triangles,scale:pixelsPerCm,cx,cy,span,depth};return fieldCache;
    }
    function fieldPath(f){
      ctx.beginPath();for(const tri of f.triangles){tri.forEach((p,i)=>i?ctx.lineTo(f.cx+p[0]*f.scale,f.cy+p[1]*f.scale):ctx.moveTo(f.cx+p[0]*f.scale,f.cy+p[1]*f.scale));ctx.closePath();}
    }
    // Clip a section edge against the actual probe-field triangles. Merged
    // intervals are reused in 3D, labels and monitor; no image-only anatomy.
    function clipEdge(a,b,f){
      const intervals=[];
      for(const tri of f.triangles){
        const area=(tri[1][0]-tri[0][0])*(tri[2][1]-tri[0][1])-(tri[1][1]-tri[0][1])*(tri[2][0]-tri[0][0]),sign=area>=0?1:-1;
        let lo=0,hi=1,valid=true;
        for(let i=0;i<3;i++){const p=tri[i],q=tri[(i+1)%3],ex=q[0]-p[0],ey=q[1]-p[1],da=sign*(ex*(a[1]-p[1])-ey*(a[0]-p[0])),db=sign*(ex*(b[1]-p[1])-ey*(b[0]-p[0]));
          if(da<0&&db<0){valid=false;break;}if(da<0)lo=Math.max(lo,da/(da-db));else if(db<0)hi=Math.min(hi,da/(da-db));if(lo>hi){valid=false;break;}
        }if(valid&&hi-lo>1e-7)intervals.push([lo,hi]);
      }
      if(!intervals.length)return[];intervals.sort((a,b)=>a[0]-b[0]);const merged=[intervals[0]];
      for(const r of intervals.slice(1)){const last=merged.at(-1);if(r[0]<=last[1]+1e-6)last[1]=Math.max(last[1],r[1]);else merged.push(r);}
      return merged.map(([lo,hi])=>[[a[0]+(b[0]-a[0])*lo,a[1]+(b[1]-a[1])*lo],[a[0]+(b[0]-a[0])*hi,a[1]+(b[1]-a[1])*hi]]);
    }
    function section(part,origin,horizontal,forward,normal){
      const sphere=part.sphere;if(Math.abs(sphere.center.clone().sub(origin).dot(normal))>sphere.radius)return[];
      const v=part.v,h=part.h,x=part.xs,y=part.ys,f=part.f,edges=[];
      for(let i=0;i<h.length;i++){const a=v[i*3]-origin.x,b=v[i*3+1]-origin.y,c=v[i*3+2]-origin.z;h[i]=a*normal.x+b*normal.y+c*normal.z;x[i]=a*horizontal.x+b*horizontal.y+c*horizontal.z;y[i]=a*forward.x+b*forward.y+c*forward.z;}
      for(let i=0;i<f.length;i+=3){const a=f[i],b=f[i+1],c=f[i+2];if((h[a]<0)===(h[b]<0)&&(h[b]<0)===(h[c]<0))continue;
        const points=[];for(const [u,w]of [[a,b],[b,c],[c,a]]){if((h[u]<0)===(h[w]<0))continue;const t=h[u]/(h[u]-h[w]);points.push([x[u]+t*(x[w]-x[u]),y[u]+t*(y[w]-y[u])]);}if(points.length===2)edges.push(points);
      }return edges;
    }
    function draw({origin,rotation:q,spec,contact,marker,imaging,horizontal,forward,normal}){
      const rect=canvas.getBoundingClientRect(),displayWidth=Math.min(rect.width||W,(rect.height||H)*W/H);labelFont=clamp(Math.round(11*W/displayWidth),14,34);
      const key=[labelFont,el('practice-acoustic').checked,el('practice-thorax-focus').checked,el('practice-only-marks').checked,[...markedKeys].sort().join(','),...origin.toArray(),...q.toArray(),spec.id,contact,marker.side,marker.color,imaging.depthCm,imaging.gain,selectedKey,el('practice-cut-highlight').checked,el('practice-target-labels').checked].join(':');if(key===lastKey)return lastMetrics;lastKey=key;
      const started=performance.now(),f=field(spec,imaging.depthCm),sign=marker.side==='right'?-1:1,gain=Math.pow(2,(imaging.gain-50)/25);
      const gray=n=>{const v=clamp(Math.round(n*gain),0,255);return `rgb(${v},${v},${v})`;};
      ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.globalAlpha=1;ctx.lineCap='butt';ctx.lineJoin='miter';
      ctx.clearRect(0,0,W,H);ctx.fillStyle='#05090b';ctx.fillRect(0,0,W,H);ctx.save();fieldPath(f);ctx.clip();ctx.fillStyle=contact?gray(15):'#05090b';ctx.fillRect(0,0,W,H);
      screenRegions=[];labelBoxes=[];screenField={...f,sign};
      const all=[],hits=[],points=[],cutPoints=[],wanted=new Set(recipe().structures.map(([key])=>key));let hash=2166136261,maxPlaneError=0;
      const major=new Set(Object.values(data.window_recipes).flatMap(r=>r.structures.map(([key])=>key)));
      const rank=p=>p.kind!=='heart'?0:p.group==='Válvulas'?50:p.key.includes('papillary')?40:p.key==='interventricular_septum'?30:p.group==='Vasos'?20:10;
      if(contact)for(const p of [...anatomy].sort((a,b)=>rank(a)-rank(b))){
        if(p.kind==='heart'&&el('practice-thorax-focus').checked&&!wanted.has(p.key)&&!major.has(p.key)&&!markedKeys.has(p.key))continue;const emphasized=p.kind!=='heart'||wanted.has(p.key)||markedKeys.has(p.key)||!el('practice-thorax-focus').checked;
        if(p.kind==='liver'&&selected!=='sub4'&&selected!=='sub-ivc')continue;
        const edges=section(p,origin,horizontal,forward,normal);if(!edges.length)continue;const visible=[];for(const edge of edges)visible.push(...clipEdge(edge[0],edge[1],f));if(!visible.length)continue;
        const loops=sectionLoops(edges);ctx.beginPath();for(const loop of loops){loop.forEach(([x,y],i)=>i?ctx.lineTo(f.cx+sign*x*f.scale,f.cy+y*f.scale):ctx.moveTo(f.cx+sign*x*f.scale,f.cy+y*f.scale));ctx.closePath();}
        // Vascular meshes bound the lumen, so leave blood dark. The visible
        // boundary represents the wall; chamber meshes preserve their holes.
        ctx.fillStyle=gray((emphasized?1:.28)*(p.kind==='bone'?38:p.kind==='lung'?24:p.kind==='cartilage'?45:p.kind==='liver'?58:p.group==='Válvulas'?195:p.group==='Vasos'?8:105));if(loops.length)ctx.fill('evenodd');if(p.kind==='heart'||p.kind==='liver')screenRegions.push({p,loops,edges:visible});
        ctx.beginPath();for(const [a,b]of visible){ctx.moveTo(f.cx+sign*a[0]*f.scale,f.cy+a[1]*f.scale);ctx.lineTo(f.cx+sign*b[0]*f.scale,f.cy+b[1]*f.scale);}
        if(p.kind==='heart'){ctx.strokeStyle='#03070b';ctx.lineWidth=4;ctx.stroke();}
        ctx.strokeStyle=gray((emphasized?1:.28)*(p.kind==='heart'?220:p.kind==='lung'?40:p.kind==='liver'?100:p.kind==='bone'?210:68));ctx.lineWidth=p.group==='Válvulas'?2.0:p.group==='Vasos'?1.8:p.kind==='heart'?1.35:1.05;ctx.stroke();
        hits.push({key:p.key,name:p.name,kind:p.kind,segments:visible.length});all.push({p,edges:visible});
        if(wanted.has(p.key)||markedKeys.has(p.key)){
          const a=labelAnchor(p,loops,visible,origin,horizontal,forward,normal);
          if(!clipEdge(a,[a[0]+.001,a[1]+.001],f).length){const e=visible[Math.floor(visible.length/2)];a[0]=(e[0][0]+e[1][0])/2;a[1]=(e[0][1]+e[1][1])/2;}points.push({key:p.key,name:names[p.key]||recipe().structures.find(r=>r[0]===p.key)?.[1]||p.name,x:f.cx+sign*a[0]*f.scale,y:f.cy+a[1]*f.scale,cm:a});
        }
        for(const [a,b]of visible)for(const [x,y]of [a,b]){
          const world=origin.clone().addScaledVector(horizontal,x).addScaledVector(forward,y);maxPlaneError=Math.max(maxPlaneError,Math.abs(world.clone().sub(origin).dot(normal)));if(p.kind==='heart')cutPoints.push(world);
          for(const n of [x,y])hash=Math.imul(hash^Math.round(n*1e5),16777619)>>>0;
        }
      }
      // The isolated acoustic laboratory established this qualitative ray model.
      // Apply it only to the displayed intensities; geometric sections and picks remain intact.
      let shadowedPixels=0;
      const acoustics=contact&&el('practice-acoustic').checked;
      if(acoustics){
        const profile=acousticTeaching.shadowProfile(all.filter(item=>item.p.kind==='bone').flatMap(item=>item.edges),spec.kind,f.span);
        const image=ctx.getImageData(0,0,W,H),pixels=image.data;
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){
          const offset=(y*W+x)*4,base=pixels[offset];if(base<=9||y<f.cy)continue;
          const ray=acousticTeaching.rayAt(profile,spec.kind,f.span,sign*(x-f.cx)/f.scale,(y-f.cy)/f.scale);
          if(ray.distance>ray.first+.20)shadowedPixels++;
          const level=acousticTeaching.intensity(base,ray,acousticTeaching.noise(x,y),.90);
          pixels[offset]=pixels[offset+1]=pixels[offset+2]=level;
        }
        ctx.putImageData(image,0,0);
      }
      const hitKeys=new Set(hits.map(h=>h.key));
      if(wanted.has('lvot')&&['left_ventricle','aortic_valve','ascending_aorta'].every(k=>hitKeys.has(k))){
        const a=rings.aortic_valve.clone().addScaledVector(apex.clone().sub(rings.aortic_valve).normalize(),1.1).sub(origin),cm=[a.dot(horizontal),a.dot(forward)];
        if(Math.abs(a.dot(normal))<1.2&&clipEdge(cm,[cm[0]+.001,cm[1]+.001],f).length){points.push({key:'lvot',name:'TSVI',x:f.cx+sign*cm[0]*f.scale,y:f.cy+cm[1]*f.scale,cm});hitKeys.add('lvot');}
      }
      const highlight=el('practice-cut-highlight').checked;
      if(highlight||markedKeys.size){ctx.strokeStyle='#ffe16b';ctx.globalAlpha=.85;ctx.lineWidth=markedKeys.size?2:.8;ctx.beginPath();for(const item of all)if(markedKeys.size?markedKeys.has(item.p.key):item.p.kind==='heart')for(const [a,b]of item.edges){ctx.moveTo(f.cx+sign*a[0]*f.scale,f.cy+a[1]*f.scale);ctx.lineTo(f.cx+sign*b[0]*f.scale,f.cy+b[1]*f.scale);}ctx.stroke();ctx.globalAlpha=1;}
      ctx.restore();cut.geometry.dispose();cut.geometry=new THREE.BufferGeometry().setFromPoints(cutPoints);cut.visible=highlight&&contact;
      ctx.fillStyle='#a9bec9';ctx.font='12px Segoe UI';for(let d=0;d<=imaging.depthCm;d+=5){const y=f.cy+d*f.scale;ctx.fillText(String(d)+' cm',W-45,y);ctx.fillRect(W-50,y,4,1);}
      ctx.fillStyle=marker.color;ctx.beginPath();ctx.arc(marker.side==='right'?W-22:22,20,6,0,Math.PI*2);ctx.fill();
      if(el('practice-target-labels').checked)drawLabels(points.filter(p=>!el('practice-only-marks').checked||markedKeys.has(p.key)));
      if(!contact){ctx.fillStyle='#d4e0e5';ctx.font='17px Segoe UI';ctx.fillText('Sin apoyo: acerca la sonda',W/2-115,H/2);}
      const cardiac=hits.filter(h=>h.kind==='heart'&&wanted.has(h.key));el('practice-echo-status').textContent=!contact?'Sin apoyo':cardiac.length?cardiac.length+' estructuras principales en el plano'+(shadowedPixels>0?' · sombra ósea':''):'El plano no cruza el corazón';
      el('practice-cut-status').textContent='Amarillo: intersección del mismo plano en 3D y pantalla';
      for(const [key,row]of legendRows){const present=hitKeys.has(key);row.button.dataset.hit=String(present);row.button.setAttribute('aria-pressed',String(markedKeys.has(key)));row.status.textContent=present?(key==='lvot'?'Región visible':'En el plano'):'Fuera del plano';}
      el('practice-thorax-contact').textContent=contact?'Apoyo sobre la piel · tórax y corazón fijos':'Sonda separada de la piel';
      lastMetrics={hash,contact,shadowedPixels,acoustics,hits,marked:[...markedKeys],labelBoxes:labelBoxes.map(b=>({...b})),labelFont,labels:points.map(p=>({key:p.key,name:p.name,cm:p.cm})),imaging:{...imaging},marker:{side:marker.side,color:marker.color},window:selected,origin:origin.toArray(),quaternion:q.toArray(),maxPlaneError,segments:cutPoints.length/2,renderMs:performance.now()-started,pixelSpacing:[1/f.scale,1/f.scale],source:'registered-mesh-section',heartbeat:false};return lastMetrics;
    }
    function diagnostics(){return{window:selected,contact:point.toArray(),baseRotation:baseRotation.toArray(),registration:structuredClone(data.registration),matrix:matrix.toArray(),heartParts:anatomy.filter(p=>p.kind==='heart').length,thoraxParts:data.parts.length,skinInferred:true,visible:states.visible,vascular:structuredClone(vascularChecks),surfaceWindows:Object.fromEntries(['plax','a4c','sub4'].map(id=>[id,windowPosition(id).toArray()])),geometryHash:anatomy.reduce((n,p)=>n+p.v.length+p.f.length,0),echo:structuredClone(lastMetrics)};}
    function helpAt(ray){if(!group.visible)return null;return ray.intersectObjects(anatomy.map(p=>p.mesh),false)[0]?.object.userData.help||{title:'Superficie torácica de apoyo',text:'Piel docente inferida. Slide desplaza el apoyo sobre esta superficie curva; Rotate, Tilt y Rock conservan ese punto. El tórax y el corazón permanecen fijos.'};}
    chooseWindow('plax');
    return{group,skin,chooseWindow,setLayerVisibility,setVisible,isVisible:()=>states.visible,camera,orbit,slide,slideAxis,lift,draw,renderGuides,helpAt,screenHelp,pick,marks,selectStructure,clearMarks,orientation:()=>baseRotation.clone(),position:()=>point.clone(),depth:DEPTH,diagnostics,metrics:()=>structuredClone(lastMetrics)};
  }
  return{create};
})();
