// Four ways of dealing with the media as the layer between an organization and its
// publics: traditional media relations keep it, Go Direct and corporate-owned media
// remove it (the organization reaches the public through its own channels), relations
// with creators and independent journalists replace it, and generative engine
// optimization adds a layer, an AI assistant, after it. Each row is a chain in four
// slots (organization, media, a layer after the media, public), so a slot left empty
// shows a layer taken away. The layer a row changes is the emphasized box.

import { defineFigure, type Lang, type State } from "bookkit/figures/types.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { svg, text } from "bookkit/figures/lib/svg.ts";
import { R } from "./lib/roles.ts";
import { EDGE, arrow, box, boxHeight, markers, minBoxWidth, nb, setLines, wrap, type BoxStyle } from "./lib/cards.ts";

const labels = {
  zh: {
    traditional: "传统媒体关系：保留媒体这一层",
    direct: "Go Direct、企业自建媒体：去掉媒体这一层",
    creator: "创作者与独立记者关系：替换媒体这一层",
    geo: "生成式引擎优化：在媒体之后增加一层",
    org: "组织",
    media: "媒体",
    public: "公众",
    creators: "创作者、独立记者",
    ai: nb("AI 助手"),
    channel: "经由自有渠道",
    describe: "四种做法对媒体这一层中介的处理不同：传统媒体关系保留它，Go Direct 和企业自建媒体去掉它、经由自有渠道直达公众，创作者与独立记者关系替换它，生成式引擎优化在媒体之后增加一层 AI 助手。",
  },
  en: {
    traditional: "Traditional media relations: keep the media layer",
    direct: "Go Direct, corporate-owned media: remove the media layer",
    creator: "Relations with creators and independent journalists: replace the media layer",
    geo: "Generative engine optimization: add a layer after the media",
    org: "Organization",
    media: "Media",
    public: "Public",
    creators: "Creators, independent journalists",
    ai: "AI assistant",
    channel: "Through owned channels",
    describe: "Four approaches treat the media layer between an organization and its public differently: traditional media relations keep it; Go Direct and corporate-owned media remove it and reach the public through owned channels; relations with creators and independent journalists replace it; generative engine optimization adds an AI assistant after the media.",
  },
};

type P = Record<string, never>;
type Role = "org" | "media" | "public" | "new";
interface Node { slot: number; key: keyof typeof labels.zh; role: Role }
interface Row { label: keyof typeof labels.zh; nodes: Node[]; direct?: boolean }

const org: Node = { slot: 0, key: "org", role: "org" };
const pub: Node = { slot: 3, key: "public", role: "public" };
const ROWS: Row[] = [
  { label: "traditional", nodes: [org, { slot: 1, key: "media", role: "media" }, pub] },
  { label: "direct", nodes: [org, pub], direct: true },
  { label: "creator", nodes: [org, { slot: 1, key: "creators", role: "new" }, pub] },
  { label: "geo", nodes: [org, { slot: 1, key: "media", role: "media" }, { slot: 2, key: "ai", role: "new" }, pub] },
];

// The organization is the filled box; the layer a row changes is a go-between, drawn
// with the emphasis of a figure's one highlighted element.
const STYLE: Record<Role, BoxStyle> = {
  org: { stroke: R.org, fill: R.org, ink: C.paper, valign: "middle" },
  media: { stroke: R.media, valign: "middle" },
  public: { stroke: R.publics, valign: "middle" },
  new: { stroke: R.org, fill: R.orgSoft, sw: 2, valign: "middle" },
};

// The box labels' size, padding and the room for an arrow, from the roomiest to the
// tightest; a column is as wide as its longest phrase needs, and the rest of the width
// is shared out equally. Where even the tightest does not fit by the width estimate
// (English at 320 px, whose estimate runs long for lower case), the columns are
// narrowed in proportion.
const FITS = [
  { size: TYPE.label, pad: 8, gap: 32 },
  { size: TYPE.label, pad: 8, gap: 14 },
  { size: TYPE.body, pad: 6, gap: 12 },
  { size: TYPE.small, pad: 5, gap: 10 },
  { size: TYPE.small, pad: 3, gap: 6 },
];

function columns(W: number, L: Record<string, string>) {
  // The roomy arrows only where the row is wide; on a phone the boxes take the room.
  for (const f of W >= 480 ? FITS : FITS.slice(1)) {
    const need = [0, 1, 2, 3].map((c) => Math.max(...ROWS.flatMap((r) => r.nodes.filter((n) => n.slot === c))
      .map((n) => minBoxWidth([{ s: L[n.key], kind: "plain", size: f.size }], f.pad, true))));
    const avail = W - 2 - 3 * f.gap;
    if (need.reduce((a, b) => a + b, 0) > avail && f !== FITS[FITS.length - 1]) continue;
    // Equal columns where every column holds its phrases; otherwise the columns that
    // need more get it, and the others share what is left.
    const sum = need.reduce((a, b) => a + b, 0);
    if (sum > avail) need.forEach((n, c) => { need[c] = (n * avail) / sum; });
    let widths = need.map(() => avail / 4);
    const fixed = need.map(() => false);
    for (let k = 0; k < 4; k++) {
      widths.forEach((w, c) => { if (need[c] > w) fixed[c] = true; });
      const rest = avail - need.reduce((a, n, c) => a + (fixed[c] ? n : 0), 0);
      const free = fixed.filter((x) => !x).length;
      widths = need.map((n, c) => (fixed[c] ? n : rest / Math.max(1, free)));
    }
    const x: number[] = [];
    widths.reduce((acc, w, c) => { x[c] = acc; return acc + w + f.gap; }, 1);
    return { ...f, widths, x };
  }
  throw new Error("unreachable");
}

function render(st: State<P>, lang: Lang): string {
  const L: Record<string, string> = labels[lang], W = st.w;
  const col = columns(W, L);
  const out: string[] = [markers(st.uid, { e: EDGE, o: R.org })];
  let y = 0;
  ROWS.forEach((row, ri) => {
    const head = wrap(L[row.label], W - 2, TYPE.body);
    head.forEach((s, k) => out.push(text(1, y + 12 + 16 * k, s, { "font-size": TYPE.body, class: "fig-t-muted" })));
    y += 12 + 16 * (head.length - 1) + 10;
    const sets = row.nodes.map((n) => setLines([{ s: L[n.key], kind: "plain", size: col.size }], col.widths[n.slot] - 2 * col.pad));
    const bh = Math.max(36, ...sets.map(boxHeight));
    // The words over the direct line stand above the boxes' middle; a second line of
    // them takes room from above the row.
    const span = (a: number, b: number) => col.x[b] - col.x[a] - col.widths[a] - 14;
    const said = row.direct ? wrap(L.channel, span(0, 3), TYPE.body) : [];
    y += Math.max(0, said.length - 1) * 16;
    const cy = y + bh / 2;
    row.nodes.forEach((n, i) => {
      if (i === 0) return;
      const a = row.nodes[i - 1];
      const x1 = col.x[a.slot] + col.widths[a.slot] + 3, x2 = col.x[n.slot] - 3;
      if (row.direct) {
        out.push(arrow(x1, cy, x2, cy, st.uid, "o", R.org, 2));
        said.forEach((s, k) => out.push(text((x1 + x2) / 2, cy - 7 - 16 * (said.length - 1 - k), s, { "text-anchor": "middle", "font-size": TYPE.body })));
      } else out.push(arrow(x1, cy, x2, cy, st.uid, "e", EDGE));
    });
    row.nodes.forEach((n, i) => out.push(box(col.x[n.slot], y, col.widths[n.slot], bh, sets[i], STYLE[n.role])));
    y += bh + (ri < ROWS.length - 1 ? 16 : 1);
  });
  return svg(W, y, describe(st, lang), ...out);
}

function describe(_st: State<P>, lang: Lang): string {
  return labels[lang].describe;
}

export default defineFigure({
  name: "co-intermediary",
  title: { zh: "媒体这一层中介", en: "The media as a layer in between" },
  labels,
  params: {},
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
});
