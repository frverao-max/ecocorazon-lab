// Árboles en el marco HRA del laboratorio 15. Los radios son parámetros educativos, en cm.
// Se reutiliza el centro exacto del nodo padre en todas las bifurcaciones.
const hepaticTrees=(()=>{
  function create(cava,veins){
    const portal=[],outflow=[];
    function attach(collection,id,parent,node,radius,path,segment,owner){
      const joint=parent && [...parent.path[node].slice(0,3),radius];
      const entry={id,parent:parent?.id,node,segment,owner,path:joint?[joint,...path]:path};
      collection.push(entry);
      return entry;
    }
    const pv=(...args)=>attach(portal,...args);
    const root=pv('portal',null,null,null,[
      [-1.25,-17.1,-5.85,.62],[-2.4,-15.65,-5.18,.62],[-3.44,-14.25,-4.1,.61],
      [-4.1,-12.8,-2.85,.6],[-4.46,-11.45,-1.62,.57]]);
    const right=pv('rpv',root,4,.46,[[-5.95,-11.48,-1.97,.44],[-7.48,-11.45,-2.54,.41]]);
    const anterior=pv('rpv_ant',right,2,.34,[[-8.35,-11.38,-1.9,.32],[-9.45,-11.38,-1.42,.3]]);
    const posterior=pv('rpv_post',right,2,.32,[[-7.99,-11.47,-3.95,.31],[-8.42,-11.5,-5.3,.29],[-9.32,-11.5,-6.7,.27]]);
    pv('pv_V',anterior,2,.22,[[-10.15,-12.56,-.73,.21],[-10.9,-14.4,.12,.17],[-11.61,-16.53,1.12,.13]],5);
    pv('pv_VIII',anterior,2,.24,[[-9.63,-9.63,-1.15,.22],[-10.45,-7.25,-1.58,.19],[-10.68,-4.35,-2.2,.13]],8);
    pv('pv_VI',posterior,3,.22,[[-9.91,-12.8,-6.98,.2],[-10.83,-14.55,-6.87,.17],[-11.78,-16.34,-6.59,.13]],6);
    pv('pv_VII',posterior,3,.23,[[-9.3,-9.62,-7.15,.21],[-9.78,-7.3,-7.49,.18],[-10.32,-4.5,-6.38,.14]],7);
    const left=pv('lpv',root,4,.4,[[-3.1,-10.92,-1.19,.38],[-1.56,-10.44,-.87,.36],
      [-.68,-10.16,-.14,.34],[-.68,-10.28,1.16,.32],[-1.35,-10.55,2.33,.29]]);
    pv('pv_I',left,1,.17,[[-2.89,-9.91,-1.98,.155],[-2.51,-8.78,-2.34,.13]],0);
    pv('pv_II',left,3,.225,[[.92,-9.2,-.33,.2],[3.05,-8.26,.14,.18],[5.48,-7.12,.22,.13]],1);
    pv('pv_III',left,4,.225,[[.98,-11.38,1.97,.21],[3.07,-12.58,2.71,.17],[4.78,-13.25,3.24,.13]],2);
    pv('pv_IVa',left,5,.185,[[-2.36,-9.63,2.13,.18],[-3.76,-8.24,1.87,.16],[-5.22,-6.72,1.43,.13]],3);
    pv('pv_IVb',left,5,.195,[[-2.39,-11.82,2.87,.18],[-3.56,-13.05,3.56,.16],[-5.67,-14.77,4.26,.13]],4);

    // Los afluentes se almacenan desde el tronco hacia la periferia para compartir los nodos.
    // La dirección de drenaje es la inversa a la de almacenamiento.
    const hv=(id,owner,node,r,path,territory)=>attach(outflow,id,owner?veins[owner-1]:cava,node,r,path,territory,owner);
    hv('v1',0,0,.18,[[-3.65,-7.6,-3.88,.17],[-3.27,-7.84,-2.87,.13]],0);
    hv('v7',1,5,.205,[[-10.31,-7,-5.62,.19],[-11.73,-6.3,-6.65,.16],[-12.36,-5.82,-6.86,.13]],7);
    hv('v7_inf',1,3,.18,[[-11.18,-9.26,-6.2,.16],[-11.64,-8.78,-8.16,.125]],7);
    hv('v6',1,1,.19,[[-12.72,-12.92,-5.91,.17],[-12.9,-14.38,-6.86,.13]],6);
    hv('v8d',1,4,.205,[[-11.8,-7.84,-3.7,.18],[-12.37,-6.44,-2.04,.155],[-12.41,-5.31,-1.15,.13]],8);
    hv('v5d',1,2,.2,[[-12.81,-11,-3.48,.18],[-13.65,-12.45,-2.52,.15],[-13.6,-14.41,-1.48,.13]],5);
    hv('v4_sup',2,5,.185,[[-5.21,-6.57,-1.92,.17],[-5.83,-5.81,-.64,.155],[-6.31,-4.42,.74,.125]],3);
    hv('v4_inf',2,3,.205,[[-7.18,-9.9,1.13,.185],[-6.92,-11.8,2.48,.16],[-7.7,-14.28,3.62,.13]],4);
    hv('v8i',2,4,.205,[[-7.36,-6.46,-2.38,.19],[-8.37,-5.39,-2.6,.155],[-8.79,-3.21,-2.29,.125]],8);
    hv('v5',2,1,.2,[[-10.69,-11.09,2.04,.19],[-11.72,-12.39,1.43,.155],[-12.73,-13.87,.67,.13]],5);
    hv('v2',3,5,.21,[[-.7,-6.44,-.91,.19],[1.49,-6.25,-1.1,.17],[3.94,-6.1,-.57,.13]],1);
    hv('v3',3,3,.21,[[-.71,-8.39,2.32,.195],[1.41,-9.38,2.86,.17],[3.06,-10.84,3.31,.15],[5.77,-11.44,2.86,.13]],2);
    hv('v4_l',3,1,.18,[[-3.94,-10.71,3.89,.17],[-4.84,-12.43,3.39,.13]],4);
    return {portal,outflow};
  }
  function portalRoute(paths,tip){
    const points=tip.path.slice();
    let child=tip;
    while(child.parent){
      const parent=paths.find(b=>b.id===child.parent);
      points.unshift(...parent.path.slice(0,child.node));
      child=parent;
    }
    return points;
  }
  function venousRoute(tip,cava,veins){
    const stem=tip.owner?veins[tip.owner-1]:cava;
    const before=tip.path.slice(1).reverse().concat(stem.path.slice(tip.node));
    return tip.owner?{path:before.concat(cava.path.slice(stem.junction)),join:before.length}:
      {path:before,join:tip.path.length-1};
  }
  return {create,portalRoute,venousRoute};
})();
