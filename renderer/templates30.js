/* templates30.js - Pin Generator v30: five SIMPLE, readable looks (photo collage + one big headline), inspired by pins that perform well.
     cozy   mixed script + heavy letters with a thick cream sticker outline       ("20 Cheap & Cozy Fall Bedroom Ideas")
     caps   white condensed capitals, one accent line, small subtitle, soft shadow ("+15 Trending Mid-Century Modern ...")
     badge  photos above and below, white band, black heavy capitals, round number badge, domain tab ("20 Dollar Tree ...")
     glow   white serif headline with a dark glow, first line smaller            ("+15 Trending Christmas Tree Ideas 2026")
     round  heavy rounded letters with a cream outline, small bracket line       ("+18 Modern Tiny Kitchen Storage Layouts (...)")
   Offered in the 10 niches (14 designs each, grids 1 to 12) and in all 12 moments; listed under the category "Simple". */
(function () {
  'use strict';
  const CONN = /^(&|and|or|of|a|an|the|for|to|in|on|at|with|by|your|you|my|our|from|that|this|vs)$/i;
  const word = t => String(t).replace(/[^a-z0-9]/gi, '');
  const numTok = tk => !!tk && isNumT(tk.t);
  const isNoun = t => LIST_NOUN.test(word(t));
  const F30 = name => FONTS[fontIdx(name)] || FONTS[0];

  /* greedy line breaking by characters; a short connecting word (&, of, for ...) never ends a line */
  function breakLines(idx, tk, lim) {
    const out = []; let cur = null, len = 0;
    idx.forEach(i => {
      const w = String(tk[i].t).length, open = cur && CONN.test(String(tk[cur[cur.length - 1]].t));
      if (!cur || (len + 1 + w > lim && !open)) { cur = []; out.push(cur); len = 0; } else len += 1;
      cur.push(i); len += w;
    });
    return out;
  }
  function starts(groups, tk) {
    const s = new Set();
    groups.forEach(g => breakLines(g.idx, tk, g.lim).forEach(ln => { if (ln[0] > 0) s.add(ln[0]); }));
    return s;
  }
  /* tokens with per-part font / colour / size / capitals / line starts (the user's own word choices always win) */
  function build(tk, spec, nl, base) {
    return tk.map((x, i) => {
      const sp = spec(i) || {}, o = {};
      if (sp.f && x.fi == null) { const F = F30(sp.f); o.ff = F.s; o.fw = F.w; }
      if (sp.up) o.up = true;
      if (sp.c && !x.c) o.c = sp.c;
      o.ls = sp.ls || 0;
      o.s = (x.s || 1) / (i === 0 ? base : 1) * (sp.s || 1);
      o.nl = nl.has(i) || (!!x.nl && i > 1);
      return Object.assign({}, x, o);
    });
  }
  /* largest size at which the planned lines fit without extra wrapping; LH = line height factor */
  function fit30(c, pp, X, maxW, maxH, start, planned, LH) {
    const fin = (r, k) => { r.lines.forEach(l => { l.h = l.fs * LH; }); r.h = r.lines.reduce((a, l) => a + l.h, 0); return r; };
    for (let size = start; size >= 28; size -= 4) {
      const r = place(c, pp.tokens, X.f.s, size, maxW, X.up);
      if (r.lines.length <= planned && r.lines.reduce((a, l) => a + l.fs * LH, 0) <= maxH) {
        return fin(pp.ts !== 1 ? place(c, pp.tokens, X.f.s, Math.max(12, r.size * pp.ts), maxW, X.up) : r);
      }
    }
    return fin(lay(c, pp, X.f.s, maxW, maxH, start, X.up));
  }
  /* every line stretched to the same width (like the Stack layout) */
  function justify(c, p, X, tk, L, TW, cap, LH, maxH) {
    const sc = L.map(ln => {
      const stub = ln.map(i => Object.assign({}, tk[i], { nl: false }));
      return Math.min(cap, 100 * TW / (place(c, stub, X.f.s, 100, 1e7, X.up).lines[0].w || 1));
    });
    const mk = k => {
      const toks = tk.map(x => Object.assign({}, x, { nl: false }));
      L.forEach((ln, li) => ln.forEach((i, j) => { toks[i].nl = (j === 0 && i > 0); toks[i].s = (tk[i].s || 1) * sc[li] / 100 * k * p.ts; }));
      const pp = Object.assign({}, p, { tokens: toks }), r = place(c, toks, X.f.s, 100, 1e7, X.up);
      r.lines.forEach(l => { l.h = l.fs * LH; }); r.h = r.lines.reduce((a, l) => a + l.h, 0);
      return { pp, r };
    };
    let b = mk(1); if (b.r.h > maxH) b = mk(maxH / b.r.h);
    return b;
  }
  /* outline / shadow widths follow the real letter size of every word */
  function fxScale(pp, r, p, ref) {
    r.lines.forEach(l => l.words.forEach(wd => {
      const tk = pp.tokens[wd.i]; if (!tk || tk.fx) return;
      tk.fx = scaleFx(p.fx, Math.max(.32, Math.min(1.25, wd.fs / ref)));
    }));
  }
  function fadeB(c, t) {
    const h = t.fh || 240, g = c.createLinearGradient(0, H - h, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + (t.fb == null ? .55 : t.fb) + ')');
    c.fillStyle = g; c.fillRect(0, H - h, W, h);
  }
  function soft(c, y, h, col, a) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, hexA(col, 0)); g.addColorStop(.3, hexA(col, a)); g.addColorStop(.7, hexA(col, a)); g.addColorStop(1, hexA(col, 0));
    c.fillStyle = g; c.fillRect(0, y, W, h);
  }
  function halfPhotos(c, list, t, a) {
    const m = list.length, g = t.gap == null ? 8 : t.gap;
    c.fillStyle = '#ffffff'; c.fillRect(a.x, a.y, a.w, a.h);
    colGrid(a, m, g, m <= 3 ? m : m === 4 ? 2 : m <= 6 ? 3 : 4).forEach((q, k) => cover(c, list[k], q.x, q.y, q.w, q.h));
  }

  /* ---------- cozy ---------- */
  function cozyPlan(tk) {
    const n = tk.length, g = new Array(n).fill(3);
    if (n < 2) return g;
    let s = 0; if (numTok(tk[0])) { g[0] = 0; s = 1; }
    let e = n - 1;
    for (let i = n - 1; i >= s + 1; i--) if (isNoun(tk[i].t)) { e = i; break; }
    if (e < n - 1 && n - 1 - e > 3) e = n - 1;
    const m = e - s + 1, tail = m >= 3 ? 2 : 1;
    for (let i = s; i <= e; i++) g[i] = i > e - tail ? 3 : 1;
    for (let i = e + 1; i < n; i++) g[i] = 2;
    return g;
  }
  LAYOUTS.s30cozy = (c, p, o, t, X) => {
    photos(c, p, t, { x: 0, y: 0, w: W, h: H }); fadeB(c, t);
    const z = t.cz, tk = p.tokens, n = tk.length, base = (n > 1 && t.first) ? t.first : 1, G = cozyPlan(tk), all = tk.map((x, i) => i);
    const nl = starts([0, 1, 2, 3].map(g => ({ idx: all.filter(i => G[i] === g), lim: g === 1 ? (z.slim || 14) : g === 2 ? 18 : g === 3 ? (z.tlim || 9) : 99 })), tk);
    const SP = { 0: { f: z.fn, c: z.cn, s: z.ns || 1.25 }, 1: { f: z.fs, c: z.cs, s: z.ss || 1.05 }, 2: { f: z.fs, c: z.cs, s: z.rs || .7 }, 3: { f: z.ft, c: z.ct, s: z.ts || 1 } };
    const pp = Object.assign({}, p, { tokens: build(tk, i => SP[G[i]], nl, base) });
    const r = fit30(c, pp, X, t.tw || 880, Math.round(H * (t.th || .68)), t.start || 210, nl.size + 1, t.lh || 1.0);
    fxScale(pp, r, p, 190);
    putT(c, pp, X, r, (H - r.h) / 2 + (t.dy || 0));
  };

  /* ---------- caps ---------- */
  LAYOUTS.s30caps = (c, p, o, t, X) => {
    const pl = t.pal, K = t.cl || {};
    photos(c, p, t, { x: 0, y: 0, w: W, h: H }); fadeB(c, t);
    const tk = p.tokens, n = tk.length, base = (n > 1 && t.first) ? t.first : 1, s0 = (n > 1 && numTok(tk[0])) ? 1 : 0, R = [];
    for (let i = s0; i < n; i++) R.push(i);
    const sc = (R.length >= 3 && isNoun(tk[n - 1].t)) ? (R.length >= 6 ? 3 : R.length >= 4 ? 2 : 1) : 0;
    const head = R.slice(0, R.length - sc), sub = R.slice(R.length - sc), L = breakLines(head, tk, K.lim || 12);
    let acc = -1;
    if (L.length >= 2) { let best = -1; L.forEach((ln, k) => { const len = ln.reduce((a, i) => a + String(tk[i].t).length + 1, 0); if (len > best) { best = len; acc = k; } }); }
    const accSet = new Set(acc >= 0 ? L[acc] : []), isSub = new Set(sub), nl = new Set();
    L.forEach(ln => { if (ln[0] > 0) nl.add(ln[0]); });
    breakLines(sub, tk, 24).forEach(ln => { if (ln[0] > 0) nl.add(ln[0]); });
    const toks = build(tk, i => i < s0 ? { s: K.ns || .85, up: true, ls: 1 } : isSub.has(i) ? { s: K.ss || .42, up: true, ls: 4, c: K.cs } : accSet.has(i) ? { c: K.ac, up: true, ls: 3 } : { up: true, ls: 1 }, nl, base);
    const pp = Object.assign({}, p, { tokens: toks });
    const r = fit30(c, pp, X, t.tw || 860, Math.round(H * (t.th || .72)), t.start || 200, nl.size + 1, t.lh || 1.0), y = (H - r.h) / 2 + (t.dy || 0);
    soft(c, y - 120, r.h + 240, pl.k, t.va == null ? .42 : t.va);
    fxScale(pp, r, p, 170);
    putT(c, pp, X, r, y);
  };

  /* ---------- glow ---------- */
  LAYOUTS.s30glow = (c, p, o, t, X) => {
    const pl = t.pal, K = t.gk || {};
    photos(c, p, t, { x: 0, y: 0, w: W, h: H }); fadeB(c, t);
    const tk = p.tokens, n = tk.length, base = (n > 1 && t.first) ? t.first : 1, s0 = (n > 1 && numTok(tk[0])) ? 1 : 0, small = [];
    if (s0) small.push(0);
    if (n - s0 >= 3) small.push(s0);
    const isSmall = new Set(small), rest = tk.map((x, i) => i).filter(i => !isSmall.has(i)), nl = new Set();
    if (rest.length && rest[0] > 0) nl.add(rest[0]);
    breakLines(rest, tk, K.lim || 14).forEach(ln => { if (ln[0] > 0) nl.add(ln[0]); });
    const pp = Object.assign({}, p, { tokens: build(tk, i => ({ s: isSmall.has(i) ? (K.ss || .62) : (K.bs || 1.1) }), nl, base) });
    const r = fit30(c, pp, X, t.tw || 860, Math.round(H * (t.th || .62)), t.start || 200, nl.size + 1, t.lh || 1.08), y = (H - r.h) / 2 + (t.dy || 0);
    soft(c, y - 130, r.h + 260, pl.k, t.va == null ? .4 : t.va);
    fxScale(pp, r, p, 170);
    putT(c, pp, X, r, y);
  };

  /* ---------- round ---------- */
  LAYOUTS.s30round = (c, p, o, t, X) => {
    const K = t.rd || {};
    photos(c, p, t, { x: 0, y: 0, w: W, h: H }); fadeB(c, t);
    const tk = p.tokens, n = tk.length, base = (n > 1 && t.first) ? t.first : 1, s0 = (n > 1 && numTok(tk[0])) ? 1 : 0;
    let paren = tk.findIndex((x, i) => i >= s0 && /^\(/.test(x.t)); if (paren < 0) paren = n;
    const head = [], sub = []; for (let i = s0; i < n; i++) (i < paren ? head : sub).push(i);
    const isSub = new Set(sub), nl = new Set();
    if (s0 && n > 1) nl.add(1);
    breakLines(head, tk, K.lim || 12).forEach(ln => { if (ln[0] > 0) nl.add(ln[0]); });
    breakLines(sub, tk, 22).forEach(ln => { if (ln[0] > 0) nl.add(ln[0]); });
    const pp = Object.assign({}, p, { tokens: build(tk, i => ({ s: i < s0 ? (K.ns || 1.1) : isSub.has(i) ? (K.ss || .55) : 1 }), nl, base) });
    const r = fit30(c, pp, X, t.tw || 880, Math.round(H * (t.th || .7)), t.start || 190, nl.size + 1, t.lh || 1.02);
    fxScale(pp, r, p, 175);
    putT(c, pp, X, r, (H - r.h) / 2 + (t.dy || 0));
  };

  /* ---------- badge ---------- */
  LAYOUTS.s30badge = (c, p, o, t, X) => {
    const pl = t.pal, K = t.bd || {}, n = p.list.length, hasN = p.tokens.length > 1 && numTok(p.tokens[0]), num = hasN ? p.tokens[0] : null;
    const tk0 = hasN ? p.tokens.slice(1) : p.tokens, pp0 = Object.assign({}, p, { tokens: tk0 });
    const L = breakLines(tk0.map((x, i) => i), tk0, K.lim || 20);
    const tokU = build(tk0, () => ({ up: true, ls: K.ls == null ? 1 : K.ls }), new Set(), 1);
    const b = justify(c, pp0, X, tokU, L, K.tw || 880, K.cap || 200, K.lh || .98, Math.round(H * (K.th || .3))), r = b.r, pp = b.pp;
    fxScale(pp, r, p, 190);
    const bh = r.h + (K.padv || 78) * 2, rr = hasN ? (K.rr || 150) : 0, topH = Math.round((H - bh) * (t.split || .5)), kt = Math.max(1, Math.ceil(n / 2));
    halfPhotos(c, p.list.slice(0, kt), t, { x: 0, y: 0, w: W, h: topH });
    halfPhotos(c, n > 1 ? p.list.slice(kt) : p.list.slice(0), t, { x: 0, y: topH + bh, w: W, h: H - topH - bh });
    const cy = topH - rr * .55;
    if (hasN) { c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 20; c.shadowOffsetY = 6; c.fillStyle = pl.a; c.beginPath(); c.arc(W / 2, cy, rr, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = pl.p; c.fillRect(0, topH, W, bh);
    putT(c, pp, X, r, topH + (bh - r.h) / 2);
    if (hasN) {
      p.boxes.forEach(q => { q.i += 1; });
      const fs = fitText(c, num.t, X.f.n, rr * 1.55, K.nfs || 150, 40) * Math.max(.4, (num.s || 1) / (t.first || 1)), ty = (cy - rr + topH) / 2;
      c.font = X.f.w + ' ' + fs + 'px ' + X.f.s; c.letterSpacing = '0px'; c.fillStyle = num.c || K.nc || '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.fillText(num.t, W / 2, ty + fs * .36);
      p.boxes.push({ i: 0, x: W / 2 - rr, y: cy - rr, w: rr * 2, h: rr + rr * .45 });
    }
  };

  /* ---------- the designs ---------- */
  function emit(cat, id, P, grids, moment) {
    const base = o => Object.assign({ first: 1, up: false, simple: true, v30: true, df: 'Montserrat', dc: '#ffffff', dsh: true, pal: PK('#fff', P.acc, P.bdg, P.k, '#ffffff') }, moment ? { moment } : {}, o);
    const add = (look, i, name, lay, o) => (grids[look] || []).forEach(g => TPLS_NEW.push(TP('s30-' + id + '-' + look + '-' + g, name + ' ' + g, cat, lay, base(Object.assign({ grid: g, sample: P.s[i] }, o)))));
    add('cz', 0, 'Cozy Script', 's30cozy', { font: P.hv, tc: P.drk, fxo: { ol: { color: P.cream, v: 11 }, ob: { color: P.drk, v: 3 }, sh: { color: '#000000', v: 10 } }, cz: { fn: P.hv, fs: P.scf, ft: P.hv, cn: P.drk, cs: P.scr, ct: P.drk } });
    add('cp', 1, 'Caps Line', 's30caps', { font: P.cap, tc: '#ffffff', fxo: { sh: { color: '#000000', v: 18 } }, cl: { ac: P.capAcc } });
    add('bd', 2, 'Photo Band', 's30badge', { font: P.cap, tc: '#111111', dtab: P.bdg, dw: .5, dsh: false, pal: PK('#fff', P.bdg, P.bdg, P.drk, '#ffffff') });
    add('gw', 3, 'Serif Glow', 's30glow', { font: P.serif, tc: '#ffffff', fxo: { gl: { color: '#000000', v: 16 }, sh: { color: '#000000', v: 20 } }, gk: {} });
    add('rd', 4, 'Round Sticker', 's30round', { font: P.rnd, tc: P.drk, fxo: { ol: { color: P.rcol, v: 12 }, sh: { color: '#000000', v: 10 } }, rd: {} });
  }
  const GR = { cz: [9, 6, 2], cp: [9, 12, 3], bd: [4, 6, 2], gw: [9, 12, 1], rd: [12, 4] };
  /* [niche, id, heavy, script, caps, serif, rounded, script colour, dark, cream, accent, badge, [5 sample titles]] */
  [
    ['Home Decor', 'hd', 'Titan One', 'Oleo Script', 'Bebas Neue', 'Playfair Display', 'Titan One', '#b5481f', '#3b2418', '#fff3dc', '#f4b223', '#c2561f', ['20 Cheap & Cozy Fall Bedroom Ideas', '15 Trending Mid-Century Modern Living Room Ideas', '20 Dollar Tree Fall Decor Ideas', '15 Trending Christmas Tree Ideas 2026', '18 Modern Tiny Kitchen Storage Layouts']],
    ['DIY & Crafts', 'di', 'Lilita One', 'Pacifico', 'Anton', 'DM Serif Display', 'Lilita One', '#d6336c', '#2d1b4e', '#fff7d6', '#ffd43b', '#7c3aed', ['25 Cheap & Easy Air Dry Clay Ideas', '15 Trending Macrame Wall Hanging Ideas', '20 Dollar Tree DIY Craft Ideas', '12 Cute Paper Flower Craft Ideas 2026', '18 Easy Scrap Fabric Sewing Projects']],
    ['Food & Recipes', 'fo', 'Titan One', 'Lobster', 'Oswald', 'Playfair Display', 'Bowlby One', '#c92a2a', '#3b1a0e', '#fff4dc', '#ffd43b', '#e03131', ['20 Cheap & Cozy Fall Dinner Recipes', '15 Trending High Protein Breakfast Ideas', '20 Easy Crockpot Dinner Recipes', '15 Delicious Holiday Cookie Recipes 2026', '18 Simple Meal Prep Lunch Ideas (For Busy Weeks)']],
    ['Nails', 'na', 'Fredoka', 'Dancing Script', 'Bebas Neue', 'Prata', 'Fredoka', '#d6246e', '#3a1030', '#fff0f6', '#ffa8d1', '#e64980', ['25 Cute & Cozy Fall Nail Ideas', '15 Trending Chrome French Tip Nail Designs', '20 Easy Short Gel Nail Ideas', '15 Trending Christmas Nail Designs 2026', '18 Simple Minimalist Nail Art Ideas']],
    ['Travel', 'tr', 'Archivo Black', 'Pacifico', 'Bebas Neue', 'Playfair Display', 'Chango', '#e8590c', '#0b2c4a', '#fffaf0', '#ffd166', '#0c8599', ['12 Cheap & Cozy Weekend Getaways', '15 Trending Beach Vacation Destinations', '20 Best Free Things To Do In Paris', '15 Trending Winter Travel Spots 2026', '18 Smart Carry On Packing Layouts']],
    ['Lifestyle', 'li', 'Fredoka', 'Oleo Script', 'League Gothic', 'DM Serif Display', 'Fredoka', '#7048e8', '#2b1f4d', '#fbf7ff', '#ffe066', '#0ca678', ['10 Cheap & Cozy Self Care Night Ideas', '15 Trending Morning Routine Habits', '20 Easy Daily Habits That Work', '15 Trending Journal Prompts 2026', '18 Simple Home Organization Layouts']],
    ['Beauty', 'be', 'Abril Fatface', 'Great Vibes', 'Oswald', 'Prata', 'Abril Fatface', '#c2255c', '#4a1730', '#fff4f7', '#ffd6e3', '#d6336c', ['10 Cheap & Glowy Skincare Routine Tips', '15 Trending Soft Glam Makeup Looks', '20 Easy Natural Makeup Ideas', '15 Trending Winter Hair Colors 2026', '18 Simple Clean Girl Beauty Routines']],
    ['Fashion', 'fa', 'Anton', 'Yellowtail', 'Anton', 'Bodoni Moda', 'Archivo Black', '#b02a37', '#111111', '#ffffff', '#ffe600', '#111111', ['20 Cheap & Cozy Fall Outfit Ideas', '15 Trending Old Money Outfit Ideas', '20 Easy Capsule Wardrobe Outfits', '15 Trending Winter Coat Styles 2026', '18 Simple Casual Outfit Formulas']],
    ['Fitness', 'fi', 'Anton', 'Kaushan Script', 'Teko', 'Cinzel', 'Anton', '#e8590c', '#0b0b0b', '#f6ffd6', '#c6ff00', '#e8590c', ['20 Cheap & Easy Home Workout Ideas', '15 Trending Pilates Workout Routines', '30 Day Home Workout Plan Ideas', '15 Trending Gym Outfit Ideas 2026', '18 Simple Full Body Workout Layouts']],
    ['Wedding', 'we', 'Cinzel', 'Great Vibes', 'Cinzel', 'Cormorant Garamond', 'Playfair Display', '#a8794a', '#3b2f12', '#fffaf0', '#f5e6b8', '#c9a24a', ['20 Cheap & Chic Wedding Decor Ideas', '15 Trending Boho Wedding Color Ideas', '20 Dollar Tree Wedding DIY Ideas', '15 Trending Winter Wedding Themes 2026', '18 Modern Small Wedding Table Layouts']]
  ].forEach(([cat, id, hv, scf, cap, serif, rnd, scr, drk, cream, acc, bdg, s]) =>
    emit(cat, id, { hv, scf, cap, serif, rnd, scr, drk, cream, acc, bdg, k: drk, capAcc: acc, rcol: cream, s }, GR));

  const MSCRIPT = { 'Christmas': 'Oleo Script', 'Easter': 'Pacifico', "Father's Day": 'Kaushan Script', 'Halloween': 'Lobster', 'Independence Day': 'Oleo Script', 'Memorial Day': 'Oleo Script', "Mother's Day": 'Great Vibes', "New Year's Eve": 'Great Vibes', "St Patrick's Day": 'Pacifico', 'Summer': 'Pacifico', 'Thanksgiving': 'Oleo Script', "Valentine's Day": 'Great Vibes' };
  MOMENTS.forEach(([mom, id, hf, hd, ac, st, lt, pt, sample]) => emit('Moments', 'mo-' + id,
    { hv: hf, scf: MSCRIPT[mom] || 'Oleo Script', cap: 'Bebas Neue', serif: 'Playfair Display', rnd: hf, scr: lum(ac) < 175 ? ac : st, drk: hd, cream: lt, acc: ac, capAcc: lum(ac) > 225 ? st : ac, bdg: lum(st) < 170 ? st : hd, k: hd, rcol: lum(ac) > 170 ? ac : lt, s: [sample, sample, sample, sample, sample] },
    { cz: [9], cp: [9], bd: [4], gw: [9], rd: [12] }, mom));
  globalThis.PG30 = { breakLines, starts, build, fit30, justify, fxScale, fadeB, soft, halfPhotos, numTok, isNoun, cozyPlan, F30 };
})();
