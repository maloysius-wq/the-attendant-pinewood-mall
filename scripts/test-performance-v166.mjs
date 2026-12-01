import test from 'node:test';
import assert from 'node:assert/strict';
import {performanceModeV166,renderPixelRatioV166,applyGameRenderBudgetV166} from '../mall/performance-profile-v166.mjs';
import {localArchitectureCandidateV164,localBuilderArchitectureV164} from '../mall/architecture-candidate-v164.mjs';
test('recovery mode is public, reversible, does not change Builder or private previews',()=>{
 for(const hostname of ['localhost','maloysius-wq.github.io']){
  const loc=(pathname,search)=>({hostname,pathname,search,protocol:'https:'});
  assert.equal(performanceModeV166(loc('/','?performance=1')),true);
  assert.equal(localArchitectureCandidateV164(loc('/','?performance=1')),false);
  assert.equal(localArchitectureCandidateV164(loc('/','')),true);
  assert.equal(localBuilderArchitectureV164(loc('/builder/','?performance=1')),true);
  assert.equal(localArchitectureCandidateV164(loc('/','?performance=1&builderPreview=1')),false);
 }
});
test('full and recovery pixel budgets bound actual framebuffer area and resize',()=>{
 for(const recovery of [false,true])for(const [w,h] of [[1440,900],[3840,2160],[5120,2880]]){
  const ratio=renderPixelRatioV166(w,h,2,recovery);
  assert.ok(w*h*ratio*ratio<=(recovery?1280*720:1920*1080)+1e-6);
  assert.ok(ratio<=(recovery?.85:1));
 }
 const viewport={innerWidth:3840,innerHeight:2160};
 let ratio=2;const renderer={setPixelRatio(v){ratio=v;},getPixelRatio(){return ratio;}};
 assert.equal(applyGameRenderBudgetV166(renderer,{recovery:true,viewport}),true);
 assert.ok(ratio<=1/3+1e-6);
 viewport.innerWidth=1440;viewport.innerHeight=900;renderer.setPixelRatio(2);
 assert.ok(1440*900*ratio*ratio<=1280*720+1e-6);
 assert.equal(applyGameRenderBudgetV166(renderer,{recovery:true,viewport}),true);
});
