import {isCapy,capyAction,CAPY_FRAME_COUNT} from './capy-catalog.js';
import {isBasketballPlayer,basketballAction,basketballPeriods,BASKETBALL_FRAME_COUNT} from './basketball-catalog.js';
export const isRasterPet = id => isCapy(id) || isBasketballPlayer(id);
export const rasterFrameCount = id => isBasketballPlayer(id)?BASKETBALL_FRAME_COUNT:CAPY_FRAME_COUNT;
export const rasterAction = (id,action) => isBasketballPlayer(id)?basketballAction(action):capyAction(action);
export const rasterAssetRoot = id => isBasketballPlayer(id)?'kobe_reference_v1':'capy_reference_v2';
export const rasterGround = id => isBasketballPlayer(id)?472/512:352/384;
export const nativePetSize = id => isBasketballPlayer(id)?168:84;
export function rasterPhase(id,action,elapsed,duration=2400){
 const clip=rasterAction(id,action),count=rasterFrameCount(id);
 if(clip==='idle')return 0;
 const period=isBasketballPlayer(id)?basketballPeriods[clip]:({walk:70,run:45})[clip];
 return period?Math.max(0,elapsed)/period%count:Math.min(count-1,Math.max(0,elapsed)/Math.max(1,duration)*count);
}
export const rasterFrame = (id,action,elapsed,duration) => Math.floor(rasterPhase(id,action,elapsed,duration));
