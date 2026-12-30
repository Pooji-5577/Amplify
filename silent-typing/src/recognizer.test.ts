import assert from 'node:assert/strict'
import test from 'node:test'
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

// Scores the recognition test page gives for the same input, so its measured
// accuracy still describes this app.
const TEST_PAGE_SCORES: Record<number, [string, number][]> = {
  1: [
    ['beats-1', 0.013214294],
    ['beats-2', 0.061042261],
    ['beats-3', 0.085897371],
  ],
  2: [
    ['beats-2', 0.013194451],
    ['beats-3', 0.051759489],
    ['beats-1', 0.065376997],
  ],
  3: [
    ['beats-3', 0.01423768],
    ['beats-2', 0.053568442],
    ['beats-1', 0.090535364],
  ],
}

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
    TEST_PAGE_SCORES[beats].forEach(([phraseId, score], i) => {
      assert.equal(ranked[i].phraseId, phraseId)
      assert.ok(Math.abs(ranked[i].score - score) < 1e-6)
    })
  }
})

test('rejects attempts that are too short or lose the face', () => {
  assert.equal(isUsable({ frames: say(1, 7), missed: 0 }), false)
  assert.equal(isUsable({ frames: say(1, 20), missed: 6 }), false)
  assert.equal(isUsable({ frames: say(1, 20), missed: 5 }), true)
})
