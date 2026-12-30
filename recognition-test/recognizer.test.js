import test from 'node:test';
import assert from 'node:assert/strict';
import { frameFeatures, rank, LIP_POINTS, STEPS, prepare } from './recognizer.js';

// Synthetic face: eyes plus an elliptical mouth, then moved, scaled and tilted.
function face({ open = 0.02, dx = 0, dy = 0, zoom = 1, tilt = 0 } = {}) {
  const landmarks = [];
  const put = (i, x, y) => {
    const c = Math.cos(tilt);
    const s = Math.sin(tilt);
    landmarks[i] = { x: 0.5 + dx + zoom * (x * c - y * s), y: 0.5 + dy + zoom * (x * s + y * c) };
  };
  put(33, -0.1, -0.1);
  put(263, 0.1, -0.1);
  LIP_POINTS.forEach((id, n) => {
    const a = (2 * Math.PI * n) / LIP_POINTS.length;
    put(id, 0.05 * Math.cos(a), 0.05 + open * Math.sin(a));
  });
  return landmarks;
}

// An utterance that opens and closes the mouth `beats` times.
const say = (beats, length, noise = 0) =>
  Array.from({ length }, (_, i) =>
    frameFeatures(
      face({ open: 0.01 + 0.02 * Math.abs(Math.sin((Math.PI * beats * i) / (length - 1))) + noise * Math.sin(i * 7) }),
      640,
      640,
    ),
  );

test('features ignore head position, distance and tilt', () => {
  const a = frameFeatures(face(), 640, 640);
  const b = frameFeatures(face({ dx: 0.1, dy: -0.05, zoom: 1.6, tilt: 0.3 }), 640, 640);
  assert.equal(a.length, LIP_POINTS.length * 2);
  a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-3, `value ${i}`));
});

test('every utterance is prepared to the same length', () => {
  assert.equal(prepare(say(1, 12)).length, STEPS);
  assert.equal(prepare(say(1, 90)).length, STEPS);
});

test('ranks the right phrase first at a different speed with noise', () => {
  const templates = [1, 2, 3].flatMap((beats) =>
    [30, 36].map((length) => ({ phrase: `beats-${beats}`, frames: say(beats, length) })),
  );
  for (const beats of [1, 2, 3]) {
    assert.equal(rank(say(beats, 45, 0.001), templates)[0].phrase, `beats-${beats}`);
  }
});
