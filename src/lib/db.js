// IndexedDB storage: keeps your PDF library on the device (works offline).
const DB = 'folio';
const VER = 1;
let dbp = null;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, VER);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('files')) d.createObjectStore('files');
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}

async function run(store, mode, fn) {
  const d = await open();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => res(req ? req.result : undefined);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
  });
}

export async function listDocs() {
  const all = (await run('meta', 'readonly', (s) => s.getAll())) || [];
  return all.sort((a, b) => (b.opened || 0) - (a.opened || 0));
}
export async function saveDoc(meta, buffer) {
  await run('files', 'readwrite', (s) => s.put(buffer, meta.id));
  await run('meta', 'readwrite', (s) => s.put(meta));
}
export const updateMeta = (meta) => run('meta', 'readwrite', (s) => s.put(meta));
export const getFile = (id) => run('files', 'readonly', (s) => s.get(id));
export async function deleteDoc(id) {
  await run('files', 'readwrite', (s) => s.delete(id));
  await run('meta', 'readwrite', (s) => s.delete(id));
}
export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
