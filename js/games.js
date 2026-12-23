/* Hafıza kartları, gruplama ve günlük hayat oyunları. Soru düzeni lessons.js'teki rounds'tan gelir. */
{
const { rand, shuffle, sample, thingSvg, glyphSvg, rounds, begin, ic, TRNUM } = Lessons.tools;
const D = Store.data, $ = s => document.querySelector(s), box = () => $('#lesson');
const tr = k => WORDS[k][0], up = t => t.charAt(0).toLocaleUpperCase('tr') + t.slice(1);
const both = (en, t) => [en, [t, 'tr']];
/* Hepsi bitmeden aynısını tekrar vermez */
const deck = l => { let left = []; return () => { if (!left.length) left = shuffle(l); return left.pop(); }; };

/* ---------- Hafıza kartları ---------- */
const PICS = ['apple', 'ball', 'cat', 'dog', 'fish', 'guitar', 'ice cream', 'kite', 'lemon', 'octopus', 'pizza', 'robot', 'snail', 'train', 'umbrella', 'whale', 'zebra', 'star', 'car', 'balloon', 'bus', 'sock', 'shoe', 'banana', 'book', 'flower'];
const PAIRS = {
  resim: n => sample(PICS, n).map(k => [0, 1].map(() => ({ html: thingSvg(k), label: tr(k), say: both(k, tr(k)) }))),
  harf: n => sample(Object.keys(ABC), n).map(L => [L, L.toLowerCase()].map(x => ({ html: glyphSvg(x), label: x, say: [`Letter ${L}.`] }))),
  sayi: n => shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, n).map(m => { const k = PICS[[0, 1, 17, 18][m % 4]]; return [{ html: glyphSvg(String(m)), label: String(m), say: both(NUMBERS[m], TRNUM[m]) }, { html: `<span class="few n${m}">${thingSvg(k).repeat(m)}</span>`, label: `${m} ${tr(k)}`, say: both(NUMBERS[m], TRNUM[m]) }]; }),
};
function memory() {
  const alive = begin(), kind = PAIRS[D.memKind] ? D.memKind : 'resim', size = [6, 12, 16].includes(D.memSize) ? D.memSize : 6, pairs = size / 2;
  const cards = shuffle(PAIRS[kind](pairs).flatMap((p, i) => p.map(c => ({ ...c, pair: i })))); let open = [], tries = 0, found = 0, busy = false;
  box().innerHTML = `<div class="chipsel" role="group" aria-label="Kart türü">${[['resim', 'Resimler'], ['harf', 'Harfler'], ['sayi', 'Sayılar']].map(([k, t]) => `<button data-kind="${k}" aria-pressed="${k === kind}">${t}</button>`).join('')}<span class="grow"></span>${[6, 12, 16].map(n => `<button data-size="${n}" aria-pressed="${n === size}">${n} kart</button>`).join('')}</div>
    <div class="deck s${size}">${cards.map((c, i) => `<button data-i="${i}" aria-label="Kapalı kart ${i + 1}"><i class="back">${ic('star')}</i><i class="front">${c.html}</i></button>`).join('')}</div><p id="msg" role="status">Kartları çevir, aynı olanları bul.</p>`;
  const el = i => box().querySelector(`.deck [data-i="${i}"]`), show = (i, on) => { el(i).classList.toggle('up', on); el(i).setAttribute('aria-label', on ? cards[i].label : `Kapalı kart ${i + 1}`); };
  if (Kid.name) Sound.say([`Hadi ${Kid.name}! Aynı kartları bul.`, 'tr']); else Sound.say(['Aynı kartları bul.', 'tr']);
  box().querySelector('.chipsel').onclick = e => { const b = e.target.closest('button'); if (!b) return; Store.save(b.dataset.kind ? { memKind: b.dataset.kind } : { memSize: +b.dataset.size }); memory(); };
  box().querySelector('.deck').onclick = e => {
    const b = e.target.closest('[data-i]'), i = b && +b.dataset.i; if (!b || busy || b.classList.contains('up')) return;
    show(i, true); open.push(i); if (open.length < 2) { Sound.say(...cards[i].say); return; }
    const [a, z] = open; open = []; tries++;
    if (cards[a].pair === cards[z].pair) {
      found++; for (const j of [a, z]) el(j).classList.add('ok'); Sound.tone('place'); $('#msg').textContent = 'Eş buldun: ' + cards[a].label; Sound.say(...cards[z].say);
      if (found === pairs) { busy = true; setTimeout(() => { if (alive()) won(); }, 1300); }
    } else { busy = true; Sound.say(...cards[z].say); $('#msg').textContent = 'Bunlar farklı. Yerlerini aklında tut.'; setTimeout(() => { if (!alive()) return; show(a, false); show(z, false); busy = false; }, 1300); }
  };
  const won = () => {
    const n = tries <= pairs * 1.7 ? 3 : tries <= pairs * 2.6 ? 2 : 1;
    box().insertAdjacentHTML('beforeend', `<div class="quizbox won"><span class="stars">${[1, 2, 3].map(q => `<i class="${q <= n ? 'on' : ''}">${ic('star')}</i>`).join('')}</span><h2>${App.esc(Kid.call('Aferin'))} <span lang="en">Well done!</span></h2><p>${pairs} eşi ${tries} denemede buldun.</p><button class="big" id="q-again">Bir daha oyna</button></div>`);
    box().querySelector('.deck').remove(); $('#msg').remove(); $('#q-again').onclick = memory; Sound.tone('win'); App.confetti(); Sound.say([Kid.call('Aferin'), 'tr'], 'Well done!'); Quest.hit(Lessons.at);
  };
}

/* ---------- Gruplama ---------- */
const GROUPS = {
  animal: ['animals', 'hayvan', ['cat', 'dog', 'mouse', 'octopus', 'snail', 'whale', 'zebra']], food: ['food', 'yiyecek', ['apple', 'egg', 'lemon', 'pizza', 'ice cream', 'jelly', 'banana']],
  car: ['vehicles', 'taşıt', ['car', 'train', 'van', 'bus']], wear: ['clothes', 'giysi', ['hat', 'sock', 'shoe', 'shirt', 'pajamas', 'scarf']], toy: ['toys', 'oyuncak', ['ball', 'kite', 'robot', 'yo-yo', 'balloon']],
};
const HUES = { red: '#e5313f', blue: '#2779ee', yellow: '#ffc21f', green: '#3dae4c', purple: '#8a50c9', orange: '#ff8a2b' };
const { C, R, P, star } = Art, SHAPES = { circle: f => C(0, 0, 66, f), square: f => R(-60, -60, 120, 120, f, 8), triangle: f => P('M0 -68 L72 58 L-72 58Z', f, `stroke="${f}" stroke-width="10" stroke-linejoin="round"`), star: f => star(0, 6, 80, f), heart: f => P('M0 66 Q-78 8 -68 -30 Q-54 -72 0 -34 Q54 -72 68 -30 Q78 8 0 66Z', f) };
const shape = (k, c) => `<svg class="it" viewBox="-90 -100 180 200" aria-hidden="true">${SHAPES[k](HUES[c])}</svg>`;

const SORTS = [
  () => { const [a, b] = sample(['red', 'blue', 'yellow', 'green'], 2), l = ['circle', 'square', 'triangle', 'star', 'heart']; return { en: 'Sort by color', tr: 'Renklerine göre ayır', sides: [a, b].map(c => [shape('circle', c), c, tr(c)]), items: [a, b].flatMap((c, i) => sample(l, 3).map(k => [shape(k, c), i, c, tr(c)])) }; },
  () => { const [a, b] = sample(['circle', 'square', 'triangle', 'star', 'heart'], 2), h = Object.keys(HUES); return { en: 'Sort by shape', tr: 'Şekillerine göre ayır', sides: [a, b].map(k => [shape(k, 'purple'), k, tr(k)]), items: [a, b].flatMap((k, i) => sample(h, 3).map(c => [shape(k, c), i, k, tr(k)])) }; },
  () => { const k = sample(['car', 'apple', 'ball', 'star', 'fish'], 3), z = (q, s) => `<svg class="it" viewBox="-90 -100 180 200" aria-hidden="true"><g transform="scale(${s})">${THINGS[q]()}</g></svg>`; return { en: 'Big or small?', tr: 'Büyük mü, küçük mü?', sides: [[z('balloon', 1), 'big', 'büyük'], [z('balloon', .42), 'small', 'küçük']], items: k.flatMap(q => [[z(q, 1), 0, `big ${q}`, `büyük ${tr(q)}`], [z(q, .42), 1, `small ${q}`, `küçük ${tr(q)}`]]) }; },
  ...[['animal', 'food'], ['car', 'animal'], ['wear', 'food'], ['toy', 'wear']].map(g => () => ({ en: `${up(GROUPS[g[0]][0])} or ${GROUPS[g[1]][0]}?`, tr: `Hangisi ${GROUPS[g[0]][1]}, hangisi ${GROUPS[g[1]][1]}?`, sides: g.map(k => [thingSvg(GROUPS[k][2][0]), GROUPS[k][0], GROUPS[k][1]]), items: g.flatMap((k, i) => sample(GROUPS[k][2].slice(1), 3).map(t => [thingSvg(t), i, t, tr(t)])) })),
  () => { const sea = ['fish', 'whale', 'octopus'], land = ['cat', 'dog', 'zebra', 'mouse', 'snail']; return { en: 'Sea or land?', tr: 'Hangisi denizde yaşar, hangisi karada?', sides: [[thingSvg('water'), 'sea', 'deniz'], [thingSvg('flower'), 'land', 'kara']], items: [...sea.map(k => [thingSvg(k), 0, k, tr(k)]), ...sample(land, 3).map(k => [thingSvg(k), 1, k, tr(k)])] }; },
];
const nextSort = deck(SORTS);
function sorting() {
  const s = nextSort()(), items = shuffle(s.items);
  return {
    text: s.en, tr: s.tr, say: both(s.en, s.tr), yes: 'Hepsini ayırdın.', done: both('All done!', 'Hepsini ayırdın.'),
    board: `<div class="cur"></div><div class="answers wide bask">${s.sides.map(([a, , t], i) => `<button data-s="${i}"><span class="lab">${a}<b>${t}</b></span><span class="got"></span></button>`).join('')}</div>`,
    play(root, api) {
      let n = 0; const cur = root.querySelector('.cur'), show = () => { cur.innerHTML = n < items.length ? items[n][0] : ''; cur.setAttribute('aria-label', n < items.length ? items[n][3] : ''); cur.dataset.t = n < items.length ? items[n][1] : ''; }; cur.setAttribute('role', 'img'); show();
      root.querySelector('.bask').onclick = e => {
        const b = e.target.closest('[data-s]'); if (!b || n >= items.length) return; const it = items[n];
        if (+b.dataset.s !== it[1]) { api.miss(`Bir daha bak: ${it[3]}.`); b.classList.remove('no'); void b.offsetWidth; b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 450); Sound.say(...both(it[2], it[3])); return; }
        b.querySelector('.got').insertAdjacentHTML('beforeend', it[0]); n++; show(); if (n === items.length) api.win(); else { Sound.tone('place'); api.msg(up(it[3])); Sound.say(...both(it[2], it[3])); }
      };
    },
  };
}
function grouping(kind, i) {
  if (kind === 'ayir') return sorting();
  if (kind === 'sirada') {
    const hues = i % 2 === 0, toks = hues ? sample(Object.keys(HUES), 4) : sample(['apple', 'car', 'fish', 'star', 'ball', 'cat', 'banana', 'bus'], 4), sh = sample(Object.keys(SHAPES), 1)[0], draw = k => hues ? shape(sh, k) : thingSvg(k);
    const unit = i < 2 ? [0, 1] : sample([[0, 0, 1], [0, 1, 1], [0, 1, 2]], 1)[0], seq = Array.from({ length: 6 }, (_, j) => toks[unit[j % unit.length]]), ans = seq[5], opts = [...new Set([toks[0], toks[1], toks[2]])];
    return { text: 'What comes next?', tr: 'Sırada ne var?', say: both('What comes next?', 'Sırada ne var?'), cls: 'pat', vis: seq.map((k, j) => `<i class="${j === 5 ? 'q' : ''}">${j === 5 ? '?' : draw(k)}</i>`).join(''), grid: 'three', opts: shuffle(opts).map(k => ({ html: draw(k), label: tr(k), ok: k === ans, say: both(k, tr(k)) })), yes: seq.map(tr).join(', '), done: both(`Yes! ${ans}.`, tr(ans)), retry: `Baştan söyleyelim: ${seq.slice(0, 5).map(tr).join(', ')}...` };
  }
  const keys = Object.keys(GROUPS); let [a, b] = sample(keys, 2); while ([a, b].includes('toy') && [a, b].includes('car')) [a, b] = sample(keys, 2);
  const odd = sample(GROUPS[b][2], 1)[0], same = i < 2 ? Array(3).fill(sample(GROUPS[a][2], 1)[0]) : sample(GROUPS[a][2], 3);
  return { text: 'Which one is different?', tr: 'Hangisi farklı?', say: both('Which one is different?', 'Hangisi farklı?'), grid: 'quad', opts: shuffle([...same, odd]).map(k => ({ html: thingSvg(k), label: tr(k), ok: k === odd, say: both(k, tr(k)) })), yes: `${up(tr(odd))} farklı. Diğerleri ${GROUPS[a][1]}.`, done: both(`Yes! ${odd}.`, `${tr(odd)} farklı. Diğerleri ${GROUPS[a][1]}.`), retry: `Üçü ${GROUPS[a][1]}. Hangisi değil?` };
}

/* ---------- Günlük hayat ---------- */
/* Sıralı işler: [resim, Türkçesi, İngilizcesi] */
const ROUTINES = [
  ['Dişlerimizi nasıl fırçalarız?', 'Brush your teeth', [['toothpaste', 'Macunu sür', 'Toothpaste'], ['brush teeth', 'Fırçala', 'Brush'], ['water', 'Ağzını çalkala', 'Rinse'], ['smile', 'Gülümse', 'Smile']]],
  ['Ellerimizi nasıl yıkarız?', 'Wash your hands', [['tap', 'Musluğu aç', 'Turn on the water'], ['soapy hands', 'Sabunla', 'Use soap'], ['rinse hands', 'Durula', 'Rinse'], ['towel', 'Kurula', 'Dry']]],
  ['Sabah neler yaparız?', 'Good morning', [['wake up', 'Uyan', 'Wake up'], ['breakfast', 'Kahvaltı yap', 'Eat breakfast'], ['bus', 'Okula git', 'Go to school']]],
  ['Akşam neler yaparız?', 'Good night', [['bath', 'Yıkan', 'Take a bath'], ['pajamas', 'Pijamanı giy', 'Put on pajamas'], ['book', 'Masal dinle', 'Listen to a story'], ['sleep', 'Uyu', 'Go to sleep']]],
  ['Karşıya nasıl geçeriz?', 'Cross the street', [['red light', 'Kırmızıda dur', 'Stop'], ['look', 'Sola sağa bak', 'Look left and right'], ['crosswalk', 'Büyüğünle yeşilde geç', 'Go']]],
  ['Çiçek nasıl büyür?', 'Grow a flower', [['seed', 'Tohumu ek', 'Plant the seed'], ['watering can', 'Sula', 'Water it'], ['sprout', 'Filizlensin', 'It sprouts'], ['flower', 'Çiçek açsın', 'A flower']]],
  ['Dışarı çıkarken ne yaparız?', 'Go outside', [['sock', 'Çorabını giy', 'Put on socks'], ['shoe', 'Ayakkabını giy', 'Put on shoes'], ['playground', 'Dışarıda oyna', 'Play outside']]],
];
const nextRoutine = deck(ROUTINES);
function ordering() {
  const [q, en, steps] = nextRoutine(); let mix = shuffle(steps); while (mix[0] === steps[0]) mix = shuffle(steps);
  return {
    text: en, tr: `${q} Sırayla dokun.`, say: both(en, `${q} Önce hangisi?`), yes: 'Sırası tam böyle.', done: both('Well done!', steps.map(s => s[1]).join(', ')),
    board: `<div class="slots n${steps.length}">${steps.map((_, i) => `<i>${i + 1}</i>`).join('')}</div><div class="answers steps n${steps.length}">${mix.map(s => `<button data-k="${steps.indexOf(s)}">${thingSvg(s[0])}<b>${s[1]}</b></button>`).join('')}</div>`,
    play(root, api) {
      let n = 0, bad = 0; const slots = root.querySelectorAll('.slots i');
      root.querySelector('.steps').onclick = e => {
        const b = e.target.closest('[data-k]'); if (!b || b.classList.contains('used')) return; const s = steps[b.dataset.k];
        if (+b.dataset.k !== n) { api.miss('Ondan önce bir şey daha var.'); Sound.say(['Ondan önce bir şey daha var.', 'tr']); b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 450); if (++bad > 1) root.querySelector(`[data-k="${n}"]`).classList.add('lit'); return; }
        slots[n].innerHTML = thingSvg(s[0]); slots[n].classList.add('full'); b.classList.add('used'); b.classList.remove('lit'); b.disabled = true; n++; bad = 0;
        if (n === steps.length) api.win(); else { Sound.tone('place'); api.msg(s[1]); Sound.say(...both(s[2], s[1])); }
      };
    },
  };
}
/* [durum resmi, İngilizcesi, Türkçesi, doğru eşya, cevap, birlikte sorulmayacak grup] */
const NEEDS = [
  ['rain', 'It is raining.', 'Yağmur yağıyor.', 'umbrella', 'Şemsiye bizi yağmurdan korur.', 'hava'], ['snow', 'It is cold.', 'Hava çok soğuk.', 'scarf', 'Atkı boynumuzu sıcak tutar.', 'hava'], ['sunny', 'It is very sunny.', 'Güneş çok parlak.', 'hat', 'Şapka başımızı güneşten korur.', 'hava'],
  ['thirsty', 'I am thirsty.', 'Susadım.', 'water', 'Susayınca su içeriz.', 'mide'], ['hungry', 'I am hungry.', 'Karnım acıktı.', 'banana', 'Muz hem lezzetli hem sağlıklı.', 'mide'], ['sleepy', 'I am sleepy.', 'Uykum geldi.', 'sleep', 'Uyuyunca vücudumuz dinlenir ve büyür.', 'uyku'],
  ['dirty hands', 'My hands are dirty.', 'Ellerim kirlendi.', 'soap', 'Sabun mikropları temizler.', 'el'], ['dirty teeth', 'My teeth are dirty.', 'Dişlerim kirlendi.', 'toothbrush', 'Sabah ve akşam dişimizi fırçalarız.', 'diş'], ['peel', 'I ate a banana.', 'Muzu yedim, kabuğu kaldı.', 'bin', 'Çöpü çöp kutusuna atarız.', 'çöp'], ['scrape', 'I hurt my knee.', 'Dizim yaralandı.', 'bandage', 'Önce bir büyüğüne söyle, yarayı yıkayıp bant yapıştırsın.', 'yara'],
];
const EXTRA = { sleep: ['bed', 'yatak'] }, nameOf = k => EXTRA[k] || [k, tr(k)], nextNeed = deck(NEEDS), TOYS = ['ball', 'kite', 'guitar', 'robot', 'train', 'yo-yo', 'car'];
const BINS = [['paper', 'Kâğıt', 'mavi', '#2779ee', '#1a4ea8'], ['plastic', 'Plastik', 'sarı', '#ffc21f', '#d99400'], ['glass', 'Cam', 'yeşil', '#3dae4c', '#247a35']];
const TRASH = [['newspaper', 0], ['box', 0, 'karton kutu'], ['notebook', 0, 'eski defter'], ['bottle', 1, 'plastik şişe', 'plastic bottle'], ['plastic cup', 1, 'plastik bardak'], ['plastic bag', 1, 'plastik poşet'], ['jar', 2, 'cam kavanoz', 'glass jar'], ['glass bottle', 2, 'cam şişe']];
const nextTrash = deck(TRASH), binSvg = ([, , , a, b]) => `<svg class="it" viewBox="-90 -100 180 200" aria-hidden="true">${P('M-54 -30 L54 -30 L44 82 L-44 82Z', a) + P('M20 -30 L54 -30 L44 82 L16 82Z', b) + R(-64, -52, 128, 24, a, 8) + R(-38, -45, 76, 9, '#23202e', 4) + C(-6, 26, 20, 'none', 'stroke="#fff" stroke-width="8" stroke-dasharray="30 12"')}</svg>`;
function daily(kind, i) {
  if (kind === 'sirala') return ordering();
  if (kind === 'cop') { const [k, m, t = tr(k), en = k] = nextTrash(), b = BINS[m]; return { text: `Where does the ${en} go?`, tr: `${up(t)} hangi kutuya atılır?`, say: both(`Where does the ${en} go?`, `${t} hangi kutuya atılır?`), cls: 'one', vis: thingSvg(k), grid: 'three', opts: BINS.map((q, j) => ({ html: binSvg(q) + `<b>${q[1]}</b>`, label: `${q[1]} kutusu`, ok: j === m, say: both(q[0], q[1]) })), yes: `${b[1]} ${b[2]} kutuya atılır.`, done: both(`Yes! ${b[0]}.`, `${b[1]}, ${b[2]} kutuya atılır.`), retry: `Bu ${lowTR(b[1])}. Hangi kutuda öyle yazıyor?` }; }
  const [v, en, t, k, why, g] = nextNeed(), others = NEEDS.filter(q => q[5] !== g).map(q => q[3]), wrong = i < 2 ? sample(TOYS, 2) : [sample(TOYS, 1)[0], sample(others, 1)[0]];
  return { text: `${en} What do I need?`, tr: `${t} Bana ne lazım?`, say: both(`${en} What do I need?`, `${t} Bana ne lazım?`), cls: 'one', vis: thingSvg(v), grid: 'three', opts: shuffle([k, ...wrong]).map(q => ({ html: thingSvg(q), label: nameOf(q)[1], ok: q === k, say: both(...nameOf(q)) })), yes: why, done: both(`Yes! ${nameOf(k)[0]}.`, why), retry: 'Bir daha düşün. Hangisi işe yarar?' };
}

/* ---------- Dinle ve tekrar et ---------- */
/* Kelime seti: [düğme yazısı, kelimeler, resim] */
const SETS = {
  hayvan: ['Hayvanlar', [...GROUPS.animal[2], 'fish'], thingSvg], yiyecek: ['Yiyecekler', GROUPS.food[2], thingSvg], tasit: ['Taşıtlar, oyuncaklar', [...GROUPS.car[2], ...GROUPS.toy[2]], thingSvg],
  giysi: ['Giysiler', ['hat', 'sock', 'shoe', 'shirt', 'pajamas', 'scarf'], thingSvg], renk: ['Renkler', Object.keys(HUES), k => shape('circle', k)], sayi: ['Sayılar', NUMBERS.slice(1, 11), k => glyphSvg(String(NUMBERS.indexOf(k)))],
};
let deaf = !Voice.can;
function repeat() {
  const alive = begin(), kind = SETS[D.sayKind] ? D.sayKind : 'hayvan', [, words, draw] = SETS[kind], list = sample(words, 6), stars = []; let i = 0, bad = 0;
  const tabs = `<div class="chipsel" role="group" aria-label="Kelimeler">${Object.entries(SETS).map(([k, s]) => `<button data-k="${k}" aria-pressed="${k === kind}">${s[0]}</button>`).join('')}</div>`;
  const row = () => `<span class="stars" aria-label="${stars.filter(Boolean).length} yıldız">${list.map((_, j) => `<i class="${stars[j] ? 'on' : ''}">${ic('star')}</i>`).join('')}</span>`;
  const step = () => {
    if (!alive()) return; Voice.stop();
    if (i === list.length) {
      const n = stars.filter(Boolean).length;
      box().innerHTML = `${tabs}<div class="quizbox won">${row()}<h2>${App.esc(Kid.call('Aferin'))} <span lang="en">Well done!</span></h2><p>${n ? `${n} yıldız topladın. ` : ''}${list.length} İngilizce kelimeyi dinleyip söyledin.</p><button class="big" id="q-again">Yeni kelimeler</button></div>`;
      $('#q-again').onclick = repeat; Sound.tone('win'); App.confetti(); Sound.say([Kid.call('Aferin'), 'tr'], 'Well done!'); Quest.hit(Lessons.at);
    } else {
      const w = list[i]; bad = 0;
      box().innerHTML = `${tabs}<div class="quizbox talk"><div class="top">${row()}</div><div class="vis one">${draw(w)}</div><div class="now"><button class="say" id="say-now" aria-label="Dinle">${ic('say')}</button><div><b lang="en">${w}</b><span>${tr(w)}${WORDS[w][1] ? ` <small>Okunuşu: ${WORDS[w][1]}</small>` : ''}</span></div></div><button id="speak" class="big"></button><p id="msg" role="status"></p><button class="link" id="skip">Sonraki kelime</button></div>`;
      const face = () => { $('#speak').innerHTML = deaf ? 'Söyledim!' : ic('mic') + 'Şimdi sen söyle'; }; face();
      $('#msg').textContent = deaf ? 'Dinle, yüksek sesle söyle, sonra düğmeye bas.' : 'Dinle, sonra mikrofona basıp söyle.';
      $('#say-now').onclick = () => { Voice.stop(); $('#speak').classList.remove('on'); face(); Sound.say(...both(w, tr(w))); }; $('#skip').onclick = () => { i++; step(); };
      if (i) Sound.say(...both(w, tr(w))); else Sound.say([Kid.name ? `Hadi ${Kid.name}! Dinle ve tekrar et.` : 'Dinle ve tekrar et.', 'tr'], ...both(w, tr(w)));
      let over = false;
      const good = () => {
        over = true; stars[i] = true; box().querySelector('.top').innerHTML = row(); $('#speak').disabled = true; $('#msg').textContent = `${Kid.call('Aferin')} “${w}” dedin.`; Sound.tone('star'); App.confetti(); Sound.say([Kid.call('Aferin'), 'tr'], w);
        if (!D.words.includes(w)) Store.save({ words: [...D.words, w] }); const mark = $('#speak'); setTimeout(() => { if (alive() && $('#speak') === mark) { i++; step(); } }, 2600);
      };
      const judge = (alts, err) => {
        if (!alive() || $('#skip') === null || over) return; $('#speak').classList.remove('on'); face();
        if (!alts.length) { if (/not-allowed|service|audio-capture|start|network|language/.test(err)) { deaf = true; face(); $('#msg').textContent = 'Mikrofon burada çalışmadı. Yüksek sesle söyle, sonra düğmeye bas.'; } else { $('#msg').textContent = 'Seni duyamadım. Biraz daha yüksek söyle.'; Sound.say(['Seni duyamadım. Bir daha söyle.', 'tr']); } return; }
        const m = Voice.match(alts, w); if (m === 2) return good(); bad++; Sound.tone('no');
        if (bad > 2) { $('#msg').textContent = 'Güzel denedin! İstersen bir daha dene ya da sonrakine geç.'; $('#skip').classList.add('lit'); Sound.say(['Güzel denedin!', 'tr'], w); }
        else { $('#msg').textContent = m ? 'Çok yaklaştın! Bir daha dinle ve söyle.' : 'Bir daha dinle ve söyle.'; Sound.say([m ? 'Çok yaklaştın! Bir daha dinle.' : 'Bir daha dinle.', 'tr'], w); }
      };
      const hear = () => { $('#speak').classList.add('on'); $('#speak').innerHTML = ic('mic') + 'Dinliyorum'; $('#msg').textContent = ''; Voice.listen(judge, 'en-US'); };
      $('#speak').onclick = () => { if (over) return; if (deaf) return good(); if ($('#speak').classList.contains('on')) { Voice.stop(); $('#speak').classList.remove('on'); face(); return; } App.askMic(hear); };
    }
    box().querySelector('.chipsel').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { Voice.stop(); Store.save({ sayKind: b.dataset.k }); repeat(); } };
  };
  step();
}

Object.assign(Lessons.GAMES, {
  tekrar: ['words', 'Dinle ve tekrar et', 'Kelimeyi duy, mikrofona söyle, yıldız kazan', '', repeat],
  hafiza: ['memory', 'Hafıza kartları', '', '', memory],
  grupla: ['group', 'Eşle ve grupla', '', '', () => rounds([['farkli', 'Hangisi farklı'], ['sirada', 'Sırada ne var'], ['ayir', 'Ayır', 3]], 'groupKind', grouping)],
  gunluk: ['daily', 'Günlük hayat', '', '', () => rounds([['sirala', 'Sıraya koy', 3], ['lazim', 'Ne lazım'], ['cop', 'Çöpü ayır']], 'dailyKind', daily)],
});
}
