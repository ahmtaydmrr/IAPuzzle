/* Oyuncunun adı ve sesli komut dinleme. Ad yalnızca bu cihazda saklanır. */
{
const SR = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
const cap = w => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1).toLocaleLowerCase('tr');
let live = null;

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
  listen(done) {
    this.stop(); Sound.hush(); let alts = [], err = '';
    const r = new SR(), end = () => { if (live !== r) return; live = null; done(alts, err); };
    live = r; r.lang = 'tr-TR'; r.maxAlternatives = 5; r.interimResults = false; r.continuous = false;
    r.onresult = e => { alts = [...e.results[0]].map(a => a.transcript); }; r.onerror = e => { err = e.error; }; r.onend = end;
    try { r.start(); } catch { err = 'start'; end(); }
  },
  stop() { const r = live; live = null; try { r?.abort(); } catch {} },
  why: err => /not-allowed|service|audio-capture|start/.test(err) ? 'Mikrofon burada açılamadı. Dokunarak devam edebilirsin.' : err === 'network' ? 'Sesli komut için internet gerekiyor.' : 'Seni duyamadım. Bir daha dene.',
};
}
