/* Seslendirme (cihazın kendi okuma sesi) ve kısa oyun sesleri */
{
let voices = [], claudeTts = null, ac, turn = 0;
const synth = globalThis.speechSynthesis;
const load = () => { voices = synth ? synth.getVoices() : []; };
if (synth) { load(); synth.addEventListener?.('voiceschanged', load); }
globalThis.claude?.use?.('tts').then(t => { claudeTts = t; }, () => {});

const norm = v => v.lang.replace('_', '-').toLowerCase();
const pick = lang => { const base = lang.slice(0, 2), l = voices.filter(v => norm(v).startsWith(base)); return l.find(v => norm(v) === lang.toLowerCase() && v.localService) || l.find(v => norm(v) === lang.toLowerCase()) || l[0]; };

const native = globalThis.Cihaz;
const sayOne = (text, lang) => new Promise(done => {
  if (native) return native.langs.includes(lang.slice(0, 2)) ? native.speak(text, lang).then(done) : done();
  const v = pick(lang);
  if (synth && v) {
    const u = globalThis.__u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = lang[0] === 'e' ? .8 : .95; u.pitch = 1.05; u.onend = u.onerror = done; synth.speak(u);
  } else if (claudeTts) claudeTts.speak(text, { language: lang.slice(0, 2), rate: .85 }).then(done, done);
  else done();
});

globalThis.Sound = {
  /* Sonraki okumanın önüne eklenir: ekran adı, sonra o ekranın sorusu */
  lead: null,
  get canSpeak() { return native ? native.langs.length > 0 : voices.length > 0 || !!claudeTts; },
  /* say('fox', ['tilki','tr']): İngilizcenin hemen ardından Türkçesi verilirse önce Türkçesi okunur. Yeni çağrı eskisini susturur */
  async say(...parts) {
    if (this.lead) { parts = [...this.lead, ...parts]; this.lead = null; }
    if (!Store.data.sound) return;
    const tr = p => Array.isArray(p) && p[1] === 'tr'; parts = [...parts]; for (let i = 0; i + 1 < parts.length; i++) if (!tr(parts[i]) && tr(parts[i + 1])) { [parts[i], parts[i + 1]] = [parts[i + 1], parts[i]]; i++; }
    const me = ++turn; synth?.cancel(); native?.hush();
    if (synth && !voices.length) load();
    for (const p of parts) { const [t, l] = Array.isArray(p) ? p : [p, 'en']; if (!t) continue; await sayOne(t, l === 'tr' ? 'tr-TR' : 'en-US'); if (me !== turn) return; }
  },
  hush() { turn++; synth?.cancel(); native?.hush(); try { claudeTts?.stop(); } catch {} },
  tone(kind) {
    if (!Store.data.sound) return;
    try {
      ac ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const seq = { place: [[520, 0], [780, .06]], win: [[523, 0], [659, .12], [784, .24], [1047, .36]], no: [[240, 0], [200, .1]], star: [[880, 0], [1175, .1]] }[kind];
      for (const [f, at] of seq) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .22); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .25); }
    } catch {}
  },
};
}
