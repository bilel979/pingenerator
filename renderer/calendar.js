/* Pin Generator v33 - Pinterest calendar + bulk-upload CSV, one calendar per site.
   Every site (domain) has its own calendar, settings, boards list, image URL format and CSV.
   Pins are added from the pins section (a pin can be added only once), scheduled on a month calendar
   (drag them onto days or auto-schedule; max 10 pins per day; never in the past), edited per pin,
   and exported in the CSV format Pinterest "Bulk create Pins" expects. Images are named after the pin title.
   Entries (with their images) are kept in IndexedDB, so the calendar survives closing the app. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const ymdU = d => d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  const parseYmd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
  const host = u => { try { return new URL(/^https?:/i.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, '').toLowerCase(); } catch (e) { return ''; } };
  const GAP_MIN = 120;                                 // minimum minutes between two pins of the same day
  const MAX_DAY = 10;                                  // max pins per day (per site)

  /* ---------- state ---------- */
  const DEF = { keywords: '', desc: '', link: '', gapDays: 3, time: '09:00', start: '', tz: 'local', skipExported: true, includeUnsched: false };
  const legacy = lsGet('pg_cal_settings', {});         // v14/v15 settings were shared by all sites: used as the starting point of each site
  const ALLS = lsGet('pg_cal_settings_v16', {});       // domain -> settings of that site
  const SITES = lsGet('pg_cal_sites', {});             // domain -> {boards:[...], board:'default board', urlFormat}
  let curSite = lsGet('pg_cal_site', '');
  let S = Object.assign({}, DEF);
  let entries = [], db = null, view = new Date(), dragId = null, editing = null, dayOpen = '', editKw = [];
  view.setDate(1);
  function siteS(d) {
    if (!ALLS[d]) ALLS[d] = Object.assign({}, DEF, { keywords: legacy.keywords || '', desc: legacy.desc || '', link: legacy.link || '', tz: legacy.tz || 'local' });
    const x = ALLS[d];
    if (x.gapDays == null) x.gapDays = 3;
    if (!x.time) x.time = parseTimes(x.times)[0];          // v23: one publish time (the first of the old list)
    return x;
  }
const BOARDS_V22 = {
  "sugarflavors.com": [
    "FOOD Favorites",
    "Chef Of The Kitchen",
    "Low Carb Recipes",
    "Classic Cake Recipes",
    "Cream Recipes",
    "French pastries",
    "Easy & Delicious Breakfast Ideas",
    "Sweet Seasons Dessert Recipes",
    "mexican food recipes",
    "Cookies Recipes",
    "Cake Recipes",
    "Homemade Bread Recipes",
    "Delicious Seafood Recipes (Fast & Tasty)",
    "Quick and Budget Savory Meals",
    "Savory Recipes You Will Love",
    "Easy Cream Recipes",
    "Bread Recipes",
    "Soft and Chewy Cookie Recipes"
  ],
  "polishandplush.com": [
    "Fall Decor Ideas",
    "French Tip Nails",
    "Nails Ideas",
    "Home Decor Inspiration"
  ],
  "decorescape.com": [
    "Bathroom Decor Ideas",
    "Bedroom Decor Inspiration",
    "christmas 2026",
    "Cottage Living Room",
    "Cozy Living Room Styling",
    "DIY Home Decor & Decorating Ideas",
    "Dorm Room Ideas",
    "Easy and Cheap Crafts",
    "Entryway Decor Ideas",
    "Entryway Organization",
    "fall room decor",
    "Fun DIY Projects To Make | Creative Craft Ideas",
    "Halloween Decor Ideas",
    "Home Organization Ideas | Smart Storage Tips",
    "Kitchen Decor Inspiration",
    "Kitchen Organization Ideas",
    "Living Room Decor Ideas",
    "Minimal Bathroom Styling",
    "Seasonal Decor Ideas & Styling Tips",
    "Small Backyard & Budget Outdoor Decor",
    "Small Bedroom Ideas",
    "Small Home Storage Hacks",
    "Small Kitchen Ideas",
    "Summer DIY Ideas",
    "Teen Bedroom Ideas | Aesthetic Room Decor",
    "thanksgiving decorations",
    "Trendy Wall Decor",
    "Western Home Decor inspiration"
  ]
};
  const BOARDS_V27 = { 'decorescape.com': ['Handmade Christmas Gift & Craft Ideas'] };
  /* the built-in board lists are added once per site (v22); boards you add or delete later are never touched */
  function siteCfg(d) {
    const cfg = SITES[d] || (SITES[d] = { boards: [], board: legacy.board || '', urlFormat: '' });
    if (!cfg.seed22 && BOARDS_V22[d]) { BOARDS_V22[d].forEach(b => { if (!cfg.boards.includes(b)) cfg.boards.push(b); }); cfg.seed22 = true; saveH(); }
    if (!cfg.seed27 && BOARDS_V27[d]) { BOARDS_V27[d].forEach(b => { if (!cfg.boards.includes(b)) cfg.boards.push(b); }); cfg.seed27 = true; saveH(); }   // boards added later: added once to existing lists too
    return cfg;
  }
  const saveS = () => lsSet('pg_cal_settings_v16', ALLS);
  const saveH = () => lsSet('pg_cal_sites', SITES);
  function setSite(d) { curSite = d; S = siteS(d); lsSet('pg_cal_site', d); }

  /* ---------- IndexedDB ---------- */
  const STORE = 'cal';
  function idbOpen() {
    return new Promise((res, rej) => {
      try { const r = indexedDB.open('pin-generator', 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); }
    });
  }
  const store = m => db.transaction(STORE, m).objectStore(STORE);
  const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const idbAll = () => db ? req(store('readonly').getAll()) : Promise.resolve([]);
  const idbPut = e => db ? req(store('readwrite').put(e)).catch(() => 0) : Promise.resolve();
  const idbDel = id => db ? req(store('readwrite').delete(id)).catch(() => 0) : Promise.resolve();

  /* ---------- helpers ---------- */
  const slugify = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'pin';
  const mine = () => entries.filter(e => e.domain === curSite);
  /* every image is named after its pin title; duplicate titles of the same site get -2, -3 ... */
  function fileMap() {
    const seen = {}, out = {};
    entries.slice().sort((a, b) => a.created - b.created).forEach(e => { const b = slugify(e.title), k = e.domain + '|' + b; seen[k] = (seen[k] || 0) + 1; out[e.id] = seen[k] > 1 ? b + '-' + seen[k] : b; });
    return out;
  }
  const fileBase = e => fileMap()[e.id] || slugify(e.title);
  const fileOf = e => fileBase(e) + '.jpg';
  function nameOf(title, selfId, dom) {
    const base = slugify(title), m = fileMap(), taken = new Set(entries.filter(e => e.id !== selfId && e.domain === dom).map(e => m[e.id]));
    let n = base, i = 2; while (taken.has(n)) n = base + '-' + (i++);
    return n;
  }
  const defFormat = dom => 'https://' + String(dom).replace(/^www\./, '') + '/wp-content/uploads/{name}';
  /* image URL of a pin: the site's URL format with the file name filled in; {name}=title.jpg {slug}=title {domain} {year} {month} {day} */
  function formatUrl(dom, slug) {
    const cfg = siteCfg(dom), d = new Date(); let f = (cfg.urlFormat || '').trim() || defFormat(dom);
    const name = slug + '.jpg';
    f = f.replace(/\{domain\}/gi, String(dom).replace(/^www\./, '')).replace(/\{year\}/gi, d.getFullYear()).replace(/\{month\}/gi, pad(d.getMonth() + 1)).replace(/\{day\}/gi, pad(d.getDate()));
    if (/\{(name|slug)\}/i.test(f)) return f.replace(/\{name\}/gi, name).replace(/\{slug\}/gi, slug);
    return f.replace(/\/*$/, '/') + name;
  }
  function parseBoards(text, thisDomain) {
    const per = {}, push = (d, b) => { b = b.trim(); if (!b) return; (per[d] = per[d] || []); if (!per[d].includes(b)) per[d].push(b); };
    String(text || '').split(/\r?\n/).forEach(line => {
      line = line.trim(); if (!line) return;
      const cells = []; line.replace(/("([^"]*(?:""[^"]*)*)"|[^,\t;]*)([,\t;]|$)/g, (m, a, q) => { cells.push(q != null ? q.replace(/""/g, '"') : a); return ''; });
      const cs = cells.map(x => x.trim()).filter((x, i, a) => !(i === a.length - 1 && x === '' && a.length > 1));
      if (cs.length >= 2 && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(cs[0])) push(cs[0].toLowerCase().replace(/^www\./, ''), cs.slice(1).join(', '));   // "site,board" rows
      else if (!/^(boards?|board name|pinterest board|name)$/i.test(cs[0])) push(thisDomain, cs[0]);
    });
    return per;
  }
  const kwArr = s => String(s || '').split(/[,;]/).map(x => x.replace(/^#+/, '').trim().toLowerCase()).filter((x, i, a) => x && a.indexOf(x) === i);
  const kwStr = a => a.join(', ');
  /* v24.2: a day never holds the same URL twice (the pin's link, or an image URL typed by hand) */
  const normUrl = u => String(u || '').trim().toLowerCase().replace(/#.*$/, '').replace(/\/+$/, '');
  const urlKeys = e => [normUrl(e.link), normUrl(e.mediaUrl)].filter(Boolean);
  function dupWith(e, ds, domain) {
    const ks = urlKeys(e); if (!ds || !ks.length) return null;
    return entries.find(x => x.id !== e.id && x.domain === (domain || e.domain) && x.date === ds && urlKeys(x).some(k => ks.includes(k))) || null;
  }
  /* what is wrong with a pin: err = Pinterest would refuse or misplace it, warn = worth a look */
  function issuesOf(e) {
    const err = [], warn = [];
    if (!clip(e.title, 500)) err.push('no title'); else if (String(e.title).length > 100) err.push('title is over 100 characters');
    if (!e.board) err.push('no board');
    if (e.date && e.time && entries.some(x => x.id !== e.id && x.domain === e.domain && x.date === e.date && x.time && Math.abs(toMin(x.time) - toMin(e.time)) < GAP_MIN)) err.push('less than 2 hours from another pin that day');
    if (e.date && dupWith(e, e.date, e.domain)) err.push('same link as another pin that day');
    if (String(e.desc || '').length > 500) err.push('description is over 500 characters');
    if (e.date) {
      const t = new Date(utcStamp(e) + 'Z').getTime();
      if (t < Date.now()) err.push('the date has passed'); else if (t > Date.now() + 30 * 864e5) warn.push('more than 30 days ahead');
    }
    if (!String(e.link || '').trim()) warn.push('no link');
    if (!String(e.desc || '').trim()) warn.push('no description');
    if (!kwArr(e.keywords).length) warn.push('no keywords');
    return { err, warn };
  }
  const sevOf = is => is.err.length ? 'bad' : is.warn.length ? 'warn' : '';
  const sameHost = (link, dom) => host(link) && host(link) === host(dom);
  function fillDesc(st, title, post) {
    const ex = post && post.excerpt ? post.excerpt : '';
    if (st.desc && st.desc.trim()) return clip(st.desc.replace(/\{title\}/gi, title).replace(/\{excerpt\}/gi, ex).replace(/\{post\}/gi, post ? post.title : title), 500);
    return clip(ex || title, 500);
  }
  function parseTimes(s) {
    const t = String(s || '').split(/[,;\s]+/).filter(x => /^\d{1,2}:\d{2}$/.test(x)).map(x => { const [h, m] = x.split(':'); return pad(Math.min(23, +h)) + ':' + pad(Math.min(59, +m)); });
    return t.length ? t : ['09:00'];
  }
  /* "today" and "now" in the time zone the times are typed in (my time zone or UTC) */
  const todayStr = () => S.tz === 'utc' ? ymdU(new Date()) : ymd(new Date());
  const nowMins = () => { const d = new Date(); return S.tz === 'utc' ? d.getUTCHours() * 60 + d.getUTCMinutes() : d.getHours() * 60 + d.getMinutes(); };
  const toMin = t => { const [h, m] = String(t).split(':'); return (+h) * 60 + (+m); };
  const byWhen = (a, b) => (a.date + ' ' + (a.time || '')).localeCompare(b.date + ' ' + (b.time || ''));
  const onDay = ds => mine().filter(e => e.date === ds).sort(byWhen);
  const fmtMin = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  /* a time is free when it is in the future (today) and at least 2 hours from every other pin of that day */
  function timeOk(ds, min, selfId) {
    if (ds === todayStr() && min <= nowMins() + 15) return false;
    return !onDay(ds).some(e => e.id !== selfId && e.time && Math.abs(toMin(e.time) - min) < GAP_MIN);
  }
  /* the free time closest to the wanted one (later first), or null when the day is full */
  function freeTime(ds, selfId, pref) {
    if (onDay(ds).filter(e => e.id !== selfId).length >= MAX_DAY) return null;
    const p = toMin(pref || S.time || '09:00');
    for (let d = 0; d <= 1439; d += 5) for (const m of [p + d, p - d]) if (m >= 0 && m <= 1439 && timeOk(ds, m, selfId)) return fmtMin(m);
    return null;
  }
  const tzLabel = () => { const o = -new Date().getTimezoneOffset(), a = Math.abs(o); return 'UTC' + (o < 0 ? '-' : '+') + pad(Math.floor(a / 60)) + ':' + pad(a % 60); };
  const siteList = () => {
    const doms = new Set([...document.querySelectorAll('input[name=dom]')].map(r => r.value.toLowerCase()));
    entries.forEach(e => e.domain && doms.add(e.domain)); Object.keys(SITES).forEach(d => doms.add(d));
    return [...doms].filter(Boolean).sort();
  };

  /* ---------- v24.5: the best board for a pin (words of the title / keywords / description against the words of each board name) ---------- */
  const BP_STOP = new Set('a an the and or of for to in on at with your you our my is are be this that these those it its from by as how what best top easy simple cute beautiful pretty ideas idea inspiration inspo tips tip ways way make made new more most very will can try copy love look looks pin pins save favorites favorite favourite'.split(' '));
  function bpStem(w) {
    w = String(w).toLowerCase();
    if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
    if (w.length > 4 && w.endsWith('ie')) return w.slice(0, -2) + 'y';
    if (w.length > 4 && /(ches|shes|xes|sses)$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
    return w;
  }
  const BP_GROUPS = ['recipe food dinner lunch meal cook dish cuisine breakfast brunch snack appetizer', 'cake dessert sweet cupcake cookie pie pastry brownie cream chocolate sugar bake treat', 'bread bake loaf dough bun roll',
    'seafood fish salmon shrimp', 'nail manicure polish gel acrylic', 'decor decorate decoration decorating style styling design interior', 'home house room apartment space', 'kitchen cabinet pantry countertop backsplash cook',
    'bathroom bath shower vanity toilet', 'bedroom bed nightstand', 'living sofa couch fireplace lounge', 'organization organize storage declutter shelf closet bin hack', 'diy craft handmade project make',
    'christmas xmas holiday santa tree ornament winter', 'halloween spooky pumpkin', 'thanksgiving turkey harvest fall autumn pumpkin', 'summer beach pool', 'outdoor backyard garden patio porch yard', 'entryway entry foyer hallway mudroom door',
    'wall gallery frame art mirror', 'teen dorm college student', 'western rustic farmhouse cottage country boho', 'budget cheap small tiny affordable', 'low carb keto healthy', 'mexican taco burrito salsa', 'french pastry croissant', 'breakfast pancake waffle egg']
    .map(g => g.split(' ').map(bpStem));
  const BP_REL = {};
  BP_GROUPS.forEach((g, i) => g.forEach(w => { (BP_REL[w] = BP_REL[w] || []).push(i); }));
  function bpTokens(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w && !BP_STOP.has(w) && (w.length >= 3 || /^\d+$/.test(w) && w.length === 4)).map(bpStem);
  }
  /* boards: array of names; pin: {title, desc, keywords}; usage: {board: number of pins already there}. Returns the best board name or '' when nothing fits. */
  function pgBestBoard(boards, pin, usage) {
    if (!boards || !boards.length) return '';
    usage = usage || {};
    const bt = boards.map(b => [...new Set(bpTokens(b))]), df = {};
    bt.forEach(ts => ts.forEach(t => { df[t] = (df[t] || 0) + 1; }));
    const idf = t => Math.log(1 + boards.length / (df[t] || 1));
    const pw = {};                                          // pin word -> weight (title 3, keywords 2, description 1)
    const put = (list, w) => list.forEach(t => { if (!pw[t] || pw[t] < w) pw[t] = w; });
    const tt = bpTokens(pin.title); put(tt, 3); put(bpTokens(String(pin.keywords || '').replace(/[,;]/g, ' ')), 2); put(bpTokens(pin.desc), 1);
    const relW = {};                                        // group -> best weight of a pin word in that group
    Object.keys(pw).forEach(t => (BP_REL[t] || []).forEach(g => { if (!relW[g] || relW[g] < pw[t]) relW[g] = pw[t]; }));
    const bigrams = new Set(); for (let i = 0; i + 1 < tt.length; i++) bigrams.add(tt[i] + ' ' + tt[i + 1]);
    const scores = bt.map((ts, bi) => {
      if (!ts.length) return 0;
      let sc = 0, den = 0;
      ts.forEach(t => {
        const wi = idf(t); den += wi;
        if (pw[t]) sc += wi * pw[t];
        else { let r = 0; (BP_REL[t] || []).forEach(g => { if (relW[g] && relW[g] > r) r = relW[g]; }); sc += wi * r * 0.5; }
      });
      const raw = bpTokens(boards[bi]); for (let i = 0; i + 1 < raw.length; i++) if (bigrams.has(raw[i] + ' ' + raw[i + 1])) sc += 2;
      return sc / Math.sqrt(den);
    });
    const best = Math.max(...scores); if (!(best > 0)) return '';
    const near = boards.map((b, i) => i).filter(i => scores[i] >= best * 0.92);
    near.sort((a, b) => (usage[boards[a]] || 0) - (usage[boards[b]] || 0) || scores[b] - scores[a]);   // among equally good boards, the one with the fewest pins
    return boards[near[0]];
  }
  const boardUsage = domain => { const u = {}; entries.forEach(x => { if (x.domain === domain && x.board) u[x.board] = (u[x.board] || 0) + 1; }); return u; };
  const autoBoardOn = domain => siteCfg(domain).auto !== false;
  function pickBoard(e, usage) { const cfg = siteCfg(e.domain); return pgBestBoard(cfg.boards, { title: e.title, desc: e.desc, keywords: e.keywords }, usage || boardUsage(e.domain)) || cfg.board || ''; }
  /* re-pick the best board for every pin of a site that was not exported yet */
  function repickBoards(dom) {
    const cfg = siteCfg(dom); if (!cfg.boards.length) return setStatus('Import or type the boards of ' + dom + ' first.');
    const usage = {}; entries.forEach(e => { if (e.domain === dom && e.exportedAt && e.board) usage[e.board] = (usage[e.board] || 0) + 1; });
    let n = 0, total = 0;
    entries.filter(e => e.domain === dom && !e.exportedAt).sort((a, b) => a.created - b.created).forEach(e => {
      const b = pgBestBoard(cfg.boards, { title: e.title, desc: e.desc, keywords: e.keywords }, usage) || cfg.board || e.board || '';
      usage[b] = (usage[b] || 0) + 1; total++; if (b !== e.board) { e.board = b; idbPut(e); n++; }
    });
    render(); setStatus('Best board picked for ' + total + ' pin' + (total === 1 ? '' : 's') + ' of ' + dom + ' (' + n + ' changed).');
  }

  /* ---------- adding pins (each pin only once) ---------- */
  async function add(list, opts) {
    let n = 0, skipped = 0; const touched = {}, made = [];
    for (const p of list) {
      if (p.calId && entries.some(x => x.id === p.calId)) { skipped++; continue; }
      const blob = await blobOf(p.cv);
      const th = document.createElement('canvas'); th.width = 240; th.height = Math.round(240 * p.cv.height / p.cv.width);
      th.getContext('2d').drawImage(p.cv, 0, 0, th.width, th.height);
      const title = clip(p.raw, 100);
      const domain = String(p.dom || (document.querySelector('input[name=dom]:checked') || {}).value || '').toLowerCase().replace(/^www\./, '');
      const st = siteS(domain), post = window.lastPost && sameHost(window.lastPost.link, domain) ? window.lastPost : null;
      const e = { id: uid(), title, desc: (p.desc && p.desc.trim()) ? clip(p.desc, 500) : fillDesc(st, title, post), board: '', link: (st.link || '').trim() || (post && post.link) || '', keywords: (p.kw && p.kw.length) ? kwStr(p.kw) : st.keywords,
        date: '', time: '', domain, blob, thumb: th.toDataURL('image/jpeg', .74), mediaUrl: '', exportedAt: 0, created: Date.now() };
      e.board = autoBoardOn(domain) ? pickBoard(e) : (siteCfg(domain).board || '');
      entries.push(e); await idbPut(e); p.calId = e.id; n++; touched[domain] = 1; made.push(e.id);
    }
    const ds = Object.keys(touched);
    if (ds.length && !ds.includes(curSite)) setSite(ds[0]);
    syncInputs(); render();
    if (opts && opts.date) made.forEach(id => moveTo(id, opts.date));
    const scheduled = opts && opts.date ? made.filter(id => { const x = entries.find(y => y.id === id); return x && x.date === opts.date; }).length : 0;
    return { n, skipped, sites: ds, ids: made, scheduled };
  }

  /* ---------- scheduling ---------- */
  function autoSchedule() {
    const todo = mine().filter(e => !e.date).sort((a, b) => a.created - b.created);
    if (!todo.length) return setStatus('There are no unscheduled pins for ' + curSite + '.');
    const gap = Math.max(1, Math.min(7, +S.gapDays || 3)), today = todayStr(); let d = parseYmd(S.start), done = 0;
    if (!d || ymd(d) < today) { d = parseYmd(today); S.start = today; saveS(); $('csStart').value = today; }
    todo.forEach(e => {                                  // one pin per day, one pin every N days
      let t = null, guard = 0;
      while (guard++ < 800) { const ds = ymd(d); if (!onDay(ds).length) { t = freeTime(ds, e.id, S.time); if (t) break; } d.setDate(d.getDate() + 1); }
      if (!t) return;
      e.date = ymd(d); e.time = t; idbPut(e); done++; d.setDate(d.getDate() + gap);
    });
    const first = parseYmd(S.start); if (first) view = new Date(first.getFullYear(), first.getMonth(), 1);
    render(); setStatus(done + ' pins scheduled for ' + curSite + ': 1 pin every ' + gap + (gap === 1 ? ' day' : ' days') + ' at ' + (S.time || '09:00') + '.');
  }
  function clearDates() { mine().forEach(e => { if (e.date) { e.date = ''; e.time = ''; idbPut(e); } }); render(); setStatus('All dates cleared for ' + curSite + '.'); }
  function moveTo(id, ds) {
    const e = entries.find(x => x.id === id); if (!e) return;
    if (!ds) { e.date = ''; e.time = ''; }
    else {
      if (ds < todayStr()) { setStatus('You cannot schedule a pin in the past.'); return; }
      if (e.date !== ds && dupWith(e, ds, e.domain)) { setStatus('Another pin of that day already uses the same link. Choose another day.'); return; }
      if (e.date !== ds) {
        const t = freeTime(ds, e.id, e.time || S.time);
        if (!t) { setStatus('No free time left on that day (at least 2 hours between pins, maximum ' + MAX_DAY + '). Choose another day.'); return; }
        e.date = ds; e.time = t;
      }
    }
    idbPut(e); render();
  }

  /* ---------- export (per site) ---------- */
  function utcStamp(e) {
    if (!e.date) return '';
    const [y, m, d] = e.date.split('-').map(Number), [hh, mm] = String(e.time || '09:00').split(':').map(Number);
    if (siteS(e.domain).tz === 'utc') return e.date + 'T' + pad(hh) + ':' + pad(mm) + ':00';
    return new Date(y, m - 1, d, hh, mm).toISOString().slice(0, 19);        // local time -> UTC, as Pinterest expects
  }
  const mediaUrl = (e, fm) => (e.mediaUrl && e.mediaUrl.trim()) || formatUrl(e.domain, (fm && fm[e.id]) || fileBase(e));
  const csvCell = v => { v = String(v == null ? '' : v).replace(/[\r\n]+/g, ' '); return /[",]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  /* v33: Pinterest refuses a CSV where the same Link appears on more than one pin ("Duplicate Pin link").
     The first pin keeps its link; later pins with the same link get ?pin=2, ?pin=3 ... (the page that opens is the same). */
  function linkMap(list) {
    const seen = {}, out = {};
    list.forEach(e => {
      const l = String(e.link || '').trim(); if (!l) { out[e.id] = ''; return; }
      const k = normUrl(l); seen[k] = (seen[k] || 0) + 1;
      out[e.id] = seen[k] > 1 ? l.replace(/#.*$/, '') + (l.includes('?') ? '&' : '?') + 'pin=' + seen[k] : l;
    });
    return out;
  }
  function dupLinkCount(list) { const lm = linkMap(list); return list.filter(e => e.link && lm[e.id] !== String(e.link).trim()).length; }
  function buildCsv(list, lm) {
    const fm = fileMap(); lm = lm || linkMap(list);
    const rows = [['Title', 'Media URL', 'Pinterest board', 'Thumbnail', 'Description', 'Link', 'Publish date', 'Keywords']]
      .concat(list.map(e => [clip(e.title, 100), mediaUrl(e, fm), e.board, '', clip(e.desc, 500), lm[e.id], utcStamp(e), e.keywords]));
    return rows.map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
  }
  function exportList() {
    return mine().filter(e => (e.date || S.includeUnsched) && !(S.skipExported && e.exportedAt)).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || (a.time || '').localeCompare(b.time || ''));
  }
  function problems(list) {
    const out = [], now = Date.now(), lim = now + 30 * 864e5, perDay = {};
    mine().forEach(e => { if (e.date) perDay[e.date] = (perDay[e.date] || 0) + 1; });
    Object.keys(perDay).sort().forEach(d => { if (perDay[d] > MAX_DAY) out.push(d + ': ' + perDay[d] + ' pins (maximum ' + MAX_DAY + ' per day)'); });
    list.forEach((e, i) => {
      const w = [], tag = '#' + (i + 1) + ' ' + clip(e.title, 28);
      if (!e.title) w.push('no title');
      if (!e.board) w.push('no board');
      if (!e.link) w.push('no link');
      if (issuesOf(e).err.some(x => /2 hours/.test(x))) w.push('less than 2 hours from another pin');
      if (issuesOf(e).err.some(x => /same link/.test(x))) w.push('same link as another pin that day');
      if (!e.date) w.push('no date: it would publish immediately');
      else { const t = new Date(utcStamp(e) + 'Z').getTime(); if (t < now) w.push('date is in the past'); if (t > lim) w.push('more than 30 days ahead'); }
      if (w.length) out.push(tag + ': ' + w.join(', '));
    });
    return out;
  }
  function setStatus(t) { const el = $('calStatus'); if (el) el.textContent = t; }
  async function save(files, csvOnly) {
    if (!window.desktop) {                     // plain browser fallback
      for (const f of files) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f.data])); a.download = f.name.split('/').pop(); a.click(); }
      return { canceled: false, dir: 'your downloads folder' };
    }
    if (csvOnly && files.length === 1) { const r = await window.desktop.saveText(files[0].name, new TextDecoder().decode(files[0].data)); return r.canceled ? r : { canceled: false, dir: r.path }; }
    return window.desktop.saveFolder(files);
  }
  const enc = s => new TextEncoder().encode(s).buffer;
  function csvFiles(list) {
    const parts = []; for (let i = 0; i < list.length; i += 200) parts.push(list.slice(i, i + 200));   // Pinterest accepts up to 200 pins per file
    const lm = linkMap(list);   // unique links across the whole export
    return parts.map((p, i) => ({ name: 'pinterest-pins-' + slugify(curSite) + (parts.length > 1 ? '-part' + (i + 1) : '') + '.csv', data: enc(buildCsv(p, lm)) }));
  }
  /* mode: 'csv' = CSV only, 'folder' = CSV + an "images" folder next to it, 'images' = only the images */
  async function doExport(mode) {
    const list = exportList();
    if (!list.length) return setStatus(S.includeUnsched ? 'There are no pins to export for ' + curSite + '.' : 'Schedule some pins first (or tick "Include unscheduled pins").');
    const files = mode === 'images' ? [] : csvFiles(list);
    if (mode !== 'csv') { const fm = fileMap(); for (const e of list) files.push({ name: (mode === 'folder' ? 'images/' : '') + (fm[e.id] || slugify(e.title)) + '.jpg', data: await e.blob.arrayBuffer() }); }
    setStatus('Choose where to save…');
    try {
      const r = await save(files, mode === 'csv');
      if (r.canceled) return setStatus('Export cancelled.');
      if (mode !== 'images') { const now = Date.now(); list.forEach(e => { e.exportedAt = now; idbPut(e); }); }
      render();
      setStatus(mode === 'images' ? list.length + ' images saved to ' + r.dir + '.' : 'Saved ' + list.length + ' pins of ' + curSite + (mode === 'folder' ? ' (CSV + images folder)' : '') + ' to ' + r.dir + '. In Pinterest: Create > Bulk create Pins.');
    } catch (err) { setStatus('Could not save: ' + (err && err.message || 'error')); }
  }

  /* ---------- UI ---------- */
  const CSS = `
.cal-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.cal-top strong{font-size:15px}.cal-sp{flex:1}
.cal-btn{border:1px solid var(--line);background:transparent;color:var(--text);border-radius:999px;padding:6px 12px;font:inherit;font-weight:600;cursor:pointer}
.cal-btn:hover{border-color:var(--accent)}.cal-btn.p{background:var(--accent);border-color:var(--accent);color:#fff}
.cal-btn[disabled]{opacity:.45;cursor:default}
.cal-btn.dng{border-color:#d93025;color:#d93025}.cal-btn.dng.arm{background:#d93025;color:#fff}
.cal-month{min-width:150px;text-align:center;font-weight:700}
.cal-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.cal-tab{border:1.5px solid var(--line);background:transparent;color:var(--text);border-radius:10px;padding:7px 12px;font:inherit;font-weight:700;cursor:pointer}
.cal-tab small{font-weight:600;color:var(--muted);margin-left:4px}
.cal-tab.sel{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,transparent)}
.cal-det{border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:8px 0}
.cal-det summary{cursor:pointer;font-weight:600}
.cal-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px 12px;margin-top:10px}
.cal-f label{display:block;font-size:12px;font-weight:600;color:var(--muted);margin-bottom:3px}
.cal-tray{border:1.5px dashed var(--line);border-radius:10px;padding:8px;margin:8px 0}
.cal-tray.over{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 8%,transparent)}
.cal-tray h4{margin:0 0 6px;font-size:12px;color:var(--muted);font-weight:700}
.cal-trayi{display:flex;flex-wrap:wrap;gap:6px}
.cal-sched{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin-top:8px}
.cal-sched>div{min-width:0}.cal-sched label{display:block;font-size:12px;font-weight:600;color:var(--muted);margin-bottom:3px}
.cal-sched input{padding:6px 8px}
.cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:8px}
.cal-dow{font-size:11px;color:var(--muted);text-align:center;font-weight:700;padding:2px 0}
.cal-day{min-height:96px;border:1px solid var(--line);border-radius:8px;padding:3px;background:var(--bg);overflow:hidden}
.cal-day.oth{opacity:.4}.cal-day.today{border-color:var(--accent)}
.cal-day.past{background:repeating-linear-gradient(135deg,transparent 0 7px,rgba(127,127,127,.12) 7px 8px);cursor:not-allowed}
.cal-day.past .cal-n{opacity:.5}
.cal-day.over{background:color-mix(in srgb,var(--accent) 12%,transparent);border-color:var(--accent)}
.cal-day.far{background-image:repeating-linear-gradient(45deg,transparent 0 6px,rgba(127,127,127,.09) 6px 12px)}
.cal-nr{display:flex;align-items:center;justify-content:space-between;margin:0 0 2px 2px;gap:3px}
.cal-n{font-size:11px;color:var(--muted)}
.cal-c{font-size:10px;font-weight:800;color:#fff;background:var(--accent);border-radius:999px;padding:1px 7px;white-space:nowrap}
.cal-c.full{background:#d93025}
.cal-items{display:flex;flex-wrap:wrap;gap:3px}
.cal-it{position:relative;width:calc(50% - 2px);max-width:56px;border-radius:5px;overflow:hidden;cursor:grab;border:1px solid var(--line);background:var(--surface)}
.cal-it img{display:block;width:100%;height:auto;pointer-events:none}
.cal-it i{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.62);color:#fff;font:700 9px/1.5 system-ui;text-align:center;font-style:normal}
.cal-it.done{outline:2px solid #22a06b}
.cal-more{font-size:10px;color:var(--muted);align-self:center}
.cal-it.bad{outline:3px solid #d93025;border-color:#d93025}.cal-it.warn{outline:2px solid #f5a623;border-color:#f5a623}
.cal-flag{position:absolute;top:2px;right:2px;width:15px;height:15px;border-radius:50%;background:#d93025;color:#fff;font:800 10px/15px system-ui;text-align:center;box-shadow:0 0 0 2px #fff}
.cal-it.warn .cal-flag{background:#f5a623}
.cal-day.has-bad{border:2px solid #d93025;background:color-mix(in srgb,#d93025 10%,var(--bg))}
.cal-day.has-warn{border:2px solid #f5a623;background:color-mix(in srgb,#f5a623 9%,var(--bg))}
.cal-w{font-size:10px;font-weight:800;color:#d93025;white-space:nowrap}.cal-day.has-warn .cal-w{color:#c77d00}
.cal-tab .bd{background:#d93025;color:#fff;border-radius:999px;padding:0 6px;font-size:10px;font-weight:800;margin-left:5px}
.cal-dcard.bad{border:2px solid #d93025;background:color-mix(in srgb,#d93025 7%,var(--bg))}.cal-dcard.warn{border:2px solid #f5a623}
.cal-dcard .is{font-size:11px;font-weight:700;color:#d93025;line-height:1.3}.cal-dcard.warn .is{color:#c77d00}.cal-dcard .is.w{color:#c77d00}
.cal-iss{border-radius:10px;padding:8px 12px;font-size:12px;line-height:1.5}
.cal-iss.bad{background:color-mix(in srgb,#d93025 12%,transparent);border:1px solid #d93025;color:#a1281f}
.cal-iss.warn{background:color-mix(in srgb,#f5a623 14%,transparent);border:1px solid #f5a623;color:#8a5a00}
.cal-iss.ok{background:color-mix(in srgb,#22a06b 12%,transparent);border:1px solid #22a06b;color:#157a50}
.cal-day{cursor:pointer}.cal-day:hover{border-color:var(--accent)}
.cal-day.past{cursor:pointer}
.cal-moreb{font-size:11px;font-weight:700;color:var(--accent);align-self:center;cursor:pointer;padding:0 3px}
.cal-dgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin-top:12px;max-height:62vh;overflow:auto;padding:2px}
.cal-dcard{border:1px solid var(--line);border-radius:12px;padding:8px;cursor:pointer;display:flex;flex-direction:column;gap:6px;background:var(--bg)}
.cal-dcard:hover{border-color:var(--accent)}
.cal-dcard img{display:block;width:100%;height:auto;border-radius:8px}
.cal-dcard .t{font-size:12px;font-weight:700;line-height:1.3;word-break:break-word}
.cal-dcard .m{font-size:11px;color:var(--muted)}
.cal-dcard .tm{font-weight:800;color:var(--accent);font-size:13px}
.cal-dcard.done{outline:2px solid #22a06b}
.cal-trayi .cal-it{width:58px;max-width:none}
.cal-exp{margin-top:12px;border-top:1px solid var(--line);padding-top:12px}
.cal-exp .r{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.cal-opt{font-size:13px;display:inline-flex;gap:6px;align-items:center}
.cal-warn{margin:8px 0 0;padding:8px 12px;border-radius:10px;background:color-mix(in srgb,#f5a623 14%,transparent);font-size:12px;max-height:130px;overflow:auto}
.cal-warn div{margin:2px 0}
.cal-ok{margin:8px 0 0;font-size:12px;color:#22a06b}
.cal-status{margin-top:8px;min-height:18px;font-size:13px;color:var(--muted)}
.cal-site textarea{min-height:92px;font-size:12px}
.cal-site .cal-f{margin-top:0}
.cal-ex{font-size:11px;color:var(--muted);margin-top:4px;word-break:break-all}
.cal-site .r{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px}
.cal-pv{display:flex;gap:14px}.cal-pv img{width:120px;height:auto;border-radius:10px;align-self:flex-start;border:1px solid var(--line)}
.cal-pv>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}
.cal-pv label{font-size:12px;font-weight:600;color:var(--muted)}
.cal-cnt{float:right;font-weight:400}.cal-cnt.bad{color:#d93025;font-weight:700}
.cal-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.cal-tbtn{width:100%;text-align:left;padding:8px 10px;border:1px solid var(--line);border-radius:9px;background:var(--bg);color:var(--text);font:inherit;cursor:pointer;display:flex;justify-content:space-between;gap:8px}
.cal-tbtn:hover,.cal-tbtn.open{border-color:var(--accent)}
.cal-tpop{position:fixed;z-index:300;width:420px;max-width:calc(100vw - 20px);background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.35);padding:12px}
.cal-tpop h5{margin:6px 0 6px;font-size:11px;color:var(--muted);font-weight:800;letter-spacing:.06em}
.tp-row{display:grid;grid-template-columns:78px repeat(6,1fr);gap:5px;align-items:center;margin-bottom:5px}
.tp-row>span{font-size:11px;color:var(--muted);font-weight:700}
.tp-mins{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}
.tp-c{border:1px solid var(--line);background:var(--bg);color:var(--text);border-radius:9px;padding:6px 0;font:inherit;font-weight:700;cursor:pointer;line-height:1.1}
.tp-c small{display:block;font-size:9px;font-weight:600;color:var(--muted)}
.tp-c:hover:not(:disabled){border-color:var(--accent)}
.tp-c.sel{background:var(--accent);border-color:var(--accent);color:#fff}.tp-c.sel small{color:rgba(255,255,255,.8)}
.tp-c:disabled{opacity:.3;cursor:not-allowed;text-decoration:line-through}
.tp-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;font-size:12px;color:var(--muted)}
@media (max-width:640px){.cal-pv{flex-direction:column}.cal-2{grid-template-columns:1fr}}
`;
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props) for (const k in props) { if (k === 'class') n.className = props[k]; else if (k.startsWith('on')) n.addEventListener(k.slice(2), props[k]); else if (k === 'text') n.textContent = props[k]; else n.setAttribute(k, props[k]); }
    kids.flat().forEach(c => c != null && n.append(c));
    return n;
  }
  function field(label, id, val, o) {
    o = o || {};
    const inp = el(o.area ? 'textarea' : 'input', Object.assign({ id, type: o.type || 'text', placeholder: o.ph || '' }, o.area ? { rows: o.rows || 3 } : {}));
    inp.value = val == null ? '' : val;
    if (o.oninput) inp.addEventListener('input', () => o.oninput(inp.value));
    return el('div', { class: o.cls || '' }, el('label', { for: id, text: label }), inp);
  }
  /* v26: time picker = an hour calendar. Click the field: a grid with all 24 hours (Night / Morning / Afternoon / Evening rows), then the minutes.
     Times that are taken (2 hours between pins) or already past are crossed out when o.blocked(minutes) says so. The element has a .value ("HH:MM") and fires "change". */
  function timeField(label, id, val, o) {
    o = o || {};
    let hh = 9, mm = 0, pop = null;
    const btn = el('button', { type: 'button', class: 'cal-tbtn' }), box = el('div', { id }, btn);
    const show = () => { btn.textContent = ''; btn.append(el('span', { text: pad(hh) + ':' + pad(mm) + '   (' + (hh % 12 || 12) + ':' + pad(mm) + ' ' + (hh < 12 ? 'AM' : 'PM') + ')' }), el('span', { text: '\u25BE' })); };
    Object.defineProperty(box, 'value', {
      get: () => pad(hh) + ':' + pad(mm),
      set: v => { const m = /^(\d{1,2}):(\d{2})/.exec(String(v || '')) || ['', '09', '00']; hh = Math.min(23, +m[1]); mm = Math.min(59, +m[2]); show(); }
    });
    const blocked = min => !!(o.blocked && o.blocked(min));
    const hourBlocked = h => { for (let m = 0; m < 60; m += 5) if (!blocked(h * 60 + m)) return false; return true; };
    const fire = () => { box.dispatchEvent(new Event('change', { bubbles: true })); if (o.oninput) o.oninput(box.value); };
    const onKey = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); } };
    const outside = ev => { if (pop && !pop.contains(ev.target) && !btn.contains(ev.target)) close(); };
    function close() {
      if (!pop) return;
      pop.remove(); pop = null; btn.classList.remove('open');
      document.removeEventListener('mousedown', outside, true); document.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', close);
    }
    function paint() {
      pop.innerHTML = '';
      pop.append(el('h5', { text: 'HOUR' }));
      [['Night', 0], ['Morning', 6], ['Afternoon', 12], ['Evening', 18]].forEach(([nm, s0]) => {
        const row = el('div', { class: 'tp-row' }, el('span', { text: nm }));
        for (let h = s0; h < s0 + 6; h++) {
          const b = el('button', { type: 'button', class: 'tp-c' + (h === hh ? ' sel' : '') }, pad(h), el('small', { text: (h % 12 || 12) + (h < 12 ? ' AM' : ' PM') }));
          b.disabled = hourBlocked(h) && h !== hh; b.addEventListener('click', () => pickHour(h)); row.append(b);
        }
        pop.append(row);
      });
      pop.append(el('h5', { text: 'MINUTES' }));
      const mins = el('div', { class: 'tp-mins' }), list = []; for (let m = 0; m < 60; m += 5) list.push(m);
      if (!list.includes(mm)) { list.push(mm); list.sort((a, b) => a - b); }
      list.forEach(m => { const b = el('button', { type: 'button', class: 'tp-c' + (m === mm ? ' sel' : ''), text: pad(m) }); b.disabled = blocked(hh * 60 + m) && m !== mm; b.addEventListener('click', () => { mm = m; show(); fire(); close(); }); mins.append(b); });
      pop.append(mins, el('div', { class: 'tp-foot' }, el('span', { text: o.blocked ? 'Crossed-out times are taken (2 hours between pins) or already past.' : 'Pick the hour, then the minutes.' }), el('button', { type: 'button', class: 'cal-btn', text: 'Done', onclick: close })));
    }
    function pickHour(h) {
      hh = h;
      if (blocked(hh * 60 + mm)) for (let m = 0; m < 60; m += 5) if (!blocked(hh * 60 + m)) { mm = m; break; }
      show(); fire(); paint();
    }
    function open() {
      if (pop) return close();
      pop = el('div', { class: 'cal-tpop' }); paint(); document.body.append(pop); btn.classList.add('open');
      const r = btn.getBoundingClientRect(), ph = pop.offsetHeight, pw = pop.offsetWidth;
      pop.style.left = Math.max(10, Math.min(r.left, window.innerWidth - pw - 10)) + 'px';
      pop.style.top = (r.bottom + 6 + ph > window.innerHeight - 10 ? Math.max(10, r.top - ph - 6) : r.bottom + 6) + 'px';
      document.addEventListener('mousedown', outside, true); document.addEventListener('keydown', onKey, true); window.addEventListener('resize', close);
    }
    btn.addEventListener('click', open);
    box.value = val || '09:00';
    return el('div', { class: o.cls || '' }, el('label', { text: label }), box);
  }
  const imgOf = e => { const i = new Image(); i.src = e.thumb; i.alt = ''; return i; };
  function item(e) {
    const is = issuesOf(e), sev = sevOf(is);
    const it = el('div', { class: 'cal-it' + (e.exportedAt ? ' done' : '') + (sev ? ' ' + sev : ''), draggable: 'true', title: e.title + (e.time ? ' - ' + e.time : '') + (sev ? '\n' + [...is.err, ...is.warn].join(', ') : '') });
    it.append(imgOf(e));
    if (sev) it.append(el('b', { class: 'cal-flag', text: '!' }));
    if (e.time) it.append(el('i', { text: e.time }));
    it.addEventListener('dragstart', ev => { dragId = e.id; ev.dataTransfer.setData('text/pg-entry', e.id); ev.dataTransfer.effectAllowed = 'move'; });
    it.addEventListener('dragend', () => { dragId = null; });
    it.addEventListener('click', () => openEditor(e));
    return it;
  }
  function renderTabs() {
    const box = $('calTabs'); box.innerHTML = '';
    siteList().forEach(d => {
      const n = entries.filter(e => e.domain === d).length;
      const nb = entries.filter(e => e.domain === d && issuesOf(e).err.length).length;
      box.append(el('button', { class: 'cal-tab' + (d === curSite ? ' sel' : ''), type: 'button', title: nb ? nb + ' pin(s) need attention' : '', onclick: () => { setSite(d); syncInputs(); render(); } }, d, el('small', { text: n ? String(n) : '' }), nb ? el('span', { class: 'bd', text: '!' + nb }) : null));
    });
  }
  function syncInputs() {
    const set = (id, v) => { const x = $(id); if (x) x.value = v == null ? '' : v; };
    const kb = $('cdKwBox'); if (kb) { kb.innerHTML = ''; kb.append(makeTagInput(kwArr(S.keywords), l => { S.keywords = kwStr(l); saveS(); }, { max: 10 })); }
    set('cdLink', S.link); set('cdDesc', S.desc); set('csStart', S.start); set('csGap', S.gapDays); set('csTime', S.time);
    const a = $('calSkip'), b = $('calUnsch'), t = $('calTz'); if (a) a.checked = !!S.skipExported; if (b) b.checked = !!S.includeUnsched; if (t) t.value = S.tz;
    const st = $('csStart'); if (st) st.min = todayStr();
    const dl = $('calDefTitle'); if (dl) dl.textContent = 'Defaults for new pins of ' + curSite;
  }
  function render() {
    if (!$('calBody')) return;
    if (!curSite) { const l = siteList(); if (l.length) { setSite(l[0]); syncInputs(); } }
    renderTabs();
    const my = mine(), sched = my.filter(e => e.date).length, un = my.length - sched;
    const nbad = my.filter(e => issuesOf(e).err.length).length;
    $('calCount').textContent = my.length ? sched + ' scheduled, ' + un + ' unscheduled' + (nbad ? '  \u00b7  \u26a0 ' + nbad + ' need attention' : '') : 'No pins yet for this site';
    $('calMonth').textContent = view.toLocaleString(undefined, { month: 'long', year: 'numeric' });
    const tray = $('calTray'), items = my.filter(e => !e.date).sort((a, b) => a.created - b.created);
    tray.hidden = !my.length; const ti = $('calTrayItems'); ti.innerHTML = '';
    items.forEach(e => ti.append(item(e)));
    if (!items.length) ti.append(el('span', { class: 'cal-more', text: my.length ? 'Everything is scheduled. Drag a pin here to remove its date.' : '' }));
    const g = $('calGrid'); g.innerHTML = '';
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(d => g.append(el('div', { class: 'cal-dow', text: d })));
    const y = view.getFullYear(), m = view.getMonth(), off = (new Date(y, m, 1).getDay() + 6) % 7, today = todayStr(), far = ymd(new Date(Date.now() + 30 * 864e5));
    const dm = {}; my.forEach(e => { if (e.date) (dm[e.date] = dm[e.date] || []).push(e); }); Object.keys(dm).forEach(k => dm[k].sort(byWhen));
    for (let i = 0; i < 42; i++) {
      const d = new Date(y, m, 1 - off + i), ds = ymd(d);
      if (i >= 35 && d.getMonth() !== m) break;
      const past = ds < today, list = dm[ds] || [];
      const dis = list.map(issuesOf), nErr = dis.filter(x => x.err.length).length + (list.length > MAX_DAY ? 1 : 0), nWarn = dis.filter(x => !x.err.length && x.warn.length).length;
      const sevD = nErr ? ' has-bad' : nWarn ? ' has-warn' : '';
      const cell = el('div', { class: 'cal-day' + (d.getMonth() !== m ? ' oth' : '') + (ds === today ? ' today' : '') + (past ? ' past' : '') + (ds > far ? ' far' : '') + sevD, title: (nErr ? nErr + ' pin(s) with a problem on this day. ' : nWarn ? nWarn + ' pin(s) to check. ' : '') + (past ? 'Past day: pins cannot be scheduled here. ' : '') + 'Click to see all the pins of this day' });
      cell.dataset.date = ds;
      const nr = el('div', { class: 'cal-nr' }, el('span', { class: 'cal-n', text: String(d.getDate()) }));
      if (nErr || nWarn) nr.append(el('span', { class: 'cal-w', text: '\u26a0 ' + (nErr || nWarn) }));
      if (list.length) nr.append(el('span', { class: 'cal-c' + (list.length >= MAX_DAY ? ' full' : ''), title: list.length + ' of ' + MAX_DAY + ' pins', text: list.length + (list.length === 1 ? ' pin' : ' pins') }));
      cell.append(nr);
      const box = el('div', { class: 'cal-items' });
      list.slice(0, 4).forEach(e => box.append(item(e)));
      if (list.length > 4) box.append(el('span', { class: 'cal-moreb', text: '+' + (list.length - 4) + ' more' }));
      cell.append(box);
      cell.addEventListener('click', ev => { if (ev.target.closest('.cal-it')) return; openDay(ds); });
      if (!past) {
        cell.addEventListener('dragover', ev => { ev.preventDefault(); cell.classList.add('over'); });
        cell.addEventListener('dragleave', () => cell.classList.remove('over'));
      }
      cell.addEventListener('drop', ev => { ev.preventDefault(); cell.classList.remove('over'); const pid = ev.dataTransfer.getData('text/pg-pin'); if (pid && window.pgPinDrop) { window.pgPinDrop(pid, ds); return; } const id = ev.dataTransfer.getData('text/pg-entry') || dragId; if (id) moveTo(id, ds); });
      g.append(cell);
    }
    const list = exportList(), pr = problems(list), w = $('calWarn');
    w.innerHTML = '';
    if (!list.length) { w.className = 'cal-ok'; w.textContent = my.length ? 'Nothing to export yet: schedule pins first.' : ''; }
    else if (!pr.length) { w.className = 'cal-ok'; w.textContent = list.length + ' pins of ' + curSite + ' ready to export.' + (dupLinkCount(list) ? ' ' + dupLinkCount(list) + ' repeated link(s) will get ?pin=2, ?pin=3 ... in the CSV (Pinterest does not accept the same link twice in one file).' : ''); }
    else { w.className = 'cal-warn'; w.append(el('div', { text: list.length + ' pins of ' + curSite + ' to export. Check:' })); pr.slice(0, 40).forEach(x => w.append(el('div', { text: '• ' + x }))); }
    renderSite(); refreshDel();
    if (dayOpen && $('calDay') && !$('calDay').hidden) openDay(dayOpen);
  }
  /* day window: every pin of one day */
  function openDay(ds) {
    dayOpen = ds; const ov = $('calDay'); ov.hidden = false; const box = $('calDayBox'); box.innerHTML = '';
    const list = onDay(ds), d = parseYmd(ds);
    box.append(el('div', { class: 'row' }, el('h3', { text: d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' - ' + list.length + '/' + MAX_DAY + ' pins' }),
      el('button', { class: 'btn sec', style: 'flex:0 0 auto;padding:6px 14px', text: 'Close', onclick: closeDay })));
    box.append(el('div', { class: 'hint', style: 'margin:6px 0 0', text: curSite }));
    if (!list.length) box.append(el('div', { class: 'empty', style: 'padding:30px 8px', text: 'No pins on this day. Drag a pin here, or set the date in the pin editor.' }));
    else {
      const g = el('div', { class: 'cal-dgrid' });
      list.forEach(e => {
        const is = issuesOf(e), sev = sevOf(is);
        const c = el('div', { class: 'cal-dcard' + (e.exportedAt ? ' done' : '') + (sev ? ' ' + sev : ''), title: 'Click to edit' }, imgOf(e), el('div', { class: 'tm', text: e.time || '' }), el('div', { class: 't', text: e.title }), el('div', { class: 'm', text: e.board || '(no board)' }),
          is.err.length ? el('div', { class: 'is', text: '\u26a0 ' + is.err.join(', ') }) : null, is.warn.length ? el('div', { class: 'is w', text: is.warn.join(', ') }) : null,
          el('button', { class: 'cal-btn', text: 'Remove date', onclick: ev => { ev.stopPropagation(); moveTo(e.id, ''); } }));
        c.addEventListener('click', () => openEditor(e));
        g.append(c);
      });
      box.append(g);
    }
  }
  function closeDay() { $('calDay').hidden = true; dayOpen = ''; }
  /* boards list + default board + image URL format of the selected site */
  function renderSite() {
    const box = $('calHosts'); if (!box || !curSite) return;
    if (box.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;   // do not rebuild while typing
    box.innerHTML = '';
    const dom = curSite, cfg = siteCfg(dom), ex = el('div', { class: 'cal-ex' }), cnt = el('span', { class: 'cal-more' });
    const showEx = () => { ex.textContent = 'Example: ' + formatUrl(dom, 'your-pin-title'); };
    const ta = el('textarea', { placeholder: 'One Pinterest board name per line (or paste "site,board" rows)' }); ta.value = cfg.boards.join('\n');
    const sel = el('select'); const fillSel = () => { sel.innerHTML = ''; sel.append(el('option', { value: '', text: '(none)' })); cfg.boards.forEach(b => { const o = el('option', { value: b, text: b }); if (b === cfg.board) o.selected = true; sel.append(o); }); };
    fillSel(); cnt.textContent = cfg.boards.length + ' boards';
    ta.addEventListener('input', () => { const per = parseBoards(ta.value, dom); cfg.boards = per[dom] || []; if (cfg.board && !cfg.boards.includes(cfg.board)) cfg.board = ''; saveH(); fillSel(); cnt.textContent = cfg.boards.length + ' boards'; });
    sel.addEventListener('change', () => { cfg.board = sel.value; saveH(); });
    const fmt = el('input', { type: 'text', placeholder: defFormat(dom) }); fmt.value = cfg.urlFormat || '';
    fmt.addEventListener('input', () => { cfg.urlFormat = fmt.value.trim(); saveH(); showEx(); });
    const file = el('input', { type: 'file', accept: '.txt,.csv,text/plain,text/csv', hidden: '' });
    file.addEventListener('change', async () => {
      const f = file.files[0]; if (!f) return; const txt = await f.text(), per = parseBoards(txt, dom); let total = 0;
      Object.keys(per).forEach(d => { const c = siteCfg(d); per[d].forEach(b => { if (!c.boards.includes(b)) { c.boards.push(b); total++; } }); });
      saveH(); file.value = ''; renderSite(); setStatus(total + ' boards imported' + (Object.keys(per).length > 1 ? ' for ' + Object.keys(per).length + ' sites' : ' for ' + dom) + '.');
    });
    showEx();
    box.append(el('div', { class: 'cal-site' },
      el('div', { class: 'cal-f' },
        el('div', {}, el('label', { text: 'Default board for new pins of ' + dom }), sel),
        el('div', {}, el('label', { text: 'Image URL format ({name} = pin title .jpg)' }), fmt)),
      ex,
      el('div', { class: 'r' }, (() => { const l = el('label', { class: 'cal-opt' }), cb = el('input', { type: 'checkbox' }); cb.checked = cfg.auto !== false; cb.addEventListener('change', () => { cfg.auto = cb.checked; saveH(); }); l.append(cb, 'Pick the best board automatically for every new pin'); return l; })(),
        el('button', { class: 'cal-btn', text: 'Re-pick the best board for all pins of ' + dom, onclick: () => repickBoards(dom) })),
      el('div', { style: 'margin-top:8px' }, el('label', { class: 'cal-ex', text: 'Pinterest boards of ' + dom }), ta),
      el('div', { class: 'r' }, el('button', { class: 'cal-btn', text: 'Import boards from a file…', onclick: () => file.click() }), file,
        el('button', { class: 'cal-btn', text: 'Clear list', onclick: () => { cfg.boards = []; cfg.board = ''; saveH(); renderSite(); } }), cnt)));
  }

  /* delete many pins at once (two clicks: the first one arms the button) */
  const DEL = [
    { id: 'calDelUn', list: () => mine().filter(e => !e.date), txt: n => 'Delete all unscheduled' + (n ? ' (' + n + ')' : ''), done: 'unscheduled' },
    { id: 'calDelExp', list: () => mine().filter(e => e.exportedAt), txt: n => 'Delete exported pins' + (n ? ' (' + n + ')' : ''), done: 'exported (downloaded)' }
  ];
  function refreshDel() {
    DEL.forEach(d => { const b = $(d.id); if (!b || b.classList.contains('arm')) return; const n = d.list().length; b.textContent = d.txt(n); b.disabled = !n; });
  }
  async function deleteMany(list, what) {
    const ids = new Set(list.map(e => e.id));
    entries = entries.filter(e => !ids.has(e.id));
    for (const e of list) await idbDel(e.id);
    if (editing && ids.has(editing.id)) closeEditor();
    render(); setStatus(list.length + ' ' + what + ' pin' + (list.length === 1 ? '' : 's') + ' of ' + curSite + ' deleted.');
  }
  function wireDel() {
    DEL.forEach(d => {
      const b = $(d.id); if (!b) return; let t = 0;
      const reset = () => { clearTimeout(t); t = 0; b.classList.remove('arm'); refreshDel(); };
      b.addEventListener('click', () => {
        const list = d.list(); if (!list.length) return;
        if (!t) { b.classList.add('arm'); b.textContent = 'Click again to delete ' + list.length + (list.length === 1 ? ' pin' : ' pins') + ' of ' + curSite; t = setTimeout(reset, 4000); return; }
        reset(); deleteMany(list, d.done);
      });
    });
  }

  /* editor popup */
  function openEditor(e) {
    editing = e; const ov = $('calEd'); ov.hidden = false; const box = $('calEdBox'); box.innerHTML = '';
    const cnt = id => el('span', { class: 'cal-cnt', id });
    const t = field('Title', 'ceTitle', e.title, { oninput: v => { upd('ceTc', v, 100); autoUrl(); } }), d = field('Description', 'ceDesc', e.desc, { area: true, rows: 4, oninput: v => upd('ceDc', v, 500) });
    t.querySelector('label').append(cnt('ceTc')); d.querySelector('label').append(cnt('ceDc'));
    const cfg = siteCfg(e.domain), MAN = '__manual__', inList = !e.board || cfg.boards.includes(e.board);
    const bsel = el('select', { id: 'ceBoardSel' });
    bsel.append(el('option', { value: '', text: cfg.boards.length ? '(choose a board)' : '(no boards imported for ' + e.domain + ')' }));
    cfg.boards.forEach(b => { const o = el('option', { value: b, text: b }); if (b === e.board) o.selected = true; bsel.append(o); });
    bsel.append(el('option', { value: MAN, text: 'Type a board name…' }));
    const binp = el('input', { id: 'ceBoard', type: 'text', placeholder: 'Board name' }); binp.value = e.board || '';
    if (!inList || !cfg.boards.length) bsel.value = MAN;
    binp.hidden = bsel.value !== MAN;
    bsel.addEventListener('change', () => { const man = bsel.value === MAN; binp.hidden = !man; if (man) binp.focus(); });
    const bestBtn = el('button', { class: 'cal-btn', type: 'button', text: '\u2728 Best board', title: 'Pick the board of this site that fits this pin best', onclick: () => {
      const b = pgBestBoard(cfg.boards, { title: $('ceTitle').value, desc: $('ceDesc').value, keywords: kwStr(kwList) }, boardUsage(e.domain));
      if (!b) { $('ceErr').textContent = 'No board of this site matches this pin.'; return; }
      bsel.value = b; binp.hidden = true; $('ceErr').textContent = ''; liveIss();
    } });
    const bf = el('div', {}, el('label', { text: 'Pinterest board (' + e.domain + ')' }), bsel, binp, el('div', { style: 'margin-top:6px' }, bestBtn));
    let manual = !!(e.mediaUrl && e.mediaUrl.trim());
    const url = field('Image URL (automatic from the site format; edit to override)', 'ceUrl', manual ? e.mediaUrl : formatUrl(e.domain, nameOf(e.title, e.id, e.domain)));
    const urlInp = url.querySelector('input');
    urlInp.addEventListener('input', () => { manual = true; });
    function autoUrl() { if (!manual) urlInp.value = formatUrl(e.domain, nameOf($('ceTitle').value, e.id, e.domain)); }
    url.querySelector('label').append(el('a', { href: '#', style: 'float:right;font-weight:600', text: 'Auto', onclick: ev => { ev.preventDefault(); manual = false; autoUrl(); } }));
    const kwList = kwArr(e.keywords), kwBox = el('div', {}, el('label', { text: 'Keywords (tags: Enter adds, \u00d7 removes)' }), makeTagInput(kwList, () => liveIss(), { max: 10 }));
    kwBox.id = 'ceKwWrap';
    const aiBtn = el('button', { class: 'cal-btn', type: 'button', id: 'ceAi', text: '\u2728 Suggest description + 5 keywords', onclick: async () => {
      const ti = $('ceTitle').value.trim(); if (!ti || typeof aiFillOne !== 'function') return;
      aiBtn.disabled = true; $('ceAiMsg').textContent = 'Thinking…';
      try { const r = await aiFillOne(ti); $('ceDesc').value = r.d; upd('ceDc', r.d, 500); kwList.length = 0; r.k.forEach(k => kwList.push(k)); const w = $('ceKwWrap'); w.replaceChild(makeTagInput(kwList, () => liveIss(), { max: 10 }), w.querySelector('.tagin')); $('ceAiMsg').textContent = r.note || ''; liveIss(); }
      catch (err) { $('ceAiMsg').textContent = 'Could not generate: ' + (err && err.message || 'error'); }
      aiBtn.disabled = false;
    } });
    function formEntry() {
      const bs = $('ceBoardSel').value;
      return { id: e.id, domain: e.domain, title: $('ceTitle').value.trim(), desc: $('ceDesc').value.trim(), link: $('ceLink').value.trim(), keywords: kwStr(kwList), date: $('ceDate').value, time: $('ceTime').value || e.time || '', board: bs === '__manual__' ? $('ceBoard').value.trim() : bs };
    }
    function liveIss() {
      const is = issuesOf(formEntry()), b = $('ceIss'); if (!b) return;
      if (is.err.length) { b.className = 'cal-iss bad'; b.textContent = '\u26a0 To fix: ' + is.err.join(', ') + (is.warn.length ? '. Also check: ' + is.warn.join(', ') : ''); }
      else if (is.warn.length) { b.className = 'cal-iss warn'; b.textContent = 'Check: ' + is.warn.join(', '); }
      else { b.className = 'cal-iss ok'; b.textContent = '\u2713 This pin is ready.'; }
    }
    const dateF = field('Date (max ' + MAX_DAY + ' pins per day, not in the past)', 'ceDate', e.date, { type: 'date' }); dateF.querySelector('input').min = todayStr();
    box.append(
      el('div', { class: 'row' }, el('h3', { text: 'Pin details' }), el('button', { class: 'btn sec', style: 'flex:0 0 auto;padding:6px 14px', text: 'Close', onclick: closeEditor })),
      el('div', { id: 'ceIss', class: 'cal-iss ok', style: 'margin-top:8px' }),
      el('div', { class: 'cal-pv' }, imgOf(e),
        el('div', {}, t, d, bf, field('Link (where the pin leads)', 'ceLink', e.link, { ph: 'https://…' }), kwBox,
          el('div', { class: 'cal-2' }, dateF, timeField('Time (' + (S.tz === 'utc' ? 'UTC' : 'your time') + ')', 'ceTime', e.time || S.time || '09:00', { blocked: min => { const d = ($('ceDate') || {}).value; return d ? !timeOk(d, min, e.id) : false; } })), url,
          aiBtn, el('div', { id: 'ceAiMsg', class: 'cal-more' }),
          el('div', { id: 'ceErr', class: 'cal-more', style: 'color:#d93025' }))),
      el('div', { class: 'row', style: 'margin-top:12px;justify-content:space-between' },
        el('button', { class: 'btn sec', style: 'flex:0 0 auto', text: 'Delete pin', onclick: async () => { entries = entries.filter(x => x !== e); await idbDel(e.id); closeEditor(); render(); } }),
        el('button', { class: 'btn', style: 'flex:0 0 auto', text: 'Save', onclick: () => saveEditor(manual) })));
    box.addEventListener('input', liveIss); box.addEventListener('change', liveIss); editKw = kwList;
    upd('ceTc', e.title, 100); upd('ceDc', e.desc, 500); liveIss();
  }
  function upd(id, v, max) { const c = $(id); if (!c) return; c.textContent = v.length + '/' + max; c.classList.toggle('bad', v.length > max); }
  function closeEditor() { $('calEd').hidden = true; editing = null; }
  async function saveEditor(manual) {
    const e = editing; if (!e) return;
    const date = $('ceDate').value, err = $('ceErr'), today = todayStr();
    if (date && date !== e.date && date < today) { err.textContent = 'You cannot schedule a pin in the past.'; return; }
    if (date && date !== e.date && onDay(date).length >= MAX_DAY) { err.textContent = 'Maximum ' + MAX_DAY + ' pins per day: choose another day.'; return; }
    if (date && date === today && $('ceTime').value && toMin($('ceTime').value) <= nowMins() && (date !== e.date || $('ceTime').value !== e.time)) { err.textContent = 'That time has already passed today.'; return; }
    if (date && date !== e.date && dupWith({ id: e.id, domain: e.domain, link: $('ceLink').value.trim() }, date, e.domain)) { err.textContent = 'Another pin of that day already uses the same link. Choose another day or change the link.'; return; }
    if (date) { const tm = $('ceTime').value || e.time || S.time || '09:00', clash = onDay(date).find(x => x.id !== e.id && x.time && Math.abs(toMin(x.time) - toMin(tm)) < GAP_MIN); if (clash) { err.textContent = 'Another pin of that day is at ' + clash.time + '. Keep at least 2 hours between pins (next free time: ' + (freeTime(date, e.id, tm) || 'none, choose another day') + ').'; return; } }
    e.title = $('ceTitle').value.trim(); e.desc = $('ceDesc').value.trim(); e.link = $('ceLink').value.trim(); e.keywords = kwStr(editKw);
    const bs = $('ceBoardSel').value; e.board = bs === '__manual__' ? $('ceBoard').value.trim() : bs;
    e.date = date; e.time = date ? ($('ceTime').value || e.time || S.time || '09:00') : '';
    const auto = formatUrl(e.domain, nameOf(e.title, e.id, e.domain)), v = $('ceUrl').value.trim();
    e.mediaUrl = manual && v && v !== auto ? v : '';
    await idbPut(e); closeEditor(); render();
  }

  function build() {
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const root = $('calcard'); if (!root) return;
    const chk = (id, key, label) => el('label', { class: 'cal-opt' }, (() => { const c = el('input', { type: 'checkbox', id }); c.addEventListener('change', () => { S[key] = c.checked; saveS(); render(); }); return c; })(), label);
    root.append(
      el('div', { class: 'cal-top' },
        el('strong', { text: 'Pinterest calendar' }), el('span', { id: 'calCount', class: 'mut' }), el('span', { class: 'cal-sp' }),
        el('button', { class: 'cal-btn', text: '◀', title: 'Previous month', onclick: () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); render(); } }),
        el('span', { id: 'calMonth', class: 'cal-month' }),
        el('button', { class: 'cal-btn', text: '▶', title: 'Next month', onclick: () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); render(); } }),
        el('button', { class: 'cal-btn', text: 'Today', onclick: () => { view = new Date(); view.setDate(1); render(); } })),
      el('div', { id: 'calTabs', class: 'cal-tabs' }),
      el('div', { id: 'calBody' },
        el('details', { class: 'cal-det' }, el('summary', { id: 'calDefTitle', text: 'Defaults for new pins' }),
          el('div', { class: 'cal-f' },
            el('div', {}, el('label', { text: 'Keywords (tags, used when a pin has none)' }), el('div', { id: 'cdKwBox' })),
            field('Link for every pin (optional)', 'cdLink', '', { ph: 'Empty = link of the imported WordPress post', oninput: v => { S.link = v; saveS(); } }),
            field('Description template (optional)', 'cdDesc', '', { ph: 'Use {title} and {excerpt}. Empty = post excerpt', oninput: v => { S.desc = v; saveS(); } }))),
        el('div', { id: 'calTray', class: 'cal-tray', hidden: '' },
          el('h4', { text: 'UNSCHEDULED PINS (drag them onto a day, or auto-schedule: 1 pin every N days)' }), el('div', { id: 'calTrayItems', class: 'cal-trayi' }),
          el('div', { class: 'cal-sched' },
            field('Start date', 'csStart', '', { type: 'date', oninput: v => { S.start = v; saveS(); } }),
            (() => { const g = el('select', { id: 'csGap' }); for (let i = 1; i <= 7; i++) g.append(el('option', { value: String(i), text: i === 1 ? '1 day' : i === 7 ? '7 days (1 week)' : i + ' days' })); g.addEventListener('change', () => { S.gapDays = +g.value; saveS(); }); return el('div', {}, el('label', { for: 'csGap', text: 'Days between pins (1 pin per day)' }), g); })(),
            timeField('Publish time (pins of the same day are 2 hours apart)', 'csTime', S.time || '09:00', { oninput: v => { S.time = v; saveS(); } }),
            el('button', { class: 'cal-btn p', text: 'Auto-schedule', onclick: autoSchedule }),
            el('button', { class: 'cal-btn', text: 'Clear all dates', onclick: clearDates }),
            el('button', { class: 'cal-btn dng', id: 'calDelUn', type: 'button', text: 'Delete all unscheduled' }))),
        el('div', { id: 'calGrid', class: 'cal-grid' }),
        el('details', { class: 'cal-det' }, el('summary', { text: 'This site: Pinterest boards and image URL format' }),
          el('div', { class: 'hint', style: 'margin:8px 0 0', text: 'Import the Pinterest boards of this site (a .txt/.csv with one board per line, or "site,board" rows) to pick them in the pin editor. The image URL is built from the format, e.g. https://decorescape.com/wp-content/uploads/{name}. Upload the downloaded images (named after the pin titles) to that location.' }),
          el('div', { id: 'calHosts' })),
        el('div', { class: 'cal-exp' },
          el('div', { class: 'r' },
            chk('calSkip', 'skipExported', 'Skip pins already exported'),
            chk('calUnsch', 'includeUnsched', 'Include unscheduled pins (they publish immediately)'),
            el('label', { class: 'cal-opt' }, 'Times are in', (() => { const s = el('select', { id: 'calTz', style: 'width:auto' }); [['local', 'my time zone (' + tzLabel() + ')'], ['utc', 'UTC']].forEach(([v, t]) => s.append(el('option', { value: v, text: t }))); s.addEventListener('change', () => { S.tz = s.value; saveS(); render(); }); return s; })())),
          el('div', { id: 'calWarn' }),
          el('div', { class: 'r', style: 'margin-top:10px' },
            el('button', { class: 'cal-btn p', id: 'calCsv', text: 'Download CSV', onclick: () => doExport('csv') }),
            el('button', { class: 'cal-btn', id: 'calAllExp', text: 'Save CSV + images folder', title: 'Saves the CSV and an "images" folder next to it', onclick: () => doExport('folder') }),
            el('button', { class: 'cal-btn', id: 'calImgs', text: 'Save images only', onclick: () => doExport('images') }),
            el('button', { class: 'cal-btn dng', id: 'calDelExp', type: 'button', text: 'Delete exported pins' })),
          el('div', { id: 'calStatus', class: 'cal-status' }))));
    const ov = el('div', { class: 'ov', id: 'calEd', hidden: '' }, el('div', { class: 'wpbox', id: 'calEdBox', style: 'width:min(780px,100%);overflow:auto' }));
    ov.addEventListener('mousedown', ev => { if (ev.target === ov) closeEditor(); });
    document.body.append(ov);
    const dv = el('div', { class: 'ov', id: 'calDay', hidden: '' }, el('div', { class: 'wpbox', id: 'calDayBox', style: 'width:min(860px,100%);overflow:auto' }));
    dv.addEventListener('mousedown', ev => { if (ev.target === dv) closeDay(); });
    document.body.insertBefore(dv, ov);       // the pin editor opens on top of the day window
    window.addEventListener('keydown', ev => { if (ev.key !== 'Escape') return; if (!$('calEd').hidden) closeEditor(); else if (!$('calDay').hidden) closeDay(); });
    $('calTray').addEventListener('dragover', ev => { ev.preventDefault(); $('calTray').classList.add('over'); });
    $('calTray').addEventListener('dragleave', () => $('calTray').classList.remove('over'));
    $('calTray').addEventListener('drop', ev => { ev.preventDefault(); $('calTray').classList.remove('over'); const pid = ev.dataTransfer.getData('text/pg-pin'); if (pid && window.pgPinDrop) { window.pgPinDrop(pid, ''); return; } const id = ev.dataTransfer.getData('text/pg-entry') || dragId; if (id) moveTo(id, ''); });
    document.querySelectorAll('input[name=dom]').forEach(r => r.addEventListener('change', () => render()));
    wireDel();
  }

  async function init() {
    build();
    try { db = await idbOpen(); entries = (await idbAll()).sort((a, b) => a.created - b.created); } catch (e) { db = null; }
    entries.forEach(e => { e.domain = String(e.domain || '').toLowerCase().replace(/^www\./, ''); });
    try { localStorage.removeItem('pg_cal_hosts'); } catch (e) { /* ignore */ }
    const doms = siteList(), checked = (document.querySelector('input[name=dom]:checked') || {}).value;
    if (!curSite || !doms.includes(curSite)) curSite = (checked || doms[0] || '').toLowerCase();
    setSite(curSite);
    const first = mine().filter(e => e.date).sort(byWhen)[0]; if (first) { const d = parseYmd(first.date); if (d) view = new Date(d.getFullYear(), d.getMonth(), 1); }
    syncInputs(); render();
    if (window.bootDone) window.bootDone('cal');
  }
  window.PinCal = { add, render, bestBoard: pgBestBoard, repick: repickBoards, _state: () => ({ entries, S, SITES, curSite, ALLS }), _csv: () => buildCsv(exportList()) };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
