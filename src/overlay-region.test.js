import { it, expect } from "vitest";
import { alphaRects } from "./overlay-region.js";
it("leaves transparent holes open and merges vertically identical alpha runs",()=>{
  const width=5,height=3,data=new Uint8ClampedArray(width*height*4);
  for(const [x,y] of [[0,0],[1,0],[3,0],[0,1],[1,1],[3,1],[4,2]])data[(y*width+x)*4+3]=255;
  const canvas={width,height,getContext:()=>({getImageData:()=>({data})})};
  expect(alphaRects(canvas,{x:10,y:20,width:10,height:6})).toEqual([[10,20,4,4],[16,20,2,4],[18,24,2,2]]);
});
