/* Ekranlar: ana sayfa, oyun + öğrenme, kelimelerim, resim ekle */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const D = Store.data;

const CATS = [['cars', 'Arabalar', 'cars'], ['letters', 'Harfler', 'letters'], ['math', 'Matematik', 'math'], ['animals', 'Hayvanlar', 'animals'], ['nature', 'Doğa', 'nature'], ['life', 'Hayata dair', 'daily life'], ['mine', 'Bizim resimler', 'our pictures']];
/* Parçaların üstündeki eşleştirme: [ad, düğme yazısı, en çok parça] */
const MODES = { plain: ['Sadece resim', '', 30], num: ['Sayılar', '1 2 3', 30], add: ['Toplama', '2+3', 12], abc: ['Harfler', 'A a', 20] };
const SIZES = [[4, 2, 2], [6, 3, 2], [12, 4, 3], [20, 5, 4], [30, 6, 5]];
let mine = [], cur = null, game = null, learn = null;
const all = () => [...SCENES, ...mine], find = id => all().find(s => s.id === id);
/* Bir kelimenin Türkçesi ve okunuşu; kendi resimlerimizde ailenin yazdığı çeviri önceliklidir */
const trOf = (w, s) => s?.dict?.[w] || WORDS[w]?.[0] || '';
const sayOf = w => WORDS[w]?.[1] || '';

/* Resimden bir nesneyi kare içinde gösterir; r yoksa resmin ortası */
const crop = (s, spot) => {
  const [x, y, r] = spot ? spot.slice(1) : [400, 300, 250], v = Math.min(600, r * 2.5);
  const px = Math.max(0, Math.min(800 - v, x - v / 2)), py = Math.max(0, Math.min(600 - v, y - v / 2));
  return `background-image:url('${s.src}');background-size:${800 / v * 100}% ${600 / v * 100}%;background-position:${px / (800 - v) * 100}% ${v < 600 ? py / (600 - v) * 100 : 0}%`;
};
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3200); };
const starRow = n => `<span class="stars" aria-label="${n} yıldız">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">${ic('star')}</i>`).join('')}</span>`;

/* ---------- Gezinme ---------- */
/* Bölümler: adres -> [başlık, içindeki resim grupları] */
const ROOMS = { yapboz: ['Yapboz', ['cars', 'animals', 'nature', 'life']], harfler: ['Harfler', ['letters']], matematik: ['Matematik', ['math']], resimlerim: ['Bizim resimler', ['mine']] };
const roomOf = s => Object.keys(ROOMS).find(k => ROOMS[k][1].includes(s?.cat)) || 'yapboz';
const VIEW = { oyun: 'play', kelimeler: 'words', resim: 'add', boyama: 'gallery', masallar: 'stories', gorev: 'quest' }, VIEW_IDS = ['home', 'stories', 'story', 'quest', 'cat', 'play', 'game', 'words', 'add', 'gallery', 'paint'];
const viewOf = h => VIEW[h] || (ROOMS[h] ? 'cat' : Lessons.GAMES[h] ? 'game' : h.startsWith('boya-') ? 'paint' : h.startsWith('masal-') ? 'story' : 'home');
/* say: yeni ekran açılınca okunacak sözler */
let line = null;
const go = (h, ...say) => { line = say.length ? say : null; if (location.hash.slice(1) === h) route(); else if (h) location.hash = h; else { history.pushState(null, '', location.pathname + location.search); route(); } };
let shown = null;
function route() {
  const h = location.hash.slice(1); clearConfetti(); let v = viewOf(h);
  if (v === 'play' && !cur && !resume()) v = 'home';
  if (v === 'paint' && !Paint.PAGES.some(p => 'boya-' + p.id === h)) v = 'gallery';
  if (v === 'story' && !Stories.STORIES.some(s => 'masal-' + s.id === h)) v = 'stories';
  if (v === 'add' && !draft) draft = {};
  if (v !== 'play') { game?.destroy(); game = null; cur = null; learn = null; Sound.hush(); }
  if (v !== 'add') draft = null;
  Lessons.stop(); Quest.leave(); $('#tale').innerHTML = ''; Voice.stop(); Sound.lead = line; line = null;
  for (const k of VIEW_IDS) $('#v-' + k).hidden = k !== v;
  ({ home, cat: () => room(h), words: wordsView, add: addView, play() {}, game: () => Lessons.open(h), gallery: Paint.gallery, paint: () => Paint.open(h.slice(5)), stories: Stories.shelf, story: () => Stories.open(h.slice(6)), quest: () => Quest.view() })[v]();
  if (Sound.lead) Sound.say();
  if (shown !== v + h) scrollTo(0, 0); shown = v + h;
}
/* Adres değişince tarayıcı iki olayı birden yollar; ekran bir kez açılsın, okunan söz yarıda kesilmesin */
let popped = '';
addEventListener('popstate', () => { popped = location.href; route(); });
addEventListener('hashchange', () => { const twice = popped === location.href; popped = ''; if (!twice) route(); });

function soundButtons() { for (const b of $$('#sound-home,#sound-play,#sound-game,#sound-cat,#sound-gallery,#sound-shelf,#sound-tale,#sound-quest')) { b.innerHTML = ic(D.sound ? 'say' : 'mute'); b.setAttribute('aria-label', D.sound ? 'Sesi kapat' : 'Sesi aç'); b.setAttribute('aria-pressed', D.sound); } }
for (const b of $$('#sound-home,#sound-play,#sound-game,#sound-cat,#sound-gallery,#sound-shelf,#sound-tale,#sound-quest')) b.onclick = () => { if (D.sound) Sound.hush(); Store.save({ sound: !D.sound }); soundButtons(); if (D.sound) { Sound.tone('star'); if (!Sound.canSpeak) toast('Bu cihazda okuma sesi yok. Kelimelerin okunuşu yazıyla gösterilir.'); } };

/* ---------- Ana sayfa ---------- */
const card = s => `<div class="card"><button data-play="${esc(s.id)}"><img src="${s.src}" alt="" loading="lazy" width="400" height="300"><b lang="en">${esc(s.word)}</b><span>${esc(trOf(s.word, s))}</span>${starRow(D.stars[s.id] || 0)}</button>${s.cat === 'mine' ? `<button class="round mini" data-edit="${esc(s.id)}" aria-label="${esc(s.word)} resmini düzenle">${ic('edit')}</button>` : ''}</div>`;
const games = id => { const g = Object.entries(Lessons.GAMES).filter(([, q]) => q[0] === id); return g.length ? `<div class="games">${g.map(([k, [, t, sub, art]]) => `<button data-game="${k}">${art ? `<svg viewBox="0 -14 ${art.length * 92} 128" aria-hidden="true">${glyphs(art, art.length * 46, 0, 100, '#241a45', 17)}</svg>` : ic('mic')}<span><b>${t}</b>${sub}</span></button>`).join('')}</div>` : ''; };
/* ---------- Resimli menü ---------- */
const art = (body, box = '0 0 400 300') => `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`, put = (k, x, y, z, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${z})">${THINGS[k]()}</g>`;
const crayon = (x, y, rot, a, b) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-17 -62L-7 -92L7 -92L17 -62Z" fill="${b}"/><rect x="-21" y="-64" width="42" height="150" rx="7" fill="${a}"/><rect x="7" y="-64" width="14" height="150" rx="7" fill="${b}"/><rect x="-21" y="-34" width="42" height="9" fill="#fff"/><rect x="-21" y="52" width="42" height="9" fill="#fff"/></g>`;
const MENU = [
  ['gorev', 'Günün görevi', '<span id="q3"></span>'],
  ['yapboz', 'Yapboz', '<canvas id="hero-canvas"></canvas>'],
  ['kelimeler', 'İngilizce kelimeler', () => art(`<path d="M196 26H372Q392 26 392 46V122Q392 142 372 142H262L214 178L222 142H196Q176 142 176 122V46Q176 26 196 26Z" fill="#fff"/>${glyphs('dog', 284, 44, 74, '#241a45', 16)}${put('dog', 128, 196, 1.45)}`)],
  ['harfler', 'Harfler', () => art(glyphs('A', 84, 60, 170, '#ffd12e', 19, '#241a45') + glyphs('B', 206, 40, 170, '#ff8fb8', 19, '#241a45') + glyphs('C', 326, 74, 170, '#7fe0c0', 19, '#241a45'))],
  ['matematik', 'Matematik', () => art(put('apple', 74, 82, .85) + put('apple', 188, 82, .85) + put('apple', 326, 82, .85) + glyphs('2+1', 200, 172, 96, '#fff', 19, '#241a45'))],
  ['boyama', 'Boyama', () => art(`<g transform="rotate(-6 170 150)"><rect x="22" y="42" width="292" height="222" rx="10" fill="#fff"/><g transform="translate(28 48) scale(.35)">${Paint.picture(Paint.PAGES.find(p => p.id === 'butterfly'), { f: { 0: 's', 3: 'g', 4: 'p', 6: 'o', 8: 'y', 9: 'k', 11: 'n', 12: 'r' }, s: [] }, 'width="800" height="600"')}</g></g>${crayon(338, 120, 14, '#e5313f', '#b01c30')}${crayon(300, 218, 62, '#2779ee', '#1a4ea8')}`)],
  ['hafiza', 'Hafıza kartları', () => art([[78, -9, 0], [200, 0, 1], [322, 9, 0]].map(([x, r, b]) => `<g transform="translate(${x} 152) rotate(${r})"><rect x="-56" y="-84" width="112" height="168" rx="18" fill="#241a45" opacity=".25" transform="translate(4 7)"/><rect x="-56" y="-84" width="112" height="168" rx="18" fill="${b ? '#ffd12e' : '#fff'}"/>${b ? '<path d="M0 -40L12 -13 41 -10 19 9 26 38 0 23 -26 38 -19 9 -41 -10 -12 -13Z" fill="#fff"/>' : `<g transform="scale(.64)">${THINGS.cat()}</g>`}</g>`).join(''))],
  ['grupla', 'Eşle ve grupla', () => art(`<circle cx="82" cy="88" r="50" fill="#ff5d6c"/><circle cx="200" cy="88" r="50" fill="#ffd12e"/><circle cx="318" cy="88" r="50" fill="#ff5d6c"/><rect x="36" y="172" width="92" height="92" rx="12" fill="#5fd0ff"/><path d="M200 168L252 262H148Z" fill="#7fe0a0" stroke="#7fe0a0" stroke-width="10" stroke-linejoin="round"/><rect x="272" y="172" width="92" height="92" rx="12" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="16 12"/><path d="M300 204Q302 188 318 188Q336 190 336 206Q334 218 318 224V234M318 249V250" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`)],
  ['gunluk', 'Günlük hayat', () => art(put('sunny', 78, 74, .72) + put('brush teeth', 214, 164, 1.38) + put('sock', 352, 226, .62) + put('soap', 66, 230, .6))],
  ['masallar', 'Masallar', () => art(`<circle cx="322" cy="62" r="40" fill="#fff1b8"/><circle cx="304" cy="52" r="36" fill="var(--c)"/><path d="M200 118Q120 74 36 100V262Q120 238 200 278Q280 238 364 262V100Q280 74 200 118Z" fill="#e5313f"/><path d="M200 122Q124 84 50 106V246Q124 226 200 262Z" fill="#fff"/><path d="M200 122Q276 84 350 106V246Q276 226 200 262Z" fill="#f1e8d6"/><path d="M232 142Q280 122 326 128M232 172Q280 152 326 158M232 202Q280 182 326 188" stroke="#c4b490" stroke-width="8" stroke-linecap="round" fill="none"/>${put('star', 124, 172, .62, -8)}${put('star', 92, 46, .3, 10)}${put('star', 206, 44, .4, -10)}`)],
  ['labirent', 'Labirent', () => art(`<path d="M62 236V66H186V158H288V66M186 158V240H338" stroke="#6b7086" stroke-width="64" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M62 236V66H186V158H288V66M186 158V240H338" stroke="#ffe27a" stroke-width="5" stroke-dasharray="13 15" stroke-linecap="round" fill="none"/>${Art.miniCar(82, 214, .72, '#e5313f', '#b01c30')}<g transform="translate(338 214)"><path d="M-58 -22L0 -62L58 -22Z" fill="#c93a2b"/><path d="M-48 -22H48V52H-48Z" fill="#ffe9c4"/><path d="M-32 -4H32V52H-32Z" fill="#7b8197"/></g>${put('star', 288, 62, .4)}`)],
  ['resimlerim', 'Bizim resimler', () => art(`<g transform="rotate(-8 130 150)"><rect x="24" y="50" width="200" height="190" rx="8" fill="#fff"/><rect x="38" y="64" width="172" height="136" fill="#7fd0f5"/><path d="M38 170Q124 140 210 176V200H38Z" fill="#3dae4c"/></g>${put('car', 120, 152, .95, -8)}<g transform="translate(290 164)"><path d="M-44 -62L-26 -88H26L44 -62Z" fill="#3b3f66"/><rect x="-92" y="-64" width="184" height="134" rx="24" fill="#23263a"/><rect x="-92" y="-22" width="184" height="50" fill="#e5313f"/><circle r="52" cy="4" fill="#fff"/><circle r="40" cy="4" fill="#23263a"/><circle r="26" cy="4" fill="#2f7df0"/><circle cx="-10" cy="-8" r="9" fill="#d9f3ff"/><circle cx="68" cy="-42" r="9" fill="#ffd12e"/></g>`)],
];
function home() {
  if (!$('#menu').children.length) $('#menu').innerHTML = MENU.map(([id, t, a]) => `<button class="m-${id}" data-go="${id}"><span class="art">${typeof a === 'string' ? a : a()}</span><b>${t}</b>${id === 'labirent' ? '<i class="new">Yeni!</i>' : ''}</button>`).join('');
  $('#q3').innerHTML = Quest.tile();
  $('#hello').innerHTML = Kid.name ? `Hoş geldin, <b>${esc(Kid.name)}!</b>` : 'Adın ne?';
  appNote(); heroArt(); if (!Kid.name && !D.nameAsked) { Store.save({ nameAsked: true }); askName(); }
}
/* Yalnızca Android uygulamasında: sürüm bilgisi ve eksik okuma sesi uyarısı */
function appNote() {
  if (!globalThis.Cihaz) return; const s = Cihaz.state(), miss = [['tr', 'Türkçe'], ['en', 'İngilizce']].filter(([k]) => !Cihaz.langs.includes(k)).map(q => q[1]);
  const news = { guncel: 'Oyunlar güncel.', hazir: 'Yeni sürüm indi, bir sonraki açılışta gelecek.', kapali: 'Güncelleme adresine ulaşılamıyor (GitHub deposu gizli olabilir).', yok: 'İnternet olunca güncellemeye bakılacak.' }[s.guncelleme] || '';
  $('#app-note').innerHTML = `${miss.length && s.sesHazir ? `<p><b>Okuma sesi eksik:</b> Telefonda ${miss.join(' ve ')} okuma sesi yok. <button class="link" id="tts-set">Ses ayarlarını aç</button></p>` : ''}<p>Uygulama ${esc(s.apk)}, oyunlar ${esc(s.icerik.slice(0, 7))}. ${news}</p>`;
  const b = $('#tts-set'); if (b) b.onclick = () => Cihaz.voiceSettings();
}
/* Tarayıcılar ilk dokunuştan önce konuşmaya izin vermez; karşılama ilk dokunuşta okunur */
let greeted = false;
const greet = () => { if (greeted || !Kid.name) return []; greeted = true; return [[`Hoş geldin ${Kid.name}!`, 'tr']]; };
$('#v-home').onclick = e => { if (!e.target.closest('button')) { const g = greet(); if (g.length) Sound.say(...g); } };
$('#menu').onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go, ...greet(), [MENU.find(m => m[0] === b.dataset.go)[1], 'tr']); };
$('#hello').onclick = () => { askName(); Sound.say(Kid.name ? [`Merhaba ${Kid.name}!`, 'tr'] : ['Merhaba! Adın ne?', 'tr']); };

/* ---------- Ad ve sesli komut ---------- */
function askName(then) {
  dlg.innerHTML = `<h2>Merhaba! Adın ne?</h2><form id="name-form"><div class="name-row"><input id="kid-name" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" aria-label="Adın" placeholder="Adını yaz" value="${esc(Kid.name)}">${Voice.can ? `<button type="button" class="say" id="name-mic" aria-label="Adını söyle">${ic('mic')}</button>` : ''}</div><p class="hint" id="heard" role="status">${Voice.can ? 'Yazabilir ya da mikrofona dokunup söyleyebilirsin. Sesi yazıya cihazın çevirir.' : 'Oyunlar sana adınla seslensin.'}</p><div class="row"><button class="big">Tamam</button><button type="button" class="big alt" data-x>Şimdi değil</button></div></form>`;
  dlg.querySelector('[data-x]').onclick = () => dlg.close(); dlg.addEventListener('close', () => Voice.stop(), { once: true });
  const mic = $('#name-mic'); if (mic) mic.onclick = () => {
    mic.classList.add('on'); $('#heard').textContent = 'Dinliyorum, adını söyle.';
    Voice.listen((alts, err) => { if (!mic.isConnected) return; mic.classList.remove('on'); const n = alts.length ? Kid.fromSpeech(alts[0]) : ''; if (n) { $('#kid-name').value = n; $('#heard').textContent = 'Doğru duydum mu? Yanlışsa düzelt.'; Sound.say([n, 'tr']); } else $('#heard').textContent = Voice.why(err); });
  };
  $('#name-form').onsubmit = e => { e.preventDefault(); const n = Kid.clean($('#kid-name').value); dlg.close(); setName(n); then?.(); };
  dlg.showModal();
}
function setName(n) { Store.save({ name: n, nameAsked: true }); if (!$('#v-home').hidden) home(); if (n) { greeted = true; toast(`Hoş geldin, ${n}!`); Sound.tone('star'); Sound.say([`Hoş geldin ${n}!`, 'tr']); } }

const STOP = /^(yap|aç|oyna|iste|lütfen|bir|bana|için|git|göster|resm|resim|hadi)/;
/* Söylenen cümleyi ekrana çevirir; anlamazsa false */
function obey(raw) {
  const t = lowTR(raw).replace(/[^\p{L}\p{M}\d ]/gu, ' ').replace(/ +/g, ' ').trim(), words = t.split(' '), has = (...l) => words.some(w => l.some(s => w.startsWith(s)));
  const like = tr => { const l = lowTR(tr).split(' '); return words.some(w => w.length > 2 && !STOP.test(w) && l.some(q => q.length > 2 && (q.startsWith(w) || w.startsWith(q)))); };
  const ok = (h, name) => { go(h, [`${Kid.name ? `Tamam ${Kid.name}!` : 'Tamam!'} ${name}.`, 'tr']); return true; };
  const me = t.match(/(?:^| )(?:adım|ismim) (\p{L}+)/u); if (me && !/^(ne|yaz|çiz)/.test(me[1])) { setName(Kid.clean(me[1])); return true; }
  if (/ad(ım|ın) ne/.test(t)) { if (Kid.name) { toast(`Senin adın ${Kid.name}.`); Sound.say([`Senin adın ${Kid.name}.`, 'tr']); } else askName(); return true; }
  if (has('menü', 'menu', 'anasayfa') || /ana sayfa/.test(t)) return ok('', 'Menü');
  if (has('ses') && has('kapat', 'kıs')) { Sound.hush(); Store.save({ sound: false }); soundButtons(); toast('Ses kapandı.'); return true; }
  if (has('ses') && has('aç')) { Store.save({ sound: true }); soundButtons(); toast('Ses açıldı.'); Sound.tone('star'); return true; }
  if (has('boya')) { const p = Paint.PAGES.find(p => !p.free && like(WORDS[p.word][0])); return p ? ok('boya-' + p.id, `${WORDS[p.word][0]} boyayalım`) : ok('boyama', 'Boyama'); }
  const draw = has('yaz', 'çiz'); if (draw && has('ad')) return ok('ad-ciz', 'Adını yazalım'); if (draw && has('harf')) return ok('harf-ciz', 'Harf çizelim'); if (draw && has('sayı', 'rakam')) return ok('sayi-ciz', 'Sayı çizelim');
  if (has('görev')) return ok('gorev', 'Günün görevi');
  if (has('masal', 'hikaye', 'hikâye', 'öykü')) { const m = Stories.STORIES.find(s => lowTR(s.t).split(' ').some(q => q.length > 3 && words.some(w => w.startsWith(q)))); return m ? ok('masal-' + m.id, m.t) : ok('masallar', 'Masallar'); }
  if (has('labirent', 'nokta')) { if (has('nokta')) Store.save({ lineKind: 'nokta' }); return ok('labirent', has('nokta') ? 'Nokta birleştirme' : 'Labirent'); }
  if (has('hafıza', 'kart')) return ok('hafiza', 'Hafıza kartları');
  if (has('grup', 'eşle', 'farklı', 'ayır')) return ok('grupla', 'Eşle ve grupla');
  if (has('günlük', 'çöp')) return ok('gunluk', 'Günlük hayat');
  if (has('harf', 'alfabe')) return ok('harfler', 'Harfler');
  if (has('matematik', 'sayı', 'topla', 'çıkar', 'rakam')) return ok('matematik', 'Matematik');
  if (has('tekrar', 'söyle')) return ok('tekrar', 'Dinle ve tekrar et');
  if (has('kelime', 'ingilizce')) return ok('kelimeler', 'İngilizce kelimeler');
  /* Önce yapbozun adı, sonra boyama sayfası, sonra resmin içindeki nesneler aranır */
  const pool = all().filter(s => !['letters', 'math'].includes(s.cat)), page = Paint.PAGES.find(p => !p.free && like(WORDS[p.word][0])); let s = pool.find(s => like(trOf(s.word, s)));
  if (!s && page) return ok('boya-' + page.id, `${WORDS[page.word][0]} boyayalım`);
  s ||= pool.find(s => s.spots.some(q => like(trOf(q[0], s)))); if (s) { go(roomOf(s), [`${trOf(s.word, s)} yapbozu.`, 'tr']); setTimeout(() => { if (!dlg.open) choose(s); }, 60); return true; }
  if (has('yapboz', 'puzzle')) return ok('yapboz', 'Yapboz');
  if (has('resim', 'fotoğraf')) return ok('resimlerim', 'Bizim resimler');
  return false;
}
function command() {
  const on = b => { for (const m of $$('.mic')) m.classList.toggle('on', b); };
  on(true); toast('Dinliyorum. “Yapboz”, “kedi boya” ya da “hafıza” diyebilirsin.');
  Voice.listen((alts, err) => { on(false); if (!alts.length) return toast(Voice.why(err)); $('#toast').classList.remove('on'); if (!alts.some(obey)) { toast(`“${alts[0]}” dedin, bunu bilmiyorum. “Yapboz”, “boyama” ya da “hafıza” diyebilirsin.`); Sound.say(['Bunu anlayamadım. Yapboz, boyama ya da hafıza diyebilirsin.', 'tr']); } });
}
/* Mikrofon ilk kez açılmadan önce bir büyüğe sorulur */
function askMic(fn) { if (D.micOk) return fn(); Sound.hush(); ask('Mikrofon açılsın mı?', 'Mikrofon yalnızca düğmeye basınca dinler. Sesi yazıya telefonunuz ya da tarayıcınız çevirir; bunun için sesi Google gibi bir sunucuya gönderebilir. Bunu bir büyüğün onaylasın.', 'Aç', () => { Store.save({ micOk: true }); fn(); }); }
for (const b of $$('.mic')) { b.hidden = !Voice.can; b.onclick = () => { if (b.classList.contains('on')) { Voice.stop(); for (const m of $$('.mic')) m.classList.remove('on'); $('#toast').classList.remove('on'); return; } askMic(command); }; }
$('#mic-note').hidden = !Voice.can;

/* ---------- Bölüm sayfası ---------- */
function room(id) {
  const [title, cats] = ROOMS[id], list = CATS.filter(c => cats.includes(c[0])), run = D.run && find(D.run.id), here = run && cats.includes(run.cat);
  $('#cat-title').textContent = title; $('#v-cat').className = 'view room-' + id; $('#jump').hidden = list.length < 2;
  $('#jump').innerHTML = list.map(([id, t]) => `<a href="#${id}" data-to="${id}">${t}</a>`).join('');
  $('#cats').innerHTML = (here ? `<button class="resume" id="start"><img src="${run.src}" alt=""><span><b>Yapboza devam et</b>${D.run.placed.length} / ${D.run.n} parça yerinde</span></button>` : '') + list.map(([id, t, en]) => {
    const l = all().filter(s => s.cat === id);
    return `<section class="cat ${id}" id="${id}"><div class="in">${list.length > 1 ? `<h2>${t} <span lang="en">${en}</span></h2>` : ''}${games(id)}<div class="grid">${l.map(card).join('')}${id === 'mine' ? `<button class="add" id="add-card">${ic('photo')}<b>Resim ekle</b><span>Oyuncak arabanın, ailenin ya da gezinizin fotoğrafı yapboz olsun</span></button>` : ''}</div></div></section>`;
  }).join('');
  $('#add-card')?.addEventListener('click', newPhoto); $('#start')?.addEventListener('click', () => go('oyun'));
}
$('#jump').onclick = e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); $('#' + a.dataset.to).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); } };
$('#cats').onclick = e => { const g = e.target.closest('[data-game]'); if (g) return go(g.dataset.game); const p = e.target.closest('[data-play]'), d = e.target.closest('[data-edit]'); if (d) editPhoto(find(d.dataset.edit)); else if (p) choose(find(p.dataset.play)); };
for (const b of $$('[data-home]')) b.onclick = () => { const g = Lessons.GAMES[location.hash.slice(1)]; go(g ? Object.keys(ROOMS).find(k => ROOMS[k][1].includes(g[0])) || (g[0] === 'words' ? 'kelimeler' : '') : location.hash === '#resim' ? 'resimlerim' : ''); };
$('#tale-back').onclick = () => go('masallar');
$('#play-home').onclick = () => go(roomOf(cur));
$('#paint-back').onclick = () => go('boyama');
$('#reset').onclick = () => ask('Yıldızlar ve kelimeler sıfırlansın mı?', 'Eklediğiniz resimler ve boyamalar kalır.', 'Sıfırla', () => { Store.reset(); toast('Sıfırlandı.'); });

/* Kapak görseli: gerçek yapboz parçalarıyla yarım kalmış bir yapboz */
async function heroArt() {
  const cv = $('#hero-canvas'), img = await picture(SCENES[0]); const W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), x = cv.getContext('2d'); cv.width = W * dpr; cv.height = H * dpr; x.scale(dpr, dpr);
  const bw = Math.min(W * .84, H * .8 * 4 / 3), bh = bw * .75, ox = (W - bw) * .3, oy = (H - bh) * .22, w = bw / 4, h = bh / 3;
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(ox - 9, oy - 9, bw + 18, bh + 18, 16); x.fill(); x.fillStyle = '#d9e6f7'; x.fillRect(ox, oy, bw, bh);
  const out = { 3: [.24, .2, .16], 7: [.3, .95, -.2], 9: [-.7, .4, -.14] };
  const ps = cutPieces(4, 3, 21).map(p => ({ ...p, path: pieceOutline(w, h, p.e), o: out[p.i] })).sort((a, b) => !!a.o - !!b.o);
  for (const p of ps) {
    x.save(); x.translate(ox + (p.c + .5) * w, oy + (p.r + .5) * h); if (p.o) { x.translate(p.o[0] * w, p.o[1] * h); x.rotate(p.o[2]); } x.translate(-w / 2, -h / 2);
    if (p.o) { x.save(); x.shadowColor = 'rgba(40,20,60,.4)'; x.shadowBlur = 14 * dpr; x.shadowOffsetY = 7 * dpr; x.fill(p.path); x.restore(); }
    x.clip(p.path); x.drawImage(img, -p.c * w, -p.r * h, bw, bh);
    x.lineWidth = 3; x.save(); x.translate(1.2, 1.4); x.strokeStyle = 'rgba(255,255,255,.55)'; x.stroke(p.path); x.restore(); x.translate(-1.2, -1.4); x.strokeStyle = 'rgba(20,16,50,.4)'; x.stroke(p.path); x.restore();
  }
}
let heroT; addEventListener('resize', () => { clearTimeout(heroT); heroT = setTimeout(() => { if (!$('#v-home').hidden) heroArt(); }, 150); });
const pics = new Map();
const picture = s => { if (!pics.has(s.src)) pics.set(s.src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s.src; })); return pics.get(s.src); };

/* ---------- Pencereler ---------- */
const dlg = $('#dlg');
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
function choose(s) {
  dlg.innerHTML = `<h2>Kaç parça olsun?</h2><img class="prev" src="${s.src}" alt=""><div class="sizes">${SIZES.map(([n, c, r]) => `<button data-n="${n}" class="${n === D.pieces ? 'on' : ''}"><span class="mini-grid" style="grid-template-columns:repeat(${c},1fr)">${'<i></i>'.repeat(c * r)}</span><b>${n}</b><span lang="en">${NUMBERS[n]}</span></button>`).join('')}</div><h3>Parçalarda ne olsun?</h3><div class="modes" role="group">${Object.entries(MODES).map(([k, [t, art]]) => `<button data-m="${k}"><i>${art || `<img src="${s.src}" alt="">`}</i>${t}</button>`).join('')}</div><button class="link" data-x>Vazgeç</button>`;
  const mode = m => { Store.save({ mode: m }); for (const b of dlg.querySelectorAll('[data-m]')) b.setAttribute('aria-pressed', b.dataset.m === m); for (const b of dlg.querySelectorAll('[data-n]')) b.disabled = +b.dataset.n > MODES[m][2]; };
  mode(MODES[D.mode] ? D.mode : 'plain'); dlg.querySelector('.modes').onclick = e => { const b = e.target.closest('[data-m]'); if (b) mode(b.dataset.m); };
  dlg.querySelector('[data-x]').onclick = () => dlg.close();
  for (const b of dlg.querySelectorAll('[data-n]')) b.onclick = () => { dlg.close(); start(s, +b.dataset.n); };
  dlg.showModal();
}
function ask(title, text, yes, fn) {
  dlg.innerHTML = `<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button class="big warn" data-y>${yes}</button><button class="big alt" data-x>Vazgeç</button></div>`;
  dlg.querySelector('[data-x]').onclick = () => dlg.close(); dlg.querySelector('[data-y]').onclick = () => { dlg.close(); fn(); }; dlg.showModal();
}

/* ---------- Oyun ---------- */
function start(s, n) { Store.save({ pieces: n, run: { id: s.id, n, mode: n > MODES[D.mode][2] ? 'plain' : D.mode, seed: 1 + Math.floor(Math.random() * 1e9), placed: [] } }); cur = null; if (location.hash === '#oyun') { game?.destroy(); resume(); } else go('oyun'); }
/* Eşleştirme etiketleri: yuvada 5, parçada 2+3 gibi; read okunacak cümledir */
function tagsFor(run) {
  const { mode, n } = run; if (!mode || mode === 'plain') return null;
  const slot = [], piece = [], read = [];
  for (let i = 0; i < n; i++) {
    const k = i + 1;
    if (mode === 'abc') { const L = String.fromCharCode(65 + i); slot.push(L); piece.push(L.toLowerCase()); read.push([`Letter ${L}`]); }
    else if (mode === 'add') { const a = k === 1 ? 1 : 1 + (run.seed + i * 7) % (k - 1), b = k - a; slot.push(String(k)); piece.push(`${a}+${b}`); read.push([`${NUMBERS[a]} plus ${NUMBERS[b]} is ${NUMBERS[k]}`, [`${a} artı ${b}, ${k} eder.`, 'tr']]); }
    else { slot.push(String(k)); piece.push(String(k)); read.push([NUMBERS[k], [String(k), 'tr']]); }
  }
  return { slot, piece, read };
}
function resume() {
  const run = D.run, s = run && find(run.id), size = run && SIZES.find(z => z[0] === run.n); if (!s || !size) return false;
  cur = s; learn = null; $('#v-play').hidden = false; $('#stage').hidden = false; $('#learn').hidden = true;
  $('#v-play').className = 'view fixed ' + s.cat; $('#play-help').hidden = $('#play-ghost').hidden = false;
  $('#play-word').innerHTML = ic('say') + `<span><b lang="en">${esc(s.word)}</b><small>${esc(trOf(s.word, s))}</small></span>`;
  $('#play-ghost').setAttribute('aria-pressed', D.ghost); $('#play-count').textContent = `${run.placed.length} / ${run.n}`;
  const tags = tagsFor(run), font = document.fonts?.load('800 20px "Baloo 2"', '1Aa').catch(() => {});
  Promise.race([font, new Promise(r => setTimeout(r, 900))]).then(() => picture(s)).then(img => {
    if (cur !== s || D.run !== run) return;
    game?.destroy();
    game = globalThis.jigsaw = new Jigsaw({ stage: $('#stage'), img, tags, cols: size[1], rows: size[2], seed: run.seed, placed: run.placed, ghost: D.ghost,
      onPlace(n, total, p) {
        run.placed.push(p.i); Store.save({ run }); Sound.tone('place');
        const t = tags && (tags.slot[p.i] === tags.piece[p.i] ? tags.slot[p.i] : run.mode === 'add' ? `${tags.piece[p.i]}=${tags.slot[p.i]}` : `${tags.slot[p.i]} ${tags.piece[p.i]}`);
        $('#play-count').innerHTML = `${n} / ${total} <b lang="en">${t || NUMBERS[n]}</b>`; Sound.say(...(tags ? tags.read[p.i] : [NUMBERS[n], [String(n), 'tr']]));
      },
      onDone() { if (cur === s) finish(s); } });
    Sound.say(s.word, [trOf(s.word, s), 'tr']);
  }, () => { toast('Bu resim açılamadı.'); Store.save({ run: null }); go(''); });
  return true;
}
$('#play-word').onclick = () => cur && Sound.say(cur.word, [trOf(cur.word, cur), 'tr']);
$('#play-help').onclick = () => game?.help();
$('#play-ghost').onclick = e => { Store.save({ ghost: !D.ghost }); game?.setGhost(D.ghost); e.currentTarget.setAttribute('aria-pressed', D.ghost); };

/* ---------- Öğrenme: keşfet, bul, seç ---------- */
const award = n => { if ((D.stars[cur.id] || 0) < n) { D.stars[cur.id] = n; Store.save({}); } Sound.tone('star'); };
const clearConfetti = () => $$('.confetti').forEach(b => b.remove());
function confetti() {
  if (calm.matches) return; const b = document.createElement('div'); b.className = 'confetti'; const c = ['#ffd12e', '#e5313f', '#2779ee', '#3dae4c', '#ff7a1f', '#c06be0'];
  b.innerHTML = Array.from({ length: 44 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 6]};animation-delay:${Math.random() * .5}s;animation-duration:${1.5 + Math.random()}s"></i>`).join('');
  clearConfetti(); document.body.append(b); setTimeout(() => b.remove(), 3400);
}
function finish(s) {
  Quest.hit('yapboz', true);
  const n = D.run?.n || D.pieces;
  Store.save({ run: null, words: [...new Set([...D.words, s.word, ...s.spots.map(q => q[0])])] });
  Sound.tone('win'); confetti(); game?.destroy(); game = null; award(1);
  learn = { s, n, phase: 'explore', sel: s.word };
  $('#stage').hidden = true; $('#learn').hidden = false; $('#play-help').hidden = $('#play-ghost').hidden = true; $('#play-count').innerHTML = starRow(1);
  $('#pic').innerHTML = `<div class="frame"><img src="${s.src}" alt="${esc(trOf(s.word, s))}">${s.spots.map(([w, x, y], i) => `<button class="spot" data-i="${i}" style="left:${x / 8}%;top:${y / 6}%"><i></i></button>`).join('')}</div>`;
  explore(); setTimeout(() => learn?.phase === 'explore' && Sound.say([s.word], [trOf(s.word, s), 'tr'], [s.en || '', 'en']), 700);
}
const label = on => { if (learn.phase !== 'explore') $('#learn').scrollTop = 0; $$('#pic .spot').forEach((b, i) => { b.setAttribute('aria-label', on ? learn.s.spots[i][0] : `${i + 1}. nokta`); b.className = 'spot'; b.querySelector('i').textContent = ''; }); };
/* Kenara yakın kelime etiketi resmin dışına taşmasın diye içeri doğru açılır */
const tag = (b, w) => { const x = parseFloat(b.style.left); b.classList.add('on'); if (x < 18) b.classList.add('l'); if (x > 82) b.classList.add('r'); b.querySelector('i').textContent = w; };
function explore() {
  const { s } = learn; learn.phase = 'explore'; label(true); const w = learn.sel, main = w === s.word, L = s.letters?.[w];
  $('#panel').innerHTML = `<div class="now"><button class="say" id="say-now" aria-label="Dinle">${ic('say')}</button><div>${L ? `<em lang="en">${L} ${L.toLowerCase()}</em>` : ''}<b lang="en">${esc(w)}</b><span>${esc(trOf(w, s))}</span>${sayOf(w) ? `<small>okunuşu: ${esc(sayOf(w))}</small>` : ''}</div></div>
    ${s.spots.length ? `<p class="hint">Resimdeki noktalara dokun, İngilizcesini dinle.</p>` : ''}
    ${s.en ? `<button class="line" id="say-en">${ic('say')}<span><b lang="en">${esc(s.en)}</b><br>${esc(s.tr)}</span></button>` : ''}
    ${s.fact ? `<button class="line fact" id="say-fact">${ic('say')}<span><b>${s.cat === 'mine' ? 'Bizim notumuz' : 'Biliyor musun?'}</b><br>${esc(s.fact)}</span></button>` : ''}
    <button class="big" id="next">${s.spots.length ? 'Bul oyununa geç' : 'Seç oyununa geç'}</button>`;
  $('#say-now').onclick = () => Sound.say(L ? `Letter ${L}. ${w}.` : w, [trOf(w, s), 'tr']);
  if (s.en) $('#say-en').onclick = () => Sound.say(s.en, [s.tr, 'tr']);
  if (s.fact) $('#say-fact').onclick = () => Sound.say([s.fact, 'tr']);
  $('#next').onclick = () => s.spots.length ? findGame() : pickGame();
  if (!main) { const i = s.spots.findIndex(q => q[0] === w), b = $$('#pic .spot')[i]; tag(b, w); }
}
$('#pic').onclick = e => {
  const b = e.target.closest('.spot'); if (!b || !learn) return; const w = learn.s.spots[b.dataset.i][0];
  if (learn.phase === 'explore') { const L = learn.s.letters?.[w]; learn.sel = w; explore(); Sound.say(L ? `Letter ${L}. ${w}.` : w, [trOf(w, learn.s), 'tr']); }
  else if (learn.phase === 'find' && !learn.wait) {
    const goal = learn.todo[0];
    if (w === goal) {
      learn.wait = true; tag(b, w); Sound.tone('place'); Sound.say('Yes! ' + w, [trOf(w, learn.s), 'tr']); $('#msg').textContent = `Evet! ${w} = ${trOf(w, learn.s)}`;
      const l = learn; setTimeout(() => { if (learn !== l) return; l.wait = false; l.todo.shift(); l.todo.length ? askFind() : (award(2), $('#play-count').innerHTML = starRow(2), pickGame()); }, 1700);
    } else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); Sound.tone('no'); $('#msg').textContent = `Bu ${w} (${trOf(w, learn.s)}). ${goal} = ${trOf(goal, learn.s)}. Bir daha dene.`; Sound.say([`Bu ${trOf(w, learn.s)}.`, 'tr'], goal); }
  }
};
function findGame() { clearConfetti(); learn.phase = 'find'; learn.todo = shuffle(learn.s.spots.map(q => q[0])).slice(0, 3); learn.of = learn.todo.length; askFind(); }
function askFind() {
  label(false); const w = learn.todo[0], L = learn.s.letters?.[w], q = L ? `Find letter ${L}!` : `Find: ${w}!`;
  $('#panel').innerHTML = `<p class="hint">Dinle ve resimde bul (${learn.of - learn.todo.length + 1} / ${learn.of})</p><div class="now"><button class="say" id="say-now" aria-label="Tekrar dinle">${ic('say')}</button><div>${L ? `<b lang="en">${L} ${L.toLowerCase()}</b><small>okunuşu: ${Lessons.LETTERSAY[L]}</small>` : `<b lang="en">${esc(w)}</b>${sayOf(w) ? `<small>okunuşu: ${esc(sayOf(w))}</small>` : ''}`}</div></div><p id="msg" role="status">Bulduğun noktaya dokun.</p>`;
  const ask = () => Sound.say(['Resimde bul.', 'tr'], q); $('#say-now').onclick = ask; ask();
}
/* Ortak "dinle ve doğru resmi seç" sorusu */
function quiz(box, goal, wrong, title, done) {
  let miss = 0, over = false; const opts = shuffle([goal, ...wrong]);
  box.innerHTML = `<p class="hint">${title}</p><div class="now"><button class="say" id="say-now" aria-label="Tekrar dinle">${ic('say')}</button><div><b lang="en">${esc(goal.w)}</b>${sayOf(goal.w) ? `<small>okunuşu: ${esc(sayOf(goal.w))}</small>` : ''}</div></div><div class="opts">${opts.map((o, i) => `<button data-i="${i}" style="${esc(crop(o.s, o.spot))}" aria-label="${i + 1}. resim"></button>`).join('')}</div><p id="msg" role="status">Doğru resme dokun.</p>`;
  const hear = () => Sound.say(['Doğru resmi seç.', 'tr'], goal.w); box.querySelector('#say-now').onclick = hear; hear();
  for (const b of box.querySelectorAll('.opts button')) b.onclick = () => {
    if (over) return; const o = opts[b.dataset.i], m = box.querySelector('#msg');
    if (o === goal) { over = true; b.classList.add('yes'); Sound.tone('place'); Sound.say('Yes! ' + goal.w, [trOf(goal.w, goal.s), 'tr']); m.textContent = `Evet! ${goal.w} = ${trOf(goal.w, goal.s)}`; setTimeout(() => done(!miss), 1700); }
    else { miss++; b.classList.add('no'); b.disabled = true; Sound.tone('no'); m.textContent = `Bu ${o.w} (${trOf(o.w, o.s)}). Bir daha dene.`; Sound.say([`Bu ${trOf(o.w, o.s)}.`, 'tr'], goal.w); }
  };
}
function pickGame() {
  const { s } = learn, l = learn; l.phase = 'pick'; label(false); $('#pic .frame').classList.add('rest');
  const same = SCENES.filter(o => o !== s && o.word !== s.word && (s.cat === 'mine' || o.cat === s.cat));
  quiz($('#panel'), { w: s.word, s }, shuffle(same).slice(0, 2).map(o => ({ w: o.word, s: o })), 'Dinle ve doğru resmi seç', () => { if (learn !== l) return; award(3); confetti(); result(); });
}
function result() {
  const { s, n } = learn; learn.phase = 'done'; $('#pic .frame').classList.remove('rest'); $('#play-count').innerHTML = starRow(3);
  const list = all().filter(o => o.cat === s.cat), next = list.slice(list.indexOf(s) + 1).concat(SCENES).find(o => o !== s && !D.stars[o.id]) || SCENES.find(o => o !== s);
  const more = SIZES.find(z => z[0] > n);
  $('#panel').innerHTML = `<div class="won">${starRow(3)}<h2>${esc(Kid.call('Aferin'))} <span lang="en">Well done!</span></h2></div><div class="chips">${[s.word, ...s.spots.map(q => q[0])].map(w => `<button data-w="${esc(w)}"><b lang="en">${esc(w)}</b> ${esc(trOf(w, s))}</button>`).join('')}</div>
    <button class="big" id="next">Sıradaki yapboz</button>${more ? `<button class="big alt" id="harder">Aynısını ${more[0]} parça yap</button>` : ''}<button class="link" id="again">Resmi tekrar keşfet</button>`;
  Sound.say([Kid.call('Aferin'), 'tr'], 'Well done!'); $('.chips').onclick = e => { const b = e.target.closest('[data-w]'); if (b) Sound.say(b.dataset.w, [trOf(b.dataset.w, s), 'tr']); };
  $('#next').onclick = () => choose(next); if (more) $('#harder').onclick = () => start(s, more[0]); $('#again').onclick = () => { learn.sel = s.word; explore(); };
}

/* ---------- Kelimelerim ---------- */
const THEMES = [['learned', 'Öğrendiklerim'], ['cars', 'Arabalar'], ['animals', 'Hayvanlar'], ['nature', 'Doğa'], ['life', 'Hayata dair'], ['letters', 'Eşyalar'], ['math', 'Sayılar, şekiller'], ['mine', 'Bizim resimler']];
let theme = null;
/* Bir konunun kelimeleri, her biri kendi resmiyle; "Öğrendiklerim" yapbozlarda görülenlerdir */
const wordsOf = t => {
  const have = new Set(D.words), seen = new Set(), out = [];
  for (const s of all()) {
    if (t === 'learned' ? !D.stars[s.id] : s.cat !== t) continue; const title = !['letters', 'math'].includes(s.cat);
    for (const [w, spot] of [...(title ? [[s.word]] : []), ...s.spots.map(q => [q[0], q])]) if ((t !== 'learned' || have.has(w)) && !seen.has(w)) { seen.add(w); out.push({ w, s, spot }); }
  }
  return out;
};
function wordsView() {
  const have = new Set(D.words), tabs = THEMES.filter(([k]) => wordsOf(k).length); if (!tabs.some(q => q[0] === theme)) theme = 'cars';
  const l = wordsOf(theme); $('#word-game').hidden = l.length < 4;
  $('#themes').innerHTML = tabs.map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === theme}">${t}</button>`).join('');
  $('#words').innerHTML = `${games('words')}<div class="book">${l.map((o, i) => `<button data-i="${i}"><i style="${esc(crop(o.s, o.spot))}"></i><b lang="en">${esc(o.w)}</b><span>${esc(trOf(o.w, o.s))}</span>${sayOf(o.w) ? `<small>${esc(sayOf(o.w))}</small>` : ''}${have.has(o.w) ? `<em aria-label="Öğrenildi">${ic('star')}</em>` : ''}</button>`).join('')}</div>`;
  $('#words').onclick = e => { const g = e.target.closest('[data-game]'); if (g) return go(g.dataset.game); const b = e.target.closest('.book [data-i]'); if (b) { const o = l[b.dataset.i]; for (const x of $$('.book .lit')) x.classList.remove('lit'); b.classList.add('lit'); Sound.say(o.w, [trOf(o.w, o.s), 'tr']); } };
}
$('#themes').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { theme = b.dataset.t; Sound.hush(); wordsView(); } };
$('#word-game').onclick = () => {
  const pool = wordsOf(theme), goals = shuffle(pool).slice(0, 5); let i = 0, good = 0; const box = $('#words'); $('#word-game').hidden = true; box.onclick = null; box.innerHTML = '<div class="game"></div>'; const mark = theme;
  const step = () => {
    if ($('#v-words').hidden || theme !== mark || !box.querySelector('.game')) return;
    if (i === goals.length) {
      confetti(); Sound.tone('win'); Sound.say([Kid.call('Aferin'), 'tr'], 'Well done!'); Store.save({ words: [...new Set([...D.words, ...goals.map(g => g.w)])] }); Quest.hit('kelimeler');
      box.innerHTML = `<div class="empty"><h2>${esc(Kid.call('Aferin'))} <span lang="en">Well done!</span></h2><p>${goals.length} kelimenin ${good} tanesini ilk seferde bildin.</p><div class="row"><button class="big" id="g-again">Bir daha oyna</button><button class="big alt" id="g-back">Kelimelerime dön</button></div></div>`;
      $('#g-again').onclick = () => $('#word-game').click(); $('#g-back').onclick = wordsView; return;
    }
    const g = goals[i]; box.innerHTML = '<div class="game"></div>';
    quiz(box.firstChild, g, shuffle(pool.filter(o => o !== g)).slice(0, 3), `Dinle ve doğru resmi seç (${i + 1} / ${goals.length})`, first => { i++; good += first; step(); });
  };
  step();
};

/* ---------- Resim ekle ---------- */
let draft = null;
$('#tr-words').innerHTML = Object.keys(TR2EN).map(w => `<option value="${esc(w)}">`).join('');
function newPhoto() { draft = {}; go('resim'); }
function editPhoto(s) { draft = { id: s.id, src: s.src, word: s.word, tr: trOf(s.word, s), note: s.fact, pins: s.spots.map(([w, x, y]) => ({ en: w, tr: trOf(w, s), x, y })) }; go('resim'); }
$('#file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f || !draft) return;
  const url = URL.createObjectURL(f), img = new Image();
  img.onload = () => { if (draft) { draft.img = img; draft.src = null; cropStep(); } };
  img.onerror = () => toast('Bu dosya açılamadı. JPG ya da PNG bir resim seç.');
  img.src = url;
};
function addView() {
  $('#add-title').textContent = draft.id ? 'Resmi düzenle' : 'Kendi resmini ekle';
  if (draft.src) return detailStep();
  $('#add').innerHTML = `<button class="drop" id="pick-file">${ic('photo')}<b>Fotoğraf seç ya da çek</b><span>Oyuncak arabalarınız, evcil hayvanınız, aileniz, gittiğiniz yerler</span></button><p class="hint">Yan çevrilmiş (yatay) ve nesnesi büyük görünen fotoğraflar en güzel yapbozu yapar.</p>`;
  const b = $('#pick-file'); b.onclick = () => $('#file').click();
  b.ondragover = e => e.preventDefault(); b.ondrop = e => { e.preventDefault(); const dt = e.dataTransfer; if (dt.files.length) { $('#file').files = dt.files; $('#file').onchange({ target: $('#file') }); } };
}
function cropStep() {
  const { img } = draft;
  $('#add').innerHTML = `<h2>Resmi yerleştir</h2><canvas id="crop" width="1200" height="900" aria-label="Resmi sürükleyerek yerleştir"></canvas><label class="zoom" for="zoom">Yakınlaştır <input type="range" id="zoom" min="1" max="4" step=".02" value="1"></label><div class="row"><button class="big" id="crop-ok">Bu kareyi kullan</button><button class="big alt" id="crop-other">Başka resim</button></div>`;
  const cv = $('#crop'), x = cv.getContext('2d'), base = Math.max(1200 / img.naturalWidth, 900 / img.naturalHeight); let k = base, cx = img.naturalWidth / 2, cy = img.naturalHeight / 2, last;
  const draw = () => { const w = 600 / k, h = 450 / k; cx = Math.max(w, Math.min(img.naturalWidth - w, cx)); cy = Math.max(h, Math.min(img.naturalHeight - h, cy)); x.fillStyle = '#fff'; x.fillRect(0, 0, 1200, 900); x.drawImage(img, 600 - cx * k, 450 - cy * k, img.naturalWidth * k, img.naturalHeight * k); };
  draw();
  $('#zoom').oninput = e => { k = base * e.target.value; draw(); };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); last = [e.clientX, e.clientY]; };
  cv.onpointermove = e => { if (!last) return; const f = 1200 / cv.clientWidth / k; cx -= (e.clientX - last[0]) * f; cy -= (e.clientY - last[1]) * f; last = [e.clientX, e.clientY]; draw(); };
  cv.onpointerup = cv.onpointercancel = () => { last = null; };
  $('#crop-ok').onclick = () => { draft.src = cv.toDataURL('image/jpeg', .86); URL.revokeObjectURL(img.src); draft.img = null; draft.fresh = true; if (draft.pins?.length) { draft.pins = []; toast('Resim değişti, kelime noktalarını yeniden ekle.'); } detailStep(); };
  $('#crop-other').onclick = () => $('#file').click();
}
function detailStep() {
  const d = draft; d.pins ||= [];
  $('#add').innerHTML = `<div class="two"><div><div class="frame" id="pin-pic"><img src="${esc(d.src)}" alt="Seçtiğin resim"></div><p class="hint">Resimde bir şeye dokun ve adını yaz: tekerlek, kapı, anne... Çocuğun yapbozdan sonra bunları İngilizce öğrenir. En çok 6 nokta.</p></div>
    <form id="form"><h2>Bu resimde ne var?</h2><div class="pair"><label for="f-tr">Türkçesi<input id="f-tr" list="tr-words" autocomplete="off" maxlength="40" placeholder="oyuncak araba" value="${esc(d.tr || '')}"></label><label for="f-en">İngilizcesi<input id="f-en" lang="en" autocomplete="off" maxlength="40" placeholder="toy car" value="${esc(d.word || '')}"></label></div>
    <p class="hint" id="auto" role="status">Bildiğim kelimelerin İngilizcesini kendim yazarım.</p><h3>Resimdeki kelimeler</h3><div id="pins"></div>
    <label for="f-note">Notunuz (isteğe bağlı)<textarea id="f-note" rows="2" maxlength="240" placeholder="Bu arabayı doğum gününde aldık.">${esc(d.note || '')}</textarea></label>
    <div class="row"><button class="big">Kaydet</button><button type="button" class="big alt" id="f-other">Resmi değiştir</button>${d.id ? '<button type="button" class="link" id="f-del">Resmi sil</button>' : ''}</div></form></div>`;
  const auto = (tr, en) => { tr.addEventListener('input', () => { const w = TR2EN[lowTR(tr.value)]; if (w && (!en.value || en.dataset.auto)) { en.value = w; en.dataset.auto = 1; en.dispatchEvent(new Event('change')); } else if (en.dataset.auto && !w) { en.value = ''; en.dispatchEvent(new Event('change')); } }); en.addEventListener('input', () => { delete en.dataset.auto; }); };
  const keep = () => { d.tr = $('#f-tr').value; d.word = $('#f-en').value; d.note = $('#f-note').value; };
  auto($('#f-tr'), $('#f-en')); $('#form').oninput = keep; $('#f-en').onchange = keep;
  const pins = focus => {
    $$('#pin-pic .spot').forEach(b => b.remove());
    $('#pin-pic').insertAdjacentHTML('beforeend', d.pins.map((p, i) => `<span class="spot on" style="left:${p.x / 8}%;top:${p.y / 6}%"><i>${i + 1}</i></span>`).join(''));
    $('#pins').innerHTML = d.pins.map((p, i) => `<div class="pin"><b>${i + 1}</b><input id="p-tr-${i}" list="tr-words" autocomplete="off" maxlength="30" placeholder="Türkçesi" aria-label="${i + 1}. kelimenin Türkçesi" value="${esc(p.tr)}"><input id="p-en-${i}" lang="en" autocomplete="off" maxlength="30" placeholder="İngilizcesi" aria-label="${i + 1}. kelimenin İngilizcesi" value="${esc(p.en)}"><button type="button" class="round mini" data-del="${i}" aria-label="${i + 1}. kelimeyi sil">${ic('x')}</button></div>`).join('') || '<p class="hint">Henüz nokta yok. Resme dokunarak ekle.</p>';
    d.pins.forEach((p, i) => { const a = $('#p-tr-' + i), b = $('#p-en-' + i), k = () => { p.tr = a.value; p.en = b.value; }; auto(a, b); a.addEventListener('input', k); b.addEventListener('input', k); b.addEventListener('change', k); });
    if (focus) $('#p-tr-' + (d.pins.length - 1)).focus();
  };
  $('#pins').onclick = e => { const b = e.target.closest('[data-del]'); if (b) { d.pins.splice(+b.dataset.del, 1); pins(); } };
  $('#pin-pic').onclick = e => { if (d.pins.length >= 6) return toast('En çok 6 nokta eklenebilir.'); const b = $('#pin-pic').getBoundingClientRect(); d.pins.push({ x: Math.round((e.clientX - b.left) / b.width * 800), y: Math.round((e.clientY - b.top) / b.height * 600), tr: '', en: '' }); pins(true); };
  pins();
  $('#f-other').onclick = () => $('#file').click();
  $('#f-del')?.addEventListener('click', () => ask('Bu resim silinsin mi?', 'Resim ve kelimeleri bu cihazdan kalkar.', 'Sil', async () => { try { await Store.dropPhoto(d.id); } catch {} mine = mine.filter(s => s.id !== d.id); delete D.stars[d.id]; Store.save(D.run?.id === d.id ? { run: null } : {}); go('resimlerim'); }));
  $('#form').onsubmit = async e => {
    e.preventDefault(); keep();
    const bad = d.pins.findIndex(p => !p.en.trim()); if (bad >= 0) { $('#p-en-' + bad).focus(); return toast(`${bad + 1}. noktanın İngilizcesini yaz ya da noktayı sil.`); }
    if (!d.word.trim()) { $('#f-en').focus(); return toast('Resmin İngilizce adını yaz.'); }
    const word = d.word.trim(), dict = { [word]: d.tr.trim() }, spots = [], used = new Set([word]);
    for (const p of d.pins) { const w = p.en.trim(); if (used.has(w)) { toast(`“${w}” iki kez yazılmış, birini değiştir.`); return; } used.add(w); dict[w] = p.tr.trim(); spots.push([w, p.x, p.y, 80]); }
    const rec = { id: d.id || 'mine-' + Date.now().toString(36), cat: 'mine', word, dict, spots, fact: d.note.trim(), src: d.src };
    const i = mine.findIndex(s => s.id === rec.id); if (i >= 0) mine[i] = rec; else mine.push(rec);
    if (D.stars[rec.id]) Store.save({ words: [...new Set([...D.words, ...used])] });
    if (d.fresh && D.run?.id === rec.id) Store.save({ run: null });
    let kept = true; try { await Store.putPhoto(rec); navigator.storage?.persist?.().catch(() => {}); } catch { kept = false; }
    go('resimlerim'); toast(kept ? 'Kaydedildi. Dokun ve yapbozunu yap!' : 'Resim eklendi ama bu tarayıcı saklamaya izin vermiyor; sayfa kapanınca silinir.');
  };
}

/* ---------- Açılış ---------- */
/* Boyanan resmi kendi resimlerimize ekler ve yapbozunu açar */
async function addMine({ word, tr, src, note }) {
  const rec = { id: 'mine-' + Date.now().toString(36), cat: 'mine', word, dict: { [word]: tr }, spots: [], fact: note, src }; mine.push(rec);
  try { await Store.putPhoto(rec); } catch { toast('Resim bu tarayıcıda saklanamadı; sayfa kapanınca silinir.'); }
  choose(rec);
}
/* Küçük pencere: data-y evet, data-x kapat */
function modal(html, yes) { dlg.innerHTML = html; dlg.querySelector('[data-x]').onclick = () => dlg.close(); const y = dlg.querySelector('[data-y]'); if (y) y.onclick = () => { dlg.close(); yes(); }; dlg.showModal(); }
globalThis.App = { go, toast, modal, busy: () => dlg.open, crop, esc, confetti, ask, askName, askMic, addMine };
soundButtons();
Store.photos().then(l => { mine = l; }, () => {}).then(route).then(() => globalThis.Cihaz?.ready());
if ('serviceWorker' in navigator && /^(https:|http:\/\/localhost)/.test(location.href) && !globalThis.claude && !globalThis.Cihaz) navigator.serviceWorker.register('sw.js').catch(() => {});
}
