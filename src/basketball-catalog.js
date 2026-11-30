export const KOBE_ID = 'player_kobe';
// Keep the unfinished reference character out of shipping selection menus.
// Enable only after the generated reference character and every action pass visual review.
export const BASKETBALL_MODEL_READY = true;
export const BASKETBALL_FRAME_COUNT = 16;
export const BASKETBALL_ACTION_KEYS = Object.freeze(['idle','walk','run','dribble','crossover','shoot','fadeaway','defend','celebrate']);
export const isBasketballPlayer = id => id === KOBE_ID;
export function basketballAction(action) {
 if(BASKETBALL_ACTION_KEYS.includes(action))return action;
 return ({dangle:'walk',greet:'celebrate',play:'dribble',wash:'dribble',roll:'crossover',stretch:'defend',pounce:'shoot',jump:'shoot',love:'celebrate'})[action] || 'idle';
}
export const basketballPeriods = Object.freeze({walk:80,run:50,dribble:90,crossover:110,defend:140});
