import test from 'node:test';
import assert from 'node:assert/strict';
import {findComposerV176,installComposerSyncV176,syncComposerV176} from '../mall/analog-pipeline-v176.mjs';
test('actual composer buffers follow the renderer, including independent resize',()=>{
 let ratio=.375,w=1280,h=720,frames=0;
 const renderer={getPixelRatio:()=>ratio,getSize:o=>o.set(w,h)};
 const composer={renderer,passes:[],renderTarget1:{width:1280,height:720},renderTarget2:{width:1280,height:720},_width:1280,_height:720,_pixelRatio:1,setPixelRatio(p){this._pixelRatio=p;this.setSize(this._width,this._height);},setSize(x,y){this._width=x;this._height=y;for(const t of [this.renderTarget1,this.renderTarget2]){t.width=x*this._pixelRatio;t.height=y*this._pixelRatio;}},render(){frames++;}};
 assert.equal(findComposerV176({renderer,other:composer}),composer);
 assert.equal(findComposerV176({renderer}),null);
 assert.deepEqual(installComposerSyncV176(renderer,composer).targets,[[480,270],[480,270]]);
 ratio=.25;w=1920;h=1080;composer.setSize(1920,1080);composer.render();
 assert.deepEqual(syncComposerV176(renderer,composer).targets,[[480,270],[480,270]]);
 composer.setPixelRatio(1);composer.render();assert.equal(frames,2);assert.equal(composer.renderTarget1.width,480);
});
