import test from 'node:test';
import assert from 'node:assert/strict';
import { getState } from '../src/poppy-countdown.js';

const start = 0;
const target = 1000;

test('sleeping before 50%', () => {
  assert.equal(getState(start, target, 0).mood, 'sleeping');
  assert.equal(getState(start, target, 499).mood, 'sleeping');
});

test('awake from 50% to 80%', () => {
  assert.equal(getState(start, target, 500).mood, 'awake');
  assert.equal(getState(start, target, 799).mood, 'awake');
});

test('pacing from 80% until the target', () => {
  assert.equal(getState(start, target, 800).mood, 'pacing');
  assert.equal(getState(start, target, 999).mood, 'pacing');
});

test('done at and after the target', () => {
  assert.equal(getState(start, target, 1000).mood, 'done');
  assert.equal(getState(start, target, 5000).mood, 'done');
});

test('progress is clamped to 0..1', () => {
  assert.equal(getState(start, target, -500).progress, 0);
  assert.equal(getState(start, target, 5000).progress, 1);
});

test('remaining is target minus now', () => {
  assert.equal(getState(start, target, 250).remaining, 750);
});

test('importing in a non-DOM environment does not throw', () => {
  assert.equal(typeof getState, 'function');
});
