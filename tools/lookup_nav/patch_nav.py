#!/usr/bin/env python3
"""Add (or refresh) the bottom bar / side panel navigation in a Barsol Lookup page.
  usage: patch_nav.py <live_full.html> <out_full.html> <out_publish.html>
The block sits between NAV2 START / NAV2 END markers at the end of the page, so re-running replaces it."""
import re, sys
live, out_full, out_pub = sys.argv[1:4]
here = __file__.rsplit('/', 1)[0]
s = open(live, encoding='utf-8').read()
css = open(here + '/nav.css', encoding='utf-8').read(); js = open(here + '/nav.js', encoding='utf-8').read()
block = '<!-- NAV2 START -->\n<style id="nav2-css">\n' + css + '</style>\n<script id="nav2-js">\n' + js + '</script>\n<!-- NAV2 END -->\n'
if '<!-- NAV2 START -->' in s:
    s = re.sub(r'<!-- NAV2 START -->.*?<!-- NAV2 END -->\n', lambda m: block, s, count=1, flags=re.S)
else:
    i = s.rindex('</body></html>'); s = s[:i] + block + s[i:]
open(out_full, 'w', encoding='utf-8').write(s)
a = s.index('<body>') + len('<body>\n'); b = s.rindex('</body></html>')
open(out_pub, 'w', encoding='utf-8').write(s[a:b]); print('full', len(s), 'publish', b - a)
