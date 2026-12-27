/* cutout.js (v24.5) - background removal without any AI service or internet. Two engines:
   FLAT  (cutFlat)  plain or softly shaded backdrops (white studio shots, beige wall, gradients, soft shadows). Fast, very clean edges.
         The backdrop is learned from the border as up to 4 colours; a flood fill follows smooth gradients but stops at real edges (JPEG noise ignored);
         a relaxed pass absorbs the ringing next to the removed area; dust is dropped; the 2 pixels around the product get a real matte (no white halo).
   SMART (cutSmart) busy backdrops (wood table, wall, cloth, a room corner ...). A GrabCut-style segmentation: colour models (k-means) of the backdrop (learned from the
         border) and of the product (learned from what differs most from the backdrop), refined 5 times with a graph cut (max-flow) that respects the edges of the picture.
         The coarse mask is then snapped to the real edges with a guided filter and the backdrop colour is removed from the edge pixels.
   cutoutBg(img, opts)     -> canvas (with .__cut = true) or null     FLAT only
   cutoutSmart(img, opts)  -> canvas or null                          SMART only
   cutoutTry(img, opts)    -> FLAT (3 strengths), then SMART unless opts.smart === false
   cutoutWhite(img, opts)  -> white backgrounds only (Amazon import)
   opts (flat): tol (default 36), step (14), shadow, holes, white, min (.7), keepAll, max (working size, 1400) */

/* ---------- helpers ---------- */
function cutBlur(d, w, h) {
  const t = new Uint8ClampedArray(d.length), o = new Uint8ClampedArray(d.length);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const i = (row + x) * 4, a = (row + (x > 0 ? x - 1 : 0)) * 4, b = (row + (x < w - 1 ? x + 1 : w - 1)) * 4;
      t[i] = (d[a] + d[i] + d[b]) / 3; t[i + 1] = (d[a + 1] + d[i + 1] + d[b + 1]) / 3; t[i + 2] = (d[a + 2] + d[i + 2] + d[b + 2]) / 3; t[i + 3] = d[i + 3];
    }
  }
  for (let y = 0; y < h; y++) {
    const y0 = (y > 0 ? y - 1 : 0) * w, y1 = (y < h - 1 ? y + 1 : h - 1) * w, row = y * w;
    for (let x = 0; x < w; x++) {
      const i = (row + x) * 4, a = (y0 + x) * 4, b = (y1 + x) * 4;
      o[i] = (t[a] + t[i] + t[b]) / 3; o[i + 1] = (t[a + 1] + t[i + 1] + t[b + 1]) / 3; o[i + 2] = (t[a + 2] + t[i + 2] + t[b + 2]) / 3; o[i + 3] = t[i + 3];
    }
  }
  return o;
}
/* mean over a (2r+1) square window, borders normalised */
function cutBox(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h), P = new Float64Array(Math.max(w, h) + 1);
  for (let y = 0; y < h; y++) {
    const row = y * w; P[0] = 0;
    for (let x = 0; x < w; x++) P[x + 1] = P[x] + src[row + x];
    for (let x = 0; x < w; x++) { const x1 = Math.max(0, x - r), x2 = Math.min(w - 1, x + r); tmp[row + x] = (P[x2 + 1] - P[x1]) / (x2 - x1 + 1); }
  }
  for (let x = 0; x < w; x++) {
    P[0] = 0;
    for (let y = 0; y < h; y++) P[y + 1] = P[y] + tmp[y * w + x];
    for (let y = 0; y < h; y++) { const y1 = Math.max(0, y - r), y2 = Math.min(h - 1, y + r); out[y * w + x] = (P[y2 + 1] - P[y1]) / (y2 - y1 + 1); }
  }
  return out;
}
/* guided filter: snaps the soft input p to the edges of the guide image I (both 0..1) */
function cutGuided(I, p, w, h, r, eps) {
  const n = w * h, mI = cutBox(I, w, h, r), mp = cutBox(p, w, h, r), Ip = new Float32Array(n), II = new Float32Array(n);
  for (let i = 0; i < n; i++) { Ip[i] = I[i] * p[i]; II[i] = I[i] * I[i]; }
  const mIp = cutBox(Ip, w, h, r), mII = cutBox(II, w, h, r), a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { const cov = mIp[i] - mI[i] * mp[i], vr = mII[i] - mI[i] * mI[i]; a[i] = cov / (vr + eps); b[i] = mp[i] - a[i] * mI[i]; }
  const ma = cutBox(a, w, h, r), mb = cutBox(b, w, h, r), q = new Float32Array(n);
  for (let i = 0; i < n; i++) q[i] = ma[i] * I[i] + mb[i];
  return q;
}

/* ====================================================== FLAT engine ====================================================== */
function cutFlat(d, w, h, opt) {
  opt = opt || {};
  const ST = opt.step || 14, N = w * h;
  const s = cutBlur(d, w, h);

  /* 1. backdrop palette from the border (up to 4 colours) */
  const cnt = new Uint32Array(4096), sr = new Float64Array(4096), sg = new Float64Array(4096), sb = new Float64Array(4096);
  let tot = 0;
  const edge = (x, y) => {
    const i = (y * w + x) * 4; if (s[i + 3] < 10) return;
    const q = ((s[i] >> 4) << 8) | ((s[i + 1] >> 4) << 4) | (s[i + 2] >> 4);
    cnt[q]++; sr[q] += s[i]; sg[q] += s[i + 1]; sb[q] += s[i + 2]; tot++;
  };
  for (let x = 0; x < w; x += 2) { edge(x, 0); edge(x, h - 1); }
  for (let y = 0; y < h; y += 2) { edge(0, y); edge(w - 1, y); }
  const bins = []; for (let q = 0; q < 4096; q++) if (cnt[q]) bins.push(q);
  bins.sort((a, b) => cnt[b] - cnt[a]);
  const pal = [];
  for (const q of bins) {
    if (pal.length >= 4 || (pal.length && cnt[q] < tot * 0.06)) break;
    const r = sr[q] / cnt[q], g = sg[q] / cnt[q], b = sb[q] / cnt[q];
    if (pal.every(p => Math.hypot(r - p[0], g - p[1], b - p[2]) / 1.732 > 28)) pal.push([r, g, b]);
  }
  if (!pal.length) pal.push([255, 255, 255]);
  pal.forEach(p => { if (Math.min(p[0], p[1], p[2]) >= 225) p[0] = p[1] = p[2] = 255; });
  const white = pal[0][0] === 255 && pal[0][1] === 255 && pal[0][2] === 255;
  if (opt.white && !white) return null;
  /* tolerance follows how much the backdrop really varies (clean white studio shot: tight, so a cream / light grey product is not taken for backdrop; gradient or textured backdrop: wide) */
  let spread = 0, sn = 0;
  const spr = (x, y) => { const i = (y * w + x) * 4; if (s[i + 3] < 10) return; let m = 1e9; for (const p of pal) { const e = Math.hypot(s[i] - p[0], s[i + 1] - p[1], s[i + 2] - p[2]) / 1.732; if (e < m) m = e; } spread += m; sn++; };
  for (let x = 0; x < w; x += 3) { spr(x, 0); spr(x, h - 1); }
  for (let y = 0; y < h; y += 3) { spr(0, y); spr(w - 1, y); }
  spread = sn ? spread / sn : 0;
  const T = opt.tol || Math.max(12, Math.min(36, 9 + 2.6 * spread));
  const T3 = 3 * T * T, ST3 = 3 * ST * ST, useShadow = !opt.noShadow;
  const nearPal = (i, lim) => {
    const r = s[i], g = s[i + 1], b = s[i + 2];
    for (let j = 0; j < pal.length; j++) { const p = pal[j], a = r - p[0], e = g - p[1], f = b - p[2]; if (a * a + e * e + f * f <= lim) return true; }
    return false;
  };
  /* a soft shadow is the backdrop colour made darker (same hue, 55 % to 100 % of its brightness); sr3 = how exactly the hue must match */
  const shadowPx = (i, sr3) => {
    const r = s[i], g = s[i + 1], b = s[i + 2];
    for (let j = 0; j < pal.length; j++) {
      const c = pal[j], cc = c[0] * c[0] + c[1] * c[1] + c[2] * c[2]; if (cc < 12000) continue;
      const k = (r * c[0] + g * c[1] + b * c[2]) / cc; if (k < 0.55 || k > 1.03) continue;
      const a = r - k * c[0], e = g - k * c[1], f = b - k * c[2]; if (a * a + e * e + f * f <= sr3) return true;
    }
    return false;
  };
  const isBg = i => s[i + 3] < 10 || nearPal(i, T3);
  const stepOk = (p, q) => {
    const i = p * 4, j = q * 4; if (d[i + 3] < 10 || d[j + 3] < 10) return true;
    const a = d[i] - d[j], e = d[i + 1] - d[j + 1], f = d[i + 2] - d[j + 2]; return a * a + e * e + f * f <= ST3;
  };

  /* 2. flood fill from the border: close to the palette AND close to the neighbour it comes from */
  const mask = new Uint8Array(N), stack = new Int32Array(N);
  let sp = 0;
  const seed = p => { if (!mask[p] && isBg(p * 4)) { mask[p] = 1; stack[sp++] = p; } };
  for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
  const grow = (p, q) => { if (!mask[q] && isBg(q * 4) && stepOk(q, p)) { mask[q] = 1; stack[sp++] = q; } };
  while (sp) {
    const p = stack[--sp], x = p % w, y = (p - x) / w;
    if (x > 0) grow(p, p - 1); if (x < w - 1) grow(p, p + 1); if (y > 0) grow(p, p - w); if (y < h - 1) grow(p, p + w);
  }
  let bpx = 0, bbg = 0;
  const sample = (x, y) => { bpx++; if (mask[y * w + x]) bbg++; };
  for (let x = 0; x < w; x += 2) { sample(x, 0); sample(x, h - 1); }
  for (let y = 0; y < h; y += 2) { sample(0, y); sample(w - 1, y); }
  if (bbg / bpx < (opt.min || 0.7)) return null;

  /* 3a. relaxed pass: pixels next to the removed area and very close to the backdrop (JPEG ringing, soft rim) */
  const TB = 3 * (T * 0.6) * (T * 0.6);
  for (let it = 0; it < 2; it++) {
    const add = [];
    for (let p = 0; p < N; p++) {
      if (mask[p]) continue;
      const x = p % w, y = (p - x) / w;
      if ((x > 0 && mask[p - 1]) || (x < w - 1 && mask[p + 1]) || (y > 0 && mask[p - w]) || (y < h - 1 && mask[p + w])) { if (s[p * 4 + 3] < 10 || nearPal(p * 4, TB)) add.push(p); }
    }
    for (let j = 0; j < add.length; j++) mask[add[j]] = 1;
  }

  /* 3a2. soft shadows: grown from the removed area into pixels that are the backdrop colour made darker (strict hue match first, so a light grey / cream product is never taken for a shadow);
          a level is kept only when it removes a real shadow and leaves at least 40 % of what was left */
  if (useShadow) {
    let fg0 = 0; for (let p = 0; p < N; p++) if (!mask[p]) fg0++;
    for (const sr of [3, 6, 10]) {
      const sr3 = 3 * sr * sr, added = []; sp = 0;
      for (let p = 0; p < N; p++) {
        if (mask[p]) continue;
        const x = p % w, y = (p - x) / w;
        if (((x > 0 && mask[p - 1]) || (x < w - 1 && mask[p + 1]) || (y > 0 && mask[p - w]) || (y < h - 1 && mask[p + w])) && shadowPx(p * 4, sr3)) { mask[p] = 1; added.push(p); stack[sp++] = p; }
      }
      while (sp) {
        const p = stack[--sp], x = p % w, y = (p - x) / w;
        const tryq = q => { if (!mask[q] && shadowPx(q * 4, sr3) && stepOk(q, p)) { mask[q] = 1; added.push(q); stack[sp++] = q; } };
        if (x > 0) tryq(p - 1); if (x < w - 1) tryq(p + 1); if (y > 0) tryq(p - w); if (y < h - 1) tryq(p + w);
      }
      if (added.length >= N * 0.002 && fg0 - added.length >= fg0 * 0.4) break;
      for (let j = 0; j < added.length; j++) mask[added[j]] = 0;
    }
  }

  /* 3b. optional: clear enclosed areas of the backdrop colour (inside of a ring, a bag handle) */
  if (opt.holes) {
    const minA = Math.max(40, N * 0.004), seen = new Uint8Array(N), q = stack;
    for (let p0 = 0; p0 < N; p0++) {
      if (mask[p0] || seen[p0] || !isBg(p0 * 4)) continue;
      let qs = 0, qe = 0; q[qe++] = p0; seen[p0] = 1;
      while (qs < qe) {
        const p = q[qs++], x = p % w, y = (p - x) / w;
        let m;
        if (x > 0) { m = p - 1; if (!mask[m] && !seen[m] && isBg(m * 4)) { seen[m] = 1; q[qe++] = m; } }
        if (x < w - 1) { m = p + 1; if (!mask[m] && !seen[m] && isBg(m * 4)) { seen[m] = 1; q[qe++] = m; } }
        if (y > 0) { m = p - w; if (!mask[m] && !seen[m] && isBg(m * 4)) { seen[m] = 1; q[qe++] = m; } }
        if (y < h - 1) { m = p + w; if (!mask[m] && !seen[m] && isBg(m * 4)) { seen[m] = 1; q[qe++] = m; } }
      }
      if (qe >= minA) for (let j = 0; j < qe; j++) mask[q[j]] = 1;
    }
  }

  /* 3c. drop dust and specks: separate pieces much smaller than the main product */
  const lab = new Int32Array(N), sizes = [0]; let nl = 0, biggest = 0;
  for (let p0 = 0; p0 < N; p0++) {
    if (mask[p0] || lab[p0]) continue;
    nl++; let a = 0, n = 0; stack[a++] = p0; lab[p0] = nl;
    while (a) {
      const p = stack[--a], x = p % w, y = (p - x) / w; n++;
      if (x > 0 && !mask[p - 1] && !lab[p - 1]) { lab[p - 1] = nl; stack[a++] = p - 1; }
      if (x < w - 1 && !mask[p + 1] && !lab[p + 1]) { lab[p + 1] = nl; stack[a++] = p + 1; }
      if (y > 0 && !mask[p - w] && !lab[p - w]) { lab[p - w] = nl; stack[a++] = p - w; }
      if (y < h - 1 && !mask[p + w] && !lab[p + w]) { lab[p + w] = nl; stack[a++] = p + w; }
    }
    sizes[nl] = n; if (n > biggest) biggest = n;
  }
  const keep = opt.keepAll ? 1 : Math.max(24, biggest * 0.02);
  let fgN = 0;
  for (let p = 0; p < N; p++) if (!mask[p]) { if (sizes[lab[p]] < keep) mask[p] = 1; else fgN++; }
  if (fgN < N * 0.02 || fgN > N * 0.985) return null;

  /* 4. matte of the 2 pixels around the product: local backdrop colour (from the nearest removed pixel) and local product colour */
  const lvl = new Uint8Array(N), src = new Int32Array(N), ring = [];
  let cur = [];
  for (let p = 0; p < N; p++) {
    if (!mask[p]) continue;
    const x = p % w, y = (p - x) / w;
    if ((x > 0 && !mask[p - 1]) || (x < w - 1 && !mask[p + 1]) || (y > 0 && !mask[p - w]) || (y < h - 1 && !mask[p + w])) cur.push(p);
  }
  for (let L = 1; L <= 2; L++) {
    const nx = [];
    for (const p of cur) {
      const x = p % w, y = (p - x) / w, sc = L === 1 ? p : src[p];
      const tq = q => { if (!mask[q] && !lvl[q]) { lvl[q] = L; src[q] = sc; nx.push(q); ring.push(q); } };
      if (x > 0) tq(p - 1); if (x < w - 1) tq(p + 1); if (y > 0) tq(p - w); if (y < h - 1) tq(p + w);
    }
    cur = nx;
  }
  for (const p of ring) {
    const x = p % w, y = (p - x) / w, i = p * 4, si = src[p] * 4, br = s[si], bg = s[si + 1], bb = s[si + 2];
    let fr = 0, fg = 0, fb = 0, n = 0;
    for (let dy = -4; dy <= 4; dy++) {
      const yy = y + dy; if (yy < 0 || yy >= h) continue;
      for (let dx = -4; dx <= 4; dx++) {
        const xx = x + dx; if (xx < 0 || xx >= w) continue;
        const q = yy * w + xx; if (mask[q] || lvl[q]) continue;
        const j = q * 4; fr += d[j]; fg += d[j + 1]; fb += d[j + 2]; n++;
      }
    }
    if (!n) continue;
    fr /= n; fg /= n; fb /= n;
    const vx = fr - br, vy = fg - bg, vz = fb - bb, vv = vx * vx + vy * vy + vz * vz;
    if (vv < 200) continue;
    let a = ((d[i] - br) * vx + (d[i + 1] - bg) * vy + (d[i + 2] - bb) * vz) / vv;
    a = a < 0 ? 0 : a > 1 ? 1 : a;
    if (lvl[p] === 2) a = a + (1 - a) * 0.5;
    if (a >= 0.93) continue;
    if (a < 0.06) { d[i + 3] = 0; continue; }
    const un = (v, b) => { v = (v - (1 - a) * b) / a; return v < 0 ? 0 : v > 255 ? 255 : Math.round(v); };
    d[i] = un(d[i], br); d[i + 1] = un(d[i + 1], bg); d[i + 2] = un(d[i + 2], bb);
    d[i + 3] = Math.round(d[i + 3] * a);
  }

  /* 5. transparent backdrop + bounding box */
  let minx = w, miny = h, maxx = -1, maxy = -1;
  for (let p = 0; p < N; p++) {
    const i = p * 4;
    if (mask[p]) { d[i] = d[i + 1] = d[i + 2] = d[i + 3] = 0; continue; }
    if (d[i + 3] > 8) { const x = p % w, y = (p - x) / w; if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y; }
  }
  if (maxx < 0) return null;
  return { minx, miny, maxx, maxy };
}

/* ====================================================== SMART engine ====================================================== */
/* max-flow (Dinic) on a graph stored in flat arrays */
function CutGraph(nn, maxE) {
  this.nn = nn; this.head = new Int32Array(nn).fill(-1); this.nxt = new Int32Array(maxE); this.to = new Int32Array(maxE); this.cap = new Float64Array(maxE); this.ne = 0;
}
CutGraph.prototype.add = function (u, v, c, rc) {
  const e = this.ne;
  this.to[e] = v; this.cap[e] = c; this.nxt[e] = this.head[u]; this.head[u] = e;
  this.to[e + 1] = u; this.cap[e + 1] = rc; this.nxt[e + 1] = this.head[v]; this.head[v] = e + 1;
  this.ne += 2;
};
/* returns Uint8Array: 1 = node on the source side (foreground) */
CutGraph.prototype.maxflow = function (S, T) {
  const nn = this.nn, head = this.head, nxt = this.nxt, to = this.to, cap = this.cap, EPS = 1e-9;
  const level = new Int32Array(nn), it = new Int32Array(nn), queue = new Int32Array(nn), pathE = new Int32Array(nn + 2);
  for (let guard = 0; guard < 4000; guard++) {
    level.fill(-1); level[S] = 0; let qh = 0, qt = 0; queue[qt++] = S;
    while (qh < qt) { const u = queue[qh++]; for (let e = head[u]; e !== -1; e = nxt[e]) { const v = to[e]; if (cap[e] > EPS && level[v] < 0) { level[v] = level[u] + 1; queue[qt++] = v; } } }
    if (level[T] < 0) break;
    for (let i = 0; i < nn; i++) it[i] = head[i];
    let u = S, depth = 0;
    for (;;) {
      if (u === T) {
        let f = Infinity; for (let i = 0; i < depth; i++) if (cap[pathE[i]] < f) f = cap[pathE[i]];
        for (let i = 0; i < depth; i++) { cap[pathE[i]] -= f; cap[pathE[i] ^ 1] += f; }
        let k = 0; while (k < depth && cap[pathE[k]] > EPS) k++;
        depth = k; u = k === 0 ? S : to[pathE[k - 1]];
        continue;
      }
      let e = it[u];
      while (e !== -1 && !(cap[e] > EPS && level[to[e]] === level[u] + 1)) e = nxt[e];
      it[u] = e;
      if (e !== -1) { pathE[depth++] = e; u = to[e]; }
      else { if (u === S) break; level[u] = -1; depth--; u = to[pathE[depth] ^ 1]; }
    }
  }
  level.fill(-1); level[S] = 0; let qh = 0, qt = 0; queue[qt++] = S;
  while (qh < qt) { const u = queue[qh++]; for (let e = head[u]; e !== -1; e = nxt[e]) { const v = to[e]; if (cap[e] > EPS && level[v] < 0) { level[v] = 0; queue[qt++] = v; } } }
  const side = new Uint8Array(nn); for (let i = 0; i < nn; i++) side[i] = level[i] >= 0 ? 1 : 0;
  return side;
};
/* colour model: k-means clusters with diagonal variances. X = Float32Array of r,g,b triples */
function cutModel(X, ns, K) {
  const mu = new Float32Array(K * 3), asg = new Uint8Array(ns), cnt = new Int32Array(K);
  if (!ns) return { K: 0, mu, vr: new Float32Array(0), lw: new Float32Array(0) };
  mu[0] = X[0]; mu[1] = X[1]; mu[2] = X[2];
  const dmin = new Float32Array(ns).fill(1e30);
  for (let k = 1; k < K; k++) {
    let best = 0, bd = -1;
    for (let i = 0; i < ns; i++) {
      const a = X[i * 3] - mu[(k - 1) * 3], b = X[i * 3 + 1] - mu[(k - 1) * 3 + 1], c = X[i * 3 + 2] - mu[(k - 1) * 3 + 2], dd = a * a + b * b + c * c;
      if (dd < dmin[i]) dmin[i] = dd; if (dmin[i] > bd) { bd = dmin[i]; best = i; }
    }
    mu[k * 3] = X[best * 3]; mu[k * 3 + 1] = X[best * 3 + 1]; mu[k * 3 + 2] = X[best * 3 + 2];
  }
  for (let iter = 0; iter < 8; iter++) {
    cnt.fill(0); const sm = new Float64Array(K * 3);
    for (let i = 0; i < ns; i++) {
      let bk = 0, bd = 1e30;
      for (let k = 0; k < K; k++) { const a = X[i * 3] - mu[k * 3], b = X[i * 3 + 1] - mu[k * 3 + 1], c = X[i * 3 + 2] - mu[k * 3 + 2], dd = a * a + b * b + c * c; if (dd < bd) { bd = dd; bk = k; } }
      asg[i] = bk; cnt[bk]++; sm[bk * 3] += X[i * 3]; sm[bk * 3 + 1] += X[i * 3 + 1]; sm[bk * 3 + 2] += X[i * 3 + 2];
    }
    for (let k = 0; k < K; k++) if (cnt[k]) { mu[k * 3] = sm[k * 3] / cnt[k]; mu[k * 3 + 1] = sm[k * 3 + 1] / cnt[k]; mu[k * 3 + 2] = sm[k * 3 + 2] / cnt[k]; }
  }
  const vr = new Float32Array(K * 3).fill(100), lw = new Float32Array(K).fill(1e9), sq = new Float64Array(K * 3);
  for (let i = 0; i < ns; i++) { const k = asg[i]; for (let c = 0; c < 3; c++) { const a = X[i * 3 + c] - mu[k * 3 + c]; sq[k * 3 + c] += a * a; } }
  for (let k = 0; k < K; k++) if (cnt[k] > 2) {
    for (let c = 0; c < 3; c++) vr[k * 3 + c] = Math.max(100, sq[k * 3 + c] / cnt[k]);
    lw[k] = -Math.log(cnt[k] / ns) + 0.5 * (Math.log(vr[k * 3]) + Math.log(vr[k * 3 + 1]) + Math.log(vr[k * 3 + 2]));
  }
  return { K, mu, vr, lw };
}
/* energy (cost) of a colour under a model: min over clusters of  -log(weight) + 0.5 log|var| + 0.5 mahalanobis */
function cutCost(m, r, g, b) {
  let best = 1e30;
  for (let k = 0; k < m.K; k++) {
    if (m.lw[k] >= 1e8) continue;
    const a = r - m.mu[k * 3], bb = g - m.mu[k * 3 + 1], c = b - m.mu[k * 3 + 2];
    const e = m.lw[k] + 0.5 * (a * a / m.vr[k * 3] + bb * bb / m.vr[k * 3 + 1] + c * c / m.vr[k * 3 + 2]);
    if (e < best) best = e;
  }
  return best;
}
function cutSmart(d, w, h, opt) {
  opt = opt || {};
  const N = w * h, k = Math.min(1, (opt.sres || 200) / Math.max(w, h)), sw = Math.max(16, Math.round(w * k)), sh = Math.max(16, Math.round(h * k)), n = sw * sh;
  /* 1. low-resolution copy (area average) */
  const acc = new Float32Array(n * 3), cn = new Float32Array(n);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(sh - 1, (y * sh / h) | 0);
    for (let x = 0; x < w; x++) { const sx = Math.min(sw - 1, (x * sw / w) | 0), i = (y * w + x) * 4, o = sy * sw + sx; acc[o * 3] += d[i]; acc[o * 3 + 1] += d[i + 1]; acc[o * 3 + 2] += d[i + 2]; cn[o]++; }
  }
  const X = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const c = cn[i] || 1; X[i * 3] = acc[i * 3] / c; X[i * 3 + 1] = acc[i * 3 + 1] / c; X[i * 3 + 2] = acc[i * 3 + 2] / c; }
  /* 2. backdrop model from the border band, first guess of the product = what differs most from it */
  const bw = Math.max(2, Math.round(0.03 * Math.min(sw, sh))), hardBg = new Uint8Array(n), bsamp = [];
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (x < bw || y < bw || x >= sw - bw || y >= sh - bw) { hardBg[y * sw + x] = 1; bsamp.push(y * sw + x); }
  const pick = (list, max) => { const step = Math.max(1, Math.floor(list.length / max)), out = []; for (let i = 0; i < list.length; i += step) out.push(list[i]); return out; };
  const gather = list => { const A = new Float32Array(list.length * 3); list.forEach((p, j) => { A[j * 3] = X[p * 3]; A[j * 3 + 1] = X[p * 3 + 1]; A[j * 3 + 2] = X[p * 3 + 2]; }); return A; };
  let bs = pick(bsamp, 3000), mb = cutModel(gather(bs), bs.length, 4);
  const dist = new Float32Array(n); let dmax = 0;
  for (let i = 0; i < n; i++) { const v = cutCost(mb, X[i * 3], X[i * 3 + 1], X[i * 3 + 2]); dist[i] = v; if (v > dmax) dmax = v; }
  const hist = new Float64Array(64); for (let i = 0; i < n; i++) hist[Math.min(63, (dist[i] / (dmax + 1e-6) * 64) | 0)]++;
  let sumAll = 0; for (let i = 0; i < 64; i++) sumAll += i * hist[i];
  let wB = 0, sumB = 0, bestT = 0, bestV = -1;
  for (let t = 0; t < 64; t++) { wB += hist[t]; if (!wB) continue; const wF = n - wB; if (!wF) break; sumB += t * hist[t]; const mB = sumB / wB, mF = (sumAll - sumB) / wF, v = wB * wF * (mB - mF) * (mB - mF); if (v > bestV) { bestV = v; bestT = t; } }
  const thr = Math.max((bestT + 1) / 64 * (dmax + 1e-6), (dist.reduce((a, b) => a + b, 0) / n) * 1.5);
  const lab = new Uint8Array(n); let nf = 0;
  for (let i = 0; i < n; i++) if (dist[i] > thr && !hardBg[i]) { lab[i] = 1; nf++; }
  if (nf < n * 0.02 || nf > n * 0.92) return null;
  /* 3. refine with graph cuts */
  let sumd = 0, cd = 0;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    const i = y * sw + x;
    if (x < sw - 1) { const j = i + 1, a = X[i * 3] - X[j * 3], b = X[i * 3 + 1] - X[j * 3 + 1], c = X[i * 3 + 2] - X[j * 3 + 2]; sumd += a * a + b * b + c * c; cd++; }
    if (y < sh - 1) { const j = i + sw, a = X[i * 3] - X[j * 3], b = X[i * 3 + 1] - X[j * 3 + 1], c = X[i * 3 + 2] - X[j * 3 + 2]; sumd += a * a + b * b + c * c; cd++; }
  }
  const beta = 1 / (2 * (sumd / cd) + 1e-6), lam = opt.lambda || 35, S = n, Tn = n + 1, INF = 1e9;
  let prev = null;
  for (let iter = 0; iter < 5; iter++) {
    const fl = [], bl = []; for (let i = 0; i < n; i++) (lab[i] ? fl : bl).push(i);
    if (fl.length < 20 || bl.length < 20) return null;
    const mF = cutModel(gather(pick(fl, 4000)), Math.min(fl.length, 4000), 5), mB = cutModel(gather(pick(bl, 4000)), Math.min(bl.length, 4000), 5);
    const g = new CutGraph(n + 2, 8 * n + 16);
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
      const i = y * sw + x, r = X[i * 3], gg = X[i * 3 + 1], b = X[i * 3 + 2];
      let df = cutCost(mF, r, gg, b), db = cutCost(mB, r, gg, b);
      if (hardBg[i]) df = INF;
      const m = Math.min(df, db), cs = df >= INF ? INF : df - m, cb = db - m;     /* S->i is cut when i is background: costs db; i->T is cut when i is foreground: costs df */
      if (cb > 0) g.add(S, i, cb, 0); if (cs > 0) g.add(i, Tn, cs, 0);
      if (x < sw - 1) { const j = i + 1, a = r - X[j * 3], b2 = gg - X[j * 3 + 1], c = b - X[j * 3 + 2], wgt = lam * Math.exp(-beta * (a * a + b2 * b2 + c * c)); g.add(i, j, wgt, wgt); }
      if (y < sh - 1) { const j = i + sw, a = r - X[j * 3], b2 = gg - X[j * 3 + 1], c = b - X[j * 3 + 2], wgt = lam * Math.exp(-beta * (a * a + b2 * b2 + c * c)); g.add(i, j, wgt, wgt); }
    }
    const side = g.maxflow(S, Tn); let ch = 0;
    for (let i = 0; i < n; i++) { const v = side[i] ? 1 : 0; if (v !== lab[i]) ch++; lab[i] = v; }
    prev = ch; if (ch < n * 0.001) break;
  }
  /* 4. clean the low-res mask: biggest piece (+ pieces of at least 3 % of it), small holes filled */
  const comp = new Int32Array(n), csize = [0], stack = new Int32Array(n); let nc = 0, big = 0;
  const flood = (p0, val, id, ids) => {
    let a = 0, c = 0; stack[a++] = p0; ids[p0] = id;
    while (a) { const p = stack[--a], x = p % sw, y = (p - x) / sw; c++;
      if (x > 0 && lab[p - 1] === val && !ids[p - 1]) { ids[p - 1] = id; stack[a++] = p - 1; }
      if (x < sw - 1 && lab[p + 1] === val && !ids[p + 1]) { ids[p + 1] = id; stack[a++] = p + 1; }
      if (y > 0 && lab[p - sw] === val && !ids[p - sw]) { ids[p - sw] = id; stack[a++] = p - sw; }
      if (y < sh - 1 && lab[p + sw] === val && !ids[p + sw]) { ids[p + sw] = id; stack[a++] = p + sw; } }
    return c;
  };
  for (let p = 0; p < n; p++) if (lab[p] && !comp[p]) { nc++; const c = flood(p, 1, nc, comp); csize[nc] = c; if (c > big) big = c; }
  if (!big || big < n * 0.02) return null;
  const keepMin = opt.keepAll ? 1 : Math.max(8, big * 0.03);
  for (let p = 0; p < n; p++) if (lab[p] && csize[comp[p]] < keepMin) lab[p] = 0;
  const hole = new Int32Array(n), hs = [0]; let nh = 0;
  const touches = new Uint8Array(1);
  for (let p = 0; p < n; p++) if (!lab[p] && !hole[p]) {
    nh++; const c = flood(p, 0, nh, hole); hs[nh] = c;
  }
  const border = new Uint8Array(nh + 1);
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (x === 0 || y === 0 || x === sw - 1 || y === sh - 1) { const id = hole[y * sw + x]; if (id) border[id] = 1; }
  for (let p = 0; p < n; p++) if (!lab[p] && hole[p] && !border[hole[p]] && hs[hole[p]] < n * 0.003) lab[p] = 1;
  /* 5. up to full size (bilinear), snap to the image edges with a guided filter, sharpen */
  const A0 = new Float32Array(N), gray = new Float32Array(N);
  for (let y = 0; y < h; y++) {
    const fy = Math.max(0, Math.min(sh - 1.001, (y + .5) * sh / h - .5)), y0 = fy | 0, ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = Math.max(0, Math.min(sw - 1.001, (x + .5) * sw / w - .5)), x0 = fx | 0, tx = fx - x0, o = y0 * sw + x0;
      A0[y * w + x] = (lab[o] * (1 - tx) + lab[o + 1] * tx) * (1 - ty) + (lab[o + sw] * (1 - tx) + lab[o + sw + 1] * tx) * ty;
      const i = (y * w + x) * 4; gray[y * w + x] = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
    }
  }
  const rad = Math.max(3, Math.round(0.012 * Math.max(w, h)));
  const q = cutGuided(gray, A0, w, h, rad, opt.eps || 2e-3), alpha = new Float32Array(N);
  for (let i = 0; i < N; i++) { let a = (q[i] - 0.38) / 0.3; alpha[i] = a < 0 ? 0 : a > 1 ? 1 : a; if (A0[i] === 0 && alpha[i] < 0.5) alpha[i] = 0; }
  /* 6. remove the backdrop colour from the edge pixels */
  const bgm = new Float32Array(N), br = new Float32Array(N), bgc = new Float32Array(N), bb = new Float32Array(N);
  for (let i = 0; i < N; i++) if (alpha[i] < 0.02) { bgm[i] = 1; br[i] = d[i * 4]; bgc[i] = d[i * 4 + 1]; bb[i] = d[i * 4 + 2]; }
  const R2 = Math.max(4, rad), mM = cutBox(bgm, w, h, R2), mR = cutBox(br, w, h, R2), mG = cutBox(bgc, w, h, R2), mBl = cutBox(bb, w, h, R2);
  let minx = w, miny = h, maxx = -1, maxy = -1;
  for (let p = 0; p < N; p++) {
    const i = p * 4, a = alpha[p];
    if (a <= 0.003) { d[i] = d[i + 1] = d[i + 2] = d[i + 3] = 0; continue; }
    if (a < 0.98 && mM[p] > 0.02) {
      const br2 = mR[p] / mM[p], bg2 = mG[p] / mM[p], bb2 = mBl[p] / mM[p], u = (v, b) => { v = (v - (1 - a) * b) / Math.max(a, 0.25); return v < 0 ? 0 : v > 255 ? 255 : Math.round(v); };
      d[i] = u(d[i], br2); d[i + 1] = u(d[i + 1], bg2); d[i + 2] = u(d[i + 2], bb2);
    }
    d[i + 3] = Math.round(a * 255);
    if (a > 0.03) { const x = p % w, y = (p - x) / w; if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y; }
  }
  if (maxx < 0) return null;
  return { minx, miny, maxx, maxy };
}

/* how well the cut follows real edges of the picture: mean gradient under the boundary of the opaque area (a cut through a smooth product or along a soft shadow scores low) */
function cutEdgeScore(orig, res, w, h) {
  const s = cutBlur(orig, w, h), gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) gray[i] = 0.299 * s[i * 4] + 0.587 * s[i * 4 + 1] + 0.114 * s[i * 4 + 2];
  let sum = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const p = y * w + x; if (res[p * 4 + 3] <= 127) continue;
    if (res[(p - 1) * 4 + 3] > 127 && res[(p + 1) * 4 + 3] > 127 && res[(p - w) * 4 + 3] > 127 && res[(p + w) * 4 + 3] > 127) continue;
    const gx = gray[p + 1] - gray[p - 1], gy = gray[p + w] - gray[p - w]; sum += Math.hypot(gx, gy); n++;
  }
  return n ? sum / n : 0;
}
/* plain backdrop engine first (3 strengths); when the backdrop is not plain / smooth, the smart engine (unless opts.smart === false) */
function cutAuto(d, w, h, opt) {
  opt = opt || {};
  for (const o of [{}, { tol: 60, step: 22, min: 0.6 }, { tol: 80, step: 30, min: 0.5 }]) {
    const c = new Uint8ClampedArray(d), r = cutFlat(c, w, h, Object.assign({}, opt, o));
    if (r) { d.set(c); return r; }
  }
  if (opt.smart === false) return null;
  const c = new Uint8ClampedArray(d), r = cutSmart(c, w, h, opt);
  if (r) { d.set(c); return r; }
  return null;
}

/* ====================================================== canvas wrappers ====================================================== */
function cutCanvas(im, opt, fn) {
  opt = opt || {};
  const maxS = opt.max || 1400;
  let w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
  if (!w || !h) return null;
  const k = Math.min(1, maxS / Math.max(w, h));
  w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.drawImage(im, 0, 0, w, h);
  const id = c.getImageData(0, 0, w, h), res = fn(id.data, w, h, opt);
  if (!res) return null;
  c.putImageData(id, 0, 0);
  let { minx, miny, maxx, maxy } = res;
  const pad = Math.round(Math.max(maxx - minx, maxy - miny) * 0.02) + 2;
  minx = Math.max(0, minx - pad); miny = Math.max(0, miny - pad); maxx = Math.min(w - 1, maxx + pad); maxy = Math.min(h - 1, maxy + pad);
  const out = document.createElement('canvas'); out.width = maxx - minx + 1; out.height = maxy - miny + 1;
  out.getContext('2d').drawImage(cv, minx, miny, out.width, out.height, 0, 0, out.width, out.height);
  out.__cut = true;
  return out;
}
function cutoutBg(im, opt) { return cutCanvas(im, opt, cutFlat); }
function cutoutSmart(im, opt) { return cutCanvas(im, Object.assign({ max: 1200 }, opt), cutSmart); }
function cutoutTry(im, opt) { return cutCanvas(im, Object.assign({ max: 1200 }, opt), cutAuto); }
/* white backgrounds only (Amazon import) */
function cutoutWhite(im, opt) { return cutoutBg(im, Object.assign({}, opt, { white: true })); }

/* canvas -> Image that remembers it is a cut-out (so templates can place it without a box) */
function cutoutToImage(cv) {
  return new Promise((resolve, reject) => {
    cv.toBlob(blob => {
      if (!blob) return reject(new Error('png'));
      const url = URL.createObjectURL(blob), im = new Image();
      im.onload = () => { im.__cut = true; resolve({ im, url }); };
      im.onerror = () => reject(new Error('png'));
      im.src = url;
    }, 'image/png');
  });
}
if (typeof module !== 'undefined' && module.exports) module.exports = { cutFlat, cutSmart, cutAuto, cutEdgeScore };
