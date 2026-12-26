# Scrambled PIN Keypad: MVP Plan

## The idea

On a normal keypad, every number is always in the same spot. If someone films you typing, they (or an AI) can work out your PIN from where your finger goes, even without seeing the screen.

Our keypad puts the numbers in a new random order every time it opens, so finger positions alone don't give away the PIN. It's for developers who want a safer PIN screen in their own website or app.

## What we build

- **The keypad:** shuffled numbers, plus delete and clear buttons. It shuffles once each time it opens, with an optional "extra safe" mode that shuffles after every key press.
- **A demo page:** anyone can open a link and try it.

We build it for the web first, in two parts: the **core logic** (shuffles the numbers, handles key presses) and the **UI** (the buttons people see and tap). A mobile app version can reuse the core logic later.
