/* Yapboz motoru: resmi girintili çıkıntılı parçalara böler, sürükleme ve yerine oturtmayı yönetir. */
{
/* Bir kenar: a = kenar boyunca (0..1), h = dışa doğru. Son nokta her üçlünün sonuncusu. */
const EDGE = [[.2, 0, .44, -.04, .41, .07], [.395, .12, .335, .13, .335, .19], [.335, .26, .42, .29, .5, .29],
  [.58, .29, .665, .26, .665, .19], [.665, .13, .605, .12, .59, .07], [.56, -.04, .8, 0, 1, 0]];

function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 >>> 0) / 4294967296); }

/* Her parça için dört kenarın yönü: 1 çıkıntı, -1 girinti, 0 düz */
function cut(cols, rows, seed) {
  const rnd = rng(seed), sign = () => rnd() < .5 ? 1 : -1, out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    out.push({ r, c, i, e: [r ? -out[i - cols].e[2] : 0, c < cols - 1 ? sign() : 0, r < rows - 1 ? sign() : 0, c ? -out[i - 1].e[1] : 0] });
  }
  return out;
}

function outline(w, h, e) {
  const u = Math.min(w, h), p = new Path2D(); p.moveTo(0, 0);
  const side = (len, sgn, map) => {
    if (!sgn) return p.lineTo(...map(len, 0));
    const at = (a, o) => map(a <= .2 ? a * len : a >= .8 ? a * len : len / 2 + (a - .5) * u, o * u * sgn);
    for (const k of EDGE) p.bezierCurveTo(...at(k[0], k[1]), ...at(k[2], k[3]), ...at(k[4], k[5]));
  };
  side(w, e[0], (a, o) => [a, -o]); side(h, e[1], (a, o) => [w + o, a]);
  side(w, e[2], (a, o) => [w - a, h + o]); side(h, e[3], (a, o) => [-o, h - a]);
  p.closePath(); return p;
}

/* Yuvarlak etiket: eşleştirme modunda parçanın ve yuvanın üstündeki sayı, toplama ya da harf */
function badge(x, cx, cy, r, text, loose) {
  x.font = `800 ${r * (text.length > 2 ? .92 : 1.35)}px "Baloo 2","Trebuchet MS",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const w = Math.max(r, x.measureText(text).width / 2 + r * .42);
  x.beginPath(); x.roundRect(cx - w, cy - r, w * 2, r * 2, r); x.fillStyle = loose ? '#ffd12e' : 'rgba(255,255,255,.92)'; x.fill(); x.lineWidth = Math.max(2, r * .13); x.strokeStyle = '#241a45'; x.stroke();
  x.fillStyle = '#241a45'; x.fillText(text, cx, cy + r * .1);
}
function paint(cv, img, p, w, h, cols, rows, loose, tag) {
  const dpr = Math.min(devicePixelRatio || 1, 2), pad = Math.ceil(Math.min(w, h) * .36), x = cv.getContext('2d');
  cv.width = (w + pad * 2) * dpr; cv.height = (h + pad * 2) * dpr;
  cv.style.width = w + pad * 2 + 'px'; cv.style.height = h + pad * 2 + 'px';
  x.scale(dpr, dpr); x.translate(pad, pad);
  if (loose) { x.save(); x.shadowColor = 'rgba(20,16,50,.42)'; x.shadowBlur = 9 * dpr; x.shadowOffsetY = 4 * dpr; x.fillStyle = '#888'; x.fill(p.path); x.restore(); }
  x.save(); x.clip(p.path);
  x.drawImage(img, -p.c * w, -p.r * h, cols * w, rows * h);
  x.lineWidth = loose ? 3 : 1.6;
  x.save(); x.translate(1.2, 1.4); x.strokeStyle = `rgba(255,255,255,${loose ? .6 : .3})`; x.stroke(p.path); x.restore();
  x.save(); x.translate(-1.2, -1.4); x.strokeStyle = `rgba(20,16,50,${loose ? .38 : .28})`; x.stroke(p.path); x.restore();
  x.restore();
  if (loose && tag) badge(x, w / 2, h / 2, Math.min(w, h) * .27, tag, true);
  return pad;
}

class Jigsaw {
  /* o: {stage, img, cols, rows, seed, placed:[i], ghost, onPlace(count,total,piece), onDone(), onPick()} */
  constructor(o) {
    Object.assign(this, o); this.total = this.cols * this.rows; this.z = 10; this.drags = new Map();
    const rnd = rng(this.seed + 7), had = new Set(this.placed || []);
    this.pieces = cut(this.cols, this.rows, this.seed);
    this.order = this.pieces.map(p => p.i); for (let i = this.order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [this.order[i], this.order[j]] = [this.order[j], this.order[i]]; }
    this.jit = this.pieces.map(() => [rnd() - .5, rnd() - .5]);
    this.stage.replaceChildren();
    this.board = document.createElement('div'); this.board.className = 'board';
    this.shade = new Image(); this.shade.src = this.img.src; this.shade.alt = ''; this.shade.draggable = false; this.board.append(this.shade);
    this.lines = document.createElement('canvas'); this.board.append(this.lines);
    this.stage.append(this.board);
    for (const p of this.pieces) { p.done = had.has(p.i); p.el = document.createElement('canvas'); p.el.className = 'piece'; p.el.style.zIndex = p.done ? 1 : ++this.z; this.stage.append(p.el); }
    this.setGhost(this.ghost);
    this.abort = new AbortController(); const s = { signal: this.abort.signal };
    this.stage.addEventListener('pointerdown', e => this.down(e), s);
    this.stage.addEventListener('pointermove', e => this.move(e), s);
    for (const t of ['pointerup', 'pointercancel']) this.stage.addEventListener(t, e => this.up(e), s);
    this.ro = new ResizeObserver(() => this.layout()); this.ro.observe(this.stage); this.layout();
  }
  get count() { return this.pieces.filter(p => p.done).length; }
  setGhost(on) { this.ghost = on; this.board.classList.toggle('ghost', on); }
  destroy() { this.abort.abort(); this.ro.disconnect(); this.stage.replaceChildren(); }

  layout() {
    const W = this.stage.clientWidth, H = this.stage.clientHeight; if (!W || !H || (W === this.W && H === this.H)) return;
    this.W = W; this.H = H; this.drags.clear();
    const wide = W > H * 1.12, g = 12, ratio = 4 / 3;
    const bw = Math.floor(wide ? Math.min((W - g * 3) * .58, (H - g * 2) * ratio) : Math.min(W - g * 2, (H - g * 3) * .5 * ratio)), bh = bw / ratio;
    this.bw = bw; this.bh = bh;
    this.bx = wide ? g : (W - bw) / 2; this.by = wide ? (H - bh) / 2 : g;
    const w = this.w = bw / this.cols, h = this.h = bh / this.rows;
    Object.assign(this.board.style, { left: this.bx + 'px', top: this.by + 'px', width: bw + 'px', height: bh + 'px' });
    const tab = Math.min(w, h) * .14, tray = wide ? { x: this.bx + bw + g + tab, y: g, w: W - bw - g * 3 - tab, h: H - g * 2 } : { x: g, y: this.by + bh + g, w: W - g * 2, h: H - bh - g * 3 };
    let best; for (let c = 1; c <= this.total; c++) { const r = Math.ceil(this.total / c), q = Math.min(tray.w / c / (w * 1.25), tray.h / r / (h * 1.25)); if (!best || q > best.q) best = { c, r, q }; }
    const dpr = Math.min(devicePixelRatio || 1, 2), lx = this.lines.getContext('2d');
    this.lines.width = bw * dpr; this.lines.height = bh * dpr; lx.scale(dpr, dpr);
    this.order.forEach((id, k) => {
      const p = this.pieces[id]; p.path = outline(w, h, p.e); p.pad = paint(p.el, this.img, p, w, h, this.cols, this.rows, !p.done, this.tags?.piece[id]);
      p.tx = this.bx + p.c * w; p.ty = this.by + p.r * h;
      lx.save(); lx.translate(p.c * w, p.r * h); lx.lineWidth = 1; lx.strokeStyle = 'rgba(30,24,70,.32)'; lx.stroke(p.path); if (this.tags && !p.done) badge(lx, w / 2, h / 2, Math.min(w, h) * .27, this.tags.slot[id]); lx.restore();
      if (p.done) return this.put(p, p.tx, p.ty);
      const cw = tray.w / best.c, ch = tray.h / best.r, j = this.jit[id], free = .5;
      const x = tray.x + (k % best.c + .5) * cw - w / 2 + j[0] * Math.max(0, cw - w) * free, y = tray.y + (Math.floor(k / best.c) + .5) * ch - h / 2 + j[1] * Math.max(0, ch - h) * free;
      this.put(p, Math.max(4, Math.min(W - w - 4, x)), Math.max(4, Math.min(H - h - 4, y)));
    });
  }
  put(p, x, y, lift) { p.x = x; p.y = y; p.el.style.transform = `translate(${x - p.pad}px,${y - p.pad}px)` + (lift ? ' scale(1.06)' : ''); }

  /* Önce parmağın tam altındaki parça, yoksa en yakındaki: küçük parmaklar için hoşgörülü */
  hit(x, y) {
    const t = Math.min(this.w, this.h), ctx = this.lines.getContext('2d'); let near, nd = t * .75, top;
    for (const p of this.pieces) {
      if (p.done || p.held) continue;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (ctx.isPointInPath(p.path, x - p.x, y - p.y) && (!top || +p.el.style.zIndex > +top.el.style.zIndex)) top = p;
      ctx.restore();
      const d = Math.hypot(x - p.x - this.w / 2, y - p.y - this.h / 2); if (d < nd) { nd = d; near = p; }
    }
    return top || near;
  }
  down(e) {
    if (e.button) return;
    const b = this.stage.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, p = this.hit(x, y); if (!p) return;
    e.preventDefault(); this.stage.setPointerCapture(e.pointerId);
    p.held = true; p.el.style.zIndex = ++this.z; p.el.classList.remove('glide');
    this.drags.set(e.pointerId, { p, dx: x - p.x, dy: y - p.y }); this.put(p, p.x, p.y, true); this.onPick?.();
  }
  move(e) {
    const d = this.drags.get(e.pointerId); if (!d) return;
    const b = this.stage.getBoundingClientRect();
    this.put(d.p, Math.max(-this.w * .4, Math.min(this.W - this.w * .6, e.clientX - b.left - d.dx)), Math.max(-this.h * .4, Math.min(this.H - this.h * .6, e.clientY - b.top - d.dy)), true);
  }
  up(e) {
    const d = this.drags.get(e.pointerId); if (!d) return; this.drags.delete(e.pointerId);
    const p = d.p; p.held = false;
    if (Math.hypot(p.x - p.tx, p.y - p.ty) < Math.max(18, Math.min(this.w, this.h) * .38)) this.lock(p); else this.put(p, p.x, p.y);
  }
  lock(p) {
    if (p.done) return; p.done = true; p.el.classList.add('glide'); this.put(p, p.tx, p.ty);
    setTimeout(() => { p.el.classList.remove('glide'); p.el.style.zIndex = 1; paint(p.el, this.img, p, this.w, this.h, this.cols, this.rows, false); }, 230);
    const n = this.count; this.onPlace?.(n, this.total, p);
    if (n === this.total) setTimeout(() => this.onDone?.(), 750);
  }
  /* Yardım: rastgele bir parçayı yerine oturtur */
  help() { const l = this.pieces.filter(p => !p.done && !p.held); if (!l.length) return; const p = l[Math.floor(Math.random() * l.length)]; p.el.style.zIndex = ++this.z; this.lock(p); }
}
Object.assign(globalThis, { Jigsaw, cutPieces: cut, pieceOutline: outline });
}
