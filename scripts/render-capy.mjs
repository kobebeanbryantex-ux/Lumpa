import {spawn} from "node:child_process";
import {mkdirSync,mkdtempSync,writeFileSync} from "node:fs";
import {resolve,join} from "node:path";
import {setTimeout as sleep} from "node:timers/promises";
const dir=mkdtempSync(resolve("artifacts/capy-render-"));
const chrome=spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",["--headless","--use-angle=swiftshader","--enable-unsafe-swiftshader","--remote-debugging-port=9251",`--user-data-dir=${join(dir,"chrome")}`,"http://127.0.0.1:4194/scripts/capy-preview.html"],{windowsHide:true,stdio:"ignore"});
let ws;try{
 let target;for(let i=0;i<150;i++){try{target=(await(await fetch("http://127.0.0.1:9251/json/list")).json()).find(p=>p.url.includes("capy-preview"));}catch{}if(target)break;await sleep(100);}
 if(!target)throw Error("Render browser did not open");
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let seq=0;const pending=new Map(),logs=[];ws.onmessage=e=>{const p=JSON.parse(e.data),call=pending.get(p.id);if(p.method==="Runtime.exceptionThrown")logs.push(p.params.exceptionDetails.exception?.description||p.params.exceptionDetails.text);if(p.method==="Runtime.consoleAPICalled")logs.push(p.params.args.map(a=>a.description||a.value).join(" "));if(call){pending.delete(p.id);p.error?call.reject(Error(p.error.message)):call.resolve(p.result);}};
 const rpc=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const js=async expression=>{const r=await rpc("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||expression);return r.result.value;};
 await rpc("Runtime.enable");await rpc("Page.reload");
 for(let i=0;i<1200&&!await js("Boolean(window.capy)");i++)await sleep(100);
 if(!await js("Boolean(window.capy)"))throw Error("Three model failed to load: "+JSON.stringify(logs)+" "+JSON.stringify(await js("({url:location.href,title:document.title,body:document.body.innerText.slice(0,500),resources:performance.getEntriesByType('resource').map(r=>r.name)})")));
 const ids=["capy_lulu","capy_lumei"],all=process.argv.includes("--all"),actions=await js("window.capy.actions");
 for(let i=0;i<2;i++){
  await js(`window.capy.set(${Boolean(i)})`);
  const output=all?resolve("public/assets/capy_companions_v1/frames"):dir;mkdirSync(output,{recursive:true});
  for(const action of all?actions:["idle","wave","heart"]){const count=all?24:1;
   for(let frame=0;frame<count;frame++){const phase=all?frame/count:action==="idle"?0:.5;const url=await js(`window.capy.frame(${JSON.stringify(action)},${phase})`);writeFileSync(join(output,`${ids[i]}_${action}_${frame}.png`),Buffer.from(url.split(",")[1],"base64"));}
  }console.log(ids[i]+" rendered");
 }console.log(dir);
}finally{ws?.close();chrome.kill();}
