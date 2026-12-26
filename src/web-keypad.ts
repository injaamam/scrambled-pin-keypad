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
.spk {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  max-width: 300px;
  user-select: none;
  -webkit-user-select: none;
}
.spk[hidden] { display: none; }
.spk button {
  min-height: 60px;
  padding: 0;
  border: 0;
  border-radius: 14px;
  background: #4a4a4d;
  color: #f7f7f8;
  font: 600 1.6rem/1 system-ui, sans-serif;
  cursor: pointer;
  /* Stops quick taps from zooming the page on phones. */
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.spk button.spk-action {
  background: transparent;
  /* No background of its own, so use the page's text color to stay readable. */
  color: inherit;
  font-size: 1rem;
}
.spk button:active { filter: brightness(1.25); }
.spk button.spk-action:active { opacity: 0.55; }
.spk button:focus-visible {
  outline: 3px solid #e4e4e7;
  outline-offset: 2px;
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

/** Add a keypad to `container`. It stays hidden until `open()` is called. */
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
