# Scrambled PIN Keypad

A PIN keypad that puts its numbers in a new random order every time it opens.

## Folder structure

```
scrambled-pin-keypad/
├── src/
│   ├── core.ts          ← core logic: shuffle, key presses
│   └── web-keypad.ts    ← web UI: buttons and styling
├── demo/
│   ├── index.html       ← demo page: PIN box with dots
│   ├── demo.ts          ← connects the keypad to the page
│   └── style.css        ← demo page styling only
├── tests/
│   └── core.test.ts     ← checks the shuffle works properly
├── package.json         ← project info and commands
├── tsconfig.json        ← TypeScript settings
├── README.md
├── LICENSE              ← MIT
└── plan.md
```
