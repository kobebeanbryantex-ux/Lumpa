export function rememberedFriends(storage, service, current, online, unread = new Set()) {
  const key=`lumpa.social.${service}.known-friends`;
  if(online)storage.setItem(key,JSON.stringify(current));
  const byDevice=new Map();
  for(let i=0;i<storage.length;i++){
    const key=storage.key(i);if(!key?.startsWith('lumpa.social.')||!key.endsWith('.known-friends'))continue;
    const origin=key.slice('lumpa.social.'.length,-'.known-friends'.length);
    try{for(const friend of JSON.parse(storage.getItem(key)||'[]')){
      if(!friend?.id||!friend.name)continue;
      const active=online&&origin===service,identity=friend.device||`${origin}:${friend.id}`;
      if(!byDevice.has(identity)||active)byDevice.set(identity,{...friend,sourceService:origin,online:active&&Boolean(friend.online),unread:origin===service&&unread.has(friend.id)});
    }}catch{}
  }
  return [...byDevice.values()].sort((a,b)=>Number(b.online)-Number(a.online)||a.name.localeCompare(b.name,'zh-CN'));
}
