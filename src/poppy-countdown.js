/**
 * poppy-countdown — a tiny <poppy-countdown> web component.
 * Poppy the cat reacts to how much of the time window has elapsed:
 *   0–50%  sleeping · 50–80%  awake · 80–100%  pacing · finished  celebrating
 *
 * No dependencies. Pure SVG + CSS inside a shadow root.
 */

const Base = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const CSS = `
:host{display:inline-block;font-family:var(--poppy-font,system-ui,-apple-system,sans-serif);color:var(--poppy-text,#3a2a1c)}
.w{display:flex;flex-direction:column;align-items:center;gap:.3rem}
svg{width:var(--poppy-size,160px);height:auto;overflow:visible}
.l{font-size:.8rem;opacity:.7}.l:empty{display:none}
.t{font-size:1.25rem;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.b{align-self:stretch;height:4px;border-radius:2px;background:var(--poppy-track,rgba(0,0,0,.1));overflow:hidden}
.b i{display:block;height:100%;width:0;background:var(--poppy-accent,#d6402b);transition:width .6s}

.sh{fill:rgba(0,0,0,.12)}
.f{fill:var(--poppy-fur,#ec9a47)}
.bl{fill:var(--poppy-belly,#fff1dc)}
.in{fill:#f6b7b0}
.st{fill:none;stroke:var(--poppy-stripe,#c86f1e);stroke-width:2.2;stroke-linecap:round}
.tail{fill:none;stroke:var(--poppy-fur,#ec9a47);stroke-width:9;stroke-linecap:round}
.wh{fill:none;stroke:var(--poppy-ink,#3a2a1c);stroke-width:1;opacity:.45;stroke-linecap:round}
.eo{fill:var(--poppy-ink,#3a2a1c)}
.hl{fill:#fff}
.ec,.eh,.mo{fill:none;stroke:var(--poppy-ink,#3a2a1c);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mo{stroke-width:1.5}
.nz{fill:#e07a82}
.pp{fill:#e53935}.pc{fill:var(--poppy-ink,#3a2a1c)}
.z{fill:var(--poppy-accent,#d6402b);font-weight:700;font-size:12px}
.sp{fill:var(--poppy-accent,#d6402b)}
.sw{fill:#6ec1ff}

.eo,.ec,.eh,.z,.sp,.sw{display:none}
[data-m=sleeping] .ec,[data-m=sleeping] .z{display:inline}
[data-m=awake] .eo,[data-m=pacing] .eo{display:inline}
[data-m=pacing] .sw{display:inline}
[data-m=done] .eh,[data-m=done] .sp{display:inline}

.cat{transform-origin:60px 100px}
.body,.eo,.sp{transform-box:fill-box;transform-origin:center}
.body{transform-origin:50% 100%}
.tail{transform-box:fill-box;transform-origin:0 100%}
[data-m=sleeping] .head{transform:translateY(4px)}

[data-m=sleeping] .body{animation:br 4s ease-in-out infinite}
[data-m=sleeping] .tail{animation:sw 5s ease-in-out infinite}
[data-m=awake] .tail{animation:sw 2s ease-in-out infinite}
[data-m=pacing] .tail{animation:sw .5s ease-in-out infinite}
[data-m=done] .tail{animation:sw .35s ease-in-out infinite}
.eo{animation:bl 4s infinite}
[data-m=pacing] .cat{animation:pc 3.2s linear infinite}
[data-m=done] .cat{animation:jp 1s ease-in-out infinite}
.z{animation:zf 3s ease-in infinite backwards}.z2{animation-delay:1.2s;font-size:16px}
.sp{animation:sk 1.2s ease-in-out infinite backwards}.s2{animation-delay:.4s}.s3{animation-delay:.8s}
.sw{animation:dr 1.2s ease-in infinite}

@keyframes br{50%{transform:scaleY(1.04)}}
@keyframes sw{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(12deg)}}
@keyframes bl{0%,94%,100%{transform:none}97%{transform:scaleY(.1)}}
@keyframes pc{0%{transform:translateX(-14px)}48%{transform:translateX(14px)}50%{transform:translateX(14px) scaleX(-1)}98%{transform:translateX(-14px) scaleX(-1)}100%{transform:translateX(-14px)}}
@keyframes jp{0%,60%,100%{transform:none}30%{transform:translateY(-18px)}}
@keyframes zf{0%{opacity:0;transform:translateY(6px)}30%{opacity:1}100%{opacity:0;transform:translateY(-12px)}}
@keyframes sk{0%,100%{transform:scale(0) rotate(0)}50%{transform:scale(1) rotate(45deg)}}
@keyframes dr{0%{transform:translateY(0);opacity:1}100%{transform:translateY(8px);opacity:0}}

@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

const SVG = `<svg viewBox="0 0 160 112" role="img">
<ellipse class="sh" cx="80" cy="108" rx="34" ry="3.5"/>
<text class="z" x="112" y="32">z</text><text class="z z2" x="124" y="18">z</text>
<g transform="translate(24 34)"><path class="sp" d="M0-6 1.5-1.5 6 0 1.5 1.5 0 6-1.5 1.5-6 0-1.5-1.5Z"/></g>
<g transform="translate(138 26)"><path class="sp s2" d="M0-6 1.5-1.5 6 0 1.5 1.5 0 6-1.5 1.5-6 0-1.5-1.5Z"/></g>
<g transform="translate(132 72)"><path class="sp s3" d="M0-5 1.2-1.2 5 0 1.2 1.2 0 5-1.2 1.2-5 0-1.2-1.2Z"/></g>
<g transform="translate(20 0)"><g class="cat">
<path class="tail" d="M84 92C112 96 118 64 104 58"/>
<g class="body">
<ellipse class="f" cx="60" cy="84" rx="29" ry="21"/>
<ellipse class="bl" cx="60" cy="91" rx="15" ry="13"/>
<ellipse class="f" cx="45" cy="102" rx="8" ry="5"/><ellipse class="f" cx="75" cy="102" rx="8" ry="5"/>
</g>
<g class="head">
<path class="f" d="M38 40 40 14 58 30Z"/><path class="f" d="M82 40 80 14 62 30Z"/>
<path class="in" d="M42 34 43 21 52 29Z"/><path class="in" d="M78 34 77 21 68 29Z"/>
<circle class="f" cx="60" cy="52" r="24"/>
<path class="st" d="M60 29v7M54 30l1.5 6M66 30l-1.5 6"/>
<g class="eo"><ellipse cx="50" cy="52" rx="3.4" ry="4.4"/><ellipse cx="70" cy="52" rx="3.4" ry="4.4"/>
<circle class="hl" cx="51" cy="50.5" r="1.1"/><circle class="hl" cx="71" cy="50.5" r="1.1"/></g>
<path class="ec" d="M45 52q5 4 10 0M65 52q5 4 10 0"/>
<path class="eh" d="M45 54q5-7 10 0M65 54q5-7 10 0"/>
<path class="nz" d="M57 58h6l-3 3.5Z"/>
<path class="mo" d="M60 61.5v1.5q-2.5 2.5-5 1M60 63q2.5 2.5 5 1"/>
<path class="wh" d="M36 58h-12M37 62l-11 4M84 58h12M83 62l11 4"/>
<g transform="translate(42 19)"><circle class="pp" cx="-2.6" cy="0" r="3.2"/><circle class="pp" cx="2.6" cy="0" r="3.2"/><circle class="pp" cx="0" cy="-2.6" r="3.2"/><circle class="pp" cx="0" cy="2.6" r="3.2"/><circle class="pc" r="1.3"/></g>
<path class="sw" d="M90 36c-3 5-3 8 0 8s3-3 0-8Z"/>
</g>
</g></g>
</svg>`;

const LABELS = {
  sleeping: 'asleep',
  awake: 'awake',
  pacing: 'pacing nervously',
  done: 'celebrating',
};

const toMs = (v) =>
  v == null || v === '' ? NaN : v instanceof Date ? +v : typeof v === 'number' ? v : Date.parse(v);

const pad = (n) => (n < 10 ? '0' : '') + n;

/**
 * Pure helper: derive Poppy's state from a time window.
 * @param {number} start  window start (ms since epoch)
 * @param {number} target window end (ms since epoch)
 * @param {number} [now]  current time (ms since epoch)
 * @returns {{mood: 'sleeping'|'awake'|'pacing'|'done', progress: number, remaining: number}}
 */
export function getState(start, target, now = Date.now()) {
  const remaining = target - now;
  const span = target - start;
  const progress = span > 0 ? Math.min(1, Math.max(0, (now - start) / span)) : 1;
  const mood =
    remaining <= 0 ? 'done' : progress < 0.5 ? 'sleeping' : progress < 0.8 ? 'awake' : 'pacing';
  return { mood, progress, remaining };
}

function format(remaining) {
  let s = Math.max(0, Math.ceil(remaining / 1000));
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  s -= m * 60;
  return (d ? d + 'd ' : '') + pad(h) + 'h ' + pad(m) + 'm ' + pad(s) + 's';
}

export class PoppyCountdown extends Base {
  static get observedAttributes() {
    return ['start', 'target', 'label', 'done-text'];
  }

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML =
      `<style>${CSS}</style><div class="w">${SVG}` +
      `<div class="l"></div><div class="t" role="timer"></div><div class="b"><i></i></div></div>`;
    this._w = root.querySelector('.w');
    this._svg = root.querySelector('svg');
    this._l = root.querySelector('.l');
    this._t = root.querySelector('.t');
    this._bar = root.querySelector('i');
  }

  get start() { return this._start ?? null; }
  set start(v) { this._start = v; this._update(); }

  get target() { return this._target ?? null; }
  set target(v) { this._target = v; this._update(); }

  get label() { return this._label ?? ''; }
  set label(v) { this._label = v; this._update(); }

  get doneText() { return this._doneText ?? ''; }
  set doneText(v) { this._doneText = v; this._update(); }

  get mood() { return this._st ? this._st.mood : 'sleeping'; }
  get progress() { return this._st ? this._st.progress : 0; }
  get remaining() { return this._st ? Math.max(0, this._st.remaining) : 0; }

  attributeChangedCallback(name, _old, value) {
    this[name === 'done-text' ? 'doneText' : name] = value;
  }

  connectedCallback() {
    this._update();
    clearInterval(this._timer);
    this._timer = setInterval(() => this._update(), 1000);
  }

  disconnectedCallback() {
    clearInterval(this._timer);
  }

  _emit(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }

  _update() {
    const now = Date.now();
    const end = toMs(this._target);
    const valid = end === end;
    let start = toMs(this._start);
    if (start !== start) start = this._born ??= now; // no start given: count from first render

    const s = valid
      ? getState(start, end, now)
      : { mood: 'sleeping', progress: 0, remaining: 0 };
    this._st = s;

    this._l.textContent = this._label || '';
    this._t.textContent = !valid
      ? 'Set a target'
      : s.mood === 'done'
        ? this._doneText || "Time's up!"
        : format(s.remaining);
    this._bar.style.width = s.progress * 100 + '%';

    if (s.mood !== this._mood) {
      const first = !this._mood;
      this._mood = s.mood;
      this._w.dataset.m = s.mood;
      this.setAttribute('mood', s.mood);
      this._svg.setAttribute('aria-label', 'Poppy the cat, ' + LABELS[s.mood]);
      if (!first) this._emit('poppy-mood', { mood: s.mood, progress: s.progress });
    }

    // Fires only when the countdown finishes while it is live — not for a target already in the past.
    const done = valid && s.mood === 'done';
    if (done && this._done === false) this._emit('poppy-complete', { target: end });
    this._done = done;
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('poppy-countdown')) {
  customElements.define('poppy-countdown', PoppyCountdown);
}

export default PoppyCountdown;
