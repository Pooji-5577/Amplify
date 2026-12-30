import { useEffect, useState, type RefObject } from 'react'

const BAR_MS = 100

// How open the mouth was over one take: the camera's version of a sound wave.
export type Trace = { start: number; bars: number[] }

export function addToTrace(trace: Trace, openness: number) {
  const i = Math.floor((performance.now() - trace.start) / BAR_MS)
  trace.bars[i] = Math.max(trace.bars[i] ?? 0, openness)
}

type Props = { trace: RefObject<Trace>; recording: boolean; maxMs: number }

export function Wave({ trace, recording, maxMs }: Props) {
  const [, redraw] = useState(0)

  useEffect(() => {
    if (!recording) return
    const timer = setInterval(() => redraw((n) => n + 1), BAR_MS)
    return () => clearInterval(timer)
  }, [recording])

  const { bars } = trace.current
  return (
    <div className={`wave ${recording ? 'live' : ''}`} aria-hidden="true">
      {Array.from({ length: maxMs / BAR_MS }, (_, i) => (
        <i
          key={i}
          className={i < bars.length ? (i === bars.length - 1 && recording ? 'head' : i >= bars.length - 12 ? 'recent' : 'past') : ''}
          style={recording && i === bars.length - 1 ? undefined : { height: `${i < bars.length ? 8 + 92 * Math.min(1, (bars[i] ?? 0) / 0.35) : 3}%` }}
        />
      ))}
    </div>
  )
}

export function Timer({ trace, recording }: Omit<Props, 'maxMs'>) {
  const [, redraw] = useState(0)

  useEffect(() => {
    if (!recording) return
    const timer = setInterval(() => redraw((n) => n + 1), BAR_MS)
    return () => clearInterval(timer)
  }, [recording])

  const seconds = recording ? (performance.now() - trace.current.start) / 1000 : trace.current.bars.length / 10
  return <span className="timer">{`0:${seconds.toFixed(1).padStart(4, '0')}`}</span>
}
