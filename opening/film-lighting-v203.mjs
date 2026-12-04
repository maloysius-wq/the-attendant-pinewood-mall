/** Capture only the exterior stage lights BEFORE reparenting the real mall.
 * No change to original A/B/C circuit state, lens materials, or indoor lights.
 * The cinematic exterior fill previously illuminated every indoor surface. */
export function mountFilmLightingV203(stage){
 const lights=[];stage.traverse(o=>{if(o.isLight)lights.push({o,intensity:o.intensity,visible:o.visible});});
 let exteriorGain=1;
 function update(z){const t=Math.max(0,Math.min(1,(z+24.4)/1.85));exteriorGain=t*t*(3-2*t);for(const {o,intensity,visible}of lights){o.intensity=intensity*exteriorGain;o.visible=visible&&exteriorGain>0;}}
 return {update,getState:()=>({exteriorGain,exteriorTotal:lights.length,exteriorActive:lights.filter(s=>s.o.visible&&s.o.intensity>0).length})};
}
