import { initialXiangqiBoard, playXiangqi } from "./xiangqi.js";
export const gameRules = Object.freeze({
  gomoku: { name: "五子棋", size: 15, line: 5 },
  tic: { name: "井字棋", size: 3, line: 3 },
  connect4: { name: "四子连珠", size: 7, rows: 6, line: 4, description: "点击一列落子，横竖斜向连成四子获胜" },
  reversi: { name: "黑白棋", size: 8, description: "夹住对手翻子，无棋可下自动跳过，终局多子获胜" },
  xiangqi: { name: "象棋", size: 9, rows: 10 },
});
export function createGameBoard(kind) {
 if(kind==="xiangqi")return initialXiangqiBoard();
 const board=Array(gameRules[kind].size*(gameRules[kind].rows||gameRules[kind].size)).fill(0);
 if(kind==="reversi"){board[27]=board[36]=2;board[28]=board[35]=1;}
 return board;
}
const directions=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
export function reversiFlips(board,cell,value){
 if(!Number.isInteger(cell)||cell<0||cell>=64||board[cell])return [];
 const flips=[];
 for(const [dx,dy]of directions){let x=cell%8+dx,y=Math.floor(cell/8)+dy,line=[];
  while(x>=0&&x<8&&y>=0&&y<8&&board[y*8+x]===3-value){line.push(y*8+x);x+=dx;y+=dy;}
  if(line.length&&x>=0&&x<8&&y>=0&&y<8&&board[y*8+x]===value)flips.push(...line);
 }return flips;
}
export function legalGameCells(game){
 if(game.result)return [];
 return game.board.flatMap((v,i)=>game.kind==="reversi"?(reversiFlips(game.board,i,game.turn+1).length?[i]:[]):game.kind==="connect4"?(i<7&&!v?[i]:[]):!v?[i]:[]);
}
function playReversi(game,user,cell){
 const value=game.turn+1,flips=reversiFlips(game.board,cell,value);if(!flips.length)return false;
 game.board[cell]=value;for(const i of flips)game.board[i]=value;game.last=cell;game.passed=null;
 game.turn=1-game.turn;
 if(!legalGameCells(game).length){game.turn=1-game.turn;game.passed=game.players[1-game.turn];
  if(!legalGameCells(game).length){const a=game.board.filter(v=>v===1).length,b=game.board.filter(v=>v===2).length;game.result={winner:a===b?null:game.players[a>b?0:1],reason:a===b?"draw":"count"};}}
 return true;
}

export function playMove(game, user, cell) {
  if (game.kind === "xiangqi") return playXiangqi(game, user, cell);
  if(game.result||game.players[game.turn]!==user)return false;
  if(game.kind==="reversi")return playReversi(game,user,cell);
  const { size, line } = gameRules[game.kind];
  const rows=gameRules[game.kind].rows||size;
  if(game.kind==="connect4"){
    if(!Number.isInteger(cell)||cell<0||cell>=size||game.board[cell])return false;
    let row=rows-1;while(game.board[row*size+cell])row--;cell=row*size+cell;
  }
  if (game.result || game.players[game.turn] !== user ||
      !Number.isInteger(cell) || cell < 0 || cell >= game.board.length || game.board[cell]) return false;
  const value = game.turn + 1;
  game.board[cell] = value;
  game.last = cell;
  const x = cell % size;
  const y = Math.floor(cell / size);
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    let total = 1;
    for (const direction of [-1, 1]) {
      let px = x + dx * direction;
      let py = y + dy * direction;
      while (px >= 0 && px < size && py >= 0 && py < rows && game.board[py * size + px] === value) {
        total++;
        px += dx * direction;
        py += dy * direction;
      }
    }
    if (total >= line) { game.result = { winner: user, reason: "line" }; return true; }
  }
  if (game.board.every(Boolean)) game.result = { winner: null, reason: "draw" };
  else game.turn = 1 - game.turn;
  return true;
}
