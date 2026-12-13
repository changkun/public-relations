// Colors by the job they do in this book, on top of the engine's theme tokens
// (bookkit/figures/lib/theme.ts). The same thing keeps its color in every lecture,
// so a reader who has seen one figure can read the next.
//
//   org       the organization that communicates: a filled square, in the book's
//             ochre. Nothing else in a figure is ochre.
//   media     a go-between that is not the organization: the press, a platform, a
//             creator, an AI assistant. Drawn as an outlined box in ink, with a
//             dashed upright line where it stands between two parties.
//   publics   the people the organization faces: dots in ink, a group as a cluster.
//   a b c d   categories that a figure compares side by side (four models, four kinds
//             of channel, three kinds of crisis): blue, orange, aqua, violet, in that
//             order, the same category in the same color across a lecture.
//   mark      what a figure points at without it being data: the choice a reader
//             made, the cell that answers a question (magenta).
//   fit, miss whether a response or a measure matches what a rule asks for; always
//             paired with a word or a shape (a check, a cross), never told by color alone.
//
// Text and marks that are not data use C.ink, C.ink2, C.ink3. Hexadecimal colors are
// not written in figure modules: every color comes from here or from C.

import { C } from "bookkit/figures/lib/theme.ts";

export const R = {
  org: "var(--accent)",
  orgSoft: "var(--accent-soft)",
  media: C.ink2,
  publics: C.ink,
  a: C.c1,
  b: C.c2,
  c: C.c3,
  d: C.c7,
  mark: C.c5,
  fit: C.good,
  miss: C.bad,
} as const;

// The category colors in order, for figures that index categories by number.
export const CATEGORIES = [R.a, R.b, R.c, R.d] as const;
