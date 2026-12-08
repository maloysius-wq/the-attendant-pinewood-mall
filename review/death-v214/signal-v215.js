import * as THREE from 'three';
// Real rendered-image degradation, after scene shading; deterministic
// macroblock displacement, horizontal tear, RGB separation, palette loss.
export function createSignalV215(renderer,w=480,h=270){
 const target=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,0,2);camera.position.z=1;
 const uniforms={image:{value:target.texture},size:{value:new THREE.Vector2(w,h)},severity:{value:0},tick:{value:0},motion:{value:1}};
 const material=new THREE.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,toneMapped:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D image;uniform vec2 size;uniform float severity,tick,motion;varying vec2 v;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){float s=severity;vec2 uv=v;float frame=floor(tick*13.);float band=floor(v.y*mix(38.,13.,s));
 float tear=step(1.-s*.62,hash(vec2(band,frame)))*(hash(vec2(band+5.,frame))-0.5)*s*.28*motion;
 uv.x+=tear;float block=mix(1.,17.,s*s);vec2 cell=floor(uv*size/block);float h=hash(cell+floor(frame*.5));
 vec2 q=(cell+.5)*block/size;uv=mix(uv,q,s*s);
 uv.x+=step(1.-s*.31,h)*(hash(cell+17.)-.5)*s*.13*motion;
 uv=clamp(uv,vec2(.001),vec2(.999));float sep=s*s*.018*motion;
 vec3 col=vec3(texture2D(image,clamp(uv+vec2(sep,0.),0.,1.)).r,texture2D(image,uv).g,texture2D(image,clamp(uv-vec2(sep,0.),0.,1.)).b);
 float levels=mix(255.,5.,s*s);col=mix(col,floor(col*levels+.5)/levels,s);
 float noise=(hash(floor(v*size)+frame)-.5)*s*s*.24;
 col=mix(col,vec3(dot(col,vec3(.299,.587,.114)))*vec3(.78,.94,.82),s*.45);
 col*=1.-step(1.-s*.22,hash(vec2(band+43.,frame)))*s*.72*motion;
 col=clamp(col+noise,0.,1.);gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
 scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material));
 return {resize(w,h){target.setSize(w,h);uniforms.size.value.set(w,h);},render(world,eye,frame){uniforms.severity.value=frame.severity;uniforms.tick.value=frame.reduced?0:frame.t;uniforms.motion.value=frame.reduced?0:1;renderer.setRenderTarget(target);renderer.render(world,eye);renderer.setRenderTarget(null);renderer.render(scene,camera);}};
}
