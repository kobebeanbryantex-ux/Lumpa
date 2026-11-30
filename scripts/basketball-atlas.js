const load = src => new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error(src));image.src=src;});
function tile(image,sx,sy,w,h){
 const canvas=document.createElement('canvas');canvas.width=Math.round(w);canvas.height=Math.round(h);const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,sx,sy,w,h,0,0,canvas.width,canvas.height);
 const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),data=pixels.data,width=canvas.width,height=canvas.height,seen=new Uint8Array(width*height),components=[];
 for(let p=0;p<width*height;p++){
  if(seen[p]||data[p*4+3]<128)continue;
  const members=[p];seen[p]=1;
  for(let i=0;i<members.length;i++){const q=members[i],x=q%width,y=Math.floor(q/width);for(const n of [x?q-1:-1,x<width-1?q+1:-1,y?q-width:-1,y<height-1?q+width:-1])if(n>=0&&!seen[n]&&data[n*4+3]>=128){seen[n]=1;members.push(n);}}
  components.push(members);
 }
 components.sort((a,b)=>b.length-a.length);if(!components[0]||components[0].length<100)throw Error('Missing player');
 let left=width,right=0,top=height,bottom=0;
 for(const p of components[0]){const x=p%width,y=Math.floor(p/width);left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
 const keep=new Uint8Array(width*height);
 // Keep the disconnected basketball, while removing tiny alpha speckles.
 for(const component of components)if(component.length>=Math.max(30,components[0].length*.008))for(const p of component)keep[p]=1;
 for(let p=0;p<width*height;p++)data[p*4+3]=keep[p]?Math.min(255,Math.round(data[p*4+3]*255/253)):0;
 ctx.putImageData(pixels,0,0);return {canvas,left,right,top,bottom,bodyHeight:bottom-top+1};
}
window.extractBasketball=async (action,walk8=false)=>{
 const idle=action==='idle',image=await load('/assets/kobe_reference_v1/'+(idle?'base/player_kobe.png':'atlases/player_kobe_'+(action==='fadeaway'?'fadeaway_clean':walk8?'walk8':action)+'_v2.png')),frames=[];
 const columns=walk8?2:4,count=idle?1:walk8?8:16;
 for(let n=0;n<count;n++)frames.push(tile(image,idle?0:n%columns*image.width/columns,idle?0:Math.floor(n/columns)*image.height/4,idle?image.width:image.width/columns,idle?image.height:image.height/4));
 const bodyHeight=['dribble','crossover','defend'].includes(action)?320:384;
 const scale=bodyHeight/Math.max(frames[0].bodyHeight,frames.at(-1).bodyHeight),ground=Math.max(frames[0].bottom,frames.at(-1).bottom)+1;
 const registered=frames.map(frame=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  const baseline=['shoot','fadeaway'].includes(action)?ground:frame.bottom+1;
  ctx.drawImage(frame.canvas,256-(frame.left+frame.right+1)/2*scale,472-baseline*scale,frame.canvas.width*scale,frame.canvas.height*scale);
  return canvas;
 });
 if(!walk8)return registered.map(c=>c.toDataURL("image/png"));
 return Array.from({length:16},(_,n)=>{if(n%2===0)return registered[n/2].toDataURL("image/png");const c=document.createElement("canvas");c.width=c.height=512;const ctx=c.getContext("2d");ctx.globalAlpha=.5;ctx.drawImage(registered[Math.floor(n/2)],0,0);ctx.globalCompositeOperation="lighter";ctx.drawImage(registered[(Math.floor(n/2)+1)%8],0,0);return c.toDataURL("image/png");});
};
