// What this book tells bookkit, the engine in a checkout beside this repository
// (../bookkit; its README documents every key). The structure of each edition is
// <lang>/book.yml; this file holds the rest.

import { existsSync } from "node:fs";
import { defineBook } from "bookkit/config.ts";
import { footerAuthor, frameInContents, head, lectureTitles, lines } from "./src/hooks.ts";

// The book is nine lectures. Its chapters are named as lectures: 第三讲 in the Chinese
// edition, Lecture 3 in the English one, in headings, cross-references, the sidebar and
// the links to the neighbouring pages.
const HAN = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
const lectureZh = (n: string) => `第${HAN[Number(n)] ?? ` ${n} `}讲`;

export default defineBook({
  bookkit: "fb610fd0327f8f466c40090c6735b09a188c29e6",
  // The Chinese edition is the original; the English one follows it once it exists.
  editions: existsSync(new URL("./en/book.yml", import.meta.url)) ? ["zh", "en"] : ["zh"],
  original: "zh",
  cover: "src/cover.ts",
  css: ["src/styles/book-extra.css"],
  titleNumber: true,
  i18n: {
    zh: {
      chapter: lectureZh,
      chapterShort: lectureZh,
      chaptersInPart: "本部分各讲",
      pagerLabel: (kind: string, num: string, title: string, roman?: string) =>
        `${kind === "part" ? `第${roman === "I" ? "一" : roman === "II" ? "二" : "三"}部分：` : kind === "chapter" ? `${lectureZh(num)} ` : ""}${title}`,
    },
    en: {
      chapter: (n: string) => `Lecture ${n}`,
      chapterShort: (n: string) => `Lecture ${n}`,
      chaptersInPart: "Lectures in this part",
      pagerLabel: (kind: string, num: string, title: string, roman?: string) =>
        `${kind === "part" ? `Part ${roman}: ` : kind === "chapter" ? `Lecture ${num}: ` : ""}${title}`,
    },
  },
  // The lectures cite their sources in the text and in a list at the end of each
  // lecture, and open with a scene rather than a summary box: no briefs.
  checks: { status: true, brief: false },
  // Ochre, the brown-gold of printer's ink on newsprint: links, the few colored
  // controls, and in figures the organization (src/figures/lib/roles.ts).
  theme: {
    accent: "#8a5410", "accent-ink": "#6f430c", "accent-soft": "#f7efe3",
    dark: { accent: "#e3ad62", "accent-ink": "#eec48a", "accent-soft": "#33281a" },
  },
  header: { logo: "src/styles/logo.svg", repo: false },
  footer: {
    author: { name: "欧长坤", url: "https://changkun.de" },
    org: { name: "Latere AI", url: "https://latere.ai", mark: "src/styles/latere-mark.svg" },
    source: false,
  },
  hooks: [footerAuthor({ en: "Changkun Ou" }), lines(), lectureTitles({ zh: lectureZh, en: (n: string) => `Lecture ${n}` }), frameInContents(), head({
    zh: "公共关系这门学科的九讲：历史、理论、测量、实务、伦理与法律，以及尚无共识的当代做法。",
    en: "Nine lectures on public relations: its history, theory, measurement, practice, ethics and law, and the practices still in dispute.",
  })],
});
