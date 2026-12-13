// The cover art, computed rather than drawn.
//
//   an organization and its publics   An ochre square low on the left is the
//                 organization. Its lines run to a dashed upright rule, the media, and
//                 leave it again, fanned out, toward clusters of dots on the right: the
//                 publics, each a group and not a crowd of strangers. In each cluster a
//                 larger dot passes what reaches it on to the dots around it (an opinion
//                 leader). Two lines in ochre and dashed go past the rule straight to a
//                 cluster: the organization speaking without the media in between.
//
// The title and author are HTML laid over the art (zh/index.md), so they use the book's
// fonts and stay text; the art is drawn on light paper and the stylesheet turns it for the
// dark theme.

import { rng } from "bookkit/figures/lib/random.ts";

const W = 400, H = 600;
const PAPER = "#f4f4f4", INK = "#0d0d0d";
export const OCHRE = "#8a5410"; // the book's accent: the organization

const f = (n: number) => n.toFixed(1);

export function coverArt(seed = 20261213): string {
  const r = rng(seed);
  const org = { x: 58, y: 520 };
  const rule = 196;
  // Clusters of the publics: a center, a leader dot, and the dots around it.
  const centers = [
    { x: 300, y: 300 }, { x: 352, y: 392 }, { x: 278, y: 452 }, { x: 350, y: 520 }, { x: 290, y: 566 },
  ];
  const lines: string[] = [];
  const dots: string[] = [];
  centers.forEach((c, k) => {
    const lead = { x: c.x - 14 + 8 * r(), y: c.y - 4 + 8 * r() };
    // Where the line from the organization meets the rule, and where it leaves it.
    const meet = 330 + k * 52 + (r() - 0.5) * 10;
    const direct = k === 1 || k === 4;
    if (direct) {
      lines.push(`<path d="M${org.x + 11} ${org.y} C${f(rule - 40)} ${f(org.y)} ${f(rule + 30)} ${f(lead.y + 6)} ${f(lead.x - 5)} ${f(lead.y)}" fill="none" stroke="${OCHRE}" stroke-width="1.5" stroke-dasharray="5 4" stroke-linecap="round"/>`);
    } else {
      lines.push(`<path d="M${org.x + 11} ${org.y} C${f(org.x + 70)} ${f(org.y)} ${f(rule - 50)} ${f(meet)} ${rule} ${f(meet)}" fill="none" stroke="${INK}" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round"/>`);
      lines.push(`<path d="M${rule} ${f(meet)} C${f(rule + 40)} ${f(meet)} ${f(lead.x - 50)} ${f(lead.y)} ${f(lead.x - 5)} ${f(lead.y)}" fill="none" stroke="${INK}" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round"/>`);
      lines.push(`<circle cx="${rule}" cy="${f(meet)}" r="2.2" fill="${INK}" fill-opacity="0.7"/>`);
    }
    dots.push(`<circle cx="${f(lead.x)}" cy="${f(lead.y)}" r="4.6" fill="${INK}" fill-opacity="0.8"/>`);
    const n = 6 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.6;
      const d = 16 + 16 * r();
      const x = Math.min(W - 8, lead.x + Math.cos(a) * d), y = lead.y + Math.sin(a) * d * 0.8;
      lines.push(`<path d="M${f(lead.x)} ${f(lead.y)} L${f(x)} ${f(y)}" stroke="${INK}" stroke-opacity="0.22" stroke-width="0.8"/>`);
      dots.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.8 + r() * 0.8)}" fill="${INK}" fill-opacity="${f(0.45 + 0.3 * r())}"/>`);
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<rect width="${W}" height="${H}" fill="${PAPER}"/>
<path d="M${rule} 268 V${H}" stroke="${INK}" stroke-opacity="0.45" stroke-width="1.4" stroke-dasharray="2 5"/>
<g>${lines.join("")}</g>
<g>${dots.join("")}</g>
<rect x="${org.x - 11}" y="${org.y - 11}" width="22" height="22" rx="4" fill="${OCHRE}"/>
</svg>
`;
}
