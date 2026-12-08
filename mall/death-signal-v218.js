import * as THREE from '../vendor/three/build/three.module.js';
import {ShaderPass} from '../vendor/three/examples/jsm/postprocessing/ShaderPass.js';
// The exact owner-approved V215 render shader, applied after the existing game composer.
export function createDeathPassV218(){
 const pass=new ShaderPass({uniforms:{image:{value:null},size:{value:new THREE.Vector2(480,270)},severity:{value:0},tick:{value:0},motion:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D image;uniform vec2 size;uniform float severity,tick,motion;varying vec2 v;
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
 }`},'image');
 pass.enabled=false;pass.material.toneMapped=false;return pass;
}
