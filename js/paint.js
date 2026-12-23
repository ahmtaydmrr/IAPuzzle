/* Boyama: dokunarak doldurma, fırça, sayıyla boyama. Biten resim yapboza dönüşebilir.
   Her sayfa: r = boyanacak bölgeler [yol, önerilen renk], deco = üstteki sabit çizgiler. */
{
const $ = s => document.querySelector(s), D = Store.data;
const INK = '#241a45';
/* [anahtar, renk, İngilizcesi, Türkçesi] */
const COLORS = [['r', '#e5313f', 'red', 'kırmızı'], ['o', '#ff8f1f', 'orange', 'turuncu'], ['y', '#ffd12e', 'yellow', 'sarı'], ['g', '#3dae4c', 'green', 'yeşil'], ['s', '#7fd0f5', 'light blue', 'açık mavi'], ['b', '#2779ee', 'blue', 'mavi'],
  ['p', '#8a50c9', 'purple', 'mor'], ['k', '#ff8fb8', 'pink', 'pembe'], ['n', '#9a6237', 'brown', 'kahverengi'], ['a', '#a7aebf', 'gray', 'gri'], ['x', '#3a3a48', 'black', 'siyah'], ['w', '#ffffff', 'white', 'beyaz']];
const hex = Object.fromEntries(COLORS.map(c => [c[0], c[1]]));

const c = (x, y, r, q = r) => `M${x - r} ${y}a${r} ${q} 0 1 0 ${2 * r} 0a${r} ${q} 0 1 0 ${-2 * r} 0Z`;
const q4 = (x, y, w, h) => `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;
const n1 = v => Math.round(v * 10) / 10;
/* Mutlak koordinatlı yolu büyütüp taşır */
const at = (d, k, x, y, flip = 1) => d.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g, (_, a, b) => `${n1(x + flip * k * a)} ${n1(y + k * b)}`);
const mir = d => at(d, 1, 800, 0, -1);
const cloud = (x, y, s) => at('M-80 30 Q-104 30 -104 8 Q-104 -16 -76 -16 Q-66 -52 -26 -48 Q0 -74 34 -52 Q62 -52 66 -22 Q100 -22 100 6 Q100 30 76 30Z', s, x, y);
const star = (x, y, r) => Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? r * .45 : r; return (i ? 'L' : 'M') + n1(x + k * Math.cos(a)) + ' ' + n1(y + k * Math.sin(a)); }).join('') + 'Z';
const petals = (x, y, r) => Array.from({ length: 5 }, (_, i) => c(n1(x + r * 1.05 * Math.cos(i * 1.2566 - 1.57)), n1(y + r * 1.05 * Math.sin(i * 1.2566 - 1.57)), n1(r * .66))).join('');
const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="none"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .35}" fill="#fff" stroke="none"/>`;
const line = (d, w = 7) => `<path d="${d}" fill="none" stroke-width="${w}"/>`;

const PAGES = [
  { id: 'car', word: 'race car', r: [[q4(0, 0, 800, 470), 's'], [c(110, 104, 62), 'y'], [cloud(330, 100, 1), 'w'], ['M0 470L800 470L800 600L0 600Z', 'a'], [q4(40, 528, 130, 24) + q4(330, 528, 130, 24) + q4(620, 528, 130, 24), 'w'],
    ['M130 300L156 300L156 384L130 384Z', 'x'], ['M92 262L240 262Q252 284 236 304L92 304Z', 'y'], ['M112 452L112 396Q114 370 152 360L226 346Q286 280 384 280Q466 284 520 346L636 372Q700 388 706 430L706 452Z', 'r'], ['M268 344Q314 298 384 296L384 344ZM402 296Q460 300 498 344L402 344Z', 'b'],
    ['M650 398Q560 360 456 366Q506 376 512 384Q420 370 320 388Q380 396 396 404Q330 402 262 420L690 420Q690 404 650 398Z', 'o'], [c(396, 392, 33), 'w'], [c(232, 446, 62) + c(566, 446, 62), 'x'], [c(232, 446, 32) + c(566, 446, 32), 'y'],
    [q4(668, 90, 100, 70), 'r']], deco: line('M668 90L668 300', 9) },
  { id: 'truck', word: 'fire truck', r: [[q4(0, 0, 800, 490), 's'], [cloud(180, 96, .9), 'w'], [c(690, 90, 54), 'y'], [q4(0, 490, 800, 110), 'a'], [q4(40, 536, 120, 22) + q4(340, 536, 120, 22) + q4(640, 536, 120, 22), 'y'],
    ['M96 206L520 170L522 196L98 232Z', 'w'], [q4(90, 270, 430, 196), 'r'], [q4(116, 296, 112, 76) + q4(250, 296, 112, 76) + q4(384, 296, 112, 76), 'a'], [q4(90, 394, 430, 30), 'y'], ['M520 466L520 246L650 246Q664 246 672 262L716 366L716 466Z', 'r'], ['M546 274L642 274L678 360L546 360Z', 'b'], [q4(560, 206, 76, 40), 'o'],
    [c(226, 470, 58) + c(610, 470, 58), 'x'], [c(226, 470, 28) + c(610, 470, 28), 'w']], deco: line('M150 202L152 228M220 196L222 222M290 190L292 216M360 184L362 210M430 178L432 204M150 230L150 270M460 200L460 270') },
  { id: 'dino', word: 'dinosaur', r: [[q4(0, 0, 800, 460), 's'], [c(110, 100, 58), 'y'], ['M470 460L596 190L690 190L820 460Z', 'n'], ['M590 200Q600 180 694 188L712 250Q700 300 680 250Q664 340 644 262Q620 300 612 240Q596 250 590 200Z', 'r'], ['M0 460Q400 430 800 460L800 600L0 600Z', 'y'],
    [at('M-60 520Q-140 520 -150 440Q-100 490 -40 470Z', 1.55, 330, -322), 'g'], [at('M-64 456L-78 424L-40 436ZM-34 434L-36 402L-4 422ZM-4 424L6 390L26 414ZM28 404L14 372L42 376ZM40 360L22 336L56 332Z', 1.55, 330, -322), 'o'],
    [at('M-70 556L-66 480Q-56 420 14 424Q36 420 40 380Q34 350 48 334Q70 316 108 328Q136 340 130 368Q120 386 86 386Q90 460 64 500L66 556L30 556L26 516L-28 516L-34 556Z', 1.55, 330, -322), 'g'], [at('M80 396Q84 456 60 490Q30 494 32 456Q56 434 60 392Z', 1.55, 330, -322), 'k'], ['M436 316Q500 312 528 342Q534 366 508 362Q480 350 440 356Q424 336 436 316Z', 'g'],
    ['M590 556Q590 470 640 470Q690 470 690 556Q640 580 590 556Z', 'w'], [c(626, 510, 13) + c(658, 540, 13) + c(652, 496, 9), 'p']], deco: eye(464, 216, 14) + line('M478 252Q508 256 524 238') },
  { id: 'cat', word: 'cat', r: [[q4(0, 0, 800, 450), 'k'], [q4(60, 50, 170, 190), 's'], [c(145, 120, 36), 'y'], [q4(0, 450, 800, 150), 'n'], [c(400, 536, 330, 46), 'b'], ['M520 520Q680 540 690 420Q694 360 650 350Q628 376 650 410Q650 470 520 460Z', 'o'],
    ['M282 540Q250 380 400 370Q550 380 518 540Z', 'o'], ['M340 540Q330 430 400 424Q470 430 460 540Z', 'w'], [at('M-58 -10L-54 -70L-20 -46L20 -46L54 -70L58 -10Q62 58 0 60Q-62 58 -58 -10Z', 2.55, 400, 250), 'o'], [at('M-46 -54L-28 -42L-46 -28ZM46 -54L28 -42L46 -28Z', 2.55, 400, 250), 'r'], [c(400, 326, 62, 44), 'w'], ['M380 300L420 300L400 324Z', 'r'],
    [c(130, 520, 46), 'p']], deco: eye(338, 246, 20) + eye(462, 246, 20) + line('M400 324Q384 356 358 344M400 324Q416 356 442 344') + line('M330 320L240 306M330 338L244 348M470 320L560 306M470 338L556 348', 5) + line('M400 136L400 180M366 142L370 172M434 142L430 172') + line('M94 500Q130 540 172 506M90 528Q130 560 166 540M176 522Q230 560 270 556', 5) + line('M145 50L145 240M60 145L230 145', 6) },
  { id: 'butterfly', word: 'butterfly', r: [[q4(0, 0, 800, 480), 's'], [c(96, 92, 54), 'y'], [cloud(690, 90, .8), 'w'], ['M0 480Q400 440 800 480L800 600L0 600Z', 'g'],
    ['M392 270Q260 40 140 110Q70 210 170 290Q270 336 392 300Z', 'p'], [mir('M392 270Q260 40 140 110Q70 210 170 290Q270 336 392 300Z'), 'p'], ['M392 304Q280 320 220 390Q214 480 294 474Q370 436 392 330Z', 'o'], [mir('M392 304Q280 320 220 390Q214 480 294 474Q370 436 392 330Z'), 'o'],
    [c(196, 186, 42) + c(604, 186, 42), 'y'], [c(290, 226, 30) + c(510, 226, 30), 'k'], [c(286, 408, 32) + c(514, 408, 32), 'r'], [c(400, 300, 25, 120), 'n'], [petals(110, 500, 32), 'r'], [petals(690, 510, 32), 'k'], [petals(400, 540, 26), 'w'], [c(110, 500, 18) + c(690, 510, 18) + c(400, 540, 15), 'y']],
    deco: line('M392 186Q380 120 344 104M408 186Q420 120 456 104') + `<circle cx="342" cy="102" r="9" fill="${INK}"/><circle cx="458" cy="102" r="9" fill="${INK}"/>` + eye(391, 214, 6) + eye(410, 214, 6) + line('M110 534L110 600M690 544L690 600M377 280L423 280M376 320L424 320M380 360L420 360', 6) },
  { id: 'fish', word: 'fish', r: [[q4(0, 0, 800, 560), 's'], ['M0 500Q200 460 420 500Q620 530 800 490L800 600L0 600Z', 'y'], ['M80 520Q40 440 80 370Q120 300 80 220Q140 290 118 380Q96 450 126 520Z', 'g'], ['M700 510Q660 440 700 380Q736 330 704 260Q764 330 740 400Q720 450 746 510Z', 'g'],
    ['M260 270L130 160L160 270L130 390Z', 'r'], ['M350 170Q420 60 520 180Z', 'r'], [c(410, 270, 190, 126), 'o'], ['M360 149Q400 270 360 391L430 395Q470 270 430 145Z', 'w'], ['M270 188Q310 270 270 352L316 378Q350 270 316 162Z', 'w'], ['M440 300Q500 330 480 380Q430 370 410 326Z', 'y'], [c(520, 236, 32), 'w'],
    [c(660, 190, 28) + c(700, 120, 20) + c(646, 92, 14), 'b'], [star(240, 528, 48), 'r'], ['M560 560Q560 490 620 490Q680 490 680 560Q620 580 560 560Z', 'k']], deco: eye(526, 238, 16) + line('M584 296Q556 318 534 302') + line('M620 492L620 566M592 498L602 564M648 498L638 564', 5) },
  { id: 'house', word: 'house', r: [[q4(0, 0, 800, 430), 's'], [c(110, 100, 60), 'y'], [cloud(640, 90, .9), 'w'], ['M0 430Q400 390 800 430L800 600L0 600Z', 'g'], [q4(470, 130, 50, 110), 'n'], [q4(250, 280, 300, 210), 'o'], ['M400 110L600 284L200 284Z', 'r'], [q4(360, 370, 80, 120), 'n'], [q4(278, 320, 60, 60) + q4(462, 320, 60, 60), 'y'], [c(400, 218, 32), 's'],
    ['M360 490L440 490Q470 550 560 600L300 600Q360 550 360 490Z', 'y'], [q4(666, 330, 36, 160), 'n'], [c(640, 300, 56) + c(726, 300, 56), 'g'], [c(684, 238, 66), 'g'], [petals(120, 470, 28), 'k'], [petals(210, 540, 26), 'p'], [c(120, 470, 16) + c(210, 540, 15), 'y']], deco: line('M308 320L308 380M278 350L338 350M492 320L492 380M462 350L522 350M400 186L400 250M368 218L432 218', 6) + eye(426, 434, 6) + line('M120 500L120 560M210 568L210 600', 6) },
  { id: 'rocket', word: 'rocket', r: [[q4(0, 0, 800, 600), 'b'], [c(130, 460, 100), 'o'], [c(100, 430, 20) + c(166, 490, 26) + c(150, 410, 13), 'r'], ['M30 500Q-20 540 40 540Q200 520 270 420Q290 370 226 420Q220 460 130 490Q60 510 30 500Z', 'y'], [c(670, 130, 72), 'a'], [c(650, 110, 16) + c(700, 146, 20) + c(652, 164, 11), 'w'], [star(130, 120, 44) + star(270, 230, 28) + star(560, 330, 30) + star(690, 450, 44) + star(250, 70, 22), 'y'],
    ['M368 470Q340 520 400 590Q460 520 432 470Z', 'o'], ['M340 380L260 470L346 456ZM460 380L540 470L454 456Z', 'r'], ['M400 50Q510 170 476 460L324 460Q290 170 400 50Z', 'w'], ['M400 50Q460 114 478 190L322 190Q340 114 400 50Z', 'r'], [q4(322, 412, 156, 48), 'p'], [c(400, 282, 58), 'n'], [c(400, 282, 28), 's']], deco: '' },
  { id: 'blank', word: 'my drawing', tr: 'benim resmim', free: true, r: [[q4(0, 0, 800, 600), 'w']], deco: '' },
];
const pageTr = p => p.tr || WORDS[p.word][0];
const stateOf = key => D.paint[key] ||= { f: {}, s: [] };

/* Çizgiler üst üste binen bölgelerin altından görünmesin diye resim, bölge bölge sırayla dizilir */
const layered = (p, st) => `<g stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${p.r.map(([d], i) => `<path data-r="${i}" d="${d}" fill="${hex[st.f[i]] || '#ffffff'}"/>`).join('')}</g>`;
const picture = (p, st, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" ${extra}>${layered(p, st)}<g class="strokes" fill="none" stroke-linecap="round" stroke-linejoin="round" pointer-events="none">${st.s.map(([k, w, d]) => `<path d="${d}" stroke="${hex[k] || '#fff'}" stroke-width="${w}"/>`).join('')}</g><g class="deco" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pointer-events="none">${p.deco}</g><g class="nums" pointer-events="none"></g></svg>`;
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}"/></svg>`;

function gallery() {
  $('#gallery').innerHTML = PAGES.map(p => `<button data-page="${p.id}">${picture(p, D.paint[p.id] || { f: {}, s: [] }, 'aria-hidden="true"')}<b lang="en">${p.word}</b><span>${pageTr(p)}</span></button>`).join('');
  $('#gallery').onclick = e => { const b = e.target.closest('[data-page]'); if (b) location.hash = 'boya-' + b.dataset.page; };
}

/* Sayıların yeri: her bölgenin görünen kısmında kenarlara en uzak, eşitlikte en ortadaki nokta */
function spots(svg, p) {
  const S = 8, W = 800 / S, H = 600 / S, top = new Int8Array(W * H).fill(-1), el = [...svg.querySelectorAll('[data-r]')], q = svg.createSVGPoint();
  const box = el.map(e => e.getBBox());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { q.x = x * S + S / 2; q.y = y * S + S / 2; for (let i = el.length - 1; i >= 0; i--) { const b = box[i]; if (q.x >= b.x && q.x <= b.x + b.width && q.y >= b.y && q.y <= b.y + b.height && el[i].isPointInFill(q)) { top[y * W + x] = i; break; } } }
  const best = p.r.map(() => null), get = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -2 : top[y * W + x];
  const run = (x, y, dx, dy, i) => { let n = 0; while (get(x + dx * (n + 1), y + dy * (n + 1)) === i) n++; return n; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = get(x, y); if (i < 0) continue; let d = 1;
    for (; d < 9; d++) { let ok = true; for (let k = -d; k <= d && ok; k++) if (get(x + k, y - d) !== i || get(x + k, y + d) !== i || get(x - d, y + k) !== i || get(x + d, y + k) !== i) ok = false; if (!ok) break; }
    if (best[i] && d < best[i][2]) continue;
    const mid = Math.min(run(x, y, 1, 0, i), run(x, y, -1, 0, i)) + Math.min(run(x, y, 0, 1, i), run(x, y, 0, -1, i));
    if (!best[i] || d > best[i][2] || mid > best[i][3]) best[i] = [x * S + S / 2, y * S + S / 2, d, mid];
  }
  return best;
}

function open(id) {
  const p = PAGES.find(q => q.id === id); if (!p) return false;
  let mode = p.free ? 'free' : D.paintMode === 'num' ? 'num' : 'free', tool = p.free ? 'brush' : 'fill', color = 'r', undo = [];
  const used = COLORS.filter(k => p.r.some(r => r[1] === k[0])).map(k => k[0]);
  const build = () => {
    const num = mode === 'num', st = stateOf(num ? id + '-num' : id), pal = num ? COLORS.filter(k => used.includes(k[0])) : COLORS; if (num && !used.includes(color)) color = used[0]; if (num) tool = 'fill'; undo = [];
    $('#paint-title').innerHTML = `<b lang="en">${p.word}</b><small>${pageTr(p)}</small>`;
    $('#paper').innerHTML = picture(p, st, `id="art" role="img" aria-label="${pageTr(p)} boyama sayfası"`);
    $('#paint-tools').innerHTML = (p.free ? '' : `<div class="chipsel" role="group" aria-label="Boyama türü"><button data-mode="free" aria-pressed="${!num}">Serbest</button><button data-mode="num" aria-pressed="${num}">Sayıyla boya</button></div>`)
      + `<div class="tools">${num ? '' : `${p.free ? '' : `<button data-tool="fill" aria-label="Dokunarak boya" aria-pressed="${tool === 'fill'}">${ic('bucket')}</button>`}<button data-tool="brush" aria-label="Fırça" aria-pressed="${tool === 'brush'}">${ic('brush')}</button>`}<button id="p-undo" aria-label="Geri al">${ic('undo')}</button><button id="p-clear" aria-label="Baştan başla">${ic('trash')}</button></div>`;
    $('#palette').innerHTML = pal.map(([k, h, en, tr], i) => `<button data-c="${k}" style="--h:${h}" aria-pressed="${k === color}" aria-label="${num ? i + 1 + ': ' : ''}${en}, ${tr}" class="${'ywsk'.includes(k) ? 'lt' : ''}">${num ? i + 1 : ''}</button>`).join('');
    const name = COLORS.find(k => k[0] === color); $('#color-name').innerHTML = `<b lang="en">${name[2]}</b> ${name[3]}`;
    $('#to-puzzle').hidden = num && Object.keys(st.f).length < p.r.length;

    const art = $('#art'), region = i => art.querySelector(`[data-r="${i}"]`), save = () => Store.save({});
    const marks = num ? spots(art, p) : null;
    const numbers = () => { if (num) art.querySelector('.nums').innerHTML = p.r.map(([, k], i) => { const m = marks[i]; if (!m || st.f[i]) return ''; const z = Math.max(24, Math.min(46, m[2] * 11)); return `<text x="${m[0]}" y="${m[1]}" font-size="${z}" text-anchor="middle" dominant-baseline="central" font-weight="800" font-family="'Baloo 2',sans-serif" fill="${INK}" stroke="#fff" stroke-width="5" paint-order="stroke">${pal.findIndex(q => q[0] === k) + 1}</text>`; }).join(''); };
    numbers();
    $('#paint-tools').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.mode) { mode = b.dataset.mode; Store.save({ paintMode: mode }); return build(); }
      if (b.dataset.tool) { tool = b.dataset.tool; for (const t of $('#paint-tools').querySelectorAll('[data-tool]')) t.setAttribute('aria-pressed', t === b); return; }
      if (b.id === 'p-undo') { const u = undo.pop(); if (!u) return; if (u.s) { st.s.pop(); art.querySelector('.strokes').lastElementChild?.remove(); } else { if (u.was) st.f[u.i] = u.was; else delete st.f[u.i]; region(u.i).setAttribute('fill', hex[u.was] || '#ffffff'); numbers(); } save(); }
      if (b.id === 'p-clear') App.ask('Baştan başlayalım mı?', 'Bu sayfadaki boyalar silinir.', 'Baştan başla', () => { st.f = {}; st.s = []; save(); build(); });
    };
    $('#palette').onclick = e => {
      const b = e.target.closest('[data-c]'); if (!b) return; color = b.dataset.c; const k = COLORS.find(q => q[0] === color);
      for (const o of $('#palette').children) o.setAttribute('aria-pressed', o === b); $('#color-name').innerHTML = `<b lang="en">${k[2]}</b> ${k[3]}`; Sound.say(num ? `${NUMBERS[+b.textContent]}. ${k[2]}` : k[2], [num ? `${b.textContent}. ${k[3]}` : k[3], 'tr']);
    };
    const fill = i => {
      const want = p.r[i][1];
      if (num) {
        if (st.f[i]) return;
        if (want !== color) { const k = COLORS.find(q => q[0] === want); Sound.tone('no'); $('#color-name').innerHTML = `Burası ${pal.indexOf(k) + 1} numara: <b lang="en">${k[2]}</b> ${k[3]}`; Sound.say(`${NUMBERS[pal.indexOf(k) + 1]}. ${k[2]}`, [`Burası ${pal.indexOf(k) + 1} numara. ${k[3]}.`, 'tr']); return; }
      }
      if (st.f[i] === color) return;
      undo.push({ i, was: st.f[i] }); st.f[i] = color; region(i).setAttribute('fill', hex[color]); numbers(); save(); Sound.tone('place');
      if (num && Object.keys(st.f).length === p.r.length) { $('#to-puzzle').hidden = false; Quest.hit('boyama'); App.confetti(); Sound.tone('win'); Sound.say([Kid.call('Aferin'), 'tr'], `${p.word}.`, [pageTr(p), 'tr']); $('#color-name').textContent = `${Kid.call('Aferin')} Resmi bitirdin.`; }
    };
    let live = null, last;
    const pos = e => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(art.getScreenCTM().inverse()); return [Math.round(q.x), Math.round(q.y)]; };
    art.onpointerdown = e => {
      if (e.button || live) return; e.preventDefault();
      if (tool === 'fill') { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-r]'); if (t) fill(+t.dataset.r); return; }
      art.setPointerCapture(e.pointerId); last = pos(e); live = document.createElementNS('http://www.w3.org/2000/svg', 'path'); live.dataset.id = e.pointerId; live.setAttribute('d', `M${last[0]} ${last[1]}L${last[0]} ${last[1] + 1}`); live.setAttribute('stroke', hex[color]); live.setAttribute('stroke-width', 22); art.querySelector('.strokes').append(live);
    };
    art.onpointermove = e => { if (!live || +live.dataset.id !== e.pointerId) return; const q = pos(e); if (Math.hypot(q[0] - last[0], q[1] - last[1]) < 5) return; last = q; live.setAttribute('d', live.getAttribute('d') + `L${q[0]} ${q[1]}`); };
    art.onpointerup = art.onpointercancel = e => { if (!live || +live.dataset.id !== e.pointerId) return; st.s.push([color, 22, live.getAttribute('d')]); undo.push({ s: 1 }); live = null; save(); };
    $('#to-puzzle').onclick = () => {
      const img = new Image(), url = URL.createObjectURL(new Blob([picture(p, st, 'width="1200" height="900"')], { type: 'image/svg+xml' }));
      img.onload = () => { const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 900; cv.getContext('2d').drawImage(img, 0, 0, 1200, 900); URL.revokeObjectURL(url); App.addMine({ word: p.word, tr: pageTr(p), src: cv.toDataURL('image/jpeg', .88), note: 'Bu resmi sen boyadın!' }); };
      img.src = url;
    };
  };
  build(); return true;
}
globalThis.Paint = { PAGES, COLORS, gallery, open, picture };
}
