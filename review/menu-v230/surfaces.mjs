import {INTERIOR_PROFILES_V164} from '../../mall/architecture-interiors-v164.mjs';
// Same 600 x 1200 mm modular acoustic panels as the mall's retail interiors.
export const CEILING_TILE=Object.freeze([...INTERIOR_PROFILES_V164.video_planet.tile]);
// Set per-vertex UVs from world metres on every axis-aligned box face,
// including narrow headers and jamb returns. Shared origin across segments.
export function worldBoxUV(g,origin,span=3){
 const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
 const expected=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)+origin[0],y=p.getY(i)+origin[1],z=p.getZ(i)+origin[2];
  const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
  let u,v;if(ay>=ax&&ay>=az){u=x/span;v=z/span;}else if(ax>=az){u=z/span;v=y/span;}else{u=x/span;v=y/span;}
  uv.setXY(i,u,v);expected.push([u,v]);
 }
 uv.needsUpdate=true;g.userData.worldUVError=Math.max(...expected.map(([u,v],i)=>Math.max(Math.abs(uv.getX(i)-u),Math.abs(uv.getY(i)-v))));
 return g;
}
// Adapt the exact V164 world-coordinate joint shader to the menu's
// intentionally fill-independent matte ceiling. No extra emissive panels.
export function applyMallCeilingGrid(mat,underside){
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vInteriorWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvInteriorWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
  s.fragmentShader='varying vec3 vInteriorWorld;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   if(abs(vInteriorWorld.y-${underside.toFixed(4)})<.020){
    vec2 cell=vInteriorWorld.xz/vec2(${CEILING_TILE[0].toFixed(2)},${CEILING_TILE[1].toFixed(2)});
    vec2 seam=abs(fract(cell)-.5);
    float joint=max(seam.x,seam.y);
    float shade=.96+.08*fract(sin(dot(floor(cell),vec2(127.1,311.7)))*43758.5453);
    diffuseColor.rgb*=shade*exp(-.70*dot(vInteriorWorld.xz-vec2(1.2,-.7),vInteriorWorld.xz-vec2(1.2,-.7)));
    if(joint>.485)diffuseColor.rgb*=.53;
    else if(joint>.468)diffuseColor.rgb*=.81;
   }`);
 };mat.customProgramCacheKey=()=> 'v230_v164_acoustic_'+underside;
 return mat;
}
