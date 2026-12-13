// The four kinds of channel (paid, earned, shared, owned media), ordered by how much
// control the organization has over each: earned, shared, paid, owned. Each box gives
// examples and where the channel's credibility comes from; an arrow under the row marks
// the control, low to high. On a phone the boxes stand in a column and the arrow runs
// down beside them.

import { defineFigure, type Lang, type State } from "bookkit/figures/types.ts";
import { svg, text } from "bookkit/figures/lib/svg.ts";
import { TYPE } from "bookkit/figures/lib/theme.ts";
import { EDGE, arrow, box, boxHeight, fits, markers, measure, setLines, wrap, type Line } from "./lib/cards.ts";

const labels = {
  zh: {
    earnedName: "赢得媒体",
    earnedExamples: "新闻报道、分析师报告",
    earnedCredibility: "可信度：第三方判断",
    sharedName: "共享媒体",
    sharedExamples: "社交平台的\u200b转发和讨论",
    sharedCredibility: "可信度：同侪",
    paidName: "付费媒体",
    paidExamples: "广告、赞助内容",
    paidCredibility: "可信度：低",
    ownedName: "自有媒体",
    ownedExamples: "官网、博客、邮件通讯",
    ownedCredibility: "可信度：发言者信誉",
    earnedControl: "低",
    sharedControl: "中",
    paidControl: "高",
    ownedControl: "高",
    axis: "组织的控制权",
    describe: "四类渠道按组织的控制权由低到高排列：赢得媒体（可信度来自第三方判断）、共享媒体（来自同侪）、付费媒体（可信度低）、自有媒体（来自发言者信誉）。控制权越高，第三方背书越少。",
  },
  en: {
    earnedName: "Earned media",
    earnedExamples: "News coverage, analyst reports",
    earnedCredibility: "Credibility: third-party judgment",
    sharedName: "Shared media",
    sharedExamples: "Reposts and discussion on social platforms",
    sharedCredibility: "Credibility: peers",
    paidName: "Paid media",
    paidExamples: "Advertising, sponsored content",
    paidCredibility: "Credibility: low",
    ownedName: "Owned media",
    ownedExamples: "Website, blog, newsletter",
    ownedCredibility: "Credibility: the speaker’s reputation",
    earnedControl: "Low",
    sharedControl: "Medium",
    paidControl: "High",
    ownedControl: "High",
    axis: "The organization’s control",
    describe: "Four kinds of channel ordered by the organization’s control, from low to high: earned media (credibility from third-party judgment), shared media (from peers), paid media (low credibility) and owned media (from the speaker’s reputation). The more control, the less third-party endorsement.",
  },
};

type P = Record<string, never>;
const KINDS = ["earned", "shared", "paid", "owned"] as const;
const GAP = 12;

function lines(lang: Lang, i: number): Line[] {
  const L: Record<string, string> = labels[lang], k = KINDS[i];
  return [{ s: L[`${k}Name`], kind: "name" }, { s: L[`${k}Examples`] }, { s: L[`${k}Credibility`] }];
}

const muted = (anchor: string) => ({ "text-anchor": anchor, "font-size": TYPE.body, class: "fig-t-muted" });

function render(st: State<P>, lang: Lang): string {
  const L: Record<string, string> = labels[lang], W = st.w;
  const content = KINDS.map((_, i) => lines(lang, i));
  const wide = W >= 480 && fits(content, (W - 2 - 3 * GAP) / 4 - 16);
  const out: string[] = [markers(st.uid, { e: EDGE })];
  let h: number;
  if (wide) {
    const bw = (W - 2 - 3 * GAP) / 4;
    const sets = content.map((c) => setLines(c, bw - 16));
    const bh = Math.max(...sets.map(boxHeight));
    const x = (i: number) => 1 + i * (bw + GAP);
    sets.forEach((s, i) => out.push(box(x(i), 1, bw, bh, s, { stroke: EDGE })));
    // The control axis under the row: an arrow to the right, a value under each box,
    // and its name under the values, from the left.
    const ay = 1 + bh + 24;
    out.push(arrow(1, ay, W - 1, ay, st.uid, "e", EDGE));
    KINDS.forEach((k, i) => out.push(text(x(i) + bw / 2, ay + 20, L[`${k}Control`], muted("middle"))));
    const t = wrap(L.axis, W - 2, TYPE.body);
    t.forEach((s, k) => out.push(text(1, ay + 42 + 16 * k, s, muted("start"))));
    h = ay + 42 + 16 * (t.length - 1) + 5;
  } else {
    // The axis down the left: its name on top, the arrow beside the boxes, a value
    // beside each box.
    // The width estimate runs short for capitals, so the column is given a margin.
    const lw = Math.ceil(1.2 * Math.max(...KINDS.map((k) => measure(L[`${k}Control`], TYPE.body))));
    const ax = lw + 8, bx = ax + 10, bw = W - 1 - bx;
    const sets = content.map((c) => setLines(c, bw - 16));
    const t = wrap(L.axis, W - 2, TYPE.body);
    t.forEach((s, k) => out.push(text(1, 12 + 16 * k, s, muted("start"))));
    let y = 12 + 16 * (t.length - 1) + 10;
    const top = y;
    sets.forEach((s, i) => {
      const bh = boxHeight(s);
      out.push(box(bx, y, bw, bh, s, { stroke: EDGE }));
      out.push(text(1, y + bh / 2 + 4, L[`${KINDS[i]}Control`], muted("start")));
      y += bh + (i < 3 ? 10 : 0);
    });
    out.push(arrow(ax, top, ax, y, st.uid, "e", EDGE));
    h = y + 1;
  }
  return svg(W, h, describe(st, lang), ...out);
}

function describe(_st: State<P>, lang: Lang): string {
  return labels[lang].describe;
}

export default defineFigure({
  name: "cn-peso",
  title: { zh: "四类渠道", en: "Four kinds of channel" },
  labels,
  params: {},
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
});
