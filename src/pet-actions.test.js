import {it,expect} from "vitest";
import {actionsForPet,startPetAction} from "./pet-actions.js";
import {makeWalkCycle,stepWalk} from "./pet-walk.js";
it("offers pet-specific poses and does not replay duplicate commands",()=>{const w=makeWalkCycle();expect(actionsForPet("dog_french_fawn")).toContain("bow");expect(actionsForPet("cat_white")).not.toContain("bow");expect(startPetAction(w,"dog_french_fawn",{action:"bow",nonce:"a"},10)).toBe(true);expect(w.manual.start).toBe(10);expect(startPetAction(w,"dog_french_fawn",{action:"bow",nonce:"a"},20)).toBe(false);expect(w.manual.start).toBe(10);});
it("stop and actual movement cancel the action",()=>{const w=makeWalkCycle();startPetAction(w,"dog_french_fawn",{action:"sit",nonce:"a"},0);stepWalk(w,5,5,20);expect(w.manual).toBeNull();startPetAction(w,"dog_french_fawn",{action:"sit",nonce:"b"},30);startPetAction(w,"dog_french_fawn",{action:"stop",nonce:"c"},40);expect(w.manual).toBeNull();});
