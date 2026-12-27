/* v35.js - Pin Generator v35: UX / UI (load it after v34.js; styles are in v35.css)
   - collapsible sidebar sections + a jump bar; the sidebar scrolls on its own and "Generate pins" is always visible
   - steps in the top bar (Images > Titles > Pins > Calendar) that show what to do next
   - toast messages (they were hidden at the bottom of the sidebar), also for the calendar status line
   - pin size slider, richer empty state, search box for the templates, light / dark switch
   - Ctrl+Enter = Generate pins; after generating the page scrolls to the pins when they are out of view */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };

  /* ---------- toasts ---------- */
  function toast(text) {
    text = String(text == null ? '' : text).trim(); if (!text) return;
    let box = $('pg-toasts');
    if (!box) { box = el('div'); box.id = 'pg-toasts'; box.setAttribute('aria-live', 'polite'); document.body.append(box); }
    [...box.children].forEach(c => { if (c.dataset.t === text) c.remove(); });
    const err = /could not|cannot|can't|problem|error|failed|refus|invalid|no free|already passed|in the past|not an image/i.test(text);
    const ok = /^(saved|added|loaded|restored|removed|imported|applied|best board|\d+ (pins?|images?|boards?|titles?))|saved to|scheduled|deleted/i.test(text);
    const t = el('div', 'pg-toast' + (err ? ' err' : ok ? ' ok' : '')); t.dataset.t = text; t.textContent = text;
    const close = () => { t.classList.add('out'); setTimeout(() => t.remove(), 260); };
    t.addEventListener('click', close); box.append(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(close, Math.min(10000, 3600 + text.length * 35));
  }
  if (typeof msg === 'function') { const _msg = msg; msg = function (t) { _msg(t); toast(t); }; }

  /* ---------- theme ---------- */
  const MOON = '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>';
  const SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const effTheme = () => document.documentElement.getAttribute('data-theme') || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  function setupTheme() {
    const s = get('pg_theme', ''); if (s === 'dark' || s === 'light') document.documentElement.setAttribute('data-theme', s);
    const b = el('button', 'pg-theme'); b.type = 'button';
    const paint = () => { const d = effTheme() === 'dark'; b.innerHTML = d ? SUN : MOON; b.title = d ? 'Switch to the light theme' : 'Switch to the dark theme'; b.setAttribute('aria-label', b.title); };
    b.addEventListener('click', () => { const n = effTheme() === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', n); put('pg_theme', n); paint(); });
    paint(); $('topnav').append(b);
  }

  /* ---------- sidebar: collapsible sections + jump bar + sticky Generate ---------- */
  const SHORT = ['Images', 'Titles', 'Size', 'Templates', 'Position', 'Font', 'Effect', 'Color', 'Domain'];
  const sections = [];
  function setupSidebar() {
    const card = document.querySelector('.grid > .card'), gen = $('gen'); if (!card || !gen) return;
    const bar = gen.parentElement; bar.classList.add('gen-bar');
    const info = $('pgInfo'); if (info) bar.append(info);
    gen.title = 'Generate pins (Ctrl+Enter)';
    const closed = get('pg_sections', {});
    [...card.querySelectorAll(':scope > label.h')].forEach((lab, i) => {
      const sect = el('section', 'pg-sect'), body = el('div', 'pg-body'), key = SHORT[i] || ('s' + i);
      lab.before(sect); sect.append(lab, body);
      let n = sect.nextSibling;
      while (n && !(n.nodeType === 1 && (n.matches('label.h') || n === bar))) { const nx = n.nextSibling; body.append(n); n = nx; }
      lab.setAttribute('role', 'button'); lab.tabIndex = 0;
      const apply = c => { sect.classList.toggle('is-collapsed', c); lab.setAttribute('aria-expanded', c ? 'false' : 'true'); };
      const toggle = () => { const c = !sect.classList.contains('is-collapsed'); apply(c); closed[key] = c; put('pg_sections', closed); };
      lab.addEventListener('click', e => { if (e.target.closest('a,input,select,button')) return; e.preventDefault(); toggle(); });
      lab.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
      apply(!!closed[key]);
      sections.push({ key, sect, lab, apply, set: c => { apply(c); closed[key] = c; put('pg_sections', closed); } });
    });
    const jump = el('div', 'pg-jump');
    sections.forEach(s => { const b = el('button'); b.type = 'button'; b.textContent = s.key; b.addEventListener('click', () => goTo(s.key)); jump.append(b); });
    const all = el('button', 'pg-all'); all.type = 'button';
    const label = () => { all.textContent = sections.every(s => s.sect.classList.contains('is-collapsed')) ? 'Expand all' : 'Collapse all'; };
    all.addEventListener('click', () => { const c = !sections.every(s => s.sect.classList.contains('is-collapsed')); sections.forEach(s => s.set(c)); label(); });
    card.addEventListener('click', () => setTimeout(label, 0)); label();
    jump.append(all); card.prepend(jump);
  }
  function goTo(key) {
    const s = sections.find(x => x.key === key); if (!s) return;
    if (s.sect.classList.contains('is-collapsed')) s.set(false);
    s.sect.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- steps in the top bar ---------- */
  let steps = [];
  function setupSteps() {
    const nav = $('topnav'), box = el('div', 'pg-steps');
    const defs = [
      ['Images', () => goTo('Images')],
      ['Titles', () => { goTo('Titles'); setTimeout(() => { const t = $('tinput'); if (t) t.focus({ preventScroll: true }); }, 350); }],
      ['Pins', () => { const g = $('gen'); if (g) g.click(); }],
      ['Calendar', () => { const c = $('calcard'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }]
    ];
    defs.forEach(([name, fn], i) => {
      if (i) box.append(el('span', 'pg-sep'));
      const b = el('button', 'pg-step', '<i>' + (i + 1) + '</i><span>' + name + '</span><small></small>'); b.type = 'button'; b.addEventListener('click', fn);
      b.title = i === 2 ? 'Generate pins (Ctrl+Enter)' : name; box.append(b); steps.push(b);
    });
    nav.insertBefore(box, $('imgCount'));
    updateSteps(); setInterval(updateSteps, 700);
  }
  function updateSteps() {
    let n = [0, 0, 0, 0];
    try { n = [imgs.length, titles.length, pins.length, (window.PinCal && PinCal._state) ? PinCal._state().entries.length : 0]; } catch (e) { /* ignore */ }
    let next = -1; for (let i = 0; i < 3; i++) if (!n[i]) { next = i; break; }
    steps.forEach((b, i) => {
      b.classList.toggle('done', n[i] > 0); b.classList.toggle('next', i === next);
      b.firstChild.textContent = n[i] > 0 ? '\u2713' : String(i + 1);
      b.lastChild.textContent = n[i] > 0 ? String(n[i]) : '';
    });
  }

  /* ---------- pins card: size slider, empty state ---------- */
  function setupPins() {
    const hdr = $('count').parentElement, out = $('out'), w = get('pg_pinw', 190);
    out.style.setProperty('--pinw', w + 'px');
    const z = el('label', 'pg-zoom', '<span>Size</span><input type="range" min="120" max="320" step="10" aria-label="Pin preview size">');
    const r = z.querySelector('input'); r.value = w;
    r.addEventListener('input', () => { out.style.setProperty('--pinw', r.value + 'px'); put('pg_pinw', +r.value); });
    hdr.insertBefore(z, $('calAll'));
    const rich = () => {
      const e = out.firstElementChild;
      if (!e || !e.classList.contains('empty') || e.dataset.pg || e.textContent.trim() !== 'Your pins will appear here.') return;
      e.dataset.pg = '1'; e.classList.add('pg-empty');
      e.innerHTML = '<svg viewBox="0 0 24 24"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M5 14l4-4 4 4 2-2 4 4"/><circle cx="14.5" cy="7" r="1.2"/></svg>' +
        '<h3>Your pins will appear here</h3><ol><li><b>Add images</b>: upload, WordPress post or Amazon</li><li><b>Add titles</b>: type and press Enter, or use the free AI</li><li><b>Generate pins</b> <kbd>Ctrl</kbd>+<kbd>Enter</kbd></li></ol><div><button type="button" class="btn">Generate pins</button></div>';
      e.querySelector('button').addEventListener('click', () => $('gen').click());
    };
    new MutationObserver(rich).observe(out, { childList: true }); rich();
    $('gen').addEventListener('click', () => setTimeout(() => {
      try { if (!pins.length) return; const c = out.closest('.card'), t = c.getBoundingClientRect().top; if (t < 0 || t > innerHeight * 0.6) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* ignore */ }
    }, 80));
  }

  /* ---------- templates: search box ---------- */
  function setupTplSearch() {
    const box = $('tplbox'); if (!box) return;
    const wrap = el('div', 'pg-tsearch'), inp = el('input'), info = el('span');
    inp.type = 'search'; inp.placeholder = 'Search designs by name (e.g. sticker, band, round)…'; inp.setAttribute('aria-label', 'Search designs');
    wrap.append(inp, info); box.before(wrap);
    const run = () => {
      const q = inp.value.trim().toLowerCase(), btns = box.querySelectorAll('button.opt'); let vis = 0;
      box.querySelectorAll('.pg-noresult').forEach(x => x.remove());
      btns.forEach(b => { const hit = !q || (b.title || '').toLowerCase().includes(q); b.style.display = hit ? '' : 'none'; if (hit) vis++; });
      info.textContent = q ? vis + ' of ' + btns.length : '';
      if (q && btns.length && !vis) box.append(el('div', 'pg-noresult', 'No design matches "' + q.replace(/[<>&]/g, '') + '" in this category and grid.'));
    };
    inp.addEventListener('input', run);
    inp.addEventListener('keydown', e => { if (e.key === 'Escape') { inp.value = ''; run(); } });
    if (typeof buildTemplates === 'function') { const _bt = buildTemplates; buildTemplates = function () { const r = _bt.apply(this, arguments); run(); return r; }; }
  }

  /* ---------- keyboard + calendar messages ---------- */
  function setupMisc() {
    window.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !document.querySelector('.ov:not([hidden])')) { e.preventDefault(); const g = $('gen'); if (g) g.click(); }
    });
    const watch = tries => {
      const s = $('calStatus');
      if (!s) { if (tries > 0) setTimeout(() => watch(tries - 1), 400); return; }
      new MutationObserver(() => toast(s.textContent)).observe(s, { childList: true, characterData: true, subtree: true });
    };
    watch(10);
  }

  function init() {
    try { setupTheme(); } catch (e) { console.warn('[v35] theme', e); }
    try { setupSidebar(); } catch (e) { console.warn('[v35] sidebar', e); }
    try { setupSteps(); } catch (e) { console.warn('[v35] steps', e); }
    try { setupPins(); } catch (e) { console.warn('[v35] pins', e); }
    try { setupTplSearch(); } catch (e) { console.warn('[v35] templates', e); }
    try { setupMisc(); } catch (e) { console.warn('[v35] misc', e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
