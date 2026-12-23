// The four models of public relations of Grunig and Hunt: press agentry and public
// information are one-way, two-way asymmetric and two-way symmetric are two-way, and
// each box names the model's purpose, what it asks of the truth or whom its effects
// favor, and a figure who stands for it. Two-way symmetric, often taken as the normative
// ideal, is the one emphasized box. On a phone the two groups stand one above the other.

import { defineFigure, type Lang, type State } from "bookkit/figures/types.ts";
import { el, svg, text } from "bookkit/figures/lib/svg.ts";
import { TYPE } from "bookkit/figures/lib/theme.ts";
import { R } from "./lib/roles.ts";
import { EDGE, box, boxHeight, fits, nb, setLines, wrap, type Line } from "./lib/cards.ts";

const labels = {
  zh: {
    oneWay: "单向传播",
    twoWay: "双向传播",
    agentryName: "新闻代理",
    agentryPurpose: "目的：宣传造势",
    agentryTrait: "不强调完整真实",
    agentryNote: `代表：${nb("P. T. Barnum")}`,
    informationName: "公共信息",
    informationPurpose: "目的：传播信息",
    informationTrait: "重视真实",
    informationNote: `代表：${nb("Ivy Lee")}`,
    asymmetricName: "双向非对称",
    asymmetricPurpose: "目的：科学说服",
    asymmetricTrait: "效果偏向组织",
    asymmetricNote: `代表：${nb("Edward Bernays")}`,
    symmetricName: "双向对称",
    symmetricPurpose: "目的：相互理解",
    symmetricTrait: "效果均衡",
    symmetricNote: "常被当作\u200b规范理想",
    describe: "四种公关模式按传播方向和目的区分：新闻代理和公共信息是单向传播，双向非对称和双向对称是双向传播。双向对称以相互理解为目的，常被当作规范理想。",
  },
  en: {
    oneWay: "One-way communication",
    twoWay: "Two-way communication",
    agentryName: "Press agentry",
    agentryPurpose: "Purpose: propaganda",
    agentryTrait: "Complete truth not essential",
    agentryNote: `Exemplar: ${nb("P. T. Barnum")}`,
    informationName: "Public information",
    informationPurpose: "Purpose: dissemination of information",
    informationTrait: "Truth important",
    informationNote: `Exemplar: ${nb("Ivy Lee")}`,
    asymmetricName: "Two-way asymmetric",
    asymmetricPurpose: "Purpose: scientific persuasion",
    asymmetricTrait: "Effects favor the organization",
    asymmetricNote: `Exemplar: ${nb("Edward Bernays")}`,
    symmetricName: "Two-way symmetric",
    symmetricPurpose: "Purpose: mutual understanding",
    symmetricTrait: "Balanced effects",
    symmetricNote: "Often taken as the normative ideal",
    describe: "The four models of public relations, told apart by direction and purpose: press agentry and public information are one-way, two-way asymmetric and two-way symmetric are two-way. Two-way symmetric aims at mutual understanding and is often taken as the normative ideal.",
  },
};

type P = Record<string, never>;
const MODELS = ["agentry", "information", "asymmetric", "symmetric"] as const;
const EMPHASIZED = 3;
const GAP = 12;

function lines(lang: Lang, i: number): Line[] {
  const L: Record<string, string> = labels[lang], k = MODELS[i];
  return [{ s: L[`${k}Name`], kind: "name" }, { s: L[`${k}Purpose`] }, { s: L[`${k}Trait`] }, { s: L[`${k}Note`] }];
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang], W = st.w;
  const content = MODELS.map((_, i) => lines(lang, i));
  // Four boxes in a row, the two groups side by side; below that, two rows of two.
  const wide = W >= 480 && fits(content, (W - 2 - 3 * GAP) / 4 - 16);
  const cols = wide ? 4 : 2;
  const bw = (W - 2 - (cols - 1) * GAP) / cols;
  const sets = content.map((c) => setLines(c, bw - 16));
  const bh = Math.max(...sets.map(boxHeight));
  const out: string[] = [];
  let y = 0;
  // One group: its label over a rule that spans its two boxes, then the boxes.
  const group = (gi: number, x0: number, top: number): number => {
    const gw = 2 * bw + GAP;
    const head = wrap(gi === 0 ? L.oneWay : L.twoWay, gw, TYPE.body);
    head.forEach((s, k) => out.push(text(x0 + gw / 2, top + 12 + k * 16, s, { "text-anchor": "middle", "font-size": TYPE.body, class: "fig-t-muted" })));
    const ry = top + 8 + head.length * 16;
    out.push(el("line", { x1: x0, x2: x0 + gw, y1: ry, y2: ry, stroke: EDGE, "stroke-width": 1.25 }));
    const by = ry + 12;
    for (let j = 0; j < 2; j++) {
      const i = 2 * gi + j, main = i === EMPHASIZED;
      out.push(box(x0 + j * (bw + GAP), by, bw, bh, sets[i], main
        ? { stroke: R.org, fill: R.orgSoft, sw: 2 }
        : { stroke: EDGE }));
    }
    return by + bh;
  };
  if (wide) {
    y = Math.max(group(0, 1, 0), group(1, 1 + 2 * (bw + GAP), 0));
  } else {
    y = group(0, 1, 0);
    y = group(1, 1, y + 14);
  }
  return svg(W, y + 2, describe(st, lang), ...out);
}

function describe(_st: State<P>, lang: Lang): string {
  return labels[lang].describe;
}

export default defineFigure({
  name: "th-models",
  title: { zh: "四种公关模式", en: "Four models of public relations" },
  labels,
  params: {},
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
});
