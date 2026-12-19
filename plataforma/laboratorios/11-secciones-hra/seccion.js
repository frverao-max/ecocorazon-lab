// Plane intersection and clipping in spatial centimetres, independent of UI/camera.
const sectionWorkbench=(()=>{
 const projectionBuffers=new WeakMap();
 function intersect(vertices,indices,origin,horizontal,forward,normal){
   const count=vertices.length/3,result=[];let buffer=projectionBuffers.get(vertices);if(!buffer){buffer={h:new Float64Array(count),x:new Float64Array(count),y:new Float64Array(count),projected:new Uint8Array(count)};projectionBuffers.set(vertices,buffer);}const {h,x,y,projected}=buffer;projected.fill(0);let min=Infinity,max=-Infinity;
   for(let i=0;i<count;i++){const a=vertices[i*3]-origin.x,b=vertices[i*3+1]-origin.y,c=vertices[i*3+2]-origin.z;const d=a*normal.x+b*normal.y+c*normal.z;h[i]=d;min=Math.min(min,d);max=Math.max(max,d);}
   if(min>=0||max<0)return result;
   function project(i){if(projected[i])return;const a=vertices[i*3]-origin.x,b=vertices[i*3+1]-origin.y,c=vertices[i*3+2]-origin.z;x[i]=a*horizontal.x+b*horizontal.y+c*horizontal.z;y[i]=a*forward.x+b*forward.y+c*forward.z;projected[i]=1;}
   function crossing(u,v){if((h[u]<0)===(h[v]<0))return null;project(u);project(v);const t=h[u]/(h[u]-h[v]);return[x[u]+t*(x[v]-x[u]),y[u]+t*(y[v]-y[u])];}
   for(let i=0;i<indices.length;i+=3){
     const a=indices[i],b=indices[i+1],c=indices[i+2];
     if((h[a]<0)===(h[b]<0)&&(h[b]<0)===(h[c]<0))continue;
     const points=[];const p=crossing(a,b),q=crossing(b,c),r=crossing(c,a);if(p)points.push(p);if(q)points.push(q);if(r)points.push(r);
     if(points.length===2)result.push(points);
   }
   return result;
 }
 function clip(a,b,triangles){
   const intervals=[];
   for(const tri of triangles){
     const area=(tri[1][0]-tri[0][0])*(tri[2][1]-tri[0][1])-(tri[1][1]-tri[0][1])*(tri[2][0]-tri[0][0]),sign=area>=0?1:-1;
     let lo=0,hi=1,valid=true;
     for(let i=0;i<3;i++){const p=tri[i],q=tri[(i+1)%3],ex=q[0]-p[0],ey=q[1]-p[1],da=sign*(ex*(a[1]-p[1])-ey*(a[0]-p[0])),db=sign*(ex*(b[1]-p[1])-ey*(b[0]-p[0]));if(da<0&&db<0){valid=false;break;}if(da<0)lo=Math.max(lo,da/(da-db));else if(db<0)hi=Math.min(hi,da/(da-db));if(lo>hi){valid=false;break;}}
     if(valid&&hi-lo>1e-7)intervals.push([lo,hi]);
   }
   intervals.sort((a,b)=>a[0]-b[0]);const merged=[];
   for(const item of intervals){const last=merged.at(-1);if(last&&item[0]<=last[1]+1e-6)last[1]=Math.max(last[1],item[1]);else merged.push(item);}
   return merged.map(([lo,hi])=>[[a[0]+(b[0]-a[0])*lo,a[1]+(b[1]-a[1])*lo],[a[0]+(b[0]-a[0])*hi,a[1]+(b[1]-a[1])*hi]]);
 }
 function sectorClipper(triangles){
   // A sector is a convex fan. The outer polygon is built from the exact
   // field triangles, so the common case avoids testing each fan triangle.
   const boundary=[triangles[0][0],...triangles.map(t=>t[1]),triangles.at(-1)[2]],area=boundary.reduce((s,p,i)=>{const q=boundary[(i+1)%boundary.length];return s+p[0]*q[1]-q[0]*p[1];},0),sign=area>=0?1:-1;
   const planes=boundary.map((p,i)=>{const q=boundary[(i+1)%boundary.length],nx=sign*(p[1]-q[1]),ny=sign*(q[0]-p[0]);return[nx,ny,-nx*p[0]-ny*p[1]];});
   return(a,b)=>{let lo=0,hi=1;for(const [nx,ny,c]of planes){const da=nx*a[0]+ny*a[1]+c,db=nx*b[0]+ny*b[1]+c;if(da<0&&db<0)return[];if(da<0)lo=Math.max(lo,da/(da-db));else if(db<0)hi=Math.min(hi,da/(da-db));if(lo>hi)return[];}return hi-lo>1e-7?[[[a[0]+(b[0]-a[0])*lo,a[1]+(b[1]-a[1])*lo],[a[0]+(b[0]-a[0])*hi,a[1]+(b[1]-a[1])*hi]]]:[];};
 }
 function loops(edges){const key=p=>p.map(n=>Math.round(n*1000)).join(','),adj=new Map(),rem=new Set(edges.map((_,i)=>i));edges.forEach((edge,i)=>edge.forEach(point=>{const k=key(point);if(!adj.has(k))adj.set(k,[]);adj.get(k).push(i);}));
   const result=[];while(rem.size){const first=rem.values().next().value,edge=edges[first],start=key(edge[0]);rem.delete(first);const loop=[edge[0],edge[1]];let last=key(edge[1]);while(last!==start){const i=(adj.get(last)||[]).find(i=>rem.has(i));if(i===undefined)break;rem.delete(i);const e=edges[i],next=key(e[0])===last?e[1]:e[0];loop.push(next);last=key(next);}if(last===start&&loop.length>3)result.push(loop);}return result;}
 return{intersect,clip,sectorClipper,loops};
})();
