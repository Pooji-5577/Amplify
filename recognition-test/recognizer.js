// Matches a sequence of lip landmarks against a user's own recordings.
// Pure functions only, so they run in the browser and in Node tests.

export const LIP_POINTS = [
  // outer lip
  61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185,
  // inner lip
  78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191,
];
const LEFT_EYE = 33;
const RIGHT_EYE = 263;
export const STEPS = 40;

// One video frame: lip points centred on the mouth, levelled by the eye line,
// and scaled by eye distance so head position and camera distance drop out.
export function frameFeatures(landmarks, width, height) {
  const px = (i) => [landmarks[i].x * width, landmarks[i].y * height];
  const [ax, ay] = px(LEFT_EYE);
  const [bx, by] = px(RIGHT_EYE);
  const scale = Math.hypot(bx - ax, by - ay) || 1;
  const cos = (bx - ax) / scale;
  const sin = (by - ay) / scale;

  const points = LIP_POINTS.map(px);
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
  const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
  const round = (v) => Math.round(v * 1e4) / 1e4;

  return points.flatMap(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    return [round((dx * cos + dy * sin) / scale), round((-dx * sin + dy * cos) / scale)];
  });
}

function resample(frames, steps) {
  return Array.from({ length: steps }, (_, i) => {
    const t = (i * (frames.length - 1)) / (steps - 1);
    const lo = Math.floor(t);
    const hi = Math.min(lo + 1, frames.length - 1);
    return frames[lo].map((v, k) => v + (frames[hi][k] - v) * (t - lo));
  });
}

// Fixed-length utterance: lip shape relative to its own average, plus movement.
export function prepare(frames) {
  const seq = resample(frames, STEPS);
  const mean = seq[0].map((_, k) => seq.reduce((s, f) => s + f[k], 0) / seq.length);
  return seq.map((frame, i) => {
    const prev = seq[Math.max(i - 1, 0)];
    return [...frame.map((v, k) => v - mean[k]), ...frame.map((v, k) => (v - prev[k]) * 2)];
  });
}

// Dynamic time warping, limited to a band so timing can vary but not wildly.
export function dtw(a, b, band = 8) {
  const n = a.length;
  const m = b.length;
  let prev = new Array(m + 1).fill(Infinity);
  prev[0] = 0;
  for (let i = 1; i <= n; i++) {
    const cur = new Array(m + 1).fill(Infinity);
    for (let j = Math.max(1, i - band); j <= Math.min(m, i + band); j++) {
      let sum = 0;
      for (let k = 0; k < a[i - 1].length; k++) sum += (a[i - 1][k] - b[j - 1][k]) ** 2;
      cur[j] = Math.sqrt(sum) + Math.min(prev[j], cur[j - 1], prev[j - 1]);
    }
    prev = cur;
  }
  return prev[m] / (n + m);
}

// templates: [{ phrase, frames }]. A phrase scores the average of its two
// closest recordings, so one bad recording matters less.
export function rank(frames, templates) {
  const query = prepare(frames);
  const byPhrase = new Map();
  for (const t of templates) {
    if (!byPhrase.has(t.phrase)) byPhrase.set(t.phrase, []);
    byPhrase.get(t.phrase).push(dtw(query, prepare(t.frames)));
  }
  return [...byPhrase]
    .map(([phrase, distances]) => {
      const best = distances.sort((x, y) => x - y).slice(0, 2);
      return { phrase, score: best.reduce((s, d) => s + d, 0) / best.length };
    })
    .sort((x, y) => x.score - y.score);
}
