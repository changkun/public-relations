// The events of the first lecture on one time axis, 1880 to 2020: press agents' stunts
// before 1900, Ivy Lee's Declaration of Principles, the Committee on Public Information,
// Bernays's two books, Arthur Page in management, the founding of PRSA, public relations
// reaching mainland China, Grunig and Hunt's textbook, and social media from 2000 on. A
// single year is a diamond, a span a bar, and each mark is followed by its dates. On a
// phone each event's name and dates stand on a line of their own, its mark under them.

import { defineFigure, type Lang, type State } from "bookkit/figures/types.ts";
import { el, esc, svg, text } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { measure, nb, wrap } from "./lib/cards.ts";

const labels = {
  zh: {
    subtitle: "第一讲的事件，按年份排列",
    agentry: "新闻代理人造势",
    lee: `${nb("Ivy Lee")}《原则宣言》`,
    creel: "公共信息委员会",
    bernays: "Bernays 的两部著作",
    page: `${nb("Arthur Page")} 进入管理层`,
    prsa: "美国公共关系协会成立",
    china: "公关进入中国大陆",
    grunig: "Grunig 与 Hunt 的教材",
    social: "社交媒体普及",
    before: "{y} 年以前",
    since: "{y} 年起",
    year: "{y} 年",
    span: "{a} 至 {b} 年",
    describe: "第一讲的事件排在 1880 年至 2020 年的时间轴上：1900 年以前的新闻代理人造势，1906 年 Ivy Lee 的《原则宣言》，1917 至 1919 年的公共信息委员会，1923 至 1928 年 Bernays 的两部著作，1927 年 Arthur Page 进入管理层，1947 年美国公共关系协会成立，1980 至 1989 年公关进入中国大陆，1984 年 Grunig 与 Hunt 的教材，2000 年起社交媒体普及。",
  },
  en: {
    subtitle: "The events of Lecture 1, by year",
    agentry: "Press agents' publicity stunts",
    lee: `${nb("Ivy Lee's")} Declaration of Principles`,
    creel: "Committee on Public Information",
    bernays: "Bernays's two books",
    page: `${nb("Arthur Page")} joins management`,
    prsa: "PRSA founded",
    china: "PR enters mainland China",
    grunig: "Grunig and Hunt's textbook",
    social: "Social media spreads",
    before: "before {y}",
    since: "from {y}",
    year: "{y}",
    span: "{a} to {b}",
    describe: "The events of Lecture 1 on a time axis from 1880 to 2020: press agents' publicity stunts before 1900, Ivy Lee's Declaration of Principles in 1906, the Committee on Public Information from 1917 to 1919, Bernays's two books from 1923 to 1928, Arthur Page joining management in 1927, the founding of PRSA in 1947, PR entering mainland China from 1980 to 1989, Grunig and Hunt's textbook in 1984, and social media spreading from 2000.",
  },
};

type P = Record<string, never>;
interface Ev { key: keyof typeof labels.zh; start: number; end: number }
const EVENTS: Ev[] = [
  { key: "agentry", start: 1880, end: 1900 },
  { key: "lee", start: 1906, end: 1906 },
  { key: "creel", start: 1917, end: 1919 },
  { key: "bernays", start: 1923, end: 1928 },
  { key: "page", start: 1927, end: 1927 },
  { key: "prsa", start: 1947, end: 1947 },
  { key: "china", start: 1980, end: 1989 },
  { key: "grunig", start: 1984, end: 1984 },
  { key: "social", start: 2000, end: 2020 },
];
const LO = 1880, HI = 2020;
const TICKS = Array.from({ length: 8 }, (_, i) => LO + 20 * i);

function when(e: Ev, L: Record<string, string>): string {
  if (e.key === "agentry") return tpl(L.before, { y: e.end });
  if (e.key === "social") return tpl(L.since, { y: e.start });
  return e.start === e.end ? tpl(L.year, { y: e.start }) : tpl(L.span, { a: e.start, b: e.end });
}

const MARK = C.ink2;
const small = { "font-size": TYPE.small, class: "fig-t-muted fig-t-halo" };

// A diamond for one year, a bar for a span, as long as the span (a short one is a
// narrow capsule). Returns the mark and the x where it ends.
function mark(e: Ev, X: (v: number) => number, cy: number, half: number): [string, number] {
  if (e.start === e.end) {
    const x = X(e.start);
    return [el("path", { d: `M${x},${cy - half}L${x + half},${cy}L${x},${cy + half}L${x - half},${cy}Z`, fill: MARK }), x + half];
  }
  const x1 = X(e.start), bw = Math.max(4, X(e.end) - x1), bh = 2 * half - 2;
  return [el("rect", { x: x1, y: cy - bh / 2, width: bw, height: bh, rx: Math.min(bh, bw) / 2, fill: MARK, "fill-opacity": 0.18, stroke: MARK, "stroke-width": 1.25 }), x1 + bw];
}

// The year ticks: a label over each, and a gridline down through the rows; every other
// label is left out where the ticks stand close.
function axis(X: (v: number) => number, x1: number, x2: number, y: number, bottom: number): string[] {
  const every = (x2 - x1) / 7 < 38 ? 2 : 1;
  const out: string[] = [];
  TICKS.forEach((d, i) => {
    out.push(el("line", { x1: X(d), x2: X(d), y1: y, y2: bottom, stroke: C.grid }));
    if (i % every === 0) out.push(text(X(d), y - 8, d, { "text-anchor": "middle", "font-size": TYPE.small, class: "fig-t-muted fig-t-num" }));
  });
  out.push(el("line", { x1, x2, y1: y, y2: y, stroke: C.rule, "stroke-width": 1.25 }));
  return out;
}

function render(st: State<P>, lang: Lang): string {
  const L: Record<string, string> = labels[lang], W = st.w;
  const lw = Math.max(...EVENTS.map((e) => measure(L[e.key], TYPE.label)));
  const ww = Math.max(...EVENTS.map((e) => measure(when(e, L), TYPE.small)));
  const out: string[] = [];
  const sub = wrap(L.subtitle, W - 2, TYPE.body);
  sub.forEach((s, k) => out.push(text(1, 12 + 16 * k, s, { "font-size": TYPE.body, class: "fig-t-muted" })));
  const top = 12 + 16 * (sub.length - 1);
  // Wide: the names in a column on the left, the marks on the axis beside them, each
  // followed by its dates.
  const wxL = Math.ceil(lw) + 18, wxR = W - 1 - Math.ceil(ww) - 12;
  if (W >= 480 && wxR - wxL >= 220) {
    const X = (v: number) => wxL + ((v - LO) / (HI - LO)) * (wxR - wxL);
    const ay = top + 32, step = 28, y0 = ay + 22;
    const bottom = y0 + step * (EVENTS.length - 1) + 16;
    out.push(...axis(X, wxL, wxR, ay, bottom));
    EVENTS.forEach((e, i) => {
      const cy = y0 + step * i;
      out.push(text(1, cy + 4.5, L[e.key], { "font-size": TYPE.label }));
      out.push(el("line", { x1: wxL, x2: X(e.start), y1: cy, y2: cy, stroke: C.grid }));
      const [m, end] = mark(e, X, cy, 8);
      out.push(m, text(end + 6, cy + 4, when(e, L), small));
    });
    return svg(W, bottom + 2, describe(st, lang), ...out);
  }
  // Narrow: each event's name and dates on a line, its mark on the axis below.
  const xL = 14, xR = W - 14;
  const X = (v: number) => xL + ((v - LO) / (HI - LO)) * (xR - xL);
  const ay = top + 32;
  const rows = EVENTS.map((e) => {
    const w = when(e, L), wwi = measure(w, TYPE.small);
    const name = wrap(L[e.key], W - 2 - wwi - 8, TYPE.label);
    return { e, w, name };
  });
  let y = ay + 6;
  const body: string[] = [];
  rows.forEach(({ e, w, name }) => {
    // The dates follow the name's last line in the same text element, so the browser
    // places them after the name, whatever the font.
    name.forEach((s, k) => body.push(el("text", { x: 1, y: y + 14 + 18 * k, "font-size": TYPE.label, class: "fig-t-halo" }, esc(s),
      k === name.length - 1 && el("tspan", { dx: 8, "font-size": TYPE.small, class: "fig-t-muted" }, esc(w)))));
    const cy = y + 18 * name.length + 11;
    body.push(el("line", { x1: xL, x2: X(e.start), y1: cy, y2: cy, stroke: C.grid }));
    body.push(mark(e, X, cy, 7)[0]);
    y = cy + 12;
  });
  out.push(...axis(X, xL, xR, ay, y - 4), ...body);
  return svg(W, y, describe(st, lang), ...out);
}

function describe(_st: State<P>, lang: Lang): string {
  return labels[lang].describe;
}

export default defineFigure({
  name: "hi-timeline",
  title: { zh: "学科史时间线", en: "A timeline of the field" },
  labels,
  params: {},
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
});
