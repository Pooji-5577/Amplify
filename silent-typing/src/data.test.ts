import assert from 'node:assert/strict'
import test from 'node:test'
import { parseTestExport } from './data.ts'

const frames = [new Array(80).fill(0.1), new Array(80).fill(0.2)]

test('imports a test-page export and reuses phrases that already exist', () => {
  const file = JSON.stringify({
    templates: [
      { phrase: 'Help me', frames },
      { phrase: 'Bathroom', frames },
      { phrase: 'Bathroom', frames },
    ],
    trials: [],
  })
  const { phrases, recordings } = parseTestExport(file, [{ id: 'known', text: 'Help me' }])
  assert.deepEqual(phrases.map((p) => p.text), ['Bathroom'])
  assert.deepEqual(recordings.map((r) => r.phraseId), ['known', phrases[0].id, phrases[0].id])
})

test('refuses files that are empty or malformed', () => {
  assert.throws(() => parseTestExport('null', []))
  assert.throws(() => parseTestExport('{"templates":[]}', []))
  assert.throws(() => parseTestExport('{"templates":[{"phrase":"Hi","frames":[[1,2]]}]}', []))
})
