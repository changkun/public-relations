// Situational crisis communication theory: three types of crisis, ordered by how much
// responsibility the public attributes to the organization (victim, accidental,
// preventable), and under each the response strategy that fits it (deny, diminish,
// rebuild). An arrow between the two rows marks the responsibility, low to high. On a
// phone the figure is turned: each type stands beside its response, and the arrow runs
// down the left.

import { defineFigure, type Lang, type State } from "bookkit/figures/types.ts";
import { svg, text } from "bookkit/figures/lib/svg.ts";
import { TYPE } from "bookkit/figures/lib/theme.ts";
import { EDGE, arrow, box, boxHeight, fits, markers, setLines, wrap, type Line } from "./lib/cards.ts";

const labels = {
  zh: {
    types: "危机类型",
    victimName: "受害型",
    victimBlame: "组织责任：很低",
    victimExamples: "例：自然灾害、谣言、产品被投毒",
    accidentalName: "意外型",
    accidentalBlame: "组织责任：较低",
    accidentalExamples: "例：技术故障\u200b引发的事故",
    preventableName: "可预防型",
    preventableBlame: "组织责任：高",
    preventableExamples: "例：人为失误、管理层违规",
    axis: "公众认定的\u200b组织责任，由低到高",
    responses: "回应策略",
    denyName: "否认",
    denyWhat: "否认危机存在\u200b或否认有责任",
    denyWhen: "适用于谣言等\u200b无责任的情形",
    diminishName: "淡化",
    diminishWhat: "说明组织的\u200b责任有限",
    diminishWhen: "或损害没有\u200b看上去严重",
    rebuildName: "重建",
    rebuildWhat: "赔偿受影响者",
    rebuildWhen: "公开道歉",
    describe: "情境危机传播理论按公众认定的组织责任把危机分为受害型、意外型和可预防型，责任由低到高；对应的回应策略依次是否认、淡化和重建。",
  },
  en: {
    types: "Crisis type",
    victimName: "Victim",
    victimBlame: "Organizational responsibility: very low",
    victimExamples: "E.g. natural disasters, rumors, product tampering",
    accidentalName: "Accidental",
    accidentalBlame: "Organizational responsibility: low",
    accidentalExamples: "E.g. accidents caused by technical failure",
    preventableName: "Preventable",
    preventableBlame: "Organizational responsibility: high",
    preventableExamples: "E.g. human error, management misconduct",
    axis: "Responsibility the public attributes to the organization, from low to high",
    responses: "Response strategy",
    denyName: "Deny",
    denyWhat: "Deny that the crisis exists, or deny responsibility",
    denyWhen: "For rumors and other cases with no responsibility",
    diminishName: "Diminish",
    diminishWhat: "Show that the organization’s responsibility is limited",
    diminishWhen: "or that the harm is less serious than it looks",
    rebuildName: "Rebuild",
    rebuildWhat: "Compensate those affected",
    rebuildWhen: "Apologize publicly",
    describe: "Situational crisis communication theory sorts crises by the responsibility the public attributes to the organization, from low to high: victim, accidental and preventable. The matching response strategies are deny, diminish and rebuild.",
  },
};

type P = Record<string, never>;
const TYPES = ["victim", "accidental", "preventable"] as const;
const RESPONSES = ["deny", "diminish", "rebuild"] as const;
const GAP = 20;

function typeLines(L: Record<string, string>, i: number): Line[] {
  const k = TYPES[i];
  return [{ s: L[`${k}Name`], kind: "name" }, { s: L[`${k}Blame`] }, { s: L[`${k}Examples`] }];
}
function responseLines(L: Record<string, string>, i: number): Line[] {
  const k = RESPONSES[i];
  return [{ s: L[`${k}Name`], kind: "name" }, { s: L[`${k}What`] }, { s: L[`${k}When`] }];
}

const muted = (a: Record<string, string | number> = {}) => ({ "font-size": TYPE.body, class: "fig-t-muted", ...a });

function render(st: State<P>, lang: Lang): string {
  const L: Record<string, string> = labels[lang], W = st.w;
  const types = TYPES.map((_, i) => typeLines(L, i));
  const responses = RESPONSES.map((_, i) => responseLines(L, i));
  const wide = W >= 480 && fits([...types, ...responses], (W - 2 - 2 * GAP) / 3 - 16);
  const out: string[] = [markers(st.uid, { e: EDGE })];
  let h: number;
  if (wide) {
    const bw = (W - 2 - 2 * GAP) / 3;
    const x = (i: number) => 1 + i * (bw + GAP);
    const ts = types.map((c) => setLines(c, bw - 16)), rs = responses.map((c) => setLines(c, bw - 16));
    const th = Math.max(...ts.map(boxHeight)), rh = Math.max(...rs.map(boxHeight));
    out.push(text(1, 12, L.types, muted()));
    let y = 20;
    ts.forEach((s, i) => out.push(box(x(i), y, bw, th, s, { stroke: EDGE })));
    y += th;
    // The responsibility axis between the rows: its name over the arrow.
    const t = wrap(L.axis, W - 2, TYPE.body);
    t.forEach((s, k) => out.push(text(1, y + 22 + 16 * k, s, muted())));
    y += 22 + 16 * (t.length - 1) + 10;
    out.push(arrow(1, y, W - 1, y, st.uid, "e", EDGE));
    out.push(text(1, y + 32, L.responses, muted()));
    y += 40;
    rs.forEach((s, i) => out.push(box(x(i), y, bw, rh, s, { stroke: EDGE })));
    h = y + rh + 1;
  } else {
    // Turned: the axis down the left, each type beside its response.
    const ax = 5, cx = 16, cgap = 8, cw = (W - 1 - cx - cgap) / 2;
    const t = wrap(L.axis, W - cx - 1, TYPE.body);
    t.forEach((s, k) => out.push(text(cx, 12 + 16 * k, s, muted())));
    let y = 12 + 16 * (t.length - 1);
    const top = y - 9;
    y += 26;
    out.push(text(cx, y, L.types, muted()), text(cx + cw + cgap, y, L.responses, muted()));
    y += 8;
    for (let i = 0; i < 3; i++) {
      const a = setLines(types[i], cw - 16), b = setLines(responses[i], cw - 16);
      const rh = Math.max(boxHeight(a), boxHeight(b));
      out.push(box(cx, y, cw, rh, a, { stroke: EDGE }), box(cx + cw + cgap, y, cw, rh, b, { stroke: EDGE }));
      y += rh + (i < 2 ? 10 : 0);
    }
    out.push(arrow(ax, top, ax, y, st.uid, "e", EDGE));
    h = y + 1;
  }
  return svg(W, h, describe(st, lang), ...out);
}

function describe(_st: State<P>, lang: Lang): string {
  return labels[lang].describe;
}

export default defineFigure({
  name: "cr-scct",
  title: { zh: "情境危机传播理论", en: "Situational crisis communication theory" },
  labels,
  params: {},
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
});
