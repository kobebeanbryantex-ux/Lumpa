import {checkNativeFileDrop} from './native-file-drop-check.mjs';
import {checkNativeNeighborhood} from './native-neighborhood-checks.mjs';
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync,mkdtempSync,writeFileSync,existsSync,readFileSync } from "node:fs";
import { resolve,join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
const exe=resolve(process.argv[2]||"src-tauri/target/release/rabbit-desk-pet.exe");
mkdirSync("artifacts",{recursive:true});
const dir=mkdtempSync(resolve("artifacts/native-neighborhood-qa-"));
const channels=[];let social,pet;
const app=spawn(exe,[],{windowsHide:false,stdio:"ignore",env:{...process.env,WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:"--remote-debugging-port=9229 --remote-debugging-address=127.0.0.1",WEBVIEW2_USER_DATA_FOLDER:join(dir,"webview")}});
let chrome,underlay;
let physicalDragCount=0,visitorRedock;
async function until(test,why,limit=200){for(let n=0;n<limit;n++){if(await test())return;await sleep(100);}throw new Error(why);}
async function get(url){try{const r=await fetch(url);return r.ok&&await r.json();}catch{return null;}}
async function attach(endpoint){
 const ws=new WebSocket(endpoint);channels.push(ws);const pending=new Map();let seq=0;
 const logs=[];
 ws.addEventListener("message",event=>{const packet=JSON.parse(event.data);if(packet.method==='Runtime.consoleAPICalled')logs.push(packet.params.args.map(arg=>arg.description||arg.value).join(' '));if(packet.method==='Runtime.exceptionThrown')logs.push(packet.params.exceptionDetails.exception?.description);const reply=pending.get(packet.id);if(!reply)return;pending.delete(packet.id);packet.error?reply.reject(new Error(packet.error.message)):reply.resolve(packet.result);});
 await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
 const cmd=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);reject(new Error('Native debugger timed out: '+method));},30000);pending.set(id,{resolve:value=>{clearTimeout(timer);resolve(value);},reject:error=>{clearTimeout(timer);reject(error);}});ws.send(JSON.stringify({id,method,params}));});
 const js=async expression=>{const r=await cmd("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||expression);return r.result.value;};
 await cmd('Runtime.enable');
 return {cmd,js,logs};
}
async function probeParkPet(page=pet,title="Lumpa 自由宠物") {
 await sleep(450);
 const g=await geometry(page),parent=await geometry(social);
 assert(g.visible,'Pet window is hidden in the park');
 assert(g.position.x>=parent.position.x&&g.position.y>=parent.position.y&&g.position.y+g.size.height<=parent.position.y+parent.size.height+4,'Pet was left outside the expanded park');
 const [x,y]=await page.js("(()=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let best,score=Infinity;for(let y=8;y<c.height-8;y++)for(let x=8;x<c.width-8;x++){let solid=true;for(let dy=-6;dy<=6&&solid;dy++)for(let dx=-6;dx<=6;dx++)if(d[((y+dy)*c.width+x+dx)*4+3]<240){solid=false;break;}const n=(x-c.width*.5)**2+(y-c.height*.7)**2;if(solid&&n<score){score=n;best=[x,y];}}if(!best)throw Error('Blank pet canvas');return[r.x+(best[0]+.5)*r.width/c.width,r.y+(best[1]+.5)*r.height/c.height]})()");
 execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',resolve('scripts/qa-native-input.ps1'),'-ProbeOnly','-ExpectedTitle',title,'-ExpectedPid',String(app.pid),'-FromX',String(Math.round(g.position.x+x*g.scale)),'-FromY',String(Math.round(g.position.y+y*g.scale))],{windowsHide:true,stdio:'inherit'});
}
async function physicalDrag(page, fx, fy) {
 const g=await geometry(page);
 const [x,y]=await page.js("(()=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let best=[0,0],score=Infinity;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const n=(x-c.width/2)**2+(y-c.height*.65)**2;if(d[(y*c.width+x)*4+3]>220&&n<score){best=[x,y];score=n;}}return[r.x+(best[0]+.5)*r.width/c.width,r.y+(best[1]+.5)*r.height/c.height]})()");
 execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',resolve('scripts/qa-native-input.ps1'),'-ExpectedPid',String(app.pid),'-FromX',String(Math.round(g.position.x+x*g.scale)),'-FromY',String(Math.round(g.position.y+y*g.scale)),'-ToX',String(Math.round(fx)),'-ToY',String(Math.round(fy))],{windowsHide:true,stdio:'inherit'});
 await until(async()=>{const moved=await geometry(page);return Math.abs(moved.position.x-(fx-x*g.scale))<35&&Math.abs(moved.position.y-(fy-y*g.scale))<35;},'Pet did not reach the actual physical drag destination');
 physicalDragCount++;
}
async function target(fragment){const pages=await get("http://127.0.0.1:9229/json/list");return pages?.find(page=>fragment==='free-pet.html'?page.url.endsWith('/free-pet.html'):page.url.includes(fragment));}
async function click(page,label){assert(await page.js(`(()=>{const button=[...document.querySelectorAll('button')].find(node=>node.textContent.trim()===${JSON.stringify(label)}&&!node.disabled&&!node.closest('[hidden]'));if(!button)return false;button.click();return true;})()`),`Missing button ${label}`);}
const invoke=(page,name,args={})=>page.js(`window.__TAURI_INTERNALS__.invoke(${JSON.stringify(name)},${JSON.stringify(args)})`);
const geometry=page=>invoke(page,"social_window_geometry");
try {
 await until(()=>target('friends.html'),'Desktop scene did not open',400);
 social=await attach((await target('friends.html')).webSocketDebuggerUrl);
 await until(()=>social.js("Boolean(document.querySelector('.mine'))&&document.body.classList.contains('native-pet-ready')"),'Native pet did not dock',400);
 await until(()=>target('free-pet.html'),'Native pet window missing');
 pet=await attach((await target('free-pet.html')).webSocketDebuggerUrl);
 await until(()=>social.js("document.querySelector('#connection').textContent.includes('已联机')"),'Native LAN startup did not settle',400);
 await invoke(social,'show_main_window');
 await until(()=>target('index.html'),'Main window missing');
 const main=await attach((await target('index.html')).webSocketDebuggerUrl);
 await until(()=>main.js('Boolean(window.LumpaApp)'),'Main UI did not load',400);
 await main.js("document.querySelector('[data-page-target=focus]').click()");
 await until(()=>main.js("document.querySelectorAll('#petArchetypeGrid .pet-archetype-card').length===24"),'Pet catalog missing characters');
 const checked=[];
 for(const id of ['player_kobe','capy_lulu','dog_french_fawn']) {
   await social.js("document.querySelector('#panel-close').click()");
   await main.js(`document.querySelector('#petArchetypeGrid img[src*="${id}_idle"]').closest('.pet-archetype-card').click()`);
   await until(()=>pet.js(`localStorage.getItem('lumpa.freePet.pet')===${JSON.stringify(id)}`),'Reference character did not reach native pet');
   await until(()=>social.js("document.body.classList.contains('native-pet-ready')"),'Reference character stayed blank');
   await sleep(350);
   await pet.js("document.querySelector('button').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))");
   await until(()=>social.js("Boolean(document.querySelector('[data-pet-action=stop]'))"),'Reference gestures missing');
   for(const action of id==='player_kobe'?['walk','run','dribble','crossover','shoot','fadeaway','defend','celebrate']:id==='capy_lulu'?['heart','wave']:['bow','wag']) {
     const idle=await pet.js("document.querySelector('canvas').toDataURL()");
     await social.js(`document.querySelector('[data-pet-action=${action}]').click()`);
     await until(()=>pet.js(`document.querySelector('button').dataset.action===${JSON.stringify(action)}`),'Reference gesture did not start');
     await sleep(600);
     assert(await pet.js(`document.querySelector('canvas').toDataURL()!==${JSON.stringify(idle)}`),'Reference pose stayed static: '+action);
     if(action==='shoot'||action==='dribble'){const url=await pet.js("document.querySelector('canvas').toDataURL()");writeFileSync(join(dir,id+'-'+action+'.png'),Buffer.from(url.split(',')[1],'base64'));}
     await social.js("document.querySelector('[data-pet-action=stop]').click()");
     await until(()=>pet.js("document.querySelector('button').dataset.action==='idle'"),'Reference stop did not return idle');
     await sleep(90);
     checked.push({id,action});
   }
   const extent=await geometry(pet);assert(Math.abs(extent.size.width/extent.scale-(id==='player_kobe'?168:84))<2,'Native model size is wrong');
   await social.js("document.querySelector('#panel-close').click()");
   await social.js("document.querySelector('#view-switch').click()");
   await until(async()=>{const p=await geometry(pet),g=await geometry(social);return p.visible&&g.size.height/g.scale>300;},'Pet lost during park expansion');
   assert(await pet.js("(()=>{const c=document.querySelector('canvas');return [...c.getContext('2d').getImageData(0,0,c.width,c.height).data].filter((v,i)=>i%4===3&&v>240).length>500})()"),'Native park pet canvas is blank');
   await social.js("window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");
   await until(async()=>{const g=await geometry(social);return g.size.height/g.scale<=168;},'Park did not collapse');
 }
 await main.js("document.querySelector('#petArchetypeGrid img[src*=player_kobe_idle]').closest('.pet-archetype-card').click()");
 await until(async()=>{const g=await geometry(pet);return await pet.js("localStorage.getItem('lumpa.freePet.pet')==='player_kobe'")&&Math.abs(g.size.width/g.scale-168)<2;},'Kobe did not restore full native size');
 await sleep(500);
 await pet.js("localStorage.setItem('lumpa.freePet.free','1')");
 await sleep(150);
 await invoke(pet,'move_park_pet',{position:[300,200]});
 await pet.js("window.qaWalkingFrames=new Set();window.qaWalkTimer=setInterval(()=>window.qaWalkingFrames.add(document.querySelector('canvas').toDataURL()),50)");
 await physicalDrag(pet,660,480);await physicalDrag(pet,360,220);
 const walked=await pet.js("(()=>{clearInterval(window.qaWalkTimer);return window.qaWalkingFrames.size})()");
 assert(walked>2,'The real drag did not animate walking');
 await pet.js("document.querySelector('button').dispatchEvent(new MouseEvent('dblclick',{bubbles:true}))");
 await until(()=>social.js("localStorage.getItem('lumpa.freePet.free')==='0'&&document.body.classList.contains('native-pet-ready')"),'Double-click did not return the human');
 const peer={id:'qa-kobe',name:'QA Kobe',pet:'player_kobe',canDrag:true,x:.4,y:.4,space:'screen',facing:1,walking:false};
 await social.js(`localStorage.setItem('lumpa.guest.qa-kobe',JSON.stringify(${JSON.stringify(peer)}))`);
 await invoke(social,'sync_park_guests',{guests:[{...peer,scenePosition:[240,200]}]});
 await until(()=>target('free-pet.html?guest=qa-kobe'),'Native Kobe visitor missing');
 const visitor=await attach((await target('free-pet.html?guest=qa-kobe')).webSocketDebuggerUrl);
 await until(async()=>{const g=await geometry(visitor);return g.visible&&Math.abs(g.size.width/g.scale-168)<2;},'Native Kobe visitor size is wrong');
 await social.js("localStorage.setItem('lumpa.petAction.qa-kobe',JSON.stringify({action:'shoot',nonce:'qa-guest-shot'}))");
 await until(()=>visitor.js("document.querySelector('button').dataset.action==='shoot'"),'Native visitor action did not start');
 await invoke(social,'sync_park_guests',{guests:[]});
 await checkNativeNeighborhood({social,pet,app,dir,target,attach,geometry,until});
 await checkNativeFileDrop({social,app,dir,geometry,until});
 writeFileSync(join(dir,'reference-native-verification.json'),JSON.stringify({version:'1.0.19',nativeWindow:true,selectedHumanAndLegacyModelsFromFocus:true,checked,parkExpansionAndCollapse:true,stopRestoresIdle:true,physicalMouseDrags:physicalDragCount,walkingFrames:walked,humanVisitorSize:true,humanVisitorAction:true},null,2));
 console.log('Native basketball actions, model resizing, park transitions, physical walking drags, return and visitor passed.');console.log(dir);
} catch(error){
 try{writeFileSync(join(dir,'reference-failure.json'),JSON.stringify({error:String(error),socialGeometry:await geometry(social),petGeometry:await geometry(pet),state:await social.js("({classes:document.body.className,view:document.querySelector('#view-switch').textContent,text:document.body.innerText})"),logs:social.logs,petLogs:pet.logs},null,2));}catch{}throw error;
} finally {
 if(social){try{await invoke(social,'stop_lan_host');}catch{}}
 for(const channel of channels)channel.close();
 if(app.pid){try{execFileSync('taskkill.exe',['/PID',String(app.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});}catch{}}
}
