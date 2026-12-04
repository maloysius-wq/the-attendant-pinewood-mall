import {CONCOURSE_HANDOFF_V202 as handoff} from './vestibule-handoff-v112.mjs';
import {yieldToBrowserV194} from './responsive-loading-v194.mjs';
/** Real gameplay-context draws, with exact live scene light budget/composer.
 * No world construction, simulation, input, or second GPU context here. */
export async function prepareConcourseV202(game,index){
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
