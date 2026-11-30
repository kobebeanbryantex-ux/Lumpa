import {it,expect,vi,afterEach} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {BASKETBALL_ACTION_KEYS,BASKETBALL_FRAME_COUNT} from './basketball-catalog.js';
import {PET_ARCHETYPES,FocusEngine,getPetActionFrameImage,CatAudioSynthesizer} from './focus.js';
import {actionsForPet,startPetAction} from './pet-actions.js';
import {makeWalkCycle,stepWalk} from './pet-walk.js';
import {nativePetSize,rasterPhase} from './raster-catalog.js';
afterEach(()=>vi.restoreAllMocks());
it('ships the reference character and distinct transparent frames for every offered basketball action',()=>{
 expect(PET_ARCHETYPES.player_kobe.unlocked).toBe(true);
 expect(actionsForPet('player_kobe')).toEqual(BASKETBALL_ACTION_KEYS.filter(a=>a!=='idle'));
 for(const action of BASKETBALL_ACTION_KEYS){
  const hashes=new Set();
  for(let n=0;n<(action==='idle'?1:BASKETBALL_FRAME_COUNT);n++){
   const bytes=readFileSync('public/assets/kobe_reference_v1/frames/player_kobe_'+action+'_'+n+'.png');
   expect(bytes.toString('hex',0,8)).toBe('89504e470d0a1a0a');expect(bytes.readUInt32BE(16)).toBe(512);expect(bytes.readUInt32BE(20)).toBe(512);expect(bytes[25]).toBe(6);
   hashes.add(createHash('sha256').update(bytes).digest('hex'));
   expect(getPetActionFrameImage('player_kobe',action,n).src).toContain('player_kobe_'+action+'_'+n+'.png');
  }
  expect(hashes.size).toBe(action==='idle'?1:16);
 }
 expect(getPetActionFrameImage('player_kobe','missing-action',14).src).toContain('player_kobe_idle_0.png');
});
it('cancels basketball actions on actual movement and returns a finished shot to idle',()=>{
 let now=10000;vi.spyOn(Date,'now').mockImplementation(()=>now);
 const engine=new FocusEngine();engine.equipped.petId='player_kobe';engine.autoLifeEnabled=false;
 engine.setAction('shoot',3000);now+=1500;engine.updateAction();expect(engine.actionFrame).toBe(8);
 now+=1600;engine.updateAction();expect(engine.currentAction).toBe('idle');
 engine.startDangle();expect(engine.currentAction).toBe('walk');engine.endDangle();expect(engine.currentAction).toBe('idle');
 const walk=makeWalkCycle();startPetAction(walk,'player_kobe',{action:'dribble',nonce:'basketball-one'},0);expect(walk.manual.action).toBe('dribble');stepWalk(walk,5,5,30);expect(walk.manual).toBeNull();
 expect(nativePetSize('player_kobe')).toBe(168);expect(nativePetSize('dog_french_fawn')).toBe(84);
 expect(rasterPhase('player_kobe','dribble',1440)).toBe(0);
});
it('keeps basketball autonomous behavior and audio separate from animal behaviors',async()=>{
 const engine=new FocusEngine();engine.equipped.petId='player_kobe';engine.autoLifeEnabled=true;engine.manualActionLock=0;
 for(let n=0;n<10;n++){engine.nextAutonomousAction();expect(['idle','dribble','crossover','defend','celebrate']).toContain(engine.currentAction);expect(engine.isClimbing).toBe(false);}
 expect(engine.triggerSignatureAction()).toBe('dribble');
 const voice=new CatAudioSynthesizer('player_kobe');expect(voice.getAudioCandidates('gentle')).toEqual([]);expect(await voice.playMeow()).toBe(false);
});
