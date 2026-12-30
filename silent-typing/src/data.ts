import type { Frames } from './recognizer.ts'

export type Phrase = { id: string; text: string }
export type Recording = { id: string; phraseId: string; frames: Frames }
export type Library = { phrases: Phrase[]; recordings: Recording[] }

// The same operations, kept either on this device or in the user's account.
export interface Store {
  load(): Promise<Library>
  addPhrases(phrases: Phrase[]): Promise<void>
  renamePhrase(id: string, text: string): Promise<void>
  deletePhrase(id: string): Promise<void>
  addRecordings(recordings: Recording[]): Promise<void>
  deleteRecording(id: string): Promise<void>
  deleteAll(): Promise<void>
}

// Reads a file exported by the recognition test page.
export function parseTestExport(text: string, existing: Phrase[]): Library {
  const templates = (JSON.parse(text) as { templates?: unknown })?.templates
  if (!Array.isArray(templates) || !templates.length) throw new Error('No recordings in that file.')
  const ids = new Map(existing.map((p) => [p.text, p.id]))
  const phrases: Phrase[] = []
  const recordings = templates.map((t: { phrase?: unknown; frames?: unknown }) => {
    const { phrase, frames } = t ?? {}
    const valid =
      typeof phrase === 'string' &&
      phrase.trim() &&
      Array.isArray(frames) &&
      frames.length > 0 &&
      frames.every((f) => Array.isArray(f) && f.length === 80 && f.every(Number.isFinite))
    if (!valid) throw new Error('That file is not a Silent Typing export.')
    let phraseId = ids.get(phrase as string)
    if (!phraseId) {
      phraseId = crypto.randomUUID()
      ids.set(phrase as string, phraseId)
      phrases.push({ id: phraseId, text: phrase as string })
    }
    return { id: crypto.randomUUID(), phraseId, frames: frames as Frames }
  })
  return { phrases, recordings }
}
