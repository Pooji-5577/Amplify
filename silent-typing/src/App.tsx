import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Account } from './Account.tsx'
import { backend, cloudStore, hasBackend } from './cloudStore.ts'
import type { Library, Phrase, Store } from './data.ts'
import { deviceStore } from './deviceStore.ts'
import { Icon, type IconName } from './Icon.tsx'
import { LipTracker } from './lipTracker.ts'
import { GOAL, Phrases } from './Phrases.tsx'
import { isUsable, prepare, rank, type Take } from './recognizer.ts'
import { Speak, type Said } from './Speak.tsx'
import { addToTrace, Timer, Wave, type Trace } from './Wave.tsx'

export type User = { id: string; email?: string }
type Tab = 'speak' | 'phrases' | 'account'
type Camera = 'off' | 'starting' | 'on'

const MAX_TAKE_MS = 8000
const EMPTY: Library = { phrases: [], recordings: [] }

export function App() {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(hasBackend)
  const [library, setLibrary] = useState<Library>(EMPTY)
  const [loaded, setLoaded] = useState(false)
  const [tab, setTab] = useState<Tab>('speak')
  const [error, setError] = useState('')

  const [camera, setCamera] = useState<Camera>('off')
  const [faceVisible, setFaceVisible] = useState(false)
  const [recording, setRecording] = useState(false)
  const [hint, setHint] = useState('')
  const [guesses, setGuesses] = useState<Phrase[]>([])
  const [training, setTraining] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [text, setText] = useState('')
  const [said, setSaid] = useState<Said[]>([])

  const video = useRef<HTMLVideoElement>(null)
  const tracker = useRef<LipTracker | null>(null)
  const recordingRef = useRef(false)
  const trace = useRef<Trace>({ start: 0, bars: [] })
  const search = useRef<HTMLInputElement>(null)

  const userId = user?.id
  const store: Store = userId ? cloudStore : deviceStore

  useEffect(() => {
    if (!hasBackend) return
    backend()
      .auth.getSession()
      .then(({ data }) => setUser((data.session?.user as User | undefined) ?? null))
      .catch(() => setError('Could not check your sign-in. You can still use this device.'))
      .finally(() => setChecking(false))
  }, [])

  const refresh = useCallback(async () => setLibrary(await store.load()), [store])

  useEffect(() => {
    if (checking) return
    let current = true
    setLoaded(false)
    setLibrary(EMPTY)
    setGuesses([])
    setTraining(null)
    setQuery('')
    setText('')
    setSaid([])
    store
      .load()
      .then((next) => current && setLibrary(next))
      .catch(() => current && setError('Could not load your phrases. Reload the page to try again.'))
      .finally(() => current && setLoaded(true))
    return () => {
      current = false
    }
  }, [store, userId, checking])

  // Run a change, then show what was really saved.
  const change = useCallback(
    async (work: (store: Store) => Promise<void>) => {
      setError('')
      try {
        await work(store)
        await refresh()
        return true
      } catch {
        setError('That was not saved. Check your connection and try again.')
        return false
      }
    },
    [store, refresh],
  )

  const templates = useMemo(
    () => library.recordings.map((r) => ({ phraseId: r.phraseId, prepared: prepare(r.frames) })),
    [library.recordings],
  )

  async function startCamera() {
    setCamera('starting')
    setHint('')
    const next = new LipTracker(video.current!, setFaceVisible, (openness) => addToTrace(trace.current, openness))
    tracker.current = next
    try {
      await next.start()
      setCamera('on')
    } catch (cause) {
      tracker.current = null
      setCamera('off')
      setHint(
        cause instanceof DOMException && cause.name === 'NotAllowedError'
          ? 'Camera access is blocked. Allow it in your browser’s site settings, then try again.'
          : 'The camera could not start. Check that no other app is using it, then try again.',
      )
    }
  }

  const stopCamera = useCallback(() => {
    tracker.current?.stop()
    tracker.current = null
    recordingRef.current = false
    setRecording(false)
    setFaceVisible(false)
    setCamera('off')
  }, [])
  useEffect(() => stopCamera, [stopCamera])

  const counts = new Map<string, number>()
  for (const r of library.recordings) counts.set(r.phraseId, (counts.get(r.phraseId) ?? 0) + 1)
  const unfinished = library.phrases.filter((p) => (counts.get(p.id) ?? 0) < GOAL)
  // With no phrase chosen, go on to the next one that needs recordings.
  const target =
    tab === 'phrases' ? (library.phrases.find((p) => p.id === training) ?? unfinished[0]) : undefined
  const canRecord = camera === 'on' && (tab === 'phrases' ? Boolean(target) : templates.length > 0)

  function begin() {
    if (!canRecord || recordingRef.current) return
    trace.current = { start: performance.now(), bars: [] }
    tracker.current!.begin()
    recordingRef.current = true
    setRecording(true)
    setGuesses([])
    setHint('')
  }

  function finish() {
    if (!recordingRef.current) return
    recordingRef.current = false
    setRecording(false)
    void use(tracker.current!.end())
  }

  function discard() {
    if (!recordingRef.current) return
    recordingRef.current = false
    tracker.current?.end()
    trace.current = { start: 0, bars: [] }
    setRecording(false)
    setHint('Discarded.')
  }

  async function use(take: Take) {
    if (!isUsable(take)) {
      setHint('Too short, or your face left the view. Try again.')
    } else if (target) {
      const id = crypto.randomUUID()
      if (await change((s) => s.addRecordings([{ id, phraseId: target.id, frames: take.frames }]))) {
        const next = unfinished.find((p) => p.id !== target.id)
        if ((counts.get(target.id) ?? 0) + 1 !== GOAL) setHint(`Saved a recording of “${target.text}”.`)
        else {
          setTraining(next?.id ?? null)
          setHint(`“${target.text}” is ready to use.${next ? ` Next: “${next.text}”.` : ''}`)
        }
      }
    } else {
      const top = rank(take.frames, templates).slice(0, 3)
      setGuesses(top.flatMap((g) => library.phrases.find((p) => p.id === g.phraseId) ?? []))
    }
  }

  // The listeners always call the latest begin and finish.
  const actions = useRef({ begin, finish, discard })
  actions.current = { begin, finish, discard }

  useEffect(() => {
    if (!recording) return
    const timer = setTimeout(() => actions.current.finish(), MAX_TAKE_MS)
    return () => clearTimeout(timer)
  }, [recording])

  // Hold space to record, except where space already does something.
  useEffect(() => {
    const isHold = (e: KeyboardEvent) =>
      e.code === 'Space' &&
      !(e.target as HTMLElement).closest?.('input, textarea, select, a, summary, button:not([data-record])')
    const down = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return actions.current.discard()
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        return search.current?.focus()
      }
      if (!isHold(e)) return
      e.preventDefault()
      if (!e.repeat) actions.current.begin()
    }
    const up = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || (!recordingRef.current && !isHold(e))) return
      e.preventDefault()
      actions.current.finish()
    }
    // After a mouse or touch click, let go of the button. Otherwise clicking Undo and
    // then holding space would undo again. Keyboard presses (detail 0) keep focus.
    const click = (e: MouseEvent) => {
      if (e.detail > 0) (e.target as HTMLElement).closest?.('button')?.blur()
    }
    // Switching window mid-hold would otherwise lose the key release.
    const blur = () => actions.current.finish()
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    addEventListener('click', click)
    addEventListener('blur', blur)
    return () => {
      removeEventListener('keydown', down)
      removeEventListener('keyup', up)
      removeEventListener('click', click)
      removeEventListener('blur', blur)
    }
  }, [])

  function show(next: Tab) {
    tracker.current?.end()
    recordingRef.current = false
    setRecording(false)
    trace.current = { start: 0, bars: [] }
    setHint('')
    setGuesses([])
    setTab(next)
  }

  function train(id: string) {
    if (tab !== 'phrases') show('phrases')
    setTraining(id)
  }

  const learned = library.phrases.filter((p) => (counts.get(p.id) ?? 0) >= GOAL).length
  const total = library.phrases.length

  const status = recording ? 'Recording' : camera === 'on' ? 'Ready' : camera === 'starting' ? 'Starting' : 'Camera off'
  function newPhrase() {
    show('phrases')
    requestAnimationFrame(() => document.getElementById('new-phrase')?.focus())
  }

  // The main button always does the next useful thing.
  const main: { label: string; icon: IconName; run: () => void; help: string; records?: boolean } =
    camera !== 'on'
      ? {
          label: camera === 'starting' ? 'Starting camera…' : 'Turn on camera',
          icon: 'camera',
          run: startCamera,
          help: 'Your video stays on this device.',
        }
      : recording
        ? { label: 'Stop', icon: 'stop', run: finish, help: 'Tap when you finish, or let go of the space bar.', records: true }
        : target
          ? {
              label: `Record “${target.text}”`,
              icon: 'record',
              run: begin,
              help: `${counts.get(target.id) ?? 0} of ${GOAL} recordings done. Tap to start, or hold the space bar.`,
              records: true,
            }
          : canRecord
            ? {
                label: 'Start mouthing',
                icon: 'record',
                run: begin,
                help: 'Tap to start and stop, or hold the space bar.',
                records: true,
              }
            : !total
              ? { label: 'Add your first phrase', icon: 'plus', run: newPhrase, help: 'Type one, or pick a starter set.' }
              : tab === 'speak'
                ? {
                    label: 'Record my phrases',
                    icon: 'phrases',
                    run: () => show('phrases'),
                    help: 'It needs to see you mouth your phrases first.',
                  }
                : { label: 'Start speaking', icon: 'speak', run: () => show('speak'), help: 'All your phrases are recorded.' }

  return (
    <div className="app">
      <aside className="sidebar">
        <h1>
          <span className="logo">
            <Icon name="lips" />
          </span>
          Silent Typing
        </h1>
        <button
          className="primary new"
          onClick={newPhrase}
        >
          <Icon name="plus" /> New phrase
        </button>
        <nav aria-label="Main">
          {(['speak', 'phrases', 'account'] as const).map((name) => (
            <button key={name} aria-current={tab === name ? 'page' : undefined} onClick={() => show(name)}>
              <Icon name={name} />
              {{ speak: 'Speak', phrases: 'My phrases', account: 'Account' }[name]}
              {name === 'phrases' && total > 0 && <span className="count">{total}</span>}
            </button>
          ))}
        </nav>

        {total > 0 && (
          <div className="shortcuts">
            <h2>Recordings</h2>
            {library.phrases.slice(0, 6).map((p) => (
              <button key={p.id} onClick={() => train(p.id)}>
                <span className="name">{p.text}</span>
                <span className="count">
                  {counts.get(p.id) ?? 0}/{GOAL}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="progress">
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="15" />
            {learned > 0 && (
              <circle className="done" cx="18" cy="18" r="15" pathLength={100} strokeDasharray={`${(learned / total) * 100} 100`} />
            )}
          </svg>
          <p>
            <span className="muted">Fully recorded</span>
            <strong>
              {learned} / {total} phrases
            </strong>
          </p>
        </div>
      </aside>

      <div className="content">
        <div className="topbar">
          <label className="search">
            <Icon name="search" />
            <input
              ref={search}
              type="search"
              aria-label="Search my phrases"
              placeholder="Search my phrases"
              value={query}
              onChange={(e) => {
                if (tab !== 'phrases') show('phrases')
                setQuery(e.target.value)
              }}
            />
            <kbd>⌘K</kbd>
          </label>
          <span className="pill">{user ? 'Saved in your account' : 'Saved on this device'}</span>
        </div>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <main className={tab === 'account' ? 'single' : ''}>
          <section className="stage panel" hidden={tab === 'account'} aria-label="Camera">
            <div className="stage-bar">
              <span className={`pill ${recording ? 'live' : ''}`}>{status}</span>
              <Timer trace={trace} recording={recording} />
              {camera === 'on' && (
                <span className={`pill face ${faceVisible ? '' : 'warn'}`}>
                  {faceVisible ? 'Face in view' : 'No face in view'}
                </span>
              )}
            </div>

            <div className={`view ${recording ? 'recording' : ''}`}>
              <video ref={video} playsInline muted hidden={camera !== 'on'} />
              {camera !== 'on' && (
                <p>
                  Only the shape of your lips is saved, as points, when you record a phrase. Your video is never stored
                  or sent.
                </p>
              )}
            </div>

            <Wave trace={trace} recording={recording} maxMs={MAX_TAKE_MS} />

            <button
              data-record={main.records}
              className="record"
              disabled={camera === 'starting'}
              onClick={main.run}
            >
              <Icon name={main.icon} />
              {main.label}
            </button>
            <p className="muted">{main.help}</p>
            <div className="controls">
              {recording ? (
                <button onClick={discard}>
                  <Icon name="close" /> Discard
                </button>
              ) : (
                camera === 'on' && (
                  <button onClick={stopCamera}>
                    <Icon name="cameraOff" /> Turn off camera
                  </button>
                )
              )}
            </div>
            <p className="hint" role="status">
              {hint}
            </p>
          </section>

          {!loaded ? (
            <p className="side">Loading…</p>
          ) : tab === 'speak' ? (
            <Speak
              guesses={guesses}
              ready={templates.length > 0}
              onSetUp={() => show('phrases')}
              text={text}
              onText={setText}
              said={said}
              onSaid={setSaid}
            />
          ) : tab === 'phrases' ? (
            <Phrases library={library} query={query} training={target?.id ?? null} onTrain={setTraining} change={change} />
          ) : (
            <Account user={user} library={library} change={change} onUser={setUser} />
          )}
        </main>
        <footer>A communication aid, not a medical device. Do not rely on it in an emergency.</footer>
      </div>
    </div>
  )
}
