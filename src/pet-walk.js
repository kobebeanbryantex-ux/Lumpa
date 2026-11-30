import { isBasketballPlayer } from "./basketball-catalog.js";
import { isRasterPet, rasterFrameCount, rasterPhase } from "./raster-catalog.js";
import { blendCapyFrames } from "./capy-raster.js";
import { FAWN_FRENCHIE_FRAME_COUNTS, CORGI_FRAME_COUNTS, PIXEL_V3_FRAME_COUNTS, getPetActionFrameImage } from "./focus.js";

const footRows = new WeakMap();
let sampleCanvas;
const refined = new Set(["dog_french_fawn", "dog_corgi_golden"]);

export function makeWalkCycle() {
  return { phase: 0, until: 0, facing: 1 };
}

export function stepWalk(walk, distance, dx, now) {
  if (distance < 0.15) return;
  walk.manual = null;
  if (now >= walk.until) walk.phase = 0;
  if (Math.abs(dx) >= 0.3) walk.facing = dx > 0 ? 1 : -1;
  walk.phase = (walk.phase + Math.min(distance, 28)) % 64;
  walk.until = now + 125;
}

export function warmWalk(pet) {
  const images = [];
  for (let frame = 0; frame < (isRasterPet(pet)?1:4); frame++) images.push(getPetActionFrameImage(pet, "idle", frame));
  for (let frame = 0; frame < (isRasterPet(pet)?rasterFrameCount(pet):refined.has(pet) ? 8 : 4); frame++) images.push(getPetActionFrameImage(pet, "walk", frame));
  return images;
}

function footRow(image) {
  if (footRows.has(image)) return footRows.get(image);
  sampleCanvas ||= document.createElement("canvas");
  const width = sampleCanvas.width = image.naturalWidth;
  const height = sampleCanvas.height = image.naturalHeight;
  const ctx = sampleCanvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, width, height);
  let foot = height;
  for (let y = height - 1; y >= 0; y--) {
    let solid = 0;
    for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] >= 128) solid++;
    if (solid >= 3) { foot = y + 1; break; }
  }
  footRows.set(image, foot / height);
  return foot / height;
}

export function drawWalkingPet(ctx, pet, x, floor, size, walk, moving, idleFrame = 0) {
  const capy=isRasterPet(pet);
  const count = capy?rasterFrameCount(pet):refined.has(pet) ? 8 : 4;
  if(capy)idleFrame=0;
  const idle = getPetActionFrameImage(pet, "idle", idleFrame);
  let image = moving ? getPetActionFrameImage(pet, "walk", Math.floor(walk.phase * count / 64)) : idle;
  if (!image.complete || !image.naturalWidth) image = idle;
  if (!image.complete || !image.naturalWidth) return false;
  if(capy&&moving){const phase=walk.phase*count/64;image=blendCapyFrames(image,getPetActionFrameImage(pet,'walk',(Math.floor(phase)+1)%count),phase%1);}
  if (walk.manual && !moving) {
    const task=walk.manual,elapsed=performance.now()-task.start;
    if(elapsed>=task.duration)walk.manual=null;
    else {
      const counts=pet==="dog_french_fawn"?FAWN_FRENCHIE_FRAME_COUNTS:pet==="dog_corgi_golden"?CORGI_FRAME_COUNTS:PIXEL_V3_FRAME_COUNTS;
      const count=capy?rasterFrameCount(pet):counts[task.action]||1, phase=elapsed/150;
      const frame=capy?Math.floor(rasterPhase(pet,task.action,elapsed,task.duration)):task.action==="run"?Math.floor(phase)%count:Math.round((Math.sin(phase*.65-Math.PI/2)+1)/2*(count-1));
      const pose=getPetActionFrameImage(pet,task.action,frame);
      if(pose.complete&&pose.naturalWidth){
        const weight=Math.min(1,elapsed/160,(task.duration-elapsed)/180);
        if(capy){
          const phase=rasterPhase(pet,task.action,elapsed,task.duration),looping=['walk','run','dribble','crossover','defend'].includes(task.action);
          const next=getPetActionFrameImage(pet,task.action,looping?(frame+1)%count:Math.min(count-1,frame+1));
          const animated=blendCapyFrames(pose,next,phase%1);
          // Outer action entrance/exit blend uses a second buffer.
          const canvas=blendCapyFrames(animated,idle,1-weight,1);
          ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(Math.round(x),Math.round(floor));ctx.scale(isBasketballPlayer(pet)?1:walk.facing,1);ctx.drawImage(canvas,-size/2,-size*footRow(idle),size,size);ctx.restore();return true;
        }
        ctx.save();ctx.imageSmoothingEnabled=capy;ctx.translate(Math.round(x),Math.round(floor));ctx.scale(isBasketballPlayer(pet)?1:walk.facing,1);
        ctx.globalAlpha=1-weight;ctx.drawImage(idle,Math.round(-size/2),Math.round(-size*footRow(idle)),size,size);
        ctx.globalAlpha=weight;ctx.drawImage(pose,Math.round(-size/2),Math.round(-size*footRow(capy?idle:pose)),size,size);ctx.restore();return true;
      }
    }
  }
  ctx.save();
  ctx.imageSmoothingEnabled = capy;
  ctx.translate(Math.round(x), Math.round(floor));
  ctx.scale(isBasketballPlayer(pet)?1:walk.facing, 1);
  ctx.drawImage(image, Math.round(-size / 2), Math.round(-size * footRow(capy?idle:image)), size, size);
  ctx.restore();
  return true;
}
