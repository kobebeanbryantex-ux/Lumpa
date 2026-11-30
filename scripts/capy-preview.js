import {capyScene,CAPY_ACTIONS} from "./capy-model.js";
const rig=capyScene();document.body.append(rig.renderer.domElement);rig.setCharacter(false);
window.capy={actions:CAPY_ACTIONS,set:girl=>rig.setCharacter(girl),frame:(action,phase)=>rig.render(action,phase).toDataURL("image/png")};rig.render("idle",0);
