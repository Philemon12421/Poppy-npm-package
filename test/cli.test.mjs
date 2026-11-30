import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseDuration, parseArgs, resolveWindow, renderFrame, formatTime } from '../src/cli.js';

const BIN = fileURLToPath(new URL('../bin/poppy.js', import.meta.url));
const state = (mood, progress = 0.5, remaining = 65000) => ({ mood, progress, remaining });

test('parseDuration understands common forms', () => {
  assert.equal(parseDuration('90s'), 90000);
  assert.equal(parseDuration('25m'), 25 * 60000);
  assert.equal(parseDuration('2h'), 2 * 3600000);
  assert.equal(parseDuration('1h30m'), 90 * 60000);
  assert.equal(parseDuration('1d'), 86400000);
  assert.equal(parseDuration('0.5m'), 30000);
  assert.equal(parseDuration('45'), 45000);
});

test('parseDuration rejects nonsense', () => {
  for (const bad of ['', 'abc', '5x', '1m foo', 'm5']) assert.ok(Number.isNaN(parseDuration(bad)), bad);
});

test('formatTime', () => {
  assert.equal(formatTime(65000), '00h 01m 05s');
  assert.equal(formatTime(90061000), '1d 01h 01m 01s');
  assert.equal(formatTime(-5), '00h 00m 00s');
});

test('parseArgs reads flags, values and labels', () => {
  const r = parseArgs(['25m', 'Focus', 'time', '--bell', '--no-color', '-l', 'Deep work', '--target=2026-12-25']);
  assert.deepEqual(r.pos, ['25m', 'Focus', 'time']);
  assert.equal(r.opts.bell, true);
  assert.equal(r.opts.noColor, true);
  assert.equal(r.opts.label, 'Deep work');
  assert.equal(r.opts.target, '2026-12-25');
});

test('parseArgs reports bad input', () => {
  assert.match(parseArgs(['--nope']).error, /Unknown option/);
  assert.match(parseArgs(['--target']).error, /Missing value/);
});

test('resolveWindow from a duration', () => {
  const w = resolveWindow(parseArgs(['10m', 'Study']), 1000);
  assert.equal(w.start, 1000);
  assert.equal(w.end, 1000 + 600000);
  assert.equal(w.label, 'Study');
});

test('resolveWindow from a target date, with errors', () => {
  const w = resolveWindow(parseArgs(['--target', '2026-12-25T09:00:00Z', '--start', '2026-12-01T00:00:00Z']), 0);
  assert.equal(w.end, Date.parse('2026-12-25T09:00:00Z'));
  assert.equal(w.start, Date.parse('2026-12-01T00:00:00Z'));
  assert.match(resolveWindow(parseArgs([])).error, /duration/);
  assert.match(resolveWindow(parseArgs(['soon'])).error, /duration/);
  assert.match(resolveWindow(parseArgs(['--target', 'nope'])).error, /target/);
});

test('every mood renders a 9-line frame, on every frame', () => {
  for (const mood of ['sleeping', 'awake', 'pacing', 'done']) {
    for (let f = 0; f < 40; f++) {
      assert.equal(renderFrame(state(mood), f).length, 9, `${mood} frame ${f}`);
    }
  }
});

test('colour is optional', () => {
  assert.ok(!renderFrame(state('awake'), 0, { color: false }).join('').includes('\x1b'));
  assert.ok(renderFrame(state('awake'), 0, { color: true }).join('').includes('\x1b'));
});

test('frames show the right things', () => {
  assert.match(renderFrame(state('sleeping'), 0).join('\n'), /-\.-/);
  assert.match(renderFrame(state('done', 1, 0), 0).join('\n'), /Time's up!/);
  assert.match(renderFrame(state('awake'), 0, { label: 'Launch' }).join('\n'), /Launch/);
  assert.match(renderFrame(state('awake', 0.5, 65000), 0).join('\n'), /00h 01m 05s/);
});

test('Poppy actually moves while pacing', () => {
  const at = (f) => renderFrame(state('pacing', 0.9), f)[2].indexOf('(');
  assert.notEqual(at(0), at(5));
});

test('the command runs end to end when piped (no terminal)', () => {
  const out = execFileSync(process.execPath, [BIN, '1s', 'Smoke'], { encoding: 'utf8' });
  assert.match(out, /Smoke: 00h 00m 01s left \(Poppy is asleep\)/);
  assert.match(out, /Smoke: Time's up!/);
});

test('--help and --version work', () => {
  assert.match(execFileSync(process.execPath, [BIN, '--help'], { encoding: 'utf8' }), /Usage/);
  assert.match(execFileSync(process.execPath, [BIN, '--version'], { encoding: 'utf8' }), /^\d+\.\d+\.\d+/);
});
