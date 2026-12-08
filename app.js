(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // Constants
  // ---------------------------------------------------------------------------
  const DATA = window.KIDA_DATA;
  const STORE_KEY = 'kida:v1';
  const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120, 240]; // days until next review, by stage
  const KNOWN_STAGE = 2;        // "known" once it's remembered on a later day
  const MIN_QUOTA = 5, MAX_QUOTA = 30;
  const REVIEW_CAP = 30;        // reviews per normal session
  const EASY_CAP = 15;          // reviews per easy-mode session
  const PAUSE_FACTOR = 8;       // pause new words when due reviews > quota * this
  const ANSWER_LOCK_MS = 450;   // brief pause before answers can be tapped
  const HAS_KANJI = /[㐀-鿿]/;

  const TIERS = [
    { min: 5, name: '', label: 'Normal pace' },
    { min: 8, name: 'Boost', label: 'Boost' },
    { min: 14, name: 'Aura', label: 'Aura' },
    { min: 21, name: 'Beast Mode', label: 'Beast Mode' },
  ];
  const DONE_LINES = [
    'Everything in its right place.',
    'Alright.',
    'Superunknown → known.',
    'OK. Done for today.',
    'That’s the day. Nice.',
  ];

  // ---------------------------------------------------------------------------
  // Storage (progress lives only on this device)
  // ---------------------------------------------------------------------------
  function defaults() {
    return {
      v: 1,
      settings: { quota: MIN_QUOTA, kanjiPerDay: 2, autoplay: true, readings: true, kanjiWrite: false, unit: null },
      items: {},      // id -> { s: stage, due: dayNumber, miss: count, seen: count }
      days: {},       // dayNumber -> { nw: new words, nk: new kanji, rv: reviews }
      placement: {},  // "year|unit" -> true once checked
      leftover: {},   // kind -> { day, ids }: cards left when a daily session was stopped partway
      introDone: false,
    };
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && s.v === 1) {
        const d = defaults();
        return Object.assign(d, s, { settings: Object.assign(d.settings, s.settings) });
      }
    } catch (e) { /* private mode or corrupt data: start fresh */ }
    return defaults();
  }
  let S = load();
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ }
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  function today() {
    const d = new Date();
    return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  }
  function dayRec(t = today()) {
    if (!S.days[t]) S.days[t] = { nw: 0, nk: 0, rv: 0 };
    return S.days[t];
  }

  // ---------------------------------------------------------------------------
  // Content
  // ---------------------------------------------------------------------------
  const unitKey = u => u.split('-').map(Number);
  const cmpUnit = (a, b) => { const x = unitKey(a), y = unitKey(b); return (x[0] - y[0]) || (x[1] - y[1]); };
  const norm = s => (s || '').replace(/[\s　]/g, '');
  // Same sound, different word (e.g. 着ます "to wear" vs きます "to come"): keep these as their own cards.
  const OWN_CARD = new Set(['着ます']);
  const wordKey = w => OWN_CARD.has(norm(w.jp)) ? norm(w.jp) : norm(w.r || w.jp);

  const BY_ID = new Map();
  const WORDS = [];           // de-duplicated words, one card per word
  (() => {
    const byKey = new Map();
    for (const w of DATA.words) {
      const key = wordKey(w);
      const first = byKey.get(key);
      if (first) {
        // Same word taught again in a later year: keep one card, prefer the kanji spelling.
        first.also.push(w.y);
        if (w.y === 3 && !first.u3) first.u3 = w.u;
        if (!HAS_KANJI.test(first.jp) && HAS_KANJI.test(w.jp)) { first.jp = w.jp; first.r = w.r; }
        continue;
      }
      const card = Object.assign({ kind: 'w', also: [] }, w);
      byKey.set(key, card);
      WORDS.push(card);
      BY_ID.set(card.id, card);
    }
    // Japanese 1 and 2 words that Japanese 3 builds on go to the front of the catch-up line.
    const j3 = new Set();
    for (const w of DATA.words) if (w.y === 3) j3.add(wordKey(w));
    for (const k of DATA.kanji) if (k.y === 3) for (const e of k.ex) j3.add(norm(e.r));
    for (const w of WORDS) w.link3 = w.y < 3 && (w.also.includes(3) || j3.has(wordKey(w)));
  })();
  // Verbs carry whole sentences, so they're introduced first and reviewed more often.
  for (const w of WORDS) w.verb = /^\(?(to|gives?)\s/i.test(w.en) || /ています$/.test(w.jp);
  const VERB_INTERVAL = 0.6;

  // Build ladders (build.js), each linked to the vocab word it's built around.
  const BUILDS = (() => {
    const byKey = new Map(WORDS.map(w => [wordKey(w), w]));
    return (window.KIDA_BUILD || []).map(b => {
      const k = norm(b.k);
      const word = byKey.get(k) || WORDS.find(w => norm(w.jp) === k) ||
        WORDS.find(w => norm(w.jp).startsWith(k) || norm(w.r).startsWith(k));
      return Object.assign({ id: b.k, word }, b);
    }).filter(b => b.word);
  })();

  const KANJI = DATA.kanji.map(k => Object.assign({ kind: 'k' }, k));
  KANJI.forEach(k => BY_ID.set(k.id, k));

  const wordsInUnit = (y, u) => WORDS.filter(w => (w.y === y && w.u === u) || (y === 3 && w.u3 === u));
  const J3_UNITS =[...new Set(WORDS.filter(w => w.y === 3).map(w => w.u))].sort(cmpUnit);
  // 2-5 was the newest unit until 3-1..3-3 arrived; anyone who had picked it meant "the newest".
  if (S.settings.unit === '2-5' && !S.unitMigrated) { S.settings.unit = null; S.unitMigrated = true; }
  const currentUnit = () => (S.settings.unit && J3_UNITS.includes(S.settings.unit)) ? S.settings.unit : J3_UNITS[J3_UNITS.length - 1];

  function wordRank(w) {
    const cu = currentUnit();
    const u3 = w.y === 3 ? w.u : w.u3; // older words re-taught in Japanese 3 count as that unit
    if (u3) return u3 === cu ? 0 : (cmpUnit(u3, cu) < 0 ? 1 : 2);
    if (w.link3) return 3;
    return 3 + w.y; // Japanese 1, then Japanese 2
  }
  function newQueue(kind) {
    if (kind === 'w') {
      return WORDS.filter(w => !S.items[w.id])
        .map((w, i) => ({ w, i, r: wordRank(w) }))
        .sort((a, b) => (a.r - b.r) || (b.w.verb - a.w.verb) || (a.w.y - b.w.y) || cmpUnit(a.w.u, b.w.u) || (a.i - b.i))
        .map(x => x.w);
    }
    const order = { 3: 0, 2: 1, 1: 2 };
    return KANJI.map((k, i) => ({ k, i })).filter(x => !S.items[x.k.id])
      .sort((a, b) => (order[a.k.y] - order[b.k.y]) || (a.i - b.i)).map(x => x.k);
  }
  function dueList(kind) {
    const t = today();
    return Object.keys(S.items)
      .filter(id => BY_ID.has(id) && BY_ID.get(id).kind === kind && S.items[id].due <= t)
      .sort((a, b) => S.items[a].due - S.items[b].due)
      .map(id => BY_ID.get(id));
  }
  // Cards left over from a daily session that was stopped partway. They go at the end of
  // the next session. From the same day, new words still count toward today's quota;
  // from an earlier day they're extra.
  function carryOver(kind, easy) {
    const lo = S.leftover && S.leftover[kind];
    const empty = { news: [], reviews: [], sameDay: false };
    if (!lo || !lo.ids || !lo.ids.length) return empty;
    const t = today();
    const items = lo.ids.map(id => BY_ID.get(id)).filter(Boolean);
    return {
      news: easy ? [] : items.filter(it => !S.items[it.id]),
      reviews: items.filter(it => S.items[it.id] && S.items[it.id].due <= t),
      sameDay: lo.day === t,
    };
  }
  function plan(kind, easy) {
    const carry = carryOver(kind, easy);
    const carried = new Set(carry.news.concat(carry.reviews).map(it => it.id));
    const due = dueList(kind).filter(it => !carried.has(it.id));
    const quota = kind === 'w' ? S.settings.quota : S.settings.kanjiPerDay;
    const used = (kind === 'w' ? dayRec().nw : dayRec().nk) + (carry.sameDay ? carry.news.length : 0);
    // As reviews pile up, ease off new words gradually instead of cutting them off:
    // full quota until reviews reach half the limit, then down to a quarter, then a pause.
    const load = due.length / (quota * PAUSE_FACTOR);
    const paused = load > 1;
    const allowance = load <= 0.5 ? quota : Math.max(1, Math.round(quota * (1 - (load - 0.5) * 1.5)));
    const tapered = !paused && allowance < quota;
    // Each extra session he starts today unlocks another batch of new words.
    const sessionsToday = 1 + (dayRec()[kind === 'w' ? 'xw' : 'xk'] || 0);
    const newCount = (easy || paused) ? 0 : Math.max(0, allowance * sessionsToday - used);
    const reviews = due.slice(0, easy ? EASY_CAP : REVIEW_CAP);
    const fresh = newQueue(kind).filter(it => !carried.has(it.id));
    const news = fresh.slice(0, newCount);
    return {
      sessionsToday,
      // Another session is possible once this one is done, if there are new words left to give.
      canAnother: !paused && fresh.length > news.length,
      anotherSize: Math.min(allowance, fresh.length - news.length),
      reviews,
      news,
      carry,
      totalNew: news.length + carry.news.length,
      totalReviews: reviews.length + carry.reviews.length,
      moreDue: due.length - reviews.length,
      paused,
      tapered: tapered && !easy,
      allowance,
    };
  }
  const stageOf = it => (S.items[it.id] ? S.items[it.id].s : 0);
  // "Known" only goes up: once a word is known it stays counted, even if he misses it
  // later (it just comes back for practice). it.k marks "has been known".
  const everKnown = it => !!it && (it.s >= KNOWN_STAGE || !!it.k);
  for (const id in S.items) if (S.items[id].s >= KNOWN_STAGE) S.items[id].k = 1;
  // Before this change a miss took a word out of the count, so start from the best count
  // the app has recorded (it's saved at the end of each session).
  if (S.knownHigh == null) {
    S.knownHigh = Math.max(0, ...Object.values(S.days || {}).map(d => d.known || 0));
    save();
  }
  const knownFlagged = kind => Object.keys(S.items).filter(id => BY_ID.has(id) && BY_ID.get(id).kind === kind && everKnown(S.items[id])).length;
  const knownCount = kind => kind === 'w' ? Math.max(knownFlagged('w'), S.knownHigh || 0) : knownFlagged(kind);
  const learningCount = kind => Object.keys(S.items).filter(id => BY_ID.has(id) && BY_ID.get(id).kind === kind && !everKnown(S.items[id])).length;
  // ---------------------------------------------------------------------------
  // Time: his own pace (average seconds per card), learned from real sessions.
  // Starts from a guess and adjusts as he studies. Used for every time estimate.
  // ---------------------------------------------------------------------------
  const CARD_TIME_CAP = 60;  // seconds; longer means the phone was set down, so don't count it all
  const pace = () => Object.assign({ learn: 20, quiz: 8 }, S.pace);
  function recordCardTime(mode, ms) {
    const sec = Math.min(ms / 1000, CARD_TIME_CAP);
    if (!(sec > 0.3)) return;
    const p = pace();
    const k = mode === 'learn' ? 'learn' : 'quiz';
    p[k] = p[k] * 0.85 + sec * 0.15;
    S.pace = p;
    const d = dayRec();
    d.sec = (d.sec || 0) + sec;
    if (session) session.sec = (session.sec || 0) + sec;
  }
  // A new word costs its card plus its quiz; a few misses come back for another try.
  const planSeconds = p => { const pc = pace(); return p.totalNew * (pc.learn + pc.quiz * 1.3) + p.totalReviews * pc.quiz * 1.15; };
  const minutes = p => Math.max(1, Math.round(planSeconds(p) / 60));
  function sessionSecondsLeft(s) {
    const pc = pace();
    let sec = 0;
    for (const st of s.queue.slice(s.pos)) sec += st.mode === 'learn' ? pc.learn + pc.quiz : pc.quiz;
    return sec * 1.08;
  }
  function fmtDur(sec) {
    const m = Math.round(sec / 60);
    if (m < 1) return 'under a minute';
    if (m < 60) return `${m} min`;
    return `${Math.floor(m / 60)} h ${m % 60} min`;
  }
  const fmtLeft = sec => (sec < 60 ? '<1 min' : `~${Math.ceil(sec / 60)} min`);

  // Session counts for the stats card.
  function recordSessionEnd(finished) {
    const s = session;
    if (!s || s.counted || !s.done) return;
    s.counted = true;
    const st = S.stats || (S.stats = { sessions: 0, sec: 0, stopped: 0 });
    st.sessions++;
    st.sec += s.sec || 0;
    if (!finished && s.daily) st.stopped++;
    dayRec().known = knownCount('w');
  }
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  // The "Today's session" message: how many new and review cards, plus any carry-over.
  function todayCard(p, noun) {
    const c = p.carry.news.length + p.carry.reviews.length;
    return `
      <div class="card today">
        <h3>${p.sessionsToday > 1 ? `Today’s session ${p.sessionsToday}` : 'Today’s session'}</h3>
        <div class="today-counts">
          <div><span class="n">${p.totalNew}</span>new ${noun}</div>
          <div><span class="n">${p.totalReviews}</span>${p.totalReviews === 1 ? 'review' : 'reviews'}</div>
          <div><span class="n">~${minutes(p)}</span>minutes</div>
        </div>
        ${c ? `<p class="today-note">Your last session stopped partway, so its ${[
          p.carry.news.length ? plural(p.carry.news.length, `new ${noun === 'kanji' ? 'kanji' : 'word'}`, `new ${noun}`) : '',
          p.carry.reviews.length ? plural(p.carry.reviews.length, 'review', 'reviews') : '',
        ].filter(Boolean).join(' and ')} will be added at the end of today’s session.</p>` : ''}
        ${p.paused ? `<p class="today-note"><b>Catch-up day:</b> reviews only. New ${noun} come back once you’re caught up.</p>` : ''}
        ${p.tapered ? `<p class="today-note"><b>Easing off:</b> ${p.allowance} new today instead of ${noun === 'kanji' ? S.settings.kanjiPerDay : S.settings.quota} while you catch up on reviews. It goes back up as the reviews clear.</p>` : ''}
        ${p.moreDue > 0 && !p.paused ? `<p class="today-note">${plural(p.moreDue, 'more review is', 'more reviews are')} waiting for a bonus round after this.</p>` : ''}
      </div>`;
  }

  // ---------------------------------------------------------------------------
  // Scheduling
  // ---------------------------------------------------------------------------
  function introduce(item, counts = true) {
    S.items[item.id] = { s: 1, due: today() + INTERVALS[1], miss: 0, seen: 1 };
    if (counts) dayRec()[item.kind === 'w' ? 'nw' : 'nk']++;
  }
  function grade(item, correct) {
    const it = S.items[item.id];
    if (!it) return;
    const t = today();
    it.seen = (it.seen || 0) + 1;
    if (correct) {
      if (it.due > t) return; // extra practice before it was due: no schedule change
      it.s = Math.min(it.s + 1, INTERVALS.length - 1);
      if (it.s >= KNOWN_STAGE) it.k = 1;
      const days = INTERVALS[it.s];
      it.due = t + (item.verb ? Math.max(1, Math.round(days * VERB_INTERVAL)) : days);
    } else {
      // A miss isn't a reset: the word stays known, steps back one level, and comes back
      // tomorrow for practice (and later in today's session).
      it.miss = (it.miss || 0) + 1;
      if (it.s >= KNOWN_STAGE) it.k = 1;
      if (it.missDay !== t) it.s = Math.max(1, it.s - 1); // one step back per day, however many tries
      it.missDay = t;
      it.due = t + 1;
    }
  }

  // ---------------------------------------------------------------------------
  // Audio (the phone's built-in Japanese voice)
  // ---------------------------------------------------------------------------
  let jaVoice = null;
  const canSpeak = 'speechSynthesis' in window;
  function pickVoice() {
    if (!canSpeak) return;
    const vs = speechSynthesis.getVoices();
    jaVoice = vs.find(v => /^ja([-_]|$)/i.test(v.lang)) || null;
    // Voices load late on Android; refresh the status line if it's on screen.
    const msg = document.getElementById('voice-msg');
    if (msg) msg.textContent = jaVoice ? `Using: ${jaVoice.name}. Tap the speaker to hear “こんにちは”.` : voiceHelp();
  }
  if (canSpeak) { pickVoice(); speechSynthesis.addEventListener('voiceschanged', pickVoice); }
  function speechText(s) {
    return (s || '')
      .replace(/[（(][^)）]*[)）]?/g, '')
      .split(/[\/／]/)[0]
      .replace(/[〜~]/g, '')
      .trim();
  }
  let currentUtterance = null; // keep a reference: Chrome can drop utterances that get garbage-collected
  function speak(text, onError) {
    if (!canSpeak) { if (onError) onError('This browser has no speech support.'); return; }
    const t = speechText(text);
    if (!t) return;
    if (!jaVoice) pickVoice();
    const go = () => {
      const u = new SpeechSynthesisUtterance(t);
      u.lang = 'ja-JP';
      if (jaVoice) u.voice = jaVoice;
      u.rate = 0.9;
      u.onend = () => { if (currentUtterance === u) currentUtterance = null; };
      u.onerror = e => { if (onError && e.error !== 'interrupted' && e.error !== 'canceled') onError(e.error); };
      currentUtterance = u;
      speechSynthesis.speak(u);
      if (speechSynthesis.paused) speechSynthesis.resume();
    };
    // On Android, speaking right after cancel() is often silently dropped, so wait a beat.
    if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(go, 120); }
    else go();
  }
  function testVoice() {
    const msg = document.getElementById('voice-msg');
    const all = canSpeak ? speechSynthesis.getVoices() : [];
    if (msg) msg.textContent = jaVoice
      ? `Using: ${jaVoice.name}. Playing “こんにちは”… (make sure media volume is up)`
      : `No Japanese voice found (${all.length} voices on this device). ${voiceHelp()}`;
    speak('こんにちは', err => { if (msg) msg.textContent = `The voice didn’t play (${err}). ${voiceHelp()}`; });
  }
  const sayWord = w => speak(w.r || w.jp);

  // Plays a phrase at each rate in turn (e.g. slow, then normal), with a short gap between.
  // Text is spoken as written, so full sentences keep their punctuation and pauses.
  let seqToken = 0;
  function speakSeq(text, rates) {
    if (!canSpeak || !text) return;
    if (!jaVoice) pickVoice();
    const token = ++seqToken;
    let i = 0;
    const next = () => {
      if (token !== seqToken || i >= rates.length) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP';
      if (jaVoice) u.voice = jaVoice;
      u.rate = rates[i++];
      u.onend = () => setTimeout(next, 450);
      currentUtterance = u;
      speechSynthesis.speak(u);
      if (speechSynthesis.paused) speechSynthesis.resume();
    };
    if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(next, 120); }
    else next();
  }
  const stopSpeech = () => { seqToken++; if (canSpeak) speechSynthesis.cancel(); };

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  const $app = document.getElementById('app');
  const $nav = document.getElementById('nav');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const showReading = w => S.settings.readings && w.r && w.r !== w.jp;
  const clean = s => (s || '').replace(/^-$/, '').trim();
  function tierFor(q) { let t = TIERS[0]; for (const x of TIERS) if (q >= x.min) t = x; return t; }
  const tierMinutes = q => Math.round(q * 1.3 + 3);

  function pickDistractors(item, pool, text, n = 3) {
    const want = text(item);
    const used = new Set([norm(want).toLowerCase()]);
    const same = shuffle(pool.filter(p => p !== item && p.y === item.y));
    const rest = shuffle(pool.filter(p => p !== item && p.y !== item.y));
    const out = [];
    for (const p of same.concat(rest)) {
      const t = text(p);
      const k = norm(t).toLowerCase();
      if (!t || used.has(k)) continue;
      used.add(k); out.push(p);
      if (out.length === n) break;
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // Views: tabs
  // ---------------------------------------------------------------------------
  let tab = 'home';
  let session = null;

  function setNav(visible) {
    document.getElementById('top').hidden = !visible;
    document.body.classList.toggle('in-session', !visible);
    $nav.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  }
  $nav.addEventListener('click', e => {
    const b = e.target.closest('button[data-tab]');
    if (!b) return;
    tab = b.dataset.tab;
    render();
    window.scrollTo(0, 0);
  });

  function render() {
    if (player && (session || building || placing || tab !== 'listen')) stopListen();
    if (session) return renderSession();
    if (building) return renderBuild();
    if (!S.introDone) return renderIntro();
    setNav(true);
    ({ home: renderHome, kanji: renderKanji, unknown: renderUnknown, build: renderBuildTab, listen: renderListen, settings: renderSettings })[tab]();
  }

  function brand() {
    return `<div class="brand"><img src="icons/icon-192.png" alt=""><div class="name">Kid <span class="jp">あ</span></div></div>`;
  }

  function weekDots() {
    const t = today();
    const dow = (new Date().getDay() + 6) % 7; // Monday = 0
    const names = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    let html = '<div class="week">';
    for (let i = 0; i < 7; i++) {
      const d = t - dow + i;
      const r = S.days[d];
      const on = r && (r.nw + r.nk + r.rv + (r.bd || 0)) > 0;
      html += `<span><i class="${on ? 'on' : ''} ${d === t ? 'today' : ''}"></i>${names[i]}</span>`;
    }
    return html + '</div>';
  }

  function renderIntro() {
    setNav(false);
    const voiceOk = !!jaVoice;
    $app.innerHTML = `
      ${brand()}
      <h1>Hey.</h1>
      <p class="muted">A few minutes a day on the Japanese 1–3 vocab and kanji from class. Here’s how it works:</p>
      <div class="card stack">
        <div><b>Tap Start.</b> That’s it. The app picks what to study.</div>
        <div><b>A few new words at a time.</b> You choose how many per session (5 is the minimum), and you can do more than one session a day.</div>
        <div><b>Words come back right before you’d forget them.</b> That’s how they stick.</div>
      </div>
      <div class="card">
        <div class="row between"><b>Japanese voice</b><button class="speak" id="test-voice" aria-label="Test voice">🔊</button></div>
        <p class="faint" id="voice-msg">${voiceOk ? 'Tap the speaker. You should hear “こんにちは”.' : voiceHelp()}</p>
      </div>
      <div class="card">
        <h2>Already know some Japanese 1 and 2 words?</h2>
        <p class="muted">A quick check skips words you already know, so you don’t study them from scratch. About 4 questions per unit, and you can stop any time.</p>
        <button class="btn primary" id="go-check">Quick check</button>
        <button class="btn ghost" id="go-fresh">Skip for now</button>
      </div>`;
    $app.querySelector('#test-voice').onclick = testVoice;
    $app.querySelector('#go-check').onclick = () => { S.introDone = true; save(); startPlacement(1); };
    $app.querySelector('#go-fresh').onclick = () => { S.introDone = true; save(); render(); };
  }

  function voiceHelp() {
    return 'No Japanese voice found. On Android: Settings → System → Languages → Text-to-speech output → Speech Services by Google → Install voice data → Japanese. The app still works without it.';
  }

  function renderHome() {
    const p = plan('w', false);
    const kp = plan('k', false);
    // Note days the app had to ease off or pause new words (shown in Your stats).
    const ease = p.paused ? 'pause' : p.tapered ? 'taper' : null;
    if (ease && dayRec().ease !== ease) { dayRec().ease = ease; save(); }
    const known = knownCount('w');
    const learning = learningCount('w');
    const nothing = !p.totalReviews && !p.totalNew;
    const tier = tierFor(S.settings.quota);
    let startLabel;
    if (nothing) {
      startLabel = doneCard(p, 'w');
    } else {
      startLabel = `${todayCard(p, 'words')}<button class="btn primary" id="start">Start</button>`;
    }
    const kBits = [];
    if (kp.totalReviews) kBits.push(`${kp.totalReviews} to review`);
    if (kp.totalNew) kBits.push(`${kp.totalNew} new`);
    $app.innerHTML = `
      ${startLabel}
      ${p.totalReviews && !nothing ? `<button class="btn ghost" id="easy">Low-energy day? Just review (about 5 min)</button>` : ''}
      <div class="card" style="margin-top:14px">
        <div class="row between">
          <div><div class="faint">Words known</div><div class="big-num">${known}</div></div>
          <div style="text-align:right"><div class="faint">Learning</div><div style="font-size:24px;font-weight:800">${learning}</div></div>
        </div>
        ${weekDots()}
      </div>
      <button class="card btn" id="to-kanji" style="text-align:left">
        <div class="row between"><div><b>OK Kanji</b><div class="faint">${kBits.length ? kBits.join(' · ') : 'All caught up'}</div></div><span class="jp" style="font-size:30px">字</span></div>
      </button>
      <button class="card btn" id="to-build" style="text-align:left">
        <div class="row between"><div><b>Build</b><div class="faint">Hear a word grow into a sentence, and say it</div></div><span class="jp" style="font-size:30px">文</span></div>
      </button>
      <p class="faint" style="text-align:center">${tier.name ? `${esc(tier.name)} · ` : ''}${S.settings.quota} new words a session · change in Settings</p>`;
    const st = $app.querySelector('#start');
    if (st) st.onclick = () => startSession('w', false);
    const an = $app.querySelector('#another');
    if (an) an.onclick = () => startAnother('w', false);
    const ez = $app.querySelector('#easy');
    if (ez) ez.onclick = () => startSession('w', true);
    $app.querySelector('#to-kanji').onclick = () => { tab = 'kanji'; render(); };
    $app.querySelector('#to-build').onclick = () => { tab = 'build'; render(); };
    checkMilestones(); // e.g. after the quick check marks a batch of words known
  }

  function renderKanji() {
    const p = plan('k', false);
    const nothing = !p.totalReviews && !p.totalNew;
    const groups = [
      { title: 'Japanese 3', list: KANJI.filter(k => k.y === 3) },
      { title: 'Japanese 2', list: KANJI.filter(k => k.y === 2) },
      { title: 'Japanese 1', list: KANJI.filter(k => k.y === 1) },
    ];
    const tile = k => {
      const s = stageOf(k);
      return `<button class="ktile ${everKnown(S.items[k.id]) ? 'known' : s > 0 ? 'learning' : ''}" data-id="${esc(k.id)}" aria-label="${esc(k.k)} ${esc(k.m)}">${esc(k.k)}</button>`;
    };
    $app.innerHTML = `
      <h1>OK Kanji</h1>
      <p class="muted">${S.settings.kanjiWrite ? 'Writing practice is on: you’ll write some kanji on paper, then check.' : 'Meanings and readings. Turn on writing practice in Settings.'}</p>
      ${nothing ? doneCard(p, 'k')
        : `${todayCard(p, 'kanji')}<button class="btn primary" id="kstart">Start kanji</button>`}
      <div class="legend"><span><i></i>Not yet</span><span><i style="background:var(--surface-2)"></i>Learning</span><span><i style="background:var(--ice)"></i>Known</span></div>
      ${groups.map(g => `<div class="card"><h3>${g.title}</h3><div class="kgrid">${g.list.map(tile).join('')}</div></div>`).join('')}`;
    const ks = $app.querySelector('#kstart');
    if (ks) ks.onclick = () => startSession('k', false);
    const ka = $app.querySelector('#kanother');
    if (ka) ka.onclick = () => startAnother('k', false);
    $app.querySelectorAll('.ktile').forEach(b => b.onclick = () => showKanjiSheet(BY_ID.get(b.dataset.id)));
  }

  function showKanjiSheet(k) {
    setNav(false);
    $app.innerHTML = `
      <div class="topbar"><button class="x" id="back" aria-label="Back">←</button><div style="flex:1"></div></div>
      <div class="learn">${kanjiDetail(k)}</div>
      <button class="btn" id="back2" style="margin-top:18px">Back</button>`;
    wireExamples();
    $app.querySelector('#back').onclick = $app.querySelector('#back2').onclick = () => render();
    window.scrollTo(0, 0);
  }

  function renderUnknown() {
    const tough = Object.keys(S.items)
      .map(id => BY_ID.get(id)).filter(x => x && x.kind === 'w')
      .filter(w => S.items[w.id].miss >= 2 && S.items[w.id].s < KNOWN_STAGE)
      .sort((a, b) => S.items[b.id].miss - S.items[a.id].miss).slice(0, 15);
    const next = newQueue('w').slice(0, 8);
    const unitRow = (y, u) => {
      const ws = wordsInUnit(y, u);
      const k = ws.filter(w => everKnown(S.items[w.id])).length;
      return `<button class="unit-btn" data-y="${y}" data-u="${esc(u)}"><span class="u">${esc(u)}</span><span class="mini"><div style="width:${Math.round(100 * k / Math.max(1, ws.length))}%"></div></span><span class="c">${k}/${ws.length}</span></button>`;
    };
    const unitsOf = y => [...new Set(WORDS.filter(w => w.y === y).map(w => w.u))].sort(cmpUnit);
    const placeLeft = y => unitsOf(y).filter(u => !S.placement[`${y}|${u}`]).length;
    $app.innerHTML = `
      <h1>Superunknown</h1>
      <p class="muted">Words you haven’t locked in yet. New ones come in a few at a time. You don’t have to do anything here, but it’s here when you want it.</p>
      ${tough.length ? `
        <div class="card">
          <h2>Tough ones</h2>
          <p class="faint">Words you’ve missed a few times. A quick drill helps.</p>
          <ul class="list">${tough.map(w => `<li><span class="w">${esc(w.jp)}</span><span class="e">${esc(w.en)}</span></li>`).join('')}</ul>
          <button class="btn" id="drill" style="margin-top:10px">Drill these</button>
        </div>` : ''}
      <div class="card">
        <h2>Test coming up?</h2>
        <p class="faint">Study every word in one unit. New ones get introduced first.</p>
        ${unitsOf(3).map(u => unitRow(3, u)).join('')}
        <details><summary>Japanese 2 units</summary>${unitsOf(2).map(u => unitRow(2, u)).join('')}</details>
        <details><summary>Japanese 1 units</summary>${unitsOf(1).map(u => unitRow(1, u)).join('')}</details>
      </div>
      ${next.length ? `
        <div class="card">
          <h2>Coming up next</h2>
          <ul class="list">${next.map(w => `<li><span class="w">${esc(w.jp)}</span><span class="e">${esc(w.en)}</span></li>`).join('')}</ul>
        </div>` : ''}
      <div class="card">
        <h2>Skip what you already know</h2>
        <p class="faint">A quick check of older units. Words you get right skip ahead. Stop any time; it picks up where you left off.</p>
        <button class="btn" id="pl1">${placeLeft(1) ? `Check Japanese 1 (${placeLeft(1)} units left)` : 'Japanese 1 checked ✓'}</button>
        <button class="btn" id="pl2">${placeLeft(2) ? `Check Japanese 2 (${placeLeft(2)} units left)` : 'Japanese 2 checked ✓'}</button>
      </div>`;
    const d = $app.querySelector('#drill');
    if (d) d.onclick = () => startCustom(tough, 'Tough ones');
    $app.querySelectorAll('.unit-btn').forEach(b => b.onclick = () => {
      const y = +b.dataset.y, u = b.dataset.u;
      startCustom(wordsInUnit(y, u), `Japanese ${y} · unit ${u}`);
    });
    $app.querySelector('#pl1').onclick = () => placeLeft(1) && startPlacement(1);
    $app.querySelector('#pl2').onclick = () => placeLeft(2) && startPlacement(2);
  }

  function renderSettings() {
    const q = S.settings.quota;
    const tier = tierFor(q);
    $app.innerHTML = `
      <h1>Settings</h1>
      <div class="card">
        <div class="setting">
          <div class="slider-head"><label for="quota">New words per session</label><span class="slider-val" id="qv">${q}</span></div>
          <input type="range" id="quota" min="${MIN_QUOTA}" max="${MAX_QUOTA}" step="1" value="${q}">
          <div class="row between"><span class="tier ${tier.name === 'Beast Mode' ? 'beast' : ''}" id="qt">${esc(tier.label)}</span><span class="muted" id="qm">about ${tierMinutes(q)} min a session</span></div>
        </div>
        <div class="setting">
          <label>New kanji per session</label>
          <div class="seg" id="kpd">${[1, 2, 3].map(n => `<button data-n="${n}" class="${S.settings.kanjiPerDay === n ? 'on' : ''}">${n}</button>`).join('')}</div>
        </div>
        <div class="setting">
          <label for="unit">Current Japanese 3 unit</label>
          <select id="unit">${J3_UNITS.map(u => `<option ${u === currentUnit() ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select>
          <p class="faint" style="margin-top:6px">Words from this unit come first.</p>
        </div>
      </div>
      <div class="card">
        <div class="setting switch"><label for="autoplay">Play Japanese audio automatically</label><input type="checkbox" id="autoplay" ${S.settings.autoplay ? 'checked' : ''}></div>
        <div class="setting switch"><label for="readings">Show readings under kanji</label><input type="checkbox" id="readings" ${S.settings.readings ? 'checked' : ''}></div>
        <div class="setting switch"><label for="kwrite">Kanji writing practice (write on paper, then check)</label><input type="checkbox" id="kwrite" ${S.settings.kanjiWrite ? 'checked' : ''}></div>
        <div class="setting">
          <div class="row between"><label>Japanese voice</label><button class="speak" id="tv" aria-label="Test voice" style="margin:0">🔊</button></div>
          <p class="faint" id="voice-msg" style="margin-top:6px">${jaVoice ? `Using: ${esc(jaVoice.name)}` : voiceHelp()}</p>
        </div>
      </div>
      ${statsCard()}
      <div class="card">
        <h2>Backup</h2>
        <p class="faint">Progress is saved on this phone only. Save a backup before switching phones or clearing Chrome’s data.</p>
        <button class="btn" id="bk">Save backup file</button>
        <button class="btn" id="rs">Restore from backup</button>
        <input type="file" id="rsfile" accept=".json,application/json" hidden>
      </div>
      <div class="card">
        <button class="btn danger" id="reset">Reset all progress</button>
        <p class="faint" style="margin-top:10px">Kid あ · vocab updated ${esc(DATA.built)}</p>
      </div>`;

    const $q = $app.querySelector('#quota');
    let wasMax = q === MAX_QUOTA;
    $q.oninput = () => {
      const v = +$q.value;
      const t = tierFor(v);
      $app.querySelector('#qv').textContent = v;
      const $t = $app.querySelector('#qt');
      $t.textContent = t.label;
      $t.classList.toggle('beast', t.name === 'Beast Mode');
      $app.querySelector('#qm').textContent = `about ${tierMinutes(v)} min a session`;
      if (v === MAX_QUOTA && !wasMax) beastQuake();
      wasMax = v === MAX_QUOTA;
    };
    $q.onchange = () => { S.settings.quota = Math.max(MIN_QUOTA, Math.min(MAX_QUOTA, +$q.value)); save(); };
    $app.querySelectorAll('#kpd button').forEach(b => b.onclick = () => { S.settings.kanjiPerDay = +b.dataset.n; save(); renderSettings(); });
    // Picking the newest unit means "always the newest", so new class lists move up on their own.
    $app.querySelector('#unit').onchange = e => { const u = e.target.value; S.settings.unit = u === J3_UNITS[J3_UNITS.length - 1] ? null : u; save(); };
    $app.querySelector('#autoplay').onchange = e => { S.settings.autoplay = e.target.checked; save(); };
    $app.querySelector('#readings').onchange = e => { S.settings.readings = e.target.checked; save(); };
    $app.querySelector('#kwrite').onchange = e => { S.settings.kanjiWrite = e.target.checked; save(); };
    $app.querySelector('#tv').onclick = testVoice;
    $app.querySelector('#bk').onclick = saveBackup;
    const $f = $app.querySelector('#rsfile');
    $app.querySelector('#rs').onclick = () => $f.click();
    $f.onchange = () => restoreBackup($f.files[0]);
    $app.querySelector('#reset').onclick = () => {
      if (confirm('Reset ALL progress? This can’t be undone.') && confirm('Really? Every word goes back to new.')) {
        S = defaults(); save(); tab = 'home'; render();
      }
    };
  }

  function statsCard() {
    const t = today();
    const weekStart = t - (new Date().getDay() + 6) % 7; // Monday
    const days = Object.keys(S.days).map(d => [+d, S.days[d]]);
    const studied = days.filter(([, r]) => (r.nw + r.nk + r.rv + (r.bd || 0)) > 0);
    const weekStudied = studied.filter(([d]) => d >= weekStart).length;
    const sumSec = list => list.reduce((a, [, r]) => a + (r.sec || 0), 0);
    const st = S.stats || { sessions: 0, sec: 0, stopped: 0 };
    const known = knownCount('w');
    const before = days.filter(([d, r]) => d <= t - 7 && r.known != null).sort((a, b) => b[0] - a[0])[0];
    const tapered = days.filter(([, r]) => r.ease === 'taper').length;
    const paused = days.filter(([, r]) => r.ease === 'pause').length;
    const row = (label, value) => `<li><span>${label}</span><span class="e">${value}</span></li>`;
    return `
      <div class="card">
        <h2>Your stats</h2>
        <p class="faint">Kept on this phone only.</p>
        <ul class="list stats">
          ${row('Words known', `${known}${before ? ` (+${known - before[1].known} this week)` : ''}`)}
          ${row('Days studied', `${studied.length} (${weekStudied} this week)`)}
          ${row('Time this week', fmtDur(sumSec(days.filter(([d]) => d >= weekStart))))}
          ${row('Time all together', fmtDur(sumSec(days)))}
          ${row('Average session', st.sessions ? `${fmtDur(st.sec / st.sessions)} (${plural(st.sessions, 'session', 'sessions')})` : '—')}
          ${row('Sessions stopped partway', st.stopped)}
          ${row('“Easing off” days', tapered)}
          ${row('“Catch-up” days', paused)}
        </ul>
      </div>`;
  }

  function saveBackup() {
    const blob = new Blob([JSON.stringify(S)], { type: 'application/json' });
    const name = `kid-a-backup-${new Date().toISOString().slice(0, 10)}.json`;
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: 'Kid あ backup' }).catch(() => {});
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function restoreBackup(file) {
    if (!file) return;
    file.text().then(txt => {
      const s = JSON.parse(txt);
      if (!s || s.v !== 1 || typeof s.items !== 'object') throw new Error('bad');
      if (!confirm('Replace the progress on this phone with the backup?')) return;
      const d = defaults();
      S = Object.assign(d, s, { settings: Object.assign(d.settings, s.settings) });
      save(); render(); alert('Backup restored.');
    }).catch(() => alert('That file isn’t a Kid あ backup.'));
  }

  // Seismograph + shake. Used for maxing the slider and for word-count milestones.
  function beastQuake(opts = {}) {
    const pts = [];
    for (let x = 0; x <= 480; x += 6) {
      const amp = x < 90 ? 3 : x < 330 ? 48 * Math.sin((x - 90) / 240 * Math.PI) : 4;
      pts.push(`${x},${60 + (Math.random() * 2 - 1) * amp}`);
    }
    const $qk = document.getElementById('quake');
    $qk.innerHTML = `
      ${opts.big ? `<div class="milestone">${esc(opts.big)}</div>` : ''}
      <div class="title">${esc(opts.title || 'BEAST QUAKE')}</div>
      <svg viewBox="0 0 480 120" aria-hidden="true"><polyline points="${pts.join(' ')}"/></svg>
      <div class="sub">${esc(opts.sub || `${MAX_QUOTA} words a session. Max setting.`)}</div>
      ${opts.bounty ? `<div class="bounty">Go claim your bounty!</div>` : ''}
      <div class="faint" style="margin-top:18px">tap to close</div>`;
    $qk.hidden = false;
    document.body.classList.add('shaking');
    if (navigator.vibrate) navigator.vibrate([60, 40, 90, 40, 140, 40, 220, 60, 300]);
    const close = () => { $qk.hidden = true; document.body.classList.remove('shaking'); };
    $qk.onclick = close;
    setTimeout(() => document.body.classList.remove('shaking'), 900);
    if (!opts.stay) setTimeout(close, 3200);
  }

  // Word-count milestones. Each one celebrates once; 100, 200 and 300 come with a bounty.
  const MILESTONES = [100, 200, 250, 300, 350];
  const BOUNTY = [100, 200, 300];
  function checkMilestones() {
    if (!S.milestones) S.milestones = [];
    const known = knownCount('w');
    const hit = MILESTONES.filter(m => known >= m && !S.milestones.includes(m));
    if (!hit.length) return;
    S.milestones.push(...hit);
    save();
    const top = hit[hit.length - 1];
    beastQuake({
      big: String(top),
      title: 'WORDS KNOWN',
      sub: top === MILESTONES[MILESTONES.length - 1] ? 'Beast Mode, for real.' : 'That’s a Beast Quake.',
      bounty: hit.some(m => BOUNTY.includes(m)),
      stay: true,
    });
  }

  // ---------------------------------------------------------------------------
  // Sessions
  // ---------------------------------------------------------------------------
  // A session is a queue of steps: { item, mode: 'learn' | 'quiz', isNew, graded }.
  function startSession(kind, easy) {
    beginSession(dailySession(kind, easy));
  }
  // Unlocks another batch of new words for today and starts it. From the done screen the
  // new session replaces the finished one instead of adding a history entry.
  function startAnother(kind, fromDone) {
    const key = kind === 'w' ? 'xw' : 'xk';
    dayRec()[key] = (dayRec()[key] || 0) + 1;
    save();
    if (fromDone) { session = null; beginSessionReplace(dailySession(kind, false)); }
    else beginSession(dailySession(kind, false));
  }
  function dailySession(kind, easy) {
    const p = plan(kind, easy);
    const reviews = shuffle(p.reviews.slice()).map(item => ({ item, mode: 'quiz' }));
    const queue = reviews.slice();
    // Spread new items through the session, after a short warm-up of reviews.
    p.news.forEach((item, i) => {
      const at = Math.min(queue.length, 2 + Math.round((i + 1) * reviews.length / (p.news.length + 1)) + i * 2);
      queue.splice(at, 0, { item, mode: 'learn', isNew: true });
    });
    // Leftovers from a session stopped partway go at the end. From an earlier day they're extra.
    for (const item of p.carry.reviews) queue.push({ item, mode: 'quiz' });
    for (const item of p.carry.news) queue.push({ item, mode: 'learn', isNew: true, extra: !p.carry.sameDay });
    const title = [kind === 'k' ? 'OK Kanji' : '', p.sessionsToday > 1 ? `Session ${p.sessionsToday}` : ''].filter(Boolean).join(' · ');
    return { kind, queue, title, countsNew: true, daily: true };
  }

  // "Done for today" card, with the option to keep going.
  function doneCard(p, kind) {
    const noun = kind === 'k' ? 'kanji' : 'words';
    const another = p.canAnother
      ? `<button class="btn primary" id="${kind === 'k' ? 'kanother' : 'another'}" style="margin-top:14px">Start another session<small>+${p.anotherSize} new ${noun} · about ${minutes({ totalNew: p.anotherSize, totalReviews: 0 })} min</small></button>`
      : '';
    return `
      <div class="card" style="text-align:center">
        <div class="big-num">✓</div>
        <p style="margin-top:8px"><b>${kind === 'k' ? 'Kanji done for today.' : 'Done for today.'}</b></p>
        <p class="muted">${p.canAnother ? 'Want more? You can keep going.' : 'Come back tomorrow.'}</p>
        ${another}
      </div>`;
  }

  // Remembers what's left of a daily session after every card, so it survives the app
  // being swiped away mid-session.
  function rememberLeftover() {
    const s = session;
    if (!s || !s.daily) return;
    const ids = [];
    for (const st of s.queue.slice(s.pos)) {
      if (st.graded) continue;                                   // already answered
      if (st.mode === 'learn' && S.items[st.item.id]) continue;  // already introduced
      if (!ids.includes(st.item.id)) ids.push(st.item.id);
    }
    if (!S.leftover) S.leftover = {};
    if (ids.length) S.leftover[s.kind] = { day: today(), ids };
    else delete S.leftover[s.kind];
  }
  function startCustom(words, title) {
    const learn = words.filter(w => !S.items[w.id]).map(item => ({ item, mode: 'learn', isNew: true }));
    const quiz = shuffle(words.filter(w => S.items[w.id])).map(item => ({ item, mode: 'quiz' }));
    beginSession({ kind: 'w', queue: learn.concat(quiz), title, countsNew: false });
  }
  function beginSession(opts) {
    if (!opts.queue.length) { render(); return; }
    session = Object.assign({ pos: 0, total: opts.queue.length, done: 0, newLearned: 0, reviewed: 0, misses: 0 }, opts);
    rememberLeftover();
    save();
    history.pushState({ kida: 'session' }, '');
    renderSession();
  }
  // Android back button (or exitSession) leaves a session or quick check and returns to the tabs.
  window.addEventListener('popstate', () => {
    recordSessionEnd(false);
    session = null;
    placing = null;
    if (building) { stopSpeech(); building = null; }
    save();
    render();
  });
  function exitSession() {
    recordSessionEnd(false); // no-op if the done screen already recorded it
    session = null;
    save();
    if (history.state && history.state.kida === 'session') history.back(); else render();
  }

  function renderSession() {
    setNav(false);
    const s = session;
    if (s.pos >= s.queue.length) return renderDone();
    const step = s.queue[s.pos];
    const left = s.queue.length - s.pos;
    const pct = Math.round(100 * s.done / Math.max(1, s.done + left));
    const top = `
      <div class="topbar">
        <button class="x" id="quit" aria-label="Stop">✕</button>
        <div class="bar"><div style="width:${pct}%"></div></div>
        <div class="left">${left} cards<br><b>${fmtLeft(sessionSecondsLeft(s))}</b></div>
      </div>`;
    if (step.mode === 'learn') renderLearn(top, step);
    else renderQuiz(top, step);
    s.stepStart = Date.now();
    $app.querySelector('#quit').onclick = () => {
      if (s.done === 0 || confirm('Stop here? Everything you’ve done so far is saved.')) exitSession();
    };
    window.scrollTo(0, 0);
  }

  // requeueStep comes back a few cards later: soon after a new word (learn two, quiz two),
  // a bit later after a miss.
  function advance(requeueStep, soon) {
    const s = session;
    if (requeueStep) {
      const at = Math.min(s.queue.length, s.pos + 1 + (soon ? 1 : rand(3, 5)));
      s.queue.splice(at, 0, requeueStep);
    }
    if (s.stepStart) recordCardTime(s.queue[s.pos].mode, Date.now() - s.stepStart);
    s.pos++;
    s.done++;
    rememberLeftover();
    save();
    renderSession();
  }

  function wordDetail(w) {
    return `
      <div class="jp-big jp">${esc(w.jp)}</div>
      ${w.r && w.r !== w.jp ? `<div class="reading">${esc(w.r)}</div>` : ''}
      <button class="speak" data-say="${esc(w.r || w.jp)}" aria-label="Play audio">🔊</button>
      <div class="meaning">${esc(w.en)}</div>
      ${w.n ? `<div class="note jp">${esc(w.n)}</div>` : ''}`;
  }
  function kanjiDetail(k) {
    const on = clean(k.on), kun = clean(k.kun);
    return `
      <div class="kanji-huge">${esc(k.k)}</div>
      <div class="meaning">${esc(k.m)}</div>
      ${on || kun ? `<dl class="kv">${on ? `<dt>on (Chinese-style)</dt><dd>${esc(on)}</dd>` : ''}${kun ? `<dt>kun (Japanese-style)</dt><dd>${esc(kun)}</dd>` : ''}</dl>` : ''}
      <div class="examples">${k.ex.map(e => `<button class="ex" data-say="${esc(e.r)}"><span class="w">${esc(e.w)}</span><span class="r">${esc(e.r)}</span><span class="e">${esc(e.en)}</span></button>`).join('')}</div>
      ${k.s ? `<button class="ex sentence" data-say="${esc(k.s)}" style="justify-content:center">${esc(k.s)} 🔊</button>` : ''}`;
  }
  function wireExamples() {
    $app.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say));
  }

  function renderLearn(top, step) {
    const it = step.item;
    $app.innerHTML = `
      ${top}
      <div class="card learn">
        <div class="new-tag">NEW ${it.kind === 'k' ? 'KANJI' : 'WORD'}</div>
        ${it.kind === 'k' ? kanjiDetail(it) : wordDetail(it)}
      </div>
      <button class="btn primary" id="got">Got it</button>`;
    wireExamples();
    if (S.settings.autoplay) it.kind === 'k' ? (it.ex[0] && speak(it.ex[0].r)) : sayWord(it);
    $app.querySelector('#got').onclick = () => {
      if (!S.items[it.id]) {
        introduce(it, session.countsNew && !step.extra);
        session.newLearned++;
      }
      advance({ item: it, mode: 'quiz', isNew: true, graded: true }, true);
    };
  }

  function quizType(item) {
    if (item.kind === 'k') {
      const withReading = item.ex.filter(e => e.r);
      if (S.settings.kanjiWrite && stageOf(item) >= 2 && Math.random() < 0.5) return 'k-write';
      if (withReading.length && stageOf(item) >= 2 && Math.random() < 0.5) return 'k-reading';
      return 'k-meaning';
    }
    if (stageOf(item) <= 1) return 'jp2en';
    const types = ['jp2en', 'en2jp'];
    if (canSpeak && jaVoice) types.push('listen');
    return types[Math.floor(Math.random() * types.length)];
  }

  function renderQuiz(top, step) {
    const it = step.item;
    const type = step.type || (step.type = quizType(it));
    if (type === 'k-write') return renderWrite(top, step);

    let prompt, options, correct, optHtml, afterSay;
    if (type === 'k-meaning') {
      options = shuffle([it].concat(pickDistractors(it, KANJI, k => k.m)));
      prompt = `<div class="tag pill">What does this kanji mean?</div><div class="kanji-huge">${esc(it.k)}</div>`;
      optHtml = o => esc(o.m);
      afterSay = it.ex[0] && it.ex[0].r;
    } else if (type === 'k-reading') {
      const ex = step.ex || (step.ex = it.ex.filter(e => e.r)[rand(0, it.ex.filter(e => e.r).length - 1)]);
      const pool = [];
      KANJI.forEach(k => k.ex.forEach(e => { if (e.r && e !== ex) pool.push({ y: k.y, r: e.r }); }));
      const target = { y: it.y, r: ex.r };
      options = shuffle([target].concat(pickDistractors(target, pool, o => o.r)));
      it._target = target;
      prompt = `<div class="tag pill">How do you read it?</div><div class="jp-big jp">${esc(ex.w)}</div><div class="hint">${esc(ex.en)}</div>`;
      optHtml = o => `<span class="jp">${esc(o.r)}</span>`;
      afterSay = ex.r;
    } else if (type === 'en2jp') {
      options = shuffle([it].concat(pickDistractors(it, WORDS, w => w.jp)));
      prompt = `<div class="tag pill">Which one is it?</div><div class="en-big">${esc(it.en)}</div>`;
      optHtml = o => `<span class="jp">${esc(o.jp)}</span>${showReading(o) ? `<small>${esc(o.r)}</small>` : ''}`;
      afterSay = it.r || it.jp;
    } else if (type === 'listen') {
      options = shuffle([it].concat(pickDistractors(it, WORDS, w => w.en)));
      prompt = `<div class="tag pill">Listen. What does it mean?</div><button class="speak huge" data-say="${esc(it.r || it.jp)}" aria-label="Play again">🔊</button>`;
      optHtml = o => esc(o.en);
      afterSay = it.r || it.jp;
    } else { // jp2en
      options = shuffle([it].concat(pickDistractors(it, WORDS, w => w.en)));
      prompt = `<div class="tag pill">What does it mean?</div><div class="jp-big jp">${esc(it.jp)}</div>${showReading(it) ? `<div class="reading">${esc(it.r)}</div>` : ''}
        <div><button class="speak" data-say="${esc(it.r || it.jp)}" aria-label="Play audio">🔊</button></div>`;
      optHtml = o => esc(o.en);
      afterSay = it.r || it.jp;
    }
    correct = type === 'k-reading' ? it._target : it;

    $app.innerHTML = `
      ${top}
      <div class="prompt">${prompt}</div>
      <div class="options locked" id="opts">${options.map((o, i) => `<button class="opt" data-i="${i}">${optHtml(o)}</button>`).join('')}</div>
      <div class="feedback" id="fb"></div>`;
    wireExamples();
    if (S.settings.autoplay && (type === 'jp2en' || type === 'listen')) sayWord(it);
    if (type === 'listen' && !S.settings.autoplay) sayWord(it);

    const $opts = $app.querySelector('#opts');
    setTimeout(() => $opts.classList.remove('locked'), ANSWER_LOCK_MS);
    $opts.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if ($opts.classList.contains('done')) return;
      $opts.classList.add('done');
      const pick = options[+b.dataset.i];
      const ok = pick === correct;
      const rightBtn = $opts.querySelector(`.opt[data-i="${options.indexOf(correct)}"]`);
      rightBtn.classList.add('right');
      if (afterSay && (type === 'en2jp' || !ok)) speak(afterSay);
      finishQuiz(step, ok, () => {
        if (ok) return;
        b.classList.add('wrong');
        const fb = $app.querySelector('#fb');
        fb.innerHTML = `
          <div class="card">${it.kind === 'k'
            ? `<div class="jp" style="font-size:40px;font-weight:700">${esc(it.k)}</div><div><b>${esc(it.m)}</b></div>${type === 'k-reading' ? `<div class="jp muted">${esc(step.ex.w)} = ${esc(step.ex.r)}</div>` : ''}`
            : `<div class="jp" style="font-size:28px;font-weight:700">${esc(it.jp)}</div>${it.r && it.r !== it.jp ? `<div class="jp muted">${esc(it.r)}</div>` : ''}<div><b>${esc(it.en)}</b></div>`}
          </div>
          <button class="btn primary" id="next">Next</button>`;
        fb.querySelector('#next').onclick = () => advance({ item: it, mode: 'quiz', graded: true });
        fb.scrollIntoView({ behavior: 'smooth', block: 'end' });
      });
    });
  }

  // Records the first answer for an item in this session, then moves on.
  function finishQuiz(step, ok, onWrong) {
    const s = session;
    if (!step.graded) {
      step.graded = true;
      if (!S.items[step.item.id]) introduce(step.item, false); // e.g. placement or unit study
      grade(step.item, ok);
      dayRec().rv++;
      s.reviewed++;
    } else if (!ok && S.items[step.item.id]) {
      S.items[step.item.id].miss = (S.items[step.item.id].miss || 0) + 1;
    }
    if (!ok) s.misses++;
    if (navigator.vibrate) navigator.vibrate(ok ? 12 : [30, 40, 30]);
    if (ok) setTimeout(() => advance(null), 650);
    else onWrong();
  }

  function renderWrite(top, step) {
    const it = step.item;
    const ex = it.ex.find(e => e.r) || it.ex[0];
    $app.innerHTML = `
      ${top}
      <div class="prompt">
        <div class="tag pill">Write it on paper</div>
        <div class="en-big">${esc(it.m)}</div>
        ${ex ? `<div class="reading">${esc(ex.r)} · ${esc(ex.en)}</div>` : ''}
        <p class="hint">Write the kanji, then check.</p>
      </div>
      <div id="reveal"><button class="btn primary" id="show">Check</button></div>`;
    $app.querySelector('#show').onclick = () => {
      $app.querySelector('#reveal').innerHTML = `
        <div class="card learn"><div class="kanji-huge">${esc(it.k)}</div>${ex ? `<div class="jp" style="font-size:22px">${esc(ex.w)}</div>` : ''}</div>
        <div class="row"><button class="btn" id="miss" style="flex:1">Not yet</button><button class="btn primary" id="hit" style="flex:1;font-size:18px">Got it</button></div>`;
      if (ex && S.settings.autoplay) speak(ex.r);
      $app.querySelector('#hit').onclick = () => finishQuiz(step, true, () => {});
      $app.querySelector('#miss').onclick = () => finishQuiz(step, false, () => advance({ item: it, mode: 'quiz', graded: true, type: 'k-meaning' }));
    };
  }

  function renderDone() {
    const s = session;
    const kind = s.kind;
    const more = s.countsNew && dueList(kind).length;
    const line = DONE_LINES[Math.floor(Math.random() * DONE_LINES.length)];
    recordSessionEnd(true);
    save();
    const p = plan(kind, false);
    const nextUp = s.daily && !p.totalNew && p.canAnother; // today's new words are all done
    $app.innerHTML = `
      <div class="done-screen">
        <img src="icons/icon-192.png" alt="" width="96" height="96" style="border-radius:50%">
        <div class="headline">${esc(line)}</div>
        <p class="muted">${s.title ? esc(s.title) + ' · ' : ''}${s.done} cards done.</p>
        <p class="done-time">This session: <b>${fmtDur(s.sec || 0)}</b> · Today: <b>${fmtDur(dayRec().sec || 0)}</b></p>
        <div class="stat-row">
          <div class="card"><div class="n">+${s.newLearned}</div><div class="faint">new</div></div>
          ${knownCount(kind)
            ? `<div class="card"><div class="n">${knownCount(kind)}</div><div class="faint">${kind === 'k' ? 'kanji' : 'words'} known</div></div>`
            : `<div class="card"><div class="n">${learningCount(kind)}</div><div class="faint">in progress</div></div>`}
        </div>
        <button class="btn primary" id="home">Done</button>
        ${nextUp ? `<button class="btn" id="another">Another session (+${p.anotherSize} new ${kind === 'k' ? 'kanji' : 'words'})</button>` : ''}
        ${more ? `<button class="btn ghost" id="more">Bonus round (${Math.min(more, REVIEW_CAP)} more reviews)</button>` : ''}
      </div>`;
    $app.querySelector('#home').onclick = exitSession;
    const an = $app.querySelector('#another');
    if (an) an.onclick = () => startAnother(kind, true);
    if (kind === 'w') checkMilestones();
    const m = $app.querySelector('#more');
    if (m) m.onclick = () => {
      session = null;
      beginSessionReplace({ kind, queue: shuffle(p.reviews.slice()).map(item => ({ item, mode: 'quiz' })), title: 'Bonus round', countsNew: true });
    };
  }
  function beginSessionReplace(opts) {
    if (!opts.queue.length) { exitSession(); return; }
    session = Object.assign({ pos: 0, total: opts.queue.length, done: 0, newLearned: 0, reviewed: 0, misses: 0 }, opts);
    rememberLeftover();
    save();
    renderSession();
  }

  // ---------------------------------------------------------------------------
  // Build: a word grows into a sentence. Each step plays slowly, then at normal speed;
  // he says it out loud, then the Japanese and the English are revealed.
  // ---------------------------------------------------------------------------
  const BUILD_ROUND = 5;
  let building = null; // { list, li (ladder), si (step), revealed, showText, stepStart }

  // Words he has already learned come first, least recently built first, weakest first.
  // If he hasn't learned enough yet, fill in from the current Japanese 3 unit.
  function pickBuilds() {
    const last = S.built || {};
    const byLast = (a, b) => (last[a.id] || 0) - (last[b.id] || 0);
    const learned = shuffle(BUILDS.filter(b => S.items[b.word.id]))
      .sort((a, b) => byLast(a, b) || stageOf(a.word) - stageOf(b.word));
    let pick = learned.slice(0, BUILD_ROUND);
    if (pick.length < BUILD_ROUND) {
      const rest = shuffle(BUILDS.filter(b => !pick.includes(b)))
        .sort((a, b) => wordRank(a.word) - wordRank(b.word) || byLast(a, b));
      pick = pick.concat(rest.slice(0, BUILD_ROUND - pick.length));
    }
    return pick;
  }
  // The Build tab: start a round, and replay sentences he's built before.
  function renderBuildTab() {
    const last = S.built || {};
    const recent = BUILDS.filter(b => last[b.id]).sort((a, b) => last[b.id] - last[a.id]).slice(0, 10);
    const steps = pickBuilds().reduce((a, l) => a + l.s.length, 0);
    const mins = Math.max(2, Math.round(steps * 25 / 60));
    $app.innerHTML = `
      <h1>Build</h1>
      <p class="muted">A word grows into a full sentence, one step at a time. Listen, say it out loud, then see what it means.</p>
      <button class="btn primary" id="bstart">Start building<small>${BUILD_ROUND} sentences · about ${mins} min</small></button>
      <div class="card" style="margin-top:14px">
        <div class="row between"><div><div class="faint">Sentences built</div><div class="big-num">${Object.keys(last).length}</div></div>
        <div style="text-align:right"><div class="faint">To build</div><div style="font-size:24px;font-weight:800">${BUILDS.length - Object.keys(last).length}</div></div></div>
      </div>
      ${recent.length ? `
        <div class="card">
          <h2>Recently built</h2>
          <p class="faint">Tap one to hear it.</p>
          ${recent.map(b => { const s = b.s[b.s.length - 1]; return `
            <button class="ex built" data-i="${esc(s[3] || s[0])}">
              <span><span class="w">${esc(s[0])}</span><span class="r">${esc(s[2])}</span></span>
            </button>`; }).join('')}
        </div>` : ''}`;
    $app.querySelector('#bstart').onclick = startBuild;
    $app.querySelectorAll('.built').forEach(el => el.onclick = () => speakSeq(el.dataset.i, [0.95]));
  }

  function startBuild() {
    building = { list: pickBuilds(), li: 0, si: 0, revealed: false, showText: false, done: 0 };
    if (!building.list.length) { building = null; return; }
    history.pushState({ kida: 'session' }, '');
    renderBuild();
  }
  function leaveBuild() {
    stopSpeech();
    building = null;
    save();
    if (history.state && history.state.kida === 'session') history.back(); else render();
  }
  function buildStepTime() {
    if (!building || !building.stepStart) return;
    const sec = Math.min((Date.now() - building.stepStart) / 1000, CARD_TIME_CAP);
    const d = dayRec();
    d.sec = (d.sec || 0) + sec;
  }

  function renderBuild() {
    setNav(false);
    const b = building;
    if (b.li >= b.list.length) return renderBuildDone();
    const lad = b.list[b.li];
    const step = lad.s[b.si];
    const [jp, reading, en, say] = step;
    const last = b.si === lad.s.length - 1;
    const label = b.si === 0 ? 'Word' : last ? 'Sentence' : 'Phrase';
    const totalSteps = b.list.reduce((a, l) => a + l.s.length, 0);
    const doneSteps = b.list.slice(0, b.li).reduce((a, l) => a + l.s.length, 0) + b.si;
    const pct = Math.round(100 * doneSteps / totalSteps);
    const textBlock = `<div class="jp-big jp">${esc(jp)}</div>${reading !== jp ? `<div class="reading">${esc(reading)}</div>` : ''}`;
    $app.innerHTML = `
      <div class="topbar">
        <button class="x" id="quit" aria-label="Stop">✕</button>
        <div class="bar"><div style="width:${pct}%"></div></div>
        <div class="left">Build<br><b>${b.li + 1} of ${b.list.length}</b></div>
      </div>
      ${b.si ? `<ol class="ladder">${lad.s.slice(0, b.si).map(s => `<li class="jp">${esc(s[0])}</li>`).join('')}</ol>` : ''}
      <div class="prompt">
        <div class="tag pill">${label} · step ${b.si + 1} of ${lad.s.length}</div>
        <div><button class="speak huge" id="play" aria-label="Play again">🔊</button></div>
        <div class="speeds"><button class="btn ghost" id="slow">Slow</button><button class="btn ghost" id="normal">Normal</button></div>
        ${b.revealed ? '' : `<p class="hint">Listen, then say it out loud.</p>`}
      </div>
      ${b.revealed ? `
        <div class="card learn reveal">
          ${textBlock}
          <div class="meaning">${esc(en)}</div>
        </div>
        <button class="btn primary" id="next">${last ? (b.li === b.list.length - 1 ? 'Finish' : 'Next sentence') : 'Next step'}</button>`
      : `
        ${b.showText ? `<div class="card learn">${textBlock}</div>` : `<button class="link" id="show" style="display:block;margin:0 auto 12px">Show the Japanese</button>`}
        <button class="btn primary" id="said">I said it</button>`}`;

    const voice = say || jp;
    $app.querySelector('#play').onclick = () => speakSeq(voice, [0.65, 0.95]);
    $app.querySelector('#slow').onclick = () => speakSeq(voice, [0.65]);
    $app.querySelector('#normal').onclick = () => speakSeq(voice, [0.95]);
    $app.querySelector('#quit').onclick = () => {
      if (!b.done || confirm('Stop building? You can come back any time.')) leaveBuild();
    };
    const show = $app.querySelector('#show');
    if (show) show.onclick = () => { b.showText = true; renderBuild(); };
    const said = $app.querySelector('#said');
    if (said) said.onclick = () => {
      // The translation comes after he's said it out loud.
      b.revealed = true;
      renderBuild();
      speakSeq(voice, [0.95]);
    };
    const next = $app.querySelector('#next');
    if (next) next.onclick = () => {
      buildStepTime();
      b.revealed = false;
      b.showText = false;
      if (last) {
        if (!S.built) S.built = {};
        S.built[lad.id] = today();
        dayRec().bd = (dayRec().bd || 0) + 1;
        b.done++;
        b.li++;
        b.si = 0;
      } else {
        b.si++;
      }
      save();
      renderBuild();
      const nl = b.list[b.li];
      if (nl) speakSeq(nl.s[b.si][3] || nl.s[b.si][0], [0.65, 0.95]);
    };
    if (!b.stepStart || b.stepKey !== `${b.li}.${b.si}`) {
      b.stepKey = `${b.li}.${b.si}`;
      b.stepStart = Date.now();
      if (b.li === 0 && b.si === 0 && !b.started) { b.started = true; speakSeq(voice, [0.65, 0.95]); }
    }
    window.scrollTo(0, 0);
  }

  function renderBuildDone() {
    const b = building;
    $app.innerHTML = `
      <div class="done-screen">
        <img src="icons/icon-192.png" alt="" width="96" height="96" style="border-radius:50%">
        <div class="headline">${b.done} ${b.done === 1 ? 'sentence' : 'sentences'} built.</div>
        <p class="muted">Tap any one to hear it again.</p>
      </div>
      <div class="card">
        ${b.list.map(l => { const s = l.s[l.s.length - 1]; return `
          <button class="ex built" data-i="${esc(s[3] || s[0])}">
            <span><span class="w">${esc(s[0])}</span><span class="r">${esc(s[2])}</span></span>
          </button>`; }).join('')}
      </div>
      <button class="btn primary" id="home">Done</button>
      <button class="btn ghost" id="again">Build more</button>`;
    $app.querySelectorAll('.built').forEach(el => el.onclick = () => speakSeq(el.dataset.i, [0.95]));
    $app.querySelector('#home').onclick = leaveBuild;
    $app.querySelector('#again').onclick = () => {
      building = { list: pickBuilds(), li: 0, si: 0, revealed: false, showText: false, done: 0 };
      renderBuild();
    };
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------------------
  // Quick check (placement) for Japanese 1 and 2
  // ---------------------------------------------------------------------------
  let placing = null;
  function startPlacement(year) {
    const units = [...new Set(WORDS.filter(w => w.y === year).map(w => w.u))].sort(cmpUnit)
      .filter(u => !S.placement[`${year}|${u}`]);
    if (!units.length) { render(); return; }
    placing = { year, units, ui: 0, q: [], qi: 0, right: [], markedKnown: 0 };
    history.pushState({ kida: 'session' }, '');
    nextPlacementUnit();
  }
  function nextPlacementUnit() {
    const p = placing;
    while (p.ui < p.units.length) {
      const u = p.units[p.ui];
      const pool = WORDS.filter(w => w.y === p.year && w.u === u && !S.items[w.id]);
      if (pool.length) {
        p.q = shuffle(pool.slice()).slice(0, 4);
        p.qi = 0; p.right = [];
        return renderPlacement();
      }
      S.placement[`${p.year}|${u}`] = true;
      p.ui++;
    }
    save();
    renderPlacementDone();
  }
  function renderPlacement() {
    setNav(false);
    const p = placing;
    const w = p.q[p.qi];
    const pct = Math.round(100 * p.ui / p.units.length);
    const options = shuffle([w].concat(pickDistractors(w, WORDS, x => x.en)));
    $app.innerHTML = `
      <div class="topbar">
        <button class="x" id="quit" aria-label="Stop">✕</button>
        <div class="bar"><div style="width:${pct}%"></div></div>
        <div class="left">J${p.year} · ${esc(p.units[p.ui])}</div>
      </div>
      <div class="prompt">
        <div class="tag pill">Quick check · skip it if you don’t know</div>
        <div class="jp-big jp">${esc(w.jp)}</div>${showReading(w) ? `<div class="reading">${esc(w.r)}</div>` : ''}
      </div>
      <div class="options locked" id="opts">
        ${options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.en)}</button>`).join('')}
        <button class="opt" data-i="-1" style="text-align:center;color:var(--muted)">Don’t know</button>
      </div>`;
    const $opts = $app.querySelector('#opts');
    setTimeout(() => $opts.classList.remove('locked'), ANSWER_LOCK_MS);
    $opts.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if ($opts.classList.contains('done')) return;
      $opts.classList.add('done');
      const i = +b.dataset.i;
      const ok = i >= 0 && options[i] === w;
      if (ok) { b.classList.add('right'); p.right.push(w); }
      else if (i >= 0) b.classList.add('wrong');
      setTimeout(() => {
        p.qi++;
        if (p.qi < p.q.length) return renderPlacement();
        scorePlacementUnit();
        p.ui++;
        // Three units in a row with nothing known: the rest is new territory, stop checking.
        if (p.zeroRun >= 3) { p.stoppedEarly = true; save(); return renderPlacementDone(); }
        nextPlacementUnit();
      }, ok ? 350 : 550);
    });
    $app.querySelector('#quit').onclick = () => { save(); renderPlacementDone(); };
  }
  function scorePlacementUnit() {
    const p = placing;
    const u = p.units[p.ui];
    const t = today();
    p.zeroRun = p.right.length ? 0 : (p.zeroRun || 0) + 1;
    if (p.right.length === p.q.length) {
      // Aced the sample: treat the whole unit as known, spread first reviews over two weeks.
      for (const w of WORDS.filter(x => x.y === p.year && x.u === u && !S.items[x.id])) {
        S.items[w.id] = { s: 3, due: t + rand(3, 14), miss: 0, seen: 1 };
        p.markedKnown++;
      }
    } else {
      for (const w of p.right) {
        S.items[w.id] = { s: 2, due: t + rand(2, 5), miss: 0, seen: 1 };
        p.markedKnown++;
      }
    }
    S.placement[`${p.year}|${u}`] = true;
    save();
  }
  function renderPlacementDone() {
    const p = placing;
    const finished = p.ui >= p.units.length;
    $app.innerHTML = `
      <div class="done-screen">
        <div class="headline">${finished ? `Japanese ${p.year} checked.` : p.stoppedEarly ? 'Good place to stop.' : 'Saved. Pick it up any time.'}</div>
        <p class="muted">${p.markedKnown ? `${p.markedKnown} words skip ahead. You won’t study those from scratch.` : ''}
          ${p.stoppedEarly ? 'The next units look new, and that’s fine. Those words will come in a few at a time.' : (!p.markedKnown ? 'No problem. These words will come in a few at a time.' : '')}</p>
        ${finished && p.year === 1 ? `<button class="btn" id="j2">Check Japanese 2 next</button>` : ''}
        <button class="btn primary" id="home" style="margin-top:10px">Done</button>
      </div>`;
    const j2 = $app.querySelector('#j2');
    if (j2) j2.onclick = () => { placing = null; startPlacementReplace(2); };
    $app.querySelector('#home').onclick = () => {
      placing = null;
      tab = 'home';
      if (history.state && history.state.kida === 'session') history.back(); else render();
    };
  }
  function startPlacementReplace(year) {
    const units = [...new Set(WORDS.filter(w => w.y === year).map(w => w.u))].sort(cmpUnit)
      .filter(u => !S.placement[`${year}|${u}`]);
    if (!units.length) { render(); return; }
    placing = { year, units, ui: 0, q: [], qi: 0, right: [], markedKnown: 0 };
    nextPlacementUnit();
  }

  // ---------------------------------------------------------------------------
  // Exit Music: an audio track through every word, newest unit first, shuffled
  // within each unit. Per word: Japanese, pause, Japanese, English, a sentence.
  // Sentences live in listen.js. Uses the phone's voices, so the screen stays on
  // (Wake Lock) while it plays: Android stops speech when the screen turns off.
  // ---------------------------------------------------------------------------
  const LISTEN = new Map();
  for (const line of String(window.KIDA_LISTEN || '').split('\n')) {
    const f = line.split('|');
    if (f.length < 3 || !f[1].trim()) continue;
    LISTEN.set(norm(f[0]), { jp: f[1].trim(), en: (f[2] || '').trim(), form: (f[3] || '').trim(), say: (f[4] || '').trim() });
  }
  const FORM_NAMES = { s: 'verb stem', t: 'て form', n: 'ない form', d: 'short form' };
  const listenOf = w => LISTEN.get(wordKey(w)) || null;
  // Each word belongs to the newest unit it was taught in.
  const LISTEN_UNITS = (() => {
    const newest = new Map();
    for (const r of DATA.words) {
      const k = wordKey(r), cur = newest.get(k);
      if (!cur || r.y > cur.y || (r.y === cur.y && cmpUnit(r.u, cur.u) > 0)) newest.set(k, { y: r.y, u: r.u });
    }
    const groups = new Map();
    for (const w of WORDS) {
      const h = newest.get(wordKey(w)) || { y: w.y, u: w.u };
      const k = `${h.y}|${h.u}`;
      if (!groups.has(k)) groups.set(k, { y: h.y, u: h.u, words: [] });
      groups.get(k).words.push(w);
    }
    return [...groups.values()].sort((a, b) => (b.y - a.y) || cmpUnit(b.u, a.u));
  })();
  // Same order every time for a given seed, so "resume" lands on the right word.
  function seededShuffle(arr, seed) {
    let t = seed >>> 0;
    const rnd = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const listenState = () => S.listen || (S.listen = { seed: rand(1, 1e9), pos: 0 });
  let listenCache = null;
  function listenList() {
    const st = listenState();
    if (listenCache && listenCache.seed === st.seed) return listenCache.list;
    const list = [];
    LISTEN_UNITS.forEach((g, i) => seededShuffle(g.words, st.seed + i * 7919).forEach(w => list.push({ w, g })));
    listenCache = { seed: st.seed, list };
    return list;
  }
  // Rough speaking time: Japanese ~7 sounds a second at this speed, kanji count double.
  const jpSec = s => { const t = speechText(s).replace(/[\s、。！？「」…]/g, ''); return 0.4 + (t.length + (t.match(/[㐀-鿿]/g) || []).length) / 7; };
  const enSec = s => 0.4 + s.split(/\s+/).length / 2.6;
  const GAP = { again: 1200, en: 700, sent: 700, tr: 1000, next: 1600 };
  function wordSecEstimate(it) {
    const L = listenOf(it.w) || {};
    const say = L.say || it.w.r || it.w.jp;
    return jpSec(say) * 2 + enSec(enSay(it.w.en)) + (L.jp ? jpSec(L.jp) + enSec(L.en || '') : 0) +
      (GAP.again + GAP.en + (L.jp ? GAP.sent + GAP.tr : 0) + GAP.next) / 1000;
  }
  function listenSecLeft() {
    const list = listenList(), st = listenState();
    let est = 0;
    for (let i = st.pos; i < list.length; i++) est += wordSecEstimate(list[i]);
    // Once he's listened for a while, scale the estimate by how long words really take.
    return st.ratio ? est * st.ratio : est;
  }
  // English for the voice: no "~", "___", or bracketed notes.
  function enSay(en) {
    let s = (en || '').replace(/\(s\)/g, 's').replace(/[~〜_]+/g, ' ');
    const bare = s.replace(/\([^)]*\)/g, '').trim();
    s = bare.replace(/[\/;]/g, ', ') || s.replace(/[()#]/g, '');
    return s.replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();
  }

  let enVoice = null;
  function pickEnVoice() {
    if (!canSpeak) return;
    const vs = speechSynthesis.getVoices();
    enVoice = vs.find(v => /^en[-_]US/i.test(v.lang) && v.localService) || vs.find(v => /^en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // One attempt at speaking. Resolves with how it went and how long it took.
  function speakOnce(text, lang, rate, withVoice) {
    return new Promise(resolve => {
      const ja = lang === 'ja-JP';
      if (ja && !jaVoice) pickVoice();
      if (!ja && !enVoice) pickEnVoice();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      const v = ja ? jaVoice : enVoice;
      if (v && withVoice) u.voice = v;
      u.rate = rate;
      const t0 = Date.now();
      let started = false, done = false, dog;
      const fin = r => { if (done) return; done = true; clearTimeout(dog); resolve({ r, started, ms: Date.now() - t0 }); };
      // If it never starts, it was dropped. Once started, allow plenty of time to finish.
      dog = setTimeout(() => fin('nostart'), 3500);
      u.onstart = () => { started = true; clearTimeout(dog); dog = setTimeout(() => fin('timeout'), 5000 + text.length * 400); };
      u.onend = () => fin('ok');
      u.onerror = e => fin(e.error === 'interrupted' || e.error === 'canceled' ? 'stopped' : 'error');
      currentUtterance = u;
      speechSynthesis.speak(u);
      if (speechSynthesis.paused) speechSynthesis.resume();
    });
  }
  // Speak and wait until it has really been heard. Android's speech engine sometimes
  // drops an utterance (often right after another one or when switching between the
  // Japanese and English voices) and reports it as finished at once. So: let the engine
  // go quiet first, and if an utterance didn't play, try again (last try without
  // choosing a voice, in case that voice is the problem).
  // How long a line should take to say, in ms (rough, on the fast side).
  const expectMs = (text, lang, rate) => 1000 * (lang === 'ja-JP' ? jpSec(text) : enSec(text)) / Math.max(rate, 0.5);
  async function sayAndWait(text, lang, rate, alive = () => true) {
    if (!canSpeak || !text) return 'none';
    // A line only counts as heard if it lasted at least 40% of the time it should take
    // (the engine sometimes "finishes" a line it never said).
    const minMs = Math.max(350, expectMs(text, lang, rate) * 0.4);
    for (let attempt = 0; attempt < 5; attempt++) {
      // Screen off or app in the background: Android won't speak, so wait instead of skipping.
      while (alive() && document.hidden) await wait(500);
      for (let i = 0; i < 15 && (speechSynthesis.speaking || speechSynthesis.pending); i++) await wait(100);
      if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); await wait(400); }
      // Later tries give the engine a proper reset first.
      if (attempt >= 2) { speechSynthesis.cancel(); await wait(800); }
      await wait(attempt ? 400 : 150);
      if (!alive()) return 'stopped';
      const res = await speakOnce(text, lang, rate, attempt < 3);
      if (!alive()) return 'stopped';
      if (document.hidden) { attempt--; continue; } // went to background mid-line: say it again
      if ((res.r === 'ok' || res.r === 'timeout') && res.ms >= minMs) return 'ok';
      speechSynthesis.cancel();
    }
    return 'error';
  }
  
  let wakeLock = null;
  async function keepAwake(on) {
    try {
      if (on && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      } else if (!on && wakeLock) {
        const l = wakeLock; wakeLock = null; await l.release();
      }
    } catch (e) { /* not supported or not allowed: the track still plays while the screen is on */ }
  }
  document.addEventListener('visibilitychange', () => {
    if (player && document.visibilityState === 'visible') keepAwake(true);
  });

  let player = null; // { token, phase, err } while playing
  let listenToken = 0;
  function stopListen() {
    listenToken++;
    player = null;
    if (canSpeak) speechSynthesis.cancel();
    keepAwake(false);
  }
  function startListen() {
    const st = listenState();
    if (st.pos >= listenList().length) st.pos = 0;
    stopSpeech();
    const token = ++listenToken;
    player = { token, phase: null };
    keepAwake(true);
    renderListen();
    playLoop(token);
  }
  function setPhase(ph) {
    if (!player) return;
    player.phase = ph;
    $app.querySelectorAll('[data-ph]').forEach(el => el.classList.toggle('speaking', el.dataset.ph === ph));
  }
  async function playLoop(token) {
    const live = () => player && player.token === token;
    const list = listenList(), st = listenState();
    let badWords = 0; // words in a row where the voice failed
    while (live() && st.pos < list.length) {
      let failures = 0;
      const it = list[st.pos];
      const L = listenOf(it.w) || {};
      const word = speechText(L.say || it.w.r || it.w.jp);
      const t0 = Date.now();
      renderListen();
      sleepText();
      const steps = [
        ['w1', () => sayAndWait(word, 'ja-JP', 0.85, live)], ['', () => wait(GAP.again)],
        ['w2', () => sayAndWait(word, 'ja-JP', 0.85, live)], ['', () => wait(GAP.en)],
        ['en', () => sayAndWait(enSay(it.w.en), 'en-US', 1, live)],
      ];
      if (L.jp) steps.push(['', () => wait(GAP.sent)], ['sent', () => sayAndWait(L.jp, 'ja-JP', 0.9, live)]);
      // The sentence's English translation, a second later.
      if (L.jp && L.en) steps.push(['', () => wait(GAP.tr)], ['tr', () => sayAndWait(L.en, 'en-US', 1, live)]);
      steps.push(['', () => wait(GAP.next)]);
      for (const [ph, run] of steps) {
        if (!live()) return;
        if (ph) setPhase(ph);
        const r = await run();
        if (r === 'error' || r === 'none') { failures++; if (r === 'error') st.missed = (st.missed || 0) + 1; }
      }
      if (!live()) return;
      badWords = failures >= 3 ? badWords + 1 : 0;
      if (badWords >= 3) { // the voice isn't working: stop instead of racing through every word
        stopListen();
        listenState().err = true;
        save();
        return renderListen();
      }
      const sec = (Date.now() - t0) / 1000;
      const est = wordSecEstimate(it);
      if (sec > 2 && sec < 90) st.ratio = (st.ratio || 1) * 0.9 + (sec / est) * 0.1;
      dayRec().sec = (dayRec().sec || 0) + Math.min(sec, 60);
      st.pos++;
      st.err = false;
      save();
      sleepText();
    }
    // The end: stop (never loop) and let the screen turn off.
    if (live()) { stopListen(); renderListen(); sleepText(); }
  }
  // Bedtime screen: black overlay so he can fall asleep to the track. The screen stays
  // awake (dark) until the last word, then the wake lock is released and the phone sleeps.
  function showSleep(on) {
    let el = document.getElementById('sleep');
    if (!on) { if (el) el.hidden = true; return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'sleep';
      el.className = 'sleep';
      el.onclick = () => showSleep(false);
      document.body.appendChild(el);
    }
    el.hidden = false;
    sleepText();
  }
  function sleepText() {
    const el = document.getElementById('sleep');
    if (!el || el.hidden) return;
    const list = listenList(), st = listenState();
    el.innerHTML = player
      ? `<div>Playing · ${Math.min(st.pos + 1, list.length)} of ${list.length}<br>Tap to show the app</div>`
      : `<div>${st.pos >= list.length ? 'All done. Good night.' : 'Stopped.'}<br>Tap to show the app</div>`;
  }
  function jumpListen(pos) {
    const was = !!player;
    if (was) stopListen();
    listenState().pos = Math.max(0, Math.min(pos, listenList().length - 1));
    save();
    if (was) startListen(); else renderListen();
  }

  function renderListen() {
    if (tab !== 'listen' || session || building) return;
    const list = listenList(), st = listenState();
    const total = list.length;
    const finished = st.pos >= total;
    const it = list[Math.min(st.pos, total - 1)];
    const w = it.w, L = listenOf(w) || {};
    const inUnit = it.g.words.length;
    const nInUnit = list.slice(0, st.pos + 1).filter(x => x.g === it.g).length;
    const pct = Math.round(100 * Math.min(st.pos, total) / total);
    const uIdx = LISTEN_UNITS.indexOf(it.g);
    const unitStart = g => list.findIndex(x => x.g === g);
    $app.innerHTML = `
      <h1>Exit Music</h1>
      <p class="muted">Every word, newest unit first. Each one plays twice, then the English, then a sentence and what it means. Say them along out loud.</p>
      ${st.err ? `<p class="today-note">The voice didn’t play. Check that media volume is up and a Japanese voice is installed (Settings tab), then press play.</p>` : ''}
      ${finished ? `
        <div class="card listen-now"><div class="headline">All ${total} words. Done!</div>
        <p class="muted">Press play to start over from the newest unit.</p></div>` : `
        <div class="card listen-now">
          <div class="faint">Japanese ${it.g.y} · unit ${esc(it.g.u)} · ${nInUnit} of ${inUnit}</div>
          <div class="ls-word" data-ph="w1"><span class="jp-big">${esc(w.jp)}</span></div>
          ${w.r && w.r !== w.jp ? `<div class="reading" data-ph="w2">${esc(w.r)}</div>` : `<div class="reading" data-ph="w2">×2</div>`}
          <div class="ls-en" data-ph="en">${esc(w.en)}</div>
          ${L.jp ? `<div class="ls-sent" data-ph="sent">
            <div class="ls-jp">${esc(L.jp)}</div>
            <div class="ls-tr" data-ph="tr">${esc(L.en)}</div>
            ${FORM_NAMES[L.form] ? `<span class="ls-form">${FORM_NAMES[L.form]}</span>` : ''}
          </div>` : ''}
        </div>`}
      <div class="ls-prog">
        <div class="bar"><div style="width:${pct}%"></div></div>
        <div class="faint">${Math.min(st.pos + (finished ? 0 : 1), total)} of ${total} words · ${finished ? 'finished' : `${(d => d.startsWith('under') ? d : 'about ' + d)(fmtDur(listenSecLeft()))} left`}</div>
      </div>
      <div class="ls-ctrl">
        <button class="ls-b" id="lprev" aria-label="Previous word">⏮</button>
        <button class="ls-b play" id="lplay" aria-label="${player ? 'Pause' : 'Play'}">${player ? '❚❚' : '▶'}</button>
        <button class="ls-b" id="lnext" aria-label="Next word">⏭</button>
      </div>
      <button class="btn" id="lsleep">☾ Bedtime screen<small style="display:block;font-size:13px;color:var(--muted);font-weight:400">Goes dark and plays to the end, then stops</small></button>
      ${player ? `<p class="faint" style="text-align:center;margin-top:10px">The screen stays on while this plays. If the screen turns off, it pauses and carries on when the phone is unlocked.</p>` : `
      <div class="card">
        <label for="lunit"><b>Start from</b></label>
        <select id="lunit">${LISTEN_UNITS.map((g, i) => `<option value="${i}" ${i === uIdx && !finished ? 'selected' : ''}>Japanese ${g.y} · unit ${esc(g.u)} (${g.words.length} words)</option>`).join('')}</select>
        <button class="btn ghost" id="lshuffle" style="margin-top:12px">Shuffle the order again</button>
      </div>`}
      <p class="faint" id="lver" style="text-align:center;font-size:12px;margin-top:14px"></p>`;
    if (window.caches) caches.keys().then(ks => {
      const v = ks.filter(k => k.startsWith('kida-')).sort().pop();
      const el = document.getElementById('lver');
      if (el && v) el.textContent = 'App version ' + v.replace('kida-', '') + (listenState().missed ? ` · lines the voice dropped: ${listenState().missed}` : '');
    }).catch(() => {});
    if (player && player.phase) setPhase(player.phase);
    $app.querySelector('#lsleep').onclick = () => {
      if (!player) startListen();
      if (player) showSleep(true);
    };
    $app.querySelector('#lplay').onclick = () => {
      if (player) { stopListen(); renderListen(); } else startListen();
    };
    $app.querySelector('#lprev').onclick = () => jumpListen(Math.min(st.pos, total) - 1);
    $app.querySelector('#lnext').onclick = () => jumpListen(st.pos + 1);
    const sel = $app.querySelector('#lunit');
    if (sel) sel.onchange = () => jumpListen(unitStart(LISTEN_UNITS[+sel.value]));
    const sh = $app.querySelector('#lshuffle');
    if (sh) sh.onclick = () => {
      const g = finished ? LISTEN_UNITS[0] : it.g;
      st.seed = rand(1, 1e9);
      listenCache = null;
      st.pos = unitStart(g);
      save();
      renderListen();
    };
  }

  // ---------------------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------------------
  render();
  // Updates: check for a new version on start and whenever the app comes back to the
  // front. When a new version takes over, reload, but never in the middle of a
  // study session or while Exit Music is playing (then wait until it stops).
  let pendingReload = false;
  const reloadIfIdle = () => {
    if (session || building || placing || player) { pendingReload = true; return; }
    location.reload();
  };
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) reloadIfIdle(); });
    setInterval(() => { if (pendingReload) { pendingReload = false; reloadIfIdle(); } }, 5000);
  }
  // Re-render when the app comes back after midnight so "today" is fresh.
  let lastDay = today();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && today() !== lastDay && !session && !placing) {
      lastDay = today();
      render();
    }
  });
})();
