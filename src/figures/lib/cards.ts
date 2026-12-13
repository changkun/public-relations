// Boxes with centred, wrapped labels and the arrows between them: the diagrams of this
// book are rows of boxes (four models, four levels, four kinds of channel) and chains
// from the organization to its publics. A figure lays its boxes out for the width it is
// given (state.w, one viewBox unit per CSS pixel), so a label wraps inside its box
// instead of being scaled down, and its size never drops below TYPE.small.
//
// A label wraps where Chinese prefers a break, after ：、，；, at spaces, and at a zero-width
// space (\u200b) that a label carries where a long phrase may break between two words;
// the mark itself is never drawn. A phrase with no such point is cut into pieces of
// equal length, and the lines of a label are balanced, so no line ends a label with one
// character.

import { arrowMarker, el, labelWidth, text } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";

// The kinds of line in a box: the name (bold, ink), a plain label (ink), and a note
// under the name (smaller, the secondary ink). `size` sets a line smaller than its kind,
// never below TYPE.small.
export type Kind = "name" | "plain" | "note";
export interface Line { s: string; kind?: Kind; size?: number }
interface Spec { size: number; lh: number; bold: boolean }
const SIZE: Record<Kind, number> = { name: TYPE.label, plain: TYPE.label, note: TYPE.body };
function spec(kind: Kind, size?: number): Spec {
  const sz = Math.max(TYPE.small, size ?? SIZE[kind]);
  return { size: sz, lh: sz + (kind === "note" ? 4 : 5), bold: kind === "name" };
}
const PAD_Y = 9;
const AFTER_NAME = 4;

// Width of a label set at `size` px, a little wider when bold.
export function measure(s: string, size: number = TYPE.body, bold = false): number {
  return labelWidth(s) * (size / 12) * (bold ? 1.05 : 1);
}

const BREAK_AFTER = /[：、，；]/;
const CJK = /[⺀-鿿　-〿＀-￯]/;
const NO_START = /[，。、；：！？）》」』”’…%]/;
interface Token { t: string; sp: boolean } // sp: a space stands before it on the same line
const HINT = "\u200b";

function tokens(s: string): Token[] {
  const out: Token[] = [];
  let cur = "", sp = false;
  const push = () => { if (cur) { out.push({ t: cur, sp }); sp = false; } cur = ""; };
  for (const ch of s) {
    if (ch === " ") { push(); sp = true; continue; }
    if (ch === HINT) { push(); continue; }
    cur += ch;
    if (BREAK_AFTER.test(ch)) push();
  }
  push();
  return out;
}

// A Chinese phrase longer than the line, cut into k pieces of about equal length, never
// before a closing mark.
function cut(tok: Token, k: number): Token[] {
  const chars = [...tok.t];
  const out: Token[] = [];
  let start = 0;
  for (let i = 1; i <= k; i++) {
    let end = i === k ? chars.length : Math.round((chars.length * i) / k);
    while (end < chars.length && NO_START.test(chars[end])) end++;
    if (end > start) out.push({ t: chars.slice(start, end).join(""), sp: i === 1 ? tok.sp : false });
    start = end;
  }
  return out;
}

function pack(toks: Token[], max: number, size: number, bold: boolean): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const tk of toks) {
    const next = cur ? cur + (tk.sp ? " " : "") + tk.t : tk.t;
    if (cur && measure(next, size, bold) > max) { lines.push(cur); cur = tk.t; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

// The lines of a label no wider than `max` px, balanced: the narrowest width that needs
// no more lines than `max` does.
export function wrap(s: string, max: number, size: number = TYPE.body, bold = false): string[] {
  let toks = tokens(s);
  toks = toks.flatMap((tk) => {
    const w = measure(tk.t, size, bold);
    return w > max && CJK.test(tk.t) ? cut(tk, Math.ceil(w / max)) : [tk];
  });
  const n = pack(toks, max, size, bold).length;
  if (n < 2) return pack(toks, max, size, bold);
  let lo = Math.max(...toks.map((tk) => measure(tk.t, size, bold))), hi = max;
  while (hi - lo > 1) {
    const mid = (lo + hi) / 2;
    if (pack(toks, mid, size, bold).length <= n) hi = mid; else lo = mid;
  }
  return pack(toks, hi, size, bold);
}

// A box's lines after wrapping to its inner width.
export interface Wrapped { s: string; kind: Kind; size?: number }
export function setLines(lines: Line[], inner: number): Wrapped[] {
  const out: Wrapped[] = [];
  for (const ln of lines) {
    if (!ln.s) continue;
    const kind = ln.kind ?? "note", sp = spec(kind, ln.size);
    wrap(ln.s, inner, sp.size, sp.bold).forEach((s) => out.push({ s, kind, size: ln.size }));
  }
  return out;
}

function contentHeight(set: Wrapped[]): number {
  let h = 0;
  set.forEach((l, i) => {
    h += spec(l.kind, l.size).lh;
    if (l.kind === "name" && set[i + 1] && set[i + 1].kind !== "name") h += AFTER_NAME;
  });
  return h;
}

export const PAD_X = 8;
export function boxHeight(set: Wrapped[]): number {
  return contentHeight(set) + 2 * PAD_Y;
}

// The widest unbreakable piece of a box's labels, plus padding: the narrowest box that
// holds them. A Chinese phrase can be cut, so it counts only when `whole` asks that
// phrases stay whole.
export function minBoxWidth(lines: Line[], pad = PAD_X, whole = false): number {
  let m = 0;
  for (const ln of lines) {
    const sp = spec(ln.kind ?? "note", ln.size);
    for (const tk of tokens(ln.s)) if (whole || !CJK.test(tk.t)) m = Math.max(m, measure(tk.t, sp.size, sp.bold));
  }
  return Math.ceil(m) + 2 * pad;
}

// Whether boxes `inner` px wide hold these labels comfortably: no word or Chinese phrase
// is cut, and wrapping adds to a box fewer lines than it has labels (one, to a box of one).
export function fits(content: Line[][], inner: number): boolean {
  return content.every((c) => {
    if (inner < minBoxWidth(c, 0, true)) return false;
    const n = c.filter((l) => l.s).length;
    return setLines(c, inner).length - n <= Math.max(1, n - 1);
  });
}

// A name that must not break across lines (P. T. Barnum): its spaces made non-breaking.
export const nb = (s: string): string => s.replace(/ /g, "\u00a0");

export interface BoxStyle {
  stroke: string;
  fill?: string;
  sw?: number;
  ink?: string; // the text color when the fill is solid (C.paper on the organization)
  valign?: "top" | "middle";
}

// A box with its lines, centred across, from the top or centred down.
export function box(x: number, y: number, w: number, h: number, set: Wrapped[], st: BoxStyle): string {
  const sw = st.sw ?? 1.25;
  const out = [el("rect", { x, y, width: w, height: h, rx: 7, fill: st.fill ?? "none", stroke: st.stroke, "stroke-width": sw })];
  let cur = y + (st.valign === "middle" ? (h - contentHeight(set)) / 2 : PAD_Y);
  set.forEach((l, i) => {
    const sp = spec(l.kind, l.size);
    const base = cur + sp.lh * 0.74;
    const a: Record<string, string | number> = { "text-anchor": "middle", "font-size": sp.size };
    if (sp.bold) a.class = "fig-t-strong";
    if (st.ink) a.fill = st.ink;
    else if (l.kind === "note") a.class = "fig-t-muted";
    out.push(text(x + w / 2, base, l.s, a));
    cur += sp.lh;
    if (l.kind === "name" && set[i + 1] && set[i + 1].kind !== "name") cur += AFTER_NAME;
  });
  return out.join("");
}

// Arrowheads, one marker per color, with ids namespaced by the render's uid.
export function markers(uid: string, colors: Record<string, string>): string {
  return el("defs", {}, ...Object.entries(colors).map(([k, c]) => arrowMarker(`${uid}-${k}`, c)));
}

export function arrow(x1: number, y1: number, x2: number, y2: number, uid: string, key: string, color: string, sw = 1.25): string {
  return el("path", { d: `M${x1},${y1}L${x2},${y2}`, fill: "none", stroke: color, "stroke-width": sw, "marker-end": `url(#${uid}-${key})` });
}

// Neutral outlines and arrows: marks that are not data.
export const EDGE = C.ink3;
