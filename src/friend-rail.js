import './friend-rail.css';
import { getPetActionFrameImage } from './focus.js';
import { drawWalkingPet, makeWalkCycle } from './pet-walk.js';
import { regionPublisher } from './overlay-region.js';
const $=id=>document.getElementById(id),desktop=Boolean(window.__TAURI_INTERNALS__);
const invoke=async(command,args={})=>desktop?(await import('@tauri-apps/api/core')).invoke(command,args):undefined;
const publish=regionPublisher(invoke);
let expanded=false,hideTimer,state={friends:[]},pictures=[],renderVersion=0;
const rect=node=>{const r=node.getBoundingClientRect();return[r.x,r.y,r.width,r.height];};
function regions(){
 const regions=[rect($('rail-handle'))];
 if(expanded){regions.push(rect(document.querySelector('header')),rect(document.querySelector('footer')));const list=$('rail-list'),clip=list.getBoundingClientRect();for(const node of document.querySelectorAll('.friend-row,.rail-empty')){const r=node.getBoundingClientRect(),top=Math.max(r.top,clip.top),bottom=Math.min(r.bottom,clip.bottom);if(bottom>top)regions.push([r.x,top,r.width,bottom-top]);}if(list.scrollHeight>list.clientHeight)regions.push([clip.right-12,clip.y,12,clip.height]);}
 return publish(regions);
}
function setExpanded(value){clearTimeout(hideTimer);expanded=value;document.body.classList.toggle('expanded',value);$('rail-content').inert=!value;$('rail-handle').setAttribute('aria-expanded',String(value));regions();}
function request(kind,to){localStorage.setItem('lumpa.friendRail.command',JSON.stringify({kind,to,nonce:crypto.randomUUID(),time:Date.now()}));}
function button(text,action){const b=document.createElement('button');b.textContent=text;b.onclick=action;return b;}
async function render(){
 const version=++renderVersion;try{state=JSON.parse(localStorage.getItem('lumpa.friendRail.state')||'{"friends":[]}');}catch{state={friends:[]};}
 $('rail-count').textContent=String(state.friends?.length||0);$('rail-count').title=`${state.friends?.filter(f=>f.online).length||0} 位在线`;
 const nodes=[],images=[];
 for(const f of state.friends||[]){
  const row=document.createElement('article');row.className='friend-row'+(f.online?'':' offline');row.dataset.friend=f.id;
  const open=button('',()=>request('person',f.id));open.className='friend-open';open.setAttribute('aria-label',`与${f.name}互动`);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const copy=document.createElement('span');copy.className='friend-copy';const name=document.createElement('strong');name.textContent=f.name;const presence=document.createElement('small');presence.textContent=f.unread?'有新消息':f.online?'● 在线':'离线';copy.append(name,presence);open.append(canvas,copy);row.append(open);
  if(f.unread){const dot=document.createElement('i');dot.className='new-message';row.append(dot);}
  const actions=document.createElement('div');actions.className='friend-actions';actions.append(button('消息',()=>request('chat',f.id)),button('文件',()=>request('file',f.id)));if(f.online)actions.append(button('邀请',()=>request('invite',f.id)));row.append(actions);nodes.push(row);images.push({canvas,pet:f.pet||'dog_french_fawn',walk:makeWalkCycle()});
 }
 if(!nodes.length){const p=document.createElement('p');p.className='rail-empty';p.textContent='添加过的朋友会留在这里。靠近右侧窄条展开。';nodes.push(p);}
 $('rail-list').replaceChildren(...nodes);pictures=images;regions();
 await Promise.allSettled(images.map(({pet})=>getPetActionFrameImage(pet,'idle',0).decode()));if(version!==renderVersion)return;draw();
}
function draw(){for(const p of pictures){const ctx=p.canvas.getContext('2d');ctx.clearRect(0,0,128,128);drawWalkingPet(ctx,p.pet,64,122,122,p.walk,false);}}
$('rail-handle').addEventListener('pointerenter',()=>setExpanded(true));$('rail-handle').onclick=()=>setExpanded(true);
$('friend-rail').addEventListener('pointerenter',()=>{clearTimeout(hideTimer);});
document.addEventListener('pointermove',()=>{clearTimeout(hideTimer);});
document.documentElement.addEventListener('pointerleave',()=>{hideTimer=setTimeout(()=>setExpanded(false),350);});
$('rail-collapse').onclick=()=>{document.activeElement?.blur();setExpanded(false);};
$('rail-add').onclick=()=>request('friends');$('rail-home').onclick=()=>request('home');
window.addEventListener('keydown',event=>{if(event.key==='Escape')setExpanded(false);});
window.addEventListener('blur',()=>{hideTimer=setTimeout(()=>setExpanded(false),350);});
window.addEventListener('storage',event=>{if(event.key==='lumpa.friendRail.state')render();});
window.addEventListener('resize',regions);await render();await regions();if(desktop)await invoke('friend_rail_ready');
$('rail-list').addEventListener('scroll',regions);
setInterval(()=>{if(expanded)regions();},80);
