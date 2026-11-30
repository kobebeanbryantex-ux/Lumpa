import {spawn} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync,existsSync,readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,join} from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';
const dir=mkdtempSync(resolve('artifacts/capy-atlas-qa-')),output=resolve('public/assets/capy_reference_v2/frames');mkdirSync(output,{recursive:true});
const server=createServer((req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname;if(!/^\/scripts\/capy-atlas\.(html|js)$/.test(path)&&!/^\/assets\/capy_reference_v2\/(base|atlases)\/capy_(lulu|lumei)(_[a-z]+)?\.png$/.test(path))throw Error('Path');res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.png')?'image/png':'text/html');res.end(readFileSync(resolve(path.startsWith('/assets')?'design/capy-reference-v2'+path.replace('/assets/capy_reference_v2',''):'.'+path)));}catch{res.writeHead(404).end();}});
await new Promise(resolve=>server.listen(4196,'127.0.0.1',resolve));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--disable-gpu','--remote-debugging-port=9252',`--user-data-dir=${join(dir,'chrome')}`,'http://127.0.0.1:4196/scripts/capy-atlas.html'],{windowsHide:true,stdio:'ignore'});let ws;
try{
 let target;for(let i=0;i<150;i++){try{target=(await(await fetch('http://127.0.0.1:9252/json/list')).json()).find(p=>p.url.includes('capy-atlas'));}catch{}if(target)break;await sleep(100);}if(!target)throw Error('Browser did not open');
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let seq=0;const pending=new Map();ws.onmessage=e=>{const p=JSON.parse(e.data),c=pending.get(p.id);if(c){pending.delete(p.id);p.error?c.reject(Error(p.error.message)):c.resolve(p.result);}};
 const rpc=(method,params)=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const js=async expression=>{const r=await rpc('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value;};
 for(let i=0;i<300&&!await js('Boolean(window.extractAtlas)');i++)await sleep(100);
 if(!await js('Boolean(window.extractAtlas)'))throw Error('Atlas module failed to load');
 const report=[];
 for(const id of ['capy_lulu','capy_lumei'])for(const action of ['idle','walk','run','wave','heart','bow','dance']){
  if(action!=='idle'&&!existsSync(resolve(`design/capy-reference-v2/atlases/${id}_${action}.png`))){if(process.argv.includes('--partial'))continue;throw Error('Missing '+id+' '+action);}
  const frames=await js(`window.extractAtlas(${JSON.stringify(id)},${JSON.stringify(action)})`);frames.forEach((url,n)=>writeFileSync(join(output,`${id}_${action}_${n}.png`),Buffer.from(url.split(',')[1],'base64')));report.push({id,action,frames:frames.length});console.log(id,action,frames.length);
 }
 writeFileSync(join(dir,'extraction.json'),JSON.stringify(report,null,2));console.log(dir);
}finally{ws?.close();chrome.kill();server.close();}
