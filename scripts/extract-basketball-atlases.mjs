import {spawn} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync,existsSync,readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,join} from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';
const dir=mkdtempSync(resolve('artifacts/basketball-atlas-qa-')),output=resolve('public/assets/kobe_reference_v1/frames');mkdirSync(output,{recursive:true});
const server=createServer((req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname;if(!/^\/scripts\/basketball-atlas\.(html|js)$/.test(path)&&!/^\/assets\/kobe_reference_v1\/(base|atlases)\/player_kobe(_[a-z0-9_]+)?\.png$/.test(path))throw Error('Path');res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.png')?'image/png':'text/html');res.end(readFileSync(resolve(path.startsWith('/assets')?'design/kobe-reference-v1'+path.replace('/assets/kobe_reference_v1',''):'.'+path)));}catch{res.writeHead(404).end();}});
await new Promise(resolve=>server.listen(4198,'127.0.0.1',resolve));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--disable-gpu','--remote-debugging-port=9254',`--user-data-dir=${join(dir,'chrome')}`,'http://127.0.0.1:4198/scripts/basketball-atlas.html'],{windowsHide:true,stdio:'ignore'});let ws;
try{
 let target;for(let i=0;i<150;i++){try{target=(await(await fetch('http://127.0.0.1:9254/json/list')).json()).find(p=>p.url.includes('basketball-atlas'));}catch{}if(target)break;await sleep(100);}if(!target)throw Error('Browser did not open');
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let seq=0;const pending=new Map();ws.onmessage=e=>{const p=JSON.parse(e.data),c=pending.get(p.id);if(c){pending.delete(p.id);p.error?c.reject(Error(p.error.message)):c.resolve(p.result);}};
 const rpc=(method,params)=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const js=async expression=>{const r=await rpc('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value;};
 for(let i=0;i<300&&!await js('Boolean(window.extractBasketball)');i++)await sleep(100);
 if(!await js('Boolean(window.extractBasketball)'))throw Error('Atlas module failed to load');
 const report=[];
 for(const id of ['player_kobe'])for(const action of ['idle','walk','run','dribble','crossover','shoot','fadeaway','defend','celebrate']){
  const walk8=action==='walk'&&existsSync(resolve('design/kobe-reference-v1/atlases/player_kobe_walk8_v2.png'));
  if(action!=='idle'&&!walk8&&!existsSync(resolve(`design/kobe-reference-v1/atlases/${id}_${action}_v2.png`))){if(process.argv.includes('--partial'))continue;throw Error('Missing '+id+' '+action);}
  const frames=await js(`window.extractBasketball(${JSON.stringify(action)},${walk8})`);frames.forEach((url,n)=>writeFileSync(join(output,`${id}_${action}_${n}.png`),Buffer.from(url.split(',')[1],'base64')));report.push({id,action,frames:frames.length});console.log(id,action,frames.length);
 }
 writeFileSync(join(dir,'extraction.json'),JSON.stringify(report,null,2));console.log(dir);
}finally{ws?.close();chrome.kill();server.close();}
