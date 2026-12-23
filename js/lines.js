/* Labirent ve nokta birleştirme: kalem tutmaya hazırlık. Soru düzeni lessons.js'teki rounds'tan gelir. */
{
const { rand, shuffle, thingSvg, rounds, ic } = Lessons.tools, { C, R, P, L, E, star, eyes, miniCar } = Art;
const both = (en, tr) => [en, [tr, 'tr']], z = 100;
const deck = l => { let left = []; return () => { if (!left.length) left = shuffle(l); return left.pop(); }; };
const at = (svg, e) => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };

/* ---------- Labirent ---------- */
const PAINTS = [['#e5313f', '#b01c30'], ['#2779ee', '#1a4ea8'], ['#ff8a2b', '#d4600f'], ['#8a50c9', '#5f3396'], ['#ffc21f', '#d99400']];
const garage = () => P('M-46 -14L0 -46L46 -14Z', '#c93a2b') + R(-40, -16, 80, 58, '#ffe9c4') + R(-28, -4, 56, 46, '#7b8197', 4) + [6, 17, 28].map(y => R(-28, y, 56, 4, '#5d6379')).join('');
const mini = (k, s) => () => `<g transform="scale(${s})">${THINGS[k]()}</g>`;
/* [giden, varılan yer, Türkçesi, İngilizcesi, zemin, yol, çizgi] */
const TRIPS = {
  car: () => { const [a, b] = PAINTS[rand(0, 4)]; return [() => miniCar(0, 2, .38, a, b), garage, 'Arabayı garaja götür.', 'Take the car to the garage.', '#8fd16a', '#6b7086', '#ffe27a']; },
  dog: () => [mini('dog', .42), mini('ball', .42), 'Köpeği topuna götür.', 'Take the dog to the ball.', '#8fd16a', '#e9cf9a', '#fff'],
  fish: () => [mini('fish', .42), mini('whale', .46), 'Balığı balinaya götür.', 'Take the fish to the whale.', '#1f86b8', '#8fdcf2', '#fff'],
  snail: () => [mini('snail', .42), mini('flower', .42), 'Salyangozu çiçeğe götür.', 'Take the snail to the flower.', '#4f9a45', '#d9b98a', '#fff'],
};
const nextTrip = deck(['dog', 'fish', 'snail']);
/* Her hücresine tek yoldan gidilen labirent; open içinde "hücre-hücre" geçitleri */
function carve(w, h) {
  const open = new Set(), seen = new Set([0]), way = [0], near = i => [i % w && i - 1, i % w < w - 1 && i + 1, i >= w && i - w, i < w * (h - 1) && i + w].filter(j => j !== false);
  while (way.length) { const i = way[way.length - 1], l = near(i).filter(j => !seen.has(j)); if (!l.length) { way.pop(); continue; } const j = l[rand(0, l.length - 1)]; seen.add(j); open.add(i + '-' + j).add(j + '-' + i); way.push(j); }
  return { open, near: i => near(i).filter(j => open.has(i + '-' + j)) };
}
function route(m, from, to) { const back = { [from]: -1 }, q = [from]; while (q.length) { const i = q.shift(); if (i === to) break; for (const j of m.near(i)) if (!(j in back)) { back[j] = i; q.push(j); } } const out = []; for (let i = to; i !== -1; i = back[i]) out.unshift(i); return out; }
function maze(hard, i) {
  let [w, h] = hard ? [[6, 4], [7, 5], [8, 6]][i] : [[4, 3], [5, 3], [5, 4]][i]; if (innerWidth < innerHeight) [w, h] = [h, w];
  const [who, goal, tr, en, ground, way, dash] = TRIPS[i % 2 ? nextTrip() : 'car'](), end = w * h - 1, xy = i => [i % w * z + z / 2, Math.floor(i / w) * z + z / 2];
  let m, path; for (let n = 0; n < 12; n++) { const q = carve(w, h), p = route(q, 0, end); if (!path || p.length > path.length) { m = q; path = p; } }
  const lines = [...m.open].map(k => k.split('-').map(Number)).filter(([a, b]) => a < b).map(([a, b]) => `M${xy(a)}L${xy(b)}`).join(''), gifts = [1, 2, 3].map(k => path[Math.round((path.length - 1) * k / 4)]);
  return {
    text: en, tr, say: both(en, tr), yes: 'Yolu buldun.', done: both('You found the way!', 'Yolu buldun!'),
    board: `<svg class="maze" viewBox="0 0 ${w * z} ${h * z}" tabindex="0" role="application" aria-label="Labirent. Ok tuşlarıyla da oynanır."><rect width="${w * z}" height="${h * z}" rx="26" fill="${ground}"/><path d="${lines}" stroke="${way}" stroke-width="70" stroke-linecap="round" fill="none"/><path d="${lines}" stroke="${dash}" stroke-width="4" stroke-dasharray="9 13" stroke-linecap="round" fill="none" opacity=".75"/><path class="help" fill="none"/><path class="trail" fill="none"/><g transform="translate(${xy(end)})">${goal()}</g>${gifts.map(g => `<g class="gift" data-g="${g}" transform="translate(${xy(g)})">${star(0, 0, 22, '#ffd23f')}</g>`).join('')}<g class="who">${who()}</g></svg><button class="big alt" id="q-way">${ic('bulb')}Yolu göster</button>`,
    play(root, api) {
      const svg = root.querySelector('.maze'), car = root.querySelector('.who'), trail = root.querySelector('.trail'), help = root.querySelector('.help');
      let [x, y] = xy(0), side = 1, been = [0], drag = false, over = false, got = 0;
      const cell = () => Math.floor(y / z) * w + Math.floor(x / z);
      const draw = () => { car.setAttribute('transform', `translate(${x} ${y}) scale(${side} 1)`); trail.setAttribute('d', 'M' + been.map(i => xy(i)).join('L') + `L${x} ${y}`); };
      const visit = () => {
        const c = cell(), [cx, cy] = xy(c); if (Math.abs(x - cx) + Math.abs(y - cy) > 12) return; const k = been.indexOf(c); if (k < 0) been.push(c); else been.length = k + 1;
        const g = svg.querySelector(`.gift[data-g="${c}"]:not(.got)`); if (g) { g.classList.add('got'); got++; Sound.tone('star'); if (c !== end) Sound.say(...both(NUMBERS[got], Lessons.tools.TRNUM[got])); api.msg(`${got} yıldız topladın.`); }
        if (c === end) { over = true; drag = false; [x, y] = xy(end); svg.classList.add('done'); api.win(); }
      };
      /* Yolun dışına çıkmadan parmağa doğru küçük bir adım */
      const step = (dx, dy) => {
        const c = cell(), [cx, cy] = xy(c), can = (sx, sy) => m.open.has(`${c}-${c + sx + sy * w}`), s = 4;
        const go = horiz => {
          const d = horiz ? dx : dy, a = horiz ? x - cx : y - cy, b = horiz ? y - cy : x - cx, sg = Math.sign(d); if (Math.abs(d) < s) return false;
          if (!(a * sg < 0 || can(horiz ? sg : 0, horiz ? 0 : sg))) return false;
          if (b) { if (Math.abs(b) > 38) return false; const t = Math.min(s, Math.abs(b)) * -Math.sign(b); if (horiz) y += t; else x += t; return true; }
          const t = a * sg < 0 ? Math.min(s, Math.abs(a)) : s; if (horiz) { x += t * sg; side = sg; } else y += t * sg; return true;
        };
        const h = Math.abs(dx) >= Math.abs(dy); return go(h) || go(!h);
      };
      const pull = (tx, ty) => { for (let n = 0; n < 160 && !over && step(tx - x, ty - y); n++) visit(); draw(); };
      svg.onpointerdown = e => { if (over) return; const [tx, ty] = at(svg, e); e.preventDefault(); if (Math.hypot(tx - x, ty - y) > 95) return api.msg('Önce yoldaki arkadaşımıza dokun, sonra parmağını kaldırmadan sürükle.'); drag = true; svg.setPointerCapture(e.pointerId); pull(tx, ty); };
      svg.onpointermove = e => { if (drag) pull(...at(svg, e)); };
      svg.onpointerup = svg.onpointercancel = () => { drag = false; };
      svg.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || over) return; e.preventDefault(); const c = cell(), to = c + d[0] + d[1] * w; if (m.open.has(`${c}-${to}`)) pull(...xy(to)); };
      root.querySelector('#q-way').onclick = () => { help.setAttribute('d', `M${x} ${y}L` + route(m, cell(), end).map(i => xy(i)).join('L')); help.classList.remove('on'); void svg.clientWidth; help.classList.add('on'); };
      draw();
    },
  };
}

/* ---------- Nokta birleştirme ---------- */
const wheel = x => C(x, 222, 34, '#2b2840') + C(x, 222, 15, '#ffd12e');
/* [İngilizcesi, Türkçesi, renk, noktalar, bitince beliren ayrıntılar]; tuval 400x300 */
const SHAPES = [
  ['car', 'araba', '#e5313f', [[36, 222], [40, 160], [105, 148], [150, 80], [262, 80], [308, 148], [368, 164], [368, 222]], () => P('M128 146L162 96H200V146Z', '#d9f3ff') + P('M214 96H252L286 146H214Z', '#d9f3ff') + wheel(112) + wheel(292)],
  ['house', 'ev', '#ffb81f', [[95, 272], [95, 140], [42, 140], [200, 28], [358, 140], [305, 140], [305, 272]], () => P('M42 140L200 28L358 140Z', '#c93a2b') + R(172, 188, 56, 84, '#7a4f2c', 6) + R(114, 168, 40, 40, '#d9f3ff', 5) + R(246, 168, 40, 40, '#d9f3ff', 5)],
  ['sailboat', 'yelkenli', '#2779ee', [[45, 205], [185, 205], [185, 35], [300, 205], [358, 205], [300, 272], [105, 272]], () => P('M185 35L300 205H185Z', '#fff', 'stroke="#241a45" stroke-width="5" stroke-linejoin="round"') + [130, 200, 270].map(x => C(x, 238, 13, '#ffd12e')).join('')],
  ['star', 'yıldız', '#ffc21f', Array.from({ length: 10 }, (_, i) => { const a = Math.PI * i / 5 - Math.PI / 2, r = i % 2 ? 62 : 136; return [Math.round(200 + r * Math.cos(a)), Math.round(158 + r * Math.sin(a))]; }), () => eyes(200, 148, 24, 10) + L('M182 178Q200 196 218 178', '#a65c00', 7)],
  ['fish', 'balık', '#ff8a2b', [[345, 150], [285, 216], [200, 238], [118, 180], [46, 230], [66, 150], [46, 70], [118, 120], [200, 62], [285, 84]], () => P('M198 64Q236 150 198 236L160 210Q186 150 160 92Z', '#fff') + C(290, 130, 13, '#241a45') + C(294, 126, 4, '#fff') + L('M306 172Q318 176 326 166', '#a63c2a', 6)],
  ['rocket', 'roket', '#8a50c9', [[200, 22], [246, 82], [252, 168], [312, 240], [242, 226], [200, 278], [158, 226], [88, 240], [148, 168], [154, 82]], () => P('M158 226L200 278L242 226Z', '#ffb81f') + C(200, 122, 28, '#fff') + C(200, 122, 19, '#5fd0ff')],
  ['heart', 'kalp', '#ff5d7a', [[200, 274], [112, 200], [56, 126], [72, 58], [136, 34], [200, 84], [264, 34], [328, 58], [344, 126], [288, 200]], () => eyes(200, 134, 34, 11) + L('M176 168Q200 192 224 168', '#fff', 8)],
  ['tree', 'ağaç', '#3dae4c', [[200, 20], [292, 108], [238, 108], [326, 206], [228, 206], [228, 274], [172, 274], [172, 206], [74, 206], [162, 108], [108, 108]], () => R(172, 206, 56, 68, '#8a5a34') + [[200, 78], [170, 160], [240, 170]].map(([x, y]) => C(x, y, 11, '#e5313f')).join('')],
  ['truck', 'kamyon', '#3dae4c', [[32, 222], [32, 66], [236, 66], [236, 112], [312, 112], [368, 166], [368, 222]], () => P('M252 126H306L342 166H252Z', '#d9f3ff') + R(54, 88, 160, 100, '#fff', 8) + star(134, 138, 36, '#ffc21f') + wheel(100) + wheel(300)],
  ['cat', 'kedi', '#8d94ab', [[70, 150], [76, 36], [146, 82], [254, 82], [324, 36], [330, 150], [290, 236], [200, 272], [110, 236]], () => eyes(200, 142, 46, 15) + P('M186 180H214L200 196Z', '#ff8fa6') + L('M200 196Q196 214 178 212M200 196Q204 214 222 212M120 184L70 174M120 198L72 206M280 184L330 174M280 198L328 206', '#241a45', 5)],
  ['crown', 'taç', '#ffc21f', [[72, 256], [44, 86], [126, 160], [200, 44], [274, 160], [356, 86], [328, 256]], () => R(72, 214, 256, 22, '#e08a00') + C(200, 176, 17, '#e5313f') + C(122, 190, 12, '#2779ee') + C(278, 190, 12, '#2779ee')],
];
const nextShape = deck(SHAPES);
function dots(abc) {
  const [en, tr, hue, pts, more] = nextShape(), name = n => abc ? String.fromCharCode(65 + n) : String(n + 1), read = n => abc ? [`Letter ${name(n)}.`] : both(NUMBERS[n + 1], name(n));
  /* Numara, şeklin dışında kalan tarafa yazılır (noktalar saat yönünde dizili) */
  const out = i => { const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / d, (a[0] - b[0]) / d]; }, n = pts.length, p = pts[i], u = unit(pts[(i + n - 1) % n], p), v = unit(p, pts[(i + 1) % n]), x = u[0] + v[0], y = u[1] + v[1], d = Math.hypot(x, y) || 1; return [p[0] + x / d * 27, p[1] + y / d * 25]; };
  const line = pts.map(p => p.join(' ')).join('L');
  return {
    text: 'Connect the dots', tr: abc ? 'Harfleri sırayla birleştir.' : 'Noktaları sırayla birleştir.', say: both('Connect the dots.', `${abc ? 'Harfleri' : 'Noktaları'} sırayla birleştir. ${name(0)} ile başla.`),
    yes: `Bu bir ${tr}!`, done: both(`It is a ${en}!`, `Bu bir ${tr}!`),
    board: `<svg class="dots" viewBox="-22 -34 444 366" tabindex="0" role="application" aria-label="Nokta birleştirme. Enter tuşu sıradaki noktaya gider."><g class="full"><path d="M${line}Z" fill="${hue}"/>${more()}</g><path class="ink" fill="none"/>${pts.map(([x, y], i) => { const [a, b] = out(i); return `<g class="pt" data-p="${i}"><circle cx="${x}" cy="${y}" r="9"/><text x="${a}" y="${b}">${name(i)}</text></g>`; }).join('')}</svg>`,
    play(root, api) {
      const svg = root.querySelector('.dots'), ink = root.querySelector('.ink'), el = [...root.querySelectorAll('.pt')]; let n = 0, on = false, over = false, bad = -1;
      const draw = q => { const l = pts.slice(0, n); if (q && n) l.push(q); ink.setAttribute('d', l.length ? 'M' + l.map(p => p.join(' ')).join('L') + (over ? 'Z' : '') : ''); el.forEach((g, i) => { g.classList.toggle('ok', i < n); g.classList.toggle('next', i === n); }); };
      const hit = () => { n++; bad = -1; if (n === pts.length) { over = true; draw(); svg.classList.add('done'); api.win(); return; } Sound.tone('place'); Sound.say(...read(n - 1)); api.msg(`Şimdi ${name(n)}.`); };
      const feel = q => { while (!over && Math.hypot(pts[n][0] - q[0], pts[n][1] - q[1]) < 25) hit(); draw(over ? null : q); };
      svg.onpointerdown = e => {
        if (over) return; e.preventDefault(); svg.setPointerCapture(e.pointerId); on = true; const q = at(svg, e), was = n; feel(q); if (n > was || over) return;
        const i = pts.findIndex((p, i) => i > n && Math.hypot(p[0] - q[0], p[1] - q[1]) < 25); if (i >= 0 && i !== bad) { bad = i; api.miss(`Sırada ${name(n)} var.`); Sound.say([`Sırada ${name(n)} var.`, 'tr']); }
      };
      svg.onpointermove = e => { if (on && !over) feel(at(svg, e)); }; svg.onpointerup = svg.onpointercancel = () => { on = false; if (!over) draw(); };
      svg.onkeydown = e => { if (e.key === 'Enter' && !over) { e.preventDefault(); hit(); draw(); } };
      draw();
    },
  };
}
Lessons.GAMES.labirent = ['lines', 'Labirent ve noktalar', '', '', () => rounds([['yol', 'Labirent', 3], ['zor', 'Zor labirent', 3], ['nokta', '1 2 3 noktalar', 3], ['harf', 'ABC noktalar', 3]], 'lineKind',
  (k, i) => k === 'nokta' || k === 'harf' ? dots(k === 'harf') : maze(k === 'zor', i), (k, n) => k === 'nokta' || k === 'harf' ? `${n} resmi noktalardan sen çizdin.` : `${n} labirentin de yolunu buldun.`)];
}
