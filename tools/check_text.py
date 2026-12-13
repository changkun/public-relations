"""Check chapter sources and the built site for problems the build does not catch.

  python3 tools/check_text.py [site_dir] [files...]

Source checks (zh/**/*.md, or the files given; chapters at status outline are skipped):
  - an @-reference glued to a Chinese character ("见@sec-theory"), which renders as literal text
  - em dashes, straight double quotes in Chinese prose, leftover plan text
  - words that show the writing process, an author speaking of himself, a reader told what
    to feel, "obviously"
  - the book's fixed terms ("利害关系人" is 利益相关者, Bernays stays in Latin letters)
Built-site checks (site_dir, default _site):
  - a literal "@sec-", "@fig-", ... or a citation key left in a page's text
  - a literal "**" left in a page's text (a bold that did not close)
Exit status 1 when anything is reported.
"""
import re, sys, os, glob, html

args = sys.argv[1:]
site = args[0] if args and os.path.isdir(args[0]) else '_site'
files = [a for a in args if a.endswith('.md')] or sorted(glob.glob('zh/**/*.md', recursive=True))
problems = 0

def report(where, msg, text=''):
    global problems
    problems += 1
    print(f'{where}: {msg}' + (f'  «{text.strip()[:70]}»' if text else ''))

# Words that show the writing process, the author, or a verdict handed to the reader.
VOICE = [
    (r'大纲|工作稿|原目录|评审(?:者)?(?:建议|意见)|本讲原本|本章', 'the writing process shows through'),
    (r'笔者|我认为|我们认为|在我看来', 'the author speaking of himself; write 本书 or state the claim'),
    (r'不难看出|不难发现|毋庸置疑|毫无疑问', 'tells the reader a step is obvious; drop it or show the step'),
    (r'有趣的是|令人惊讶|令人吃惊|值得注意的是|值得一提的是|需要指出的是|不得不说', 'tells the reader what to feel or notice; state the fact'),
    (r'换句话说，|总而言之|综上所述|一言以蔽之', 'a filler connective; say the point'),
]
# The book's fixed terms: the outline's words, and Western names in Latin letters.
TERMS = [
    (r'利害关系人', '利益相关者'),
    (r'(?<!伪)草根营销|人造草皮', '伪草根运动（astroturfing）'),
    (r'绿色洗白|洗绿', '漂绿（greenwashing）'),
    (r'前线组织|幌子组织', '代理团体（front group）'),
    (r'禁止发布期|新闻禁运', '禁发期（embargo）'),
    (r'广告价值等值|广告当量', '广告等值（AVE）'),
    (r'双向不对称', '双向非对称'),
    (r'伯内斯|伯奈斯|李普曼|格鲁尼格', 'the name in Latin letters'),
]


for f in files:
    src = open(f, encoding='utf8').read()
    status = re.search(r'^status:\s*(\w+)', src, re.M)
    if status and status.group(1) == 'outline':
        continue
    body = re.sub(r'^---\n.*?\n---\n', lambda m: '\n' * m.group(0).count('\n'), src, count=1, flags=re.S)
    in_code = False
    for i, line in enumerate(body.split('\n'), 1):
        if re.match(r'\s*(```|~~~)', line):
            in_code = not in_code
            continue
        if in_code:
            continue
        text = re.sub(r'`[^`]*`', '', line)
        text = re.sub(r'\$[^$]*\$', '', text)
        where = f'{f}:{i}'
        if re.search(r'[一-鿿A-Za-z0-9_.\-]@[a-z]', text):
            report(where, '@-reference glued to the text before it; put a space before @', text)
        # A single dash joining two terms (组织—公众关系) is a connector, not a 破折号.
        # A dash inside a quoted title (《如虎添翼——记……》) is the title's own.
        bare = re.sub(r'《[^》]*》', '', text)
        if '——' in bare or re.search(r'(?<![一-鿿])—|—(?![一-鿿])', bare):
            report(where, 'em dash', text)
        if re.match(r'\s*计划：', text) or '计划中的图' in text or '（计划）' in text:
            report(where, 'leftover plan text', text)
        if not re.match(r'\s*(:::|\||<)', text) and re.search(r'[一-鿿]"|"[一-鿿]', text):
            report(where, 'straight double quote in Chinese prose; use “ ”', text)
        m = re.search(r'\[-?@[^\]]+\]\s*（\s*@(?:sec|fig|tbl|eq|exr|def|ex|thm|alg)-[^）]*）|（\s*@(?:sec|fig|tbl|eq|exr|def|ex|thm|alg)-[^）]*）\s*\[-?@[^\]]+\]', text)
        if m:
            report(where, 'cross-reference bracket next to a citation; move the cross-reference into the sentence', m.group(0))
        for pat, msg in VOICE:
            m = re.search(pat, text)
            if m:
                report(where, f'"{m.group(0)}": {msg}', text)
        for pat, want in TERMS:
            m = re.search(pat, text)
            # A line that uses the fixed term may name the other word while explaining it
            # (伪草根运动 takes its English name from a brand of 人造草皮).
            if m and want.split('（')[0] not in text:
                report(where, f'"{m.group(0)}": write {want}', text)

for p in sorted(glob.glob(os.path.join(site, '**/*.html'), recursive=True)):
    s = open(p, encoding='utf8').read()
    s = re.sub(r'<(script|style|pre|code)\b.*?</\1>', '', s, flags=re.S)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s)
    for m in re.finditer(r'(?<![\w.])@(sec|exr|tbl|fig|eq|def|ex|thm|alg)-[\w-]+|(?<![\w.\-/])@[a-z][a-z0-9]+(?:1[5-9]|20)\d\d[a-z0-9]*', s):
        report(os.path.relpath(p, site), 'unresolved reference in page text', m.group(0))
    for m in re.finditer(r'.{0,12}\*\*.{0,12}', s):
        report(os.path.relpath(p, site), 'literal ** in page text; move 。？！ outside the bold', m.group(0))

if problems:
    print(f'{problems} problem(s)')
    sys.exit(1)
print('ok')
