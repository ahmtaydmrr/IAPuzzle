/* Harf ve sayı oyunları: parmakla çizme, harf oyunu, sayı oyunu */
{
const $ = s => document.querySelector(s), box = () => $('#lesson');
const D = Store.data, rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const TRNUM = 'sıfır bir iki üç dört beş altı yedi sekiz dokuz on'.split(' ');
const thingSvg = (k, cls = '') => `<svg class="it ${cls}" viewBox="-90 -100 180 200" aria-hidden="true">${THINGS[k]()}</svg>`;
const glyphSvg = (t, cls = '') => `<svg class="gl ${cls}" viewBox="0 -32 ${t.length * 92 + 8} 172" aria-hidden="true">${glyphs(t, t.length * 46 + 4, 0, 100, 'currentColor', 15)}</svg>`;
const say = i => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${i}"/></svg>`;

/* Türkçe alfabe: harf -> [kelime, resmin adı, resimdeki nesne]; resimler var olan sahnelerden kesilir */
const TRABC = { A: ['ay', 'owl', 'moon'], B: ['baykuş', 'owl'], C: ['cam', 'recycling', 'glass'], 'Ç': ['çiçek', 'rainbow', 'flower'], D: ['dinozor', 'volcano', 'dinosaur'], E: ['ev', 'rainbow', 'house'], F: ['fil', 'elephant'], G: ['güneş', 'island', 'sun'], 'Ğ': ['dağ', 'mountain'], H: ['havlu', 'wash-hands', 'towel'], I: ['ışık', 'traffic-light', 'red'], 'İ': ['itfaiye', 'fire-truck'], J: ['jöle', 'letters-i', 'jelly'], K: ['kelebek', 'fox', 'butterfly'], L: ['lav', 'volcano', 'lava'], M: ['muz', 'fruit', 'banana'], N: ['nota', 'letters-m', 'note'], O: ['otobüs', 'traffic-light', 'bus'], 'Ö': ['ördek', 'wash-hands', 'duck'], P: ['penguen', 'penguin'], R: ['roket', 'planets', 'rocket'], S: ['sabun', 'wash-hands', 'soap'], 'Ş': ['şemsiye', 'letters-u', 'umbrella'], T: ['tilki', 'fox'], U: ['uçurtma', 'letters-i', 'kite'], 'Ü': ['üzüm', 'fruit', 'grapes'], V: ['volkan', 'volcano'], Y: ['yunus', 'island', 'dolphin'], Z: ['zebra', 'letters-u', 'zebra'] };
const pic = L => { const [, id, spot] = TRABC[L], s = SCENES.find(q => q.id === id); return App.crop(s, spot && s.spots.find(q => q[0] === spot)); };
const small = (L, set) => set === 'tr' ? L.toLocaleLowerCase('tr') : L.toLowerCase();
let alive = 0;

/* ---------- Parmakla çiz ---------- */
function points(d) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const n = p.getTotalLength(), k = Math.max(1, Math.round(n / 3));
  return Array.from({ length: k + 1 }, (_, i) => { const q = p.getPointAtLength(n * i / k); return [q.x, q.y]; });
}
const nameLetters = () => Kid.name.split(/[\s-]+/).flatMap(w => [...w]).map(c => STROKES[c] ? c : c.normalize('NFD')[0]).filter(c => STROKES[c]);
function trace(set) {
  const me = ++alive, digits = set === 'num', own = set === 'ad', list = digits ? [...'1234567890'] : own ? nameLetters() : Object.keys(set === 'tr' ? TRABC : ABC);
  if (!list.length) { box().innerHTML = `<div class="quizbox won"><h2>Adın ne?</h2><p>Adını söyle, harflerini birlikte yazalım.</p><button class="big" id="q-name">Adımı gir</button></div>`; $('#q-name').onclick = () => App.askName(() => trace('ad')); return; }
  const key = L => `${set}:${L}`, mine = new Set(), done = i => own ? mine.has(i) : D.traced.includes(key(list[i])); let I = Math.max(0, list.findIndex((_, i) => !done(i))), L = list[I], low = false;
  const name = () => own ? [[`${L}.`, 'tr']] : digits ? [[NUMBERS[+L], 'en'], [TRNUM[+L], 'tr']] : set === 'tr' ? [[`${L} harfi. ${TRABC[L][0]}.`, 'tr']] : [[`Letter ${L}. ${ABC[L]}.`, 'en'], [WORDS[ABC[L]][0], 'tr']];
  const start = () => {
    if (me !== alive) return; const ch = low ? small(L, set) : L, strokes = STROKES[ch].split('|').map(d => ({ d, p: points(d) })); let si = 0, at = 0, last = null, over = false;
    box().innerHTML = `${digits || own ? '' : `<div class="chipsel" role="group" aria-label="Alfabe"><button data-set="en" aria-pressed="${set === 'en'}">İngilizce ABC</button><button data-set="tr" aria-pressed="${set === 'tr'}">Türkçe ABC</button><button data-low aria-pressed="${low}">Küçük harf</button></div>`}
      <div class="trace"><div class="sheet"><svg id="pad" viewBox="-24 -36 128 178" role="img" aria-label="${ch} çizme alanı"><path class="rule" d="M-24 0H104M-24 100H104"/><path class="rule mid" d="M-24 45H104"/>${strokes.map(s => `<path class="bed" d="${s.d}"/>`).join('')}${strokes.map(s => `<path class="ink" d="${s.d}"/>`).join('')}<g id="dot"><circle r="9.5"/><path d="M-3 -4.5L4.5 0L-3 4.5z"/></g></svg></div>
      <div class="side"><div class="now"><button class="say" id="say-now" aria-label="Dinle">${say('say')}</button><div id="t-word"></div></div><p id="msg" role="status">Sarı noktadan başla, yolu parmağınla izle.</p><div class="row"><button class="big" id="t-next">Sıradaki</button><button class="big alt" id="t-again">Yeniden</button></div></div></div>
      <div class="letters">${list.map((l, i) => `<button data-l="${i}" class="${done(i) ? 'ok' : ''}" ${i === I ? 'aria-current="true"' : ''}>${l}</button>`).join('')}</div>`;
    const word = own ? `<b class="own">${list.map((l, i) => `<i class="${i === I ? 'on' : done(i) ? 'ok' : ''}">${l}</i>`).join('')}</b>` : digits ? `<b lang="en">${NUMBERS[+L]}</b><span>${TRNUM[+L]}</span><div class="things">${thingSvg('car').repeat(+L)}</div>`
      : set === 'tr' ? `<i class="thumb" style="${App.esc(pic(L))}"></i><b>${TRABC[L][0]}</b>` : `<div class="things one">${thingSvg(ABC[L])}</div><b lang="en">${ABC[L]}</b><span>${WORDS[ABC[L]][0]}</span>`;
    $('#t-word').innerHTML = word;
    const pad = $('#pad'), ink = [...pad.querySelectorAll('.ink')], dot = $('#dot');
    ink.forEach((k, i) => { const n = Math.max(1, k.getTotalLength()); k.dataset.n = n; k.style.strokeDasharray = `${n} ${n + 40}`; k.style.strokeDashoffset = n + 1; k.style.visibility = 'hidden'; });
    const draw = () => {
      if (over) return; const p = strokes[si].p, i = Math.min(at, p.length - 1), n = +ink[si].dataset.n;
      if (at) { ink[si].style.visibility = 'visible'; ink[si].style.strokeDashoffset = n * (1 - i / (p.length - 1)); }
      const q = p[Math.min(i + 2, p.length - 1)], b = p[Math.max(0, Math.min(i, p.length - 3))]; dot.setAttribute('transform', `translate(${p[i][0]} ${p[i][1]}) rotate(${Math.atan2(q[1] - b[1], q[0] - b[0]) * 180 / Math.PI})`);
    };
    const end = () => {
      over = true; dot.remove(); pad.classList.add('done'); if (own) mine.add(I); else if (!done(I)) Store.save({ traced: [...D.traced, key(L)] });
      box().querySelector(`[data-l="${I}"]`).classList.add('ok'); const all = own && mine.size === list.length; $('#msg').textContent = all ? `Adını yazdın: ${Kid.name}!` : `${Kid.call('Aferin')} Çok güzel çizdin.`; Quest.hit(Lessons.at); Sound.tone('win'); App.confetti(); Sound.say(...name(), ...(all ? [[`${Kid.call('Aferin')} Adını yazdın!`, 'tr']] : []));
    };
    const feed = (x, y) => {
      if (over) return; const p = strokes[si].p; let hit = -1;
      for (let i = at; i < Math.min(p.length, at + 7); i++) if (Math.hypot(p[i][0] - x, p[i][1] - y) < 15) hit = i;
      if (hit < 0) return; at = hit + (hit === p.length - 1 ? 0 : 1);
      draw();
      if (hit === p.length - 1) { ink[si].style.strokeDashoffset = 0; ink[si].style.visibility = 'visible'; si++; at = 0; last = null; if (si === strokes.length) end(); else { Sound.tone('place'); draw(); } }
    };
    const pos = e => { const m = pad.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [q.x, q.y]; };
    pad.onpointerdown = e => { e.preventDefault(); pad.setPointerCapture(e.pointerId); last = pos(e); feed(...last); };
    pad.onpointermove = e => { if (!last) return; const q = pos(e), n = Math.max(1, Math.ceil(Math.hypot(q[0] - last[0], q[1] - last[1]) / 4)), a = last, was = si; for (let i = 1; i <= n && si === was; i++) feed(a[0] + (q[0] - a[0]) * i / n, a[1] + (q[1] - a[1]) * i / n); if (si === was) last = q; };
    pad.onpointerup = pad.onpointercancel = () => { last = null; };
    draw(); scrollTo(0, 0);
    $('#say-now').onclick = () => Sound.say(...name());
    $('#t-again').onclick = start; $('#t-next').onclick = () => { I = (I + 1) % list.length; L = list[I]; start(); Sound.say(...name()); };
    box().querySelector('.letters').onclick = e => { const b = e.target.closest('[data-l]'); if (b) { I = +b.dataset.l; L = list[I]; start(); Sound.say(...name()); } };
    const c = box().querySelector('.chipsel'); if (c) c.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.set) { if (b.dataset.set !== set) { Store.save({ abc: b.dataset.set }); trace(b.dataset.set); } } else { low = !low; start(); } };
  };
  start();
}

/* ---------- Soru oyunları ---------- */
/* q: {text, tr, lead (İngilizcesi ya da işlem büyük yazılsın), say:[...], vis, opts:[{html, ok, say, label}], hint(), yes} */
function rounds(kinds, pref, make, end = (k, n, good) => `${n} sorunun ${good} tanesini ilk seferde bildin.`) {
  const me = ++alive; let kind = kinds.some(k => k[0] === D[pref]) ? D[pref] : kinds[0][0], i = 0, good = 0;
  const step = () => {
    if (me !== alive) return; const N = kinds.find(k => k[0] === kind)[2] || 5;
    const tabs = `<div class="chipsel" role="group" aria-label="Oyun türü">${kinds.map(([k, t]) => `<button data-k="${k}" aria-pressed="${k === kind}">${t}</button>`).join('')}</div>`;
    if (i === N) {
      box().innerHTML = `${tabs}<div class="quizbox won"><span class="stars">${[1, 2, 3].map(n => `<i class="${n === 1 || (n === 2 && good >= N * .4) || good >= N * .8 ? 'on' : ''}">${say('star')}</i>`).join('')}</span><h2>${App.esc(Kid.call('Aferin'))} <span lang="en">Well done!</span></h2><p>${end(kind, N, good)}</p><button class="big" id="q-again">Bir daha oyna</button></div>`;
      $('#q-again').onclick = () => { i = good = 0; step(); }; Sound.tone('win'); App.confetti(); Sound.say([Kid.call('Aferin'), 'tr'], 'Well done!'); Quest.hit(Lessons.at);
    } else {
      const q = make(kind, i); let miss = false, over = false; const ask = () => Sound.say(...q.say);
      box().innerHTML = `${tabs}<div class="quizbox"><p class="hint">${i + 1} / ${N}</p><div class="now"><button class="say" id="say-now" aria-label="Soruyu dinle">${say('say')}</button><div>${q.lead ? `<b lang="en">${q.text}</b><span>${q.tr}</span>` : `<b>${q.tr}</b><span lang="en">${q.text}</span>`}</div></div>${q.vis ? `<div class="vis ${q.cls || ''}">${q.vis}</div>` : ''}${q.board || `<div class="answers ${q.wide ? 'wide' : ''} ${q.grid || ''}">${q.opts.map((o, k) => `<button data-i="${k}" ${o.label ? `aria-label="${o.label}"` : ''}>${o.html}</button>`).join('')}</div>`}<p id="msg" role="status"></p>${q.count ? '<button class="big alt" id="q-count">Birlikte sayalım</button>' : ''}</div>`;
      $('#say-now').onclick = ask; if (i === 0 && Kid.name) Sound.say([`Hadi ${Kid.name}!`, 'tr'], ...q.say); else ask();
      const win = () => { over = true; if (!miss) good++; $('#msg').textContent = 'Evet! ' + q.yes; Sound.tone('place'); Sound.say(...q.done); const mark = $('#say-now'); setTimeout(() => { if ($('#say-now') !== mark) return; i++; step(); }, 2300 + (q.play ? 900 : 0)); };
      const count = async () => {
        const its = [...box().querySelectorAll('.vis .it:not(.gone)')], mine = $('#q-count'); its.forEach(x => x.classList.remove('lit'));
        for (let n = 0; n < its.length; n++) { if (me !== alive || $('#q-count') !== mine || over) return; its[n].classList.add('lit'); $('#msg').innerHTML = `<b lang="en">${NUMBERS[n + 1]}</b> ${TRNUM[n + 1]}`; const wait = new Promise(r => setTimeout(r, 750)); await Promise.all([wait, Sound.say(NUMBERS[n + 1], [TRNUM[n + 1], 'tr'])]); }
      };
      if (q.count) $('#q-count').onclick = count;
      if (q.play) q.play(box().querySelector('.quizbox'), { win, msg: t => { $('#msg').textContent = t; }, miss: t => { miss = true; Sound.tone('no'); $('#msg').textContent = t; } });
      else box().querySelector('.answers').onclick = e => {
        const b = e.target.closest('button'); if (!b || over) return; const o = q.opts[b.dataset.i];
        if (o.ok) { b.classList.add('yes'); win(); }
        else { miss = true; b.classList.add('no'); b.disabled = true; Sound.tone('no'); $('#msg').textContent = q.retry; if (o.say) Sound.say(...o.say); }
      };
    }
    box().querySelector('.chipsel').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { kind = b.dataset.k; Store.save({ [pref]: kind }); i = good = 0; step(); } };
  };
  step();
}
const near = (n, lo = 0, hi = 10) => { const s = new Set([n]); while (s.size < 3) { const m = n + rand(-3, 3); if (m >= lo && m <= hi) s.add(m); } return shuffle([...s]); };
const numOpts = (n, lo) => near(n, lo).map(m => ({ html: glyphSvg(String(m)), label: String(m), ok: m === n, say: [NUMBERS[m], [TRNUM[m], 'tr']] }));
const LOVES = ['car', 'apple', 'fish', 'star', 'ball', 'balloon'], PL = { car: ['cars', 'araba'], apple: ['apples', 'elma'], fish: ['fish', 'balık'], star: ['stars', 'yıldız'], ball: ['balls', 'top'], balloon: ['balloons', 'balon'] };

function maths(kind, i) {
  const k = LOVES[rand(0, 5)], [en, tr] = PL[k], easy = i < 2, group = (n, c = '') => thingSvg(k, c).repeat(n), eq = t => `<i class="op">${glyphSvg(t)}</i>`;
  if (kind === 'say') { const n = rand(easy ? 2 : 4, easy ? 5 : 10); return { text: `How many ${en}?`, tr: `Kaç tane ${tr} var?`, say: [`How many ${en}?`, [`Kaç tane ${tr} var?`, 'tr']], vis: group(n), count: true, opts: numOpts(n, 1), yes: `${n} ${tr}. ${NUMBERS[n]}!`, done: [`Yes! ${NUMBERS[n]}.`, [TRNUM[n], 'tr']], retry: 'Bir daha deneyelim. İstersen birlikte sayalım.' }; }
  if (kind === 'topla') { const s = rand(easy ? 2 : 4, easy ? 5 : 10), a = rand(1, s - 1), b = s - a; return { lead: true, text: `${a} + ${b} = ?`, tr: `${TRNUM[a]} artı ${TRNUM[b]} kaç eder?`, say: [`${NUMBERS[a]} plus ${NUMBERS[b]}?`, [`${TRNUM[a]} artı ${TRNUM[b]} kaç eder?`, 'tr']], cls: 'sum', vis: `<span>${group(a)}</span>${eq('+')}<span>${group(b)}</span>`, count: true, opts: numOpts(s, 1), yes: `${a} + ${b} = ${s}`, done: [`Yes! ${NUMBERS[a]} plus ${NUMBERS[b]} is ${NUMBERS[s]}.`, [TRNUM[s], 'tr']], retry: 'Hepsini birden sayalım mı?' }; }
  if (kind === 'cikar') { const a = rand(easy ? 2 : 4, easy ? 5 : 9), b = rand(1, a - 1), s = a - b; return { lead: true, text: `${a} − ${b} = ?`, tr: `${a} ${tr} vardı, ${b} tanesi gitti. Kaç tane kaldı?`, say: [`${NUMBERS[a]} minus ${NUMBERS[b]}?`, [`${TRNUM[a]} ${tr} vardı, ${TRNUM[b]} tanesi gitti. Kaç tane kaldı?`, 'tr']], vis: group(s) + group(b, 'gone'), count: true, opts: numOpts(s, 0), yes: `${a} − ${b} = ${s}`, done: [`Yes! ${NUMBERS[a]} minus ${NUMBERS[b]} is ${NUMBERS[s]}.`, [TRNUM[s], 'tr']], retry: 'Soluk olanlar gitti. Kalanları sayalım mı?' }; }
  if (kind === 'cok') { const more = Math.random() < .6, a = rand(1, easy ? 4 : 7), b = a + rand(easy ? 2 : 1, 3), ans = more ? b : a, T = more ? ['more', 'daha çok'] : ['fewer', 'daha az']; return { text: `Which has ${T[0]}?`, tr: `Hangisinde ${T[1]} ${tr} var?`, say: [`Which has ${T[0]} ${en}?`, [`Hangisinde ${T[1]} ${tr} var?`, 'tr']], wide: true, opts: shuffle([a, b]).map(n => ({ html: `<span class="pack">${group(n)}</span>`, label: `${n} ${tr}`, ok: n === ans, say: [NUMBERS[n], [TRNUM[n], 'tr']] })), yes: `${ans}, ${more ? a : b} sayısından ${T[1]}.`, done: [`Yes! ${NUMBERS[ans]}.`, [`${TRNUM[ans]} ${T[1]}.`, 'tr']], retry: 'İki kutudakileri sayıp yeniden bak.' }; }
  const a = rand(1, easy ? 3 : 7), n = a + 3, hole = easy ? 3 : rand(1, 3), ans = a + hole; return { text: 'What is missing?', tr: 'Hangi sayı eksik?', say: ['What number is missing?', ['Hangi sayı eksik?', 'tr']], cls: 'seq', vis: [0, 1, 2, 3].map(j => `<i class="${j === hole ? 'q' : ''}">${j === hole ? '?' : glyphSvg(String(a + j))}</i>`).join(''), opts: numOpts(ans, 1), yes: [0, 1, 2, 3].map(j => a + j).join(', '), done: [`Yes! ${NUMBERS[ans]}.`, [TRNUM[ans], 'tr']], retry: 'Baştan sayalım: ' + Array.from({ length: hole }, (_, j) => a + j).join(', ') + '...' };
}

let bag = [];
const nextLetter = () => { if (!bag.length) bag = shuffle(Object.keys(ABC)); return bag.pop(); };
function letters(kind) {
  const L = nextLetter(), w = ABC[L], tr = WORDS[w][0], same = new Set([L, ...({ O: 'Q', Q: 'O', I: 'L', L: 'I', C: 'K', K: 'C', U: 'V', V: 'UW', W: 'V' }[L] || '')]);
  const others = sample(Object.keys(ABC).filter(x => !same.has(x)), 3), opts = f => shuffle([L, ...others]).map(x => ({ ...f(x), ok: x === L }));
  const yes = { yes: `${L}: ${w} (${tr})`, done: [`Yes! Letter ${L}. ${w}.`, [tr, 'tr']], retry: 'Bir daha dene. Dinlemek için kırmızı düğmeye dokun.' };
  if (kind === 'ilk') return { lead: true, text: w, tr: `“${tr}”. İngilizcesi hangi harfle başlar?`, say: [[`${tr}. İngilizcesi hangi harfle başlar?`, 'tr'], `${w}. ${w} starts with which letter?`], cls: 'one', vis: thingSvg(w), opts: opts(x => ({ html: glyphSvg(x), label: x, say: [`Letter ${x}.`] })), ...yes };
  if (kind === 'kucuk') return { text: `Match the letter`, tr: 'Bu harfin küçüğü hangisi?', say: [`Letter ${L}.`, ['Bu harfin küçüğü hangisi?', 'tr']], cls: 'one', vis: glyphSvg(L), opts: opts(x => ({ html: glyphSvg(x.toLowerCase()), label: x.toLowerCase(), say: [`Letter ${x}.`] })), ...yes };
  return { text: 'Listen and find', tr: 'Dinle, söylenen harfi bul.' + (Sound.canSpeak && D.sound ? '' : ` Okunuşu: ${LETTERSAY[L]}`), say: [['Söylenen harfi bul.', 'tr'], `Letter ${L}.`, `Letter ${L}. As in ${w}.`], opts: opts(x => ({ html: glyphSvg(x), label: x, say: [`That is ${x}.`, `Find letter ${L}.`] })), ...yes };
}
const LETTERSAY = Object.fromEntries('A ey B bi C si D di E i F ef G ci H eyç I ay J cey K key L el M em N en O o P pi Q kyu R ar S es T ti U yu V vi W dabılyu X eks Y vay Z zi'.split(' ').reduce((l, x, i, a) => (i % 2 || l.push([x, a[i + 1]]), l), []));

globalThis.Lessons = {
  LETTERSAY,
  tools: { rand, shuffle, sample, thingSvg, glyphSvg, rounds, ic: say, TRNUM, begin: () => { const me = ++alive; return () => me === alive; } },
  GAMES: {
    'ad-ciz': ['letters', 'Adını yaz', 'Kendi adının harflerini çiz', 'Ad', () => trace('ad')],
    'harf-ciz': ['letters', 'Harf çiz', 'Parmağınla yaz: İngilizce ve Türkçe', 'Aa', () => trace(D.abc === 'tr' ? 'tr' : 'en')],
    'harf-oyunu': ['letters', 'Harf oyunu', 'Dinle bul, ilk harf, büyük küçük', 'ABC', () => rounds([['dinle', 'Dinle bul'], ['ilk', 'İlk harf'], ['kucuk', 'Büyük küçük']], 'letterKind', letters)],
    'sayi-ciz': ['math', 'Sayı çiz', 'Rakamları parmağınla yaz', '123', () => trace('num')],
    'sayi-oyunu': ['math', 'Sayı oyunu', 'Say, topla, çıkar, karşılaştır', '2+3', () => rounds([['say', 'Say'], ['topla', 'Topla'], ['cikar', 'Çıkar'], ['cok', 'Çok az'], ['sira', 'Eksik sayı']], 'mathKind', maths)],
  },
  open(id) { this.at = id; const g = this.GAMES[id]; $('#v-game').className = 'view game-' + g[0]; $('#game-title').textContent = g[1]; g[4](); },
  stop() { alive++; const b = box(); if (b) b.innerHTML = ''; },
};
}
