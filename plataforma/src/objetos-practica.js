// Geometric teaching phantom in cm. Image and coloured 3D contour share the
// same sampled plane and field; no acoustic propagation, Doppler or diagnosis.
const practiceObjects=(()=>{
  const W=256,H=240,BASE=4.8,CUT='#ffe16b',V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function field(spec,depth){
    const triangles=probeModels.fieldTrianglesCm(spec,depth);
    let span=0;for(const triangle of triangles)for(const point of triangle)span=Math.max(span,Math.abs(point[0]));span=Math.max(span*1.035,depth*W/(2*H));const displayDepth=2*span*H/W;
    const mask=new Uint8Array(W*H),edge=(ax,ay,bx,by,x,y)=>(x-ax)*(by-ay)-(y-ay)*(bx-ax);
    for(const triangle of triangles){
      const t=triangle.map(([x,y])=>[(x/span+1)*W/2,y/displayDepth*H]);
      const minX=clamp(Math.floor(Math.min(...t.map(v=>v[0]))),0,W-1),maxX=clamp(Math.ceil(Math.max(...t.map(v=>v[0]))),0,W-1),minY=clamp(Math.floor(Math.min(...t.map(v=>v[1]))),0,H-1),maxY=clamp(Math.ceil(Math.max(...t.map(v=>v[1]))),0,H-1);
      for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){const a=edge(...t[0],...t[1],x+.5,y+.5),b=edge(...t[1],...t[2],x+.5,y+.5),c=edge(...t[2],...t[0],x+.5,y+.5);if(a>=0&&b>=0&&c>=0||a<=0&&b<=0&&c<=0)mask[y*W+x]=1;}
    }
    return{mask,span,displayDepth};
  }
  function noise(x,y,z){let n=(Math.floor(Math.round(x*1e8)/1e8*25)*73856093)^(Math.floor(Math.round(y*1e8)/1e8*25)*19349663)^(Math.floor(Math.round(z*1e8)/1e8*25)*83492791);n=Math.imul(n^(n>>>13),1274126177);return(n^(n>>>16))&255;}
  function localPoint(x,y,z,e){return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];}
  function sample(x,y,z,items,grain){
    if(grain===undefined){if(z>0)return{value:0,id:null};grain=noise(x,y,z)/255;}
    for(let i=0;i<items.length;i++){
      const item=items[i];let [a,b,c]=item.inverse?localPoint(x,y,z,item.inverse):[x-item.position[0],y-item.position[1],z-item.position[2]];if(item.deformation)[a,b,c]=item.deformation.inverse(a,b,c);
      const distance=item.kind==='vessel'?Math.max(Math.hypot(a,c)-item.radius,Math.abs(b)-item.length/2):Math.hypot(a,b,c)-item.radius;
      if(distance<.10)return{value:distance>-(item.wall??.13)?175+grain*70:item.kind==='solid'?67+grain*67:3+grain*5,id:item.id,index:i+1};
    }
    return{value:23+grain*24,id:null,index:0};
  }
  // Boundaries between classified pixels. Both views use these SAME segments.
  function contours(labels){
    const lines=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const a=labels[y*W+x];if(x===0&&a)lines.push([x,y,x,y+1]);if(y===0&&a)lines.push([x,y,x+1,y]);
      const right=x+1<W?labels[y*W+x+1]:0,bottom=y+1<H?labels[(y+1)*W+x]:0;
      if(a!==right&&(a||right))lines.push([x+1,y,x+1,y+1]);if(a!==bottom&&(a||bottom))lines.push([x,y+1,x+1,y+1]);
    }return lines;
  }
  function create(scene,config,onChange,stage){
    const group=new THREE.Group();scene.add(group);const compression=practiceCompression.create(config.compression);
    const canvas=el('practice-echo'),ctx=canvas.getContext('2d');canvas.width=W;canvas.height=H;
    const tags=new Map();const labelLayer=document.createElement('div');labelLayer.className='practice-structure-labels';stage.append(labelLayer);
    const pixels=ctx.createImageData(W,H),labels=new Uint8Array(W*H),items=[],meshes=new Map(),templates=new Map(config.catalog.map(t=>[t.kind,t]));
    const markedIds=new Set();let screenLabelBoxes=[];
    let sequence=0,selected=null,cachedField=null,cacheKey='',lastKey='',lastMetrics={hash:0,hits:{},supported:true},surfaceMatrix=new THREE.Matrix4(),surfaceInverse=new THREE.Matrix4();
    const cutBuffer=new THREE.Float32BufferAttribute(new Float32Array((W*H*2+W+H)*6),3).setUsage(THREE.DynamicDrawUsage);
    const cutGeometry=new THREE.BufferGeometry().setAttribute('position',cutBuffer);cutGeometry.setDrawRange(0,0);
    const cut=new THREE.LineSegments(cutGeometry,new THREE.LineBasicMaterial({color:CUT,transparent:true,opacity:1,depthTest:false,depthWrite:false}));cut.renderOrder=31;cut.frustumCulled=false;group.add(cut);
    function matrix(item){const local=new THREE.Matrix4().compose(V(...item.position),new THREE.Quaternion().setFromEuler(new THREE.Euler(...item.angles.map(n=>n*Math.PI/180),'XYZ')),V(item.scale,item.scale,item.scale));return item.linked?surfaceMatrix.clone().multiply(local):local;}
    function transform(item){const g=meshes.get(item.id);g.matrix.copy(matrix(item));g.matrixWorldNeedsUpdate=true;}
    function dispose(id){markedIds.delete(id);const tag=tags.get(id);if(tag){tag.hidden=true;tag.remove?.();tags.delete(id);}const g=meshes.get(id);if(!g)return;group.remove(g);g.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});meshes.delete(id);}
    function build(item){
      const g=new THREE.Group();g.matrixAutoUpdate=false;g.userData.targetId=item.id;
      if(item.kind==='vessel'){
        const material=new THREE.MeshStandardMaterial({color:item.vesselType==='artery'?0xcd927a:0x6a9ebc,roughness:.66,side:THREE.DoubleSide});g.add(new THREE.Mesh(new THREE.CylinderGeometry(item.radius,item.radius,item.length,48,36,true),material));
        const inner=Math.max(.1,item.radius-(item.wall??.13));g.add(new THREE.Mesh(new THREE.CylinderGeometry(inner,inner,item.length,48,36,true),material));for(const y of [-item.length/2,item.length/2]){const ring=new THREE.Mesh(new THREE.RingGeometry(inner,item.radius,48),new THREE.MeshStandardMaterial({color:item.vesselType==='artery'?0xe7b399:0x99c9e3,roughness:.6,side:THREE.DoubleSide}));ring.rotation.x=Math.PI/2;ring.position.y=y;g.add(ring);}
      }else g.add(new THREE.Mesh(new THREE.SphereGeometry(item.radius,40,28),new THREE.MeshStandardMaterial({color:item.kind==='cyst'?0x6bb4d6:0xc1a06d,roughness:.55,transparent:item.kind==='cyst',opacity:item.kind==='cyst'?.62:1})));
      const tag=document.createElement('span');tag.className='practice-structure-label';tag.textContent='3 · '+item.name;tag.style.borderColor=item.kind==='vessel'?(item.vesselType==='artery'?'#e7b399':'#99c9e3'):'#d8c696';labelLayer.append(tag);tags.set(item.id,tag);
      g.traverse(m=>{if(m.geometry)m.userData.restPositions=m.geometry.attributes.position.array.slice();});group.add(g);meshes.set(item.id,g);transform(item);
    }
    function update(){
      const select=el('practice-target-selected');select.replaceChildren();for(const item of items)select.add(new Option(item.name,item.id));select.value=selected||'';
      const item=items.find(o=>o.id===selected),empty=!item;
      for(const id of ['practice-target-selected','practice-target-remove','practice-target-x','practice-target-y','practice-target-depth','practice-target-linked','practice-target-scale',...['0','1','2'].map(i=>'practice-target-angle-'+i)])el(id).disabled=empty;
      el('practice-target-count').textContent=items.length+' / '+config.max_objects;el('practice-add-artery').disabled=items.length>=config.max_objects;el('practice-add-pair').disabled=items.length+2>config.max_objects;el('practice-vessel-settings').hidden=!item||item.kind!=='vessel';el('practice-vessel-type').value=item?.vesselType||'vein';el('practice-vessel-fill').value=item?.internalSupport??.25;el('practice-vessel-fill-value').textContent=(item?.internalSupport??.25)<.33?'Baja':(item?.internalSupport??.25)<.66?'Media':'Alta';
      for(const axis of ['x','y','depth']){const n=item?(axis==='depth'?-item.position[2]:item.position[axis==='x'?0:1]):0,input=el('practice-target-'+axis);input.min=Math.min(axis==='depth'?.5:-8,n);input.max=Math.max(8,n);input.value=n;el('practice-target-'+axis+'-value').textContent=n.toFixed(1)+' cm';}
      for(let i=0;i<3;i++){el('practice-target-angle-'+i).value=item?.angles[i]||0;el('practice-target-angle-'+i+'-value').textContent=(item?.angles[i]||0).toFixed(1).replace('.0','')+'°';}
      el('practice-target-scale').min=Math.min(.5,item?.scale||1);el('practice-target-scale').max=Math.max(2,item?.scale||1);el('practice-target-scale').value=item?.scale||1;el('practice-target-scale-value').textContent=(item?.scale||1).toFixed(2)+'×';el('practice-target-linked').checked=item?.linked||false;
      el('practice-target-frame').textContent=item?.linked?'Ligado a la superficie: se mueve con ella.':'Independiente: la superficie puede moverse sin este objeto.';
      el('practice-target-description').textContent=item?item.description:'Añade un objeto para explorar su corte.';for(const kind of templates.keys())el('practice-add-'+kind).disabled=items.length>=config.max_objects;
      lastKey='';onChange();
    }
    function add(kind,type='vein',at){const template=templates.get(kind);if(!template||items.length>=config.max_objects)return;const number=items.filter(o=>o.kind===kind).length,position=at?[...at]:[...template.position];if(!at)position[1]+=number*1.4;const item={...template,position,angles:[0,0,0],scale:1,linked:true,id:'target-'+(++sequence),name:kind==='vessel'?(type==='artery'?'Arteria':'Vena')+(number?' '+sequence:''):template.name+(number?' '+sequence:'')};if(kind==='vessel'){item.vesselType=type;item.wall=template.radius*(type==='artery'?.20:.08);item.internalSupport=config.compression.profiles[type].default_fill;}items.push(item);selected=item.id;build(item);update();return item;}
    el('practice-add-artery').onclick=()=>add('vessel','artery');
    el('practice-add-pair').onclick=()=>{if(items.length+2<=config.max_objects){add('vessel','vein',[-1.05,0,-2.4]);add('vessel','artery',[1.05,0,-2.4]);}};
    el('practice-vessel-type').onchange=()=>{const item=items.find(o=>o.id===selected);if(item?.kind==='vessel'){item.vesselType=el('practice-vessel-type').value==='artery'?'artery':'vein';item.wall=item.radius*(item.vesselType==='artery'?.20:.08);item.name=item.vesselType==='artery'?'Arteria':'Vena';item.internalSupport=config.compression.profiles[item.vesselType].default_fill;dispose(item.id);build(item);update();}};
    el('practice-vessel-fill').oninput=()=>{const item=items.find(o=>o.id===selected);if(item?.kind==='vessel'){item.internalSupport=clamp(Number(el('practice-vessel-fill').value),0,1);update();}};
    function prepareVascularPair(){while(items.length){selected=items.at(-1).id;remove();}add('vessel','vein',[-1.05,0,-2.4]);add('vessel','artery',[1.05,0,-2.4]);}
    function remove(){const i=items.findIndex(o=>o.id===selected);if(i<0)return;dispose(selected);items.splice(i,1);selected=items.at(-1)?.id||null;update();}
    for(const kind of templates.keys())el('practice-add-'+kind).onclick=()=>add(kind);el('practice-target-remove').onclick=remove;el('practice-target-selected').onchange=()=>{selected=el('practice-target-selected').value;update();};
    for(const axis of ['x','y','depth'])el('practice-target-'+axis).oninput=()=>{const item=items.find(o=>o.id===selected);if(!item)return;const input=el('practice-target-'+axis);item.position[axis==='x'?0:axis==='y'?1:2]=(axis==='depth'?-1:1)*Number(input.value);transform(item);update();};
    for(let i=0;i<3;i++)el('practice-target-angle-'+i).oninput=()=>{const item=items.find(o=>o.id===selected);if(item){item.angles[i]=clamp(Number(el('practice-target-angle-'+i).value),-180,180);transform(item);update();}};
    el('practice-target-scale').oninput=()=>{const item=items.find(o=>o.id===selected);if(item){item.scale=clamp(Number(el('practice-target-scale').value),.5,2);transform(item);update();}};
    el('practice-target-linked').oninput=()=>{
      const item=items.find(o=>o.id===selected);if(!item)return;const world=matrix(item);item.linked=el('practice-target-linked').checked;
      const next=item.linked?surfaceInverse.clone().multiply(world):world,p=V(0,0,0),q=new THREE.Quaternion(),s=V(1,1,1);next.decompose(p,q,s);
      item.position=p.toArray();const e=new THREE.Euler().setFromQuaternion(q,'XYZ');item.angles=[e.x,e.y,e.z].map(n=>n*180/Math.PI);item.scale=s.x;transform(item);update();
    };
    for(const id of ['practice-target-visible','practice-cut-highlight'])el(id).oninput=()=>{lastKey='';onChange();};
    function renderLabels(camera,w,h,visible){labelLayer.hidden=!visible||!el('practice-target-labels').checked;for(const item of items){const tag=tags.get(item.id),p=V(0,0,0).applyMatrix4(matrix(item));p.project(camera);const x=(p.x+1)*w/2,y=(1-p.y)*h/2;tag.hidden=Math.abs(p.z)>1||x<0||x>w||y<0||y>h;tag.textContent='3 · '+item.name;tag.style.left=x+'px';tag.style.top=y+'px';}}
    function helpAt(ray){if(!group.visible)return null;const hit=ray.intersectObjects([...meshes.values()],true)[0];if(!hit)return null;let g=hit.object;while(g&&!g.userData.targetId)g=g.parent;const item=items.find(o=>o.id===g?.userData.targetId);if(!item)return null;return{title:'3 · '+item.name,text:item.kind==='vessel'?(item.vesselType==='artery'?'Arteria del fantoma: pared más gruesa y mayor soporte interno de referencia; resiste más la carga en esta ilustración.':'Vena del fantoma: pared fina y menor soporte interno de referencia; se aplana con mayor facilidad al presionar.')+' Activa Realismo para compararla; su corte aparece en la pantalla. Los colores 3D identifican objetos, no son Doppler.':item.description};}
    function setFrame(matrix){surfaceMatrix.copy(matrix);surfaceInverse.copy(matrix).invert();for(const item of items)transform(item);}
    function draw({origin,rotation,spec,contact,marker,frame,contactLoad,imaging,horizontal,forward:down,normal}){
      setFrame(frame);group.visible=el('practice-target-visible').checked;cut.visible=group.visible&&el('practice-cut-highlight').checked&&contact;
      const key=[el('practice-only-marks').checked,[...markedIds].sort().join(','),...origin.toArray(),...rotation.toArray(),...frame.elements,spec.id,contact,marker.side,marker.color,marker.size,marker.teaching,el('practice-target-visible').checked,el('practice-cut-highlight').checked,JSON.stringify(items),JSON.stringify(contactLoad),imaging.depthCm,imaging.gain].join(':');if(key===lastKey)return lastMetrics;lastKey=key;
      const fieldKey=spec.id+':'+imaging.depthCm;if(cacheKey!==fieldKey){cachedField=field(spec,imaging.depthCm);cachedField.edges=contours(cachedField.mask);cacheKey=fieldKey;}
      const hits={},centres={},prepared=items.map(o=>({...o,inverse:matrix(o).invert().elements,deformation:compression.tube(o,matrix(o),frame,contactLoad)}));let hash=2166136261,valid=0;
      const deformations=[];
      for(const item of prepared){let meshHash=2166136261;const g=meshes.get(item.id);g.traverse(m=>{if(!m.geometry)return;const attr=m.geometry.attributes.position,rest=m.userData.restPositions;m.updateMatrix();const inv=m.matrix.clone().invert();for(let i=0;i<attr.count;i++){let p=V(rest[i*3],rest[i*3+1],rest[i*3+2]);if(item.deformation){p.applyMatrix4(m.matrix);p.set(...item.deformation.forward(p.x,p.y,p.z));p.applyMatrix4(inv);}attr.setXYZ(i,p.x,p.y,p.z);for(const v of [p.x,p.y,p.z])meshHash=Math.imul(meshHash^Math.round(v*1e6),16777619)>>>0;}attr.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();});deformations.push({id:item.id,meshHash,model:item.deformation?.summary()||null});}
      const px=pixels.data,depth=imaging.depthCm,gain=Math.pow(2,(imaging.gain-50)/25),span=cachedField.span,sign=marker.side==='right'?-1:1;labels.fill(0);
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const index=y*W+x,offset=index*4,lateral=sign*((x+.5)/W*2-1)*span,d=(y+.5)/H*cachedField.displayDepth;let value=0;
        if(contact&&cachedField.mask[y*W+(sign===-1?W-1-x:x)]){
          const wx=origin.x+lateral*horizontal.x+d*down.x,wy=origin.y+lateral*horizontal.y+d*down.y,wz=origin.z+lateral*horizontal.z+d*down.z,[sx,sy,sz]=localPoint(wx,wy,wz,surfaceInverse.elements);
          if(sz<=1e-8){valid++;const sampled=sample(wx,wy,wz,prepared,noise(sx,sy,sz)/255);value=sampled.value;if(sampled.id){labels[index]=sampled.index;hits[sampled.id]=(hits[sampled.id]||0)+1;const centre=centres[sampled.id]||[0,0];centre[0]+=x;centre[1]+=y;centres[sampled.id]=centre;}}
        }
        value=clamp(Math.round(value*gain),0,255);px[offset]=px[offset+1]=px[offset+2]=value;px[offset+3]=255;hash=Math.imul(hash^value,16777619)>>>0;
      }
      screenLabelBoxes=[];ctx.putImageData(pixels,0,0);const segments=contours(labels);let vertex=0,maxPlaneError=0;
      for(const segment of segments)for(let k=0;k<4;k+=2){const lateral=sign*(segment[k]/W*2-1)*span,d=segment[k+1]/H*cachedField.displayDepth,p=origin.clone().addScaledVector(horizontal,lateral).addScaledVector(down,d);cutBuffer.setXYZ(vertex++,p.x,p.y,p.z);maxPlaneError=Math.max(maxPlaneError,Math.abs(p.clone().sub(origin).dot(normal)));}
      cutBuffer.needsUpdate=true;cutGeometry.setDrawRange(0,vertex);
      function stroke(lines,color,mirror=false){ctx.strokeStyle=color;ctx.lineWidth=1.3;ctx.beginPath();for(const s of lines){ctx.moveTo(mirror?W-s[0]:s[0],s[1]);ctx.lineTo(mirror?W-s[2]:s[2],s[3]);}ctx.stroke();}
      stroke(cachedField.edges,'#40c8e58c',sign===-1);if(el('practice-cut-highlight').checked)stroke(segments,CUT);for(const item of items)if(markedIds.has(item.id)){const chosen=Uint8Array.from(labels,index=>index===items.indexOf(item)+1?1:0);stroke(contours(chosen),CUT);}
      ctx.font='10px Segoe UI';ctx.textBaseline='top';const markerX=marker.side==='right'?W*.95:W*.05;ctx.fillStyle=marker.color;ctx.beginPath();ctx.arc(markerX,10,Math.min(8,2.5*marker.size),0,Math.PI*2);ctx.fill();ctx.fillText('MARCA',marker.side==='right'?markerX-42:markerX+11,5);
      if(contact&&valid){
        ctx.strokeStyle='#6a8390';ctx.fillStyle='#a9bdc5';for(let d=2;d<=depth;d+=2){const y=d/cachedField.displayDepth*H;ctx.beginPath();ctx.moveTo(W-7,y);ctx.lineTo(W,y);ctx.stroke();ctx.fillText(String(d),W-19,y-10);}
        screenLabelBoxes=[];if(el('practice-target-labels').checked)for(const item of items){if(!hits[item.id]||el('practice-only-marks').checked&&!markedIds.has(item.id))continue;const c=centres[item.id],x=clamp(c[0]/hits[item.id]-18,7,W-90),y=clamp(c[1]/hits[item.id]-8,22,H-19);ctx.fillStyle='#09131bbf';ctx.fillRect(x-3,y-2,89,15);screenLabelBoxes.push({key:item.id,x:x-3,y:y-2,w:89,h:15});ctx.fillStyle=markedIds.has(item.id)?CUT:'#d6e6e8';ctx.fillText(item.name,x,y);}
      }else{ctx.fillStyle='#d1e0e7';ctx.font='12px Segoe UI';ctx.fillText(contact?'El haz apunta fuera de la superficie':'Sin apoyo: acerca la sonda',12,H/2);}
      el('practice-echo-status').textContent=!contact?'Sin apoyo':!valid?'Haz fuera de la superficie':Object.keys(hits).length?Object.keys(hits).length+' estructura(s) en el corte':'Sin estructuras en este corte';
      el('practice-cut-status').textContent=segments.length?'Amarillo: este mismo corte del vaso u objeto':'El plano no cruza ninguna estructura';
      lastMetrics={hash,hits,marked:[...markedIds],labelBoxes:screenLabelBoxes.map(b=>({...b})),imaging:{...imaging},deformations,compressionEnabled:!!contactLoad.enabled,supported:contact,validPixels:valid,pixelSpacing:[2*span/W,cachedField.displayDepth/H],marker:{side:marker.side,color:marker.color,size:marker.size},contour:{segments:segments.length,maxPlaneError,color:CUT,visible:cut.visible},objectWorld:items.map(o=>({id:o.id,matrix:matrix(o).elements}))};return lastMetrics;
    }
    el('practice-target-labels').oninput=()=>{lastKey='';onChange();};for(const kind of config.initial)add(kind);
    function itemAt(x,y){if(x<0||x>=W||y<0||y>=H)return null;const box=screenLabelBoxes.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);return box?items.find(p=>p.id===box.key):items[labels[Math.floor(y)*W+Math.floor(x)]-1]||null;}
    function screenHelp(x,y){const item=itemAt(x,y);return item?{title:item.name,text:item.kind==='vessel'?(item.vesselType==='artery'?'Arteria: luz por donde circula la sangre, rodeada por una pared más gruesa en este fantoma.':'Vena: luz de pared fina que se aplana más al activar compresión. No es una prueba diagnóstica.')+' El contorno depende del corte: circular de través y alargado longitudinalmente.':item.description}:null;}
    function selectStructure(key){const item=items.find(p=>p.id===key);if(!item)return false;if(markedIds.has(key))markedIds.delete(key);else markedIds.add(key);lastKey='';onChange();return true;}
    function pick(x,y){const item=itemAt(x,y);return item?selectStructure(item.id):false;}
    function marks(){return items.filter(p=>markedIds.has(p.id)).map(p=>({key:p.id,name:p.name,present:!!lastMetrics.hits?.[p.id]}));}
    function clearMarks(){markedIds.clear();lastKey='';onChange();}
    return{group,draw,add,remove,pick,marks,selectStructure,clearMarks,prepareVascularPair,renderLabels,helpAt,screenHelp,snapshot:()=>structuredClone(items),metrics:()=>structuredClone(lastMetrics),invalidate:()=>{lastKey='';}};
  }
  return{create,sample,field};
})();
