// Qualitative teaching model: straight rays and a near-surface reflector.
// No tissue-specific calibration, diffraction, or clinical measurement.
const acousticTeaching=(()=>{
 const bins=257;
 function shadowProfile(edges,kind,span){
  const rays=new Float64Array(bins);rays.fill(Infinity);
  if(kind!=='linear'&&kind!=='sector')return rays;
  for(let i=0;i<bins;i++){
   const unit=(i/(bins-1)*2-1),angle=unit*Math.PI/2,dx=kind==='linear'?0:Math.sin(angle),dy=kind==='linear'?1:Math.cos(angle),ox=kind==='linear'?unit*span:0;
   for(const [[ax,ay],[bx,by]] of edges){
    const sx=bx-ax,sy=by-ay,det=dx*sy-dy*sx;
    if(Math.abs(det)<1e-10)continue;
    const t=((ax-ox)*sy-ay*sx)/det,u=((ax-ox)*dy-ay*dx)/det;
    if(t>=0&&u>=0&&u<=1)rays[i]=Math.min(rays[i],t);
   }
  }
  return rays;
 }
 function rayAt(profile,kind,span,x,d){
  const unit=kind==='linear'?x/Math.max(.001,span):Math.atan2(x,d)/(Math.PI/2),i=Math.max(0,Math.min(bins-1,Math.round((unit+1)/2*(bins-1))));
  return{distance:kind==='linear'?d:Math.hypot(x,d),first:profile[i]};
 }
 function intensity(base,ray,scatter,shadowStrength=.90){
  if(base<=9)return base;
  const shadow=ray.distance>ray.first+.20?1-shadowStrength:1;
  const grain=.72+.56*scatter;return Math.max(0,Math.min(255,Math.round(base*grain*shadow)));
 }
 function noise(x,y){let n=Math.imul(x+1,73856093)^Math.imul(y+1,19349663);n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967295;}
 return{shadowProfile,rayAt,intensity,noise};
})();
