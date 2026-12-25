# 🦁 Letter Safari — Alphabet Game for Kids

A playful, browser-based alphabet game inspired by the toy in `1.jpg`.

A picture appears in the middle of the board and 26 chunky letter tiles surround it.
The child taps (or clicks) the letter that starts the picture's name — for example,
for 🍎 **Apple** they tap **A** (in German: 🍎 **Apfel** → **A**).

- ✅ **Correct letter** → happy chime, spoken praise, confetti, the word is revealed, a star is earned, and a new random picture appears.
- ❌ **Wrong letter** → funny springy "boing", a wobbly tile, and a cheerful "Try again!" prompt.
- 🎲 All 26 letters and pictures are visited in random order each game. Matching all 26 earns a trophy celebration.
- 🌍 **English and German** — choose the language right on the first welcome dialog. All text, pictures, voice prompts and praise switch to the chosen language.

## How to play

Open **`index.html`** in any modern browser (Chrome, Edge, Firefox, Safari). No server, build step, or internet connection is needed.

- **Language:** on the first dialog, pick **English** or **Deutsch** before pressing Play. The choice is remembered on that device.
- **Tap / click** a letter tile to answer.
- **Keyboard:** press any letter key `A`–`Z` to answer, or use `Tab` / `Enter` / `Space` on the buttons.
- **🔊 button** on the picture repeats the word and question.
- **Speaker button** in the top bar mutes/unmutes all sounds and voice. The setting is remembered on that device.
- **⭐ counter** shows progress out of 26.

## Features

- 26 letters with 26 pictures per language (animals and familiar objects, including the apple from the toy).
- Full English and German localisation: interface, word list, prompts, praise, spoken voice (`en-US` / `de-DE`) and accessibility labels.
- Picture window, ring of letters, progress stars, responsive layout for phones, tablets, and desktops.
- All sounds are generated in the browser with the Web Audio API (no audio files).
- Spoken prompts and praise use the browser's built-in speech synthesis when available; the game works fine without it.
- Big touch targets, keyboard support, screen-reader announcements, reduced-motion support, and an offline font.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure, overlays, language picker, board markup |
| `style.css` | Styling, animations, responsive + compact layouts |
| `game.js` | Game logic, languages, Web Audio sounds, voice, confetti, tile ring layout |
| `assets/fonts/` | Local Fredoka font (SIL Open Font License, see `OFL.txt`) |
| `1.jpg` | Original inspiration photo |

## Customising

The picture/word lists live near the top of `game.js` in `ITEMS.en` and `ITEMS.de`:

```js
{ letter: 'A', name: 'Apple', emoji: '🍎', hue: 355 }, // English
{ letter: 'A', name: 'Apfel', emoji: '🍎', hue: 355 }, // German
```

Change the `name`, `emoji`, or `hue` (the picture-window background colour) to swap in your own words.
Each letter `A`–`Z` needs one entry per language. Interface text, praise and spoken lines are in the `LOCALES` object right below; sounds and timings are also in `game.js`.
