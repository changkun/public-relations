// The four levels at which the effects of public relations are measured, from what was
// sent out to what it did for the organization and the people around it: outputs, out-takes, outcomes, impact.
// Each box gives the level's name, its English term and the question it answers; arrows
// lead from one level to the next. On a phone the levels stand in a column, the arrows
// pointing down.

import { defineFigure, type Lang, type State } from "bookkit/figures/types.ts";
import { svg } from "bookkit/figures/lib/svg.ts";
import { EDGE, arrow, box, boxHeight, fits, markers, setLines, type Line } from "./lib/cards.ts";

const labels = {
  zh: {
    outputsName: "产出",
    outputsTerm: "outputs",
    outputsQuestion: "发布了什么，被谁报道",
    outtakesName: "接收效果",
    outtakesTerm: "out-takes",
    outtakesQuestion: "公众注意并理解了什么",
    outcomesName: "结果",
    outcomesTerm: "outcomes",
    outcomesQuestion: "态度和行为的变化",
    impactName: "影响",
    impactTerm: "impact",
    impactQuestion: "给组织、利益相关者和社会带来了什么",
    describe: "公关效果分四层测量：产出（发布了什么，被谁报道）、接收效果（公众注意并理解了什么）、结果（态度和行为的变化）、影响（给组织、利益相关者和社会带来了什么），一层通向下一层。",
  },
  // The English name is the term itself, so the line that gives the term is empty.
  en: {
    outputsName: "Outputs",
    outputsTerm: "",
    outputsQuestion: "What was released, and who covered it",
    outtakesName: "Out-takes",
    outtakesTerm: "",
    outtakesQuestion: "What publics noticed and understood",
    outcomesName: "Outcomes",
    outcomesTerm: "",
    outcomesQuestion: "Changes in attitudes and behavior",
    impactName: "Impact",
    impactTerm: "",
    impactQuestion: "What it brought for the organization, stakeholders and society",
    describe: "The effects of public relations are measured at four levels, each leading to the next: outputs (what was released, and who covered it), out-takes (what publics noticed and understood), outcomes (changes in attitudes and behavior), and impact (what it brought for the organization, stakeholders and society).",
  },
};

type P = Record<string, never>;
const LEVELS = ["outputs", "outtakes", "outcomes", "impact"] as const;
const GAP = 28; // room for an arrow between two boxes in a row
const VGAP = 22; // and between two boxes in a column

function lines(lang: Lang, i: number): Line[] {
  const L: Record<string, string> = labels[lang], k = LEVELS[i];
  return [{ s: L[`${k}Name`], kind: "name" }, { s: L[`${k}Term`] }, { s: L[`${k}Question`] }];
}

function render(st: State<P>, lang: Lang): string {
  const W = st.w;
  const content = LEVELS.map((_, i) => lines(lang, i));
  const wide = W >= 480 && fits(content, (W - 2 - 3 * GAP) / 4 - 16);
  const out: string[] = [markers(st.uid, { e: EDGE })];
  let h: number;
  if (wide) {
    const bw = (W - 2 - 3 * GAP) / 4;
    const sets = content.map((c) => setLines(c, bw - 16));
    const bh = Math.max(...sets.map(boxHeight));
    const x = (i: number) => 1 + i * (bw + GAP);
    sets.forEach((s, i) => {
      out.push(box(x(i), 1, bw, bh, s, { stroke: EDGE }));
      if (i < 3) out.push(arrow(x(i) + bw + 3, 1 + bh / 2, x(i + 1) - 3, 1 + bh / 2, st.uid, "e", EDGE));
    });
    h = bh + 2;
  } else {
    const bw = W - 2;
    const sets = content.map((c) => setLines(c, bw - 16));
    let y = 1;
    sets.forEach((s, i) => {
      const bh = boxHeight(s);
      out.push(box(1, y, bw, bh, s, { stroke: EDGE }));
      y += bh;
      if (i < 3) out.push(arrow(W / 2, y + 3, W / 2, y + VGAP - 3, st.uid, "e", EDGE));
      y += i < 3 ? VGAP : 0;
    });
    h = y + 1;
  }
  return svg(W, h, describe(st, lang), ...out);
}

function describe(_st: State<P>, lang: Lang): string {
  return labels[lang].describe;
}

export default defineFigure({
  name: "me-levels",
  title: { zh: "效果测量四个层级", en: "Four levels of measuring effects" },
  labels,
  params: {},
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
});
