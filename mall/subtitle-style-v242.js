/* V242 subtitle presentation. Preserve all native subtitle text and clocks.
   Authored dialogue uses RENEE WARD / PCAS; legacy dispatch and ambient
   intercom routes use DISPATCH / INTERCOM. Ambiguous labels stay ambiguous. */
const root=document.getElementById('subtitle');
const speaker=document.getElementById('speaker');
const prefix=document.getElementById('captionPrefixV242');
if(root&&speaker&&prefix){
 function sync(){
  const label=speaker.textContent.trim();
  const key=label.toUpperCase();
  const renee=/^(?:RENEE(?: WARD)?|DISPATCH)(?:\s*\?|\s*\/\s*UNKNOWN)?$/.test(key);
  const pcas=/^(?:PCAS|INTERCOM|PA SYSTEM)$/.test(key);
  const style=renee?'renee':pcas?'pcas':'';
  if(style){
   const name=pcas?(key==='PA SYSTEM'?'PA SYSTEM':'PCAS'):key==='DISPATCH'||key==='RENEE'?'RENEE WARD':label;
   if(root.dataset.captionStyleV242!==style)root.dataset.captionStyleV242=style;
   const text=name+': ';
   if(prefix.textContent!==text)prefix.textContent=text;
  }else{
   delete root.dataset.captionStyleV242;
   if(prefix.textContent)prefix.textContent='';
  }
 }
 new MutationObserver(sync).observe(speaker,{childList:true,characterData:true,subtree:true});
 sync();
}
