import { describe, expect, it, vi } from "vitest";
import { KeypadCore, secureRandomInt, shuffleDigits } from "../src/core.js";

const sorted = (digits: readonly number[]) => [...digits].sort((a, b) => a - b);
const allDigits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function pressDigit(core: KeypadCore, digit: number) {
  core.pressPosition(core.layout.indexOf(digit));
}

describe("shuffleDigits", () => {
  it("always contains each digit exactly once", () => {
    for (let i = 0; i < 1000; i++) {
      expect(sorted(shuffleDigits())).toEqual(allDigits);
    }
  });

  it("puts every digit in every position about equally often", () => {
    const runs = 20_000;
    const counts = allDigits.map(() => allDigits.map(() => 0));
    for (let i = 0; i < runs; i++) {
      shuffleDigits().forEach((digit, position) => counts[digit]![position]!++);
    }
    // Expected 2000 each, standard deviation ~42. 300 is ~7 deviations, so
    // a fair shuffle effectively never fails this.
    for (const count of counts.flat()) {
      expect(Math.abs(count - runs / 10)).toBeLessThan(300);
    }
  });
});

describe("secureRandomInt", () => {
  it("redraws bytes that would bias the result", () => {
    const bytes = [255, 250, 13];
    const spy = vi.spyOn(crypto, "getRandomValues").mockImplementation((array) => {
      (array as unknown as Uint8Array)[0] = bytes.shift()!;
      return array;
    });
    try {
      expect(secureRandomInt(10)).toBe(3);
      expect(bytes).toEqual([]);
    } finally {
      spy.mockRestore();
    }
  });
});

describe("KeypadCore", () => {
  it("reports the PIN once complete and ignores extra presses", () => {
    const onComplete = vi.fn();
    const onChange = vi.fn();
    const core = new KeypadCore({ onComplete, onChange });
    for (const digit of [0, 7, 7, 3, 9]) pressDigit(core, digit);
    expect(onComplete.mock.calls).toEqual([["0773"]]);
    expect(onChange.mock.calls).toEqual([[1], [2], [3], [4]]);
  });

  it("supports delete and clear", () => {
    const onComplete = vi.fn();
    const core = new KeypadCore({ length: 2, onComplete });
    core.delete(); // nothing to delete yet
    pressDigit(core, 1);
    core.delete();
    pressDigit(core, 2);
    core.clear();
    pressDigit(core, 3);
    pressDigit(core, 4);
    expect(onComplete.mock.calls).toEqual([["34"]]);
  });

  it("shuffles and forgets typed digits on open", () => {
    const onChange = vi.fn();
    const core = new KeypadCore({ onChange });
    const before = core.layout;
    pressDigit(core, 1);
    core.open();
    expect(core.layout).not.toBe(before);
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it("keeps the layout between presses by default", () => {
    const core = new KeypadCore();
    const before = core.layout;
    pressDigit(core, 1);
    core.delete();
    core.clear();
    expect(core.layout).toBe(before);
  });

  it("shuffles after every key press in extra safe mode", () => {
    const core = new KeypadCore({ extraSafe: true });
    const presses = [
      () => pressDigit(core, 1),
      () => core.delete(),
      () => core.clear(),
    ];
    for (const press of presses) {
      const before = core.layout;
      press();
      expect(core.layout).not.toBe(before);
      expect(sorted(core.layout)).toEqual(allDigits);
    }
  });

  it("can switch extra safe mode partway through without losing digits", () => {
    const onComplete = vi.fn();
    const core = new KeypadCore({ length: 3, onComplete });
    pressDigit(core, 1);
    core.extraSafe = true;
    const before = core.layout;
    pressDigit(core, 2);
    expect(core.layout).not.toBe(before);
    core.extraSafe = false;
    const after = core.layout;
    pressDigit(core, 3);
    expect(core.layout).toBe(after);
    expect(onComplete.mock.calls).toEqual([["123"]]);
  });

  it("rejects bad lengths and positions", () => {
    expect(() => new KeypadCore({ length: 0 })).toThrow(RangeError);
    expect(() => new KeypadCore({ length: 1.5 })).toThrow(RangeError);
    expect(() => new KeypadCore().pressPosition(10)).toThrow(RangeError);
  });
});
