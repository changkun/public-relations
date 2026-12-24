# Nine Lectures on Public Relations

Nine lectures on public relations as a discipline: its history, theory, measurement,
practice, ethics and law, and the practices still in dispute. The book is written for
readers who teach themselves; from the second lecture on, every lecture applies its tools to
one fictional company, a battery maker that wants to build a plant outside a small town.

Published at https://changkun.de/public-relations/, in Chinese (the original) and in English.

## Structure

A preface, nine lectures in three parts, an epilogue and a glossary. Each part opens with a page on what its lectures cover and how they connect; the epilogue follows the running case back through the nine lectures and closes with open questions.

| Part | Lectures |
|---|---|
| History and theory | 1 History of the field, 2 Theories |
| Research and practice | 3 Research and measurement, 4 Practice, 5 Messages, 6 Channels, 7 Crises and issues |
| Norms and disputes | 8 Ethics and law, 9 Practices without consensus |

## Working on the book

Node.js 24.2 or later, and [bookkit](https://github.com/changkun/bookkit), the engine that
builds the site, checked out beside this repository (`../bookkit`, at the commit
`book.config.ts` names, with `npm ci` run in it).

```bash
npm install
make dev      # http://localhost:4400, rebuilds on change
make build    # strict build into _site/
make og       # draw the link-preview images again after a change of cover or title
make deploy   # build from the last commit, check in a browser, publish
```

The checks that photograph pages need `CHROME` set to a headless Chromium (the one Playwright
caches works: `~/Library/Caches/ms-playwright/chromium_headless_shell-*/...`).

## Layout

- `zh/`: the Chinese edition, the original: one Markdown file per lecture, ordered by
  `zh/book.yml`. Each lecture cites its sources in the text and lists them at its end.
- `en/`: the English edition, translated from `zh/`: the same pages at the same paths.
- `src/figures/`: the diagrams, one TypeScript module each, rendered to SVG at build time.
- `src/cover.ts`, `src/styles/`, `src/hooks.ts`: the cover art, the styles this book adds,
  and the points where the build calls into the book.
- `book.config.ts`: what the book tells the engine.
- `tools/`: `check_text.py` (wording and leftovers the build does not catch), `check_en.py`
  (an English page against its Chinese original: no Chinese left, the same headings,
  figures, links, tables and lists), `count.py` (length per lecture), `lastline.ts` (no
  wrapped block ends in a line of one character).

## License

The text (`zh/`, `en/`) is under CC BY-NC-SA 4.0 (`LICENSE-TEXT`); the code is under the
MIT License (`LICENSE`).
