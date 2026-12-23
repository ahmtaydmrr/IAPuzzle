/* Android uygulamasıyla bağlantı. Uygulamanın web görünümünde okuma sesi ve konuşma tanıma yoktur; ikisini de
   telefon sağlar. Tarayıcıda MinikAndroid bulunmaz ve bu dosya hiçbir şey yapmaz. */
{
const app = globalThis.MinikAndroid;
if (app) {
  const reading = new Map(); let turn = 0, ear = null;
  globalThis.Cihaz = {
    get langs() { return app.diller().split(',').filter(Boolean); },
    /* Okuma bitince çözülür; telefon haber vermezse oyun takılmasın diye süre sınırı vardır */
    speak(text, lang) { const id = String(++turn); return new Promise(done => { const end = () => { clearTimeout(t); reading.delete(id); done(); }, t = setTimeout(end, 4000 + text.length * 160); reading.set(id, end); app.oku(id, text, lang); }); },
    hush() { app.sus(); for (const end of [...reading.values()]) end(); },
    ready() { app.hazir(); }, state() { return JSON.parse(app.durum()); }, voiceSettings() { app.sesAyari(); },
    /* Uygulamadan gelen haberler */
    on(kind, x) {
      if (kind === 'okundu') reading.get(x)?.();
      if (kind === 'duydum' && ear) { const r = ear; ear = null; if (x.alts?.length) r.onresult?.({ results: [x.alts.map(transcript => ({ transcript }))] }); else r.onerror?.({ error: x.error }); r.onend?.(); }
    },
  };
  if (app.dinler()) globalThis.SpeechRecognition = class { start() { ear = this; app.dinle(this.lang); } abort() { if (ear === this) ear = null; app.birak(); } };
}
}
