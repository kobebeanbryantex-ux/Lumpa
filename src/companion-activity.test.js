import {it,expect} from 'vitest';
import {moveToward,nextIdleTime,chooseIdleActivity,doorDestination,doorScreenDestination} from './companion-activity.js';
it('walks to the exact destination without overshoot and caps background-frame delays',()=>{
 const target={x:.7,y:0};let p={x:.1,y:.2};
 for(let i=0;i<300;i++)p=moveToward(p,target,500,700,100,110);
 expect(p.x).toBeCloseTo(.7);expect(p.y).toBeCloseTo(0);expect(p.arrived).toBe(true);
 expect(moveToward({x:0,y:0},{x:1,y:0},500,700,50000,32).distance).toBeCloseTo(3.2);
 expect(moveToward({x:0,y:0},target,0,0,100).arrived).toBe(false);
});
it('chooses real available actions or bounded movement and waits between activities',()=>{
 expect(chooseIdleActivity(.5,0,['heart'],()=>.1)).toEqual({action:'heart'});
 expect(chooseIdleActivity(.95,.4,[],()=>.9).target.x).toBeLessThan(.95);
 expect(chooseIdleActivity(.01,.4,[],()=>.9).target.x).toBeGreaterThan(.01);
 expect(nextIdleTime(100,()=>0)).toBe(12100);expect(nextIdleTime(100,()=>1)).toBe(26100);
});
it('uses the actual door location and pet layer for a customized room layout',()=>{
 expect(doorDestination({x:450,width:50},{x:50,width:500})).toEqual({x:.85,y:0});
 expect(doorDestination({x:1000,width:50},{x:50,width:500}).x).toBe(.96);
});
it('finds a detached pet destination across window offsets and display scaling',()=>{
 expect(doorScreenDestination({x:200,width:40,bottom:150},{position:{x:100,y:200},scale:2,workArea:{x:0,y:0,width:1000,height:800}})).toEqual({x:.54,y:.375});
 expect(doorScreenDestination({x:200,width:40,bottom:150},{position:{x:-900,y:200},scale:2,workArea:{x:-1000,y:0,width:1000,height:800}})).toEqual({x:.54,y:.375});
 expect(doorScreenDestination({},null)).toBeNull();
});
