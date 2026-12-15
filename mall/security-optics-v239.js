/* V239 presentation adapter. The original game remains the sole owner of
   objectives, inventory, stamina, breath and composure. No timers or fake state. */
const hud=document.getElementById('hud');
if(hud?.classList.contains('security-optics-v239')){
 const entries=[['staminaFill',25],['breathFill',25],['sanityFill',35]].map(([id,threshold])=>{
  const fill=document.getElementById(id),meter=fill.closest('.optics-meter');
  return {fill,meter,threshold,value:meter.querySelector('.optics-value'),last:null};
 });
 const inventory=document.getElementById('inventory');
 const visibleInventory=document.getElementById('opticsInventoryV239');
 const warning=hud.querySelector('.optics-warning');
 let lastInventory=null;
 function updateMeters(){
  for(const e of entries){
   // Read the native inline percentage, not computed width of the hidden node.
   const raw=parseFloat(e.fill.style.width);
   const percent=Number.isFinite(raw)?Math.max(0,Math.min(100,raw)):100;
   const rounded=Math.round(percent);
   const danger=percent<e.threshold;
   if(e.last!==rounded){
    e.last=rounded;e.meter.style.setProperty('--pct',String(rounded));
    e.value.textContent=rounded+'%';e.meter.setAttribute('aria-valuenow',String(rounded));
   }
   if(e.meter.dataset.danger!==String(danger))e.meter.dataset.danger=String(danger);
   if(e.fill.id==='sanityFill'){
    const low=percent<25;
    if(hud.dataset.low!==String(low))hud.dataset.low=String(low);
    if(warning.hidden===low)warning.hidden=!low;
   }
  }
 }
 function updateInventory(){
  const next=inventory.textContent;
  if(next===lastInventory)return;
  lastInventory=next;
  // Preserve native strings, including named-key verification and future fields.
  const fields=next.split('•').map(s=>s.trim()).filter(Boolean);
  visibleInventory.replaceChildren(...fields.map(s=>{
   const line=document.createElement('div');line.textContent=s.toUpperCase();return line;
  }));
 }
 const metersObserver=new MutationObserver(updateMeters);
 for(const {fill} of entries)metersObserver.observe(fill,{attributes:true,attributeFilter:['style','class']});
 new MutationObserver(updateInventory).observe(inventory,{childList:true,subtree:true,characterData:true});
 updateMeters();updateInventory();

 // V240: arm the entrance only on the real chapter briefing, not a pause.
 // Observe screen classes, never synthesize or delay gameplay state.
 const chapter=document.getElementById('chapterScreen');
 const screens=[...document.querySelectorAll('.screen')];
 const opening=document.getElementById('pwm-opening');
 const fadeNodes=[hud,document.getElementById('crosshair'),document.getElementById('hint')];
 let armed=chapter.classList.contains('show');
 function syncEntry(){
  if(chapter.classList.contains('show')){
   armed=true;
   fadeNodes.forEach(n=>n.classList.remove('hud-entry-v240'));
   return;
  }
  if(screens.some(n=>n.classList.contains('show'))||!opening.hidden){
   armed=false;
   fadeNodes.forEach(n=>n.classList.remove('hud-entry-v240'));
   return;
  }
  if(armed){
   armed=false;
   fadeNodes.forEach(n=>n.classList.add('hud-entry-v240'));
  }
 }
 // Clear completed entry class; subsequent hints and resumes use native fades.
 hud.addEventListener('animationend',e=>{
  if(e.target===hud&&e.animationName==='hud-entry-v240')fadeNodes.forEach(n=>n.classList.remove('hud-entry-v240'));
 });
 const observer=new MutationObserver(syncEntry);
 screens.forEach(n=>observer.observe(n,{attributes:true,attributeFilter:['class']}));
 observer.observe(opening,{attributes:true,attributeFilter:['hidden']});
 syncEntry();
}
