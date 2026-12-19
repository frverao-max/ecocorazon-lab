// Spatial material raster -> ray transport -> acoustic envelope -> display scan conversion.
const bmodeEngine = (() => {
  const physics=acousticPhysics;
  const palette=Object.keys(physics.materials);
  const ids=Object.fromEntries(palette.map((name,i)=>[name,i]));
  const names=palette.map(name=>physics.materials[name]);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const geometryCache=new Map();
  function scanGeometry(width,height,depth,frequency,kind,theta,span,rays,samples){
    const key=[width,height,depth,frequency,kind,theta,span,rays,samples].join(':');if(geometryCache.has(key))return geometryCache.get(key);
    const displaySpan=Math.max(span,depth*width/(2*height)),displayDepth=2*displaySpan*height/width,step=depth/samples,indices=new Int32Array(rays*samples),grains=new Float32Array(indices.length),rMap=new Float32Array(width*height).fill(-1),sMap=new Float32Array(rMap.length);
    for(let ray=0;ray<rays;ray++){const fraction=ray/(rays-1)*2-1,a=fraction*theta,sin=Math.sin(a),cos=Math.cos(a);for(let s=0;s<samples;s++){const d=(s+.5)*step,x=kind==='linear'?fraction*span:d*sin,y=kind==='linear'?d:d*cos,c=Math.floor((x+span)/(2*span)*width),row=Math.floor(y/depth*height),i=ray*samples+s;indices[i]=c<0||c>=width||row<0||row>=height?-1:row*width+c;grains[i]=physics.speckle(x*frequency*3.8,y*frequency*6.5);}}
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){const lateral=((x+.5)/width*2-1)*displaySpan,vertical=(y+.5)/height*displayDepth,d=kind==='linear'?vertical:Math.hypot(lateral,vertical),a=kind==='linear'?lateral/span:Math.atan2(lateral,vertical)/theta,i=y*width+x;if(Math.abs(a)<=1&&d<depth){rMap[i]=(a+1)*.5*(rays-1);sMap[i]=clamp(d/step-.5,0,samples-1);}}
    const value={displaySpan,displayDepth,step,indices,grains,rMap,sMap};if(geometryCache.size>=4)geometryCache.delete(geometryCache.keys().next().value);geometryCache.set(key,value);return value;
  }
  function rasterize(regions,width,height,span,depth,background='muscle') {
    const grid=new Uint8Array(width*height).fill(ids[background]),interfaceGrid=new Float32Array(width*height);
    const dx=2*span/width,dy=depth/height;
    for(const region of regions){
      const first=ids[region.material];
      if(first===undefined)throw Error('Material desconocido: '+region.material);
      const cavity=region.mode==='cavity',target=cavity?new Uint8Array(grid.length):grid;
      const rows=new Array(height);
      for(const loop of region.loops)for(let i=0,j=loop.length-1;i<loop.length;j=i++){
        const a=loop[j],b=loop[i];if(a[1]===b[1])continue;
        const low=clamp(Math.ceil(Math.min(a[1],b[1])/dy-.5),0,height),high=clamp(Math.ceil(Math.max(a[1],b[1])/dy-.5),0,height),slope=(b[0]-a[0])/(b[1]-a[1]);
        for(let row=low;row<high;row++){if(!rows[row])rows[row]=[];rows[row].push(a[0]+((row+.5)*dy-a[1])*slope);}
      }
      for(let row=0;row<height;row++){
        const crossings=rows[row];if(!crossings)continue;
        crossings.sort((a,b)=>a-b);
        for(let i=0;i+1<crossings.length;i+=2){
          const left=clamp(Math.ceil((crossings[i]+span)/dx-.5),0,width);
          const right=clamp(Math.ceil((crossings[i+1]+span)/dx-.5),0,width);
          target.fill(cavity?1:first,row*width+left,row*width+right);
        }
      }
      if(cavity){
        // A section open at an annulus can have one connected wall contour.
        // Retain only the largest complementary component of its closed envelope.
        const queue=new Int32Array(target.length);let largest=[];
        for(let start=0;start<target.length;start++){
          if(target[start]!==1)continue;
          let head=0,tail=1;queue[0]=start;target[start]=2;
          while(head<tail){const i=queue[head++],x=i%width,y=Math.floor(i/width);
            let n=i-1;if(x>0&&target[n]===1){target[n]=2;queue[tail++]=n;}
            n=i+1;if(x<width-1&&target[n]===1){target[n]=2;queue[tail++]=n;}
            n=i-width;if(y>0&&target[n]===1){target[n]=2;queue[tail++]=n;}
            n=i+width;if(y<height-1&&target[n]===1){target[n]=2;queue[tail++]=n;}
          }
          if(tail>largest.length)largest=Array.from(queue.subarray(0,tail));
        }
        for(const i of largest)grid[i]=first;
      }
      for(const [a,b]of region.edges||[]){
        const vx=b[0]-a[0],vy=b[1]-a[1],length=Math.hypot(vx,vy);if(length<1e-7)continue;
        const steps=Math.max(1,Math.ceil(length/Math.min(dx,dy)*2));
        for(let i=0;i<=steps;i++){const t=i/steps,x=a[0]+vx*t,y=a[1]+vy*t,ix=Math.floor((x+span)/dx),iy=Math.floor(y/dy);if(ix<0||ix>=width||iy<0||iy>=height)continue;
          const distance=Math.max(.001,Math.hypot(x,y)),incidence=Math.abs((-vy*x+vx*y)/(length*distance));
          const properties=physics.materials[region.material],roughness=region.material==='bone'?.28:region.material==='fibrous'?.38:.55;
          const amplitude=physics.specularAmplitude(physics.materials.blood.z,properties.z,incidence,roughness);
          for(let sy=-1;sy<=1;sy++)for(let sx=-1;sx<=1;sx++){
            const px=ix+sx,py=iy+sy;if(px<0||px>=width||py<0||py>=height)continue;
            const offset=py*width+px,weight=1/(1+Math.hypot(sx,sy));interfaceGrid[offset]=Math.max(interfaceGrid[offset],amplitude*weight);
          }
        }
      }
    }
    function indexAt(x,y){const c=Math.floor((x+span)/dx),r=Math.floor(y/dy);return c<0||c>=width||r<0||r>=height?-1:r*width+c;}
    return{grid,interfaceGrid,width,height,span,depth,materialAt(x,y){const i=indexAt(x,y);return i<0?ids.gel:grid[i];},edgeAt(x,y){const i=indexAt(x,y);return i<0?0:interfaceGrid[i];}};
  }
  function render(regions,settings={}) {
    const {width=360,height=320,depth=12,frequency=3,focus=6,gain=2,range=55,tgc=[1,1,1],kind='sector',angle=42,aperture=4.5,rays=192,samples=320,background='muscle'}=settings;
    const theta=angle*Math.PI/180,span=kind==='linear'?aperture/2:depth*Math.sin(theta),raster=rasterize(regions,width,height,span,depth,background),buffer=new Float32Array(rays*samples),sequence=new Uint8Array(samples),interfaceSamples=new Float32Array(samples),out=new Float32Array(samples);
    const {displaySpan,displayDepth,step,indices,grains,rMap,sMap}=scanGeometry(width,height,depth,frequency,kind,theta,span,rays,samples),attenuationTable=names.map(m=>physics.attenuation(m.alpha,frequency,step)),compensation=new Float32Array(samples),blur=new Float32Array(samples);
    for(let s=0;s<samples;s++){const d=(s+.5)*step;compensation[s]=physics.tgc(d,depth,tgc)/physics.attenuation(.36,frequency,d);blur[s]=Math.min(4,physics.widthAt(d,focus,frequency)/(kind==='linear'?2*span/rays:Math.max(.05,d*2*theta/rays))*.45);}
    const axialFactor=Math.min(.35,physics.axialWidth(frequency)/step*.13);
    for(let ray=0;ray<rays;ray++){
      const base=ray*samples;
      for(let s=0;s<samples;s++){
        const i=indices[base+s];sequence[s]=i<0?ids.gel:raster.grid[i];interfaceSamples[s]=i<0?0:raster.interfaceGrid[i];
      }
      physics.trace(sequence,step,frequency,out,{catalog:names,background:ids.gel,grain:i=>grains[base+i],interfaceEcho:i=>interfaceSamples[i],attenuationTable});
      for(let s=0;s<samples;s++){
        // Reference attenuation is a receiver compensation; actual layer attenuation stays in trace().
        const envelope=out[s]*(1-2*axialFactor)+axialFactor*(out[Math.max(0,s-1)]+out[Math.min(samples-1,s+1)]);
        buffer[base+s]=envelope*compensation[s];
      }
    }
    const pixels=new Uint8ClampedArray(width*height*4);let hash=2166136261;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=y*width+x,r=rMap[i],s=sMap[i];
      let level=0;
      if(r>=0){
        const r0=Math.min(rays-1,Math.floor(r)),s0=Math.min(samples-1,Math.floor(s)),r1=Math.min(r0+1,rays-1),s1=Math.min(s0+1,samples-1),rt=r-r0,st=s-s0;
        const v0=buffer[r0*samples+s0]*(1-st)+buffer[r0*samples+s1]*st,v1=buffer[r1*samples+s0]*(1-st)+buffer[r1*samples+s1]*st;
        const rBlur=blur[s0];
        const left=buffer[clamp(Math.round(r-rBlur),0,rays-1)*samples+s0],right=buffer[clamp(Math.round(r+rBlur),0,rays-1)*samples+s0];
        const envelope=(v0*(1-rt)+v1*rt)*.65+(left+right)*.175;
        level=Math.round(255*physics.compress(envelope,range,gain)**1.35);
      }
      const offset=(y*width+x)*4;pixels[offset]=pixels[offset+1]=pixels[offset+2]=level;pixels[offset+3]=255;hash=Math.imul(hash^level,16777619)>>>0;
    }
    return{pixels,width,height,span,depth,displaySpan,displayDepth,hash,raster,buffer,samples,rays};
  }
  return{rasterize,render,ids};
})();
