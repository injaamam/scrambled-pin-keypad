# Scrambled PIN Keypad

A PIN keypad that puts its numbers in a new random order every time it opens.
This makes it harder for someone to guess your PIN by watching your finger or looking at finger marks on the screen.

## Try it

```sh
npm install
npm run demo         # demo page, at http://localhost:8080
npm test             # tests
npm run typecheck    # check types
npm run build        # library → dist/
npm run build:demo   # makes demo
```

## Web integration

Run `npm run build`, then copy the `dist/` folder into your project.

```html
<div id="keypad"></div>

<script type="module">
  import { createWebKeypad } from "./dist/web-keypad.js";

  const keypad = createWebKeypad(document.querySelector("#keypad"), {
    length: 4,
    extraSafe: false, // true = "Shuffle every tap" starts switched on
    onChange: (count) => console.log(count, "digits typed"),
    onComplete: (pin) => console.log("PIN entered"), // check the pin here
  });

  keypad.open(); // show it, empty and shuffled (call again to retry)
  // keypad.close();   hide it and forget typed digits
  // keypad.destroy(); remove it from the page
</script>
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
