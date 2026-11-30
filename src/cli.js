/**
 * Terminal version of Poppy. Internal module: used by bin/poppy.js.
 * Reuses getState() so her moods match the web component exactly.
 */
import { readFileSync } from 'node:fs';
import { getState } from './poppy-countdown.js';

const W = 26; // width of the "stage"
const BAR = 20; // progress bar cells
const FRAME_MS = 250;
const DONE_MS = 5000; // how long Poppy celebrates before the command exits
const DONE_TEXT = "Time's up!";

const UNITS = { d: 864e5, h: 36e5, m: 6e4, s: 1e3 };
const MOOD_TEXT = { sleeping: 'asleep', awake: 'awake', pacing: 'pacing', done: 'celebrating' };

const ANSI = { fur: '\x1b[38;5;208m', accent: '\x1b[38;5;196m', bold: '\x1b[1m', dim: '\x1b[2m' };
const paint = (on) => (code, text) => (on && text ? code + text + '\x1b[0m' : text);

const HELP = `poppy-countdown: a countdown with Poppy the cat

Usage
  poppy-countdown <duration> [label...]
  poppy-countdown --target <date> [--start <date>] [--label <text>]

Durations   90s   25m   2h   1h30m   1d   (a bare number means seconds)

Options
  -t, --target <date>   Deadline, e.g. 2026-12-25T09:00
  -s, --start <date>    When the window began (default: now)
  -l, --label <text>    Text shown above the timer
      --bell            Ring the terminal bell when time is up
      --no-color        Turn colours off (NO_COLOR is also honoured)
  -h, --help            Show this help
  -v, --version         Show the version

Examples
  poppy-countdown 25m "Focus time"
  poppy-countdown --target 2026-12-25T09:00 --label Launch
`;

/** "90s", "25m", "1h30m", "2d" -> milliseconds. A bare number means seconds. NaN if unreadable. */
export function parseDuration(text) {
  const s = String(text).trim().toLowerCase();
  if (/^\d+(\.\d+)?$/.test(s)) return parseFloat(s) * 1e3;
  const re = /(\d+(?:\.\d+)?)([dhms])/g;
  let total = 0;
  let used = 0;
  let m;
  while ((m = re.exec(s))) {
    total += parseFloat(m[1]) * UNITS[m[2]];
    used += m[0].length;
  }
  return used && used === s.length ? total : NaN;
}

const pad = (n) => (n < 10 ? '0' : '') + n;

/** Milliseconds -> "1d 02h 03m 04s" (days only when needed). */
export function formatTime(ms) {
  let s = Math.max(0, Math.ceil(ms / 1000));
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  s -= m * 60;
  return (d ? d + 'd ' : '') + pad(h) + 'h ' + pad(m) + 'm ' + pad(s) + 's';
}

const VALUE_FLAGS = {
  '-t': 'target', '--target': 'target',
  '-s': 'start', '--start': 'start',
  '-l': 'label', '--label': 'label',
};
const BOOL_FLAGS = {
  '-h': 'help', '--help': 'help',
  '-v': 'version', '--version': 'version',
  '--bell': 'bell', '--no-color': 'noColor',
};

export function parseArgs(argv) {
  const opts = {};
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    let a = argv[i];
    let inline;
    if (a.startsWith('--') && a.includes('=')) {
      inline = a.slice(a.indexOf('=') + 1);
      a = a.slice(0, a.indexOf('='));
    }
    if (VALUE_FLAGS[a]) {
      const v = inline ?? argv[++i];
      if (v === undefined) return { opts, pos, error: `Missing value for ${a}` };
      opts[VALUE_FLAGS[a]] = v;
    } else if (BOOL_FLAGS[a]) {
      opts[BOOL_FLAGS[a]] = true;
    } else if (a.startsWith('-') && a.length > 1) {
      return { opts, pos, error: `Unknown option: ${a}` };
    } else {
      pos.push(a);
    }
  }
  return { opts, pos };
}

/** Turn parsed arguments into a { start, end, label } window, or { error }. */
export function resolveWindow({ opts, pos }, now = Date.now()) {
  const rest = [...pos];
  let start = now;
  let end;
  if (opts.target != null) {
    end = Date.parse(opts.target);
    if (Number.isNaN(end)) return { error: `Could not read the target date: ${opts.target}` };
  } else {
    const d = rest.shift();
    if (d === undefined) return { error: 'Give a duration (like 25m) or --target <date>' };
    const ms = parseDuration(d);
    if (!(ms > 0)) return { error: `Could not read the duration: ${d}` };
    end = now + ms;
  }
  if (opts.start != null) {
    start = Date.parse(opts.start);
    if (Number.isNaN(start)) return { error: `Could not read the start date: ${opts.start}` };
  }
  return { start, end, label: opts.label ?? rest.join(' ') };
}

const bounce = (f, max) => {
  const p = f % (2 * max);
  return p <= max ? p : 2 * max - p;
};

/** Build one animation frame (always 9 lines tall) for a state and frame counter. */
export function renderFrame(s, f, { label = '', color = false } = {}) {
  const c = paint(color);
  const mood = s.mood;

  const swish =
    (mood === 'sleeping' ? Math.floor(f / 8) : mood === 'awake' ? Math.floor(f / 2) : f) % 2 === 0;
  const blink = f % 16 === 15;
  const eyes =
    mood === 'sleeping' ? '-.-' : mood === 'done' ? '^.^' : blink ? '-.-' : mood === 'pacing' ? 'O.O' : 'o.o';

  const cat = [
    ' /\\_/\\ ',
    `( ${eyes} )` + (mood === 'pacing' ? "'" : ''),
    ' > ^ < ' + (swish ? '' : ' /'),
    ' (")_(")' + (swish ? '~' : ''),
  ];

  const lift = mood === 'done' && f % 2 === 0 ? 0 : 1; // in "done" Poppy hops
  const x = mood === 'pacing' ? bounce(f, W - 11) : 7;
  const spark = ['*', '+'];

  const rows = [];
  for (let i = 0; i < 6; i++) {
    const line = cat[i - lift] ?? '';
    let left = '';
    let right = '';
    if (mood === 'sleeping' && i === 1) right = ['z', 'z Z', 'z Z z'][Math.floor(f / 4) % 3];
    if (mood === 'done') {
      const a = spark[f % 2];
      const b = spark[(f + 1) % 2];
      if (i === 0) { left = '  ' + a; right = '   ' + b; }
      if (i === 2) { left = ' ' + b; right = '    ' + a; }
      if (i === 4) left = '   ' + a;
    }
    const body = c(ANSI.fur, line.padEnd(10));
    rows.push(
      mood === 'pacing'
        ? ' '.repeat(x) + body
        : c(ANSI.accent, left.padEnd(7)) + body + c(ANSI.accent, right),
    );
  }

  const center = (text, code) => ' '.repeat(Math.max(0, (W - text.length) >> 1)) + c(code, text);
  const timeText = mood === 'done' ? DONE_TEXT : formatTime(s.remaining);
  const filled = Math.round(s.progress * BAR);
  const pct = String(Math.round(s.progress * 100)).padStart(3) + '%';

  return [
    ...rows,
    center(label, ANSI.dim),
    center(timeText, ANSI.bold),
    '[' + c(ANSI.accent, '█'.repeat(filled)) + c(ANSI.dim, '░'.repeat(BAR - filled)) + '] ' + pct,
  ];
}

function animate({ start, end, label, bell, color }) {
  const out = process.stdout;
  let f = 0;
  let drawn = 0;
  let doneAt = 0;

  const cursor = (visible) => out.write(visible ? '\x1b[?25h' : '\x1b[?25l');
  cursor(false);
  process.on('exit', () => cursor(true));
  process.on('SIGINT', () => process.exit(130));
  process.on('SIGTERM', () => process.exit(143));

  const draw = () => {
    const now = Date.now();
    const s = getState(start, end, now);
    const frame = renderFrame(s, f++, { label, color });
    out.write((drawn ? `\x1b[${drawn}A` : '') + frame.map((l) => '\x1b[2K' + l + '\n').join(''));
    drawn = frame.length;
    if (s.mood === 'done') {
      if (!doneAt) {
        doneAt = now;
        if (bell) out.write('\x07');
      } else if (now - doneAt >= DONE_MS) {
        clearInterval(timer);
      }
    }
  };
  const timer = setInterval(draw, FRAME_MS);
  draw();
}

// Not a terminal (pipe, CI, log file): no animation, just a line when the mood changes.
function plain({ start, end, label, bell }) {
  const name = label ? label + ': ' : '';
  let last = '';
  const tick = () => {
    const s = getState(start, end, Date.now());
    if (s.mood !== last) {
      last = s.mood;
      console.log(
        s.mood === 'done'
          ? `${name}${DONE_TEXT}`
          : `${name}${formatTime(s.remaining)} left (Poppy is ${MOOD_TEXT[s.mood]})`,
      );
    }
    if (s.mood === 'done') {
      if (bell) process.stdout.write('\x07');
      clearInterval(timer);
    }
  };
  const timer = setInterval(tick, 1000);
  tick();
}

function fail(message) {
  console.error(`poppy-countdown: ${message}\nTry: poppy-countdown 25m "Focus time"   (or --help)`);
  process.exitCode = 2;
}

export function main(argv) {
  const parsed = parseArgs(argv);
  if (parsed.error) return fail(parsed.error);
  const { opts } = parsed;

  if (opts.help) return void process.stdout.write(HELP);
  if (opts.version) {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    return void console.log(pkg.version);
  }

  const w = resolveWindow(parsed);
  if (w.error) return fail(w.error);

  const color = Boolean(process.stdout.isTTY && !process.env.NO_COLOR && !opts.noColor);
  const run = process.stdout.isTTY ? animate : plain;
  run({ ...w, bell: opts.bell, color });
}
