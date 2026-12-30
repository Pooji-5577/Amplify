import { useEffect, useState } from 'react'
import type { Phrase } from './data.ts'
import { Icon } from './Icon.tsx'

function speak(text: string) {
  speechSynthesis.cancel()
  speechSynthesis.speak(new SpeechSynthesisUtterance(text))
}

export type Said = { id: string; text: string; time: string }

type Props = {
  guesses: Phrase[]
  ready: boolean
  onSetUp: () => void
  text: string
  onText: (text: string) => void
  said: Said[]
  onSaid: (said: Said[]) => void
}

export function Speak({ guesses, ready, onSetUp, text, onText, said, onSaid }: Props) {
  const [chosen, setChosen] = useState<Phrase | null>(null)

  useEffect(() => setChosen(null), [guesses])

  function choose(phrase: Phrase) {
    if (chosen) return
    setChosen(phrase)
    speak(phrase.text)
    onText(text.trim() ? `${text.trimEnd()} ${phrase.text}.` : `${phrase.text}.`)
    const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    onSaid([{ id: crypto.randomUUID(), text: phrase.text, time }, ...said].slice(0, 5))
  }

  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.('input, textarea')) return
      const guess = ['1', '2', '3'].includes(e.key) && guesses[Number(e.key) - 1]
      if (guess) choose(guess)
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  })

  if (!ready)
    return (
      <section className="side">
        <div className="panel">
          <h2>Teach it your phrases first</h2>
          <p>Silent Typing learns from you. Add a few phrases, and record yourself mouthing each one.</p>
          <button className="primary" onClick={onSetUp}>
            Set up my phrases
          </button>
        </div>
      </section>
    )

  return (
    <>
      <section className="side">
        <div className="panel" aria-live="polite">
          <h2>Which one did you say?</h2>
          {guesses.length ? (
            <ol className="guesses">
              {guesses.map((guess, i) => (
                <li key={guess.id}>
                  <button
                    className={`choice ${chosen?.id === guess.id ? 'chosen' : ''}`}
                    disabled={Boolean(chosen)}
                    onClick={() => choose(guess)}
                  >
                    <span>{guess.text}</span>
                    {chosen?.id === guess.id ? (
                      <span className="mark">
                        <Icon name="check" />
                      </span>
                    ) : (
                      <kbd className="mark">{i + 1}</kbd>
                    )}
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted">Mouth one of your phrases. The closest matches appear here.</p>
          )}
          {guesses.length > 0 && !chosen && (
            <p className="muted">Tap one, or press its number. None of these? Just mouth it again.</p>
          )}
        </div>

        <div className="panel">
          <h2>
            <label htmlFor="typed">Your text</label>
          </h2>
          <textarea id="typed" rows={4} value={text} onChange={(e) => onText(e.target.value)} />
          <div className="row">
            <button className="primary" disabled={!text.trim()} onClick={() => speak(text)}>
              <Icon name="speak" /> Speak all
            </button>
            <button disabled={!text} onClick={() => onText('')}>
              Clear
            </button>
          </div>
        </div>
      </section>

      {said.length > 0 && (
        <section className="below">
          <h2>Said just now</h2>
          <ul className="cards">
            {said.map((item) => (
              <li key={item.id} className="card">
                <div className="card-text">
                  <strong>{item.text}</strong>
                  <span className="muted">{item.time}</span>
                </div>
                <button aria-label={`Say “${item.text}” again`} onClick={() => speak(item.text)}>
                  <Icon name="speak" /> Say again
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
