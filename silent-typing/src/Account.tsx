import { useState, type FormEvent } from 'react'
import type { User } from './App.tsx'
import { backend, hasBackend } from './cloudStore.ts'
import type { Library, Store } from './data.ts'
import { deviceStore } from './deviceStore.ts'

const MESSAGES: Record<string, string> = {
  PASSWORD_TOO_SHORT: 'That password is too short.',
  INVALID_EMAIL_OR_PASSWORD: 'That email or password is not right.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'There is already an account with that email. Sign in instead.',
}

type Props = {
  user: User | null
  library: Library
  change: (work: (store: Store) => Promise<void>) => Promise<boolean>
  onUser: (user: User | null) => void
}

export function Account({ user, library, change, onUser }: Props) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function enter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const isNew = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value === 'new'
    const form = new FormData(e.currentTarget)
    const email = String(form.get('email'))
    const password = String(form.get('password'))
    setBusy(true)
    setMessage('')
    const { auth } = backend()
    const { data, error } = isNew
      ? await auth.signUp.email({ email, password, name: email })
      : await auth.signIn.email({ email, password })
    setBusy(false)
    if (error) setMessage(MESSAGES[error.code ?? ''] ?? 'That did not work. Check your connection and try again.')
    else if (data?.session?.user) onUser(data.session.user as User)
    else setMessage('Check your email for a link to confirm your account, then sign in.')
  }

  async function leave() {
    const { error } = await backend().auth.signOut()
    if (error) setMessage('Could not sign out. Try again.')
    else onUser(null)
  }

  // Copies get new ids, so the originals on this device are left alone.
  async function copyFromDevice() {
    setBusy(true)
    const device = await deviceStore.load()
    const existing = new Map(library.phrases.map((p) => [p.text.toLowerCase(), p]))
    const wanted = device.phrases.filter((p) => !existing.has(p.text.toLowerCase()))
    const ids = new Map(wanted.map((p) => [p.id, crypto.randomUUID() as string]))
    const saved = await change(async (s) => {
      await s.addPhrases(wanted.map((p) => ({ id: ids.get(p.id)!, text: p.text })))
      await s.addRecordings(
        device.recordings
          .filter((r) => ids.has(r.phraseId))
          .map((r) => ({ id: crypto.randomUUID(), phraseId: ids.get(r.phraseId)!, frames: r.frames })),
      )
    })
    setBusy(false)
    if (saved) setMessage(`Copied ${wanted.length} phrases. Phrases you already had were skipped.`)
  }

  const where = user ? 'in your account' : 'on this device'
  return (
    <section className="panel account">
      <h2>Account</h2>
      {user ? (
        <>
          <p>Signed in{user.email ? ` as ${user.email}` : ''}. Your phrases are saved in your account.</p>
          <div className="row">
            <button disabled={busy} onClick={copyFromDevice}>
              Copy phrases from this device
            </button>
            <button onClick={leave}>Sign out</button>
          </div>
        </>
      ) : hasBackend ? (
        <form className="sign-in" onSubmit={enter}>
          <p>You can use Silent Typing without an account. Sign in to keep your phrases across devices.</p>
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            Password
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <div className="row">
            <button className="primary" disabled={busy}>
              Sign in
            </button>
            <button value="new" disabled={busy}>
              Create account
            </button>
          </div>
        </form>
      ) : (
        <p>Accounts are not connected yet. Your phrases are saved on this device.</p>
      )}
      <p role="status">{message}</p>

      <h3>Your data</h3>
      <p>
        {library.phrases.length} phrases and {library.recordings.length} recordings are saved {where}. Recordings are
        lip points, not video.
      </p>
      <button
        className="danger"
        disabled={!library.phrases.length}
        onClick={async () => {
          if (!confirm(`Delete every phrase and recording saved ${where}? This cannot be undone.`)) return
          if (await change((s) => s.deleteAll())) setMessage('Everything was deleted.')
        }}
      >
        Delete all my data
      </button>
    </section>
  )
}
