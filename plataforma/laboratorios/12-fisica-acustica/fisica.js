// Pulse-echo model in cm, MHz and relative pressure amplitude. No image dependency.
const acousticPhysics = (() => {
  const materials = Object.freeze({
    gel: {z:1.5, alpha:0.03, scatter:0},
    fat: {z:1.38, alpha:0.60, scatter:.012},
    muscle: {z:1.70, alpha:0.50, scatter:.024},
    myocardium: {z:1.72, alpha:0.48, scatter:.043},
    blood: {z:1.61, alpha:0.15, scatter:.0014},
    fibrous: {z:1.85, alpha:1.0, scatter:.045},
    fluid: {z:1.50, alpha:.02, scatter:.00015},
    bone: {z:7.8, alpha:15, scatter:.1},
    air: {z:.0004, alpha:100, scatter:0},
    unassigned: {z:1.60, alpha:.50, scatter:.00015}
  });
  const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
  function reflection(z1,z2) { return (z2-z1)/(z2+z1); }
  function specularAmplitude(z1,z2,cosine,roughness=.25){const c=clamp(Math.abs(cosine),0,1),angle=Math.acos(c),r=clamp(roughness,.04,1),lobe=Math.exp(-.5*(angle/r)**2);return Math.abs(reflection(z1,z2))*(.12*r+.88*lobe);}
  function transmission(z1,z2) {return 1-reflection(z1,z2)**2;}
  function attenuation(alpha,freq,cm) {return 10**(-2*alpha*freq*cm/20);}
  function tgc(depth, maxDepth, band=[1,1,1]) {
    const x=clamp(depth/maxDepth,0,1)*2, i=Math.min(1,Math.floor(x)), t=x-i;
    return band[i]*(1-t)+band[i+1]*t;
  }
  function compress(amplitude,range=55,gain=1) {
    return clamp((20*Math.log10(Math.max(1e-12,amplitude*gain))+range)/range,0,1);
  }
  function widthAt(depth,focus,frequency) {
    const wavelength=.154/frequency;
    return Math.hypot(2*wavelength,.035*(depth-focus));
  }
  function axialWidth(frequency,cycles=2){return .154*cycles/(2*frequency);}
  // Hash-derived, smoothly correlated quadrature fields yield a stable speckle envelope.
  function hash(x,y,seed) {
    let h=Math.imul(x+seed,374761393)^Math.imul(y+seed,668265263);
    h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;
  }
  function gaussian(x,y,seed){return Math.sqrt(-2*Math.log(Math.max(1e-8,hash(x,y,seed))))*Math.cos(2*Math.PI*hash(x,y,seed+157));}
  function correlatedGaussian(x,y,seed){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,a=fx*fx*(3-2*fx),b=fy*fy*(3-2*fy),w0=(1-a)*(1-b),w1=a*(1-b),w2=(1-a)*b,w3=a*b;return(w0*gaussian(ix,iy,seed)+w1*gaussian(ix+1,iy,seed)+w2*gaussian(ix,iy+1,seed)+w3*gaussian(ix+1,iy+1,seed))/Math.hypot(w0,w1,w2,w3);}
  function speckle(x,y) {
    return Math.hypot(correlatedGaussian(x,y,19),correlatedGaussian(x,y,73))/Math.sqrt(Math.PI/2);
  }
  // Follow a single geometrical ray. Transmission is applied twice (outward and return).
  function trace(ids,step,frequency,out,options={}) {
    const catalog=options.catalog||materials, background=options.background??'gel';
    let energy=1, previous=catalog[background];
    for(let i=0;i<ids.length;i++){
      const current=catalog[ids[i]]||catalog[background];
      const r=Math.abs(reflection(previous.z,current.z));
      const echo=energy*(options.incidence===undefined?r:specularAmplitude(previous.z,current.z,options.incidence(i),options.roughness??.25));
      energy*=transmission(previous.z,current.z);
      const grain=options.grain?options.grain(i):1;
      out[i]=echo+energy*(current.scatter*grain+(options.interfaceEcho?.(i)||0));
      energy*=options.attenuationTable?.[ids[i]]??attenuation(current.alpha,frequency,step);
      previous=current;
    }
    return energy;
  }
  return {materials,reflection,specularAmplitude,transmission,attenuation,tgc,compress,widthAt,axialWidth,speckle,trace};
})();
