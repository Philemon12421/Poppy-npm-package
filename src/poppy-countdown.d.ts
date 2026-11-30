export type PoppyMood = 'sleeping' | 'awake' | 'pacing' | 'done';

export type PoppyDateInput = string | number | Date | null;

export interface PoppyState {
  mood: PoppyMood;
  /** 0 to 1, how much of the start→target window has elapsed. */
  progress: number;
  /** Milliseconds until the target (negative once it has passed). */
  remaining: number;
}

export interface PoppyMoodEventDetail {
  mood: PoppyMood;
  progress: number;
}

export interface PoppyCompleteEventDetail {
  /** The target time in ms since epoch. */
  target: number;
}

/** Pure helper: derive Poppy's state from a time window. */
export function getState(start: number, target: number, now?: number): PoppyState;

export class PoppyCountdown extends HTMLElement {
  /** Window start. Defaults to the moment the element first renders. */
  start: PoppyDateInput;
  /** Deadline. */
  target: PoppyDateInput;
  /** Text shown above the timer. */
  label: string;
  /** Text shown when the countdown finishes. Default: "Time's up!" */
  doneText: string;

  readonly mood: PoppyMood;
  readonly progress: number;
  /** Milliseconds left (never below 0). */
  readonly remaining: number;

  addEventListener<K extends keyof PoppyEventMap>(
    type: K,
    listener: (this: PoppyCountdown, ev: PoppyEventMap[K]) => any,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
}

export interface PoppyEventMap {
  'poppy-mood': CustomEvent<PoppyMoodEventDetail>;
  'poppy-complete': CustomEvent<PoppyCompleteEventDetail>;
}

declare global {
  interface HTMLElementTagNameMap {
    'poppy-countdown': PoppyCountdown;
  }
  interface HTMLElementEventMap extends PoppyEventMap {}
}

export default PoppyCountdown;
