#!/usr/bin/env python3
"""Fill in each product's rolling 12-month trend strip on index.html.

Run each month AFTER archive_month.py and AFTER the new month's index.html is in place:

    python3 tools/archive_month.py        # 1. save the month being replaced
    # ... update index.html with the new month ...
    python3 tools/build_history.py        # 2. refresh the trend strips

Trends per month live in archive/trend_history.json ({"2026-11": {"Propylene": "stable-up", ...}, ...}), seeded from the
monthly report workbook (the month tabs / Trend Guide). Each run adds any archived month that is missing from it (read
from the archived pages), then writes data-history="t1,...,t11" (the 11 editions before this one, oldest first) on every
product row plus a <meta name="history-months"> list of month labels. The page adds the current month itself, so the
strip shows the latest 12 editions. A product missing for a month shows as "?".
"""
import html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
KEEP = 11   # editions before the current one; the page adds the current month (12 in all)

ROW_NAME = re.compile(r'<div class="product-row trend-[a-z-]+[^"]*" data-trend="([a-z-]+)"[^>]*>\s*<div class="product-row-header".*?<div class="product-name">([^<]+)</div>', re.S)


def trends(path):
    t = open(os.path.join(ROOT, path), encoding='utf-8').read()
    return {html.unescape(m.group(2)).strip(): m.group(1) for m in ROW_NAME.finditer(t)}


def main():
    store_path = os.path.join(ROOT, 'archive', 'trend_history.json')
    store = json.load(open(store_path, encoding='utf-8')) if os.path.exists(store_path) else {}
    for e in json.load(open(os.path.join(ROOT, 'archive', 'index.json'))):      # new archived months join the store
        if e['id'] not in store: store[e['id']] = trends(e['path'])
    json.dump(store, open(store_path, 'w', encoding='utf-8'), indent=1, ensure_ascii=False); open(store_path, 'a').write('\n')

    page_path = os.path.join(ROOT, 'index.html')
    page = open(page_path, encoding='utf-8').read()
    m = re.search(r'Updated\s+(\d+)\s*/\s*(\d+)\s*/\s*(\d{4})', page)
    cur = f'{m.group(3)}-{int(m.group(1)):02d}'                                  # this edition, e.g. 2026-12
    ids = sorted(k for k in store if k < cur)[-KEEP:]
    months = [MON[int(i[5:]) - 1] for i in ids]
    past = [store[i] for i in ids]

    def set_attr(m):
        name = html.unescape(m.group(3)).strip()
        hist = ','.join(p.get(name, '?') for p in past)
        tag = re.sub(r'\s+data-history="[^"]*"', '', m.group(1))
        return f'{tag} data-history="{hist}"{m.group(2)}{m.group(3)}{m.group(4)}'

    page, n = re.subn(r'(<div class="product-row trend-[a-z-]+" data-trend="[a-z-]+"[^>]*?)(>\s*<div class="product-row-header"[^>]*>\s*<div class="product-name">)([^<]+)(</div>)',
                      set_attr, page)
    meta = f'<meta name="history-months" content="{",".join(months)}">'
    if 'name="history-months"' in page:
        page = re.sub(r'<meta name="history-months"[^>]*>', meta, page, count=1)
    else:
        page = page.replace('</head>', meta + '\n</head>', 1)
    open(page_path, 'w', encoding='utf-8').write(page)
    print(f'updated {n} products; months: {", ".join(months)}')


if __name__ == '__main__':
    main()
