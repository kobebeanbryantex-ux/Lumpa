import { isCapy } from "./capy-catalog.js";
import { isBasketballPlayer } from "./basketball-catalog.js";
export const PET_ACTIONS = Object.freeze({dribble:{name:"原地运球",duration:3600},crossover:{name:"交叉运球",duration:3200},shoot:{name:"定点投篮",duration:3000},fadeaway:{name:"后仰跳投",duration:3400},pass:{name:"双手传球",duration:2600},defend:{name:"防守滑步",duration:3000},wave:{name:"挥手",duration:2800},heart:{name:"比心",duration:3200},dance:{name:"跳舞",duration:3200},jump:{name:"蹦一蹦",duration:1800},celebrate:{name:"进球庆祝",duration:2600},walk:{name:"原地走路",duration:3000},wag:{name:"摇尾巴",duration:2400},bow:{name:"鞠躬",duration:2000},sniff:{name:"嗅一嗅",duration:2600},sit:{name:"坐下",duration:3000},curious:{name:"歪头",duration:2400},yawn:{name:"打哈欠",duration:2600},rest:{name:"趴下休息",duration:3500},run:{name:"原地跑步",duration:2600},wash:{name:"洗脸",duration:2200},stretch:{name:"伸懒腰",duration:2400},play:{name:"撒娇",duration:2400},sleep:{name:"打瞌睡",duration:3500}});
export function actionsForPet(pet){if(isBasketballPlayer(pet))return ["walk","run","dribble","crossover","shoot","fadeaway","defend","celebrate"];if(isCapy(pet))return ["walk","run","wave","heart","bow","dance"];return ["dog_french_fawn","dog_corgi_golden"].includes(pet)?["wag","bow","sniff","sit","curious","yawn","rest","run"]:["wash","stretch","play","sleep"];}
export function startPetAction(walk,pet,command,now){
 if(!command||walk.actionNonce===command.nonce)return false;
 walk.actionNonce=command.nonce;
 walk.manual=null;
 if(command.action!=="stop"&&actionsForPet(pet).includes(command.action))walk.manual={action:command.action,start:now,duration:PET_ACTIONS[command.action].duration};
 return true;
}
