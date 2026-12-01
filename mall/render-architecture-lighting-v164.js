import * as THREE from '../vendor/three/build/three.module.js';
import {RETIRED_MARKERS_V164,reviewPowerV164,circuitFactorsV164,weatherRegionsV164,validateWeatherV164,independentTuningV164} from './architecture-lighting-v164.mjs';
const near=(a,b)=>Math.abs(a-b)<.002;
const coord=(o,p)=>near(o.position.x,p.x)&&near(o.position.y,p.y)&&near(o.position.z,p.z);
const gl=n=>Number(n).toFixed(4);
export function mountArchitectureLightingV164(building,{editorObjects=null}={}){
 const group=building.group,regions=weatherRegionsV164(),errors=validateWeatherV164(regions);
 if(errors.length)throw Error(errors.join('; '));
 const retired=[],sources=[],tuned=[],swaps=[],lensMaterials=[];
 const root=group.children.filter(o=>o.name.startsWith('V164'));
 const editable=new Set(editorObjects?[...editorObjects.values()]:[]);
 const insideReview=o=>{for(let n=o;n&&n!==group;n=n.parent)if(root.includes(n))return true;return false;};
 for(const p of RETIRED_MARKERS_V164){
  const light=group.children.find(o=>o.isPointLight&&coord(o,p));
  const bulb=group.children.find(o=>o.isMesh&&o.geometry?.type==='SphereGeometry'&&coord(o,p));
  if(!light||!bulb||p.circuit&&light.userData.chapter1CircuitV138!==p.circuit)throw Error('Missing measured legacy light '+p.id);
  retired.push({light,bulb,intensity:light.intensity,visible:bulb.visible,lightVisible:light.visible,id:p.id});
 }
 // Source-defined A/B/C identities are carried forward only by attached
 // review points. Original tagged objects remain in scene for future
 // production migration; they are not destroyed or reassigned.
 group.traverse(o=>{
  if(!o.isPointLight||!insideReview(o)||!o.userData.chapter1CircuitV138)return;
  const id=o.userData.chapter1CircuitV138;
  if(!['A','B','C'].includes(id))throw Error('Invalid review circuit '+id);
  sources.push({o,id,intensity:o.intensity,distance:o.distance});
 });
 const counts=Object.fromEntries(['A','B','C'].map(id=>[id,sources.filter(s=>s.id===id).length]));
 if(counts.A!==5||counts.B!==6||counts.C<9||!sources.some(s=>s.o.name.startsWith('v164_service_attached_security_')))throw Error('Incomplete mounted circuit inventory '+JSON.stringify(counts));
 group.traverse(o=>{
  if(!o.isPointLight||sources.some(s=>s.o===o)||o.intensity<=0)return;
  const t=independentTuningV164(o.name,o.position.y);
  if(t)tuned.push({o,intensity:o.intensity,distance:o.distance,...t});
 });
 const power={value:new THREE.Vector3(1,1,1)};
 let mode='restored',enabled=false,runtime=null;
 // Add world coordinates without undoing any earlier grid/inlay shader.
 // Instanced ceiling tiles use each actual instance's transform.
 function extend(source,kind,fragment,uniforms={}){
  const mat=source.clone();
  const key=source.customProgramCacheKey();
  mat.onBeforeCompile=(shader,renderer)=>{
   source.onBeforeCompile.call(source,shader,renderer);
   Object.assign(shader.uniforms,uniforms);
   shader.vertexShader='varying vec3 vWearWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    vec4 wearP=vec4(transformed,1.0);
    #ifdef USE_INSTANCING
      wearP=instanceMatrix*wearP;
    #endif
    vWearWorld=(modelMatrix*wearP).xyz;
    #include <project_vertex>
   `);
   shader.fragmentShader='varying vec3 vWearWorld;\n'+shader.fragmentShader;
   fragment(shader);
  };
  mat.customProgramCacheKey=()=>key+'_v164_condition_'+kind;
  return mat;
 }
 // Lens material and emitted point share the same review circuit. The
 // original CC0 source lenses and dead tubes are deliberately not altered.
 function lensKind(o){
  if(o.name==='v164_lens')return 'gallery';
  if(o.name==='v164_atrium_lens')return 'A';
  if(o.name==='v164_east_wing_lens'||o.name.startsWith('v164_interior_')&&o.name.endsWith('_lens')||o.name==='v164_service_security_lens')return 'C';
  return null;
 }
 function wearKind(o){
  if(o.userData.walkableFloor)return 'floor';
  if(o.userData.roomCeiling||/^v164_attached_ceiling_finish_/.test(o.name)||/^v164_(?:tile|tileStain)$/.test(o.name))return 'ceiling';
  if(/^v164_(?:face_|interior_face_|east_face_|service_face_|exterior_face_|section_upper_|section_edge_)/.test(o.name))return 'wall';
  if(/^v164_(?:beam|cream|stone|atrium_concrete)$/.test(o.name))return 'structure';
  if(['partition','exterior','lintel','v164-shell-partition'].includes(o.userData.boundary?.role)){
   for(let n=o.parent;n&&n!==group;n=n.parent)if(n===building.geometryGroups.B1||n===building.geometryGroups.M1)return 'wall';
  }
  return null;
 }
 const zoneCode=regions.map(a=>{
  const b=a.bounds,shell=building.shells.find(s=>s.level===a.level);
  const plates=shell.ceilings.filter(c=>c.room===a.room);
  // Actual source storey bounds prevent underground stains bleeding upstairs.
  const top=plates.length?Math.max(...plates.map(c=>c.y+c.thickness/2))+.015:Math.max(...shell.roofs.map(r=>r.y))+.015;
  if(!Number.isFinite(top)||top<=a.y)throw Error('Missing actual weather region height '+a.id);
  return `if(p.x>${gl(b.x1)}&&p.x<${gl(b.x2)}&&p.z>${gl(b.z1)}&&p.z<${gl(b.z2)}&&p.y>${gl(a.y-.025)}&&p.y<${gl(top)}){
   vec2 q=(p.xz-vec2(${gl(a.x)},${gl(a.z)}))/vec2(${gl(a.rx)},${gl(a.rz)});
   float n=0.12*sin(p.x*8.1+sin(p.z*4.3))+0.11*sin(p.z*10.9+p.x*2.8);
   float edge=1.0-smoothstep(.28,1.0,length(q)+n);
   ${a.kind==='leak'?'wet=max(wet,edge);':'traffic=max(traffic,edge);'}
  }`;
 }).join('\n');
 const cache=new Map();
 group.traverse(o=>{
  if(!o.isMesh||Array.isArray(o.material)||!o.material?.isMeshStandardMaterial)return;
  const lens=insideReview(o)?lensKind(o):null;
  const kind=lens?'lens_'+lens:wearKind(o);
  if(!kind)return;
  // Never edit an authored prop, sign, glazing, evidence or animated door.
  for(let n=o;n&&n!==group;n=n.parent)if(n===building.authored?.root||editable.has(n))return;
  const old=o.material,key=old.uuid+'_'+kind;let mat=cache.get(key);
  if(!mat){
   if(lens){
    mat=extend(old,kind,s=>{
     s.fragmentShader='uniform vec3 v164LensPower;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      float v164LensFactor=${lens==='gallery'?'(vWearWorld.x<0.0?v164LensPower.y:v164LensPower.z)':lens==='A'?'v164LensPower.x':'v164LensPower.z'};
      totalEmissiveRadiance*=v164LensFactor;
     `);
    },{v164LensPower:power});lensMaterials.push(mat);
   }else{
    mat=extend(old,kind,s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      {
       vec3 p=vWearWorld;float wet=0.0;float traffic=0.0;
       ${zoneCode}
       float speck=.5+.5*sin(p.x*91.3+p.z*72.7+p.y*43.1)*sin(p.z*38.1-p.x*57.2+p.y*61.8);
       ${kind==='floor'?`
        // Ground-in traffic wear and small darker damp patches; not a
        // new surface, no mirror puddle or collision alteration.
        float stain=wet*(.27+.13*speck);
        float tracked=traffic*(.13+.06*speck);
        diffuseColor.rgb*=mix(vec3(1.0),vec3(.60,.63,.49),stain);
        diffuseColor.rgb*=1.0-tracked;
       `:kind==='wall'?`
        // Skirting scuffs and vertical runoff that decays down a wall.
        float localY=p.y<0.0?p.y+4.3:(p.y>5.4?p.y-5.4:p.y);
        float run=wet*(.50+.50*sin(p.x*36.0+p.z*41.0+sin(p.y*2.3)));
        float base=(1.0-smoothstep(.15,.70,localY))*(.09+.13*speck);
        diffuseColor.rgb*=mix(vec3(1.0),vec3(.57,.51,.33),clamp(run*.55+base,0.0,.66));
       `:`
        // Mineral rings in acoustic plaster, with irregular edges.
        float ring=smoothstep(.12,.34,wet)*(1.0-smoothstep(.46,.75,wet));
        float stain=wet*.30+ring*.22;
        diffuseColor.rgb*=mix(vec3(1.0),vec3(.52,.45,.27),stain*(.80+.20*speck));
       `}
      }
     `);
    });
   }
   cache.set(key,mat);
  }
  swaps.push({o,old,mat,kind});
 });
 if(swaps.filter(s=>s.kind.startsWith('lens_')).length<5||swaps.filter(s=>s.kind==='floor').length<10||swaps.filter(s=>s.kind==='wall').length<30)throw Error('Missing source-bound weather or lamp surfaces');
 function apply(){
  const p=runtime??reviewPowerV164(mode);power.value.set(p.A.lens,p.B.lens,p.C.lens);
  for(const s of sources){s.o.intensity=enabled?s.intensity*.90*p[s.id].light:s.intensity;s.o.distance=s.distance;}
  for(const s of tuned){s.o.intensity=enabled?s.intensity*s.gain:s.intensity;s.o.distance=enabled?s.range:s.distance;}
  for(const s of retired){s.light.intensity=enabled?0:s.intensity;s.light.visible=enabled?false:s.lightVisible;s.bulb.visible=enabled?false:s.visible;}
 }
 function setEnabled(v){
  enabled=!!v;
  for(const s of swaps){if(enabled)s.o.material=s.mat;else if(s.o.material===s.mat)s.o.material=s.old;}
  apply();
 }
 function setPower(v){reviewPowerV164(v);runtime=null;mode=v;apply();}
 function setRuntimeCircuits(active,chapter1){runtime=circuitFactorsV164(chapter1?active:['A','B','C']);apply();}
 function getRuntimeCircuits(){
  if(!runtime)throw Error('V164 runtime circuit state not bound');
  const labels=['A','B','C'];
  return Object.fromEntries(labels.map((id,i)=>[id,[...sources.filter(s=>s.id===id).map(s=>({kind:'light',name:s.o.name,current:s.o.intensity,original:s.intensity*.90})),
   {kind:'lens',current:power.value.getComponent(i),original:1}]]));
 }
 function getPower(){const p=reviewPowerV164(mode);return {mode,counts,active:Object.keys(p).filter(id=>p[id].active),samples:sources.map(s=>({id:s.id,current:s.o.intensity,base:s.intensity})),lens:power.value.toArray(),retired:retired.map(s=>({id:s.id,current:s.light.intensity,markerVisible:s.bulb.visible,lightVisible:s.light.visible}))};}
 setEnabled(true);
 return {setEnabled,setPower,getPower,setRuntimeCircuits,getRuntimeCircuits,manifest:{regions:regions.length,leaks:regions.filter(r=>r.kind==='leak').length,traffic:regions.filter(r=>r.kind==='traffic').length,sourceCircuitPoints:counts,retiredMarkers:retired.length,independentAdjusted:tuned.length,weatherSurfaces:swaps.filter(s=>!s.kind.startsWith('lens_')).length,lensSurfaces:swaps.filter(s=>s.kind.startsWith('lens_')).length,uniqueMaterials:cache.size,sourceDeadLightsUnchanged:true,existingBreakerLogicUnchanged:true},dispose(){setEnabled(false);for(const m of cache.values())m.dispose();}};
}
