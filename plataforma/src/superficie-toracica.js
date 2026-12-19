// Patient-coordinate contact surface (cm). The power is not necessarily an
// integer, so both lateral directions must use the unsigned radial distance.
const thoraxSurfaceModel=(()=>{
  function widthAt(config,y){
    return config.x_radius*(1-.36*Math.max(0,(y-2)/12)-.10*Math.max(0,(-y-13)/9));
  }
  function frontHeight(config,x,y){
    const ratio=Math.abs(x)/widthAt(config,y);
    return config.anterior_radius*Math.pow(Math.max(0,1-ratio**config.cross_section_power),1/config.cross_section_power);
  }
  return{widthAt,frontHeight};
})();
