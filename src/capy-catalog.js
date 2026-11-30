export const CAPY_IDS=Object.freeze(["capy_lulu","capy_lumei"]);
export const CAPY_FRAME_COUNT=16;
export const CAPY_ACTION_KEYS=Object.freeze(["idle","walk","run","wave","heart","bow","dance"]);
export const isCapy=id=>CAPY_IDS.includes(id);
export function capyAction(action){if(CAPY_ACTION_KEYS.includes(action))return action;return ({greet:"wave",love:"heart",play:"dance",wash:"wave",stretch:"dance",dangle:"walk",wag:"wave",roll:"dance"})[action]||"idle";}
export function capyFrame(action,elapsed,duration=2400){
 const clip=capyAction(action);
 if(clip==="idle")return 0;
 if(clip==="walk"||clip==="run")return Math.floor(Math.max(0,elapsed)/(clip==="run"?45:70))%CAPY_FRAME_COUNT;
 return Math.min(CAPY_FRAME_COUNT-1,Math.floor(Math.max(0,elapsed)/Math.max(1,duration)*CAPY_FRAME_COUNT));
}
