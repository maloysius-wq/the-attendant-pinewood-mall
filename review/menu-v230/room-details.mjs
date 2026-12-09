import * as THREE from 'three';
// Stable, gentle head sway; reduced motion calls with t=0.
export function headMotion(t){return {position:[-.18+.035*Math.sin(t*.41),1.60+.014*Math.sin(t*.73),6.3+.018*Math.sin(t*.29)],target:[.48+.12*Math.sin(t*.31),1.52+.075*Math.sin(t*.47),-4.4],roll:.0035*Math.sin(t*.37)};}
// Original low-poly folded black plastic sack with flattened base and tied
// neck. Each sack is individually shaped; no shared wire or dangling bags.
export function createRefuseBag(random,{w,h,d,turn}){
 const root=new THREE.Group(),shape=new THREE.Group();root.add(shape);shape.rotation.y=turn;
 const rings=[[0,.62],[.035,.88],[.17,1],[.43,.94],[.68,.75],[.83,.46],[.91,.15],[.95,.09]];
 const verts=[],idx=[],n=24,fold=Array.from({length:n},()=>.86+random()*.27);
 for(let i=0;i<rings.length;i++){const [v,r]=rings[i];for(let j=0;j<n;j++){const a=j/n*Math.PI*2,k=r*fold[j]*(1+.055*Math.sin(j*2.7+i*.9));verts.push(Math.cos(a)*w*.5*k+v*w*.05,v*h*(1+.025*Math.sin(j*1.9)),Math.sin(a)*d*.5*k);}}
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;idx.push(a,c,b,b,c,d);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({color:0x242524,roughness:.87,metalness:0,side:THREE.DoubleSide,flatShading:true});
 const bag=new THREE.Mesh(g,m);bag.castShadow=true;bag.receiveShadow=true;shape.add(bag);
 const knot=new THREE.Mesh(new THREE.IcosahedronGeometry(h*.075,1),m);knot.scale.set(1.25,.62,.85);knot.position.set(w*.045,h*.96,0);shape.add(knot);knot.castShadow=true;
 const tie=new THREE.Mesh(new THREE.TorusGeometry(h*.043,h*.012,5,10),new THREE.MeshStandardMaterial({color:0x35322d,roughness:1}));tie.rotation.x=Math.PI/2;tie.position.set(w*.045,h*.925,0);shape.add(tie);
 return root;
}
// One reflection of the actual measured fluorescent lens. Mirror the four
// lens corners under the floor and intersect the camera rays with y=.009.
// The perspective-correct quad follows the camera and is not a painted blob.
export function createLensReflection(lensBounds,floorTex){
 const y=.009,box=lensBounds.clone(),sourceY=box.min.y,points=[
 [box.min.x,box.min.z],[box.max.x,box.min.z],[box.max.x,box.max.z],[box.min.x,box.max.z]];
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(12),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,2,1,0,3,2]);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{level:{value:0},tile:{value:floorTex}},vertexShader:'varying vec2 v;varying vec2 tileUV;void main(){v=uv;tileUV=position.xz*vec2(4./10.6,6./16.)+vec2(.5);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float level;uniform sampler2D tile;varying vec2 v;varying vec2 tileUV;void main(){float edge=smoothstep(0.,.08,v.x)*smoothstep(0.,.08,1.-v.x)*smoothstep(0.,.13,v.y)*smoothstep(0.,.13,1.-v.y);float grime=.32+.68*texture2D(tile,tileUV).r;float breakup=.65+.35*sin(v.x*53.+v.y*16.);gl_FragColor=vec4(.91,.89,.81,edge*grime*breakup*.30*level);}'}); 
 const mesh=new THREE.Mesh(g,m);mesh.name='Single real fluorescent lens reflection';mesh.frustumCulled=false;mesh.renderOrder=2;
 let footprint=[];return {mesh,update(camera,level){const p=camera.position,virtualY=2*y-sourceY,t=(y-p.y)/(virtualY-p.y);footprint=points.map(([x,z])=>[p.x+(x-p.x)*t,y,p.z+(z-p.z)*t]);const a=g.attributes.position;for(let i=0;i<4;i++)a.setXYZ(i,...footprint[i]);a.needsUpdate=true;m.uniforms.level.value=level;mesh.visible=level>.001;},state(){return {count:1,level:m.uniforms.level.value,visible:mesh.visible,source:[box.min.toArray(),box.max.toArray()],footprint:footprint.map(p=>p.slice())};}};
}
