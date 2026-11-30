/** Individual tenant architecture on the seven source V115 envelopes.
 * Keep real wall/glass/portal solids, original wordmarks and gate state.
 * Depth is relief from the wall face, not a fictitious recessed floor plan.
 */
import {tenantSignDimensionsV157} from './storefront-plan-v115.mjs';
const profiles={
 west_anchor:{style:'bronze-framed department store',body:0x88765d,base:0x685345,frame:0x997e4d,accent:0xc3a774,band:0x554333,spacing:2.8,transom:2.88,canopy:.58,panel:'fluted'},
 cassette_castle:{style:'dark ribbed music-shop fascia',body:0x403d34,base:0x403e39,frame:0x726344,accent:0xb39b58,band:0x2a2d2c,spacing:1.85,transom:2.48,canopy:.42,panel:'ribs'},
 sunburst_arcade:{style:'stepped geometric arcade entrance',body:0x564653,base:0x38303c,frame:0x554c64,accent:0xb17b53,band:0x30283c,spacing:2.3,transom:2.83,canopy:.70,panel:'steps'},
 east_original_anchor:{style:'muted stone department-store portal',body:0x969586,base:0x6d6c5c,frame:0x777c6b,accent:0xb2b19a,band:0x53584e,spacing:3.05,transom:2.96,canopy:.40,panel:'stone'},
 video_planet:{style:'blue enamel and silver rental-store glazing',body:0x46606b,base:0x394a53,frame:0x6f8590,accent:0x9bb2b6,band:0x283b4a,spacing:1.65,transom:2.64,canopy:.48,panel:'enamel'},
 food_court:{style:'terracotta tile and warm timber food-court frontage',body:0x9a765b,base:0x986b50,frame:0x886347,accent:0xc6ad82,band:0x654a36,spacing:2.2,transom:2.52,canopy:.60,panel:'tile'},
 annex_anchor:{style:'1992 teal aluminum staff-access storefront',body:0x65827d,base:0x536e6c,frame:0x9da8a0,accent:0xb3c5b4,band:0x385755,spacing:2.45,transom:2.79,canopy:.0,panel:'annex'}
};
export const STOREFRONT_ARCHITECTURE_V164=Object.freeze(profiles);
export function architectureStorefrontsV164(shell){
 if(shell?.level!=='G')throw Error('Ground shell required');
 const parts=[],fronts=[],signs=[];
 for(const f of shell.storefronts){
  const p=profiles[f.room],portal=shell.portals.find(q=>q.id===f.portalId);
  if(!p||!portal)throw Error('Missing source storefront '+f.room);
  const annex=f.room==='annex_anchor',dim=tenantSignDimensionsV157(f);
  const maxY=annex?3.31:4.96,top=annex?3.30:3.50;
  const add=(id,mat,offset,y,z,w,h,d,kind='trim')=>parts.push({id:f.room+'_'+id,room:f.room,kind,mat,x:f.at+f.facing*offset,y,z,w,h,d});
  const band=(id,mat,a,b,y,h,offset=.16,w=.12,kind='trim')=>{
   if(b-a>.015)add(id,mat,offset,y,(a+b)/2,w,h,b-a,kind);
  };
  const windows=[[f.start+.44,f.doorStart],[f.doorEnd,f.end-.44]];
  // Two genuine window banks. Every vertical frame stays on a real pane
  // or pier; door jamb trim goes OUTWARD along the wall, never into aperture.
  for(const [i,[a,b]] of windows.entries()){
   const span=b-a,n=Math.ceil(span/p.spacing);
   band('kick_'+i,'base',a,b,.205,.40,.12,.075);
   band('sill_'+i,'accent',a,b,.43,.055,.16,.12);
   band('transom_'+i,'frame',a,b,p.transom,.075,.16,.12);
   band('window_head_'+i,'frame',a,b,top-.035,.07,.16,.12);
   for(let j=0;j<=n;j++){
    const z=a+(j+.5)*span/(n+1);
    add('mullion_'+i+'_'+j,'frame',.16,(top+.46)/2,z,.11,top-.46,p.panel==='stone'?.14:.085);
   }
   // Actual kick-panel cladding, with finish-specific joints.
   const grid=p.panel==='tile'?.34:p.panel==='enamel'?1.05:1.20;
   for(let k=1;k<Math.ceil(span/grid);k++){
    const z=a+k*span/Math.ceil(span/grid);
    add('kick_joint_'+i+'_'+k,'frame',.161,.207,z,.012,.36,.018);
   }
   if(p.panel==='tile')band('tile_horizontal_'+i,'frame',a,b,.207,.017,.163,.014);
  }
  for(const [i,z] of [f.start+.22,f.end-.22].entries()){
   add('pier_'+i,'body',.16,top/2,z,.115,top,.36);
   add('pier_base_'+i,'base',.20,.21,z,.10,.42,.36);
   add('pier_cap_'+i,'accent',.17,top-.10,z,.13,.12,.38);
   if(p.panel==='fluted'||p.panel==='stone')for(const d of [-.11,0,.11])
    add('pier_flute_'+i+'_'+d,'accent',.222,1.90,z+d,.022,2.80,.025);
  }
  const [a,b]=[f.doorStart,f.doorEnd],mid=(a+b)/2;
  for(const [i,z] of [a-.11,b+.11].entries()){
   add('jamb_'+i,'frame',.17,top/2,z,.12,top,.20,'jamb');
   add('jamb_inset_'+i,'accent',.232,top/2,z,.024,top-.10,.045,'jamb');
  }
  if(!annex){
   // Preserve the 3.6m aperture. Fascia at 4.46m remains the actual
   // aspect-correct sign mesh, with a new physically supported backing.
   band('fascia','band',f.start+.44,f.end-.44,4.37,1.08,.145,.12,'header');
   band('crown','accent',f.start+.44,f.end-.44,4.943,.034,.17,.15,'header');
   band('lower_rail','frame',f.start+.44,f.end-.44,3.813,.055,.18,.15,'header');
   add('wordmark_back','accent',.255,dim.y,dim.center,.12,dim.height+.10,dim.width+.12,'header');
   // Stepped overhead canopy relief above the actual door. Different
   // depth/silhouette per tenant, no floor-level change or fake recess.
   add('canopy','body',p.canopy/2+.08,3.72,mid,p.canopy,.20,b-a+.60,'header');
   add('canopy_lip','accent',p.canopy+.066,3.73,mid,.045,.13,b-a+.60,'header');
   if(p.panel==='steps'){
    for(const [i,t] of [[0,.88],[1,.66],[2,.44]]){
     const width=b-a+.4+t*2;
     add('stepped_'+i,i===1?'accent':'body',.25,3.93+i*.10,mid,.19,.08,width,'header');
    }
   }else if(p.panel==='ribs'){
    const n=Math.floor((f.end-f.start-.88)/.30);
    for(let i=0;i<n;i++){
     const z=f.start+.44+(i+.5)*(f.end-f.start-.88)/n;
     if(Math.abs(z-dim.center)<dim.width/2+.16)continue;
     add('fascia_rib_'+i,'frame',.221,4.36,z,.035,.86,.032,'header');
    }
   }else if(p.panel==='fluted'||p.panel==='stone'){
    for(const [i,z] of [a-.35,b+.35].entries())add('header_panel_'+i,'body',.23,4.34,z,.12,1.05,.44,'header');
   }else if(p.panel==='enamel'){
    for(const y of [4.0,4.79])band('enamel_stripe_'+y,'accent',f.start+.45,f.end-.45,y,.045,.22,.035,'header');
   }else if(p.panel==='tile'){
    for(const [i,z] of [a-.58,b+.58].entries())add('tile_header_'+i,'body',.24,4.33,z,.11,1.0,.42,'header');
   }
  }else{
   // Staff corridor ceiling underside 3.36m; original 4.46m sign is
   // hidden behind it. Use the original artwork on a smaller transom
   // panel supported across the northern WINDOW, not over the doorway.
   const h=.32,w=h*dim.width/dim.height,z=b+(f.end-.44-b)/2;
   add('corridor_sign_back','band',.20,3.09,z,.12,h+.08,w+.08,'windowSign');
   band('corridor_transom','frame',b,f.end-.44,3.29,.055,.18,.13);
   signs.push({room:f.room,x:f.at+f.facing*.269,y:3.09,z,w,h,facing:f.facing});
  }
  fronts.push({room:f.room,style:p.style,portalId:f.portalId,entryWidth:b-a,entryHeight:portal.height,visibleHeadroom:annex?3.36:portal.height,signRetained:true,glazingRetained:true,canopyDepth:p.canopy,profile:p.panel,front:[f.start,f.end],maxY});
 }
 return {parts,fronts,signs};
}
export function validateArchitectureStorefrontsV164(plan,shell){
 const issues=[],ids=new Set();
 for(const q of plan.parts){
  const f=shell.storefronts.find(f=>f.room===q.room),p=shell.portals.find(p=>p.id===f?.portalId);
  if(!f||!p){issues.push('unknown source '+q.id);continue;}
  if(ids.has(q.id))issues.push('duplicate '+q.id);ids.add(q.id);
  if(![q.x,q.y,q.z,q.w,q.h,q.d].every(Number.isFinite)||Math.min(q.w,q.h,q.d)<=0)issues.push('invalid '+q.id);
  if(q.z-q.d/2<f.start-1e-5||q.z+q.d/2>f.end+1e-5||q.y-q.h/2<-.001||q.y+q.h/2>(f.room==='annex_anchor'?3.32:4.97))issues.push('outside source frontage '+q.id);
  const intrudes=q.z-q.d/2<f.doorEnd-.0001&&q.z+q.d/2>f.doorStart+.0001;
  if(intrudes&&q.y-q.h/2<p.height-.0001)issues.push('portal intrusion '+q.id);
  if(q.y-q.h/2<2.4&&Math.abs(q.x-f.at)+q.w/2>.29)issues.push('oversized walk-level relief '+q.id);
 }
 if(plan.fronts.length!==7||new Set(plan.fronts.map(f=>f.profile)).size!==7)issues.push('not seven unique storefronts');
 for(const s of plan.signs){
  const f=shell.storefronts.find(q=>q.room===s.room),d=tenantSignDimensionsV157(f);
  if(s.z-s.w/2<f.doorEnd||s.z+s.w/2>f.end-.44||s.y+s.h/2>3.36||Math.abs(s.w/s.h-d.width/d.height)>.0001)issues.push('invalid low-level sign');
 }
 return issues;
}
