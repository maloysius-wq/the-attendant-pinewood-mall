import test from 'node:test';
import assert from 'node:assert/strict';
import {graphicsProfileV175,styleAnalogCanvasV175,GRAPHICS_V175,GRAPHICS_PREF_KEY_V197,bindGraphicsMenuV175} from '../mall/graphics-profile-v175.mjs';
import {renderPixelRatioV166,applyGameRenderBudgetV166,performanceModeV166} from '../mall/performance-profile-v166.mjs';
const loc=(search='',pathname='/')=>({search,pathname});
test('all named presets fit actual framebuffer and preserve aspect',()=>{
 for(const [p,size] of Object.entries(GRAPHICS_V175)){
  if(!size)continue;
  const ratio=renderPixelRatioV166(1920,1080,1,true,p);
  assert.equal(Math.round(1920*ratio),size[0]);assert.equal(Math.round(1080*ratio),size[1]);
  const wide=renderPixelRatioV166(2560,1080,2,true,p);
  assert.ok(2560*wide<=size[0]+1e-7&&1080*wide<=size[1]+1e-7);
 }
 assert.equal(renderPixelRatioV166(1920,1080,1,false),1);
 assert.equal(renderPixelRatioV166(1920,1080,1,true),2/3);
});
test('default public game is Deep Analog, private Builder stays original',()=>{
 assert.equal(graphicsProfileV175(loc()),'deep-analog');
 assert.equal(graphicsProfileV175(loc('?graphics=not-real')),'original');
 assert.equal(graphicsProfileV175(loc('?graphics=deep-analog&builderPreview=1')),'original');
 assert.equal(graphicsProfileV175(loc('?graphics=deep-analog','/builder/')),'original');
 assert.equal(performanceModeV166(loc('?graphics=deep-analog')),true);
 assert.equal(performanceModeV166(loc('?graphics=deep-analog&builderPreview=1')),false);
});
test('game renderer budget changes resolution reversibly and follows resize',()=>{
 const canvas={dataset:{}},viewport={innerWidth:1280,innerHeight:720,addEventListener(n,f){this.resize=f;}};
 let ratio=1;
 const renderer={domElement:canvas,setPixelRatio(v){ratio=v;},getPixelRatio(){return ratio;}};
 assert.ok(applyGameRenderBudgetV166(renderer,{recovery:true,viewport,profile:'deep-analog'}));
 assert.equal(ratio,.375);assert.equal(canvas.dataset.analogV175,'deep-analog');
 renderer.setPixelRatio(2);assert.equal(ratio,.375);
 viewport.innerWidth=1920;viewport.innerHeight=1080;viewport.resize();assert.equal(ratio,.25);
 renderer.userData.analogV175.setProfileForTest('original');assert.equal(ratio,2/3);assert.equal(canvas.dataset.analogV175,undefined);
 styleAnalogCanvasV175(canvas,'ultra-low');assert.equal(canvas.dataset.analogV175,'ultra-low');
});

test('remember rendering style independently of save; URL overrides storage; private builder never writes',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 const select={value:''},apply={addEventListener(_e,f){this.click=f;}},doc={getElementById:id=>id==='graphicsProfileV175'?select:apply};
 const locationFor=search=>({search,pathname:'/',href:'https://example.test/'+search,assign(url){this.assigned=url;}});
 let loc=locationFor('?graphics=deep-analog');bindGraphicsMenuV175(doc,loc,storage);
 assert.equal(values.get(GRAPHICS_PREF_KEY_V197),'deep-analog');
 assert.equal(graphicsProfileV175(locationFor(''),storage),'deep-analog');
 select.value='original';apply.click();assert.equal(values.get(GRAPHICS_PREF_KEY_V197),'original');assert.ok(loc.assigned.includes('graphics=original'));
 assert.equal(graphicsProfileV175(locationFor(''),storage),'original');
 assert.equal(graphicsProfileV175(locationFor('?graphics=analog'),storage),'analog');
 bindGraphicsMenuV175(doc,locationFor('?graphics=ultra-low'),storage);
 assert.equal(graphicsProfileV175(locationFor(''),storage),'ultra-low');
 assert.equal(graphicsProfileV175(locationFor('?performance=1'),storage),'original');
 bindGraphicsMenuV175(doc,{...locationFor('?graphics=original'),pathname:'/builder/'},storage);
 assert.equal(values.get(GRAPHICS_PREF_KEY_V197),'ultra-low');
 const blocked={getItem(){throw Error('denied');},setItem(){throw Error('denied');}};
 assert.equal(graphicsProfileV175(locationFor(''),blocked),'deep-analog');
});
