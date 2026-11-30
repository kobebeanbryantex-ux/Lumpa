import { describe,it,expect } from "vitest";
import { createGameBoard } from "./social-games.js";
import { moveGame,requestGame,respondGame } from "./game-session.js";
const create=()=>({kind:"xiangqi",board:createGameBoard("xiangqi"),turn:0,players:["a","b"],result:null,last:-1});
describe("consensual game controls",()=>{
  it("cannot undo without an opposing player's consent",()=>{
    const game=create(),initial=game.board.slice();moveGame(game,"a",{from:54,to:45});requestGame(game,"a","undo",100);
    expect(game.board).not.toEqual(initial);
    expect(()=>respondGame(game,"a",game.request.id,true,101)).toThrow();
    expect(()=>respondGame(game,"outsider",game.request.id,true,101)).toThrow();
    respondGame(game,"b",game.request.id,false,101);expect(game.board[45]).toBe(7);
    requestGame(game,"a","undo",102);respondGame(game,"b",game.request.id,true,103);
    expect(game.board).toEqual(initial);expect(game.turn).toBe(0);expect(game.last).toBe(-1);
  });
  it("restores the requested move and an intervening reply together",()=>{
    const game=create(),initial=game.board.slice();moveGame(game,"a",{from:54,to:45});moveGame(game,"b",{from:27,to:36});
    requestGame(game,"a","undo",100);respondGame(game,"b",game.request.id,true,101);
    expect(game.board).toEqual(initial);expect(game.history).toHaveLength(0);expect(game.revision).toBe(3);
  });
  it("invalidates an old request on new moves, expiration and duplicate acceptance",()=>{
    const game=create();moveGame(game,"a",{from:54,to:45});requestGame(game,"a","undo",100);const id=game.request.id;
    moveGame(game,"b",{from:27,to:36});expect(()=>respondGame(game,"b",id,true,101)).toThrow();
    requestGame(game,"a","undo",102);expect(()=>respondGame(game,"b",game.request.id,true,45102)).toThrow();
    requestGame(game,"a","undo",45103);const next=game.request.id;respondGame(game,"b",next,true,45104);
    expect(()=>respondGame(game,"b",next,true,45105)).toThrow();
  });
  it("finishes a draw only after consent and prevents further moves",()=>{
    const game=create();requestGame(game,"a","draw",100);expect(game.result).toBeNull();
    respondGame(game,"b",game.request.id,true,101);expect(game.result).toEqual({winner:null,reason:"draw"});
    expect(moveGame(game,"a",{from:54,to:45})).toBe(false);
  });
  it("only ends Xiangqi automatically when a king is captured",()=>{
    const game=create();game.board.fill(0);game.board[85]=1;game.board[4]=-1;game.board[13]=5;
    expect(moveGame(game,"a",{from:13,to:4})).toBe(true);expect(game.result).toEqual({winner:"a",reason:"king"});
    expect(()=>requestGame(game,"a","undo")).toThrow();
  });
});
