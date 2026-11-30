// All distances are advanced by elapsed time, independent of display refresh rate.
export function moveToward(position, target, width, height, dt, speed = 36) {
  if (!(width > 0 && height > 0)) return { ...position, dx: 0, distance: 0, arrived: false };
  const dx = (target.x - position.x) * width, dy = (target.y - position.y) * height;
  const remaining = Math.hypot(dx, dy), distance = Math.min(remaining, speed * Math.min(100, Math.max(0, dt)) / 1000);
  const fraction = remaining ? distance / remaining : 1;
  return { x: position.x + dx * fraction / width, y: position.y + dy * fraction / height,
    dx: dx * fraction, distance, arrived: remaining <= distance + .4 };
}
export function nextIdleTime(now, random = Math.random) { return now + 12000 + random() * 14000; }
export function chooseIdleActivity(x, y, actions, random = Math.random) {
  if (random() < .5 && actions.length) return { action: actions[Math.min(actions.length - 1, Math.floor(random() * actions.length))] };
  const left = x > .7 || x > .2 && random() < .5;
  return { target: { x: Math.min(.86, Math.max(.12, x + (left ? -1 : 1) * (.08 + random() * .16))), y } };
}
export function doorDestination(doorRect, layerRect) {
  return { x: Math.min(.96, Math.max(.04, (doorRect.x + doorRect.width / 2 - layerRect.x) / Math.max(1, layerRect.width))), y: 0 };
}
export function doorScreenDestination(doorRect, geometry) {
  const area=geometry?.workArea,scale=geometry?.scale;
  if(!area?.width||!area.height||!scale)return null;
  const clamp=n=>Math.min(1,Math.max(0,n));
  return {x:clamp((geometry.position.x+(doorRect.x+doorRect.width/2)*scale-area.x)/area.width),
    y:clamp(1-(geometry.position.y+doorRect.bottom*scale-area.y)/area.height)};
}
