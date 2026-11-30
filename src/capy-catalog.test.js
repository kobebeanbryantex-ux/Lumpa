import {it,expect,vi,afterEach} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {CAPY_IDS,CAPY_ACTION_KEYS,CAPY_FRAME_COUNT,capyFrame} from './capy-catalog.js';
import {PET_ARCHETYPES,FocusEngine,getPetActionFrameImage,CatAudioSynthesizer} from './focus.js';
import {actionsForPet} from './pet-actions.js';
afterEach(()=>vi.restoreAllMocks());
it('ships complete, distinct transparent frames for both reference characters',()=>{
 for(const id of CAPY_IDS){
  expect(PET_ARCHETYPES[id].unlocked).toBe(true);
  expect(actionsForPet(id)).toEqual(CAPY_ACTION_KEYS.filter(a=>a!=='idle'));
  for(const action of CAPY_ACTION_KEYS){
   const hashes=new Set();
   for(let frame=0;frame<(action==='idle'?1:CAPY_FRAME_COUNT);frame++){
    const bytes=readFileSync(`public/assets/capy_reference_v2/frames/${id}_${action}_${frame}.png`);
    expect(bytes.toString('hex',0,8)).toBe('89504e470d0a1a0a');
    expect(bytes.readUInt32BE(16)).toBe(384);expect(bytes.readUInt32BE(20)).toBe(384);expect(bytes[25]).toBe(6);
    hashes.add(createHash('sha256').update(bytes).digest('hex'));
    expect(getPetActionFrameImage(id,action,frame).src).toContain(`${id}_${action}_${frame}.png`);
   }
   expect(hashes.size).toBe(action==='idle'?1:16);
  }
  expect(getPetActionFrameImage(id,'unsupported',10).src).toContain(`${id}_idle_0.png`);
  expect(getPetActionFrameImage(id,'idle',20).src).toContain(`${id}_idle_0.png`);
 }
});
it('changes capy poses, finishes timed gestures and walks while dragged without a cat fallback',()=>{
 let now=10000;vi.spyOn(Date,'now').mockImplementation(()=>now);
 for(const id of CAPY_IDS){
  const engine=new FocusEngine();engine.equipped.petId=id;engine.autoLifeEnabled=false;
  engine.setAction('heart',3200);expect(engine.currentAction).toBe('heart');
  now+=1600;engine.updateAction();expect(engine.actionFrame).toBe(8);
  now+=1700;engine.updateAction();expect(engine.currentAction).toBe('idle');
  engine.startDangle();expect(engine.currentAction).toBe('walk');expect(engine.petY).toBe(0);
  engine.endDangle();expect(engine.currentAction).toBe('idle');expect(engine.isLanding).toBe(false);
  const audio=new CatAudioSynthesizer();audio.setPet(id);expect(audio.getAudioCandidates('gentle')).toEqual([]);
 }
 expect(capyFrame('run',720,2600)).toBe(0);expect(capyFrame('walk',1120,3000)).toBe(0);
 expect(capyFrame('heart',5000,3200)).toBe(15);
});
