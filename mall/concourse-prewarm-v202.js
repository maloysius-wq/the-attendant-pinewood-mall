import {CONCOURSE_HANDOFF_V202 as handoff} from './vestibule-handoff-v112.mjs';
import {yieldToBrowserV194} from './responsive-loading-v194.mjs';
/** Real gameplay-context draws, with exact live scene light budget/composer.
 * No world construction, simulation, input, or second GPU context here. */
export async function prepareConcourseV202(game,index){
 // V264: Warm up Below Grade (Chapter 2) GPU shaders, textures & composer behind the loading screen
 // so Frame 1 after "Begin Shift" has zero shader-compile or texture-upload freeze.
 if(index===1){
  if(!game.loadingRenderV194?.renderForWarmup)return;
  const p=game.controls.yaw.position,yaw=game.controls.yaw.rotation,pitch=game.controls.pitch.rotation;
  const old=p.clone(),y=yaw.y,x=pitch.x,baseY=(game.mallLevelYV70??-4.2)+1.7;
  const loadText=document.getElementById('loadText');
  if(loadText)loadText.textContent='Warming up Below Grade lighting & shaders…';
  try{
   const shots=[
    [old.x,old.z,y],
    [11.0,-105.0,Math.PI/2],
    [11.0,-92.0,-Math.PI/2],
    [-12.0,-86.0,Math.PI],
    [24.0,-74.5,-Math.PI/2]
   ];
   for(const [px,pz,heading] of shots){
    await yieldToBrowserV194();
    p.set(px,baseY,pz);yaw.y=heading;pitch.x=0;
    game.belowGradeV253?.syncLights?.(px,pz);
    game.camera.updateWorldMatrix(true,false);
    game.loadingRenderV194.renderForWarmup();
   }
  }finally{
   p.copy(old);yaw.y=y;pitch.x=x;
   game.belowGradeV253?.syncLights?.(old.x,old.z);
   game.camera.updateWorldMatrix(true,false);
  }
  return;
 }
 // V265: Warm up Chapter 3 (Eyes in Security) and Chapters 4-6 GPU shaders & textures behind #loadingScreen
 if(index>=2){
  if(!game.loadingRenderV194?.renderForWarmup)return;
  const p=game.controls.yaw.position,yaw=game.controls.yaw.rotation,pitch=game.controls.pitch.rotation;
  const old=p.clone(),y=yaw.y,x=pitch.x,baseY=(game.mallLevelYV70??0)+1.7;
  const loadText=document.getElementById('loadText');
  if(loadText)loadText.textContent=index===2?'Warming up Security surveillance & shaders…':'Warming up chapter lighting & shaders…';
  try{
   const shots=index===2?[
    [old.x,old.z,y],
    [37.5,-111.5,0],
    [34.0,-105.5,-Math.PI/2],
    [41.2,-104.5,-Math.PI*0.75],
    [44.0,-99.0,-Math.PI/2],
    [20.0,-105.0,Math.PI/2],
    [0.0,-90.0,0]
   ]:[
    [old.x,old.z,y],
    [old.x,old.z,y+Math.PI]
   ];
   for(const [px,pz,heading] of shots){
    await yieldToBrowserV194();
    p.set(px,baseY,pz);yaw.y=heading;pitch.x=0;
    game.securityV265?.syncLights?.(px,pz);
    game.camera.updateWorldMatrix(true,false);
    game.loadingRenderV194.renderForWarmup();
   }
  }finally{
   p.copy(old);yaw.y=y;pitch.x=x;
   game.securityV265?.syncLights?.(old.x,old.z);
   game.camera.updateWorldMatrix(true,false);
  }
  return;
 }
 if(index!==0)return;
 const finishedFilm=!!window.__PINEWOOD_OPENING_HANDOFF_V202__;
 window.__PINEWOOD_OPENING_HANDOFF_V202__=false;
 const door=game.mallV70?.vestibuleDoorV112,control=game.vestibuleDoorControllerV112;
 if(!door||!control||!game.loadingRenderV194?.renderForWarmup)throw Error('V202 actual game render gate or door missing');
 const p=game.controls.yaw.position,yaw=game.controls.yaw.rotation,pitch=game.controls.pitch.rotation;
 const old=p.clone(),y=yaw.y,x=pitch.x,wasOpen=door.state.opened;
 if(!game.concoursePrewarmV202?.complete){
  const state={complete:false,frames:[],totalMs:0},start=performance.now();
  game.concoursePrewarmV202=state;
  document.getElementById('loadText').textContent='Preparing the concourse and doorway graphics…';
  try{
   door.setFilmFractionV202(1);
   for(const [px,pz,heading]of [[10,-41.4,0],[10,-45.1,0],[10,-45.1,.9],[10,-45.1,-.9]]){
    await yieldToBrowserV194();
    p.set(px,1.7,pz);yaw.y=heading;pitch.x=0;game.camera.updateWorldMatrix(true,false);
    const frame=performance.now();game.loadingRenderV194.renderForWarmup();
    const stats=game.mallV70.gameplayBudgetV167?.getState();
    state.frames.push({x:px,z:pz,yaw:heading,ms:performance.now()-frame,drawCalls:stats?.drawCalls??game.renderer.info.render.calls,programs:game.renderer.info.programs?.length??0});
   }
   state.complete=true;state.totalMs=performance.now()-start;
  }finally{
   p.copy(old);yaw.y=y;pitch.x=x;
   door.setFilmFractionV202(wasOpen?1:0);control.blocker.disabled=wasOpen;
   game.world.navCache.clear();game.camera.updateWorldMatrix(true,false);
  }
 }
 if(finishedFilm){
  if(!game.world.canStand(handoff.x,handoff.z))throw Error('V202 final movie eye is blocked');
  p.set(handoff.x,handoff.y,handoff.z);yaw.y=handoff.yaw;pitch.x=handoff.pitch;
  door.setFilmFractionV202(1);control.blocker.disabled=true;game.world.navCache.clear();game.camera.updateWorldMatrix(true,false);
 }
 game.concoursePrewarmV202.completedFilm=finishedFilm;
}
