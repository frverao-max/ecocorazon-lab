// Patrón docente de ramificación segmentaria, en cm. X izquierdo, Y superior, Z anterior.
// Los conductos se guardan desde el extremo distal del colédoco hacia la periferia.
// Al mostrar la salida biliar se recorre esta lista en sentido inverso.
const hepaticTriad=(()=>{
  const arteries=[],biliary=[];
  function tree(list){
    return (id,parent,node,radius,points,segment)=>{
      const start=parent?[...parent.path[node].slice(0,3),radius]:null;
      const item={id,parent:parent?.id,node,path:start?[start,...points]:points,segment};
      list.push(item);
      return item;
    };
  }
  const a=tree(arteries),b=tree(biliary);
  // Hepática común desde su origen en el tronco celíaco. Las salidas gástricas y
  // duodenales se muestran hasta el límite del campo hepatobiliar.
  const common=a('hepatic_common',null,null,null,[
    [.18,-14.92,-5.91,.29],[-.46,-15.23,-4.58,.28],[-1.32,-15.36,-3.77,.27],[-2.11,-15.24,-3.56,.255]]);
  const gda=a('gastroduodenal',common,3,.19,[[-2.34,-16.38,-3.43,.18],[-2.1,-17.68,-3.55,.155],[-1.29,-18.46,-3.65,.13]]);
  a('supraduodenal',gda,1,.105,[[-2.98,-16.65,-3.23,.093],[-3.5,-17.15,-3.4,.085]]);
  const proper=a('hepatic_proper',common,3,.22,[[-2.65,-14.25,-3.17,.21],[-3.16,-13.32,-2.4,.205],[-3.42,-12.47,-1.63,.20]]);
  a('right_gastric',proper,1,.12,[[-1.81,-13.8,-2.18,.11],[-.72,-13.44,-1.75,.098],[.53,-13.26,-1.55,.085]]);
  const right=a('ha_r',proper,3,.17,[[-4.1,-12.82,-1.44,.165],[-4.97,-12.4,-1.65,.16],[-5.89,-12.22,-2.07,.155],[-7.34,-12.16,-2.56,.15]]);
  const ant=a('ha_r_ant',right,4,.14,[[-8.28,-12.02,-1.83,.135],[-8.98,-12,-.98,.125]]);
  const post=a('ha_r_post',right,4,.134,[[-7.77,-12.1,-4.13,.13],[-8.09,-12.05,-5.59,.125],[-8.83,-12.02,-6.83,.12]]);
  const left=a('ha_l',proper,3,.155,[[-2.65,-11.8,-1.2,.15],[-1.48,-11.17,-.81,.145],
    [-.4,-10.84,-.17,.14],[-.33,-10.92,.98,.13],[-1.11,-11.22,2.17,.125]]);
  const middle=a('ha_4',left,5,.115,[[-1.86,-11.19,2.07,.11],[-2.49,-10.98,2.1,.106]]);
  a('ha_I',left,1,.1,[[-2.37,-10.53,-1.95,.094],[-2.04,-8.78,-2.38,.086]],0);
  a('ha_II',left,3,.11,[[1.22,-9.65,-.53,.1],[3.31,-8.56,-.14,.09],[5.88,-7.12,-.06,.085]],1);
  a('ha_III',left,4,.11,[[1.25,-11.91,1.7,.1],[3.35,-12.96,2.48,.09],[5.14,-13.25,3,.085]],2);
  a('ha_IVa',middle,2,.1,[[-2.98,-9.42,1.89,.095],[-4.18,-8.21,1.53,.09],[-5.58,-6.72,1.12,.085]],3);
  a('ha_IVb',middle,2,.1,[[-2.98,-11.95,2.59,.095],[-4.03,-13.38,3.3,.09],[-6.08,-14.77,3.92,.085]],4);
  a('ha_V',ant,2,.109,[[-9.69,-12.85,-.53,.106],[-10.53,-14.63,.43,.094],[-11.27,-16.53,1.44,.085]],5);
  a('ha_VIII',ant,2,.113,[[-8.87,-9.71,-1.12,.1],[-9.97,-7.4,-1.29,.095],[-10.28,-4.35,-1.88,.088]],8);
  a('ha_VI',post,3,.114,[[-9.54,-13.15,-7.14,.1],[-10.55,-14.99,-7.12,.095],[-11.39,-16.34,-6.78,.085]],6);
  a('ha_VII',post,3,.112,[[-8.81,-9.58,-7.43,.104],[-9.36,-7.17,-7.77,.095],[-9.96,-4.5,-6.68,.086]],7);
  const cysticA=a('cystic_artery',right,3,.116,[[-5.98,-13.34,-1.78,.11],[-6.14,-14.14,-1.52,.104]]);
  a('cystic_superficial',cysticA,2,.096,[[-6.45,-15.15,-.86,.092],[-6.67,-16.26,-.37,.088],[-7.1,-17.51,.54,.085]]);
  a('cystic_deep',cysticA,2,.096,[[-6.63,-14.92,-1.94,.092],[-7.52,-16,-2.23,.088],[-8.37,-17.66,-1.69,.085]]);

  const cbd=b('cbd',null,null,null,[[-1.6,-20.2,-5.17,.17],[-2.65,-19.32,-5.08,.21],
    [-3.58,-17.73,-4.6,.245],[-3.94,-16.12,-3.96,.25],[-4.21,-14.58,-3.02,.24]]);
  const chd=b('chd',cbd,4,.225,[[-4.61,-13.45,-1.68,.215],[-4.91,-12.33,-.76,.21],[-4.98,-11.31,-.74,.2]]);
  const rd=b('rhd',chd,3,.175,[[-6.05,-10.98,-1.27,.17],[-7.48,-10.79,-2.39,.16]]);
  const ra=b('rhd_ant',rd,2,.146,[[-8.53,-10.82,-.70,.14],[-9.94,-10.93,-.64,.13]]);
  const rp=b('rhd_post',rd,2,.143,[[-8.1,-10.76,-4.14,.137],[-8.7,-10.81,-5.48,.132],[-9.78,-10.92,-6.61,.127]]);
  const ld=b('lhd',chd,3,.168,[[-3.44,-10.52,-.52,.16],[-1.83,-9.82,-.36,.15],
    [-1.05,-9.66,.37,.145],[-.97,-9.56,1.6,.14],[-1.57,-10.08,2.84,.13]]);
  b('bd_I',ld,1,.108,[[-3.42,-9.43,-1.59,.097],[-3.01,-8.78,-2.12,.086]],0);
  b('bd_II',ld,3,.115,[[.74,-8.93,.24,.106],[2.86,-7.94,.59,.098],[5.14,-7.12,.6,.09]],1);
  b('bd_III',ld,4,.115,[[.75,-10.87,2.59,.106],[2.8,-12.32,3.12,.1],[4.37,-13.25,3.5,.09]],2);
  b('bd_IVa',ld,5,.108,[[-2.15,-9.32,2.62,.102],[-3.48,-8.1,2.35,.095],[-4.83,-6.72,1.75,.088]],3);
  b('bd_IVb',ld,5,.108,[[-2.1,-11.63,3.36,.102],[-3.31,-12.85,4.03,.094],[-5.31,-14.77,4.58,.088]],4);
  b('bd_V',ra,2,.118,[[-10.57,-12.32,-.96,.108],[-11.29,-14.19,-.18,.1],[-11.96,-16.53,.8,.09]],5);
  b('bd_VIII',ra,2,.118,[[-10.09,-9.45,-1.42,.11],[-10.9,-7.16,-1.84,.1],[-11.11,-4.35,-2.5,.09]],8);
  b('bd_VI',rp,3,.114,[[-10.41,-12.68,-6.79,.107],[-11.29,-14.52,-6.64,.098],[-12.18,-16.34,-6.36,.09]],6);
  b('bd_VII',rp,3,.114,[[-9.78,-9.51,-6.93,.105],[-10.22,-7.37,-7.18,.096],[-10.72,-4.5,-6.13,.09]],7);
  const cystic=b('cystic',cbd,4,.139,[[-4.92,-14.21,-2.74,.137],[-5.31,-13.96,-2.28,.14],[-5.65,-14.32,-1.64,.16]]);
  b('gallbladder',cystic,3,.19,[[-5.89,-14.85,-1.58,.42],[-6.24,-15.58,-1.62,.65],
    [-6.61,-16.32,-1.57,.88],[-7.03,-17.21,-1.14,1.06],[-7.53,-18.34,-.45,1.2],
    [-7.98,-19.45,.42,1.29],[-8.19,-20.12,1.02,1.245]]);
  const byId=id=>arteries.find(b=>b.id===id)||biliary.find(b=>b.id===id);
  const labels={
    hepatic_common:'Hepática común',hepatic_proper:'Hepática propia',ha_r:'Hepática derecha',ha_l:'Hepática izquierda',
    ha_r_ant:'Sector anterior',ha_r_post:'Sector posterior',ha_4:'Rama de IV',
    cystic_artery:'Arteria cística',cystic_superficial:'Rama superficial',cystic_deep:'Rama profunda',
    right_gastric:'Gástrica derecha',gastroduodenal:'Gastroduodenal',supraduodenal:'Supraduodenal',
    rhd:'Hepático derecho',lhd:'Hepático izquierdo',chd:'Hepático común',cbd:'Colédoco',
    rhd_ant:'Ducto anterior',rhd_post:'Ducto posterior',cystic:'Conducto cístico',gallbladder:'Vesícula'
  };
  function ancestors(branch){
    const ids=[];
    while(branch){ids.unshift(branch.id);branch=byId(branch.parent);}
    return ids;
  }
  function route(branch){
    const biliaryFlow=biliary.includes(branch);
    const p=hepaticTrees.portalRoute(biliaryFlow?biliary:arteries,branch);
    return biliaryFlow?p.reverse():p;
  }
  function atY(branch,y){
    for(let i=1;i<branch.path.length;i++){
      const a=branch.path[i-1],b=branch.path[i];
      if((a[1]-y)*(b[1]-y)>0 || a[1]===b[1])continue;
      return a.slice(0,3).map((v,k)=>v+(b[k]-v)*(y-a[1])/(b[1]-a[1]));
    }
  }
  return {arteries,biliary,byId,labels,ancestors,route,atY};
})();
