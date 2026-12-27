/* v34.js - Pin Generator v34 (put it in renderer/ and load it LAST in index.html, after session.js)
   1) Drag fix: dragging a thumbnail onto a pin no longer leaves the picture / pin tinted blue (it was the browser's text-selection highlight).
   2) Many more title patterns (keyword + at most TWO words after it), never the same batch twice, recent titles are avoided.
   3) Descriptions follow the 3-sentence model:
      "These 14 cute basement bedroom ideas prove you can create a welcoming space without a big spend.
       From cozy bedding to simple decor swaps, each idea makes visitors feel at home.
       Great for anyone turning a basement into a guest room."
   4) The AI prompt (Gemini / Groq / OpenRouter / Ollama) asks for the same model, different structures, and lists recent titles to avoid. */
(function () {
  'use strict';

  /* ================= 1. drag fix ================= */
  const st = document.createElement('style');
  st.textContent =
    '.thumbs,.thumbs div,.thumbs img,.pin,.cw,.cw canvas{-webkit-user-select:none;user-select:none}' +
    '.thumbs img{-webkit-user-drag:element}' +
    '.thumbs img::selection,.cw canvas::selection,.cw::selection{background:transparent}';
  document.head.append(st);
  const clearSel = () => {
    const a = document.activeElement, s = window.getSelection && window.getSelection();
    if (!s || s.isCollapsed) return;
    if (a && (a.isContentEditable || /^(INPUT|TEXTAREA)$/.test(a.tagName))) return;
    s.removeAllRanges();
  };
  ['dragstart', 'dragenter', 'drop', 'dragend'].forEach(ev => document.addEventListener(ev, clearSel, true));

  /* ================= 2. helpers ================= */
  function RG(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const tidy = s => s.replace(/\s+/g, ' ').replace(/\s+([:?)!,.])/g, '$1').replace(/\(\s+/g, '(').trim();
  const NICHES = [
    ['nails', /nail|manicure/i], ['food', /recipe|dinner|lunch|breakfast|dessert|cake|cookie|soup|salad|meal|snack|bread|pasta|chicken|drink|cocktail|food|bake|casserole|crockpot/i],
    ['beauty', /makeup|skincare|hair|beauty|lip|braid|glow/i], ['fashion', /outfit|fashion|dress|jeans|wardrobe|coat|shoe|capsule/i],
    ['travel', /travel|trip|vacation|destination|getaway|beach|visit|places to|road trip/i], ['fitness', /workout|exercise|fitness|gym|pilates|yoga|stretch/i],
    ['wedding', /wedding|bridal|bride/i], ['craft', /craft|diy|project|sewing|knit|crochet|clay|paper|macrame|ornament|wreath/i], ['home', /bed|room|kitchen|bath|decor|home|house|porch|patio|garden|entry|furniture|living|basement|closet|wall|shelf|organiz|apartment|nursery|office|nook|storage|table|mantel|tree/i]
  ];
  const nicheOf = s => { for (const [n, re] of NICHES) if (re.test(s)) return n; return 'generic'; };

  /* recent titles (last 80) are avoided so each press gives something new */
  const recents = () => { try { return JSON.parse(lsGet('pg_recent_titles') || '[]'); } catch (e) { return []; } };
  const keyOf = t => aiNorm(String(t).replace(AI_NUMRE, ''));
  function remember(list) {
    const a = recents(), have = new Set(a.map(keyOf));
    list.forEach(t => { if (t && !have.has(keyOf(t))) { a.push(t); have.add(keyOf(t)); } });
    lsSet('pg_recent_titles', JSON.stringify(a.slice(-80)));
  }

  /* ================= 3. keyword helpers ================= */
  'pieces items picks finds setups layouts arrangements accents combos'.split(' ').forEach(w => AI_NOUN.add(w));
  const _kw = aiKw;                       /* "Vintage Entryway Furniture Pieces to Add Charm" -> "Vintage Entryway Furniture Pieces" */
  aiKw = function (s) { const r = _kw(s), m = String(r.kw).match(/^(.+?)\s+(?:to|into)\s+\S/i); if (m && m[1].trim().split(/\s+/).length >= 2) r.kw = m[1].trim(); return r; };
  const isPlural = kw => { const w = kw.split(' ').pop().toLowerCase().replace(/[^a-z]/g, ''); return AI_PLURAL.test(kw) || AI_NOUN.has(w) || (/s$/.test(w) && !/ss$/.test(w)); };
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  /* ================= 4. titles: the keyword + ONE or TWO words at most after it ================= */
  const ADJ = ['', '', 'Gorgeous', 'Cute', 'Easy', 'Simple', 'Stunning', 'Pretty', 'Creative', 'Fresh', 'Trendy', 'Beautiful', 'Clever', 'Charming', 'Stylish', 'Budget Friendly', 'Dreamy', 'Lovely', 'Practical', 'Unique', 'Fun', 'Elegant', 'Smart', 'Inspiring', 'Best', 'Top', 'Favorite', 'Genius', 'Must Try'];
  const ADJ_N = {
    home: ['Cozy', 'Warm', 'Inviting', 'Timeless', 'Modern', 'Rustic', 'Welcoming'], food: ['Delicious', 'Tasty', 'Quick', 'Comforting', 'Mouthwatering', 'Family Friendly', 'Healthy'],
    nails: ['Chic', 'Glam', 'Soft', 'Glossy'], fashion: ['Chic', 'Effortless', 'Classy', 'Polished'], beauty: ['Glowy', 'Soft', 'Natural'], travel: ['Dreamy', 'Breathtaking', 'Hidden', 'Magical'],
    craft: ['Handmade', 'Beginner Friendly', 'Colorful', 'Quick'], fitness: ['Effective', 'Quick', 'Energizing'], wedding: ['Romantic', 'Timeless', 'Classic']
  };
  const SUF = ['', '', '', 'To Try', 'To Copy', 'To Save', 'Worth Saving', 'You Will Love', 'For Everyone', 'Right Now', 'This Year', 'Worth Trying', 'To Love', 'Everyone Loves', 'Made Easy', 'To Pin', 'For Inspo', 'That Wow', 'To Steal'];
  const SUF_N = { home: ['For Guests', 'At Home', 'For Home'], food: ['To Make', 'For Dinner', 'Tonight', 'To Cook'], nails: ['You Will Love', 'To Show'], fashion: ['To Wear', 'To Recreate', 'For Everyday'], beauty: ['For Glow', 'To Try'],
    travel: ['To Visit', 'To Explore', 'To Book'], craft: ['To Make', 'To Craft', 'For Beginners', 'For Kids'], fitness: ['To Try', 'At Home', 'For Beginners'], wedding: ['To Love', 'For Brides', 'For Guests'] };
  const PAR = ['Save This', 'Must Try', 'So Pretty', 'Love These', 'Worth It', 'Easy Wins'];
  const HOOK = ['Save These', 'Pick Yours', 'See All', 'Love Them', 'Try One'];
  /* s:1 = the title starts with the number (required when a number is needed). f(N, A, kn, S, P, H) */
  const TPL = [
    { s: 1, f: (N, A, k, S) => `${N}${A} ${k} ${S}` }, { s: 1, f: (N, A, k, S) => `${N}${A} ${k} ${S}` }, { s: 1, f: (N, A, k, S) => `${N}${A} ${k} ${S}` },
    { s: 1, f: (N, A, k, S, P) => `${N}${A} ${k} (${P})` }, { s: 1, f: (N, A, k, S, P, H) => `${N}${A} ${k}: ${H}` },
    { s: 0, f: (N, A, k) => `Save These ${A} ${k}` }, { s: 0, f: (N, A, k) => `Try These ${A} ${k}` }, { s: 0, f: (N, A, k) => `Love These ${A} ${k}` },
    { s: 0, f: (N, A, k, S) => `${A} ${k} ${S}` }, { s: 0, f: (N, A, k, S) => `Fresh ${k} ${S}` }, { s: 0, f: (N, A, k, S) => `The Best ${k} ${S}` }
  ];
  const tailWords = (t, kn) => { const i = t.toLowerCase().indexOf(kn.toLowerCase()); if (i < 0) return 99; return t.slice(i + kn.length).replace(/[():,\-]/g, ' ').trim().split(/\s+/).filter(Boolean).length; };
  const _off = aiOffline;
  aiOffline = function (src, seed, count, plan) {
    count = count || 5;
    const { kw, num } = aiKw(src);
    if (/^(how|why|what|when|where)\b/i.test(kw)) return _off(src, seed, count, plan);
    const nic = nicheOf(kw + ' ' + src), r = RG(aiHash(kw) + (seed || 0) * 7919 + Date.now() % 1e6 + Math.floor(Math.random() * 1e6));
    const kn = isPlural(kw) ? kw : kw + ' Ideas';
    const nums = plan || aiNumPlan(num, seed, count + 4, kw), kl = kw.toLowerCase(), avoid = new Set(recents().map(keyOf));
    const adjs = ADJ.concat(ADJ_N[nic] || []).filter(a => !a || !kl.includes(a.toLowerCase())), sufs = SUF.concat(SUF_N[nic] || []);
    const pool = TPL.filter(t => nums ? t.s : true), out = [], usedA = new Set(), usedS = new Set(), seen = new Set();
    let order = [];
    for (let tries = 0; out.length < count && tries < 1200; tries++) {
      if (!order.length) order = shuffle(r, pool);
      const tp = order.pop();
      let A = pick(r, adjs), S = pick(r, sufs), g = 0;
      while (g++ < 8 && ((A && usedA.has(A)) || (S && usedS.has(S)))) { A = pick(r, adjs); S = pick(r, sufs); }
      const N = nums ? nums[out.length % nums.length] + ' ' : '';
      const t = tidy(tp.f(N, A, kn, S, pick(r, PAR), pick(r, HOOK))).replace(/\b(\w+) \1\b/gi, '$1');
      const k = keyOf(t);
      if (t.length > 100 || !aiHas(t, kw) || tailWords(t, kn) > 2 || seen.has(k) || (avoid.has(k) && tries < 600)) continue;
      seen.add(k); out.push(t); if (A) usedA.add(A); if (S) usedS.add(S);
    }
    if (out.length < count) return out.concat(_off(src, seed, count - out.length, plan)).slice(0, count);
    return out;
  };

  /* ================= 5. keywords: short, simple and popular ("vintage furniture", "entryway decor", "vintage entryway") ================= */
  const ADJK = new Set('vintage modern cozy rustic small tiny easy simple cute best top minimalist luxury cheap budget beautiful pretty elegant classic trendy aesthetic creative unique gorgeous stunning'.split(' '));
  const GENK = new Set('ideas idea tips pieces items finds ways picks hacks looks designs styles trends'.split(' '));
  const TERM = { home: ['decor', 'ideas', 'inspiration', 'styling'], food: ['recipes', 'meal ideas', 'cooking ideas'], nails: ['nail ideas', 'nail designs', 'nail art'], fashion: ['outfit ideas', 'style ideas', 'outfits'],
    beauty: ['beauty tips', 'makeup ideas', 'beauty routine'], travel: ['travel ideas', 'travel tips', 'vacation ideas'], craft: ['diy ideas', 'craft ideas', 'diy projects'], fitness: ['workout ideas', 'exercise ideas', 'fitness tips'],
    wedding: ['wedding ideas', 'wedding decor', 'bridal ideas'], generic: ['ideas', 'inspiration', 'tips'] };
  const GLUE = /\b(one pot|air fryer|slow cooker|sheet pan|crock pot|dollar tree|dorm room|living room|laundry room|dining room|coffee table|coffee bar|coffee station|front porch|mid century|french tip|small space|home office|christmas tree|walk in)\b/g;
  aiOfflineKw = function (kw, seed) {
    const k = String(kw).toLowerCase().replace(/[^a-z0-9\s&'-]/g, ' ').replace(/\s+/g, ' ').trim(), words = k.replace(GLUE, m => m.replace(' ', '_')).split(' ').filter(Boolean);
    let core = words.filter(w => !GENK.has(w)); if (!core.length) core = words;
    let top = core.filter(w => !ADJK.has(w) && !/^\d/.test(w)); if (!top.length) top = core.slice(-1);
    const terms = TERM[nicheOf(k)] || TERM.generic, r = RG(aiHash(k) + (seed || 0) * 131);
    const A = [], B = [], C = [];
    for (let i = 0; i + 1 < core.length; i++) A.push(core[i] + ' ' + core[i + 1]);
    if (core.length >= 3) A.push(core[0] + ' ' + core[core.length - 1]);
    top.forEach(w => { if (/^(recipes|crafts|nails)$/.test(w)) return; const t = pick(r, terms); if (!t.split(' ').includes(w) && !w.includes(t)) B.push(w + ' ' + t); });
    if (core.length >= 2 && core.length <= 3) C.push(core.join(' '));
    C.push(core.slice(0, Math.min(2, core.length)).join(' ') + ' ' + pick(r, terms));
    const out = [], add = x => { x = x.trim().replace(/_/g, ' '); const w = x.split(' '), n = w.length; if (x && n >= 2 && n <= 4 && new Set(w).size === n && !out.includes(x) && out.length < 5) out.push(x); };
    const a = shuffle(r, A), b = shuffle(r, B), c = shuffle(r, C);
    a.slice(0, 2).forEach(add); b.slice(0, 2).forEach(add); c.slice(0, 1).forEach(add);
    a.concat(b, c).forEach(add);
    terms.forEach(t => add(top[top.length - 1] + ' ' + t)); terms.forEach(t => add(core[0] + ' ' + t));
    if (!out.length) out.push(k);
    return out;
  };

  /* ================= 6. descriptions: SEO / meta-description style ================= */
  const DS = {
    home: { ben: ['add charm and character to your space', 'make a lasting first impression', 'bring warmth and style to your home', 'work with any budget and any room size'], ex: ['styling tips', 'decor inspiration', 'budget friendly finds', 'easy upgrades'] },
    food: { ben: ['are quick to make and full of flavor', 'make weeknight dinners easy', 'your family will ask for again'], ex: ['simple recipes', 'cooking tips', 'meal ideas', 'step by step inspiration'] },
    nails: { ben: ['look salon perfect', 'are easy to wear and easy to copy', 'suit every season and every style'], ex: ['nail designs', 'manicure inspiration', 'color ideas', 'trending looks'] },
    fashion: { ben: ['make getting dressed easy', 'look polished without trying too hard', 'work for every season'], ex: ['outfit ideas', 'styling tips', 'wardrobe inspiration', 'easy outfit formulas'] },
    beauty: { ben: ['give you a fresh natural glow', 'fit into a busy routine', 'are simple to try at home'], ex: ['beauty tips', 'routine ideas', 'makeup inspiration', 'easy looks'] },
    travel: { ben: ['deserve a spot on your bucket list', 'make planning your trip easier', 'show you the best places to go'], ex: ['travel tips', 'trip inspiration', 'planning ideas', 'itinerary ideas'] },
    craft: { ben: ['are easy to make with simple supplies', 'are fun for beginners and kids', 'make lovely handmade gifts'], ex: ['step by step ideas', 'supply tips', 'project inspiration', 'easy tutorials'] },
    fitness: { ben: ['fit into a busy schedule', 'help you stay consistent', 'need little or no equipment'], ex: ['workout ideas', 'routine tips', 'motivation', 'easy plans'] },
    wedding: { ben: ['bring a romantic touch to your big day', 'fit any style and budget', 'your guests will remember'], ex: ['planning tips', 'decor inspiration', 'budget ideas', 'styling ideas'] },
    generic: { ben: ['are easy to try and easy to love', 'add fresh inspiration to your day', 'are worth saving'], ex: ['simple ideas', 'helpful tips', 'fresh inspiration', 'practical tips'] }
  };
  aiOfflineDesc = function (kw, title, seed) {
    const t = String(title), kl = String(kw).toLowerCase(), nic = nicheOf(kl + ' ' + t), d = DS[nic] || DS.generic, r = RG(aiHash(t) + (seed || 0) * 131 + Math.floor(Math.random() * 1e6));
    const m = t.match(/^\+?(\d+)\+?\s/), N = m ? m[1] + ' ' : '', tl = t.toLowerCase();
    const adj = pick(r, ['stylish', 'simple', 'fresh', 'easy', 'pretty', 'creative', 'charming', 'gorgeous'].filter(a => !kl.includes(a)));
    const budget = /budget|cheap|affordable|frugal|dollar|spend/.test(tl), small = /small|tiny|compact|studio|apartment/.test(tl);
    const ben = budget ? pick(r, ['look great without overspending', 'prove style does not need a big budget']) : small ? 'make the most of a small space' : pick(r, d.ben);
    const s1 = pick(r, [`Discover ${N}${kl} that ${ben}.`, `Looking for ${kl}? Explore ${N}${adj} picks that ${ben}.`, `Explore ${N}${adj} ${kl} that ${ben}.`, `Find ${N}${adj} ${kl} that ${ben}.`]);
    const ks = aiOfflineKw(kw, seed), good = ks.filter(x => !/\b(ideas|inspiration|tips|designs|recipes)$/.test(x)), pairOf = L => { for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (!L[i].split(' ').some(w => L[j].split(' ').includes(w))) return [L[i], L[j]]; return null; };
    const pr = pairOf(good) || pairOf(ks) || [good[0] || ks[0] || kl, good[1] || ks[1] || ks[0] || kl], ex = pick(r, d.ex), strip = x => x.replace(/\s+(ideas|inspiration|tips|designs)$/, ''), a = strip(pr[0]), b = strip(pr[1]);
    const s2 = pick(r, [`Get ${a} and ${b} inspiration, plus ${ex} you can save and try today.`, `Find ${ex}, ${a} ideas, and ${b} inspiration in one easy list.`,
      `Browse ${a} and ${b} ideas with ${ex} to help you get started.`, `Save these ${a} and ${b} ideas for later, with ${ex} to guide you.`]);
    let out = (s1 + ' ' + s2).replace(/\s+/g, ' ');
    if (out.length > 500) out = out.slice(0, 497).replace(/\s+\S*$/, '') + '...';
    return out;
  };

  /* ================= 7. AI prompts (Gemini / Groq / OpenRouter / Ollama) ================= */
  const EXAMPLE = 'Example. Keyword "vintage entryway furniture pieces", title "14 Gorgeous Vintage Entryway Furniture Pieces" -> description: "Discover 14 vintage entryway furniture pieces that add charm and character to your space. Get vintage furniture and entryway decor inspiration you can save and try today." -> keywords: ["vintage furniture", "entryway decor", "vintage entryway", "entryway furniture", "vintage home decor"].';
  const DESC_RULE = 'SEO meta-description style, 2 sentences, 150 to 230 characters in total. Sentence 1 puts the exact keyword phrase near the start, with the number of its own title (without any plus sign), and a clear benefit (for example "Discover 14 ... that ..."). Sentence 2 weaves in two secondary keywords naturally and ends with a soft call to action (save, try, browse). No keyword stuffing, no hashtags, no emojis, different wording for every pin. ';
  const KW_RULE = 'exactly 5 SHORT Pinterest search keywords, 2 or 3 words each, simple and popular, made from parts of the keyword phrase and its topic (for "vintage entryway furniture": vintage furniture, entryway decor, vintage entryway, entryway furniture, vintage home decor). Never repeat the whole phrase, never add years or filler words like best, cute, to try; lowercase, no hashtags';
  aiPrompt = function (src, kw, count, plan) {
    const rec = recents().slice(-20).map(t => String(t).replace(AI_NUMRE, '')).join(' | ');
    return 'You write Pinterest pin copy.\nPost title (context only, do NOT copy it): "' + src + '"\nPrimary keyword phrase: "' + kw + '" (this short phrase is the keyword, not the whole post title)\nWrite exactly ' + count + ' different pins. For every pin give:\n- "title": 40 to 70 characters; it MUST contain the exact phrase "' + kw + '" and AFTER the phrase there may be at most ONE or TWO more words (for example "...' + kw + ' To Try" or just "...' + kw + '"); put any extra wording BEFORE the phrase (number, adjective). Pinterest friendly; no hashtags, no emojis, no quotation marks inside. Use different adjectives and endings for every title.' + (plan ? ' Every title MUST start with its own number, in this order: ' + plan.map((n, i) => (i + 1) + ') "' + n + '"').join(', ') + ' (write the number exactly like that, then the rest of the title).' : '') + '\n- "description": ' + DESC_RULE + '\n- "keywords": ' + KW_RULE + '.\n' + EXAMPLE + '\n' + (rec ? 'Titles used recently. Do NOT reuse their wording: ' + rec + '\n' : '') + 'Reply with ONLY a JSON array of ' + count + ' objects like [{"title":"...","description":"...","keywords":["...","...","...","...","..."]}].';
  };
  aiFillOne = async function (title) {
    const { kw } = aiKw(title), pv = lsGet('pg_ai_prov') || 'offline', seed = Date.now() % 97;
    const off = note => ({ d: aiOfflineDesc(kw, title, seed), k: aiOfflineKw(kw, seed), note });
    if (pv === 'offline' || !AI_PROV[pv] || !window.desktop || !window.desktop.aiTitles) return off('Built-in text (choose an AI service in "Suggest pins" for AI text).');
    const prompt = 'You write Pinterest pin copy.\nPin title: "' + title + '"\nKeyword phrase: "' + kw + '"\nWrite: 1) "description": ' + DESC_RULE + '\n2) "keywords": ' + KW_RULE + '.\n' + EXAMPLE + '\nReply with ONLY JSON like {"description":"...","keywords":["...","...","...","...","..."]}.';
    const r = await window.desktop.aiTitles({ provider: pv, key: lsGet('pg_ai_key_' + pv), model: lsGet('pg_ai_model_' + pv), prompt });
    if (!r || !r.ok) return off('AI problem: ' + ((r && r.error) || 'no answer') + ' (built-in text used).');
    let j = null; const m = String(r.text || '').match(/\{[\s\S]*\}/); if (m) { try { j = JSON.parse(m[0]); } catch (e) { /* ignore */ } }
    const f = aiFinish({ t: title, d: j && (j.description || j.desc), k: j && (j.keywords || j.kw) }, kw, seed);
    return { d: f.d, k: f.k, note: 'Made by ' + AI_PROV[pv].n.replace(/ \(.*$/, '') + (r.model ? ' (' + r.model + ')' : '') + '.' };
  };

  /* AI titles: whatever the AI writes, only 2 words at most are kept after the keyword */
  const _parse = aiParse;
  aiParse = function (text) {
    const kw = (aiKw(document.getElementById('aiSrc').value || '').kw || '').trim();
    return _parse(text).map(it => {
      if (kw) { const m = it.t.match(new RegExp(esc(kw), 'i')); if (m) { const end = m.index + kw.length, tail = it.t.slice(end).replace(/[():,\-]/g, ' ').trim().split(/\s+/).filter(Boolean); if (tail.length > 2) it.t = it.t.slice(0, end).trim(); } }
      return it;
    });
  };
  /* every batch shown in the AI window is remembered, so the next one is different */
  const _run = aiRun;
  aiRun = async function () { await _run.apply(this, arguments); try { remember(aiItems.map(i => i.t)); } catch (e) { /* ignore */ } };
})();
