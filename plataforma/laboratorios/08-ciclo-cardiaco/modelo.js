// Schematic phase model. Time fractions and volumes are normalized teaching values.
const cardiacCycleWorkshop=(()=>{
 const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
 function at(phase){
  const p=((phase%1)+1)%1;
  if(p<.07)return{phase:p,name:'Contracción isovolumétrica',av:0,sl:0,volume:.95,atrial:0};
  if(p<.38)return{phase:p,name:'Eyección ventricular',av:0,sl:1,volume:.95-.50*smooth((p-.07)/.31),atrial:0};
  if(p<.46)return{phase:p,name:'Relajación isovolumétrica',av:0,sl:0,volume:.45,atrial:0};
  if(p<.88)return{phase:p,name:'Llenado ventricular',av:1,sl:0,volume:.45+.39*smooth((p-.46)/.42),atrial:0};
  return{phase:p,name:'Contracción auricular',av:1,sl:0,volume:.84+.11*smooth((p-.88)/.12),atrial:smooth((p-.88)/.12)};
 }
 return{at};
})();
