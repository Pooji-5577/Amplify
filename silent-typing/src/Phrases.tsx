import { useState, type FormEvent } from 'react'
import { parseTestExport, type Library, type Phrase, type Store } from './data.ts'

const STARTERS: Record<string, string[]> = {
  Home: ['I am hungry', 'Open the window', 'Turn off the light', 'Call my family', 'Good night'],
  Hospital: ['Water please', 'It hurts here', 'My medicine', 'Bathroom', 'Help me'],
  Work: ['Good morning everyone', 'Can we talk later', 'I agree', 'Send me an email', 'Thank you very much'],
}
const EMOJI: Record<string, string> = { Home: '🏠', Hospital: '🏥', Work: '💼' }
export const GOAL = 5

type Props = {
  library: Library
  query: string
  training: string | null
  onTrain: (id: string | null) => void
  change: (work: (store: Store) => Promise<void>) => Promise<boolean>
}

export function Phrases({ library, query, training, onTrain, change }: Props) {
  const [text, setText] = useState('')
  const [editing, setEditing] = useState<Phrase | null>(null)
  const [message, setMessage] = useState('')

  const taken = (value: string, except?: string) =>
    library.phrases.some((p) => p.id !== except && p.text.toLowerCase() === value.toLowerCase())
  const fresh = (list: string[]) => list.filter((t) => !taken(t)).map((t) => ({ id: crypto.randomUUID(), text: t }))

  async function add(e: FormEvent) {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    if (taken(value)) return setMessage('You already have that phrase.')
    const phrase = { id: crypto.randomUUID(), text: value }
    if (await change((s) => s.addPhrases([phrase]))) {
      setText('')
      setMessage('')
      onTrain(phrase.id)
    }
  }

  async function rename(e: FormEvent) {
    e.preventDefault()
    const value = editing!.text.trim()
    if (!value) return
    if (taken(value, editing!.id)) return setMessage('You already have that phrase.')
    if (await change((s) => s.renamePhrase(editing!.id, value))) {
      setEditing(null)
      setMessage('')
    }
  }

  async function importFile(file: File) {
    try {
      const { phrases, recordings } = parseTestExport(await file.text(), library.phrases)
      const saved = await change(async (s) => {
        await s.addPhrases(phrases)
        await s.addRecordings(recordings)
      })
      if (saved) setMessage(`Added ${recordings.length} recordings.`)
    } catch {
      setMessage('That file is not a Silent Typing export.')
    }
  }

  const shown = library.phrases.filter((p) => p.text.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <>
      <section className="side">
        <div className="panel">
          <h2>Add a phrase</h2>
          <form className="row" onSubmit={add}>
            <label className="grow">
              New phrase
              <input id="new-phrase" value={text} maxLength={120} onChange={(e) => setText(e.target.value)} />
            </label>
            <button className="primary" disabled={!text.trim()}>
              Add
            </button>
          </form>
          <p role="status">{message}</p>
          <p className="muted">Phrases that look different on the lips work best.</p>
        </div>

        <div className="panel">
          <h2>Add a starter set</h2>
          <div className="starters">
            {Object.entries(STARTERS).map(([name, list]) => (
              <button key={name} disabled={!fresh(list).length} onClick={() => change((s) => s.addPhrases(fresh(list)))}>
                <span className="emoji" aria-hidden="true">
                  {EMOJI[name]}
                </span>
                <span>
                  <strong>{name}</strong>
                  <span className="muted">{fresh(list).length ? `${fresh(list).length} phrases to add` : 'Added'}</span>
                </span>
              </button>
            ))}
          </div>

          <details>
            <summary>Import recordings from the test page</summary>
            <input
              type="file"
              accept="application/json"
              aria-label="Test page export"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) void importFile(file)
              }}
            />
          </details>
        </div>
      </section>

      <section className="below">
        <h2>My phrases</h2>
        <p className="muted">
          Choose a phrase, then record it {GOAL} times. Mouth it as you naturally would.
        </p>
        {!shown.length && (
          <p>{query.trim() ? `No phrases match “${query.trim()}”.` : 'No phrases yet. Add one, or start from a set.'}</p>
        )}
        <ul className="cards">
          {shown.map((phrase) => {
            const mine = library.recordings.filter((r) => r.phraseId === phrase.id)
            if (editing?.id === phrase.id)
              return (
                <li key={phrase.id} className="card">
                  <form className="row" onSubmit={rename}>
                    <label className="grow">
                      Phrase text
                      <input
                        autoFocus
                        value={editing.text}
                        maxLength={120}
                        onChange={(e) => setEditing({ ...editing, text: e.target.value })}
                      />
                    </label>
                    <button className="primary">Save</button>
                    <button type="button" onClick={() => setEditing(null)}>
                      Cancel
                    </button>
                  </form>
                  <p className="muted">If the new wording is mouthed differently, delete this phrase and add it again.</p>
                </li>
              )
            return (
              <li key={phrase.id} className={`card ${training === phrase.id ? 'training' : ''}`}>
                <button className="pick" aria-pressed={training === phrase.id} onClick={() => onTrain(phrase.id)}>
                  <strong>{phrase.text}</strong>
                  <span className="muted">
                    {mine.length} of {GOAL} recordings
                  </span>
                </button>
                <div className="row">
                  {mine.length > 0 && (
                    <button onClick={() => change((s) => s.deleteRecording(mine[mine.length - 1].id))}>
                      Undo last recording
                    </button>
                  )}
                  <button aria-label={`Edit ${phrase.text}`} onClick={() => setEditing(phrase)}>
                    Edit
                  </button>
                  <button
                    className="danger"
                    aria-label={`Delete ${phrase.text}`}
                    onClick={() => {
                      if (confirm(`Delete “${phrase.text}” and its ${mine.length} recordings?`))
                        void change((s) => s.deletePhrase(phrase.id))
                    }}
                  >
                    Delete
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}
