# Contributing to singlish-kit

Thank you for helping make Sinhala easier to type and convert!

## Reporting a wrong conversion

Open a bug report with:

- the mode (Singlish, FM, DL or reverse),
- the exact input (for legacy fonts, paste the raw text and name the font),
- what you got and what you expected.

## Set up

You need Node.js 18 or newer.

```sh
git clone https://github.com/Thinuda-GIT/singlish-kit.git
cd singlish-kit
npm ci
npm test
npm run dev          # web app at http://localhost:5173
```

| Command             | What it does                           |
| ------------------- | -------------------------------------- |
| `npm test`          | Run all tests                          |
| `npm run coverage`  | Tests with coverage                    |
| `npm run typecheck` | TypeScript check                       |
| `npm run lint`      | ESLint and Prettier                    |
| `npm run build`     | Build the library and CLI into `dist/` |
| `npm run build:web` | Build the web app into `web-dist/`     |

## Changing the Singlish table

The table is in `src/translit/table.ts` and is shown in the README and the web app. Any change must:

1. keep every existing test passing, especially the round-trip test over `tests/fixtures/words.txt`,
2. add pairs to `tests/fixtures/pairs.ts` for the new behaviour,
3. update the table in `README.md`.

Adding Sinhala words to `tests/fixtures/words.txt` is a great first contribution. Please check the spelling carefully.

## Adding or fixing a legacy font

Glyph tables live in `src/legacy/fonts/<font-id>.json`. Keys are the characters of the legacy font, values are the Unicode they stand for. The kombuva (ෙ) uses the placeholder in the `kombuva` field, so the converter can move it after its consonant.

1. Add or fix entries.
2. Add samples to `tests/legacy.test.ts`. Type them yourself in the legacy layout; please do not paste copyrighted articles.
3. If you add a font, register it in `src/legacy/convert.ts`.

## Pull requests

Create a branch, make your change with tests, run `npm run lint && npm test`, add a line to `CHANGELOG.md`, and open a pull request.

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
