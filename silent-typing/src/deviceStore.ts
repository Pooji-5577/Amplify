import type { Library, Phrase, Recording, Store } from './data.ts'

// IndexedDB, because recordings are too large for localStorage.
let opening: Promise<IDBDatabase> | undefined
const open = () =>
  (opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('silent-typing', 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('phrases', { keyPath: 'id' })
      request.result.createObjectStore('recordings', { keyPath: 'id' }).createIndex('phraseId', 'phraseId')
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }))

async function run(mode: IDBTransactionMode, work: (phrases: IDBObjectStore, recordings: IDBObjectStore) => void) {
  const tx = (await open()).transaction(['phrases', 'recordings'], mode)
  const done = new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onabort = tx.onerror = () => reject(tx.error)
  })
  work(tx.objectStore('phrases'), tx.objectStore('recordings'))
  return done
}

// Keys are random ids, so keep the order things were added in.
type Ordered<T> = T & { order: number }
const inOrder = <T,>(rows: Ordered<T>[]) => rows.sort((a, b) => a.order - b.order)
const stamp = <T,>(rows: T[]): Ordered<T>[] => rows.map((row, i) => ({ ...row, order: Date.now() + i / 1000 }))

export const deviceStore: Store = {
  async load(): Promise<Library> {
    let phrases!: IDBRequest
    let recordings!: IDBRequest
    await run('readonly', (p, r) => {
      phrases = p.getAll()
      recordings = r.getAll()
    })
    return {
      phrases: inOrder<Phrase>(phrases.result),
      recordings: inOrder<Recording>(recordings.result),
    }
  },
  addPhrases: (list) => run('readwrite', (p) => stamp(list).forEach((x) => p.add(x))),
  renamePhrase: (id, text) =>
    run('readwrite', (p) => {
      const get = p.get(id)
      get.onsuccess = () => get.result && p.put({ ...get.result, text })
    }),
  deletePhrase: (id) =>
    run('readwrite', (p, r) => {
      p.delete(id)
      const keys = r.index('phraseId').getAllKeys(id)
      keys.onsuccess = () => keys.result.forEach((key) => r.delete(key))
    }),
  addRecordings: (list) => run('readwrite', (_, r) => stamp(list).forEach((x) => r.add(x))),
  deleteRecording: (id) => run('readwrite', (_, r) => void r.delete(id)),
  deleteAll: () =>
    run('readwrite', (p, r) => {
      p.clear()
      r.clear()
    }),
}
