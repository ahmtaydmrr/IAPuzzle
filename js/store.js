/* Kayıt: ilerleme localStorage'da, kendi fotoğraflarımız IndexedDB'de. İkisi de yoksa oyun hafızada çalışır. */
{
const KEY = 'kelime-yapbozu';
const blank = () => ({ stars: {}, words: [], sound: true, ghost: true, pieces: 12, mode: 'plain', traced: [], abc: 'en', paint: {}, paintMode: 'free', name: '', nameAsked: false, micOk: false, memSize: 6, tales: [], stickers: [], quest: null, run: null });
let data = blank();
try { data = { ...data, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}

const open = () => new Promise((ok, no) => {
  const q = indexedDB.open(KEY, 1);
  q.onupgradeneeded = () => q.result.createObjectStore('photos', { keyPath: 'id' });
  q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); q.onblocked = () => no(Error('blocked'));
});
const tx = async (mode, fn) => {
  const db = await open();
  return new Promise((ok, no) => { const t = db.transaction('photos', mode), r = fn(t.objectStore('photos')); t.oncomplete = () => { ok(r.result); db.close(); }; t.onerror = t.onabort = () => { no(t.error); db.close(); }; });
};

globalThis.Store = {
  get data() { return data; },
  save(patch) { Object.assign(data, patch); try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } },
  reset() { this.save({ stars: {}, words: [], traced: [], run: null }); },
  photos: () => tx('readonly', s => s.getAll()),
  putPhoto: p => tx('readwrite', s => s.put(p)),
  dropPhoto: id => tx('readwrite', s => s.delete(id)),
};
}
