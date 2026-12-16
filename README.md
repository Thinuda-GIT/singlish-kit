# singlish-kit

**Type Sinhala with English letters, and turn old FM / DL font text into real Unicode Sinhala. In your browser, on the command line, or in your own code.**

[![CI](https://github.com/Thinuda-GIT/singlish-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/Thinuda-GIT/singlish-kit/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/singlish-kit)](https://www.npmjs.com/package/singlish-kit)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Works offline](https://img.shields.io/badge/works-offline-7a1f2b)](https://thinuda-git.github.io/singlish-kit)

![The singlish-kit web app turning "mama gedara yanawaa" into මම ගෙදර යනවා](docs/demo.png)

**Try it: https://thinuda-git.github.io/singlish-kit**

## Why

Two everyday problems for anyone who writes Sinhala on a computer:

1. Typing Sinhala needs a special keyboard layout that most people never learned. Most of us already write Sinhala with English letters ("Singlish") in chats.
2. Huge amounts of Sinhala text (old documents, newspapers, school papers, government forms) were typed in **FM Abhaya, DL-Manel and similar fonts** that are not Unicode. Copy that text anywhere else and it turns into `isxy,` instead of සිංහල.

`singlish-kit` fixes both, offline and for free. Nothing you type is sent anywhere.

## Features

- **Singlish → Sinhala** as you type, with a clear, documented mapping table (no guessing).
- **Correct Unicode** for rakaransaya (ක්‍ර), yansaya (ක්‍ය), optional repaya (ර්‍ය), sanyaka letters (ඳ ඟ ඹ) and the anusvara (ං).
- **FM Abhaya and DL-Manel → Unicode**, including the reordering of the kombuva (ෙ), which legacy fonts type _before_ the consonant.
- **Sinhala → Singlish** that round-trips exactly, plus readable spelling and **slugs** for URLs and file names (`ශ්‍රී ලංකාව` → `shri-lankawa`).
- **Normaliser** that repairs common broken text: doubled al-lakuna, stray joiners, split vowels.
- **Web app** that installs like an app and works offline, a **CLI**, and a **zero-dependency library** (about 5 KB gzipped).
- Tested with 500+ cases, including a 340-word round-trip list and property-based tests.

## Quick start

### In the browser

Open **https://thinuda-git.github.io/singlish-kit**, pick a mode and type or paste. Install it from your browser menu to use it offline.

### Command line

You need [Node.js](https://nodejs.org) 18 or newer.

```sh
npx singlish-kit translit "mama gedara yanawaa"
# මම ගෙදර යනවා

npx singlish-kit convert --from fm-abhaya old-document.txt -o unicode.txt
```

### Library

```sh
npm install singlish-kit
```

```js
import { transliterate, convertLegacy, toSinglish, slugify } from "singlish-kit";

transliterate("shrii lankaawa"); // "ශ්‍රී ලංකාව"
convertLegacy("isxy, NdIdj", "fm-abhaya"); // "සිංහල භාෂාව"
toSinglish("සිංහල"); // "sinhala"
slugify("සිංහල භාෂාව"); // "sinhala-bhashawa"
```

## Usage

### How to type Singlish

| You type           | You get     | Notes                                          |
| ------------------ | ----------- | ---------------------------------------------- |
| `a aa ae aae`      | අ ආ ඇ ඈ     | after a consonant: ක කා කැ කෑ                  |
| `i ii u uu`        | ඉ ඊ උ ඌ     | කි කී කු කූ                                        |
| `e ee o oo`        | එ ඒ ඔ ඕ     | කෙ කේ කො කෝ                                    |
| `ai au`            | ඓ ඖ         | කෛ කෞ                                          |
| `Ru Ruu`           | ඍ ඎ         | කෘ කෲ                                          |
| `k kh g gh`        | ක ඛ ග ඝ     |                                                |
| `ch Ch j jh kn GN` | ච ඡ ජ ඣ ඤ ඥ |                                                |
| `t T D Dh N`       | ට ඨ ඩ ඪ ණ   | capitals are different letters                 |
| `th Th d dh n`     | ත ථ ද ධ න   |                                                |
| `p ph b bh m`      | ප ඵ බ භ ම   |                                                |
| `y r l w v`        | ය ර ල ව ව   |                                                |
| `sh Sh s h L f`    | ශ ෂ ස හ ළ ෆ |                                                |
| `zg zj zD zd zb`   | ඟ ඦ ඬ ඳ ඹ   | sanyaka letters                                |
| `Ng`               | ඞ           |                                                |
| `x H`              | ං ඃ         | `n` before `k g h` also gives ං: `lanka` → ලංක |

Rules:

- A consonant with no vowel after it gets an al-lakuna: `k` → ක්.
- A consonant followed by `r` or `y` joins as rakaransaya or yansaya: `kra` → ක්‍ර, `vidyaawa` → විද්‍යාව.
- `|` stops letters joining: `n|ka` → න්ක, `k|ra` → ක්ර, `a|i` → අඉ.
- Text between backslashes stays English: `mama \Google\ use karanawaa`. Type `\\` for a backslash.
- Capitals that have no meaning of their own work like small letters, so `Mama` → මම. But remember `T D N L Sh Th Dh Ch` are different letters.
- Repaya is optional: `transliterate("kaaryaya", { repaya: true })` → කාර්‍යය.

### CLI

```text
singlish-kit translit [text...]           Singlish → Sinhala
singlish-kit reverse [text...]            Sinhala → Singlish (--readable for simple spelling)
singlish-kit slug [text...]               any text → url-safe-slug
singlish-kit normalize [text...]          clean up Sinhala Unicode text
singlish-kit convert --from <font> [file] legacy font text → Unicode
```

| Option                | What it does                                |
| --------------------- | ------------------------------------------- |
| `--from <font>`       | `fm-abhaya` or `dl-manel` (for `convert`)   |
| `-o, --output <file>` | Write to a file instead of the screen       |
| `--repaya`            | Use repaya for `r` + consonant (`translit`) |
| `--readable`          | Simple spelling without `                   | ` separators (`reverse`) |

With no text or file, every command reads from standard input, so it works in pipes.

### API

| Function                            | What it does                                                                       |
| ----------------------------------- | ---------------------------------------------------------------------------------- |
| `transliterate(text, { repaya? })`  | Singlish → Sinhala Unicode                                                         |
| `toSinglish(text, { mode? })`       | Sinhala → Singlish. `mode: "exact"` (default) round-trips; `"readable"` is simpler |
| `slugify(text)`                     | URL and file-name safe slug                                                        |
| `convertLegacy(text, font)`         | `"fm-abhaya"` or `"dl-manel"` text → Unicode                                       |
| `normalize(text)`                   | Repair and NFC-normalise Sinhala text                                              |
| `VOWELS`, `CONSONANTS`, `MODIFIERS` | The mapping tables, for building your own UI                                       |
| `LEGACY_FONTS`                      | The supported legacy fonts with display names                                      |

TypeScript types are included. The package ships ESM and CommonJS builds.

## How it works

- **Transliteration** splits the input with a longest-match tokeniser (so `aae` wins over `aa` + `e`), then a small state machine decides when to add vowel signs, al-lakuna, or a zero-width joiner for rakaransaya and yansaya.
- **Legacy conversion** maps each glyph of the old font to Unicode using a table in [`src/legacy/fonts/`](src/legacy/fonts/), then moves the kombuva (ෙ) after its consonant and joins two-part vowels (ො ෝ ේ ෞ ෛ). Finally the text is normalised.
- **Reverse conversion** inserts `|` and `\` only where needed, and a test checks that `transliterate(toSinglish(word)) === word` for every word in [the word list](tests/fixtures/words.txt).

## FAQ

**Which legacy fonts are supported?** FM Abhaya and DL-Manel, and fonts that share their layouts (most FM and DL fonts). The basic letters follow the Wijesekara key positions; the extra combined glyphs differ between fonts. If some text converts wrongly, please open an issue with a short sample and the font name.

**Why does `yanawa` give යනව and not යනවා?** Long vowels are always doubled (`yanawaa`), so the result never depends on guesswork.

**Can I convert Unicode back to FM?** Not yet. It is on the roadmap.

**Is my text uploaded?** No. The web app is a static page; all conversion happens in your browser.

## Roadmap

See issues labelled [`roadmap`](https://github.com/Thinuda-GIT/singlish-kit/issues?q=label%3Aroadmap): Tamil support, a browser extension for typing Singlish in any text box, Unicode → FM conversion, and more legacy fonts.

## Contributing

Bug reports with sample text are the most useful contribution. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits and license

[MIT](LICENSE). The legacy glyph tables were written for this project and cross-checked against the MIT-licensed [Open-SL sinhala-unicode-converter](https://github.com/Open-SL/sinhala-unicode-converter).
