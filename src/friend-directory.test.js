import {it,expect,beforeEach} from 'vitest';
import {rememberedFriends} from './friend-directory.js';
beforeEach(()=>localStorage.clear());
it('keeps remembered friends when a remote service disconnects and a local service opens',()=>{
 rememberedFriends(localStorage,'http://192.168.1.2:4185',[{id:'a',name:'好友',pet:'capy_lulu',device:'pc-a',online:true}],true);
 const list=rememberedFriends(localStorage,'http://127.0.0.1:4185',[],true);
 expect(list).toHaveLength(1);expect(list[0].online).toBe(false);expect(list[0].name).toBe('好友');
 expect(rememberedFriends(localStorage,'http://192.168.1.2:4185',[],false)).toHaveLength(1);
});
it('uses the current identity for a friend remembered on two services',()=>{
 rememberedFriends(localStorage,'http://192.168.1.2:4185',[{id:'old',name:'朋友',device:'pc-a',online:true}],true);
 const list=rememberedFriends(localStorage,'http://127.0.0.1:4185',[{id:'new',name:'朋友改名',device:'pc-a',online:true}],true,new Set(['new']));
 expect(list).toHaveLength(1);expect(list[0]).toMatchObject({id:'new',name:'朋友改名',online:true,unread:true});
});
