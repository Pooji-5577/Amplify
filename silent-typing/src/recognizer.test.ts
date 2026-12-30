import assert from 'node:assert/strict'
import test from 'node:test'
import * as original from '../../recognition-test/recognizer.js'
import { frameFeatures, isUsable, LIP_POINTS, prepare, rank, STEPS, type Point } from './recognizer.ts'

function face({ open = 0.02, dx = 0, dy = 0, zoom = 1, tilt = 0 } = {}): Point[] {
  const landmarks: Point[] = []
  const put = (i: number, x: number, y: number) => {
    const c = Math.cos(tilt)
    const s = Math.sin(tilt)
    landmarks[i] = { x: 0.5 + dx + zoom * (x * c - y * s), y: 0.5 + dy + zoom * (x * s + y * c) }
  }
  put(33, -0.1, -0.1)
  put(263, 0.1, -0.1)
  LIP_POINTS.forEach((id, n) => {
    const a = (2 * Math.PI * n) / LIP_POINTS.length
    put(id, 0.05 * Math.cos(a), 0.05 + open * Math.sin(a))
  })
  return landmarks
}

// An utterance that opens and closes the mouth `beats` times.
const say = (beats: number, length: number, noise = 0) =>
  Array.from({ length }, (_, i) =>
    frameFeatures(
      face({
        open: 0.01 + 0.02 * Math.abs(Math.sin((Math.PI * beats * i) / (length - 1))) + noise * Math.sin(i * 7),
      }),
      640,
      640,
    ),
  )

test('features ignore head position, distance and tilt', () => {
  const a = frameFeatures(face(), 640, 640)
  const b = frameFeatures(face({ dx: 0.1, dy: -0.05, zoom: 1.6, tilt: 0.3 }), 640, 640)
  assert.equal(a.length, LIP_POINTS.length * 2)
  a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-3, `value ${i}`))
})

test('every utterance is prepared to the same length', () => {
  assert.equal(prepare(say(1, 12)).length, STEPS)
  assert.equal(prepare(say(1, 90)).length, STEPS)
})

test('ranks the right phrase first, with the same scores as the test page', () => {
  const recordings = [1, 2, 3].flatMap((beats) =>
    [30, 36].map((length) => ({ phrase: `beats-${beats}`, frames: say(beats, length) })),
  )
  const templates = recordings.map((r) => ({ phraseId: r.phrase, prepared: prepare(r.frames) }))
  for (const beats of [1, 2, 3]) {
    const attempt = say(beats, 45, 0.001)
    const ranked = rank(attempt, templates)
    assert.equal(ranked[0].phraseId, `beats-${beats}`)
    assert.deepEqual(
      ranked.map((r) => [r.phraseId, r.score]),
      original.rank(attempt, recordings).map((r: { phrase: string; score: number }) => [r.phrase, r.score]),
    )
  }
})

test('rejects attempts that are too short or lose the face', () => {
  assert.equal(isUsable({ frames: say(1, 7), missed: 0 }), false)
  assert.equal(isUsable({ frames: say(1, 20), missed: 6 }), false)
  assert.equal(isUsable({ frames: say(1, 20), missed: 5 }), true)
})
