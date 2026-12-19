'use strict';
// Se conserva la separación de las cuatro mallas. Entre los dos aportes y
// el drenaje solo hay una etapa conceptual. No se dibuja una anastomosis.
const hepaticCircuit=(()=>{
  const H=hepaticAnatomy,T=hepaticTriad;
  const stages=[
    {from:0,to:.32,plane:'hilum',title:'Doble aporte',caption:'La arteria hepática y la vena porta aportan sangre al hígado por ramas distintas.'},
    {from:.32,to:.47,plane:'portal',title:'Sinusoides',caption:'La sangre se mezcla en los sinusoides y pasa a las venas centrales. Escala microscópica sin modelar.'},
    {from:.47,to:.76,plane:'junction',title:'Drenaje',caption:'Las venas derecha, media e izquierda desembocan en la cava. El caudado también tiene drenaje directo.'},
    {from:.76,to:1,plane:'sagittal',title:'VCI → AD',caption:'La cava inferior lleva el retorno hepático a la aurícula derecha por su cara inferior.'}
  ];
  function track(points){
    const nodes=points.map(H.xyz),distances=[0];
    for(let i=1;i<nodes.length;i++)distances.push(distances[i-1]+nodes[i-1].distanceTo(nodes[i]));
    const length=distances.at(-1);
    if(!length)throw Error('Trayecto hepático degenerado');
    function at(t){
      if(t<=0)return nodes[0].clone();
      if(t>=1)return nodes.at(-1).clone();
      const d=t*length,i=distances.findIndex(s=>s>=d);
      return nodes[i-1].clone().lerp(nodes[i],(d-distances[i-1])/(distances[i]-distances[i-1]));
    }
    return {nodes,length,distances,at};
  }
  const incoming=[
    ...H.trees.portal.filter(b=>b.segment!=null).map(branch=>({branch,layer:'portalLayer',color:'#b0fa68',
      line:track(hepaticTrees.portalRoute(H.trees.portal,branch))})),
    ...T.arteries.filter(b=>b.segment!=null).map(branch=>({branch,layer:'arteryLayer',color:'#ff7566',line:track(T.route(branch))}))
  ];
  const outgoing=H.trees.outflow.map(branch=>{
    const {path,join}=hepaticTrees.venousRoute(branch,H.cava,H.branches);
    const node=H.cava.path.indexOf(path[join]);
    if(node<0)throw Error('Falta la unión de '+branch.id+' con la VCI');
    const trunk=branch.owner?H.branches[branch.owner-1]:H.cava;
    return {branch,layer:'outflowLayer',color:trunk.color,node,line:track(path.slice(0,join+1))};
  });
  const sets=Array.from({length:10},(_,i)=>{
    const matches=route=>i===0||route.branch.segment===i-1;
    const supply=incoming.filter(matches),drain=outgoing.filter(matches);
    const start=Math.min(...drain.map(route=>route.node));
    const cava={layer:'outflowLayer',color:H.cava.color,line:track(H.cava.path.slice(start))};
    return {supply,drain,start,cava};
  });
  const stepAt=t=>stages.findIndex((s,i)=>t<s.to||i===stages.length-1);
  function frame(selection,t){
    const {supply,drain,start,cava}=sets[selection+1];
    const index=stepAt(t),stage=stages[index];
    const fraction=Math.min(1,Math.max(0,(t-stage.from)/(stage.to-stage.from)));
    const paths=index===0?supply:index===2?drain:index===3?[cava]:[];
    const marks=paths.map(route=>({route,point:route.line.at(fraction)}));
    // Las uniones esperan en sus nodos hasta que el marcador común las alcanza.
    if(index===3)for(const route of drain){
      const distance=cava.line.distances[route.node-start];
      if(distance>fraction*cava.line.length)marks.push({route,point:route.line.at(1)});
    }
    let plane=stage.plane,caption=stage.caption;
    if(selection>=0){
      const region=couinaud.territories[selection];
      if(index===1)plane='segment';
      if(index===2){
        if(selection===0){
          plane='short';
          caption='El segmento I drena por una vena corta directamente a la cava inferior.';
        }else caption='Segmento '+region.name+' · '+region.drain+' → vena cava inferior. El corte muestra las tres desembocaduras.';
      }
    }
    return {index,stage,plane,caption,paths,marks};
  }
  return {sets,stages,frame,stepAt};
})();
