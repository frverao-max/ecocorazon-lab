// Interpolate authored endpoint normals for animated rendering only.
// Slice geometry always uses current positions; normals do not alter acquisition.
const animatedNormals=(()=>{
 function calculate(vertices,indices){const normals=new Float32Array(vertices.length);for(let i=0;i<indices.length;i+=3){const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3,ux=vertices[b]-vertices[a],uy=vertices[b+1]-vertices[a+1],uz=vertices[b+2]-vertices[a+2],vx=vertices[c]-vertices[a],vy=vertices[c+1]-vertices[a+1],vz=vertices[c+2]-vertices[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const j of [a,b,c]){normals[j]+=x;normals[j+1]+=y;normals[j+2]+=z;}}for(let i=0;i<normals.length;i+=3){const length=Math.hypot(normals[i],normals[i+1],normals[i+2]);if(length){normals[i]/=length;normals[i+1]/=length;normals[i+2]/=length;}}return normals;}
 function prepare(rest,indices,closed,opened){return{rest:calculate(rest,indices),closed:calculate(closed,indices),opened:calculate(opened,indices)};}
 function blend(model,target,t,active=true){if(!active){target.set(model.rest);return;}const a=model.closed,b=model.opened;for(let i=0;i<target.length;i++)target[i]=a[i]+(b[i]-a[i])*t;}
 return{calculate,prepare,blend};
})();
