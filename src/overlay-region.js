// Match the native window to visible pixels, rather than its transparent bounds.
export function alphaRects(canvas, rect, threshold = 24) {
  const { width, height } = canvas;
  if (!width || !height || !rect.width || !rect.height) return [];
  const data = canvas.getContext("2d").getImageData(0, 0, width, height).data;
  const result = [], previous = new Map();
  for (let y = 0; y < height; y++) {
    const current = new Map();
    for (let x = 0; x < width;) {
      if (data[(y * width + x) * 4 + 3] < threshold) { x++; continue; }
      const start = x++;
      while (x < width && data[(y * width + x) * 4 + 3] >= threshold) x++;
      const key = `${start}:${x}`, old = previous.get(key);
      if (old && old.end === y) { old.end++; old.rect[3] = (y + 1 - old.start) * rect.height / height; current.set(key, old); }
      else {
        const row = [rect.x + start * rect.width / width, rect.y + y * rect.height / height, (x - start) * rect.width / width, rect.height / height];
        result.push(row); current.set(key, { rect: row, start: y, end: y + 1 });
      }
    }
    previous.clear(); for (const [key, row] of current) previous.set(key, row);
  }
  return result;
}
export function regionPublisher(invoke) {
  let last = "", pending = false;
  return async rects => {
    const key = JSON.stringify(rects.map(row => row.map(n => Math.round(n * 10) / 10)));
    if (pending || key === last) return;
    pending = true;
    try { await invoke("set_overlay_regions", { rects: JSON.parse(key) }); last = key; }
    catch (error) { console.warn("窗口命中区域更新失败", error); }
    finally { pending = false; }
  };
}
