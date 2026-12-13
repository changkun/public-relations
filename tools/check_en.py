"""Hold an English page to its Chinese original.

  python3 tools/check_en.py [en/<path>.md ...]

Without arguments every page under en/ is checked. For each page:
  - no Chinese characters or full-width punctuation left (URLs and figure blocks aside)
  - no em dash
  - the same title id, and the same number of ## and ### headings, in the same order of levels
  - the same figures, in the same order, each with a caption
  - the same link targets, each as often as in the original
  - the same number of table rows and of list items
Exit status 1 when anything is reported.
"""
import glob
import re
import sys
from collections import Counter

HAN = re.compile(r"[　-〿㐀-鿿＀-￯]")
problems = 0


def report(where, msg):
    global problems
    problems += 1
    print(f"{where}: {msg}")


def shape(path):
    src = open(path, encoding="utf8").read()
    body = re.sub(r"^---\n.*?\n---\n", "", src, count=1, flags=re.S)
    lines = body.split("\n")
    title = re.search(r"^# .*\{#(sec-[a-z-]+)", body, re.M)
    heads = [len(m.group(1)) for m in re.finditer(r"^(#{2,3}) ", body, re.M)]
    figs = re.findall(r"//\| figure: (\S+)", body)
    caps = re.findall(r'//\| fig-cap: "(.*)"', body)
    links = Counter(re.findall(r"\]\((https?://[^)\s]+)\)", body))
    rows = sum(1 for l in lines if l.startswith("|"))
    items = sum(1 for l in lines if re.match(r"\s*(?:[-*]|\d+\.) ", l))
    return body, title.group(1) if title else None, heads, figs, caps, links, rows, items


def check(en):
    zh = "zh/" + en[len("en/"):]
    b, t, h, f, c, l, r, i = shape(en)
    _, t0, h0, f0, c0, l0, r0, i0 = shape(zh)
    fence = False
    for n, line in enumerate(b.split("\n"), 1):
        # Inside a figure block only the caption is text; the fences and the other
        # lines name the module and the label.
        if line.startswith("```"):
            fence = not fence
            continue
        if fence and not line.startswith("//| fig-cap:"):
            continue
        text = re.sub(r"\]\([^)]*\)", "]", line)
        m = HAN.search(text)
        if m:
            report(f"{en}:{n}", f"Chinese left: «{text.strip()[:60]}»")
        if "—" in text:
            report(f"{en}:{n}", "em dash")
    if t != t0:
        report(en, f"title id {t}, original {t0}")
    if h != h0:
        report(en, f"headings {h}, original {h0}")
    if f != f0:
        report(en, f"figures {f}, original {f0}")
    if len(c) != len(f):
        report(en, "a figure without a caption")
    if l != l0:
        missing = l0 - l
        extra = l - l0
        report(en, f"links differ: missing {dict(missing)}, extra {dict(extra)}")
    if r != r0:
        report(en, f"{r} table rows, original {r0}")
    if i != i0:
        report(en, f"{i} list items, original {i0}")


pages = sys.argv[1:] or sorted(glob.glob("en/**/*.md", recursive=True))
for p in pages:
    check(p)
if problems:
    print(f"{problems} problem(s)")
    sys.exit(1)
print("ok")
