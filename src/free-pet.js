import { isRasterPet, nativePetSize } from "./raster-catalog.js";
import { startPetAction } from "./pet-actions.js";
import { alphaRects, regionPublisher } from "./overlay-region.js";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { getPetActionFrameImage } from "./focus.js";
function warmAction(action,frame){getPetActionFrameImage(pet,action==="stop"?"idle":action,frame);}
import { drawWalkingPet, makeWalkCycle, stepWalk, warmWalk } from "./pet-walk.js";
import { createNativePetDrag } from "./native-pet-drag.js";
import "./free-pet.css";
const publishRegion = regionPublisher(invoke);
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const buffer = document.createElement("canvas");
buffer.width = buffer.height = 144;
const drawContext = buffer.getContext("2d");
const button = document.getElementById("free-pet");
const guestId = new URLSearchParams(location.search).get("guest");
function readGuest() {
  try { return JSON.parse(localStorage.getItem("lumpa.guest." + guestId) || "null"); } catch { return null; }
}
let guest = guestId ? readGuest() : null;
let pet = guest?.pet || localStorage.getItem("lumpa.freePet.pet") || "dog_french_fawn";
const walk = makeWalkCycle();
let last, reportedPet, reporting, clickTimer;
let doorEntry;
function preparePet() {
  const selected = pet;
  const extent=nativePetSize(pet),resolution=extent>84?384:144;
  button.style.width=button.style.height=canvas.style.width=canvas.style.height=extent+"px";
  canvas.style.imageRendering=isRasterPet(pet)?"auto":"pixelated";
  canvas.width=canvas.height=buffer.width=buffer.height=resolution;
  Promise.allSettled(warmWalk(pet).map(image => image.decode())).then(() => {
    if (pet === selected) { last = undefined; paint(performance.now()); }
  });
}
function syncPet() {
  const next = guestId ? readGuest()?.pet : localStorage.getItem("lumpa.freePet.pet");
  if (next && next !== pet) { walk.manual=null;pet = next; last = reportedPet = undefined; preparePet(); }
}
const drag = createNativePetDrag({
  invoke,
  async onMove({ dx, dy, walking }) {
    if (!guestId) {
      localStorage.setItem("lumpa.freePet.free", "1");
      localStorage.setItem("lumpa.freePet.active", "1");
    }
    stepWalk(walk, Math.hypot(dx, dy) / devicePixelRatio, dx / devicePixelRatio, performance.now());
    const position = await invoke("park_pet_position");
    localStorage.setItem(guestId ? "lumpa.guestMove." + guestId : "lumpa.freePet.position", JSON.stringify({ ...position, walking, facing: walk.facing }));
  },
  onClick() {
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => localStorage.setItem("lumpa.freePet.action", guestId ? `person:${guestId}:${Date.now()}` : "select:" + Date.now()), 260);
  },
  onError(error) { console.error(error); },
});
button.onpointerdown = event => {
  if (event.button !== 0 || guestId && !readGuest()?.canDrag) return;
  event.preventDefault();
  localStorage.setItem('lumpa.freePet.interaction',String(Date.now()));
  clearTimeout(clickTimer);
  drag.start();
};
button.onclick = () => {
  if (guestId && !readGuest()?.canDrag) localStorage.setItem("lumpa.freePet.action", `person:${guestId}:${Date.now()}`);
};
button.oncontextmenu = event => { event.preventDefault(); clearTimeout(clickTimer); localStorage.setItem("lumpa.freePet.action", guestId ? `person:${guestId}:${Date.now()}` : "select:" + Date.now()); };
button.ondblclick = () => {
  if (guestId) return;
  clearTimeout(clickTimer);
  drag.cancel();
  localStorage.setItem("lumpa.freePet.action", "return:" + Date.now());
  localStorage.setItem("lumpa.freePet.active", "0");
};
window.addEventListener("pagehide", () => drag.cancel());
window.addEventListener("storage", event => {
  if(!guestId&&event.key==='lumpa.freePet.motion'&&event.newValue){try{const m=JSON.parse(event.newValue);stepWalk(walk,m.distance,m.dx,performance.now());}catch{}}
  if(!guestId&&event.key==='lumpa.freePet.door'){try{doorEntry=JSON.parse(event.newValue||'null');}catch{doorEntry=null;}last=undefined;}
  syncPet();
  const owner=guestId||localStorage.getItem("lumpa.freePet.owner");
  if(event.key==="lumpa.petAction."+owner&&event.newValue){
   try{const command=JSON.parse(event.newValue);startPetAction(walk,pet,command,performance.now());last=undefined;for(let i=0;i<24;i++)warmAction(command.action,i);}catch(error){console.warn(error);}
  }
  if (guestId && event.key === "lumpa.guest." + guestId && event.newValue) {
    const next = readGuest();
    if (!next) return;
    if (next.walking && guest) stepWalk(walk, Math.hypot((next.x - guest.x) * screen.width, (next.y - guest.y) * screen.height), (next.x - guest.x) * screen.width, performance.now());
    walk.facing = next.facing === -1 ? -1 : 1;
    guest = next;
  }
});
listen("lumpa-pet-refresh", () => {
  syncPet();
  last = reportedPet = undefined;
  // A hidden WebView may suspend RAF. Draw on the wake-up event itself.
  paint(performance.now());
}).catch(console.error);
function paint(now) {
  syncPet();
  const moving = now < walk.until;
  button.dataset.action=walk.manual?.action||"idle";
  const idleFrame = Math.floor(now / 360) % 4;
  const key = `${pet}:${isRasterPet(pet)||walk.manual||doorEntry ? now : ""}:${moving ? Math.floor(walk.phase) : `idle-${idleFrame}`}:${walk.facing}`;
  if (key !== last) {
    drawContext.clearRect(0, 0, buffer.width, buffer.height);
    if (drawWalkingPet(drawContext, pet, buffer.width/2, buffer.height*139/144, buffer.width*138/144, walk, moving, idleFrame)) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha=doorEntry?Math.max(0,1-(Date.now()-doorEntry.start)/360):1;
      ctx.drawImage(buffer, 0, 0);
      ctx.globalAlpha=1;
      last = key;
      publishRegion(alphaRects(canvas, canvas.getBoundingClientRect()));
      if (reportedPet !== pet && !reporting) {
        const drawnPet = pet;
        reporting = true;
        invoke("park_pet_ready", { pet: drawnPet }).then(() => { reportedPet = drawnPet; }).catch(console.error).finally(() => { reporting = false; });
      }
    }
  }
}
function render(now) { paint(now); requestAnimationFrame(render); }
preparePet();
requestAnimationFrame(render);
