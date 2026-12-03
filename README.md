# barton-market-recap
Barton Solvents Monthly Market Recap

## Monthly update checklist (index.html)
(When Joe uploads the new PDFs, the `update-market-recap` skill in `.claude/skills/` runs this whole checklist plus the app and rep app steps below.)
0. FIRST, archive the month being replaced: `python3 tools/archive_month.py`
   (saves a frozen copy + its tariff PDF under `archive/` and adds it to the "Past months" menu)
   Then, AFTER updating index.html with the new month, refresh the trend strips: `python3 tools/build_history.py`
   (fills each product's rolling 12-month "Trend history" from `archive/trend_history.json`, which was seeded from the report workbook and picks up each archived month automatically; the current month is added by the page)
- The page has three tabs (Market Summary, <Month> Brief, Full market recap). Refresh the Summary and Brief tabs from the workbook: `python3 tools/update_tabs.py <xlsx>`. The recap rows below belong to the Full market recap tab. (`python3 tools/read_report.py <xlsx>` dumps the month tab's rows.)
- Header date, `<title>`, and the "Market Overview" paragraph block
- Each product row: trend badge/class, `data-trend`, Bottom Line, Full Detail
  - Trend badges use these emoji arrows: Up ⬆️, Stable to Up ↗️, Stable ➡️, Stable to Down ↘️, Down ⬇️, Volatile ⚡ (the page's JS uses the same set)
- Each product row also carries two fields used by the Quick view and Listen:
  - `data-line` - the one-line takeaway shown on the quick card (and read aloud)
  - `data-prev` - last month's trend, so a "NEW TREND" tag appears when it changed
- Iran war banner text (Listen reads its first sentence)
- Tariff Timeline: add the new month, update the intro date, and replace the PDF + link

## Regenerate the listenable audio (after index.html is final)
Every Listen button plays its own small audio file (Heart voice, natural sounding, no login needed). They must be
rebuilt every month, otherwise they will describe last month's data:

    pip install kokoro-onnx soundfile        # one time; ffmpeg must be installed
    # one-time download (not committed): kokoro-v1.0.int8.onnx + voices-v1.0.bin
    #   https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
    python3 tools/make_briefing.py --model kokoro-v1.0.int8.onnx --voices voices-v1.0.bin

This writes `audio/` (about 35 MB, ~18 minutes to build):
- `list-brief.mp3` - BRIEF: each product + trend + the one-line takeaway, in page order
- `list-medium.mp3` - MEDIUM: each product + trend + its Bottom Line (about 8 minutes)
- `list-full.mp3` - FULL: each product + trend + its full detail, no Bottom Line (about 26 minutes)
  (the three list files carry per-product marks in `manifest.json` for the highlight and Skip button)
- `overview.mp3` - the full market overview
- `bl/<product>.mp3` - each Bottom Line, `fd/<product>.mp3` - each Full Detail
- `manifest.json` - file names and lengths (the page reads this)

Each file ends with a short silent tail and plays to its natural end. If the files are missing the page falls back to
the phone's built-in voice. The top "Listen to the briefing" button opens the Brief / Medium / Full menu; the other Listen buttons are on each block's
heading line (Bottom Line, Full Detail, Market Overview).

## Market Recap tab (Barsol Lookup + Barsol Rep App)
The monthly recap is also a tab in the apps, with customers matched from each rep's own sales analysis. After `index.html` is final:
1. `python3 tools/export_recap.py market_recap.json` (needs `pip install beautifulsoup4`). Check its warning: any new or renamed topic needs a line in `tools/market_rules.json` or it matches no customers.
2. Read the live Barsol Lookup page (Artifact read, saves the full page), then `python3 tools/swap_recap_in_app.py <saved index.html> market_recap.json <out_dir>`.
3. Publish `<out_dir>/app_publish.html` to Barsol Lookup (same URL).
4. Sync the rep app: in `joesarb/barsol-rep-app`, `python3 build/build.py <out_dir>/app_full.html dist build/data.key`, then commit and push `main` (see that repo's README for the data key).
Reps upload their own monthly "S/A Customer Product Sales By Sales Agent" PDF (in pounds) inside the tab. `tools/market_module/mk_module.js` is a copy of the tab's code and `integrate.py` is how it was added, kept for reference. Never put customer or sales data in this repo (it is public).

## Search engines
Every page carries `<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">` (the main page and each archived
month; `tools/archive_month.py` keeps it on future months) and the PDF links are `nofollow`. This asks Google/Bing not to
list the pages. It is a request, not security: anyone with a link can still open the page, and files such as the PDFs and
audio are not covered by page tags. GitHub Pages cannot password-protect a personal-account site.
