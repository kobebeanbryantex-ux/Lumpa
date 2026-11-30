import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';
export async function checkNativeFileTransfer({social,app,dir,geometry,until}){
 const service=await social.js("localStorage.getItem('lumpa.social.server')"),owner=await social.js("localStorage.getItem('lumpa.freePet.owner')");
 const peer=new WebSocket(service.replace(/^http/,'ws')+'/social/ws');let identity,receipt,source;
 peer.onmessage=event=>{const p=JSON.parse(event.data);if(p.type==='ready'){identity=p;peer.send(JSON.stringify({type:'friend.request',to:owner}));}if(p.type==='dm'&&p.message.name==='native-drop-QA.bin')receipt=p.message;};
 try{
  await new Promise((resolve,reject)=>{peer.onopen=resolve;peer.onerror=reject;});peer.send(JSON.stringify({type:'hello',name:'QA File Recipient',device:'qa-native-file-recipient',home:true,pet:'dog_french_fawn'}));
  await until(()=>identity,'Native file test recipient did not log in');
  await social.js("document.querySelector('#room-toggle').click()");
  await until(()=>social.js("[...document.querySelectorAll('.list-row')].some(r=>r.querySelector('strong')?.textContent==='QA File Recipient'&&r.textContent.includes('好友申请'))"),'Native test friend request missing');
  await social.js("[...document.querySelectorAll('.list-row')].find(r=>r.querySelector('strong')?.textContent==='QA File Recipient'&&r.textContent.includes('好友申请')).querySelector('button').click()");
  await until(()=>social.js("[...document.querySelectorAll('.list-row')].some(r=>r.querySelector('strong')?.textContent==='QA File Recipient'&&r.textContent.includes('互动'))"),'Native test friendship failed');
  await social.js("[...document.querySelectorAll('.list-row')].find(r=>r.querySelector('strong')?.textContent==='QA File Recipient'&&r.textContent.includes('互动')).querySelector('button:last-child').click()");
  await social.js("[...document.querySelectorAll('#panel-content button')].find(b=>b.textContent==='打开私聊').click()");
  await until(()=>social.js("Boolean(document.querySelector('#chat-messages'))"),'Native test chat missing');await sleep(500);
  const bytes=Buffer.from(Array.from({length:1024},(_,i)=>i%256)),fixture=join(dir,'native-drop-QA.bin'),ready=join(dir,'file-source-ready.json');writeFileSync(fixture,bytes);
  await social.cmd('DOM.enable');const document=await social.cmd('DOM.getDocument');const input=await social.cmd('DOM.querySelector',{nodeId:document.root.nodeId,selector:'.chat-file-input'});assert(input.nodeId,'File input is missing');await social.cmd('DOM.setFileInputFiles',{nodeId:input.nodeId,files:[fixture]});
  await until(()=>receipt,'Native file selection upload did not reach the peer');const response=await fetch(service+'/social/files/'+receipt.fileId,{headers:{Authorization:'Bearer '+identity.session}});assert(response.ok);assert(Buffer.from(await response.arrayBuffer()).equals(bytes),'Native file upload changed the file');
  writeFileSync(join(dir,'native-file-transfer-verification.json'),JSON.stringify({nativeWebViewFileInput:true,realChatUpload:true,realPeerReceipt:true,download1024BytesMatch:true},null,2));
 }finally{peer.close();if(source?.pid){try{execFileSync('taskkill.exe',['/PID',String(source.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});}catch{}}}
}
