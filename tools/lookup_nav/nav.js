(function(){
  'use strict';
  if (document.getElementById('bn-bar')) return;
  const GROUPS = [
    ['ref',   'Pricing & Reference', ['pricing','xref','weight','kblends','lookup']],
    ['sales', 'Sales',               ['prospects','prospect','callreports','followups','email']],
    ['mkt',   'Market',              ['market','intel','priceletters']],
    ['ops',   'Operations',          ['tanks','hazmat','waste']]
  ];
  const SHORT = {market:'Recap',callreports:'Calls',prospects:'Prospects',prospect:'Prospecting',followups:'Follow-ups',pricing:'Pricing',xref:'Cross-Ref',weight:'Weight',kblends:'K-Blends',lookup:'Research',email:'Email',intel:'Intel',priceletters:'Letters',tanks:'Bulk',hazmat:'Hazmat',waste:'Waste'};
  const FAV_KEY = 'barsol-nav-favs';
  let favs = null;
  try{ favs = JSON.parse(localStorage.getItem(FAV_KEY) || 'null'); }catch(e){}
  if (!Array.isArray(favs)) favs = ['prospects','callreports','market','pricing','xref'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const HOME_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>';
  const MENU_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  const DOT_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4"/></svg>';
  function keys(){ return Array.from(document.querySelectorAll('header.topbar nav .navbtn[data-nav]')).map(b => b.dataset.nav).filter(k => k !== 'home' && views[k]); }
  const label = k => { if (k === 'home') return 'Home'; const b = document.querySelector('header.topbar nav .navbtn[data-nav="' + k + '"]'); return b ? b.textContent.trim() : k; };
  const icon = k => { if (k === 'home') return HOME_SVG; const s = document.querySelector('.tool-card[data-nav="' + k + '"] .icon svg'); return s ? s.outerHTML : DOT_SVG; };
  const grp = k => { if (k === 'home') return 'home'; const g = GROUPS.find(x => x[2].includes(k)); return g ? g[0] : 'other'; };
  const title = k => { if (k === 'home') return 'Home'; const h = document.querySelector('.tool-card[data-nav="' + k + '"] h3:not(.hl-short)'); return h ? h.textContent.trim() : label(k); };   // the full card title
  const current = () => { const e = Object.entries(views).find(([k, id]) => { const el = document.getElementById(id); return el && !el.classList.contains('hidden'); }); return e ? e[0] : 'home'; };
  function go(k){ document.body.classList.remove('bn-open'); try{ goTo(k); }catch(e){} }

  function listHTML(cur){
    const ks = keys();
    const row = (k, g) => `<div class="bn-row bn-g-${g}${cur === k ? ' on' : ''}" role="button" tabindex="0" data-go="${k}"${cur === k ? ' aria-current="page"' : ''}><span class="chip">${icon(k)}</span><span class="nm">${esc(label(k))}</span>` +
      `<button type="button" class="bn-star${favs.includes(k) ? ' on' : ''}" data-star="${k}" aria-pressed="${favs.includes(k)}" aria-label="${favs.includes(k) ? 'Remove from' : 'Add to'} the bottom bar: ${esc(label(k))}">${favs.includes(k) ? '★' : '☆'}</button></div>`;
    let html = `<div class="bn-row bn-g-home${cur === 'home' ? ' on' : ''}" role="button" tabindex="0" data-go="home" style="margin-top:6px"><span class="chip">${HOME_SVG}</span><span class="nm">Home</span></div>`;
    const fk = favs.filter(k => ks.includes(k));
    const favRow = (k, i) => `<div class="bn-row bn-g-${grp(k)}${cur === k ? ' on' : ''}" role="button" tabindex="0" data-go="${k}"${cur === k ? ' aria-current="page"' : ''}><span class="chip">${icon(k)}</span><span class="nm">${esc(label(k))}</span>` +
      `<button type="button" class="bn-mv" data-mv="${k}" data-dir="-1"${i === 0 ? ' disabled' : ''} aria-label="Move ${esc(label(k))} earlier">&#9650;</button><button type="button" class="bn-mv" data-mv="${k}" data-dir="1"${i === fk.length - 1 ? ' disabled' : ''} aria-label="Move ${esc(label(k))} later">&#9660;</button>` +
      `<button type="button" class="bn-star on" data-star="${k}" aria-pressed="true" aria-label="Remove from the favorites: ${esc(label(k))}">&#9733;</button></div>`;
    if (fk.length) html += `<div class="bn-gh bn-g-fav">Favorites</div>` + fk.map(favRow).join('');
    GROUPS.forEach(([g, name, list]) => { const mine = list.filter(k => ks.includes(k) && !favs.includes(k)); if (!mine.length) return; html += `<div class="bn-gh bn-g-${g}">${esc(name)}</div>` + mine.map(k => row(k, g)).join(''); });
    const other = ks.filter(k => grp(k) === 'other' && !favs.includes(k));
    if (other.length) html += `<div class="bn-gh bn-g-other">Other</div>` + other.map(k => row(k, 'other')).join('');
    return html + `<div class="bn-hint">★ makes a tool a favorite (up to five) on the bottom bar and top row. ▲▼ reorders them; you can also press and hold a favorite on the bar, then drag it.</div>`;
  }
  const mark = document.querySelector('header.topbar .mark');
  const head = (title, close) => `<div class="bn-head">${mark ? '<span class="mark" style="width:28px;height:28px;border-radius:8px;flex:none">' + mark.innerHTML + '</span>' : ''}<span>${title}</span>${close ? '<button type="button" class="bn-x" data-close="1" aria-label="Close">&times;</button>' : ''}</div>`;

  const bar = document.createElement('nav'); bar.id = 'bn-bar'; bar.setAttribute('aria-label', 'Main');
  const scrim = document.createElement('div'); scrim.id = 'bn-scrim'; scrim.dataset.close = '1';
  const drawer = document.createElement('aside'); drawer.id = 'bn-drawer'; drawer.setAttribute('aria-label', 'All tools');
  const side = document.createElement('aside'); side.id = 'bn-side'; side.setAttribute('aria-label', 'All tools');
  document.body.append(bar, scrim, drawer, side);
  const hdr = document.querySelector('header.topbar'), navEl = hdr && hdr.querySelector('nav');
  const pill = document.createElement('span'); pill.id = 'nav-here'; if (hdr) hdr.insertBefore(pill, navEl || null);
  const menu = document.createElement('button'); menu.id = 'bn-menu'; menu.type = 'button'; menu.dataset.all = '1'; menu.setAttribute('aria-label', 'All tools'); menu.innerHTML = MENU_SVG; if (hdr) hdr.insertBefore(menu, hdr.firstChild);   // phone: the logo spot becomes the menu button
  const top = document.createElement('nav'); top.id = 'nav-top'; top.setAttribute('aria-label', 'Favorites'); if (hdr) hdr.insertBefore(top, pill);

  function groupHome(){
    const grid = document.querySelector('#view-home > .tool-grid'); if (!grid || grid.dataset.grouped) return;
    const cards = {}; grid.querySelectorAll('.tool-card[data-nav]').forEach(c => { cards[c.dataset.nav] = c; });
    const host = document.createElement('div'); host.className = 'home-groups';
    const make = (g, name, list) => {
      const mine = list.filter(k => cards[k]); if (!mine.length) return;
      const sec = document.createElement('section'); sec.className = 'home-group bn-g-' + g;
      sec.innerHTML = '<h2 class="home-gh">' + esc(name) + '<small>' + mine.length + '</small></h2>';
      const gr = document.createElement('div'); gr.className = 'tool-grid';
      mine.forEach(k => { cards[k].classList.add('bn-g-' + g); gr.appendChild(cards[k]); delete cards[k]; });
      sec.appendChild(gr); host.appendChild(sec);
    };
    GROUPS.forEach(([g, name, list]) => make(g, name, list));
    make('other', 'Other', Object.keys(cards));
    grid.parentNode.insertBefore(host, grid); grid.style.display = 'none'; grid.dataset.grouped = '1';
  }
  groupHome();
  // computer top row: the most recently opened tool that is not a favorite stays there until another one replaces it
  const EX_KEY = 'barsol-nav-extra';
  let extra = 'home'; try{ extra = localStorage.getItem(EX_KEY) || 'home'; }catch(e){}   // the sixth button starts as Home
  // always two stacked lines for a title with more than one word, split as evenly as possible
  const stack = t => { const w = String(t).split(' ').filter(Boolean); if (w.length < 2) return esc(t);
    let best = 1, diff = 1e9; for (let i = 1; i < w.length; i++){ const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < diff){ diff = d; best = i; } }
    return esc(w.slice(0, best).join(' ')) + '<br>' + esc(w.slice(best).join(' ')); };
  function render(){
    const cur = current(), ks = keys();
    const bk = favs.filter(k => ks.includes(k)).slice(0, 5);
    if (cur !== 'home' && !favs.includes(cur) && ks.includes(cur) && extra !== cur){ extra = cur; try{ localStorage.setItem(EX_KEY, cur); }catch(e){} }
    // far left on phone and computer: the last non-favorite tool you used, or Home until you have used one
    const ex = (extra && extra !== 'home' && !favs.includes(extra) && ks.includes(extra)) ? extra : 'home';
    const tk = [ex].concat(bk);
    const btn = (k, lbl) => `<button type="button" class="bn-g-${grp(k)}${favs.includes(k) ? ' fav' : ''}${cur === k ? ' on' : ''}" data-go="${k}" aria-label="${esc(label(k))}"${cur === k ? ' aria-current="page"' : ''}><span class="ic">${icon(k)}</span><span class="lb">${lbl}</span>${favs.includes(k) ? '<i class="fv" aria-hidden="true">★</i>' : ''}</button>`;
    bar.innerHTML = tk.map(k => btn(k, esc(title(k)))).join('');
    bar.style.gridTemplateColumns = 'repeat(' + tk.length + ',1fr)';
    top.innerHTML = tk.map(k => btn(k, stack(title(k)))).join('');
    drawer.innerHTML = head('All tools', true) + '<div class="bn-list">' + listHTML(cur) + '</div>';
    side.innerHTML = '<div class="bn-list" style="padding-top:12px">' + listHTML(cur) + '</div>';
    pill.className = 'bn-g-' + grp(cur); pill.style.display = cur === 'home' ? 'none' : '';
    pill.innerHTML = '<i></i>' + esc(label(cur));
    try{ if (typeof setHdrH === 'function') setHdrH(); }catch(e){}
    fitBar(); fitTop();
  }
  // Every bottom button shows its full card title. One font size for all buttons: shrink until the longest title fits in two lines.
  function fitBar(){
    const lbs = Array.from(bar.querySelectorAll('.lb')); if (!lbs.length || !bar.offsetWidth) return;
    const apply = f => lbs.forEach(l => { l.style.fontSize = f + 'px'; });
    const bad = () => lbs.some(l => l.scrollWidth > l.clientWidth + 1 || l.getBoundingClientRect().height > parseFloat(getComputedStyle(l).lineHeight) * 2.3);
    let f = 10.5; apply(f);
    while (bad() && f > 7) { f -= 0.5; apply(f); }
  }
  // computer: same idea for the top row. One font size for all; labels stack to two lines and shrink only as far as needed.
  function fitTop(){
    const lbs = Array.from(top.querySelectorAll('.lb')); if (!lbs.length || !top.offsetWidth) return;
    const apply = f => lbs.forEach(l => { l.style.fontSize = f + 'px'; });
    const bad = () => top.scrollWidth > top.clientWidth + 1;
    let f = 13.5; apply(f);
    while (bad() && f > 9) { f -= 0.5; apply(f); }
  }
  window.addEventListener('resize', () => { fitBar(); fitTop(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitBar(); fitTop(); });
  // press and hold a favorite on the bar / top row, then drag it left or right to reorder
  let dr = null, dragMoved = false;
  const dragBtn = ev => ev.target.closest && ev.target.closest('#bn-bar button.fav, #nav-top button.fav');
  document.addEventListener('pointerdown', ev => {
    const b = dragBtn(ev); if (!b || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    dr = {b, host: b.parentElement, x: ev.clientX, y: ev.clientY, on: false};
    dr.timer = setTimeout(() => { if (dr){ dr.on = true; dr.b.classList.add('dragging'); try{ if (navigator.vibrate) navigator.vibrate(15); }catch(e){} } }, 350);
  });
  document.addEventListener('pointermove', ev => {
    if (!dr) return;
    if (!dr.on){ if (Math.hypot(ev.clientX - dr.x, ev.clientY - dr.y) > 8){ clearTimeout(dr.timer); dr = null; } return; }
    ev.preventDefault();
    const btns = Array.from(dr.host.querySelectorAll('button.fav'));
    const over = btns.find(x => { const r = x.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right; });
    if (over && over !== dr.b){ if (btns.indexOf(dr.b) < btns.indexOf(over)) over.after(dr.b); else over.before(dr.b); dragMoved = true; }
  }, {passive: false});
  const dragEnd = () => {
    if (!dr) return; clearTimeout(dr.timer);
    if (dr.on){
      dr.b.classList.remove('dragging');
      if (dragMoved){ const order = Array.from(dr.host.querySelectorAll('button.fav')).map(x => x.dataset.go); favs = order.concat(favs.filter(k => !order.includes(k))); try{ localStorage.setItem(FAV_KEY, JSON.stringify(favs)); }catch(e){} }
      setTimeout(() => { dragMoved = false; }, 350);   // swallow the click that follows a drag
      dr = null; render(); return;
    }
    dr = null;
  };
  document.addEventListener('pointerup', dragEnd); document.addEventListener('pointercancel', dragEnd);
  document.addEventListener('contextmenu', ev => { if (dragBtn(ev)) ev.preventDefault(); });
  document.addEventListener('click', ev => {
    const t = ev.target; if (!t.closest) return;
    const mv = t.closest('[data-mv]');
    if (mv){ ev.stopPropagation(); if (mv.disabled) return; const k = mv.dataset.mv, d = +mv.dataset.dir, vis = favs.filter(x => keys().includes(x)), i = vis.indexOf(k), j = i + d;
      if (i >= 0 && j >= 0 && j < vis.length){ const a = favs.indexOf(vis[i]), b = favs.indexOf(vis[j]); const tmp = favs[a]; favs[a] = favs[b]; favs[b] = tmp; try{ localStorage.setItem(FAV_KEY, JSON.stringify(favs)); }catch(e){} render(); } return; }
    if (dragMoved){ ev.preventDefault(); ev.stopPropagation(); return; }
    const star = t.closest('[data-star]');
    if (star){ ev.stopPropagation(); const k = star.dataset.star, i = favs.indexOf(k); if (i >= 0) favs.splice(i, 1); else { favs.push(k); while (favs.length > 5) favs.shift(); } try{ localStorage.setItem(FAV_KEY, JSON.stringify(favs)); }catch(e){} render(); return; }
    if (t.closest('[data-all]')){ document.body.classList.toggle('bn-open'); render(); return; }
    if (t.closest('[data-close]')){ document.body.classList.remove('bn-open'); render(); return; }
    const g = t.closest('#bn-bar [data-go], #nav-top [data-go], #bn-drawer [data-go], #bn-side [data-go]');
    if (g){ go(g.dataset.go); }
  });
  document.addEventListener('keydown', ev => {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('.bn-row[data-go]')){ ev.preventDefault(); go(ev.target.dataset.go); }
    if (ev.key === 'Escape' && document.body.classList.contains('bn-open')){ document.body.classList.remove('bn-open'); render(); }
  });
  const mo = new MutationObserver(() => render());
  Object.values(views).forEach(id => { const el = document.getElementById(id); if (el) mo.observe(el, {attributes: true, attributeFilter: ['class']}); });
  render();
})();
