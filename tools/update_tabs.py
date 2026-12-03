#!/usr/bin/env python3
"""Refresh the Market Summary and Brief tabs on index.html from the monthly workbook.
Usage: python3 tools/update_tabs.py <Monthly_Market_Analysis.xlsx> [index.html]
Reads the 'Market Summary', '<Month> Brief' and 'Trend Guide' tabs and rewrites the JSON block
<script id="tab-data" ...> in index.html (the page builds both tabs from it) and the Brief tab's label.
The 22 product rows of the Full market recap are NOT touched here; those are written from the month tab."""
import sys, re, json
import openpyxl
CODE = {'U': 'up', 'S/U': 'stable-up', 'S': 'stable', 'S/D': 'stable-down', 'D': 'down', 'V': 'volatile'}
def build(xlsx):
    wb = openpyxl.load_workbook(xlsx, data_only=True)
    briefs = [n for n in wb.sheetnames if n.strip().lower().endswith('brief')]
    if not briefs: raise SystemExit('no "<Month> Brief" tab found')
    bname = briefs[0]            # the newest brief sits first in the workbook
    ms, br, tg = wb['Market Summary'], wb[bname], wb['Trend Guide']
    brief = []
    r = next(i for i in range(1, 12) if str(br.cell(i, 1).value).strip().lower() == 'market group') + 1
    while br.cell(r, 1).value:
        code = str(br.cell(r, 3).value).replace(' ', ''); a, b = code.split('→')
        brief.append(dict(name=str(br.cell(r, 1).value).strip(), trend=CODE[b], prev=CODE[a], take=br.cell(r, 4).value or '', watch=br.cell(r, 5).value or '', prods=br.cell(r, 6).value or ''))
        r += 1
    notes, read, source, bottom = [], '', '', ''
    for row in ms.iter_rows():
        for c in row:
            v = c.value
            if not isinstance(v, str): continue
            if c.column == 5 and ' — ' in v: k, t = v.split(' — ', 1); notes.append(dict(k=k.strip(), t=t.strip()))
            elif v.startswith('Reading notes'): read = v
            elif v.startswith('Source:'): source = v
            elif c.row == 5 and c.column == 1: bottom = v
    mix, hdr = [], next(i for i in range(1, tg.max_row) if tg.cell(i, 1).value == 'Month')
    i = hdr + 1
    while tg.cell(i, 1).value:
        mix.append(dict(m=str(tg.cell(i, 1).value), up=tg.cell(i, 2).value, down=tg.cell(i, 3).value, stable=tg.cell(i, 4).value, vol=tg.cell(i, 5).value)); i += 1
    return dict(label=bname.strip(), asof=ms['A2'].value, bottom=bottom, notes=notes, read=read, source=source, brief_sub=str(br['A2'].value or '').split('•')[0].strip(), mix=mix, brief=brief)
def inject(path, data):
    s = open(path, encoding='utf-8').read()
    blob = json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
    s, n = re.subn(r'(<script id="tab-data" type="application/json">).*?(</script>)', lambda m: m.group(1) + blob + m.group(2), s, flags=re.S)
    if n != 1: raise SystemExit('tab-data block not found exactly once in ' + path)
    open(path, 'w', encoding='utf-8').write(s)
if __name__ == '__main__':
    d = build(sys.argv[1]); p = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else 'index.html'
    if '--json' in sys.argv: json.dump(d, open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf-8'), ensure_ascii=False)   # for tools/market_module/tabs_patch.py
    inject(p, d); print('updated', p, '|', d['label'], len(d['brief']), 'markets', len(d['mix']), 'months', len(d['notes']), 'notes')
