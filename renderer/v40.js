/* v40.js - Pin Generator v40: clear typography and colors on every screen (phone, tablet, PC). Load it LAST, after v38.js.
   The pin is an image, so "every screen" means: the text must stay readable when Pinterest shows it small. v40 looks at what is really behind every word and fixes it:
   1) AUTO CLARITY  The pin is drawn once without text; the real colors behind every word and behind the domain are measured (WCAG contrast, 3:1 for big bold text).
      A word that is hard to read gets an outline in the opposite color; when most of the title sits on a busy or same-color photo a soft shade goes behind the whole title;
      a domain that is hard to read gets a better color + shadow. Your own choices win: words that already have an outline or a highlight are left alone, a domain color you picked stays.
   2) AUTO SIZE     When the headline would be smaller than about 14 px in a phone feed (17 px for script / handwriting fonts, 15 px for light serifs) it is enlarged up to +35%,
      only when the result still fits inside the pin.
   3) PHOTO POP     A slight boost of saturation and contrast on the photos so colors stay alive on small bright phone screens.
   4) PHONE / TABLET / PC presets in the Feed preview window (165 / 200 / 236 px wide).
   Nothing is saved inside your pins: the fixes are computed from the picture each time (and again before saving, in full resolution), so editing a pin never leaves stale fixes. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const lsg = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const lss = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };
  const flag = (k, d) => lsg(k, d ? '1' : '0') !== '0';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clarityOn = () => flag('pg_clarity', 1), sizeOn = () => flag('pg_autosize', 1), popOn = () => flag('pg_pop', 1);

  /* ---------- color math ---------- */
  const LUT = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; LUT[i] = c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
  const relY = (r, g, b) => .2126 * LUT[r] + .7152 * LUT[g] + .0722 * LUT[b];
  const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  function hexY(h) {
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(h || '').trim()); if (!m) return null;
    let s = m[1]; if (s.length === 3) s = s.split('').map(x => x + x).join('');
    const n = parseInt(s, 16); return relY(n >> 16 & 255, n >> 8 & 255, n & 255);
  }

  /* ---------- state shared by the wrappers ---------- */
  let NOTEXT = false, ANALYZING = false, REC = [], DREC = null, boostNow = 1, active = null, wordN = 0, scrimDone = false, dummy = null;
  const dummyCtx = () => dummy || (dummy = document.createElement('canvas').getContext('2d'));

  /* text is not drawn while the picture is analysed: the words are only recorded */
  const _dwf = drawWordFx;
  drawWordFx = function (c, text, x, base, fs, color, fx, k) {
    if (NOTEXT) { try { REC.push({ x, base, fs, color, fx, w: c.measureText(text).width }); } catch (e) { /* ignore */ } return; }
    if (active && active.words) {
      const patch = active.words[wordN]; wordN++;
      if (patch) { fx = cloneFx(fx); fx.ol = Object.assign({}, fx.ol, { on: true, color: patch.col, v: patch.v }); }
    }
    return _dwf.call(this, c, text, x, base, fs, color, fx, k);
  };
  const _dd = drawDomain;
  drawDomain = function (c, text, color, bg, df, p, T) {
    if (NOTEXT) { _dd.call(this, dummyCtx(), text, color, bg, df, p, T); DREC = { color, bg, tab: !!(!bg && T && T.dtab), dbox: p.dbox, user: p.dcol != null }; return; }
    if (active && active.dom) { if (active.dom.col && p.dcol == null) color = active.dom.col; T = Object.assign({}, T || {}, { dsh: true }); }
    return _dd.call(this, c, text, color, bg, df, p, T);
  };
  /* a soft shade behind the whole title (drawn once, just before the first line of text) */
  const _dr = drawRich;
  drawRich = function (c, r, p, topY, color, cx, al) {
    if (active && active.scrim && !scrimDone && !NOTEXT && r && r.lines && r.lines.length) {
      scrimDone = true;
      let mw = 0, hh = 0; r.lines.forEach(l => { mw = Math.max(mw, l.w); hh += l.h; });
      const mid = (cx == null ? W / 2 : cx) + (al === 'left' ? mw / 2 : al === 'right' ? -mw / 2 : 0) + p.tx, y = topY + p.ty;
      c.save(); try { c.filter = 'blur(26px)'; } catch (e) { /* ignore */ }
      c.fillStyle = active.scrim.dark ? 'rgba(0,0,0,.46)' : 'rgba(255,255,255,.6)';
      c.fillRect(mid - mw / 2 - 46, y - 34, mw + 92, hh + 68); c.restore();
    }
    return _dr.apply(this, arguments);
  };
  /* photo pop */
  const _cover = cover;
  cover = function (c, im, x, y, w, h) {
    if (!popOn()) return _cover.apply(this, arguments);
    const f = c.filter; try { c.filter = 'saturate(1.12) contrast(1.05)'; } catch (e) { /* ignore */ }
    try { return _cover.apply(this, arguments); } finally { try { c.filter = f; } catch (e) { /* ignore */ } }
  };

  /* ---------- the draw wrapper: applies the fixes of a pin ---------- */
  const _draw = draw;
  draw = function (p, cv, oo) {
    const isCard = !!(p && p.cv && (!cv || cv === p.cv)), pa = active, pw = wordN, ps = scrimDone, pts = p && p.ts;
    let boost = 1;
    if (p && p.cv) {
      if (ANALYZING) { active = null; boost = boostNow; }
      else { active = (p.leg && (clarityOn() || sizeOn())) ? p.leg : null; boost = (active && active.f) || 1; }
    } else active = null;
    wordN = 0; scrimDone = false;
    if (boost !== 1 && p) p.ts = (p.ts || 1) * boost;
    try { return _draw.apply(this, arguments); }
    finally {
      if (boost !== 1 && p) p.ts = pts;
      active = pa; wordN = pw; scrimDone = ps;
      if (isCard && !ANALYZING) schedule(p);
    }
  };

  /* ---------- analysis ---------- */
  let scr = null, sm = null;
  function scratch() { if (!scr) { scr = document.createElement('canvas'); sm = document.createElement('canvas'); } if (scr.width !== W || scr.height !== H) { scr.width = W; scr.height = H; } return scr; }
  function sampleY(rx, ry, rw, rh) {
    const x0 = clamp(Math.floor(rx), 0, W - 2), y0 = clamp(Math.floor(ry), 0, H - 2), w = clamp(Math.ceil(rw), 2, W - x0), h = clamp(Math.ceil(rh), 2, H - y0);
    const sw = Math.min(48, w), sh = Math.min(16, h); sm.width = sw; sm.height = sh;
    const sx = sm.getContext('2d', { willReadFrequently: true }); sx.clearRect(0, 0, sw, sh); sx.drawImage(scr, x0, y0, w, h, 0, 0, sw, sh);
    const d = sx.getImageData(0, 0, sw, sh).data, out = [];
    for (let i = 0; i < d.length; i += 4) out.push(relY(d[i], d[i + 1], d[i + 2]));
    return out;
  }
  const poorShare = (ty, ys) => ys.length ? ys.filter(v => ratio(ty, v) < 3).length / ys.length : 0;
  function targetPx(p) {
    const f = FONTS[p.tfi != null ? p.tfi : sel.font] || {}, t = String(f.t || '');
    if (/Script|Handwriting/.test(t)) return 17;
    if (/Serif/.test(t) && !/Bold/.test(t)) return 15;
    return 14;
  }
  function analyze(p, quiet) {
    p.legT = 0;
    if (!p.cv || !pins.includes(p) || !p.tokens || !p.tokens.length) return;
    const c1 = clarityOn(), c2 = sizeOn();
    if (!c1 && !c2) { if (p.leg) { p.leg = null; if (!quiet) draw(p); } return; }
    const o = p.ov ? Object.assign(cur(), p.ov) : cur(), cvs = scratch(), F = window.PG38 && window.PG38.feedScore;
    const run = b => { ANALYZING = true; NOTEXT = true; boostNow = b; REC = []; DREC = null; try { draw(p, cvs, o); } finally { ANALYZING = false; NOTEXT = false; } };
    let f = 1, leg = null;
    try {
      run(1);
      if (c2 && F) {
        const s0 = F(p), target = targetPx(p);
        if (s0 && s0.px < target * .93) {
          const f1 = clamp(target / s0.px, 1, 1.35); run(f1);
          const tb = titleBox(p), s1 = F(p);
          if (tb && tb.x >= 6 && tb.x + tb.w <= W - 6 && tb.y >= 4 && tb.y + tb.h <= H * .78 && s1 && s1.px > s0.px) f = f1; else run(1);
        }
      }
      const words = {}; let scrim = null, dom = null;
      if (c1) {
        let tot = 0, poor = 0, light = 0, nW = 0;
        REC.forEach((rec, n) => {
          const fx = rec.fx, ty = hexY(rec.color);
          if (ty == null || (fx && (fx.hl.on || fx.gr.on || fx.ol.on || fx.ho.on))) return;
          const ys = sampleY(rec.x - 6, rec.base - rec.fs * .82, rec.w + 12, rec.fs * 1), ps = poorShare(ty, ys);
          tot += rec.w; poor += ps * rec.w; nW++; if (ty > .4) light += rec.w;
          if (ps > .28) words[n] = { col: ty > .4 ? '#0d0d0d' : '#ffffff', v: clamp(Math.round(rec.fs * .055), 4, 14) };
        });
        if (nW >= 2 && tot && poor / tot > .5) scrim = { dark: light / tot > .5 };
        if (DREC && !DREC.bg && !DREC.tab && DREC.dbox) {
          const ty = hexY(DREC.color), b = DREC.dbox;
          if (ty != null) {
            const ys = sampleY(b.x - 10, b.y - 4, b.w + 20, b.h + 8);
            if (poorShare(ty, ys) > .3) { const m = ys.reduce((a, v) => a + v, 0) / ys.length; dom = { col: ratio(1, m) >= ratio(.0056, m) ? '#ffffff' : '#111111' }; }
          }
        }
      }
      if (f !== 1 || Object.keys(words).length || scrim || dom) leg = { f: +f.toFixed(3), words, scrim, dom };
    } catch (e) { console.warn('[v40] analysis', e); ANALYZING = false; NOTEXT = false; return; }
    const sig = JSON.stringify(leg);
    if (sig !== JSON.stringify(p.leg || null)) { p.leg = leg; if (!quiet) draw(p); }
  }
  function schedule(p) {
    if (!p || !p.cv || (!clarityOn() && !sizeOn() && !p.leg)) return;
    clearTimeout(p.legT); p.legT = setTimeout(() => analyze(p), 160);
  }
  /* a pin that is saved / added to the calendar is analysed first, so the saved picture has the fixes */
  const _blobOf = blobOf;
  blobOf = function (cv) {
    try { const p = pins.find(x => x.cv === cv); if (p && p.legT) { clearTimeout(p.legT); p.legT = 0; analyze(p, true); } } catch (e) { /* ignore */ }
    return _blobOf.apply(this, arguments);
  };

  /* ---------- UI ---------- */
  function check(id, key, def, title, sub, onChange) {
    const l = document.createElement('label'); l.className = 'pg38chk';
    const c = document.createElement('input'); c.type = 'checkbox'; c.id = id; c.checked = flag(key, def);
    const s = document.createElement('span'); s.innerHTML = '<b>' + title + '</b><small>' + sub + '</small>';
    c.addEventListener('change', () => { lss(key, c.checked ? '1' : '0'); onChange && onChange(c.checked); });
    l.append(c, s); return l;
  }
  const resetFixes = () => { pins.forEach(p => { p.leg = null; }); redrawAll(); };
  function init() {
    try {
      const anchor = ($('pgHook') && $('pgHook').closest('.pg38chk') && $('pgHook').closest('.pg38chk').parentElement) || $('aiBtn').parentElement;
      const box = document.createElement('div'); box.style.marginTop = '8px';
      box.append(
        check('pgClarity', 'pg_clarity', 1, 'Auto clarity (every screen)', 'Measures the real colors behind each word and the domain and fixes low contrast: outline, soft shade, better domain color.', resetFixes),
        check('pgSize', 'pg_autosize', 1, 'Auto-enlarge small text', 'Makes the headline bigger when it would be too small in a phone feed (only if it still fits).', resetFixes),
        check('pgPop', 'pg_pop', 1, 'Photo pop', 'Slightly richer colors and contrast on the photos.', () => { try { tplGen++; tplCache.clear(); buildTemplates(); } catch (e) { /* ignore */ } redrawAll(); }));
      anchor.after(box);
    } catch (e) { console.warn('[v40] options', e); }
    try {
      const row = $('feedW').closest('.row'), mkb = (t, w) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sec'; b.style.cssText = 'padding:8px;flex:0 0 auto'; b.textContent = t; b.onclick = () => { $('feedW').value = w; $('feedW').dispatchEvent(new Event('input')); }; return b; };
      row.insertBefore(mkb('Phone 165', 165), $('feedSel')); row.insertBefore(mkb('Tablet 200', 200), $('feedSel')); row.insertBefore(mkb('PC 236', 236), $('feedSel'));
    } catch (e) { console.warn('[v40] presets', e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.PG40 = { analyze, hexY, ratio, relY, targetPx };
})();
