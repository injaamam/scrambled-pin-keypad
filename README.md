# Scrambled PIN Keypad

A PIN keypad that puts its numbers in a new random order every time it opens.

## Try it

```sh
npm install
npm run demo         # demo page, at http://localhost:8080
npm test             # tests
npm run typecheck    # check types
npm run build        # library → dist/
npm run build:demo   # makes demo/ ready to upload to any static host
```

## Use it

`createWebKeypad` is in `src/web-keypad.ts`.

```ts
const keypad = createWebKeypad(document.querySelector("#keypad")!, {
  length: 4,
  extraSafe: false, // true = "Shuffle every tap" starts switched on
  onChange: (count) => drawDots(count),
  onComplete: (pin) => checkPin(pin),
});

keypad.open(); // show it, empty and shuffled (call again to retry)
keypad.close(); // hide it and forget typed digits
keypad.destroy(); // remove it from the page
```

## Folder structure

```
scrambled-pin-keypad/
├── src/
│   ├── core.ts          ← core logic: shuffle, key presses
│   └── web-keypad.ts    ← web UI: buttons and styling
├── demo/
│   ├── index.html       ← demo page: PIN box with dots, connected to the keypad
│   └── style.css        ← demo page styling only
├── tests/
│   └── core.test.ts     ← checks the shuffle works properly
├── package.json         ← project info and commands
├── tsconfig.json        ← TypeScript settings
├── tsconfig.build.json  ← settings for building the library
├── README.md
├── LICENSE              ← MIT
└── plan.md
```
