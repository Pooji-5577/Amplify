import { FaceLandmarker, FilesetResolver } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/vision_bundle.mjs';
import { frameFeatures, rank } from './recognizer.js';
import { load, store } from './store.js';

const EXAMPLES = 5;
const TRIES = 3;
const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const $ = (id) => document.getElementById(id);

let data = { templates: [], trials: [] };
let mode = null;
let target = null;
let recording = null;

const today = () => new Date().toLocaleDateString('en-CA');
const save = () => store(data).catch((err) => { $('result').textContent = `Not saved: ${err.message}`; });
const phrases = () => [...new Set($('phrases').value.split('\n').map((s) => s.trim()).filter(Boolean))];
const examplesOf = (p) => data.templates.filter((t) => t.phrase === p).length;
const missing = () => phrases().filter((p) => examplesOf(p) < EXAMPLES);

function nextTarget() {
  target = null;
  if (mode === 'train') {
    target = missing()[0];
    $('prompt').textContent = target
      ? `${target}  (${examplesOf(target) + 1}/${EXAMPLES})`
      : 'All examples recorded. Now press Test.';
  } else if (mode === 'test') {
    if (missing().length) {
      $('prompt').textContent = 'Record all the examples first.';
    } else {
      const done = (p) => data.trials.filter((t) => t.day === today() && t.phrase === p).length;
      const left = phrases().flatMap((p) => Array(Math.max(0, TRIES - done(p))).fill(p));
      target = left[Math.floor(Math.random() * left.length)];
      $('prompt').textContent = target ?? "Today's test is complete.";
    }
  }
  showTally();
}

function showTally() {
  const days = [...new Set(data.trials.map((t) => t.day))];
  const lines = days.map((day) => {
    const trials = data.trials.filter((t) => t.day === day);
    const pct = (key) => Math.round((100 * trials.filter((t) => t[key]).length) / trials.length);
    return `${day}: ${trials.length} tries, first guess right ${pct('top1')}%, in top three ${pct('top3')}%`;
  });
  $('tally').innerText = [`${data.templates.length} examples recorded. Goal: 85% first, 95% top three.`, ...lines].join('\n');
}

function finish(take) {
  if (!target) return;
  if (take.frames.length < 8 || take.missed > take.frames.length / 4) {
    $('result').textContent = 'Too short, or your face left the view. Try that one again.';
    return;
  }
  if (mode === 'train') {
    data.templates.push({ phrase: target, frames: take.frames });
    $('result').textContent = `Saved "${target}" (${examplesOf(target)}/${EXAMPLES}). Next phrase is shown above.`;
  } else {
    const list = phrases();
    const guesses = rank(take.frames, data.templates.filter((t) => list.includes(t.phrase)))
      .slice(0, 3)
      .map((g) => g.phrase);
    data.trials.push({
      day: today(),
      phrase: target,
      frames: take.frames,
      guesses,
      top1: guesses[0] === target,
      top3: guesses.includes(target),
    });
    $('result').textContent = `Guesses: ${guesses.join('  |  ')}`;
  }
  save();
  nextTarget();
}

function setMode(next) {
  mode = next;
  $('result').textContent = '';
  document.activeElement?.blur();
  nextTarget();
}

$('train').onclick = () => setMode('train');
$('test').onclick = () => setMode('test');
$('undo').onclick = () => { data.templates.pop(); save(); setMode('train'); };
$('reset').onclick = () => {
  if (!confirm('Delete all recordings and test results?')) return;
  data = { templates: [], trials: [] };
  save();
  setMode(null);
  $('prompt').textContent = '';
};
$('export').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  link.download = `silent-typing-data-${today()}.json`;
  link.click();
};

const isSpace = (e) => e.code === 'Space' && e.target.tagName !== 'TEXTAREA';
addEventListener('keydown', (e) => {
  if (!isSpace(e)) return;
  e.preventDefault();
  if (e.repeat || !target) return;
  recording = { frames: [], missed: 0 };
  $('video').classList.add('rec');
});
addEventListener('keyup', (e) => {
  if (!isSpace(e) || !recording) return;
  e.preventDefault();
  const take = recording;
  recording = null;
  $('video').classList.remove('rec');
  finish(take);
});

async function start() {
  data = (await load()) ?? data;
  showTally();

  const fileset = await FilesetResolver.forVisionTasks(CDN);
  const landmarker = await FaceLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: MODEL },
    runningMode: 'VIDEO',
    numFaces: 1,
  });
  const video = $('video');
  video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
  await video.play();
  $('status').textContent = 'Camera ready.';

  let lastTime = -1;
  const loop = () => {
    if (video.currentTime !== lastTime) {
      lastTime = video.currentTime;
      const face = landmarker.detectForVideo(video, performance.now()).faceLandmarks[0];
      if (recording) {
        if (face) recording.frames.push(frameFeatures(face, video.videoWidth, video.videoHeight));
        else recording.missed++;
      }
    }
    requestAnimationFrame(loop);
  };
  loop();
}

start().catch((err) => { $('status').textContent = `Could not start: ${err.message}`; });
