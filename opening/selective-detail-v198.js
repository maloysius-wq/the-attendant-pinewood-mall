/** V198: one fixed low-resolution world pass and selected readable surfaces at
 * a fixed retro-resolution output. No cue-based full-scene resolution changes.
 * The same original scene, lights, camera, transforms, and texture maps are
 * used; sampled base depth keeps foreground geometry in front of the detail.
 */
import * as THREE from '../vendor/three/build/three.module.js';
import {renderPixelRatioV166} from '../mall/performance-profile-v166.mjs';
const DETAIL_LAYER=29,ATMOSPHERE_LAYER=28;
export function createSelectiveDetailV198(renderer,profile,recovery){
 const enabled=['analog','deep-analog','ultra-low'].includes(profile);
 let baseBuffer=[1,1],outputBuffer=[1,1],surfaces=[],translucent=[],last={world:0,phone:0,worldAtmosphere:0,phoneAtmosphere:0},frames=0;
 const target=enabled?new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false,depthBuffer:true,stencilBuffer:false}):null;
 if(target){
  target.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
  target.depthTexture.minFilter=target.depthTexture.magFilter=THREE.NearestFilter;
  target.depthTexture.generateMipmaps=false;
 }
 const composite=enabled?new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false,depthBuffer:true,stencilBuffer:true}):null;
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
    #include <colorspace_fragment>
   }`
 }):null;
 const quadScene=new THREE.Scene(),quadCamera=new THREE.Camera();
 const quad=target?new THREE.Mesh(new THREE.PlaneGeometry(2,2),quadMaterial):null;
 if(quad){quad.frustumCulled=false;quadScene.add(quad);}
 const finalScene=new THREE.Scene(),finalCamera=new THREE.Camera();
 const finalMaterial=target?new THREE.ShaderMaterial({
  uniforms:{image:{value:composite.texture}},depthTest:false,depthWrite:false,blending:THREE.NoBlending,
  vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
  fragmentShader:`uniform sampler2D image;varying vec2 vUV;void main(){gl_FragColor=texture2D(image,vUV);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }):null;
 const finalQuad=target?new THREE.Mesh(new THREE.PlaneGeometry(2,2),finalMaterial):null;
 if(finalQuad){finalQuad.frustumCulled=false;finalScene.add(finalQuad);}
 const view=new THREE.Vector2(),clearColor=new THREE.Color();
 function resize(w,h,dpr=1){
  const ratio=renderPixelRatioV166(w,h,dpr,recovery,profile);
  baseBuffer=[Math.max(1,Math.floor(w*ratio)),Math.max(1,Math.floor(h*ratio))];
  const outputRatio=enabled?Math.max(ratio,renderPixelRatioV166(w,h,dpr,recovery,'retro')):ratio;
  renderer.setPixelRatio(outputRatio);renderer.setSize(w,h,false);
  renderer.getDrawingBufferSize(view);outputBuffer=[view.x,view.y];
  if(target){target.setSize(...baseBuffer);composite.setSize(...outputBuffer);uniforms.resolution.value.set(...baseBuffer);}
 }
 function register(...scenes){
  if(!enabled)return;
  surfaces=[];translucent=[];
  for(const scene of scenes)scene?.traverse(o=>{
   if(o.isLight){o.layers.enable(DETAIL_LAYER);o.layers.enable(ATMOSPHERE_LAYER);}
   if(o.isMesh&&o.userData?.detailSurfaceV198){o.layers.enable(DETAIL_LAYER);surfaces.push(o);}
   else if(o.material&&(Array.isArray(o.material)?o.material:[o.material]).some(m=>m?.transparent||m?.transmission>0)){
    o.layers.enable(ATMOSPHERE_LAYER);translucent.push(o);
   }
  });
 }
 // Stencil records precisely those output pixels overwritten by real detail.
 // Reapply only the original transparent fragments over those pixels so
 // glass/rain are neither lost nor blended twice over the low-res world.
 const stencilProps=['stencilWrite','stencilWriteMask','stencilFunc','stencilRef','stencilFuncMask','stencilFail','stencilZFail','stencilZPass','depthFunc','visible'];
 function layerPass(scene,camera,layer,objects,atmosphere){
  const mask=camera.layers.mask,background=scene.background,changed=new Map();
  for(const mesh of objects){
   for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
    if(!m||changed.has(m))continue;
    changed.set(m,Object.fromEntries(stencilProps.map(k=>[k,m[k]])));
    if(atmosphere&&!(m.transparent||m.transmission>0)){m.visible=false;continue;}
    m.stencilWrite=true;m.stencilWriteMask=atmosphere?0:255;
    m.stencilFunc=atmosphere?THREE.EqualStencilFunc:THREE.AlwaysStencilFunc;
    m.stencilRef=1;m.stencilFuncMask=255;
    m.stencilFail=m.stencilZFail=THREE.KeepStencilOp;
    m.stencilZPass=atmosphere?THREE.KeepStencilOp:THREE.ReplaceStencilOp;
    if(!atmosphere&&m.depthFunc===THREE.AlwaysDepth)m.depthFunc=THREE.LessEqualDepth;
   }
  }
  try{camera.layers.set(layer);scene.background=null;renderer.render(scene,camera);return renderer.info.render.calls;}
  finally{camera.layers.mask=mask;scene.background=background;for(const [m,props]of changed)Object.assign(m,props);}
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
   renderer.setRenderTarget(composite);renderer.autoClear=false;
   // Each independent camera owns its depth/stencil. The phone pass keeps
   // world color but cannot be rejected by depth from the windshield.
   renderer.clear(!phone,true,true);
   uniforms.transparentPass.value=phone;
   quadMaterial.blending=phone?THREE.NormalBlending:THREE.NoBlending;
   quadMaterial.transparent=phone;
   renderer.render(quadScene,quadCamera);
   last[phone?'phone':'world']=layerPass(source,cam,DETAIL_LAYER,surfaces,false);
   last[phone?'phoneAtmosphere':'worldAtmosphere']=last[phone?'phone':'world']?layerPass(source,cam,ATMOSPHERE_LAYER,translucent,true):0;
  };
  try{
   last.phone=last.phoneAtmosphere=0;
   pass(scene,camera,false);if(phoneScene)pass(phoneScene,phoneCamera,true);
   renderer.setRenderTarget(null);renderer.autoClear=false;
   renderer.render(finalScene,finalCamera);
   frames++;return {worldCalls,worldTriangles};
  }
  finally{renderer.setRenderTarget(oldTarget);renderer.setClearColor(clearColor,oldAlpha);renderer.autoClear=oldAuto;}
 }
 return {resize,register,draw,getState:()=>({enabled,worldBuffer:[...baseBuffer],outputBuffer:[...outputBuffer],surfaces:surfaces.map(o=>o.userData.detailSurfaceV198),detailCalls:{...last},atmosphereSurfaces:translucent.length,sharedLinearComposite:true,frames}),dispose(){target?.dispose();composite?.dispose();quad?.geometry.dispose();quadMaterial?.dispose();finalQuad?.geometry.dispose();finalMaterial?.dispose();}};
}
