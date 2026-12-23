/* Oyuncunun adı ve sesli komut dinleme. Ad yalnızca bu cihazda saklanır. */
{
const SR = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
const cap = w => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1).toLocaleLowerCase('tr');
let live = null;
/* Tanıyıcının aynı sesi başka yazdığı kelimeler */
const TWINS = { one: 'won wan van', two: 'to too tu do', three: 'tree free sri tri', four: 'for fore full', five: 'fife fine', six: 'sics sex', eight: 'ate hate et', nine: 'nain', ten: 'then', red: 'read rate', blue: 'blew bluu', egg: 'ag eck ek hag', shoe: 'shoo show shu', sock: 'soak suck', bus: 'boss bas', car: 'kar care', hat: 'had het', ball: 'bowl bol boll', kite: 'kayt', 'yo-yo': 'yoyo yo', whale: 'well wail while', mouse: 'maus', book: 'buck', van: 'ban' };
/* Ünsüz iskeleti: "elephant" ile "elifent" aynı çıkar */
const bones = t => t.replace(/ph/g, 'f').replace(/th/g, 't').replace(/sh|ch/g, 'x').replace(/ck|[cq]/g, 'k').replace(/z/g, 's').replace(/w/g, 'v').replace(/(?!^)[aeiouyh]/g, '').replace(/^[aeiouy]/, 'a').replace(/d$/, 't').replace(/(.)\1+/g, '$1');
const far = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };

globalThis.Kid = {
  get name() { return Store.data.name || ''; },
  clean: t => String(t).replace(/[^\p{L}\p{M}\s-]/gu, '').trim().split(/\s+/).filter(Boolean).map(cap).join(' ').slice(0, 14).trim(),
  /* "Aferin" -> "Aferin Ahmet!" */
  call(t) { return this.name ? `${t} ${this.name}!` : `${t}!`; },
  /* "benim adım ahmet" -> "Ahmet" */
  fromSpeech(t) { return this.clean(lowTR(t).replace(/^(merhaba|selam)\s+/, '').replace(/^(benim\s+)?(adım|ismim)\s+/, '').replace(/^ben\s+/, '')); },
};

globalThis.Voice = {
  can: !!SR,
  /* Bir cümle dinler; done(olası yazılışlar, hata) bir kez çağrılır */
  listen(done, lang = 'tr-TR') {
    this.stop(); Sound.hush(); let alts = [], err = '';
    const r = new SR(), end = () => { if (live !== r) return; live = null; done(alts, err); };
    live = r; r.lang = lang; r.maxAlternatives = 5; r.interimResults = false; r.continuous = false;
    r.onresult = e => { alts = [...e.results[0]].map(a => a.transcript); }; r.onerror = e => { err = e.error; }; r.onend = end;
    try { r.start(); } catch { err = 'start'; end(); }
  },
  stop() { const r = live; live = null; try { r?.abort(); } catch {} },
  /* Söylenen İngilizce kelime hedefe benziyor mu? 2 doğru, 1 yakın, 0 değil. Çocuk söyleyişine göre hoşgörülüdür. */
  match(alts, word) {
    const flat = t => t.toLowerCase().replace(/\d+/g, n => NUMBERS[+n] || n).replace(/[^a-z ]/g, ' ').trim(), goal = flat(word).replace(/ /g, ''), twins = (TWINS[word] || '').split(' '); let best = 0;
    for (const a of alts) {
      const w = flat(a).split(/ +/).filter(Boolean), tries = w.flatMap((_, i) => [1, 2, 3].map(n => w.slice(i, i + n).join('')));
      for (const c of tries.flatMap(t => [t, t.replace(/s$/, '')])) {
        if (!c) continue; const like = 1 - far(c, goal) / Math.max(c.length, goal.length), k = bones(goal);
        if (c === goal || twins.includes(c) || (k.length > 1 && (goal.length > 3 || !/^[aeiou]/.test(goal)) && bones(c) === k) || (like >= .7 && bones(c)[0] === k[0])) return 2;
        if (like >= .45) best = 1;
      }
    }
    return best;
  },
  why: err => /not-allowed|service|audio-capture|start/.test(err) ? 'Mikrofon burada açılamadı. Dokunarak devam edebilirsin.' : err === 'network' ? 'Sesli komut için internet gerekiyor.' : 'Seni duyamadım. Bir daha dene.',
};
}
