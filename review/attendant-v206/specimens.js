import * as THREE from 'three';
// All coordinates below are metres in the actual normalized source bind pose.
// Attach authored polygon meshes via inverse bone transforms; no sprites,
// image-generated textures, or new network assets. Every variant retains the
// creator's skinned 1200-triangle body and original six animation clips.
const names={
 current:'Current 2.34 m Wrapped actor, production darkness and eye sizes.',
 veil:'Head swallowed by ragged hanging folds; long, restless strips and a narrow silhouette.',
 mimic:'Almost human: one shoulder folded, neck cocked and an asymmetric torso and hands.',
 hollow:'Empty-looking work jacket, split open into an impossible black recess beneath a tall collar.',
 smile:'Collapsed chest, tilted neck, an exaggerated curved grin fixed to the face.',
 split:'One half of the head swallowed by a jagged black shell; one eye recedes into shadow.',
 bent:'A warped back, crooked elbows and a stretched, predatory reach.'
};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function createSpecimenLab({model,head,eyeFit,eyes,echoes}){
 model.updateMatrixWorld(true);
 const baseScale=model.scale.clone(),echoScales=echoes.map(e=>e.root.scale.clone());
 const min=V(...eyeFit.bounds.min),max=V(...eyeFit.bounds.max),c=min.clone().add(max).multiplyScalar(.5),s=max.clone().sub(min);
 const bones={};model.traverse(o=>{if(o.isBone)bones[o.name]=o;});
 const sets=new Map(),anim=[],resources=new Set(),eyeOffsets=eyes.map(()=>V(0,0,0));let active='current',angle=0;
 const material=(color,roughness=.95)=>{const m=new THREE.MeshStandardMaterial({color,roughness,flatShading:true,side:THREE.DoubleSide});resources.add(m);return m;};
 const soot=material(0x080909),cloth=material(0x252b29),fold=material(0x131717),edge=material(0x343a34),teeth=material(0x77796d),voidMat=material(0x020303);
 function socket(id,bone){
  const root=new THREE.Group();root.name='specimen-'+id;
  // Matrix is deliberately kept in bind-pose metre coordinates under the bone.
  root.matrix.copy(bone.matrixWorld).invert();root.matrixAutoUpdate=false;bone.add(root);root.visible=false;
  if(!sets.has(id))sets.set(id,[]);sets.get(id).push(root);return root;
 }
 function mesh(root,vertices,indices,mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices.flat(),3));g.setIndex(indices);g.computeVertexNormals();resources.add(g);const o=new THREE.Mesh(g,mat);o.frustumCulled=false;root.add(o);return o;}
 function ribbon(root,points,widths,mat){let vs=[],ix=[];for(let j=0;j<points.length;j++){const [x,y,z]=points[j],w=widths[j];vs.push([x-w/2,y,z],[x,y,z+.014*Math.sin(j*2.2)],[x+w/2,y,z-.008]);if(j){const k=(j-1)*3;ix.push(k,k+3,k+1,k+1,k+3,k+4,k+1,k+4,k+2,k+2,k+4,k+5);}}return mesh(root,vs,ix,mat);}
 function oval(root,x,y,z,rx,ry,depth,mat){const g=new THREE.SphereGeometry(1,10,7);resources.add(g);const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.scale.set(rx,ry,depth);root.add(o);return o;}
 function hood(root,sideOnly=false){
  const vs=[],ix=[],n=sideOnly?7:13,rows=5;
  // Open face rather than a solid ball over the emissive eye positions.
  for(let j=0;j<rows;j++){let f=j/(rows-1),y=max.y+.045-f*(s.y+.09),rad=Math.sin(Math.PI*(.22+f*.64))*.95+.12;for(let i=0;i<n;i++){
   const a=(sideOnly?-.25: .71)+(sideOnly?2.1:Math.PI*2-1.42)*i/(n-1);
   vs.push([c.x+Math.sin(a)*(s.x*.66+.025)*rad,y,c.z+Math.cos(a)*(s.z*.66+.035)*rad]);if(j&&i){const k=(j-1)*n+i-1;ix.push(k,k+n,k+1,k+1,k+n,k+n+1);}
  }}mesh(root,vs,ix,soot);
 }
 const veil=socket('veil',head);hood(veil);
 for(let i=0;i<13;i++){
  const a=.77+(Math.PI*2-1.54)*i/12,x=c.x+Math.sin(a)*(s.x*.59+.034),z=c.z+Math.cos(a)*(s.z*.59+.028),len=.33+((i*7)%11)*.051;
  const g=new THREE.Group();g.position.set(x,max.y-.025,z);veil.add(g);
  ribbon(g,[[0,0,0],[.017,-len*.28,.019],[-.018,-len*.63,.035],[.026,-len*.88,.025],[.008,-len,0]],[.064,.058,.042,.026,.003],i%3?fold:cloth);
  anim.push({id:'veil',g,phase:i*1.93});
 }
 const hollow=socket('hollow',bones.chest||bones.spine||head);
 const chest=(bones.chest||bones.spine||head).getWorldPosition(V(0,0,0));
 const ty=Math.min(c.y-.24,Math.max(1.37,chest.y+.16)),tx=chest.x,tz=chest.z;
 // Jacket panels with an open angular throat and folded lapels.
 for(const d of [-1,1]){
  const x=tx+d*.19;
  mesh(hollow,[[tx+d*.035,ty+.18,tz+.15],[x,ty+.22,tz+.05],[tx+d*.31,ty+.06,tz+.045],[tx+d*.24,ty-.45,tz+.075],[tx+d*.055,ty-.47,tz+.15],[tx+d*.075,ty-.12,tz+.20],[tx+d*.11,ty+.04,tz+.19],[x,ty-.04,tz+.22]], [0,1,6,1,7,6,1,2,7,2,3,7,3,4,5,3,5,7,5,6,7],cloth);
  mesh(hollow,[[tx+d*.035,ty+.18,tz+.17],[tx+d*.18,ty+.23,tz+.09],[tx+d*.13,ty-.03,tz+.23],[tx+d*.066,ty-.13,tz+.21]],[0,1,2,0,2,3],edge);
  mesh(hollow,[[tx+d*.13,ty+.15,tz-.10],[tx+d*.23,ty+.12,tz+.04],[tx+d*.23,ty-.14,tz+.04],[tx+d*.12,ty-.13,tz-.10]],[0,1,2,0,2,3],fold);
 }
 oval(hollow,tx,ty-.055,tz+.15,.092,.24,.045,voidMat);
 const badge=mesh(hollow,[[tx+.13,ty-.07,tz+.227],[tx+.22,ty-.08,tz+.221],[tx+.215,ty-.125,tz+.223],[tx+.13,ty-.116,tz+.229]],[0,1,2,0,2,3],edge);badge.name='blank corroded staff badge';
 const smile=socket('smile',head);
 const my=min.y+s.y*.29,mz=max.z+.018,mw=Math.max(.07,s.x*.42),vs=[],ix=[];
 for(let i=0;i<=12;i++){const f=i/12*2-1,x=c.x+mw*f,y=my+.046*f*f,z=mz-.035*f*f,thick=.009+.027*(1-f*f);vs.push([x,y+thick,z],[x,y-thick,z]);if(i){const k=(i-1)*2;ix.push(k,k+1,k+2,k+2,k+1,k+3);}}
 mesh(smile,vs,ix,voidMat);
 for(let i=0;i<11;i++){const f=(i-5)/6,x=c.x+mw*f,y=my+.046*f*f+.010,z=mz-.035*f*f+.003,w=mw*.115;mesh(smile,[[x-w,y+.012,z],[x+w,y+.012,z],[x+w*.65,y-.006,z+.002],[x-w*.65,y-.004,z+.002]],[0,1,2,0,2,3],teeth);}
 const split=socket('split',head);hood(split,true);
 mesh(split,[[c.x-.012,max.y+.015,max.z-.012],[c.x-s.x*.58,max.y-.02,c.z+.02],[c.x-s.x*.64,min.y+.024,c.z+.05],[c.x+.004,min.y-.01,max.z+.002],[c.x-s.x*.09,c.y,max.z+.033],[c.x-s.x*.035,c.y+.038,max.z+.032]],[0,1,5,1,4,5,1,2,4,2,3,4,0,5,4],soot);
 // Add actual tapered joint extensions, parented to source arm bones. The
 // base geometry remains skinned and real animation remains in charge.
 function talon(id,bone,sign){if(!bone)return;const root=socket(id,bone),p=bone.getWorldPosition(V(0,0,0));for(let i=0;i<3;i++){const dx=(i-1)*.032; ribbon(root,[[p.x+dx,p.y,p.z],[p.x+dx+sign*.02,p.y-.09,p.z+.016],[p.x+dx+sign*.01,p.y-.19-(i%2)*.03,p.z+.045],[p.x+dx-sign*.025,p.y-.24,p.z+.063]],[.035,.027,.016,.002],soot);}}
 const findBone=(re)=>Object.values(bones).find(b=>re.test(b.name));
 for(const id of ['bent','mimic']){talon(id,findBone(/^(handL|hand\.L|leftHand|wristL)$/i),-1);talon(id,findBone(/^(handR|hand\.R|rightHand|wristR)$/i),1);}
 const poses={
 current:{},veil:{head:[.07,0,-.075],neck:[.055,0,0]},
 mimic:{spine:[-.19,0,.13],chest:[.09,-.13,-.18],neck:[-.07,.13,.22],head:[.12,-.09,-.28],shoulderL:[.23,-.17,.16],shoulderR:[-.12,.07,-.20]},
 hollow:{chest:[.06,0,0],neck:[.13,0,0],head:[-.07,0,.02]},
 smile:{spine:[.23,0,0],chest:[.18,0,-.08],neck:[-.20,0,.12],head:[-.15,.04,-.19]},
 split:{neck:[-.03,.10,-.10],head:[.08,-.10,.17]},
 bent:{spine:[.29,0,-.09],chest:[.22,.10,.16],neck:[-.26,0,-.16],head:[-.12,.08,.12],shoulderL:[.34,-.23,.22],shoulderR:[.24,.18,-.25]}
 };
 const scales={current:[1,1,1],veil:[.92,1.06,.91],mimic:[.91,1.035,.94],hollow:[1.05,1,.95],smile:[.91,.99,.93],split:[.98,1.015,.98],bent:[1.10,1.07,.90]};
 const tempQ=new THREE.Quaternion(),tempEuler=new THREE.Euler();
 function select(id){if(!names[id])throw Error('Unknown specimen');active=id;for(const [key,list]of sets)for(const g of list)g.visible=id===key;const a=scales[id];model.scale.set(baseScale.x*a[0],baseScale.y*a[1],baseScale.z*a[2]);echoes.forEach((e,i)=>e.root.scale.set(echoScales[i].x*a[0],echoScales[i].y*a[1],echoScales[i].z*a[2]));angle=0;}
 function tick(t,saved){for(const [name,rot]of Object.entries(poses[active])){const b=bones[name];if(!b)continue;if(!saved.has(b))saved.set(b,b.quaternion.clone());const f=active==='mimic'?.025*Math.sin(t*2.4+name.length):0;tempEuler.set(rot[0]+f,rot[1],rot[2]);b.quaternion.multiply(tempQ.setFromEuler(tempEuler));angle=Math.max(angle,Math.abs(rot[0])+Math.abs(rot[2]));}for(const a of anim)if(active===a.id){a.g.rotation.x=.12*Math.sin(t*2.1+a.phase);a.g.rotation.z=.12*Math.sin(t*1.7+a.phase); }model.updateMatrixWorld(true);}
 function adjustEye(e,p){const i=eyes.indexOf(e);e.g.scale.setScalar(active==='split'&&i===0?.48:active==='smile'?1.08:1);if(active==='mimic'&&i===0){/* asymmetry follows the actual tilted head */}return p;}
 return {select,tick,adjustEye,get description(){return names[active]},state(){let meshes=0,triangles=0;for(const g of sets.get(active)||[])g.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});return {id:active,meshes,triangles,poseBones:Object.keys(poses[active]),scale:model.scale.toArray(),angle,bones:Object.keys(bones)}},dispose(){for(const list of sets.values())for(const g of list)g.removeFromParent();for(const r of resources)r.dispose();}};
}
