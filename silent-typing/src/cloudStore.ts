import { createClient } from '@aws-amplifygen3/backend-client-js'
import type { Phrase, Recording, Store } from './data.ts'

const url = import.meta.env.AMPLIFY_BACKEND_URL as string
const key = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY as string

export const hasBackend = Boolean(url && key)

let client: ReturnType<typeof createClient<any>> | undefined
export const backend = () => (client ??= createClient<any>(url, key))

function check(error: { message: string } | null) {
  if (error) throw new Error(error.message)
}

const PAGE = 50

// Row level security limits every call to the signed-in user's rows.
export const cloudStore: Store = {
  async load() {
    const phrases: Phrase[] = []
    const recordings: Recording[] = []
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await backend()
        .from('phrases')
        .select('id, text')
        .order('created_at')
        .order('id')
        .range(from, from + PAGE - 1)
      check(error)
      phrases.push(...(data as Phrase[]))
      if (data!.length < PAGE) break
    }
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await backend()
        .from('recordings')
        .select('id, phraseId:phrase_id, frames')
        .order('created_at')
        .order('id')
        .range(from, from + PAGE - 1)
      check(error)
      recordings.push(...(data as unknown as Recording[]))
      if (data!.length < PAGE) break
    }
    return { phrases, recordings }
  },
  async addPhrases(list) {
    if (list.length) check((await backend().from('phrases').insert(list)).error)
  },
  async renamePhrase(id, text) {
    check((await backend().from('phrases').update({ text }).eq('id', id)).error)
  },
  async deletePhrase(id) {
    check((await backend().from('phrases').delete().eq('id', id)).error)
  },
  async addRecordings(list) {
    for (let i = 0; i < list.length; i += 20) {
      const rows = list.slice(i, i + 20).map((r) => ({ id: r.id, phrase_id: r.phraseId, frames: r.frames }))
      check((await backend().from('recordings').insert(rows)).error)
    }
  },
  async deleteRecording(id) {
    check((await backend().from('recordings').delete().eq('id', id)).error)
  },
  // Deleting a phrase deletes its recordings too.
  async deleteAll() {
    check((await backend().from('phrases').delete().not('id', 'is', null)).error)
  },
}
