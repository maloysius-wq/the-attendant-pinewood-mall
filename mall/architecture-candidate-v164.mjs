import {performanceModeV166} from './performance-profile-v166.mjs';
/** V164 is the normal published architecture. Local QA may explicitly opt
 * out to compare the unchanged legacy scene. Private Builder gameplay previews
 * remain isolated and never receive the published architecture assembly.
 */
function available(locationLike){
 if(!locationLike)return false;
 if(locationLike.protocol&&!['http:','https:'].includes(locationLike.protocol))return false;
 const q=new URLSearchParams(locationLike.search||'');
 if(q.has('builderPreview')||performanceModeV166(locationLike))return false;
 const local=['localhost','127.0.0.1'].includes(locationLike.hostname);
 return !(local&&q.get('architectureV164')==='0');
}
export function localArchitectureCandidateV164(locationLike=typeof location==='undefined'?null:location){
 return available(locationLike);
}
/** Normal editable Builder, with local-only comparison opt-out. */
export function localBuilderArchitectureV164(locationLike=typeof location==='undefined'?null:location){
 return available(locationLike)&&/\/builder\/(?:index\.html)?$/.test(locationLike.pathname||'');
}
