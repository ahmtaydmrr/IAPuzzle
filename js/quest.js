/* Günün görevi: her gün üç kısa oyun, bitince albüme bir çıkartma. Kaçırılan gün için ceza ya da seri yoktur. */
{
const $ = s => document.querySelector(s), D = Store.data, { ic, thingSvg, glyphSvg } = Lessons.tools;
const T = k => () => thingSvg(k), Z = t => () => glyphSvg(t);
/* [bitince gelen haber, yazı, açılan ekran, kaç kez, resim, renk]; her gün her kümeden bir görev */
const POOL = [
  [['harf-oyunu', 'Harf oyununu oyna', 'harf-oyunu', 1, Z('ABC'), 'letters'], ['sayi-oyunu', 'Sayı oyununu oyna', 'sayi-oyunu', 1, Z('2+3'), 'math'], ['harf-ciz', '3 harf çiz', 'harf-ciz', 3, Z('Aa'), 'letters'], ['tekrar', 'Dinle ve tekrar et', 'tekrar', 1, T('smile'), 'red'], ['sayi-ciz', '3 sayı çiz', 'sayi-ciz', 3, Z('123'), 'math']],
  [['hafiza', 'Hafıza kartlarını bitir', 'hafiza', 1, T('cat'), 'memory'], ['gunluk', 'Günlük hayat oyna', 'gunluk', 1, T('brush teeth'), 'daily'], ['grupla', 'Eşle ve grupla oyna', 'grupla', 1, T('kite'), 'group'], ['kelimeler', 'Kelime oyununu oyna', 'kelimeler', 1, T('dog'), 'daily']],
  [['masal', 'Bir masal dinle', 'masallar', 1, T('book'), 'tales'], ['yapboz', 'Bir yapboz yap', 'yapboz', 1, T('car'), 'cars'], ['boyama', 'Sayıyla bir resim boya', 'boyama', 1, T('flower'), 'life'], ['labirent', 'Labirentten çık', 'labirent', 1, T('snail'), 'lines']],
];
const auto = (en, tr, a, b) => [en, tr, () => `<svg class="it" viewBox="-90 -100 180 200" aria-hidden="true">${Art.miniCar(0, 10, .74, a, b)}</svg>`];
const STICKERS = [auto('red car', 'kırmızı araba', '#e5313f', '#b01c30'), auto('blue car', 'mavi araba', '#2779ee', '#1a4ea8'), auto('green car', 'yeşil araba', '#3dae4c', '#247a35'), auto('purple car', 'mor araba', '#8a50c9', '#5f3396'), auto('orange car', 'turuncu araba', '#ff8a2b', '#d4600f'), auto('pink car', 'pembe araba', '#ff7fae', '#d9477b'),
  ...['bus', 'train', 'van', 'robot', 'cat', 'dog', 'fish', 'octopus', 'whale', 'zebra', 'snail', 'mouse', 'kite', 'guitar', 'balloon', 'ball', 'pizza', 'ice cream', 'banana', 'apple', 'flower', 'umbrella', 'queen', 'star'].map(k => [k, WORDS[k][0], T(k)])];

/* Cihazın kendi gününe göre; gece yarısı yenilenir */
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const state = () => { if (D.quest?.day !== today()) Store.save({ quest: { day: today(), n: {}, got: '' } }); return D.quest; };
const tasks = () => { const q = state(); return POOL.map(p => { const t = p[q.day % p.length]; return { id: t[0], text: t[1], to: t[2], need: t[3], art: t[4], c: t[5], n: Math.min(t[3], q.n[t[0]] || 0), done: (q.n[t[0]] || 0) >= t[3] }; }); };
const count = () => tasks().filter(t => t.done).length;
let timer;

globalThis.Quest = {
  POOL, STICKERS, tasks,
  /* Bir oyun bitti. quiet: çocuk hâlâ o ekranda bir şey yapıyorsa pencere açma */
  hit(id, quiet) {
    const t = tasks().find(q => q.id === id); if (!t || t.done) return;
    const q = state(); q.n[id] = (q.n[id] || 0) + 1; Store.save({}); if (q.n[id] < t.need) return;
    const n = count(); if (quiet) return App.toast(`Günün görevi: ${n} / 3 tamam!`);
    clearTimeout(timer); timer = setTimeout(() => {
      if (App.busy()) return;
      App.modal(`<div class="ticks">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}">${ic('star')}</i>`).join('')}</div><h2>${n < 3 ? `${n}. görev tamam!` : 'Bütün görevler tamam!'}</h2><div class="row"><button class="big" data-y>${n < 3 ? 'Sıradaki görev' : 'Çıkartmanı al'}</button><button class="big alt" data-x>Burada kal</button></div>`, () => App.go('gorev', ['Günün görevi', 'tr']));
      Sound.say([n < 3 ? `${n}. görev tamam!` : 'Bütün görevler tamam! Çıkartmanı al.', 'tr']);
    }, 3000);
  },
  leave() { clearTimeout(timer); },
  tile: () => tasks().map(t => `<i class="${t.done ? 'on' : ''}">${t.done ? ic('check') : t.art()}</i>`).join(''),
  view() {
    const l = tasks(), n = count(), q = state(), have = {}; for (const k of D.stickers) have[k] = (have[k] || 0) + 1;
    const got = STICKERS.find(s => s[0] === q.got);
    $('#quest').innerHTML = `<p class="lead">${got ? 'Bugünlük bu kadar! Yarın yeni görevler var.' : n === 3 ? 'Hepsini bitirdin!' : 'Üç görevi bitir, çıkartmanı kap.'}</p>
      <div class="tasks">${l.map((t, i) => `<button data-t="${i}" class="${t.done ? 'done' : ''}" style="--c:var(--${t.c})"><span class="pic">${t.art()}</span><b>${t.text}</b>${t.done ? `<em aria-label="Bitti">${ic('check')}</em>` : t.need > 1 ? `<small>${t.n} / ${t.need}</small>` : ''}</button>`).join('')}</div>
      ${n === 3 && !got ? `<button id="gift"><svg viewBox="0 0 200 180" aria-hidden="true"><rect x="26" y="74" width="148" height="96" rx="10" fill="#e5313f"/><rect x="14" y="48" width="172" height="38" rx="9" fill="#ff5d6c"/><path d="M86 48H114V170H86Z" fill="#fff"/><path d="M100 46Q46 48 52 20Q62 0 100 46Q138 0 148 20Q154 48 100 46Z" fill="none" stroke="#fff" stroke-width="13"/></svg><b>Çıkartmanı al</b></button>` : ''}
      <h2>Çıkartma albümüm <span>${Object.keys(have).length} / ${STICKERS.length}</span></h2>
      <div class="album">${STICKERS.map(([en, tr, a]) => have[en] ? `<button class="stk ${en === q.got ? 'new' : ''}" data-k="${en}" aria-label="${tr}">${a()}${have[en] > 1 ? `<small>x${have[en]}</small>` : ''}</button>` : '<i></i>').join('')}</div>`;
    $('#quest').onclick = e => {
      const t = e.target.closest('[data-t]'), s = e.target.closest('[data-k]');
      if (t) { const k = l[t.dataset.t]; if (k.id === 'boyama') Store.save({ paintMode: 'num' }); App.go(k.to, [k.text, 'tr']); }
      else if (s) { const k = STICKERS.find(x => x[0] === s.dataset.k); Sound.say(k[0], [k[1], 'tr']); App.toast(`${k[0]}: ${k[1]}`); }
      else if (e.target.closest('#gift')) this.gift();
    };
  },
  gift() {
    const q = state(); if (q.got || count() < 3) return;
    const free = STICKERS.filter(s => !D.stickers.includes(s[0])), l = free.length ? free : STICKERS, s = l[Math.floor(Math.random() * l.length)];
    q.got = s[0]; Store.save({ stickers: [...D.stickers, s[0]] }); this.view();
    App.modal(`<h2>${App.esc(Kid.call('Aferin'))}</h2><div class="stk huge">${s[2]()}</div><p><b lang="en">${s[0]}</b> ${s[1]}</p><p>Bugünlük bu kadar! Yarın yeni görevler var.</p><div class="row"><button class="big" data-x>Albüme koy</button></div>`);
    Sound.tone('win'); App.confetti(); Sound.say([`${Kid.call('Aferin')} Bugünün çıkartması:`, 'tr'], s[0], [s[1], 'tr']);
  },
};
}
