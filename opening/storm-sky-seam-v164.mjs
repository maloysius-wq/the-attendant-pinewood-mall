/** Repair only the longitude wrap band of the local, vendored storm sky.
 * Preserve every RGB texel outside the narrow edge band and all alpha. */
export function featherStormSkyPixelsV164(pixels,width,height){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<4||height<1||pixels.length!==width*height*4)throw Error('Invalid storm panorama RGBA');
 const band=Math.min(Math.floor(width/2),Math.max(2,Math.round(width*.035)));
 let before=0,after=0;
 for(let y=0;y<height;y++){
  const row=y*width*4;
  for(let c=0;c<3;c++)before+=Math.abs(pixels[row+c]-pixels[row+(width-1)*4+c]);
  for(let i=0;i<band;i++){
   const t=1-i/(band-1),weight=.5*t*t*(3-2*t),a=row+i*4,b=row+(width-1-i)*4;
   for(let c=0;c<3;c++){
    const x=pixels[a+c],z=pixels[b+c];
    pixels[a+c]=Math.round(x+(z-x)*weight);pixels[b+c]=Math.round(z+(x-z)*weight);
   }
  }
  for(let c=0;c<3;c++)after+=Math.abs(pixels[row+c]-pixels[row+(width-1)*4+c]);
 }
 return {width,height,band,edgeDeltaBefore:before/(height*3),edgeDeltaAfter:after/(height*3)};
}
export function featherStormSkyTextureV164(texture,documentLike=document){
 const source=texture.image,width=source.naturalWidth||source.width,height=source.naturalHeight||source.height;
 const canvas=documentLike.createElement('canvas');canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 if(!ctx)throw Error('Storm panorama canvas unavailable');
 ctx.drawImage(source,0,0);
 const rgba=ctx.getImageData(0,0,width,height),seam=featherStormSkyPixelsV164(rgba.data,width,height);
 ctx.putImageData(rgba,0,0);texture.image=canvas;texture.needsUpdate=true;
 return seam;
}
