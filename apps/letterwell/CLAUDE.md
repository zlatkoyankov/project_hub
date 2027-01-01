# Letterwell (apps/letterwell)

Word tools and the daily word game at `/letterwell/`, in English and Bulgarian. React +
TypeScript + Vite, prerendered per page and language. The root CLAUDE.md applies.

## Pages and routing

There is one React app. `src/seo.ts` works out the language from the path (anything under
`/letterwell/bg/` is Bulgarian) and the page from the last segment:

| Page | EN | BG |
| --- | --- | --- |
| Word finder | `/letterwell/` | `/letterwell/bg/` |
| Wordle helper | `/letterwell/wordle-solver/` | `/letterwell/bg/wordle/` |
| Crossword helper | `/letterwell/crossword-solver/` | `/letterwell/bg/krastoslovitsi/` |
| Spelling Bee helper | `/letterwell/spelling-bee-solver/` | `/letterwell/bg/spelling-bee/` |
| Words by number of letters (BG only) | — | `/letterwell/bg/dumi-po-broy-bukvi/` |
| Daily word game | `/letterwell/daily/` | `/letterwell/bg/duma-na-denya/` |
| Daily word hints | `/letterwell/daily/hints/` | `/letterwell/bg/duma-na-denya/podskazki/` |
| Daily anagram | `/letterwell/anagram/` | `/letterwell/bg/anagrama-na-denya/` |

`scripts/prerender.mjs` writes one HTML file per page and language listed in `seo.ts` with its own title, meta,
canonical, hreflang and OG image key. The design-system shell is injected afterwards. A new page
needs:
- entries in `src/seo.ts`: `pages`, `pagePath`, `pageFromPath`, `pageMeta` and `pageOgKey`
  (`scripts/prerender.mjs` reads them);
- a line in `public/sitemap.xml`;
- an OG image on the hub (`/og/<key>.png`).

## Daily word game

- **Puzzles** are in `src/daily.ts`:
  - `DAILY_WORDS_BG` has 559 words and `DAILY_WORDS_EN` has 359;
  - `EPOCH` is 9 November 2026 (puzzle 1);
  - the day changes at midnight Sofia time (`sofiaToday`);
  - the list repeats after its length, so append words only at the end; changing the order
    changes past and future answers.
- **Hints:** `hintsFor()` builds them; they are shown in `src/DailyWord.tsx` and on their own
  page, `src/DailyHints.tsx` (today's hints, the word on request, yesterday's word). Both use the
  same `${storage}-hints-v1` key, so hints opened on one show on the other.
- **Saved state:** game state and stats in `localStorage` `zy-daily` (BG) and `zy-daily-en`
  (EN); hints per puzzle in `${storage}-hints-v1`; `#hints` opens the hints panel.
- **Share text** comes from `shareText()`, with the short links `zyankov.eu/duma` and
  `zyankov.eu/daily`.
- **Branding:** the English and Bulgarian games use their own names and look, not Wordle's.
  Do not copy NYT branding or wording.

## Daily anagram

- `src/anagram.ts`: six-letter word lists (`ANAGRAM_WORDS_BG`, `ANAGRAM_WORDS_EN`), the seeded daily
  shuffle, guess checking (any dictionary word from the same letters is reported, only the word of
  the day solves it), three hints and stats. Puzzle numbers follow the daily word game.
- Append new words at the end only. `anagram.spec.ts` checks every word is six letters, in the
  dictionary and never a daily answer; `npm run test:letterwell` runs it.
- `src/AnagramGame.tsx`: the UI; saved in `localStorage` `zy-anagram-today-v1` / `zy-anagram-stats-v1`
  (EN `zy-anagram-en-…`). It shows the daily-word streak from `zy-daily-stats-v1` next to its link.

## Written guides below the tools

- Each tool page ends with a guide (steps, worked examples, word list and limits, rules, strategy, FAQ,
  related links). The text is plain data in `src/content/<page>.ts` (`finder`, `wordle`, `crossword`, `bee`,
  `anagram`, `daily`; EN and BG), rendered by `src/ToolContent.tsx` and styled in `src/tool-content.css`
  (tokens only). Inline markup: `` `code` `` and `[label](/path/)`.
- Every number and word list quoted in an example is recomputed from the real tool code in
  `src/content.spec.ts`. When you change a word list, the daily/anagram lists or a tool's logic, run
  `npm run test:letterwell` and update the text the spec flags. Never write an example by hand.
- The pages do not use FAQPage JSON-LD (only `WebApplication`), so the FAQs are plain text.

## Words by number of letters

- `src/by-length.ts` filters the dictionary and holds the two tables shown on the page (`LENGTH_TABLE`,
  `FIRST_LETTERS`); `by-length.spec.ts` recomputes them and the examples from the word list.
- `src/WordsByLength.tsx` is the UI. The search stays in the address (`?bukvi=8&nachalo=ъ`); the canonical is the
  plain page. It is one page with filters on purpose: do not add a page per length.

## Word lists and meanings

- The word lists in `public/` (`*-words.txt`, `wordle-*.txt`) have licence files next to them.
  Keep them when changing a list.
- Meanings are built by `scripts/build-meanings.mjs` from Wiktionary (CC BY-SA) into
  `public/meanings/<lang>/`. They are loaded only on demand (the ⓘ button, greyed out without
  data).
- Bulgarian words get Bulgarian meanings or a link to a Bulgarian dictionary, never English
  glosses.

## Checks

From the root, run `npm run lint` (oxlint) and `timeout 170 npm run build:letterwell`, then
`node scripts/assemble-site.mjs`. Open the page in `dist/`. In Playwright, close the daily help
dialog (`.daily-close`) before clicking the board.
