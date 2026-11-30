// Technical atlas extraction: retain the supplied raster art, normalize alpha and registration.
const load = src => new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error(src));image.src=src;});
function extract(image,sx,sy,sw,sh){
 const canvas=document.createElement('canvas');canvas.width=Math.round(sw);canvas.height=Math.round(sh);const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,sx,sy,sw,sh,0,0,canvas.width,canvas.height);
 const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),{data}=pixels,w=canvas.width,h=canvas.height,seen=new Uint8Array(w*h);let largest=[];
 for(let p=0;p<w*h;p++){
  if(seen[p]||data[p*4+3]<24)continue;
  const component=[p];seen[p]=1;
  for(let i=0;i<component.length;i++){const q=component[i],x=q%w,y=Math.floor(q/w);for(const n of [x?q-1:-1,x<w-1?q+1:-1,y?q-w:-1,y<h-1?q+w:-1])if(n>=0&&!seen[n]&&data[n*4+3]>=24){seen[n]=1;component.push(n);}}
  if(component.length>largest.length)largest=component;
 }
 if(largest.length<100)throw Error('Empty sprite');
 const keep=new Uint8Array(w*h);let x0=w,y0=h,x1=0,y1=0;
 for(const p of largest){keep[p]=1;const x=p%w,y=Math.floor(p/w);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 for(let p=0;p<w*h;p++)data[p*4+3]=keep[p]?Math.min(255,Math.round(data[p*4+3]*255/253)):0;
 ctx.putImageData(pixels,0,0);return {canvas,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
}
window.extractAtlas=async(id,action)=>{
 const idle=action==='idle',image=await load(`/assets/capy_reference_v2/${idle?'base/'+id:'atlases/'+id+'_'+action}.png`),tiles=[];
 for(let n=0;n<(idle?1:16);n++)tiles.push(extract(image,idle?0:(n%4)*image.width/4,idle?0:Math.floor(n/4)*image.height/4,idle?image.width:image.width/4,idle?image.height:image.height/4));
 const height=Math.max(...tiles.map(t=>t.h)),scale=320/height;
 return tiles.map(t=>{const canvas=document.createElement('canvas');canvas.width=canvas.height=384;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(t.canvas,t.x,t.y,t.w,t.h,(384-t.w*scale)/2,352-t.h*scale,t.w*scale,t.h*scale);return canvas.toDataURL('image/png');});
};
