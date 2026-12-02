/** V173: physically bound retail abandonment, no new lights, no collision
 * changes, no texture downloads. Existing materials remain the substrate.
 * Dirt is world-space so it cannot stretch with source UVs or instances. */
import * as THREE from '../vendor/three/build/three.module.js';
import {MALL} from './masterplan-v66.mjs';
import {INTERIOR_PROFILES_V164} from './architecture-interiors-v164.mjs';
export const RETAIL_DECAY_V173=Object.freeze({
 west_anchor:{severity:.89,notice:'STORE CLOSED',sub:'ALL STOCK AS IS',paper:28},
 east_original_anchor:{severity:1,notice:'CLEARANCE ENDED',sub:'NO PUBLIC ACCESS',paper:25},
 cassette_castle:{severity:.88,notice:'CLOSED UNTIL FURTHER NOTICE',sub:'NO NEW ORDERS',paper:16},
 video_planet:{severity:.93,notice:'RENTALS SUSPENDED',sub:'RETURN SLOT CLOSED',paper:18},
 sunburst_arcade:{severity:.96,notice:'OUT OF SERVICE',sub:'TOKEN SALES SUSPENDED',paper:16},
 food_court:{severity:1,notice:'CONCESSIONS CLOSED',sub:'NO FOOD SERVICE',paper:30},
 annex_anchor:{severity:.78,notice:'CLOSED TO THE PUBLIC',sub:'STAFF ACCESS ONLY',paper:24}
});
const rooms=MALL.rooms.filter(r=>RETAIL_DECAY_V173[r.id]);
const num=v=>Number(v).toFixed(3);
const masks=rooms.map(r=>`if(p.x>=${num(r.x1-.32)}&&p.x<=${num(r.x2+.32)}&&p.z>=${num(r.z1-.32)}&&p.z<=${num(r.z2+.32)}) amount=max(amount,${num(RETAIL_DECAY_V173[r.id].severity)});`).join('\n');
const fragment=`
 {
 vec3 p=vDecayWorld173;float amount=0.0;
 ${masks}
 if(p.y<-.06||p.y>8.0)amount=0.0;
 if(amount>0.0){
   vec3 cell=floor(p*vec3(5.7,7.1,5.7));
   float grain=fract(sin(dot(floor(p*95.0),vec3(12.9898,78.233,37.719)))*43758.5453);
   float fleck=fract(sin(dot(cell,vec3(12.9898,78.233,37.719)))*43758.5453);
   float dampPattern173=sin(p.x*1.47+sin(p.z*.74)*2.2)*sin(p.z*1.17+sin(p.y*.8));
   float damp=smoothstep(.18,.79,dampPattern173);
   float runoff=pow(.5+.5*sin((p.x+p.z)*4.3+sin((p.x-p.z)*.83)),12.0);
   float base=exp(-max(0.0,p.y)*1.8);
   float high=smoothstep(2.5,5.0,p.y);
   float damage=clamp(.22+.48*damp+.20*runoff*(.5+.5*high)+.30*base+.12*grain,0.0,1.0)*amount;
   vec3 faded=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.299,.587,.114))),.45*amount);
   diffuseColor.rgb=mix(faded,faded*vec3(.37,.32,.25),damage);
   float chipped=step(.965,fleck)*smoothstep(.32,.76,dampPattern173)*amount;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.205,.15),chipped*.85);
 }
 }
`;
function installShader(mat,source){
 const prior=source.onBeforeCompile,oldKey=source.customProgramCacheKey.call(source);
 mat.onBeforeCompile=function(shader,renderer){
  prior.call(this,shader,renderer);
  shader.vertexShader='varying vec3 vDecayWorld173;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec4 decayP173=vec4(transformed,1.0);
   #ifdef USE_INSTANCING
   decayP173=instanceMatrix*decayP173;
   #endif
   vDecayWorld173=(modelMatrix*decayP173).xyz;`);
  shader.fragmentShader='varying vec3 vDecayWorld173;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+fragment);
 };
 mat.customProgramCacheKey=()=>oldKey+'|v173_retail_decay';
}
const intersects=(b,r)=>b.max.x>=r.x1-.32&&b.min.x<=r.x2+.32&&b.max.z>=r.z1-.32&&b.min.z<=r.z2+.32&&b.max.y>=-.06&&b.min.y<=8;
const contained=(b,r)=>b.min.x>=r.x1-.35&&b.max.x<=r.x2+.35&&b.min.z>=r.z1-.35&&b.max.z<=r.z2+.35;
function noticeTexture(profile,i){
 const c=document.createElement('canvas');c.width=512;c.height=384;const ctx=c.getContext('2d');
 ctx.fillStyle='#bbb29a';ctx.fillRect(0,0,512,384);
 ctx.strokeStyle='#4f4638';ctx.lineWidth=6;ctx.strokeRect(18,18,476,348);
 ctx.textAlign='center';ctx.fillStyle='#682e27';ctx.font='bold 42px Arial';
 const words=profile.notice.split(' ');let row='',y=105;
 for(const w of words){const next=row?row+' '+w:w;if(ctx.measureText(next).width>430){ctx.fillText(row,256,y);row=w;y+=49;}else row=next;}
 ctx.fillText(row,256,y);ctx.fillStyle='#4b4437';ctx.font='bold 29px Arial';ctx.fillText(profile.sub,256,254,460);ctx.font='bold 23px Arial';ctx.fillText('PINEWOOD PROPERTY MANAGEMENT',256,306,460);
 for(let n=0;n<190;n++){ctx.fillStyle=n%3?'rgba(55,38,23,.065)':'rgba(224,215,190,.12)';ctx.fillRect((n*173+i*49)%512,(n*103+i*23)%384,2+n%15,2+n%7);}
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
export function mountRetailDecayV173(building){
 const group=building.group,shell=building.shells.find(s=>s.level==='G'),root=new THREE.Group();
 root.name='V173 retail abandonment: attached notices and floor litter';
 const swaps=[],materials=[],textures=[],geometries=[],cache=new Map(),counts=Object.fromEntries(rooms.map(r=>[r.id,0]));
 group.updateWorldMatrix(true,true);
 const box=new THREE.Box3();
 group.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||!o.geometry||!o.material)return;
  // Never affect actors, glass transparency, emergency infrastructure or exterior.
  if(o.userData?.boundary?.role==='exterior'||o.name.includes('vestibule')||o.name.includes('freight'))return;
  if(o.isInstancedMesh){o.computeBoundingBox();if(!o.boundingBox)return;box.copy(o.boundingBox);}
  else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(!o.geometry.boundingBox)return;box.copy(o.geometry.boundingBox);}
  box.applyMatrix4(o.matrixWorld);
  if(box.isEmpty()||box.max.y<-.06||box.min.y>8)return;
  const hits=rooms.filter(r=>intersects(box,r));if(!hits.length)return;
  const own=hits.find(r=>contained(box,r));
  const old=o.material,original=Array.isArray(old)?old:[old];
  const next=original.map(src=>{
   if(!src||(src.transparent&&src.opacity<.8)||(!src.isMeshStandardMaterial&&!src.isMeshBasicMaterial))return src;
   const mode=own?'tenant':'shared';const id=src.uuid+mode;if(cache.has(id))return cache.get(id);
   const mat=src.clone();installShader(mat,src);
   // Preserve actual circuit-controlled emission on lenses. The shader
   // changes diffuse appearance only; no light count or electrical change.
   if(own&&mat.roughness!==undefined)mat.roughness=Math.min(1,mat.roughness*.6+.40);
   materials.push(mat);cache.set(id,mat);return mat;
  });
  if(next.every((m,i)=>m===original[i]))return;
  swaps.push({o,old,mat:Array.isArray(old)?next:next[0]});hits.forEach(r=>counts[r.id]++);
 });
 for(const [i,f] of shell.storefronts.entries()){
  const profile=RETAIL_DECAY_V173[f.room];if(!profile)continue;
  // Mounted directly on actual glazing, not in the playable aperture.
  const glass=shell.walls.find(w=>w.role==='storefront-glass'&&w.id.includes('_'+f.room+'_')&&w.end-w.start>1.2);
  if(!glass)throw Error('Missing source glass for closure notice '+f.room);
  const tex=noticeTexture(profile,i);textures.push(tex);
  const geom=new THREE.PlaneGeometry(.68,.51);geometries.push(geom);
  const mat=new THREE.MeshStandardMaterial({map:tex,roughness:.99,side:THREE.DoubleSide});materials.push(mat);
  const notice=new THREE.Mesh(geom,mat);notice.name='v173_closed_notice_'+f.room;
  notice.rotation.y=f.facing*Math.PI/2;notice.position.set(glass.at+f.facing*(glass.thickness/2+.002),1.48,glass.start+.65);root.add(notice);
 }
 // Low paper fragments, clustered near perimeter and on actual source floor
 // plates only. Single instanced draw, no free-floating prop or nav blocker.
 const points=[];
 for(const [i,r] of rooms.entries()){
  const n=RETAIL_DECAY_V173[r.id].paper;
  for(let j=0;j<n;j++){
   const edge=j%4,t=((j*73+i*41)%997)/997,off=.38+((j*31+i*13)%83)/100;
   const x=edge===0?r.x1+off:edge===1?r.x2-off:r.x1+1+t*(r.x2-r.x1-2);
   const z=edge===2?r.z1+off:edge===3?r.z2-off:r.z1+1+t*(r.z2-r.z1-2);
   if(shell.floorPlates.some(p=>x>p.x1+.2&&x<p.x2-.2&&z>p.z1+.2&&z<p.z2-.2))points.push({x,z,i,j});
  }
 }
 const paper=new THREE.PlaneGeometry(1,1);paper.rotateX(-Math.PI/2);geometries.push(paper);
 const paperMat=new THREE.MeshStandardMaterial({color:0xc3b59a,roughness:1,side:THREE.DoubleSide});materials.push(paperMat);
 const scraps=new THREE.InstancedMesh(paper,paperMat,points.length);scraps.name='V173 grounded abandoned retail paper fragments';
 const matrix=new THREE.Matrix4(),color=new THREE.Color();
 for(const [k,p] of points.entries()){
  matrix.makeRotationY(p.j*2.37+p.i).scale(new THREE.Vector3(.10+(p.j%5)*.045,1,.12+(p.j%3)*.055));matrix.setPosition(p.x,.024,p.z);scraps.setMatrixAt(k,matrix);scraps.setColorAt(k,color.setHex([0x8f8066,0xb1a48b,0x645b4c,0x9c8a79][p.j%4]));
 }
 scraps.instanceMatrix.needsUpdate=true;scraps.computeBoundingBox();scraps.receiveShadow=true;root.add(scraps);group.add(root);
 function setEnabled(v){root.visible=!!v;for(const s of swaps)s.o.material=v?s.mat:s.old;}
 setEnabled(true);
 return {manifest:{version:173,rooms:counts,materialSwaps:swaps.length,materials:materials.length,notices:shell.storefronts.length,paperFragments:points.length,additionalLights:0,collisionChanged:false},setEnabled,dispose(){setEnabled(false);root.removeFromParent();scraps.dispose();materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());geometries.forEach(g=>g.dispose());}};
}
