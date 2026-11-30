<div align="center">

# 🐱 poppy-countdown

**A tiny countdown for the web and the terminal, starring Poppy the cat.**<br> 
She naps while there's time, wakes up as the deadline nears, paces near the end, and celebrates at zero.

[![npm](https://img.shields.io/npm/v/poppy-countdown?color=e53935)](https://www.npmjs.com/package/poppy-countdown)
[![CI](https://github.com/Philemon12421/Poppy-npm-package/actions/workflows/ci.yml/badge.svg)](https://github.com/Philemon12421/Poppy-npm-package/actions/workflows/ci.yml)
![size](https://img.shields.io/badge/gzipped-3.7%20kB-brightgreen)
![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

<img src="docs/preview.png" alt="Poppy the cat sleeping, awake, pacing and celebrating" width="760">

</div>

## Features

- **Works anywhere.** It is a standard custom element, so it runs in plain HTML, React, Vue, Svelte and Angular.
- **Featherweight.** About 3.7 kB gzipped, with zero dependencies. Poppy is pure SVG and CSS.
- **Smart moods.** Poppy reacts to how much of the time window has passed, so a 2-day task and a 6-month project both feel right.
- **Themeable.** Change her fur, size and colours with CSS custom properties.
- **Accessible.** It supports `prefers-reduced-motion`, and the timer is announced with `role="timer"`.
- **Typed.** TypeScript definitions are included.
- **Terminal-ready.** A zero-dependency CLI animates Poppy in your terminal too: `npx poppy-countdown 25m`.

## Install

```bash
npm install poppy-countdown
```

## Quick start

```html
<poppy-countdown
  start="2026-11-30T09:00"
  target="2026-12-25T09:00"
  label="Launch day">
</poppy-countdown>

<script type="module">
  import 'poppy-countdown';
</script>
```

Importing the package registers `<poppy-countdown>` automatically. It is safe to import during server-side rendering.

No bundler? Load it straight from a CDN:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/poppy-countdown/src/poppy-countdown.js"></script>
```

## Poppy's moods

| Time elapsed | Mood | What Poppy does |
| --- | --- | --- |
| 0 – 50% | `sleeping` | Eyes closed, breathing, floating *z*s |
| 50 – 80% | `awake` | Blinking, tail swishing |
| 80 – 100% | `pacing` | Walking back and forth, sweat drop |
| Finished | `done` | Jumping, sparkles, happy eyes |

## Poppy in your terminal

The same package includes a command-line version. Run it without installing anything:

```bash
npx poppy-countdown 25m "Focus time"
```

```text
        /\_/\    z
       ( -.- )
        > ^ <
        (")_(")~

        Focus time
       00h 08m 00s
[████░░░░░░░░░░░░░░░░]  20%
```

Poppy has the same four moods as the web component. Install it globally if you want the short `poppy` command:

```bash
npm install -g poppy-countdown
poppy 1h30m "Write the report"
poppy --target 2026-12-25T09:00 --label Launch
```

| Option | Description |
| --- | --- |
| `<duration>` | `90s`, `25m`, `2h`, `1h30m` or `1d`. A bare number means seconds. |
| `-t, --target <date>` | Count down to a date instead, e.g. `2026-12-25T09:00`. |
| `-s, --start <date>` | When the window began, so her mood matches a long project. Default: now. |
| `-l, --label <text>` | Text shown above the timer. |
| `--bell` | Ring the terminal bell when time is up. |
| `--no-color` | Turn colours off. `NO_COLOR` is also honoured. |

- **Ctrl+C** stops it and restores your cursor.
- **Piped or in CI?** It skips the animation and prints one line whenever Poppy's mood changes.
- **Exit codes:** `0` when the countdown finishes, `2` for bad input.

## API

### Attributes and properties

| Attribute | Property | Description |
| --- | --- | --- |
| `target` | `target` | **Required.** The deadline. Properties also accept a `Date` or a millisecond timestamp. |
| `start` | `start` | When the window begins. Defaults to when the element first renders. |
| `label` | `label` | Text shown above the timer. |
| `done-text` | `doneText` | Text shown at zero. Default: `Time's up!` |

Read-only properties: `mood`, `progress` (0 to 1) and `remaining` (milliseconds). The current mood is also reflected as a `mood` attribute, so you can style it:

```css
poppy-countdown[mood="done"] { outline: 2px dashed gold; }
```

> **Time zones.** `2026-12-25T09:00` is read in the viewer's local time, while a date-only value like `2026-12-25` is read as UTC midnight. Add an offset such as `2026-12-25T09:00:00Z` when everyone should see the same moment.

### Events

Both events bubble and cross the shadow boundary.

```js
const poppy = document.querySelector('poppy-countdown');

poppy.addEventListener('poppy-mood', (e) => {
  console.log(e.detail.mood, e.detail.progress);
});

poppy.addEventListener('poppy-complete', (e) => {
  console.log('Finished!', e.detail.target);
});
```

`poppy-complete` fires when the countdown reaches zero while the page is open. It does not fire for a target that was already in the past when the element loaded.

### Theming

| CSS property | Default | Controls |
| --- | --- | --- |
| `--poppy-fur` | `#ec9a47` | Fur colour |
| `--poppy-stripe` | `#c86f1e` | Forehead stripes |
| `--poppy-belly` | `#fff1dc` | Chest and belly |
| `--poppy-accent` | `#d6402b` | Progress bar, *z*s and sparkles |
| `--poppy-ink` | `#3a2a1c` | Eyes and whiskers |
| `--poppy-text` | `#3a2a1c` | Timer text |
| `--poppy-track` | `rgba(0,0,0,.1)` | Progress bar track |
| `--poppy-size` | `160px` | Poppy's width |
| `--poppy-font` | system font | Timer font |

```css
poppy-countdown.gray {
  --poppy-fur: #8d939c;
  --poppy-stripe: #5f656e;
  --poppy-belly: #eef0f3;
  --poppy-accent: #3b82f6;
}
```

### Helper

```js
import { getState } from 'poppy-countdown';

getState(startMs, targetMs, nowMs);
// { mood: 'awake', progress: 0.62, remaining: 123456 }
```

## Framework notes

<details>
<summary><strong>React</strong></summary>

```jsx
import 'poppy-countdown';

export default function Deadline() {
  return <poppy-countdown start="2026-11-30T09:00" target="2026-12-25T09:00" label="Launch" />;
}
```

For TypeScript, declare the tag once:

```ts
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'poppy-countdown': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        start?: string;
        target?: string;
        label?: string;
        'done-text'?: string;
      };
    }
  }
}
```

</details>

<details>
<summary><strong>Vue</strong></summary>

Tell the compiler that `poppy-countdown` is a custom element:

```js
// vite.config.js
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag === 'poppy-countdown' } } })
```

Then `import 'poppy-countdown'` once and use the tag in your templates.

</details>

<details>
<summary><strong>Svelte, Angular, plain HTML</strong></summary>

Import the package once and use the tag. In Angular, add `CUSTOM_ELEMENTS_SCHEMA` to your module or component.

</details>

## Accessibility

- The timer text has `role="timer"`, and Poppy's `aria-label` updates with her mood.
- Animations are disabled under `prefers-reduced-motion: reduce`. The mood still shows through her pose and the timer text.

## Development

```bash
git clone https://github.com/Philemon12421/Poppy-npm-package.git
cd Poppy-npm-package
npm test              # unit tests for the mood logic and the CLI
npx serve .           # then open /demo/ to see every mood in the browser
node bin/poppy.js 20s # try the terminal version
```

Contributions are welcome. Please open an issue first for larger changes.

## License

[MIT](LICENSE) © Philemon12421
