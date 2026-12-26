// Core logic only: no DOM, so other UIs (e.g. a mobile app) can reuse it.

/** Returns a random whole number from 0 up to, but not including, `max`. */
export type RandomInt = (max: number) => number;

/** Unbiased and cryptographically secure. `max` must be between 1 and 256. */
export function secureRandomInt(max: number): number {
  // `byte % max` alone would favour small numbers, so bytes past the last
  // full multiple of `max` are thrown away and drawn again.
  const limit = 256 - (256 % max);
  const buffer = new Uint8Array(1);
  let byte: number;
  do {
    crypto.getRandomValues(buffer);
    byte = buffer[0]!;
  } while (byte >= limit);
  return byte % max;
}

/** The digits 0-9 in random order (Fisher-Yates shuffle). */
export function shuffleDigits(randomInt: RandomInt = secureRandomInt): number[] {
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = digits.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [digits[i], digits[j]] = [digits[j]!, digits[i]!];
  }
  return digits;
}

export interface KeypadCoreOptions {
  /** Number of digits in the PIN. Default 4. */
  length?: number;
  /** Start in "extra safe" mode: shuffle after every key press, not just on open. */
  extraSafe?: boolean;
  /** Called with how many digits are entered, never the digits themselves. */
  onChange?: (enteredCount: number) => void;
  /** Called with the PIN once every digit is entered. */
  onComplete?: (pin: string) => void;
  /** Random source. Only override this in tests or where `crypto` is missing. */
  randomInt?: RandomInt;
}

export class KeypadCore {
  readonly length: number;
  /** Can be switched at any time, even partway through a PIN. */
  extraSafe: boolean;
  #layout: readonly number[];
  #pin = "";
  readonly #options: KeypadCoreOptions;

  constructor(options: KeypadCoreOptions = {}) {
    this.length = options.length ?? 4;
    if (!Number.isInteger(this.length) || this.length < 1) {
      throw new RangeError("PIN length must be a whole number of at least 1");
    }
    this.extraSafe = options.extraSafe ?? false;
    this.#options = options;
    this.#layout = this.#shuffle();
  }

  /** Digits in the order they appear on the keypad. */
  get layout(): readonly number[] {
    return this.#layout;
  }

  /** Start a fresh entry: forget typed digits and shuffle. */
  open(): void {
    this.#layout = this.#shuffle();
    this.#setPin("");
  }

  /** Press the digit at a position (0-9) in `layout`. Ignored once full. */
  pressPosition(position: number): void {
    const digit = this.#layout[position];
    if (digit === undefined) {
      throw new RangeError("Position must be a whole number from 0 to 9");
    }
    if (this.#pin.length >= this.length) return;

    const pin = this.#pin + digit;
    this.#afterPress(pin);
    if (pin.length === this.length) this.#options.onComplete?.(pin);
  }

  /** Remove the last digit. */
  delete(): void {
    this.#afterPress(this.#pin.slice(0, -1));
  }

  /** Remove every digit. */
  clear(): void {
    this.#afterPress("");
  }

  #afterPress(pin: string): void {
    if (this.extraSafe) this.#layout = this.#shuffle();
    this.#setPin(pin);
  }

  #setPin(pin: string): void {
    this.#pin = pin;
    this.#options.onChange?.(pin.length);
  }

  #shuffle(): readonly number[] {
    return shuffleDigits(this.#options.randomInt);
  }
}
