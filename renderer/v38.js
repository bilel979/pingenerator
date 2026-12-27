/* v38.js - Pin Generator v38: templates built to win impressions and clicks (put it in renderer/, load it LAST, after v37.js)
   1) SHORT HEADLINE ON THE IMAGE. The image shows a short hook ("+14 Front Porch Christmas Decor Ideas"), the long SEO title stays the Pinterest title.
      Shorter text = bigger letters in every template, readable at feed size.
   2) KEYWORD ACCENT. In designs with light text over photos, the keyword group ("Decor Ideas") is drawn in yellow.
   3) FEED READABILITY SCORE on every pin + a FEED PREVIEW window (your pins at the size people see them) + "Select weak pins" / "Auto-fix weak pins".
   4) PROVEN DESIGNS. A "Winners" category (the looks of your best pins) and a "Proven designs only" switch that hides thin-text / low-contrast designs
      (also for 1PG). Defaults: Winners category, proven only.
   5) DESIGN LOG. Every pin added to the calendar remembers its design; "Download design log" gives a CSV (template, grid, font, headline, feed score
      + empty Impressions / Saves / Clicks columns) to find out which designs really win. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const lsg = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const lss = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };
  const flag = (k, d) => lsg(k, d ? '1' : '0') !== '0';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ALLADJ = new Set(((window.PG37 && window.PG37.ALLADJ) || []).map(a => a.toLowerCase()));

  /* ================= 1. short headline ================= */
  const NUMRE = /^\+?\d+\+?$/;
  const STARTS = /^(to|that|for|you|you'll|your|anyone|everyone|worth|made|done|right|on|with|in|this|which|who|and|by|from|will|are|is|every|plus)$/i;
  const TAIL = /\s(you'll (love|adore|want|like)|you will (love|want)|to (copy|try|save|steal|recreate|admire|inspire you|save for later)|worth (saving|copying|trying|stealing)|done (right|well)|made (easy|simple)|styled right|cooked right|built (easy|right|well)|anyone can try|for every style|right now|everyone is pinning|that look (amazing|expensive))$/i;
  function hookOf(raw) {
    raw = String(raw || '').trim();
    const w = raw.split(/\s+/).filter(Boolean);
    if (w.length < 3) return raw;
    const s0 = NUMRE.test(w[0]) ? 1 : 0;
    let end = w.length;
    for (let i = Math.max(s0 + 1, 1); i < Math.min(w.length, s0 + 9); i++) {
      if (LIST_NOUN.test(w[i].replace(/[^a-z]/gi, ''))) {
        if (i === w.length - 1) break;
        if (STARTS.test(w[i + 1].replace(/[^a-z']/gi, ''))) { end = i + 1; break; }
      }
    }
    let r = w.slice(0, end);
    if (end === w.length) { let t = r.join(' '); for (let k = 0; k < 2; k++) t = t.replace(TAIL, ''); r = t.split(/\s+/).filter(Boolean); }
    if (r.length - s0 > 7 && ALLADJ.has(String(r[s0]).toLowerCase())) r.splice(s0, 1);
    return r.length >= 2 ? r.join(' ') : raw;
  }
  const _tok = tokenize;
  tokenize = function (raw) { return _tok(flag('pg_hook2', 0) ? hookOf(raw) : raw); };

  /* ================= 2. keyword accent ================= */
  const ACC_LAY = new Set(['collage', 'numbadge', 'fade', 'stack', 'headnum', 'sidepanel']);
  const wn = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  /* token indexes of the keyword: the keyword phrase of the full title (last 3 words of it); without a title, the last list word and the word before it */
  function keywordIdx(p) {
    const tk = p.tokens;
    try {
      if (p.raw) {
        const kw = String(aiKw(p.raw).kw || '').split(/\s+/).map(wn).filter(Boolean);
        if (kw.length) for (let s = 0; s + kw.length <= tk.length; s++) {
          if (kw.every((w, k) => wn(tk[s + k].t) === w)) { const n = Math.min(3, kw.length), r = []; for (let i = s + kw.length - n; i < s + kw.length; i++) r.push(i); return r; }
        }
      }
    } catch (e) { /* ignore */ }
    let j = -1; for (let i = tk.length - 1; i >= 1; i--) if (LIST_NOUN.test(String(tk[i].t).replace(/[^a-z]/gi, ''))) { j = i; break; }
    if (j < 0) return [];
    const r = [j]; if (j - 1 >= 1 && !NUMRE.test(tk[j - 1].t)) r.unshift(j - 1); return r;
  }
  function accentTokens(p, o) {
    const tk = p.tokens, t = o && o.t;
    if (!tk || tk.length < 3 || !t || !ACC_LAY.has(t.lay)) return null;
    if (lum(p.tcol || o.tcolor) <= 175) return null;
    if ((t.lay === 'sidepanel' || t.lay === 'headnum') && t.pal && lum(t.pal.a) > 170) return null;
    const idx = keywordIdx(p).filter(i => i >= 1 && !NUMRE.test(tk[i].t)), col = lsg('pg_accent_col', '#ffe14d'), done = [];
    idx.forEach(i => { if (!tk[i].c) { done.push([i, tk[i].c]); tk[i].c = col; } });
    return done.length ? () => done.forEach(([i, v]) => { if (tk[i]) tk[i].c = v; }) : null;
  }

  /* ================= 3. feed readability ================= */
  const FEED_W = 165;   /* a phone feed: two columns on a narrow screen */
  function feedScore(p) {
    const bs = p.boxes || []; if (!bs.length) return null;
    const sc = FEED_W / W; let tot = 0, sum = 0, tiny = 0;
    bs.forEach(b => { const fs = b.h / 1.12; sum += fs * b.w; tot += b.w; if (fs * sc < 9) tiny += b.w; });
    if (!tot) return null;
    const avg = sum / tot * sc, tinyShare = tiny / tot, words = bs.length, tb = titleBox(p), cov = tb ? tb.w * tb.h / (W * H) : 0, r = [];
    let s = 100;
    if (avg < 14) { s -= Math.min(55, (14 - avg) * 9); r.push('The headline is small in the feed (about ' + Math.round(avg) + ' px)'); }
    if (tinyShare > .3) { s -= 20; r.push('A lot of tiny text'); } else if (tinyShare > .12) s -= 8;
    if (words > 9) { s -= Math.min(20, (words - 9) * 4); r.push('Many words on the image (' + words + ')'); }
    if (cov < .14) { s -= 10; r.push('The headline covers little of the pin'); }
    return { s: Math.round(clamp(s, 5, 100)), px: Math.round(avg), r };
  }
  function badge(p) {
    const e = p.fbEl; if (!e) return; const f = p.feed;
    if (!f) { e.textContent = ''; e.className = 'fbadge'; return; }
    e.className = 'fbadge ' + (f.s >= 75 ? 'ok' : f.s >= 60 ? 'mid' : 'bad');
    e.textContent = 'Feed readability ' + f.s + (f.s >= 75 ? ' \u2713' : f.s < 60 ? ' \u26a0' : '');
    e.title = (f.r.length ? f.r.join('. ') + '.' : 'The headline is big and clear at feed size.') + ' (headline about ' + f.px + ' px in a phone feed, 165 px wide)';
  }
  const _draw = draw;
  draw = function (p, cv, oo) {
    let restore = null;
    try {
      if (p && p.tokens && flag('pg_accent', 1)) restore = accentTokens(p, oo || (p.ov ? Object.assign(cur(), p.ov) : cur()));
      return _draw.apply(this, arguments);
    } finally {
      if (restore) restore();
      if (p && p.cv && (!cv || cv === p.cv)) { p.feed = feedScore(p); badge(p); }
    }
  };
  const _addCard = addCard;
  addCard = function (p) {
    _addCard.apply(this, arguments);
    try {
      if (p.el && !p.fbEl) { const b = document.createElement('div'); b.className = 'fbadge'; p.fbEl = b; p.el.insertBefore(b, p.el.querySelector('.prow')); badge(p); }
    } catch (e) { /* ignore */ }
  };

  /* ================= 4. winners / proven designs ================= */
  const WEAK = new Set(['editorial', 'panel', 'masthead', 'chalk', 'filmstrip', 'notecard', 'tiles', 'roundphoto', 'scrap', 'arch', 'blob', 'numstamp', 'frame', 'whiteframe', 'oval', 'tapelines', 'circle', 'spot']);
  const WIN = new Set(['stack', 'numbadge', 'cloud', 'boxlines', 'bookend', 'headnum', 'numband', 'hotbars', 'plank']);
  TPLS.forEach(t => { t.weak = WEAK.has(t.lay); t.winner = !t.weak && !t.classic && (WIN.has(t.lay) || (t.lay === 'collage' && t.fx === 'sticker')); });
  window.PG_FILTER = t => tplCat === 'Classic' || !flag('pg_proven', 1) || !t.weak;

  /* ================= 5. design log ================= */
  const LOGK = 'pg_design_log';
  const getLog = () => { try { return JSON.parse(lsg(LOGK, '{}')); } catch (e) { return {}; } };
  function designOf(p) {
    const t = (p.ov && p.ov.t) || sel.t;
    return { tpl: t ? t.n : 'Plain ' + ((p.ov && p.ov.tpl) || sel.tpl), lay: t ? (t.lay || 'classic') : 'plain', cat: t ? (t.moment || t.cat || '') : '', grid: p.list.length,
      font: (FONTS[p.tfi != null ? p.tfi : sel.font] || {}).n || '', ratio: H === 1778 ? '9:16' : '2:3', head: tokensToText(p.tokens), feed: p.feed ? p.feed.s : '' };
  }
  if (window.PinCal && PinCal.add) {
    const _add = PinCal.add;
    PinCal.add = async function (list) {
      const st = PinCal._state(), todo = (list || []).filter(p => !(p.calId && st.entries.some(x => x.id === p.calId))), des = todo.map(designOf);
      const r = await _add.apply(PinCal, arguments);
      try {
        const log = getLog(); (r.ids || []).forEach((id, i) => { if (des[i]) log[id] = des[i]; });
        const ks = Object.keys(log); if (ks.length > 3000) ks.slice(0, ks.length - 3000).forEach(k => delete log[k]);
        lss(LOGK, JSON.stringify(log));
      } catch (e) { /* ignore */ }
      return r;
    };
  }
  const cell = v => { v = String(v == null ? '' : v).replace(/[\r\n]+/g, ' '); return /[",]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  async function exportLog() {
    if (!window.PinCal) return;
    const st = PinCal._state(), log = getLog(), list = st.entries.filter(e => e.domain === st.curSite).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    if (!list.length) { msg('There are no pins in the ' + st.curSite + ' calendar yet.'); return; }
    const head = ['Pin title', 'Link', 'Board', 'Publish date', 'Template', 'Layout', 'Category', 'Photos', 'Font', 'Size', 'Headline on image', 'Feed readability', 'Impressions', 'Saves', 'Outbound clicks'];
    const rows = [head].concat(list.map(e => { const d = log[e.id] || {}; return [e.title, e.link, e.board, (e.date || '') + (e.time ? ' ' + e.time : ''), d.tpl, d.lay, d.cat, d.grid, d.font, d.ratio, d.head, d.feed, '', '', '']; }));
    const text = rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n', name = 'pin-design-log-' + String(st.curSite).replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.csv';
    try {
      if (window.desktop && window.desktop.saveText) { const r = await window.desktop.saveText(name, text); msg(r.canceled ? 'Export cancelled.' : 'Design log saved to ' + r.path + '. Fill the Impressions / Saves / Clicks columns from Pinterest analytics to see which designs win.'); }
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name; a.click(); msg('Saved ' + name); }
    } catch (e) { msg('Could not save: ' + ((e && e.message) || e)); }
  }

  /* ================= UI ================= */
  const st = document.createElement('style');
  st.textContent =
    '.fbadge{font-size:11px;font-weight:700;border-radius:999px;padding:2px 10px;align-self:flex-start;line-height:1.5}.fbadge:empty{display:none}' +
    '.fbadge.ok{background:color-mix(in srgb,#22a06b 16%,transparent);color:#157a50}.fbadge.mid{background:color-mix(in srgb,#f5a623 18%,transparent);color:#8a5a00}.fbadge.bad{background:color-mix(in srgb,#d93025 14%,transparent);color:#c0281d}' +
    '.pg38chk{display:flex;gap:7px;align-items:flex-start;font-size:13px;margin:6px 0;cursor:pointer}.pg38chk input{width:16px;height:16px;margin:2px 0 0;accent-color:var(--accent);flex:0 0 auto}' +
    '.pg38chk small{display:block;color:var(--muted);font-weight:400;font-size:12px}' +
    '#feedGrid{column-width:var(--fw,180px);column-gap:12px;overflow:auto;max-height:68vh;padding:2px}' +
    '.feeditem{break-inside:avoid;margin:0 0 12px;display:flex;flex-direction:column;gap:4px}.feeditem canvas{border-radius:14px;display:block;box-shadow:0 1px 4px rgba(0,0,0,.25)}';
  document.head.append(st);

  function check(id, key, def, title, sub, onChange) {
    const l = document.createElement('label'); l.className = 'pg38chk';
    const c = document.createElement('input'); c.type = 'checkbox'; c.id = id; c.checked = flag(key, def);
    const s = document.createElement('span'); s.innerHTML = '<b>' + title + '</b><small>' + sub + '</small>';
    c.addEventListener('change', () => { lss(key, c.checked ? '1' : '0'); onChange && onChange(c.checked); });
    l.append(c, s); return l;
  }
  const rebuildTpl = () => { buildTplCats(); buildTplGrids(); buildTemplates(); };

  /* feed preview window */
  const ov = document.createElement('div'); ov.className = 'ov'; ov.id = 'feed'; ov.hidden = true;
  ov.innerHTML = '<div class="wpbox" style="width:min(1100px,100%)"><div class="row"><h3>Feed preview</h3><button class="btn sec" id="feedClose" style="flex:0 0 auto;padding:6px 14px" type="button">Close</button></div>' +
    '<div class="hint" style="margin:0">Your pins at the size people see them in the Pinterest feed. Can you still read the headline? Pins under 60 are flagged.</div>' +
    '<div class="row"><label style="flex:0 0 auto;font-size:13px;font-weight:600">Size <input type="range" id="feedW" min="120" max="260" step="10" value="180" style="width:140px;vertical-align:middle"></label>' +
    '<button class="btn sec" id="feedSel" style="padding:8px" type="button">Select weak pins</button><button class="btn" id="feedFix" style="padding:8px" type="button">Auto-fix weak pins</button></div>' +
    '<div id="feedGrid"></div></div>';
  document.body.append(ov);
  const weakPins = () => pins.filter(p => p.feed && p.feed.s < 60);
  function paintFeed() {
    flushDraw();
    const fw = +$('feedW').value, g = $('feedGrid'), dpr = Math.min(2, window.devicePixelRatio || 1);
    g.style.setProperty('--fw', fw + 'px'); g.innerHTML = '';
    pins.forEach(p => {
      const d = document.createElement('div'); d.className = 'feeditem';
      const c = document.createElement('canvas'), h = Math.round(fw * p.cv.height / p.cv.width);
      c.width = Math.round(fw * dpr); c.height = Math.round(h * dpr); c.style.cssText = 'width:' + fw + 'px;height:' + h + 'px';
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(p.cv, 0, 0, c.width, c.height);
      const b = document.createElement('div'); b.className = 'fbadge'; d.append(c, b); g.append(d);
      const f = p.feed; if (f) { b.className = 'fbadge ' + (f.s >= 75 ? 'ok' : f.s >= 60 ? 'mid' : 'bad'); b.textContent = 'Readability ' + f.s; b.title = f.r.join('. '); }
    });
    if (!pins.length) g.textContent = 'Generate some pins first.';
  }
  function openFeed() { ov.hidden = false; paintFeed(); }
  $('feedClose').onclick = () => { ov.hidden = true; };
  ov.addEventListener('mousedown', e => { if (e.target === ov) ov.hidden = true; });
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) ov.hidden = true; });
  $('feedW').addEventListener('input', paintFeed);
  $('feedSel').onclick = () => {
    const w = weakPins(); pins.forEach(p => setSel(p, w.includes(p))); updateScope();
    ov.hidden = true; msg(w.length ? w.length + ' weak pin' + (w.length === 1 ? '' : 's') + ' selected. Now click a design in "Pin templates" to restyle only those.' : 'No weak pins: every pin scores 60 or more.');
  };
  $('feedFix').onclick = () => {
    const w = weakPins(); if (!w.length) { msg('No weak pins: every pin scores 60 or more.'); return; }
    let fixed = 0;
    w.forEach(p => { for (let a = 0; a < 6; a++) { const t = pgPick(p.list.length); if (!t) break; applyTplPin(p, t); if (p.feed && p.feed.s >= 60) { fixed++; break; } } });
    msg('Restyled ' + w.length + ' weak pin' + (w.length === 1 ? '' : 's') + ' with proven designs: ' + fixed + ' now read well in the feed.'); paintFeed();
  };

  function init() {
    try {
      const ai = $('aiBtn').parentElement, box = document.createElement('div'); box.style.marginTop = '8px';
      box.append(
        check('pgHook', 'pg_hook2', 0, 'Short headline on the image', 'Off (default): the image shows the full title, as in v37. On: only a short hook ("+14 Front Porch Christmas Decor Ideas"); the full title stays the Pinterest title. Applies to new pins and to "Reset all" in the editor.'),
        check('pgAccent', 'pg_accent', 1, 'Highlight the keyword', 'The keyword of the title (last words of it) gets its own color, in designs with light text over photos.', () => redrawAll()));
      const col = document.createElement('input'); col.type = 'color'; col.id = 'pgAccentCol'; col.value = lsg('pg_accent_col', '#ffe14d'); col.title = 'Highlight color'; col.style.cssText = 'width:56px;height:28px;margin:0 0 4px 23px;padding:1px';
      col.addEventListener('input', () => { lss('pg_accent_col', col.value); redrawAll(); }); box.append(col);
      ai.after(box);
    } catch (e) { console.warn('[v38] titles', e); }
    try {
      const t = $('tplscope') || $('tplcats');
      t.before(check('pgProven', 'pg_proven', 1, 'Proven designs only', 'Hides thin-text and low-contrast designs (editorial, panels, masthead, chalkboard, film strip, scrapbook ...). Also used by 1PG.', rebuildTpl));
    } catch (e) { console.warn('[v38] templates', e); }
    try {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sec'; b.id = 'pgFeed'; b.style.flex = '0 0 auto'; b.textContent = 'Feed preview';
      b.title = 'See your pins at the size people see them in the Pinterest feed'; $('calAll').before(b); b.onclick = openFeed;
    } catch (e) { console.warn('[v38] feed', e); }
    try {
      const anchor = $('calCsv'); if (anchor) { const b = document.createElement('button'); b.type = 'button'; b.className = 'cal-btn'; b.id = 'calLog'; b.textContent = 'Download design log';
        b.title = 'CSV with the design of every pin (template, grid, font, headline, readability) and empty Impressions / Saves / Clicks columns'; b.onclick = exportLog; anchor.parentElement.insertBefore(b, $('calDelExp') || null); }
    } catch (e) { console.warn('[v38] log', e); }
    try { tplCat = 'Winners'; rebuildTpl(); } catch (e) { console.warn('[v38] winners', e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.PG38 = { hookOf, feedScore };
})();
