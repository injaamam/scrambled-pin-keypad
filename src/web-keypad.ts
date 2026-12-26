import { KeypadCore, type KeypadCoreOptions } from "./core.js";

export type WebKeypadOptions = KeypadCoreOptions;

export interface WebKeypad {
  /** Show the keypad, empty and freshly shuffled. Also use it to retry. */
  open(): void;
  /** Hide the keypad and forget typed digits. */
  close(): void;
  /** Remove the keypad from the page. */
  destroy(): void;
}

const css = `
/* A panel fixed to the bottom of the screen, like a phone keyboard. */
.spk {
  position: fixed;
  z-index: 1000;
  right: 0;
  bottom: 0;
  left: 0;
  box-sizing: border-box;
  /* Full width on phones, a centered column on wider screens. */
  max-width: 500px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 10px 16px;
  padding-bottom: calc(10px + env(safe-area-inset-bottom, 0px));
  background: #38383b;
  box-shadow: 0 -1px 0 #505054, 0 -8px 24px rgb(0 0 0 / 0.35);
  user-select: none;
  -webkit-user-select: none;
  animation: spk-slide-up 0.2s ease-out;
}
.spk[hidden] { display: none; }
.spk button {
  min-height: 54px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: #5c5c60;
  box-shadow: 0 2px 0 #1d1d1f;
  color: #f7f7f8;
  font: 500 1.6rem/1 system-ui, sans-serif;
  cursor: pointer;
  /* Stops quick taps from zooming the page on phones. */
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.spk button.spk-action {
  background: #47474a;
  font-size: 1rem;
}
/* The "Shuffle every tap" switch, in a slim row above the keys. */
.spk button.spk-toggle {
  grid-column: 1 / -1;
  justify-self: center;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding: 0 12px;
  background: transparent;
  box-shadow: none;
  color: #d0d0d4;
  font-size: 0.95rem;
}
.spk-switch {
  box-sizing: border-box;
  width: 38px;
  height: 22px;
  padding: 3px;
  border-radius: 11px;
  background: #1d1d1f;
  box-shadow: inset 0 0 0 1px #8c8c92;
}
.spk-switch::before {
  content: "";
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #a6a6ab;
  transition: transform 0.15s;
}
.spk-toggle[aria-checked="true"] .spk-switch { background: #e4e4e7; }
.spk-toggle[aria-checked="true"] .spk-switch::before {
  background: #2a2a2c;
  transform: translateX(16px);
}
.spk button:not(.spk-toggle):active {
  box-shadow: none;
  filter: brightness(1.25);
  transform: translateY(2px);
}
.spk button:focus-visible {
  outline: 3px solid #e4e4e7;
  outline-offset: 2px;
}
@keyframes spk-slide-up {
  from { transform: translateY(100%); }
}
@media (prefers-reduced-motion: reduce) {
  .spk { animation: none; }
  .spk-switch::before { transition: none; }
}
`;

let stylesAdded = false;

function addStyles(): void {
  if (stylesAdded) return;
  // Unlike a <style> tag, this still works under a strict CSP, which PIN
  // pages often have.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  stylesAdded = true;
}

/**
 * Add a keypad to `container`. It stays hidden until `open()` is called, then
 * shows at the bottom of the screen.
 */
export function createWebKeypad(
  container: HTMLElement,
  options: WebKeypadOptions = {},
): WebKeypad {
  addStyles();

  const root = document.createElement("div");
  root.className = "spk";
  root.hidden = true;
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "PIN keypad");

  const core = new KeypadCore({
    ...options,
    onChange(count) {
      render();
      options.onChange?.(count);
    },
  });

  function addButton(label: string, onClick: () => void): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", onClick);
    root.append(button);
    return button;
  }

  const toggle = addButton("Shuffle every tap", () => {
    core.extraSafe = !core.extraSafe;
    toggle.setAttribute("aria-checked", String(core.extraSafe));
  });
  toggle.className = "spk-toggle";
  toggle.setAttribute("role", "switch");
  toggle.setAttribute("aria-checked", String(core.extraSafe));
  const switchIcon = document.createElement("span");
  switchIcon.className = "spk-switch";
  toggle.append(switchIcon);

  // Three rows of digits, then: Clear, last digit, Delete.
  const digitButtons: HTMLButtonElement[] = [];
  for (let position = 0; position < 10; position++) {
    if (position === 9) {
      addButton("Clear", () => core.clear()).className = "spk-action";
    }
    digitButtons.push(addButton("", () => core.pressPosition(position)));
  }
  addButton("Delete", () => core.delete()).className = "spk-action";

  function render(): void {
    digitButtons.forEach((button, position) => {
      button.textContent = String(core.layout[position]);
    });
  }

  container.append(root);

  return {
    open() {
      core.open();
      root.hidden = false;
    },
    close() {
      root.hidden = true;
      core.open();
    },
    destroy() {
      core.open();
      root.remove();
    },
  };
}
