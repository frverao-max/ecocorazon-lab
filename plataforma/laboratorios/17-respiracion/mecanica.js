// Illustrative respiratory displacement field in patient coordinates (+X left, +Y superior, +Z anterior).
const respiratoryMechanics=(()=>{
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=v=>{const x=clamp(v,0,1);return x*x*(3-2*x);};
 function at(phase,inspiratoryFraction=.40){const p=((phase%1)+1)%1;return p<inspiratoryFraction?smooth(p/inspiratoryFraction):1-smooth((p-inspiratoryFraction)/(1-inspiratoryFraction));}
 function point(x,y,z,breath,kind='thorax'){
  if(!breath)return[x,y,z];
  const anterior=smooth((z+7)/15),lower=1-smooth((y+1)/15),upper=smooth((y+10)/15),lateral=smooth(Math.abs(x)/12),posterior=smooth((z+10)/8);
  if(kind==='liver'||kind==='diaphragm'){const attachment=kind==='diaphragm'?1-.85*smooth(Math.abs(x)/13):.75+.25*lower;return[x+.10*breath*Math.sign(x)*lateral,y-.85*breath*attachment,z+.13*breath*anterior];}
  // Pump-handle anterior elevation and bucket-handle lateral expansion. The posterior margin is fixed.
  return[x+Math.sign(x)*.33*breath*lateral*lower*posterior,y+(.24*anterior*upper+.18*lateral*lower)*breath*posterior,z+(.40*anterior*upper+.18*lateral*lower)*breath*posterior];
 }
 function prepare(rest,kind){const delta=new Float32Array(rest.length);for(let i=0;i<rest.length;i+=3){const p=point(rest[i],rest[i+1],rest[i+2],1,kind);delta[i]=p[0]-rest[i];delta[i+1]=p[1]-rest[i+1];delta[i+2]=p[2]-rest[i+2];}return delta;}
 function apply(rest,output,delta,breath){for(let i=0;i<rest.length;i++)output[i]=rest[i]+delta[i]*breath;return output;}
 function diaphragm(){const vertices=[],indices=[],rings=18,segments=64;for(let j=0;j<=rings;j++){const r=j/rings;for(let i=0;i<segments;i++){const a=2*Math.PI*i/segments,x=13*r*Math.cos(a),z=7.4*r*Math.sin(a)-1,y=-10.5+3.4*(1-r*r)+.35*(x>0?1:-1)*(1-r);vertices.push(x,y,z);}}for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){const a=j*segments+i,b=j*segments+(i+1)%segments,c=a+segments,d=b+segments;indices.push(a,c,b,b,c,d);}return{vertices:Float32Array.from(vertices),indices};}
 return{at,point,prepare,apply,diaphragm};
})();
