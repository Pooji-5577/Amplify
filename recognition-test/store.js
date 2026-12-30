// IndexedDB, because 100+ recordings are too large for localStorage.
const open = new Promise((resolve, reject) => {
  const request = indexedDB.open('silent-typing-test', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('kv');
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function run(mode, action) {
  const db = await open;
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', mode);
    const request = action(tx.objectStore('kv'));
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = () => reject(tx.error);
  });
}

export const load = () => run('readonly', (s) => s.get('data'));
export const store = (data) => run('readwrite', (s) => s.put(data, 'data'));
