/** Adapt existing native loadFill writes to a visual percentage and accessible
 * progress value. No change to native chapter/loading state machine. */
const $=id=>document.getElementById(id);
const screen=$('loadingScreen'),fill=$('loadFill'),bar=$('loadBar'),pct=$('loadPctV238'),status=$('loadText');
const update=()=>{
 const raw=parseFloat(fill.style.width||'12'),value=Number.isFinite(raw)?Math.max(0,Math.min(100,Math.round(raw))):0;
 const label=String(value).padStart(2,'0')+'%';
 if(pct.textContent!==label)pct.textContent=label;
 bar.setAttribute('aria-valuenow',String(value));
 // Diagnostics stay available to assistive technology. Preserve visible error
 // recovery if the underlying loader reports a failed load.
 const failed=/\b(?:failed|unable to load|could not load|error:|not ready)\b/i.test(status.textContent);
 screen.dataset.loadFailedV238=String(failed);
};
if(screen&&fill&&bar&&pct&&status){const observe=new MutationObserver(update);observe.observe(fill,{attributes:true,attributeFilter:['style']});observe.observe(status,{childList:true,characterData:true,subtree:true});observe.observe(screen,{attributes:true,attributeFilter:['class']});update();}
export function setIntroLoadingProgressV238(preload,value){
 if(!preload)return;const n=Math.max(0,Math.min(100,Math.round(value)));
 const track=preload.querySelector('.load-track-v238'),fill=preload.querySelector('.load-fill-v238'),pct=preload.querySelector('[data-intro-load-pct]');
 if(!track||!fill||!pct)return;fill.style.width=n+'%';track.setAttribute('aria-valuenow',String(n));pct.textContent=String(n).padStart(2,'0')+'%';
}
