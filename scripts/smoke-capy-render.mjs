import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,sep} from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';
const dir=mkdtempSync(resolve('artifacts/capy-render-qa-')),root=resolve('.');
const html=`<!doctype html><html><body style="margin:0"><canvas width="900" height="460"></canvas><script type="module">
import {drawWalkingPet,makeWalkCycle} from '/src/pet-walk.js';
import {getPetActionFrameImage} from '/src/focus.js';
import {CAPY_IDS,CAPY_ACTION_KEYS} from '/src/capy-catalog.js';
await Promise.all(CAPY_IDS.flatMap(id=>CAPY_ACTION_KEYS.flatMap(a=>Array.from({length:a==='idle'?1:16},(_,n)=>getPetActionFrameImage(id,a,n).decode()))));
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),walk=makeWalkCycle();
window.check=()=>{const results=[];for(const id of CAPY_IDS)for(const action of CAPY_ACTION_KEYS){ctx.clearRect(0,0,900,460);walk.manual=action==='idle'?null:{action,start:performance.now()-1200,duration:2800};drawWalkingPet(ctx,id,450,420,384,walk,false);const data=ctx.getImageData(0,0,900,460).data;let count=0,bottom=0;for(let p=0;p<data.length;p+=4)if(data[p+3]>128){count++;bottom=Math.max(bottom,Math.floor(p/4/900));}const middle=data[(Math.round(420-384*352/384+245)*900+450)*4+3];results.push({id,action,count,bottom,middle});}return results;};
window.record=async()=>{const chunks=[],stream=canvas.captureStream(30),recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:4500000});recorder.ondataavailable=e=>chunks.push(e.data);const stopped=new Promise(r=>recorder.onstop=r);recorder.start();const start=performance.now();let done;const finished=new Promise(r=>done=r);const labels=['静止','走路','跑步','挥手','比心','鞠躬','跳舞'];function frame(now){const elapsed=now-start,index=Math.floor(elapsed/2100);if(index>=7){done();return;}ctx.fillStyle='#f4f1ed';ctx.fillRect(0,0,900,460);ctx.fillStyle='#28312d';ctx.font='24px Microsoft YaHei';ctx.textAlign='center';ctx.fillText(labels[index],450,34);for(let i=0;i<2;i++){const w=makeWalkCycle(),action=CAPY_ACTION_KEYS[index];w.manual=action==='idle'?null:{action,start:start+index*2100,duration:2100};drawWalkingPet(ctx,CAPY_IDS[i],250+i*400,414,384,w,false);ctx.fillText(i?'噜妹':'噜噜',250+i*400,451);}setTimeout(()=>frame(performance.now()),33);}frame(performance.now());await finished;recorder.stop();await stopped;stream.getTracks().forEach(t=>t.stop());const blob=new Blob(chunks,{type:'video/webm'});return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(blob);});};
window.ready=true;</script></body></html>`;
const server=createServer((req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;if(p==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);return;}const filename=resolve(p.startsWith('/assets/')?'public'+p:'.'+p);if(!filename.startsWith(root+sep)||(!p.startsWith('/src/')&&!p.startsWith('/assets/capy_reference_v2/frames/')))throw Error('path');res.setHeader('Content-Type',p.endsWith('.js')?'text/javascript':'image/png');res.end(readFileSync(filename));}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(4197,'127.0.0.1',r));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--disable-gpu','--remote-debugging-port=9253',`--user-data-dir=${join(dir,'chrome')}`,'http://127.0.0.1:4197/'],{windowsHide:true,stdio:'ignore'});let ws;
try{
 let page;for(let i=0;i<200&&!page;i++){try{page=(await(await fetch('http://127.0.0.1:9253/json/list')).json()).find(p=>p.url.includes('4197'));}catch{}if(!page)await sleep(100);}assert(page);
 ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let seq=0;const pending=new Map();ws.onmessage=e=>{const p=JSON.parse(e.data),c=pending.get(p.id);if(c){pending.delete(p.id);p.error?c.reject(Error(p.error.message)):c.resolve(p.result);}};
 const js=expression=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve:r=>r.exceptionDetails?reject(Error(r.exceptionDetails.exception?.description)):resolve(r.result.value),reject});ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression,returnByValue:true,awaitPromise:true}}));});
 for(let i=0;i<300&&!await js('window.ready');i++)await sleep(100);assert(await js('window.ready'),'Raster renderer did not load');
 const poses=await js('window.check()');for(const p of poses){assert(p.count>25000,p.id+' '+p.action+' blank');assert(p.bottom>=417&&p.bottom<=421,p.id+' '+p.action+' lost floor contact');assert(p.middle>=240,p.id+' '+p.action+' transition became translucent');}
 writeFileSync(join(dir,'verification.json'),JSON.stringify({renderedPoses:poses,allFramesDecoded:true,floorRegistration:true,opaqueTransition:true},null,2));
 const video=await js('window.record()');writeFileSync(join(dir,'Lumpa_1.0.17_噜噜噜妹动作.webm'),Buffer.from(video.split(',')[1],'base64'));console.log(dir);
}finally{ws?.close();chrome.kill();server.close();}
