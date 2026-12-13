"""Compare the numbers of an English page with those of its Chinese original.

  python3 tools/check_numbers.py [en/<path>.md ...]

For each page, every number written in Arabic numerals in the original (outside URLs)
should appear in the translation as often, and article numbers (第九条 → Article 9) should
come in the same order. Numbers the translation has and the original does not are listed
too: most are lecture numbers, Chinese numerals written out, or units converted (380 万 →
3.8 million), which a reader checks by eye. Months (10 月) and amounts in 万 or 亿 are
left out of the comparison: English names the month and converts the unit. Exit status 1
when a number of the original is missing from the translation. Article numbers that
differ are listed, not counted: 第一条 of a UK Act is "section 1", and 第二条 of a list of
principles is "the second".
"""
import glob
import re
import sys
from collections import Counter

DIG = {"零": 0, "〇": 0, "一": 1, "二": 2, "两": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9}


def cn(s):
    """A Chinese numeral below ten thousand as an integer."""
    total, cur = 0, 0
    for ch in s:
        if ch in DIG:
            cur = DIG[ch]
        elif ch == "十":
            total += (cur or 1) * 10
            cur = 0
        elif ch == "百":
            total += cur * 100
            cur = 0
        elif ch == "千":
            total += cur * 1000
            cur = 0
    return total + cur


def text(path):
    s = open(path, encoding="utf8").read()
    s = re.sub(r"^---\n.*?\n---\n", "", s, count=1, flags=re.S)
    s = re.sub(r"\]\([^)]*\)", "]", s)  # link targets
    s = re.sub(r"https?://\S+", "", s)
    s = re.sub(r"\{#[^}]*\}", "", s)
    return s


def numbers(s):
    s = re.sub(r"\d+\s*月", "月", s)  # months are written as words in English
    s = re.sub(r"\d+(?:\.\d+)?\s*多?[万亿]", "万", s)  # 380 万 is 3.8 million: checked by eye
    s = re.sub(r"(?<=\d),(?=\d{3}\b)", "", s)
    return Counter(re.findall(r"\d+(?:\.\d+)?", s))


bad = 0
pages = sys.argv[1:] or sorted(p for p in glob.glob("en/**/*.md", recursive=True) if not p.endswith("en/index.md"))
for en in pages:
    zh = "zh/" + en[3:]
    z, e = text(zh), text(en)
    zn, enn = numbers(z), numbers(e)
    missing = zn - enn
    arts_z = [cn(m) for m in re.findall(r"第([零〇一二两三四五六七八九十百千]+)条", z)]
    arts_z += [int(m) for m in re.findall(r"第\s*(\d+)\s*条", z)]
    arts_e = [int(n) for grp in re.findall(r"\bArticles? (\d+(?:(?:,| and|, and) \d+)*)(?!\.\d|\d)", e)
              for n in re.findall(r"\d+", grp)]
    expanded = zn + Counter(str(n) for n in arts_z)
    expanded += Counter(str(cn(m)) for m in re.findall(r"第([一二三四五六七八九十]+)讲", z))
    extra = enn - expanded
    print(f"{en}: {sum(zn.values())} numbers in the original")
    if missing:
        bad += 1
        print("  missing from the translation:", dict(missing))
    if sorted(arts_z) != sorted(arts_e):
        print("  articles differ:", sorted(Counter(arts_z) - Counter(arts_e)), "in the original only;",
              sorted(Counter(arts_e) - Counter(arts_z)), "in the translation only")
    if extra:
        print("  only in the translation:", dict(extra))
sys.exit(1 if bad else 0)
