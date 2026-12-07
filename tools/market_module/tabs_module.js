/* ---- Summary and Brief tabs (data: MARKET_TABS, from the report writer's workbook tabs) ---- */
(function(){
  const T = (typeof MARKET_TABS !== 'undefined') ? MARKET_TABS : null;
  const bS = $('t-summary'), bB = $('t-brief');
  // main tab row: real buttons (border, lift, solid green when open) and clearer names
  $('t-topics').textContent = 'Market Recap'; $('t-flag').textContent = 'Watchlist';
  const sb = document.createElement('style');
  sb.textContent = `
.seg:not(.seg2){background:none;border:0;box-shadow:none;padding:2px 0 6px;gap:8px;overflow-x:auto;scrollbar-width:none}
.seg:not(.seg2)::-webkit-scrollbar{display:none}
.seg:not(.seg2) button{flex:1 1 auto;padding:11px 14px;border-radius:10px;font-size:13.5px;background:var(--surface);color:var(--accent-strong);border:1.5px solid var(--accent);box-shadow:0 2px 0 var(--accent),0 6px 12px -8px rgba(0,0,0,.5)}
.seg:not(.seg2) button:hover{background:var(--accent-tint)}
.seg:not(.seg2) button[aria-selected="true"]{background:var(--accent-fill);color:#fff;border-color:var(--accent-fill);box-shadow:0 2px 0 #0f4a2d;transform:translateY(1px)}
@media (max-width:640px){
.seg:not(.seg2){display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;overflow:visible}
.seg:not(.seg2) button{white-space:normal;padding:8px 2px;font-size:11.5px;line-height:1.15;border-radius:9px;text-align:center;display:flex;align-items:center;justify-content:center;min-height:42px;overflow-wrap:normal;word-break:normal}
}`;
  root.appendChild(sb);
  if(!T){ bS.hidden = true; bB.hidden = true; return; }
  bB.textContent = T.label;
  const e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const st = document.createElement('style');
  st.textContent = `
.mt h3{margin:0 0 4px;font-size:19px;font-weight:800;letter-spacing:-.01em;color:var(--chrome)}
.mt .tsub{color:var(--chrome-dim);font-size:13px;margin-bottom:14px}
.mt .tbottom{background:var(--surface);border:1px solid var(--border);border-left:5px solid var(--t-stable-down);border-radius:10px;padding:14px 16px;margin-bottom:16px;box-shadow:var(--shadow)}
.mt .lab{display:block;font:600 10.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--text-faint);margin-bottom:5px}
.mt .tbottom p{margin:0;font-size:15.5px;line-height:1.5;color:var(--text)}
.mt .tnotes{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:0 0 18px}
.mt .tnote{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px 14px;font-size:13.5px;line-height:1.5;color:var(--text)}
.mt .tnote .lab{color:var(--text)}
.mt .tsec{font:600 11px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--chrome-faint);margin:18px 0 8px;padding-bottom:6px;border-bottom:1px solid var(--border)}
.mt .tchart{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:10px 8px 6px;overflow-x:auto}
.mt .tchart svg{display:block;width:100%;min-width:520px;height:auto}
.mt .tchart text{fill:var(--text-dim);font-family:var(--sans)}
.mt .tchart .vl{fill:#fff;font-weight:700}
.mt .tleg{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:8px;font-size:12px;font-weight:600;color:var(--chrome-dim)}
.mt .tleg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px}
.mt .tsmall{font-size:11.5px;color:var(--chrome-faint);margin-top:8px;line-height:1.5}
.mt .ckb{display:flex;gap:3px;height:34px;border-radius:9px;overflow:hidden}
.mt .ckb button{border:0;min-width:30px;color:#fff;font:800 14px var(--sans);cursor:pointer;padding:0}
.mt .ckf .ckb button:not(.on){opacity:.35}
.mt .ckl{display:flex;flex-wrap:wrap;gap:4px 14px;margin:8px 0 14px;font-size:12.5px;font-weight:600;color:var(--chrome)}
.mt .ckl button{background:none;border:0;color:inherit;font:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:5px;padding:1px 0}
.mt .ckl i{width:10px;height:10px;border-radius:3px;display:inline-block}
.mt .ckl button.on{text-decoration:underline;text-underline-offset:3px}
.mt .bfl{display:flex;flex-direction:column;gap:9px}
.mt .bfc{border:1px solid var(--border);border-left:7px solid var(--c);border-radius:10px;padding:12px 14px;background:color-mix(in srgb,var(--c) 11%,var(--surface))}
.mt .bft{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-bottom:6px}
.mt .bfn{font-weight:800;font-size:16.5px;color:var(--text)}
.mt .bfb{font:700 10.5px var(--mono);letter-spacing:.05em;text-transform:uppercase;padding:2px 9px;border-radius:999px;background:var(--c);color:#fff}
.mt .bfm{font-size:12px;color:var(--text-dim)}
.mt .bfm b{font:700 9.5px var(--mono);letter-spacing:.07em;text-transform:uppercase;background:var(--surface-2);padding:2px 6px;border-radius:5px;color:var(--text);margin-left:4px}
.mt .bfk{font-size:14px;line-height:1.5;color:var(--text);margin-bottom:7px}
.mt .bfw{font-size:13px;line-height:1.5;color:var(--text-dim);background:var(--surface-2);border-radius:8px;padding:8px 11px;margin-bottom:7px}
.mt .bfw .lab{margin-bottom:2px}
.mt .bfp{display:flex;flex-wrap:wrap;gap:5px}
.mt .bfp span{font:500 10.5px var(--mono);letter-spacing:.03em;text-transform:uppercase;border:1px solid var(--border-strong);border-radius:5px;padding:1px 6px;color:var(--text-dim)}
.seg{overflow-x:auto;scrollbar-width:none}.seg::-webkit-scrollbar{display:none}
.seg button{flex:0 0 auto}`;
  root.appendChild(st);
  const KEYS = ['up','stable-up','stable','stable-down','down','volatile'];
  const counts = {}; T.brief.forEach(b => counts[b.trend] = (counts[b.trend] || 0) + 1);
  const mon = String(T.label).replace(/\s*Brief\s*$/i, '');
  function chart(){
    const W = 760, H = 290, L = 40, R = 10, Tp = 16, B = 38, n = T.mix.length, bw = (W - L - R) / n, mx = 22;
    const y = v => Tp + (H - Tp - B) * (1 - v / mx); let g = '';
    [0,5,10,15,20].forEach(t => { g += `<line x1="${L}" x2="${W-R}" y1="${y(t)}" y2="${y(t)}" stroke="currentColor" opacity=".13"/><text x="${L-7}" y="${y(t)+4}" text-anchor="end" font-size="12">${t}</text>`; });
    const cols = [['up','t-up'],['stable','t-stable'],['down','t-down'],['vol','t-volatile']];
    T.mix.forEach((m, i) => {
      const x = L + i * bw + bw * .14, w = bw * .72; let acc = 0;
      cols.forEach(([f, c]) => { const v = m[f]; if(!v) return; const y1 = y(acc + v), y0 = y(acc); acc += v;
        g += `<rect x="${x}" y="${y1}" width="${w}" height="${y0-y1-1}" rx="2" style="fill:var(--${c})"${i === n-1 ? ' stroke="currentColor" stroke-width="2"' : ''}/>`;
        if(y0 - y1 > 15) g += `<text class="vl" x="${x+w/2}" y="${(y0+y1)/2+4}" text-anchor="middle" font-size="12">${v}</text>`; });
      g += `<text x="${x+w/2}" y="${H-B+17}" text-anchor="middle" font-size="12"${i === n-1 ? ' style="font-weight:700"' : ''}>${e(m.m)}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Number of market groups by outlook, each month">${g}</svg>`;
  }
  const lg = (c, t) => `<span><i style="background:var(--${c})"></i>${t}</span>`;
  $('v-summary').innerHTML = `<div class="mt"><h3>Market Summary</h3><div class="tsub">${e(T.asof)}</div>
    <div class="tbottom"><span class="lab">Bottom line</span><p>${e(T.bottom)}</p></div>
    <div class="tsec">Read this first</div>
    <div class="tnotes">${T.notes.map(n => `<div class="tnote"><span class="lab">${e(n.k)}</span>${e(n.t)}</div>`).join('')}</div>
    <div class="tsec">How the outlook mix changed, January to ${e(mon)}</div>
    <div class="tchart" id="mtChart">${chart()}</div>
    <div class="tleg">${lg('t-up','Upward bias (up, stable to up)')}${lg('t-stable','Stable')}${lg('t-down','Downward bias (down, stable to down)')}${lg('t-volatile','Volatile')}</div>
    <div class="tsmall">${e(T.read)}</div><div class="tsmall">${e(T.source)}</div></div>`;
  let filt = null;
  function drawBrief(){
    const segs = KEYS.filter(k => counts[k]).map(k => `<button type="button" data-k="${k}" class="${filt === k ? 'on' : ''}" style="flex:${counts[k]} 1 0;background:var(--t-${k})" aria-label="${TR[k].l}: ${counts[k]}">${counts[k]}</button>`).join('');
    const leg = KEYS.filter(k => counts[k]).map(k => `<button type="button" data-k="${k}" class="${filt === k ? 'on' : ''}"><i style="background:var(--t-${k})"></i>${TR[k].e} ${TR[k].l}</button>`).join('');
    $('v-brief').innerHTML = `<div class="mt"><h3>${e(T.label)}</h3><div class="tsub">${e(T.brief_sub)}</div>
      <div class="tsmall" style="margin:-6px 0 12px">The brief is a quick overview of the headlines. It does not take the place of the full report, because headlines don't tell the full story.</div>
      <div class="${filt ? 'ckf' : ''}"><div class="ckb">${segs}</div></div><div class="ckl">${leg}</div>
      <div class="bfl">${T.brief.filter(b => !filt || b.trend === filt).map(b => `<article class="bfc" style="--c:var(--t-${b.trend})">
        <div class="bft"><span class="bfn">${e(b.name)}</span><span class="bfb">${TR[b.trend].e} ${TR[b.trend].l}</span>
        <span class="bfm">Last month ${TR[b.prev].e} &rarr; Now ${TR[b.trend].e}${b.prev !== b.trend ? '<b>Changed</b>' : ''}</span></div>
        <div class="bfk">${e(b.take)}</div><div class="bfw"><span class="lab">Sales watch</span>${e(b.watch)}</div>
        <div class="bfp">${String(b.prods).split(',').map(p => p.trim()).filter(Boolean).map(p => `<span>${e(p)}</span>`).join('')}</div></article>`).join('')}</div></div>`;
    $('v-brief').querySelectorAll('.ckb button,.ckl button').forEach(b => b.onclick = () => { filt = (filt === b.dataset.k) ? null : b.dataset.k; drawBrief(); });
  }
  drawBrief();
  bS.onclick = () => { showView('summary'); const c = $('mtChart'); if(c) c.scrollLeft = c.scrollWidth; };
  bB.onclick = () => showView('brief');
  // five tabs do not fit a phone: the bar scrolls sideways and keeps the selected tab in view
  const seg = root.querySelector('.seg');
  const center = () => { const s = seg.querySelector('[aria-selected="true"]'); if(s && seg.clientWidth) seg.scrollLeft = s.offsetLeft - (seg.clientWidth - s.offsetWidth) / 2; };
  const _show = showView; showView = function(v){ _show(v); center(); };
  if(window.ResizeObserver) new ResizeObserver(center).observe(seg);
})();
