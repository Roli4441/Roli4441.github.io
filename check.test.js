'use strict';

// Minimal zero-dependency test runner. Run: node check.test.js
const assert = require('assert');
const { checkAnswer } = require('./check.js');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  ok   ' + name);
  } catch (err) {
    failed++;
    console.log('  FAIL ' + name);
    console.log('       ' + (err && err.message ? err.message : err));
  }
}

test('text step: any input passes (no gate)', () => {
  assert.strictEqual(checkAnswer({ type: 'text' }, undefined), true);
});

test('map step: any input passes (no gate)', () => {
  assert.strictEqual(checkAnswer({ type: 'map' }, null), true);
});

test('single: the correct index passes', () => {
  const step = { type: 'single', options: ['a', 'b', 'c'], correct: [1] };
  assert.strictEqual(checkAnswer(step, 1), true);
});

test('single: a wrong index fails', () => {
  const step = { type: 'single', options: ['a', 'b', 'c'], correct: [1] };
  assert.strictEqual(checkAnswer(step, 0), false);
});

test('single: no selection fails', () => {
  const step = { type: 'single', options: ['a', 'b', 'c'], correct: [1] };
  assert.strictEqual(checkAnswer(step, null), false);
});

test('multi: the exact set passes', () => {
  const step = { type: 'multi', options: ['a', 'b', 'c', 'd'], correct: [0, 2] };
  assert.strictEqual(checkAnswer(step, [0, 2]), true);
});

test('multi: the exact set in any order passes', () => {
  const step = { type: 'multi', options: ['a', 'b', 'c', 'd'], correct: [0, 2] };
  assert.strictEqual(checkAnswer(step, [2, 0]), true);
});

test('multi: a missing answer fails', () => {
  const step = { type: 'multi', options: ['a', 'b', 'c', 'd'], correct: [0, 2] };
  assert.strictEqual(checkAnswer(step, [0]), false);
});

test('multi: an extra answer fails', () => {
  const step = { type: 'multi', options: ['a', 'b', 'c', 'd'], correct: [0, 2] };
  assert.strictEqual(checkAnswer(step, [0, 2, 3]), false);
});

test('multi: empty selection fails', () => {
  const step = { type: 'multi', options: ['a', 'b', 'c', 'd'], correct: [0, 2] };
  assert.strictEqual(checkAnswer(step, []), false);
});

test('multi: duplicate selections of the right answers still pass', () => {
  const step = { type: 'multi', options: ['a', 'b', 'c', 'd'], correct: [0, 2] };
  assert.strictEqual(checkAnswer(step, [0, 2, 2]), true);
});

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
