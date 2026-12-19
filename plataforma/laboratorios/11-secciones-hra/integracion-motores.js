// Translate closed anatomical contours into acoustic materials, preserving holes.
const atlasAcousticRegions=(()=>{
  function contains(loop,point){let inside=false;for(let i=0,j=loop.length-1;i<loop.length;j=i++){
    const a=loop[i],b=loop[j];if((a[1]>point[1])!==(b[1]>point[1])&&point[0]<(b[0]-a[0])*(point[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  }return inside;}
  function area(loop){let sum=0;for(let i=0,j=loop.length-1;i<loop.length;j=i++)sum+=loop[j][0]*loop[i][1]-loop[i][0]*loop[j][1];return Math.abs(sum)/2;}
  function hull(points){
    const sorted=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    function half(list){const result=[];for(const p of list){while(result.length>1&&turn(result.at(-2),result.at(-1),p)<=0)result.pop();result.push(p);}return result;}
    const lower=half(sorted),upper=half(sorted.reverse());return lower.slice(0,-1).concat(upper.slice(0,-1));
  }
  function classify(key,kind,loops){
    if(!loops.length)return[];
    if(kind==='bone'||kind==='lung'||kind==='cartilage'||kind==='liver')return[{material:{bone:'bone',lung:'air',cartilage:'fibrous',liver:'muscle'}[kind],loops}];
    if(kind==='vessel')return[{material:'blood',loops}];
    if(/valve|papillary/.test(key))return[{material:'fibrous',loops}];
    const ordered=loops.map(loop=>({loop,area:area(loop)})).sort((a,b)=>b.area-a.area),holes=[];
    for(let i=1;i<ordered.length;i++){const p=ordered[i].loop[0],parents=ordered.slice(0,i).filter(e=>contains(e.loop,p)).length;if(parents%2)holes.push(ordered[i].loop);}
    const isChamber=/ventricle|cardiac_atrium/.test(key)&&!key.includes('septum');
    const inferred=isChamber&&!holes.length&&ordered[0].area>.1?hull(ordered[0].loop):[];
    return[...(holes.length?[{material:'blood',loops:holes}]:inferred.length>2?[{material:'blood',loops:[inferred,...loops],mode:'cavity'}]:[]),{material:'myocardium',loops}];
  }
  return{classify};
})();
