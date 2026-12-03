#!/usr/bin/env python3
"""Add the Summary and Brief sub-tabs (from the report writer's workbook tabs) to the Market Recap tab of a
Barsol Lookup page, or just refresh their data on later months.

  usage: tabs_patch.py <live_full.html> <tabs.json> <out_full.html> <out_publish.html>

- <tabs.json> comes from tools/update_tabs.py build() (label, asof, bottom, notes, read, source, brief_sub, mix, brief).
- First run: adds two buttons, two views, the code and the style to the Market Recap module and a MARKET_TABS data line.
- Later runs: only replaces the MARKET_TABS data line (the code is already there).
Wherever MARKET_TABS is missing (for example the rep app until it carries the data), the two buttons stay hidden."""
import json, re, sys
live, tabs, out_full, out_pub = sys.argv[1:5]
s = open(live, encoding='utf-8').read()
data = json.load(open(tabs, encoding='utf-8'))
def rep(old, new):
    global s
    assert s.count(old) == 1, ('anchor count', s.count(old), old[:80]); s = s.replace(old, new)

line = 'const MARKET_TABS = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c') + ';'
if re.search(r'^const MARKET_TABS = .*;$', s, re.M):
    s = re.sub(r'^const MARKET_TABS = .*;$', lambda m: line, s, count=1, flags=re.M)
    print('data refreshed')
else:
    m = re.search(r'^const MARKET_RECAP = .*;$', s, re.M); assert m, 'MARKET_RECAP line not found'
    s = s[:m.end()] + '\n' + line + s[m.end():]
    NL = '\\n'   # the module's HTML lives inside a JS string, so line breaks there are the two characters backslash + n
    rep('<button id="t-topics" role="tab" aria-selected="true">Topics</button>',
        '<button id="t-summary" role="tab" aria-selected="false">Summary</button>' + NL + '    <button id="t-brief" role="tab" aria-selected="false">Brief</button>' + NL + '    '
        '<button id="t-topics" role="tab" aria-selected="true">Topics</button>')
    rep('<section class="view" id="v-topics">',
        '<section class="view" id="v-summary" hidden></section>' + NL + '  <section class="view" id="v-brief" hidden></section>' + NL + NL + '  <section class="view" id="v-topics">')
    rep("const VIEWS = {topics: [", "const VIEWS = {summary: ['v-summary', 't-summary', '#summary'], brief: ['v-brief', 't-brief', '#brief'], topics: [")
    rep("return ['topics', 'cust', 'flag'].find(k => !$(VIEWS[k][0]).hidden);", "return ['summary', 'brief', 'topics', 'cust', 'flag'].find(k => !$(VIEWS[k][0]).hidden);")
    code = open(__file__.replace('tabs_patch.py', 'tabs_module.js'), encoding='utf-8').read()
    rep("$('t-topics').onclick = () => showView('topics'); $('t-cust').onclick = () => showView('cust'); $('t-flag').onclick = () => showView('flag');",
        "$('t-topics').onclick = () => showView('topics'); $('t-cust').onclick = () => showView('cust'); $('t-flag').onclick = () => showView('flag');\n" + code)
open(out_full, 'w', encoding='utf-8').write(s)
a = s.index('<body>') + len('<body>\n'); b = s.rindex('</body></html>')
open(out_pub, 'w', encoding='utf-8').write(s[a:b])
print('full', len(s), 'publish', b - a)
