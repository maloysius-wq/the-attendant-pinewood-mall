/** Local desktop CI only. Never enable public or private-preview gameplay. */
export function localArchitectureCandidateV164(locationLike=typeof location==='undefined'?null:location){
 if(!locationLike||!['localhost','127.0.0.1'].includes(locationLike.hostname))return false;
 const q=new URLSearchParams(locationLike.search);
 return q.get('architectureV164')==='1'&&!q.has('builderPreview');
}
