/** V198: one fixed low-resolution world pass and selected readable surfaces at
 * a fixed retro-resolution output. No cue-based full-scene resolution changes.
 * The same original scene, lights, camera, transforms, and texture maps are
 * used; sampled base depth keeps foreground geometry in front of the detail.
 */
import * as THREE from '../vendor/three/build/three.module.js';
import {renderPixelRatioV166} from '../mall/performance-profile-v166.mjs';
const DETAIL_LAYER=29;
export function createSelectiveDetailV198(renderer,profile,recovery){
 const enabled=['analog','deep-analog','ultra-low'].includes(profile);
 let baseBuffer=[1,1],outputBuffer=[1,1],surfaces=[],last={world:0,phone:0},frames=0;
 const target=enabled?new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false,depthBuffer:true,stencilBuffer:false}):null;
 if(target){
  target.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
  target.depthTexture.minFilter=target.depthTexture.magFilter=THREE.NearestFilter;
  target.depthTexture.generateMipmaps=false;
 }
 const uniforms=target?{image:{value:target.texture},depth:{value:target.depthTexture},resolution:{value:new THREE.Vector2(1,1)},transparentPass:{value:false}}:null;
 const quadMaterial=target?new THREE.ShaderMaterial({
  uniforms,depthTest:true,depthWrite:true,depthFunc:THREE.AlwaysDepth,blending:THREE.NoBlending,
  vertexShader:`varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.0,1.0);}`,
  fragmentShader:`uniform sampler2D image;uniform sampler2D depth;uniform vec2 resolution;uniform bool transparentPass;varying vec2 vUV;
   void main(){
    vec4 c=texture2D(image,vUV);if(transparentPass&&c.a<0.001)discard;
    float d=texture2D(depth,vUV).r;
    // Interpolate only locally continuous depth; never bridge an occluding
    // finger, steering wheel or wall edge across a depth discontinuity.
    vec2 p=vUV*resolution-0.5;vec2 f=fract(p);vec2 q=(floor(p)+0.5)/resolution;
    vec2 s=1.0/resolution;
    float a=texture2D(depth,q).r,b=texture2D(depth,q+vec2(s.x,0.0)).r;
    float e=texture2D(depth,q+vec2(0.0,s.y)).r,g=texture2D(depth,q+s).r;
    float spread=max(max(a,b),max(e,g))-min(min(a,b),min(e,g));
    if(spread<max(0.00002,(1.0-d)*0.008))d=mix(mix(a,b,f.x),mix(e,g,f.x),f.y);
    gl_FragDepth=min(1.0,d+0.000002);
    gl_FragColor=c;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }):null;
 const quadScene=new THREE.Scene(),quadCamera=new THREE.Camera();
 const quad=target?new THREE.Mesh(new THREE.PlaneGeometry(2,2),quadMaterial):null;
 if(quad){quad.frustumCulled=false;quadScene.add(quad);}
 const view=new THREE.Vector2(),clearColor=new THREE.Color();
 function resize(w,h,dpr=1){
  const ratio=renderPixelRatioV166(w,h,dpr,recovery,profile);
  baseBuffer=[Math.max(1,Math.floor(w*ratio)),Math.max(1,Math.floor(h*ratio))];
  const outputRatio=enabled?Math.max(ratio,renderPixelRatioV166(w,h,dpr,recovery,'retro')):ratio;
  renderer.setPixelRatio(outputRatio);renderer.setSize(w,h,false);
  renderer.getDrawingBufferSize(view);outputBuffer=[view.x,view.y];
  if(target){target.setSize(...baseBuffer);uniforms.resolution.value.set(...baseBuffer);}
 }
 function register(...scenes){
  if(!enabled)return;
  surfaces=[];
  for(const scene of scenes)scene?.traverse(o=>{
   if(o.isLight)o.layers.enable(DETAIL_LAYER);
   if(o.isMesh&&o.userData?.detailSurfaceV198){o.layers.enable(DETAIL_LAYER);surfaces.push(o);}
  });
 }
 function drawDetail(scene,camera){
  const mask=camera.layers.mask,background=scene.background;
  // Screen glass previously used AlwaysDepth for the low-res phone pass.
  // The detail pass MUST honor the reconstructed finger/foreground depth.
  const changed=[];
  for(const mesh of surfaces){
   for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
    if(m&&m.depthFunc===THREE.AlwaysDepth){changed.push(m);m.depthFunc=THREE.LessEqualDepth;}
   }
  }
  try{camera.layers.set(DETAIL_LAYER);scene.background=null;renderer.render(scene,camera);return renderer.info.render.calls;}
  finally{camera.layers.mask=mask;scene.background=background;for(const m of changed)m.depthFunc=THREE.AlwaysDepth;}
 }
 function draw(scene,camera,phoneScene=null,phoneCamera=null){
  if(!enabled){
   renderer.render(scene,camera);
   const worldCalls=renderer.info.render.calls,worldTriangles=renderer.info.render.triangles;
   if(phoneScene){const auto=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();renderer.render(phoneScene,phoneCamera);renderer.autoClear=auto;}
   return {worldCalls,worldTriangles};
  }
  const oldAuto=renderer.autoClear,oldAlpha=renderer.getClearAlpha(),oldTarget=renderer.getRenderTarget();
  renderer.getClearColor(clearColor);
  let worldCalls=0,worldTriangles=0;
  const pass=(source,cam,phone)=>{
   renderer.setRenderTarget(target);renderer.autoClear=true;
   if(phone)renderer.setClearColor(0x000000,0);
   renderer.render(source,cam);
   if(!phone){worldCalls=renderer.info.render.calls;worldTriangles=renderer.info.render.triangles;}
   renderer.setRenderTarget(null);renderer.autoClear=false;
   uniforms.transparentPass.value=phone;
   quadMaterial.blending=phone?THREE.NormalBlending:THREE.NoBlending;
   quadMaterial.transparent=phone;
   renderer.render(quadScene,quadCamera);
   last[phone?'phone':'world']=drawDetail(source,cam);
  };
  try{last.phone=0;pass(scene,camera,false);if(phoneScene)pass(phoneScene,phoneCamera,true);frames++;return {worldCalls,worldTriangles};}
  finally{renderer.setRenderTarget(oldTarget);renderer.setClearColor(clearColor,oldAlpha);renderer.autoClear=oldAuto;}
 }
 return {resize,register,draw,getState:()=>({enabled,worldBuffer:[...baseBuffer],outputBuffer:[...outputBuffer],surfaces:surfaces.map(o=>o.userData.detailSurfaceV198),detailCalls:{...last},frames}),dispose(){target?.dispose();quad?.geometry.dispose();quadMaterial?.dispose();}};
}
