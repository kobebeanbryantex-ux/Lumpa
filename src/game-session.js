import { playMove } from "./social-games.js";
const fields = ["board", "turn", "last", "from", "check", "result", "passed"];
export function moveGame(game, user, move) {
  const snapshot = Object.fromEntries(fields.filter(key => key in game).map(key => [key, structuredClone(game[key])]));
  if (!playMove(game, user, move)) return false;
  (game.history ||= []).push({ user, snapshot });
  if (game.history.length > 256) game.history.shift();
  game.revision = (game.revision || 0) + 1;
  game.request = null; // A new move invalidates consent for an older position.
  return true;
}
export function requestGame(game, user, kind, now = Date.now()) {
  if (game.result || !game.players.includes(user) || !["undo", "draw"].includes(kind)) throw new Error("不能发起这个申请。");
  if (game.request?.expires > now) throw new Error("请先处理当前申请。");
  if (kind === "undo" && !game.history?.some(row => row.user === user)) throw new Error("你还没有可以撤回的走子。");
  game.request = { id: crypto.randomUUID(), from: user, kind, revision: game.revision || 0, expires: now + 45000 };
}
export function respondGame(game, user, request, accept, now = Date.now()) {
  const pending = game.request;
  if (game.result || !game.players.includes(user) || !pending || pending.id !== request || pending.from === user || pending.expires <= now || pending.revision !== (game.revision || 0)) throw new Error("申请已失效，请重新发起。");
  game.request = null;
  if (!accept) return;
  if (pending.kind === "draw") game.result = { winner: null, reason: "draw" };
  else {
    const index = game.history.findLastIndex(row => row.user === pending.from);
    if (index < 0) throw new Error("没有可撤回的走子。");
    const snapshot = game.history[index].snapshot;
    for (const key of fields) delete game[key];
    Object.assign(game, structuredClone(snapshot));
    game.history.splice(index);
  }
  game.revision = (game.revision || 0) + 1;
}
