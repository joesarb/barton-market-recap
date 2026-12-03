#!/usr/bin/env python3
"""Dump the newest month's rows from the monthly Market Analysis workbook (.xlsx) to JSON.
Usage: python3 tools/read_report.py <Monthly_Market_Analysis.xlsx> [out.json]
Reads the newest month tab (the last 'Mon 2026' style tab): market, drivers, trend, comments, products affected.
The Market Summary, Brief and Trend Guide tabs are handled by tools/update_tabs.py."""
import sys, json, re
import openpyxl
def month_tabs(wb):
    return [n for n in wb.sheetnames if re.match(r'^(Jan|Feb|Mar|Apr|April|May|Jun|June|Jul|July|Aug|August|Sep|Sept|Oct|Nov|Dec)\w*\s+\d{4}$', n)]
def rows(ws):
    out = []
    for r in range(1, ws.max_row + 1):
        a, b, c, d, e = [ws.cell(r, i).value for i in range(1, 6)]
        if a and c and d and str(c).strip().lower() != 'trend':
            out.append(dict(name=str(a).strip(), drivers=str(b or '').strip(), trend=str(c).strip(), comment=str(d).strip(), prods=str(e or '').strip()))
    return out
if __name__ == '__main__':
    wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
    tabs = month_tabs(wb); cur, prev = tabs[-1], tabs[-2]
    data = dict(month_tab=cur, prev_tab=prev, rows=rows(wb[cur]), prev_rows=rows(wb[prev]), updated=str(wb[cur]['D1'].value or ''))
    out = sys.argv[2] if len(sys.argv) > 2 else 'report_rows.json'
    json.dump(data, open(out, 'w'), ensure_ascii=False, indent=1)
    print(cur, len(data['rows']), 'rows ->', out)
