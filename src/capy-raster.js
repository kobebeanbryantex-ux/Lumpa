const buffers=[];
// Blend premultiplied alpha in isolation so transitions stay opaque inside the pet.
export function blendCapyFrames(first,second,weight,slot=0){
 if(weight<=0||!second?.complete||!second.naturalWidth)return first;
 if(weight>=1)return second;
 const canvas=buffers[slot] ||= document.createElement('canvas');
 const size=first.naturalWidth||first.width;canvas.width=canvas.height=size;const ctx=canvas.getContext('2d');
 ctx.globalAlpha=1-weight;ctx.drawImage(first,0,0,size,size);
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=weight;ctx.drawImage(second,0,0,size,size);
 return canvas;
}
