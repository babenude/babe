const $ = s => document.querySelector(s);
function Grid(c, onTap) {
  const g = c.getContext('2d'), imgs = new Map(), pts = new Map();
  let d = {size:100, items:[]}, s = 0, ox = 0, oy = 0, q = '', moved = 0;
  const draw = () => requestAnimationFrame(() => {
    const W = c.clientWidth, H = c.clientHeight, n = d.size;
    c.width = W; c.height = H; g.fillStyle = '#eef1f8'; g.fillRect(ox, oy, n*s, n*s);
    for (const i of d.items) {
      const x = ox+i.x*s, y = oy+i.y*s, z = i.w*s;
      if (i.x+i.w > n || i.y+i.w > n || x > W || y > H || x+z < 0 || y+z < 0) continue;
      let m = imgs.get(i.url);
      if (!m) { m = new Image(); m.onload = draw; m.src = i.url; imgs.set(i.url, m); }
      g.globalAlpha = `${i.title} ${i.cats}`.toLowerCase().includes(q) ? 1 : .12;
      if (m.complete && m.naturalWidth) g.drawImage(m, x, y, z, z); else { g.fillStyle = '#ff6b6b'; g.fillRect(x, y, z, z); }
    }
    g.globalAlpha = 1;
    if (s < 6) return;
    g.strokeStyle = '#c3cadd'; g.beginPath();
    for (let k = Math.max(0, Math.floor(-ox/s)); k <= n && ox+k*s <= W; k++) { g.moveTo(ox+k*s, oy); g.lineTo(ox+k*s, oy+n*s); }
    for (let k = Math.max(0, Math.floor(-oy/s)); k <= n && oy+k*s <= H; k++) { g.moveTo(ox, oy+k*s); g.lineTo(ox+n*s, oy+k*s); }
    g.stroke();
  });
  const fit = () => { s = Math.min(c.clientWidth, c.clientHeight)/d.size*.96; ox = (c.clientWidth-d.size*s)/2; oy = (c.clientHeight-d.size*s)/2; draw(); };
  const zoom = (f, x = c.clientWidth/2, y = c.clientHeight/2) => { const t = Math.max(.2, Math.min(4000, s*f)); ox = x-(x-ox)*t/s; oy = y-(y-oy)*t/s; s = t; draw(); };
  const pos = e => { const b = c.getBoundingClientRect(); return {x:e.clientX-b.left, y:e.clientY-b.top}; };
  c.onwheel = e => { e.preventDefault(); const p = pos(e); zoom(e.deltaY < 0 ? 1.2 : 1/1.2, p.x, p.y); };
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); moved = pts.size ? 99 : 0; pts.set(e.pointerId, pos(e)); };
  c.onpointermove = e => {
    const a = pts.get(e.pointerId); if (!a) return;
    const b = pos(e), o = [...pts].find(([id]) => id !== e.pointerId)?.[1];
    if (o) zoom(Math.hypot(b.x-o.x, b.y-o.y)/(Math.hypot(a.x-o.x, a.y-o.y) || 1), o.x, o.y);
    else { ox += b.x-a.x; oy += b.y-a.y; moved += Math.abs(b.x-a.x)+Math.abs(b.y-a.y); draw(); }
    pts.set(e.pointerId, b);
  };
  c.onpointercancel = e => pts.delete(e.pointerId);
  c.onpointerup = e => {
    pts.delete(e.pointerId); if (moved > 6 || pts.size) return;
    const p = pos(e), x = (p.x-ox)/s, y = (p.y-oy)/s;
    const i = d.items.find(i => x >= i.x && x < i.x+i.w && y >= i.y && y < i.y+i.w); if (i) onTap(i);
  };
  addEventListener('resize', fit);
  return { fit, zoom, max: () => zoom(4000/s), search: v => { q = v.toLowerCase(); draw(); },
    set: n => { const re = n.size !== d.size || !s; d = n; re ? fit() : draw(); } };
}
