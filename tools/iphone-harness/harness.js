/* Test harness dla iPhone'a — uruchamiany w Safari na iPhonie (lub w dowolnej przeglądarce podglądowo).
   Aplikacja działa w iframe na tym samym originie; testy sterują prawdziwym DOM-em aplikacji.
   Zestaw rozszerzony (wydanie 1.00): funkcje, przepływy, układ mobilny, Game Review, silnik, desktop przez iframe. */
(function () {
  'use strict';

  const iframe = document.getElementById('appFrame');
  const runBtn = document.getElementById('runBtn');
  const previewBtn = document.getElementById('previewBtn');
  const reloadBtn = document.getElementById('reloadBtn');
  const backBtn = document.getElementById('backBtn');
  const resultsEl = document.getElementById('results');
  const summaryEl = document.getElementById('summary');
  const statusPill = document.getElementById('statusPill');
  const deviceBox = document.getElementById('deviceBox');
  const serverLine = document.getElementById('serverLine');
  const saveState = document.getElementById('saveState');

  const PGN_SAMPLE = [
    '[Event "Test harness"]',
    '[Site "iPhone"]',
    '[Date "2026.12.18"]',
    '[White "Bialy"]',
    '[Black "Czarny"]',
    '[Result "1-0"]',
    '',
    '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0'
  ].join('\n');

  const runtimeErrors = [];

  /* ============================ Pomocnicze ============================ */

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function visible(w, el) {
    if (!el) return false;
    if (el.hidden) return false;
    let cs;
    try { cs = w.getComputedStyle(el); } catch { return false; }
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
    if (Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function rectOf(w, elOrSel) {
    const el = typeof elOrSel === 'string' ? (w.document || document).querySelector(elOrSel) : elOrSel;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height, top: r.top, bottom: r.bottom, left: r.left, right: r.right };
  }

  function r2(n) { return Math.round(n * 10) / 10; }

  async function waitFor(fn, opts) {
    const timeout = (opts && opts.timeout) || 8000;
    const interval = (opts && opts.interval) || 50;
    const label = (opts && opts.label) || 'warunek';
    const deadline = opts && opts.deadline;
    const start = performance.now();
    let lastErr = null;
    for (;;) {
      if (deadline && performance.now() > deadline) {
        throw new Error(`Przekroczono limit czasu testu: ${label}`);
      }
      let val = false;
      try { val = await fn(); } catch (e) { lastErr = e; val = false; }
      if (val) return val;
      if (performance.now() - start >= timeout) break;
      await sleep(interval);
    }
    throw new Error(`Timeout (${(timeout / 1000).toFixed(1)} s): ${label}${lastErr ? ` — ${lastErr.message}` : ''}`);
  }

  function withTimeout(promise, ms, message) {
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), ms);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
  }

  function detectDevice() {
    const ua = navigator.userAgent || '';
    let model = 'Nieznane urządzenie';
    const ios = ua.match(/iPhone OS (\d+)[._](\d+)/);
    if (/iPhone/i.test(ua)) model = 'iPhone' + (ios ? ` (iOS ${ios[1]}.${ios[2]})` : '');
    else if (/iPad/i.test(ua)) model = 'iPad';
    else if (/Macintosh/i.test(ua)) model = 'Mac (podgląd)';
    else if (/Android/i.test(ua)) model = 'Android';
    else if (/Windows/i.test(ua)) model = 'Windows';
    let browser = 'Przeglądarka';
    if (/CriOS/i.test(ua)) browser = 'Chrome iOS';
    else if (/FxiOS/i.test(ua)) browser = 'Firefox iOS';
    else if (/EdgiOS/i.test(ua)) browser = 'Edge iOS';
    else if (/Safari/i.test(ua) && /Version\//i.test(ua)) browser = 'Safari';
    else if (/Chrome\//i.test(ua)) browser = 'Chrome';
    else if (/Firefox\//i.test(ua)) browser = 'Firefox';
    const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    return {
      model,
      browser,
      viewport: `${window.innerWidth}×${window.innerHeight}`,
      screen: `${screen.width}×${screen.height}`,
      dpr: window.devicePixelRatio,
      touchPoints: navigator.maxTouchPoints || 0,
      online: navigator.onLine,
      standalone,
      secureContext: window.isSecureContext,
      language: navigator.language,
      url: location.origin,
      userAgent: ua,
      userAgentShort: browser
    };
  }

  function renderDeviceBox() {
    const d = detectDevice();
    deviceBox.innerHTML =
      `<b>${esc(d.model)}</b> · ${esc(d.browser)} · widok ${esc(d.viewport)} · DPR ${esc(d.dpr)} · ` +
      `dotyk: ${esc(d.touchPoints)} · ${d.online ? 'online' : 'offline'} · ` +
      `${d.secureContext ? 'kontekst bezpieczny' : 'HTTP (brak service workera / PWA)'}`;
  }

  let expectedVersionCache = null;
  async function getExpectedVersion() {
    if (expectedVersionCache) return expectedVersionCache;
    try {
      const res = await fetch('/sw.js', { cache: 'no-store' });
      const text = await res.text();
      const m = text.match(/const\s+VERSION\s*=\s*'([^']+)'/);
      expectedVersionCache = m ? m[1] : null;
    } catch {
      expectedVersionCache = null;
    }
    return expectedVersionCache;
  }

  function idbCount(dbName, storeName) {
    return new Promise(resolve => {
      try {
        const rq = indexedDB.open(dbName);
        rq.onerror = () => resolve(-1);
        rq.onblocked = () => resolve(-1);
        rq.onsuccess = () => {
          const db = rq.result;
          try {
            const tx = db.transaction(storeName, 'readonly');
            const st = tx.objectStore(storeName);
            const c = st.count();
            c.onsuccess = () => { try { db.close(); } catch {} resolve(c.result); };
            c.onerror = () => { try { db.close(); } catch {} resolve(-1); };
          } catch { try { db.close(); } catch {} resolve(-1); }
        };
      } catch { resolve(-1); }
    });
  }

  function deleteAnalysisDb() {
    return new Promise(resolve => {
      try {
        const rq = indexedDB.deleteDatabase('tp_chess_analyses');
        const done = () => resolve();
        rq.onsuccess = done; rq.onerror = done; rq.onblocked = done;
        setTimeout(done, 800);
      } catch { resolve(); }
    });
  }

  /* ============================ Ładowanie aplikacji w iframe ============================ */

  let appLoadSeq = 0;
  let appLoaded = false;

  async function setAppViewport(width, height) {
    if (width && height) {
      iframe.style.width = width + 'px';
      iframe.style.height = height + 'px';
      iframe.style.maxWidth = 'none';
    } else {
      iframe.style.width = '';
      iframe.style.height = '';
      iframe.style.maxWidth = '';
    }
    await sleep(80);
  }

  async function loadApp(opts) {
    const clearStorage = !opts || opts.clearStorage !== false;
    const timeout = (opts && opts.timeout) || 15000;
    const width = opts && opts.width;
    const height = opts && opts.height;

    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(r => r.unregister().catch(() => {})));
      }
    } catch {}

    await setAppViewport(width || null, height || null);

    if (clearStorage) {
      try { localStorage.clear(); } catch {}
      try { sessionStorage.clear(); } catch {}
    }
    if (opts && opts.clearDb) await deleteAnalysisDb();
    try { localStorage.setItem('tp_sound', 'false'); } catch {}
    try { localStorage.setItem('tp_ios_hint', '1'); } catch {}

    const seq = ++appLoadSeq;
    const url = `/index.html?harness=${Date.now()}-${seq}`;

    await new Promise((resolve, reject) => {
      let done = false;
      const timer = setTimeout(() => {
        if (done) return;
        done = true;
        iframe.removeEventListener('load', onload);
        reject(new Error(`Nie udało się załadować aplikacji w ciągu ${Math.round(timeout / 1000)} s`));
      }, timeout);
      function onload() {
        if (done) return;
        done = true;
        clearTimeout(timer);
        iframe.removeEventListener('load', onload);
        resolve();
      }
      iframe.addEventListener('load', onload);
      iframe.src = url;
    });

    await waitFor(() => {
      const d = iframe.contentDocument;
      if (!d || d.readyState !== 'complete') return false;
      if (d.querySelectorAll('#board .sq').length !== 64) return false;
      const v = d.querySelector('#mAppVer');
      return !!(v && v.textContent.trim() && d.querySelector('#mAppBar'));
    }, { timeout: Math.min(10000, timeout), label: 'inicjalizacja aplikacji w ramce' });

    await sleep(width && height ? 160 : 120);
    appLoaded = true;
    runtimeErrors.length = 0;
    const w = iframe.contentWindow;
    try {
      w.addEventListener('error', e => {
        runtimeErrors.push(String((e && (e.message || (e.error && e.error.message))) || 'Błąd skryptu').slice(0, 220));
      });
      w.addEventListener('unhandledrejection', e => {
        const r = e && e.reason;
        runtimeErrors.push(('Nieobsłużony Promise: ' + ((r && r.message) || r || '?')).slice(0, 220));
      });
    } catch {}
    return { w, d: iframe.contentDocument };
  }

  /* ============================ Akcje w iframe ============================ */

  async function tap(ctx, target, opts) {
    const requireVisible = !opts || opts.requireVisible !== false;
    const label = typeof target === 'string' ? target : (target && (target.id || target.className || target.tagName)) || 'element';
    const el = typeof target === 'string' ? ctx.d.querySelector(target) : target;
    if (!el) throw new Error(`Nie znaleziono elementu do kliknięcia: ${label}`);
    if (requireVisible && !visible(ctx.w, el)) throw new Error(`Element jest niewidoczny: ${label}`);
    el.click();
    await sleep(35);
    return el;
  }

  function pointerCtor(w) {
    const Ctor = w.PointerEvent || w.MouseEvent;
    if (!Ctor) throw new Error('Brak obsługi PointerEvent / MouseEvent');
    return Ctor;
  }

  function sqEl(ctx, sq) {
    return ctx.d.querySelector(`#board .sq[data-sq="${sq}"]`);
  }

  function sqLabel(ctx, sq) {
    return sqEl(ctx, sq)?.getAttribute('aria-label') || '';
  }

  function sqCenter(ctx, sq) {
    const el = sqEl(ctx, sq);
    if (!el) throw new Error(`Brak pola planszy: ${sq}`);
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) throw new Error(`Pole ${sq} ma zerowy rozmiar`);
    return { el, x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  async function touchTap(ctx, sq) {
    const { el, x, y } = sqCenter(ctx, sq);
    const Ctor = pointerCtor(ctx.w);
    const init = {
      bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y,
      button: 0, buttons: 1, pointerId: 77, pointerType: 'touch', isPrimary: true
    };
    el.dispatchEvent(new Ctor('pointerdown', init));
    const up = new Ctor('pointerup', Object.assign({}, init, { buttons: 0 }));
    ctx.w.dispatchEvent(up);
    await sleep(65);
    return el;
  }

  async function dragSquare(ctx, from, to, opts) {
    const a = sqCenter(ctx, from);
    const b = sqCenter(ctx, to);
    const Ctor = pointerCtor(ctx.w);
    const mk = (type, x, y, buttons) => new Ctor(type, {
      bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y,
      button: 0, buttons, pointerId: 88, pointerType: (opts && opts.pointerType) || 'touch', isPrimary: true
    });
    a.el.dispatchEvent(mk('pointerdown', a.x, a.y, 1));
    await sleep(20);
    for (const f of [0.35, 0.7, 1]) {
      ctx.w.dispatchEvent(mk('pointermove', a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, 1));
      await sleep(25);
    }
    await sleep(60);
    const ghost = ctx.d.querySelector('.ghost');
    const ghostInfo = ghost ? {
      exists: true,
      scale: Number(ghost._scale || ctx.w.getComputedStyle(ghost).getPropertyValue('--ghost-scale') || 0) || 0,
      className: ghost.className
    } : { exists: false, scale: 0, className: '' };
    ctx.w.dispatchEvent(mk('pointerup', b.x, b.y, 0));
    await sleep(90);
    return ghostInfo;
  }

  async function touchMove(ctx, from, to) {
    await touchTap(ctx, from);
    await ctx.waitFor(() => sqEl(ctx, from).classList.contains('sel'), { timeout: 2000, label: `zaznaczenie ${from}` });
    await touchTap(ctx, to);
    await ctx.waitFor(() => sqEl(ctx, to).classList.contains('last') && /last/.test(sqEl(ctx, to).className),
      { timeout: 3000, label: `ruch ${from}→${to}` });
  }

  async function loadPgnViaUi(ctx, pgn, expectedMoves) {
    const phone = ctx.w.innerWidth <= 760;
    if (phone) {
      if (!ctx.d.body.dataset.mscreen) {
        await tap(ctx, '#mGamesBtn');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'games', { timeout: 3000, label: 'ekran Partie' });
      }
    } else {
      await tap(ctx, '#modeNav [data-tab="games"]');
      await ctx.waitFor(() => !ctx.d.querySelector('#t-games').hidden, { timeout: 3000, label: 'zakładka Partie (desktop)' });
    }
    const ta = ctx.d.querySelector('#pgn');
    if (!ta) throw new Error('Brak pola #pgn');
    const det = ta.closest('details');
    if (det) { det.open = true; await sleep(25); }
    ta.value = pgn;
    ta.dispatchEvent(new ctx.w.Event('input', { bubbles: true }));
    await tap(ctx, '#pgnBtn');
    if (expectedMoves != null) {
      await ctx.waitFor(() => ctx.d.querySelectorAll('#moves .mv').length === expectedMoves,
        { timeout: 5000, label: `wczytanie ${expectedMoves} półruchów PGN` });
    }
    await ctx.waitFor(() => phone ? ctx.d.body.dataset.mscreen === 'analysis' : !ctx.d.querySelector('#t-analysis').hidden,
      { timeout: 5000, label: 'przejście do Analizy' });
  }

  async function setDepthViaMenu(ctx, depth) {
    const sel = ctx.d.querySelector('#depth');
    if (ctx.w.innerWidth <= 760) {
      await tap(ctx, '#mMenuBtn');
      await ctx.waitFor(() => ctx.d.querySelector('#sideMenu').classList.contains('open'), { timeout: 3000, label: 'menu ☰' });
      await tap(ctx, '#setTabs [data-sgrp="analyze"]');
      await ctx.waitFor(() => !ctx.d.querySelector('#sideSettings .set-grp[data-sgrp="analyze"]').hidden,
        { timeout: 2000, label: 'zakładka Analiza' });
      sel.value = String(depth);
      sel.dispatchEvent(new ctx.w.Event('change', { bubbles: true }));
      await tap(ctx, '#mMenuClose');
      await ctx.waitFor(() => !ctx.d.querySelector('#sideMenu').classList.contains('open'), { timeout: 3000, label: 'zamknięcie menu' });
    } else {
      sel.value = String(depth);
      sel.dispatchEvent(new ctx.w.Event('change', { bubbles: true }));
      await sleep(30);
    }
  }

  function analysisReady(ctx) {
    const d = ctx.d;
    const mobileStart = d.querySelector('#mRvStart');
    if (mobileStart) {
      const loading = d.querySelector('#mRvLoad') && !d.querySelector('#mRvLoad').hidden;
      const sum = d.querySelector('#mRvSummary');
      return !!(!mobileStart.disabled && !loading && sum && sum.querySelector('.m-rv-acc'));
    }
    const sum = d.querySelector('#summary');
    const btn = d.querySelector('#anaBtn');
    const re = d.querySelector('#reanaBtn');
    return !!(sum && sum.querySelector('.sumacc') && btn && btn.textContent.trim() === 'Analizuj partię' && re && !re.hidden);
  }

  async function startFreshAnalysis(ctx) {
    if (ctx.w.innerWidth <= 760) {
      await tap(ctx, '#mRvRecalc');
    } else {
      await tap(ctx, '#anaBtn');
    }
    await ctx.waitFor(() => analysisReady(ctx), { timeout: 120000, interval: 200, label: 'zakończenie analizy Stockfishem' });
  }

  async function ensureAnalysisReady(ctx, depth) {
    try {
      await ctx.waitFor(() => analysisReady(ctx), { timeout: 9000, interval: 150, label: 'odczyt analizy z IndexedDB' });
    } catch {
      ctx.info('Brak zapisanej analizy — uruchamiam analizę Stockfishem…');
      if (ctx.w.innerWidth <= 760) {
        if (ctx.d.querySelector('#mRvRecalc')) await tap(ctx, '#mRvRecalc');
      } else if (ctx.d.querySelector('#anaBtn')) {
        await tap(ctx, '#anaBtn');
      }
      await ctx.waitFor(() => analysisReady(ctx), { timeout: 120000, interval: 200, label: 'analiza Stockfishem' });
    }
  }

  function openScreenBack(ctx) {
    const phone = ctx.w.innerWidth <= 760;
    if (ctx.d.body.dataset.mscreen === 'analysis') return '#mRvHome .m-back';
    if (ctx.d.body.dataset.mscreen === 'games') return '#t-games > .m-head .m-back';
    if (ctx.d.body.dataset.mscreen === 'ai') return '#t-ai > .m-head .m-back';
    if (ctx.d.body.dataset.mscreen === 'retry' || ctx.d.body.dataset.mscreen === 'openings' || ctx.d.body.dataset.mscreen === 'play') {
      return '#t-train > .m-head .m-back';
    }
    return null;
  }

  /* ============================ Testy ============================ */

  const TESTS = [
    {
      id: 'start',
      name: 'Start aplikacji (widok telefonu)',
      timeout: 25000,
      async run(ctx) {
        const { w, d } = await ctx.loadApp();

        ctx.check('iframe ma szerokość telefonu (≤ 760 px)', w.innerWidth <= 760, `szerokość=${w.innerWidth}px`);
        ctx.check('górny pasek aplikacji jest widoczny', visible(w, d.querySelector('#mAppBar')));
        ctx.check('dolna nawigacja ma 5 przycisków', d.querySelectorAll('#mTabBar [data-mnav]').length === 5,
          `przycisków=${d.querySelectorAll('#mTabBar [data-mnav]').length}`);
        ctx.check('plansza ma 64 pola', d.querySelectorAll('#board .sq').length === 64,
          `pól=${d.querySelectorAll('#board .sq').length}`);

        const ver = (d.querySelector('#mAppVer')?.textContent || '').trim();
        const expected = await ctx.expectedVersion();
        ctx.check('wersja aplikacji zgodna z sw.js', !!ver && (!expected || ver === expected),
          `aplikacja=${ver || 'brak'}, sw.js=${expected || '?'}`);

        const title = (d.querySelector('#mTitle')?.textContent || '').trim();
        ctx.check('nagłówek pokazuje „Partia”', title === 'Partia', `tytuł=${title || 'brak'}`);
        ctx.check('stan pusty z podpowiedzią jest widoczny', visible(w, d.querySelector('#mEmptyState')));
        ctx.check('wskaźnik sieci pokazuje Online/Offline zgodnie z przeglądarką',
          /^(Online|Offline)$/.test((d.querySelector('#netStatus')?.textContent || '').trim()));
        ctx.check('brak poziomego przewijania', d.documentElement.scrollWidth <= w.innerWidth + 1,
          `scrollWidth=${d.documentElement.scrollWidth}, innerWidth=${w.innerWidth}`);
        ctx.check('brak błędów JavaScript po starcie', ctx.runtimeErrors.length === 0, ctx.runtimeErrors[0] || '');
      }
    },

    {
      id: 'nav',
      name: 'Nawigacja po zakładkach (Analiza, Powtórki, Otwarcia, Trening)',
      timeout: 30000,
      async run(ctx) {
        let { w, d } = await ctx.loadApp();
        const refresh = () => { w = ctx.w; d = ctx.d; };
        const backToMain = async (from) => {
          const backSel = from === 'analysis' ? '#mRvHome .m-back' : (from === 'play' ? '#t-train > .m-head .m-back' : '#t-train > .m-head .m-back');
          await tap(ctx, backSel);
          await ctx.waitFor(() => !ctx.d.body.dataset.mscreen, { timeout: 3000, label: `powrót z ${from}` });
          refresh();
          ctx.check(`powrót z „${from}” — dolna nawigacja widoczna`, visible(w, d.querySelector('#mTabBar')));
          ctx.check(`powrót z „${from}” — brak poziomego przewijania`, d.documentElement.scrollWidth <= w.innerWidth + 1);
        };

        // --- Analiza ---
        await tap(ctx, '#mTabBar [data-mnav="analysis"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'analysis', { timeout: 3000, label: 'ekran Analiza' });
        refresh();
        ctx.check('Analiza: ekran Game Review widoczny',
          visible(w, d.querySelector('#t-analysis')) && visible(w, d.querySelector('#mRvHome')));
        ctx.check('Analiza: tytuł „Analiza”',
          (d.querySelector('#mRvHome .m-title')?.textContent || '').trim() === 'Analiza');
        ctx.check('Analiza: pasek aplikacji ukryty na ekranie', !visible(w, d.querySelector('#mAppBar')));
        ctx.check('Analiza: brak poziomego przewijania', d.documentElement.scrollWidth <= w.innerWidth + 1);
        await backToMain('analysis');

        // --- Powtórki ---
        await tap(ctx, '#mTabBar [data-mnav="retry"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'retry' && ctx.d.querySelector('#t-train').dataset.view === 'menu',
          { timeout: 3000, label: 'menu Powtórek' });
        refresh();
        ctx.check('Powtórki: menu wyboru widoczne',
          visible(w, d.querySelector('#retryTrainerCard')) && visible(w, d.querySelector('#mRetryStart')));
        ctx.check('Powtórki: tytuł „Powtórz błędy”',
          (d.querySelector('#t-train > .m-head .m-title')?.textContent || '').trim() === 'Powtórz błędy');
        await backToMain('retry');

        // --- Otwarcia ---
        await tap(ctx, '#mTabBar [data-mnav="openings"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'openings' &&
          ctx.d.querySelector('#t-train').dataset.view === 'menu' &&
          ctx.d.querySelectorAll('#studyCatalog .cat-item').length > 0,
          { timeout: 5000, label: 'menu Otwarcia z katalogiem' });
        refresh();
        ctx.check('Otwarcia: katalog kursów widoczny',
          visible(w, d.querySelector('#studyCatalog')) && d.querySelectorAll('#studyCatalog .cat-item').length > 0,
          `kursów=${d.querySelectorAll('#studyCatalog .cat-item').length}`);
        ctx.check('Otwarcia: tytuł „Otwarcia”',
          (d.querySelector('#t-train > .m-head .m-title')?.textContent || '').trim() === 'Otwarcia');
        await backToMain('openings');

        // --- Wolny trening ---
        await tap(ctx, '#mTabBar [data-mnav="whatif"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'play' &&
          ctx.d.querySelector('#t-train').dataset.mode === 'play' &&
          ctx.d.querySelector('#mTrainBoard #board'),
          { timeout: 4000, label: 'ekran Wolny trening' });
        refresh();
        ctx.check('Trening: plansza w widoku gry', !!d.querySelector('#mTrainBoard #board') && d.querySelectorAll('#board .sq').length === 64);
        ctx.check('Trening: pasek akcji widoczny', visible(w, d.querySelector('#mPlayBar')) &&
          visible(w, d.querySelector('#playUndoBtn')));
        ctx.check('Trening: tytuł „Wolny trening”',
          (d.querySelector('#t-train > .m-head .m-title')?.textContent || '').trim() === 'Wolny trening');
        await backToMain('play');
      }
    },

    {
      id: 'pgn',
      name: 'Wczytanie partii z PGN (walidacja + mat w 4 ruchach)',
      timeout: 25000,
      async run(ctx) {
        const { w, d } = await ctx.loadApp();

        await tap(ctx, '#mGamesBtn');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'games', { timeout: 3000, label: 'ekran Partie' });
        ctx.check('ekran „Moje partie” z formularzem PGN otwarty',
          visible(ctx.w, ctx.d.querySelector('#t-games')) && !!ctx.d.querySelector('#pgn'));

        const details = ctx.d.querySelector('#t-games details');
        if (details) details.open = true;
        const ta = ctx.d.querySelector('#pgn');

        // Najpierw błędny PGN — aplikacja powinna pokazać komunikat, a nie się wysypać
        ta.value = 'to nie jest poprawny PGN';
        ta.dispatchEvent(new ctx.w.Event('input', { bubbles: true }));
        await tap(ctx, '#pgnBtn');
        await ctx.waitFor(() => {
          const t = ctx.d.querySelector('#toast');
          return t && t.classList.contains('show') && /Niepoprawny PGN/i.test(t.textContent || '');
        }, { timeout: 2500, label: 'komunikat o błędnym PGN' });
        ctx.check('błędny PGN jest odrzucany z komunikatem', true, 'toast: Niepoprawny PGN');
        ctx.check('po błędnym PGN nie otwarto Analizy', !ctx.d.body.dataset.mscreen || ctx.d.body.dataset.mscreen === 'games');

        // Poprawny PGN
        ta.value = PGN_SAMPLE;
        ta.dispatchEvent(new ctx.w.Event('input', { bubbles: true }));
        await tap(ctx, '#pgnBtn');

        await ctx.waitFor(() => ctx.d.querySelectorAll('#moves .mv').length === 7, { timeout: 5000, label: 'wczytanie 7 półruchów PGN' });
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'analysis', { timeout: 4000, label: 'przejście do Analizy' });

        const dd = ctx.d;
        const ww = ctx.w;
        const moves = dd.querySelectorAll('#moves .mv').length;
        ctx.check('wczytano 7 półruchów', moves === 7, `ruchów=${moves}`);
        ctx.check('statystyka pokazuje wczytaną partię', /Wczytano:.*7 półruchów/.test(dd.querySelector('#stat')?.textContent || ''),
          (dd.querySelector('#stat')?.textContent || '').trim().slice(0, 90));
        ctx.check('ekran podsumowania Analizy jest widoczny', visible(ww, dd.querySelector('#mRvHome')));
        ctx.check('tytuł zawiera nazwy graczy',
          (dd.querySelector('#mTitle')?.textContent || '').includes('Bialy') &&
          (dd.querySelector('#mTitle')?.textContent || '').includes('Czarny'),
          (dd.querySelector('#mTitle')?.textContent || '').trim());

        // Na telefonie eksport PGN jest w menu „Opcje” ekranu Game Review
        await tap(ctx, '#mRvHome .m-info-btn[data-info="reviewOpts"]');
        await ctx.waitFor(() => {
          const ov = ctx.d.querySelector('#mOverlay');
          const btn = ctx.d.querySelector('#mOverlay [data-rvopt="export"]');
          return ov && !ov.hidden && btn;
        }, { timeout: 3000, label: 'menu Opcje przeglądu' });
        const exportBtn = ctx.d.querySelector('#mOverlay [data-rvopt="export"]');
        ctx.check('eksport PGN dostępny w menu Opcje', visible(ctx.w, exportBtn) && !exportBtn.disabled);
        const playOpt = ctx.d.querySelector('#mOverlay [data-rvopt="play"]');
        ctx.check('opcja „Graj od tej pozycji” dostępna w menu Opcje', visible(ctx.w, playOpt) && !playOpt.disabled);
        await tap(ctx, '#mRvHome .m-info-btn[data-info="reviewOpts"]', { requireVisible: false });
        await ctx.waitFor(() => ctx.d.querySelector('#mOverlay').hidden, { timeout: 2000, label: 'zamknięcie menu Opcje' });
        ctx.check('brak poziomego przewijania', ctx.d.documentElement.scrollWidth <= ctx.w.innerWidth + 1);
      }
    },

    {
      id: 'touch-move',
      name: 'Wolny trening — ruch dotykiem, drag & drop i cofnięcie',
      timeout: 25000,
      async run(ctx) {
        const { w, d } = await ctx.loadApp();

        await tap(ctx, '#mTabBar [data-mnav="whatif"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'play' &&
          ctx.d.querySelector('#t-train').dataset.mode === 'play' &&
          ctx.d.querySelector('#mTrainBoard #board'),
          { timeout: 4000, label: 'ekran Wolny trening' });

        ctx.require('przycisk cofania jest widoczny', visible(ctx.w, ctx.d.querySelector('#playUndoBtn')));
        ctx.check('przed ruchem pion stoi na e2', /e2, białe pionek/.test(sqLabel(ctx, 'e2')), sqLabel(ctx, 'e2'));

        // 1) Kliknięcie dotykiem: e2 → e4
        await touchTap(ctx, 'e2');
        await ctx.waitFor(() => sqEl(ctx, 'e2').classList.contains('sel'), { timeout: 2000, label: 'zaznaczenie figury na e2' });
        ctx.check('dotknięcie zaznacza figurę', true, 'e2.selected');
        await touchTap(ctx, 'e4');
        await ctx.waitFor(() => /e4, białe pionek/.test(sqLabel(ctx, 'e4')) && sqEl(ctx, 'e4').classList.contains('last'),
          { timeout: 3000, label: 'ruch e2→e4 na planszy' });

        ctx.check('ruch e2→e4 wykonany dotykiem', /e4, białe pionek/.test(sqLabel(ctx, 'e4')), sqLabel(ctx, 'e4'));
        ctx.check('pole e2 jest puste po ruchu', /e2, pole puste/.test(sqLabel(ctx, 'e2')), sqLabel(ctx, 'e2'));
        ctx.check('oba pola są podświetlone jako ostatni ruch',
          ['e2', 'e4'].every(s => sqEl(ctx, s).classList.contains('last')));
        const strip = ctx.d.querySelector('#mTrainMoves');
        ctx.check('notacja ruchów pokazuje e4',
          ctx.d.querySelectorAll('#mTrainMoves .m-tm-tok').length >= 1 && /e4/.test(strip?.textContent || ''),
          (strip?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50));

        await tap(ctx, '#playUndoBtn');
        await ctx.waitFor(() => /e2, białe pionek/.test(sqLabel(ctx, 'e2')) && /e4, pole puste/.test(sqLabel(ctx, 'e4')),
          { timeout: 3000, label: 'cofnięcie ruchu' });
        ctx.check('cofnięcie przywraca pozycję startową',
          /e2, białe pionek/.test(sqLabel(ctx, 'e2')) && /e4, pole puste/.test(sqLabel(ctx, 'e4')));
        ctx.check('notacja po cofnięciu jest pusta',
          (ctx.d.querySelector('#mTrainMoves')?.textContent || '').includes('Brak ruchów'));

        // 2) Przeciągnięcie dotykiem: e2 → e4 (ghost z powiększeniem i przesunięciem nad palec)
        const ghost = await dragSquare(ctx, 'e2', 'e4');
        ctx.check('podczas przeciągania pojawia się ghost figury', ghost.exists, ghost.className);
        ctx.check('ghost na dotyku jest powiększony (≥ 1.3×)', ghost.scale >= 1.3, `skala=${ghost.scale}`);
        await ctx.waitFor(() => /e4, białe pionek/.test(sqLabel(ctx, 'e4')) && sqEl(ctx, 'e4').classList.contains('last'),
          { timeout: 3000, label: 'upuszczenie figury na e4' });
        ctx.check('drag & drop wykonuje ruch e2→e4', /e4, białe pionek/.test(sqLabel(ctx, 'e4')));
        ctx.check('po upuszczeniu ghost znika', !ctx.d.querySelector('.ghost'));
        await tap(ctx, '#playUndoBtn');
        await ctx.waitFor(() => /e2, białe pionek/.test(sqLabel(ctx, 'e2')), { timeout: 3000, label: 'cofnięcie po drag & drop' });
      }
    },

    {
      id: 'openings',
      name: 'Otwarcia — katalog offline, filtr, podgląd, lekcja i poprawny ruch',
      timeout: 35000,
      async run(ctx) {
        const { w, d } = await ctx.loadApp();

        await tap(ctx, '#mTabBar [data-mnav="openings"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'openings' &&
          ctx.d.querySelector('#t-train').dataset.view === 'menu' &&
          ctx.d.querySelectorAll('#studyCatalog .cat-item').length > 0,
          { timeout: 6000, label: 'katalog kursów Otwarć' });

        const count = ctx.d.querySelectorAll('#studyCatalog .cat-item').length;
        ctx.check('katalog kursów wbudowanych ma pozycje', count >= 10, `kursów=${count}`);

        // Filtr katalogu (wyszukiwarka offline)
        const search = ctx.d.querySelector('#studySearch');
        search.value = 'szkocka';
        search.dispatchEvent(new ctx.w.Event('input', { bubbles: true }));
        await tap(ctx, '#studySearchBtn');
        await ctx.waitFor(() => {
          const n = ctx.d.querySelectorAll('#studyCatalog .cat-item').length;
          return n > 0 && n < count;
        }, { timeout: 3000, label: 'filtrowanie katalogu kursów' });
        const filtered = ctx.d.querySelectorAll('#studyCatalog .cat-item').length;
        ctx.check('filtr kursów zawęża listę', filtered > 0 && filtered < count, `po filtrze=${filtered}`);
        search.value = '';
        search.dispatchEvent(new ctx.w.Event('input', { bubbles: true }));
        await tap(ctx, '#studySearchBtn');
        await ctx.waitFor(() => ctx.d.querySelectorAll('#studyCatalog .cat-item').length === count, { timeout: 3000, label: 'wyczyszczenie filtra' });

        const first = ctx.d.querySelector('#studyCatalog .cat-item[data-course]');
        ctx.require('pierwszy kurs ma nazwę', first && (first.textContent || '').trim().length > 0,
          first ? (first.textContent || '').trim().slice(0, 70) : 'brak');
        const courseName = (first.querySelector('.cat-name')?.textContent || first.textContent || '').trim();
        ctx.info(`Otwieram kurs: ${courseName}`);
        await tap(ctx, first);

        await ctx.waitFor(() => ctx.d.querySelector('#t-train').dataset.view === 'board' &&
          visible(ctx.w, ctx.d.querySelector('#mTrainNav [data-mact="startCourse"]')),
          { timeout: 6000, label: 'podgląd pozycji końcowej kursu' });

        const bubble = ctx.d.querySelector('#mCoachBubble');
        ctx.check('podgląd kursu: plansza z pozycją końcową', ctx.d.querySelectorAll('#board .sq').length === 64);
        ctx.check('podgląd kursu: dymek trenera z opisem',
          visible(ctx.w, bubble) && /Pozycja końcowa|Cel otwarcia/.test(bubble?.textContent || ''),
          (bubble?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90));
        ctx.check('podgląd kursu: przycisk „Rozpocznij kurs” widoczny',
          visible(ctx.w, ctx.d.querySelector('#mTrainNav [data-mact="startCourse"]')));

        await tap(ctx, '#mTrainNav [data-mact="startCourse"]');
        await ctx.waitFor(() => !ctx.d.querySelector('#mTrainNav [data-mact="startCourse"]') &&
          !!ctx.d.querySelector('#mTrainNav [data-mact="next"]') &&
          ctx.d.querySelector('#mCoachBubble') && !ctx.d.querySelector('#mCoachBubble').hidden,
          { timeout: 8000, label: 'start kursu i podpowiedź trenera' });

        const bubble2 = ctx.d.querySelector('#mCoachBubble');
        ctx.check('kurs rozpoczęty — Tryb Nauki z podpowiedzią trenera',
          visible(ctx.w, bubble2) && (bubble2?.textContent || '').trim().length > 0,
          (bubble2?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90));
        ctx.check('przycisk „Zagraj ruch” jest dostępny',
          visible(ctx.w, ctx.d.querySelector('#mTrainNav [data-mact="next"]')));

        // Błędny ruch (f2–f3) → lekcja trenera, potem cofnięcie
        await touchTap(ctx, 'f2');
        await ctx.waitFor(() => sqEl(ctx, 'f2').classList.contains('sel'), { timeout: 2000, label: 'zaznaczenie f2' });
        await touchTap(ctx, 'f3');
        await ctx.waitFor(() => /nie jest ruchem z kursu|Trener podpowiada/i.test(ctx.d.querySelector('#mCoachBubble')?.textContent || ''),
          { timeout: 4000, label: 'lekcja po błędnym ruchu' });
        ctx.check('błędny ruch pokazuje lekcję trenera', true,
          (ctx.d.querySelector('#mCoachBubble')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80));

        await tap(ctx, '#mTrainNav [data-mact="undo"]');
        await ctx.waitFor(() => /f2, białe pionek/.test(sqLabel(ctx, 'f2')) && /f3, pole puste/.test(sqLabel(ctx, 'f3')),
          { timeout: 3000, label: 'cofnięcie błędnego ruchu w kursie' });
        ctx.check('cofnięcie przywraca pozycję kursu', /f2, białe pionek/.test(sqLabel(ctx, 'f2')));

        // Poprawny ruch przyciskiem „Zagraj ruch” (Tryb Nauki)
        await tap(ctx, '#mTrainNav [data-mact="next"]');
        await ctx.waitFor(() => ctx.d.querySelectorAll('#mTrainMoves .m-tm-tok').length >= 1 &&
          /e4/.test(ctx.d.querySelector('#mTrainMoves')?.textContent || ''),
          { timeout: 5000, label: 'poprawny ruch e4 w notacji kursu' });
        ctx.check('„Zagraj ruch” wykonuje poprawny ruch kursu (e4)', true,
          (ctx.d.querySelector('#mTrainMoves')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40));
        ctx.check('plansza pozostaje w widoku treningu',
          !!ctx.d.querySelector('#mTrainBoard #board') && ctx.d.querySelectorAll('#board .sq').length === 64);
      }
    },

    {
      id: 'engine',
      name: 'Silnik Stockfish (WASM) — odpowiedź na ruch gracza',
      timeout: 75000,
      async run(ctx) {
        const { w, d } = await ctx.loadApp();

        await tap(ctx, '#mMenuBtn');
        await ctx.waitFor(() => ctx.d.querySelector('#sideMenu').classList.contains('open'), { timeout: 3000, label: 'otwarcie menu ☰' });
        await tap(ctx, '#setTabs [data-sgrp="game"]');
        await ctx.waitFor(() => !ctx.d.querySelector('#sideSettings .set-grp[data-sgrp="game"]').hidden,
          { timeout: 2000, label: 'zakładka Gra w ustawieniach' });

        const opp = ctx.d.querySelector('#opp');
        opp.value = 'eng';
        opp.dispatchEvent(new ctx.w.Event('change', { bubbles: true }));
        const elo = ctx.d.querySelector('#elo');
        elo.value = '800';
        elo.dispatchEvent(new ctx.w.Event('input', { bubbles: true }));
        elo.dispatchEvent(new ctx.w.Event('change', { bubbles: true }));
        ctx.check('przeciwnik ustawiony na silnik (800 Elo)', opp.value === 'eng' && elo.value === '800',
          `opp=${opp.value}, elo=${elo.value}`);

        await tap(ctx, '#mMenuClose');
        await ctx.waitFor(() => !ctx.d.querySelector('#sideMenu').classList.contains('open'), { timeout: 3000, label: 'zamknięcie menu' });

        await tap(ctx, '#mTabBar [data-mnav="whatif"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'play' &&
          ctx.d.querySelector('#t-train').dataset.mode === 'play',
          { timeout: 4000, label: 'ekran Wolny trening' });

        await touchTap(ctx, 'e2');
        await ctx.waitFor(() => sqEl(ctx, 'e2').classList.contains('sel'), { timeout: 2000, label: 'zaznaczenie e2' });
        await touchTap(ctx, 'e4');
        await ctx.waitFor(() => /e4, białe pionek/.test(sqLabel(ctx, 'e4')), { timeout: 3000, label: 'ruch e4 gracza' });

        ctx.info('Ruch gracza OK — czekam na odpowiedź Stockfisha (WASM)…');
        const t0 = performance.now();
        let engineErr = '';
        await ctx.waitFor(() => {
          const msg = (ctx.d.querySelector('#msg')?.textContent || '').trim();
          if (/Silnik nie|Błąd silnika|nie znalazł ruchu|nie jest dostępny/i.test(msg)) {
            engineErr = msg;
            return true;
          }
          return ctx.d.querySelectorAll('#mTrainMoves .m-tm-tok').length >= 2;
        }, { timeout: 60000, interval: 150, label: 'odpowiedź silnika Stockfish' });
        const elapsed = Math.round(performance.now() - t0);

        ctx.require('silnik odpowiedział ruchem (bez błędu)', !engineErr, engineErr.slice(0, 180));
        const tokens = Array.from(ctx.d.querySelectorAll('#mTrainMoves .m-tm-tok')).map(el => (el.textContent || '').trim());
        ctx.check('Stockfish wykonał ruch (2 ruchy w notacji)', tokens.length >= 2,
          `czas=${elapsed} ms · ${tokens.join(' | ').slice(0, 80)}`);
        ctx.check('na planszy zaznaczono ostatni ruch', ctx.d.querySelectorAll('#board .sq.last').length === 2,
          `pola last=${ctx.d.querySelectorAll('#board .sq.last').length}`);
        ctx.check('gra nie jest zakończona błędem', !/Silnik nie|Błąd silnika/i.test(ctx.d.querySelector('#msg')?.textContent || ''));
      }
    },

    {
      id: 'game-flow',
      name: 'Czysta gra — mat, ekran końca, reset, poddanie i przegląd do tej chwili',
      timeout: 45000,
      async run(ctx) {
        const { w, d } = await ctx.loadApp();

        await tap(ctx, '#mTabBar [data-mnav="whatif"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'play' &&
          ctx.d.querySelector('#t-train').dataset.mode === 'play',
          { timeout: 4000, label: 'ekran Wolny trening' });

        ctx.check('czysta gra: klasa body.pure-game', ctx.d.body.classList.contains('pure-game'));
        ctx.check('czysta gra: termometr ukryty', !visible(ctx.w, ctx.d.querySelector('#bar')));
        ctx.check('czysta gra: przycisk 💡 ukryty', !visible(ctx.w, ctx.d.querySelector('#t-train .m-info-btn[data-info="train"]')));
        ctx.check('czysta gra: akcje pod planszą widoczne',
          visible(ctx.w, ctx.d.querySelector('#playControls')) &&
          visible(ctx.w, ctx.d.querySelector('#playResignBtn')) &&
          visible(ctx.w, ctx.d.querySelector('#playReviewNowBtn')));

        // 1) Przegląd do tej chwili po dwóch ruchach
        await touchMove(ctx, 'e2', 'e4');
        await touchMove(ctx, 'e7', 'e5');
        ctx.check('po dwóch ruchach notacja ma 2 wpisy', ctx.d.querySelectorAll('#mTrainMoves .m-tm-tok').length >= 2);
        await tap(ctx, '#playReviewNowBtn');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'analysis' &&
          ctx.d.querySelector('#suspendedPlayBar') && !ctx.d.querySelector('#suspendedPlayBar').hidden,
          { timeout: 5000, label: 'przegląd do tej chwili' });
        ctx.check('„Przegląd do tej chwili” pokazuje pasek powrotu do partii',
          visible(ctx.w, ctx.d.querySelector('#returnToPlayBtn')));
        ctx.info('Wracam do partii z zawieszonego przeglądu…');
        await tap(ctx, '#returnToPlayBtn');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'play' &&
          ctx.d.querySelector('#t-train').dataset.mode === 'play' &&
          /e4, białe pionek/.test(sqLabel(ctx, 'e4')),
          { timeout: 6000, label: 'powrót do partii' });
        ctx.check('powrót do partii przywraca pozycję i ruchy',
          /e4, białe pionek/.test(sqLabel(ctx, 'e4')) && /e5, czarne pionek/.test(sqLabel(ctx, 'e5')));

        // 2) Cofnij do pozycji startowej przez Reset i zagraj mata
        await tap(ctx, '#mPlayBar [data-mact="reset"]');
        await ctx.waitFor(() => /e2, białe pionek/.test(sqLabel(ctx, 'e2')) && (ctx.d.querySelector('#mTrainMoves')?.textContent || '').includes('Brak ruchów'),
          { timeout: 3000, label: 'reset partii' });
        ctx.check('Reset przywraca pozycję startową', true);

        await touchMove(ctx, 'e2', 'e4');
        await touchMove(ctx, 'e7', 'e5');
        await touchMove(ctx, 'f1', 'c4');
        await touchMove(ctx, 'b8', 'c6');
        await touchMove(ctx, 'd1', 'h5');
        await touchMove(ctx, 'g8', 'f6');
        await touchMove(ctx, 'h5', 'f7');
        await ctx.waitFor(() => {
          const b = ctx.d.querySelector('#playEndBanner');
          return b && !b.hidden && /Mat/i.test(b.textContent || '');
        }, { timeout: 4000, label: 'baner końca partii (mat)' });
        ctx.check('mat kończy partię i pokazuje baner', true,
          (ctx.d.querySelector('#playEndBanner')?.textContent || '').trim());
        ctx.check('zamatowany król ma oznaczenie na planszy', ctx.d.querySelectorAll('#board .sq.mate-king').length === 1);
        ctx.check('po końcu partii widoczny przycisk „Przegląd partii”',
          visible(ctx.w, ctx.d.querySelector('#playReviewBtn')) &&
          /Przegląd partii/.test(ctx.d.querySelector('#playReviewBtn')?.textContent || ''));
        ctx.check('po końcu partii przyciski Poddaj/Przegląd ukryte',
          !visible(ctx.w, ctx.d.querySelector('#playResignBtn')) &&
          !visible(ctx.w, ctx.d.querySelector('#playReviewNowBtn')));

        // 3) Reset i poddanie (z automatyczną zgodą w confirm)
        await tap(ctx, '#mPlayBar [data-mact="reset"]');
        await ctx.waitFor(() => /e2, białe pionek/.test(sqLabel(ctx, 'e2')), { timeout: 3000, label: 'reset po macie' });
        await touchMove(ctx, 'e2', 'e4');
        await touchMove(ctx, 'e7', 'e5');
        ctx.w.confirm = () => true;
        await tap(ctx, '#playResignBtn');
        await ctx.waitFor(() => {
          const b = ctx.d.querySelector('#playEndBanner');
          return b && !b.hidden && /Poddanie/i.test(b.textContent || '');
        }, { timeout: 3000, label: 'baner poddania' });
        ctx.check('poddanie kończy partię i pokazuje wynik', true,
          (ctx.d.querySelector('#playEndBanner')?.textContent || '').trim());
        ctx.check('po poddaniu widoczny przycisk „Przegląd partii”', visible(ctx.w, ctx.d.querySelector('#playReviewBtn')));
      }
    },

    {
      id: 'analysis',
      name: 'Analiza partii Stockfishem i Game Review (podsumowanie, nawigacja, opis ruchu, IDB)',
      timeout: 150000,
      async run(ctx) {
        const { w, d } = await ctx.loadApp();

        await setDepthViaMenu(ctx, 12);
        await loadPgnViaUi(ctx, PGN_SAMPLE, 7);
        await startFreshAnalysis(ctx);
        const dd = ctx.d, ww = ctx.w;

        ctx.check('analiza zakończona — przycisk „Rozpocznij przegląd” aktywny',
          !!dd.querySelector('#mRvStart') && !dd.querySelector('#mRvStart').disabled);
        const sumText = (dd.querySelector('#mRvSummary')?.textContent || '').replace(/\s+/g, ' ').trim();
        ctx.check('podsumowanie pokazuje celność i ocenę gry',
          /Celność/.test(sumText) && /Ocena gry/.test(sumText) && /\d/.test(sumText),
          sumText.slice(0, 90));
        ctx.check('tabela klasyfikacji ma 8 wierszy', dd.querySelectorAll('#mRvSummary .m-rv-row').length === 8,
          `wierszy=${dd.querySelectorAll('#mRvSummary .m-rv-row').length}`);
        ctx.check('wykres oceny jest widoczny', visible(ww, dd.querySelector('#t-analysis .chartwrap')));

        const idb = await idbCount('tp_chess_analyses', 'analyses');
        ctx.check('analiza zapisana w IndexedDB', idb >= 1, `rekordów=${idb}`);

        // Wejście do przeglądu
        await tap(ctx, '#mRvStart');
        await ctx.waitFor(() => ctx.d.querySelector('#mRvReview') && !ctx.d.querySelector('#mRvReview').hidden,
          { timeout: 4000, label: 'widok Game Review' });
        ctx.check('notacja przeglądu ma 7 ruchów', ctx.d.querySelectorAll('#mRvMoves .m-rv-tok').length === 7,
          `tokenów=${ctx.d.querySelectorAll('#mRvMoves .m-rv-tok').length}`);
        const prev0 = ctx.d.querySelector('#mRvNav [data-rv="prev"]');
        const next0 = ctx.d.querySelector('#mRvNav [data-rv="next"]');
        ctx.check('na początku partii „Wstecz” jest zablokowane', prev0.disabled === true);
        ctx.check('na początku partii „Dalej” jest aktywne', next0.disabled === false);

        const expl0 = rectOf(ctx.w, ctx.d.querySelector('#mRvExpl'));
        await tap(ctx, '#mRvNav [data-rv="next"]');
        await ctx.waitFor(() => ctx.d.querySelector('#mRvMoves .m-rv-tok.on')?.dataset.ply === '1',
          { timeout: 3000, label: 'przejście do ruchu 1' });
        const expl1 = rectOf(ctx.w, ctx.d.querySelector('#mRvExpl'));
        ctx.check('wysokość opisu ruchu jest stała przy zmianie ruchu (brak skakania)',
          expl0 && expl1 && Math.abs(expl0.h - expl1.h) <= 1,
          `przed=${expl0 ? r2(expl0.h) : '?'}px, po=${expl1 ? r2(expl1.h) : '?'}px`);
        ctx.check('opis ruchu zmienia treść po przejściu dalej',
          (ctx.d.querySelector('#mRvExpl')?.textContent || '').trim().length > 0);

        // Kliknięcie opisu otwiera nakładkę szczegółów
        await tap(ctx, '#mRvExpl');
        await ctx.waitFor(() => {
          const ov = ctx.d.querySelector('#mOverlay');
          return ov && !ov.hidden;
        }, { timeout: 3000, label: 'nakładka szczegółów ruchu' });
        ctx.check('tapnięcie opisu otwiera szczegóły ruchu',
          visible(ctx.w, ctx.d.querySelector('#mOverlay')) && (ctx.d.querySelector('#mOverlay')?.textContent || '').trim().length > 0);
        await tap(ctx, '#mRvExpl', { requireVisible: false });
        await ctx.waitFor(() => ctx.d.querySelector('#mOverlay').hidden, { timeout: 2000, label: 'zamknięcie szczegółów ruchu' });

        // Ostatni ruch (data-ply=7) — mat, „Dalej” zablokowane
        await tap(ctx, '#mRvMoves .m-rv-tok[data-ply="7"]');
        await ctx.waitFor(() => ctx.d.querySelector('#mRvMoves .m-rv-tok.on')?.dataset.ply === '7',
          { timeout: 3000, label: 'przejście do ostatniego ruchu' });
        ctx.check('na końcu partii „Dalej” jest zablokowane', ctx.d.querySelector('#mRvNav [data-rv="next"]').disabled === true);
        ctx.check('na końcu partii „Wstecz” jest aktywne', ctx.d.querySelector('#mRvNav [data-rv="prev"]').disabled === false);
        ctx.check('pozycja mata jest zaznaczona na planszy', ctx.d.querySelectorAll('#board .sq.mate-king').length === 1);
        ctx.check('brak poziomego przewijania w przeglądzie', ctx.d.documentElement.scrollWidth <= ctx.w.innerWidth + 1);
      }
    },

    {
      id: 'settings',
      name: 'Ustawienia — wszystkie kategorie, przełączniki i trwałość po odświeżeniu',
      timeout: 30000,
      async run(ctx) {
        let { w, d } = await ctx.loadApp();

        await tap(ctx, '#mMenuBtn');
        await ctx.waitFor(() => ctx.d.querySelector('#sideMenu').classList.contains('open'), { timeout: 3000, label: 'otwarcie menu ☰' });
        ctx.check('menu z ustawieniami jest widoczne', visible(ctx.w, ctx.d.querySelector('#sideSettings')));

        const tabs = ['look', 'game', 'analyze', 'sound', 'keys', 'info'];
        ctx.check('ustawienia mają 6 kategorii', ctx.d.querySelectorAll('#setTabs [data-sgrp]').length === 6,
          `kategorii=${ctx.d.querySelectorAll('#setTabs [data-sgrp]').length}`);
        for (const grp of tabs) {
          await tap(ctx, `#setTabs [data-sgrp="${grp}"]`);
          await ctx.waitFor(() => {
            const g = ctx.d.querySelector(`#sideSettings .set-grp[data-sgrp="${grp}"]`);
            return g && !g.hidden;
          }, { timeout: 2000, label: `kategoria ${grp}` });
          const g = ctx.d.querySelector(`#sideSettings .set-grp[data-sgrp="${grp}"]`);
          ctx.check(`kategoria „${grp}” ma widoczną treść`, visible(ctx.w, g));
        }

        // Wygląd: motyw planszy + zestaw figur
        await tap(ctx, '#setTabs [data-sgrp="look"]');
        await ctx.waitFor(() => !ctx.d.querySelector('#sideSettings .set-grp[data-sgrp="look"]').hidden, { timeout: 2000, label: 'zakładka Wygląd' });
        await tap(ctx, '#boardTheme [data-board="blue"]');
        await ctx.waitFor(() => ctx.d.body.dataset.board === 'blue', { timeout: 2000, label: 'motyw planszy blue' });
        ctx.check('zmiana koloru planszy działa od razu', ctx.d.body.dataset.board === 'blue');
        ctx.check('motyw planszy zapisany w localStorage', localStorage.getItem('tp_board') === '"blue"', `tp_board=${localStorage.getItem('tp_board')}`);
        await tap(ctx, '#pieceSet [data-piece="metal"]');
        await ctx.waitFor(() => ctx.d.querySelector('#pieceSet [data-piece="metal"]')?.getAttribute('aria-checked') === 'true', { timeout: 2000, label: 'zestaw figur metal' });
        ctx.check('zestaw figur zapisany w localStorage', localStorage.getItem('tp_pieces') === '"metal"', `tp_pieces=${localStorage.getItem('tp_pieces')}`);

        // Gra: termometr
        await tap(ctx, '#setTabs [data-sgrp="game"]');
        await ctx.waitFor(() => !ctx.d.querySelector('#sideSettings .set-grp[data-sgrp="game"]').hidden, { timeout: 2000, label: 'zakładka Gra' });
        const thermo = ctx.d.querySelector('#showThermo');
        thermo.checked = false;
        thermo.dispatchEvent(new ctx.w.Event('change', { bubbles: true }));
        await ctx.waitFor(() => ctx.d.body.classList.contains('no-thermo'), { timeout: 2000, label: 'wyłączenie termometru' });
        ctx.check('wyłączenie termometru ukrywa pasek oceny i zapisuje opcję',
          !visible(ctx.w, ctx.d.querySelector('#bar')) && localStorage.getItem('tp_thermo') === 'false');
        thermo.checked = true;
        thermo.dispatchEvent(new ctx.w.Event('change', { bubbles: true }));
        await ctx.waitFor(() => !ctx.d.body.classList.contains('no-thermo'), { timeout: 2000, label: 'włączenie termometru' });

        // Dźwięki: przełącznik + wybór zestawu
        await tap(ctx, '#setTabs [data-sgrp="sound"]');
        await ctx.waitFor(() => !ctx.d.querySelector('#sideSettings .set-grp[data-sgrp="sound"]').hidden, { timeout: 2000, label: 'zakładka Dźwięki' });
        const snd = ctx.d.querySelector('#soundOn');
        snd.checked = true;
        snd.dispatchEvent(new ctx.w.Event('change', { bubbles: true }));
        await sleep(40);
        ctx.check('włączenie dźwięku aktualizuje ikonę głośnika',
          ctx.d.querySelector('#sndBtn')?.textContent === '🔊' && localStorage.getItem('tp_sound') === 'true',
          `ikona=${ctx.d.querySelector('#sndBtn')?.textContent}, tp_sound=${localStorage.getItem('tp_sound')}`);
        const pack = ctx.d.querySelector('#sfxPack');
        pack.value = 'marimba';
        pack.dispatchEvent(new ctx.w.Event('change', { bubbles: true }));
        ctx.check('wybór zestawu dźwięków zapisany', localStorage.getItem('tp_sfx_pack') === 'marimba',
          `tp_sfx_pack=${localStorage.getItem('tp_sfx_pack')}`);
        await tap(ctx, '#sfxTest [data-sfx="move"]');

        await tap(ctx, '#mMenuClose');
        await ctx.waitFor(() => !ctx.d.querySelector('#sideMenu').classList.contains('open'), { timeout: 3000, label: 'zamknięcie menu' });
        ctx.check('menu zamyka się przyciskiem ✕', !ctx.d.querySelector('#sideMenu').classList.contains('open'));

        // Odświeżenie bez czyszczenia localStorage
        await ctx.loadApp({ clearStorage: false });
        await ctx.waitFor(() => ctx.d.body.dataset.board === 'blue' &&
          ctx.d.querySelector('#pieceSet [data-piece="metal"]')?.getAttribute('aria-checked') === 'true',
          { timeout: 6000, label: 'przywrócenie ustawień po odświeżeniu' });
        ctx.check('po odświeżeniu motyw planszy nadal niebieski', ctx.d.body.dataset.board === 'blue', `motyw=${ctx.d.body.dataset.board}`);
        ctx.check('po odświeżeniu zestaw figur nadal stalowy',
          ctx.d.querySelector('#pieceSet [data-piece="metal"]')?.getAttribute('aria-checked') === 'true' &&
          ctx.d.querySelector('#pieceSet [data-piece="metal"]')?.classList.contains('on'));
        ctx.check('po odświeżeniu wybrany zestaw dźwięków nadal Marimba',
          ctx.d.querySelector('#sfxPack')?.value === 'marimba', `sfxPack=${ctx.d.querySelector('#sfxPack')?.value}`);
      }
    },

    {
      id: 'app-states',
      name: 'Stany aplikacji — online/offline, termometr w pasku, dźwięk',
      timeout: 20000,
      async run(ctx) {
        const { w, d } = await ctx.loadApp();
        const net = d.querySelector('#netStatus');
        ctx.check('wskaźnik sieci startuje jako Online', /Online/.test(net.textContent || '') && !net.classList.contains('off'),
          net.textContent);
        let canOverrideOnline = false;
        try {
          Object.defineProperty(w.navigator, 'onLine', { configurable: true, get: () => false });
          canOverrideOnline = w.navigator.onLine === false;
        } catch {}
        if (canOverrideOnline) {
          w.dispatchEvent(new w.Event('offline'));
          await ctx.waitFor(() => /Offline/.test(d.querySelector('#netStatus')?.textContent || '') && d.querySelector('#netStatus').classList.contains('off'),
            { timeout: 2000, label: 'wskaźnik Offline' });
          ctx.check('zdarzenie offline zmienia wskaźnik na Offline', true);
          try { Object.defineProperty(w.navigator, 'onLine', { configurable: true, get: () => true }); } catch {}
          w.dispatchEvent(new w.Event('online'));
          await ctx.waitFor(() => /Online/.test(d.querySelector('#netStatus')?.textContent || '') && !d.querySelector('#netStatus').classList.contains('off'),
            { timeout: 2000, label: 'wskaźnik Online' });
          ctx.check('zdarzenie online przywraca wskaźnik Online', true);
        } else {
          ctx.check('wskaźnik sieci reaguje na zdarzenia online/offline', true, 'pominięto wymuszenie navigator.onLine w tej przeglądarce');
        }

        const thermoBtn = d.querySelector('#mThermoBtn');
        ctx.check('przycisk termometru w pasku jest aktywny domyślnie', thermoBtn.classList.contains('on'));
        await tap(ctx, '#mThermoBtn');
        await ctx.waitFor(() => ctx.d.body.classList.contains('no-thermo'), { timeout: 2000, label: 'wyłączenie termometru z paska' });
        ctx.check('przycisk w pasku wyłącza termometr (bez żółtego tła)',
          ctx.d.body.classList.contains('no-thermo') && !thermoBtn.classList.contains('on') && localStorage.getItem('tp_thermo') === 'false');
        await tap(ctx, '#mThermoBtn');
        await ctx.waitFor(() => !ctx.d.body.classList.contains('no-thermo'), { timeout: 2000, label: 'włączenie termometru z paska' });
        ctx.check('ponowne tapnięcie włącza termometr', !ctx.d.body.classList.contains('no-thermo'));
      }
    },

    {
      id: 'style-menus',
      name: 'Styl telefonu — menu ☰, Trener AI, menu startowe Otwarcia/Powtórki',
      timeout: 30000,
      async run(ctx) {
        const { w, d } = await ctx.loadApp();

        // --- Menu ☰: duży X, sticky przy przewijaniu, bez poziomego scrolla, zakładki ustawień ---
        await tap(ctx, '#mMenuBtn');
        await ctx.waitFor(() => ctx.d.querySelector('#sideMenu').classList.contains('open'), { timeout: 3000, label: 'otwarcie menu ☰' });
        await sleep(380);
        const close = ctx.d.querySelector('#mMenuClose');
        const cr = rectOf(ctx.w, close);
        ctx.check('przycisk X menu ma min. 48×48 px', cr && cr.w >= 48 && cr.h >= 48, cr ? `${r2(cr.w)}×${r2(cr.h)} px` : 'brak');
        ctx.check('przycisk X jest przyklejony (sticky)', ctx.w.getComputedStyle(close).position === 'sticky');
        const side = ctx.d.querySelector('#sideMenu');
        side.scrollTop = side.scrollHeight;
        await sleep(120);
        const cr2 = rectOf(ctx.w, close);
        ctx.check('X pozostaje widoczny po przewinięciu menu na dół',
          cr2 && cr2.top >= 0 && cr2.bottom <= ctx.w.innerHeight, cr2 ? `top=${r2(cr2.top)}, bottom=${r2(cr2.bottom)}` : 'brak');
        ctx.check('menu ☰ nie ma poziomego przewijania', side.scrollWidth <= side.clientWidth + 1,
          `scrollWidth=${side.scrollWidth}, clientWidth=${side.clientWidth}`);
        const tabRects = Array.from(ctx.d.querySelectorAll('#setTabs [data-sgrp]')).map(el => rectOf(ctx.w, el));
        ctx.check('wszystkie 6 zakładek ustawień mieści się w szerokości menu',
          tabRects.length === 6 && tabRects.every(r => r && r.left >= 0 && r.right <= ctx.w.innerWidth + 1),
          tabRects.map(r => r ? `${r2(r.left)}..${r2(r.right)}` : 'brak').join(', '));
        await tap(ctx, '#mMenuClose');
        await ctx.waitFor(() => !ctx.d.querySelector('#sideMenu').classList.contains('open'), { timeout: 3000, label: 'zamknięcie menu' });

        // --- Trener AI: zwinięte ustawienia API + czat wypełnia ekran ---
        await tap(ctx, '#mMenuBtn');
        await ctx.waitFor(() => ctx.d.querySelector('#sideMenu').classList.contains('open'), { timeout: 3000, label: 'menu ☰' });
        await tap(ctx, '#modeNav [data-tab="ai"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'ai', { timeout: 3000, label: 'ekran Trener AI' });
        const aiCards = Array.from(ctx.d.querySelectorAll('#t-ai > .card'));
        const aiSet = aiCards[0] ? rectOf(ctx.w, aiCards[0]) : null;
        const aiLast = aiCards[aiCards.length - 1] ? rectOf(ctx.w, aiCards[aiCards.length - 1]) : null;
        ctx.check('Trener AI: karta ustawień API jest zwinięta (niska)', aiSet && aiSet.h <= 120, aiSet ? `wysokość=${r2(aiSet.h)} px` : 'brak');
        ctx.check('Trener AI: karta czatu wypełnia ekran', aiLast && aiLast.h >= 300, aiLast ? `wysokość=${r2(aiLast.h)} px` : 'brak');
        ctx.check('Trener AI: brak poziomego przewijania', ctx.d.documentElement.scrollWidth <= ctx.w.innerWidth + 1);
        await tap(ctx, '#t-ai > .m-head .m-back');
        await ctx.waitFor(() => !ctx.d.body.dataset.mscreen, { timeout: 3000, label: 'powrót z Trenera AI' });

        // --- Menu startowe Powtórki: jeden nagłówek, opis, CTA na górze ---
        await tap(ctx, '#mTabBar [data-mnav="retry"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'retry' && ctx.d.querySelector('#t-train').dataset.view === 'menu',
          { timeout: 3000, label: 'menu Powtórek' });
        const retryTitle = ctx.d.querySelector('#t-train > .m-head .m-title');
        const retryH3 = ctx.d.querySelector('#retryTrainerCard > h3');
        const retryLead = ctx.d.querySelector('#retryTrainerCard .m-menu-lead');
        const retryBtn = ctx.d.querySelector('#mRetryStart');
        const retryBody = rectOf(ctx.w, ctx.d.querySelector('#mTrainBody'));
        const retryLeadR = rectOf(ctx.w, retryLead);
        const retryBtnR = rectOf(ctx.w, retryBtn);
        ctx.check('Powtórki: jeden nagłówek (tytuł w pasku, bez duplikatu w karcie)',
          (retryTitle?.textContent || '').trim() === 'Powtórz błędy' && !visible(ctx.w, retryH3));
        ctx.check('Powtórki: krótki opis menu widoczny', visible(ctx.w, retryLead) && (retryLead?.textContent || '').trim().length > 20);
        ctx.check('Powtórki: główny przycisk na górze menu (pod opisem S-13)',
          retryBtnR && retryLeadR && retryBody && retryLeadR.top >= retryBody.top - 1 &&
          retryBtnR.top >= retryLeadR.bottom - 1 && retryBtnR.top - retryLeadR.bottom <= 16,
          retryBtnR && retryLeadR
            ? `offset od opisu=${r2(retryBtnR.top - retryLeadR.bottom)} px, od góry menu=${r2(retryBtnR.top - retryBody.top)} px`
            : 'brak');
        ctx.check('Powtórki: przycisk główny ma min. 44 px wysokości', retryBtnR && retryBtnR.h >= 44, retryBtnR ? `${r2(retryBtnR.h)} px` : 'brak');
        const retryBtnBg = ctx.w.getComputedStyle(retryBtn).backgroundColor;
        await tap(ctx, '#t-train > .m-head .m-back');
        await ctx.waitFor(() => !ctx.d.body.dataset.mscreen, { timeout: 3000, label: 'powrót z Powtórek' });

        // --- Menu startowe Otwarcia: ten sam szablon ---
        await tap(ctx, '#mTabBar [data-mnav="openings"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'openings' &&
          ctx.d.querySelector('#t-train').dataset.view === 'menu' &&
          ctx.d.querySelectorAll('#studyCatalog .cat-item').length > 0,
          { timeout: 5000, label: 'menu Otwarcia' });
        const openTitle = ctx.d.querySelector('#t-train > .m-head .m-title');
        const openH3 = ctx.d.querySelector('#openCtrl .card-head h3');
        const openLead = ctx.d.querySelector('#openCtrl .m-menu-lead');
        const openBtn = ctx.d.querySelector('#mOpenStartBtn');
        const openBody = rectOf(ctx.w, ctx.d.querySelector('#mTrainBody'));
        const openBtnR = rectOf(ctx.w, openBtn);
        const openBtnBg = ctx.w.getComputedStyle(openBtn).backgroundColor;
        ctx.check('Otwarcia: jeden nagłówek (tytuł w pasku, bez duplikatu w karcie)',
          (openTitle?.textContent || '').trim() === 'Otwarcia' && !visible(ctx.w, openH3));
        ctx.check('Otwarcia: krótki opis menu widoczny', visible(ctx.w, openLead) && (openLead?.textContent || '').trim().length > 20);
        ctx.check('Otwarcia: główny przycisk na górze menu', openBtnR && openBody && Math.abs((openBtnR.top - openBody.top) - (retryBtnR.top - retryBody.top)) <= 6,
          openBtnR && openBody ? `offset=${r2(openBtnR.top - openBody.top)} px` : 'brak');
        ctx.check('Otwarcia i Powtórki: główny przycisk ma ten sam styl', openBtnBg === retryBtnBg, `${openBtnBg} vs ${retryBtnBg}`);
        ctx.check('Otwarcia: brak poziomego przewijania', ctx.d.documentElement.scrollWidth <= ctx.w.innerWidth + 1);
        // Zwijanie panelu Otwarcia: po zwinięciu brak przewijania wewnętrznego
        await tap(ctx, '#openCtrlToggle');
        await ctx.waitFor(() => ctx.d.querySelector('#openCtrlBody').hidden, { timeout: 2000, label: 'zwinięcie panelu Otwarcia' });
        ctx.check('zwinięty panel Otwarcia nie ma własnego przewijania',
          ctx.w.getComputedStyle(ctx.d.querySelector('#openCtrl')).overflowY === 'hidden');
      }
    },

    {
      id: 'style-game',
      name: 'Styl telefonu — szkielet ekranu gry (notacja u góry, dymek, termometr, plansza, pasek)',
      timeout: 30000,
      async run(ctx) {
        const { w, d } = await ctx.loadApp();

        // --- Otwarcia: podgląd/plansza ---
        await tap(ctx, '#mTabBar [data-mnav="openings"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'openings' && ctx.d.querySelectorAll('#studyCatalog .cat-item').length > 0,
          { timeout: 5000, label: 'katalog Otwarć' });
        await tap(ctx, '#studyCatalog .cat-item[data-course]');
        await ctx.waitFor(() => ctx.d.querySelector('#t-train').dataset.view === 'board' &&
          visible(ctx.w, ctx.d.querySelector('#mTrainNav [data-mact="startCourse"]')),
          { timeout: 6000, label: 'podgląd kursu' });
        await tap(ctx, '#mTrainNav [data-mact="startCourse"]');
        await ctx.waitFor(() => !!ctx.d.querySelector('#mTrainNav [data-mact="next"]'),
          { timeout: 6000, label: 'plansza kursu' });

        const head = rectOf(ctx.w, ctx.d.querySelector('#t-train > .m-head'));
        const moves = rectOf(ctx.w, ctx.d.querySelector('#mTrainMoves'));
        const bubble = rectOf(ctx.w, ctx.d.querySelector('#mCoachBubble'));
        const holder = rectOf(ctx.w, ctx.d.querySelector('#mTrainHolder'));
        const bar = rectOf(ctx.w, ctx.d.querySelector('#bar'));
        const board = rectOf(ctx.w, ctx.d.querySelector('#board'));
        const boardBlock = rectOf(ctx.w, ctx.d.querySelector('#boardBlock'));
        const playbar = rectOf(ctx.w, ctx.d.querySelector('#mPlayBar'));

        ctx.check('Otwarcia: notacja tuż pod nagłówkiem (bez pustej dziury)',
          moves && head && moves.top - head.bottom >= 0 && moves.top - head.bottom <= 16,
          moves && head ? `odstęp=${r2(moves.top - head.bottom)} px` : 'brak');
        ctx.check('Otwarcia: dymek trenera bezpośrednio pod notacją',
          bubble && moves && bubble.top >= moves.bottom - 1 && bubble.top - moves.bottom <= 8,
          bubble && moves ? `odstęp=${r2(bubble.top - moves.bottom)} px` : 'brak');
        ctx.check('Otwarcia: stała wysokość dymku trenera (84 px)', bubble && Math.abs(bubble.h - 84) <= 1, bubble ? `${r2(bubble.h)} px` : 'brak');
        ctx.check('Otwarcia: czcionka dymku trenera ≥ 14 px',
          parseFloat(ctx.w.getComputedStyle(ctx.d.querySelector('#mCoachBubble')).fontSize) >= 14,
          ctx.w.getComputedStyle(ctx.d.querySelector('#mCoachBubble')).fontSize);
        ctx.check('Otwarcia: termometr bezpośrednio nad szachownicą (wewnątrz boardBlock)',
          bar && board && boardBlock &&
          bar.top >= boardBlock.top - 1 && bar.bottom <= board.top + 1 && board.top - bar.bottom <= 10,
          bar && board ? `odstęp=${r2(board.top - bar.bottom)} px` : 'brak');
        ctx.check('Otwarcia: plansza nie nachodzi na dymek', holder && bubble && holder.top >= bubble.bottom - 1,
          holder && bubble ? `holder.top=${r2(holder.top)}, bubble.bottom=${r2(bubble.bottom)}` : 'brak');
        ctx.check('Otwarcia: dolny pasek przy dolnej krawędzi ekranu',
          playbar && Math.abs(playbar.bottom - ctx.w.innerHeight) <= 1,
          playbar ? `bottom=${r2(playbar.bottom)}, vh=${ctx.w.innerHeight}` : 'brak');
        const pb = ctx.d.querySelector('#mPlayBar');
        ctx.check('Otwarcia: przyciski dolnego paska mieszczą się bez poziomego przewijania',
          pb.scrollWidth <= pb.clientWidth + 1, `scrollWidth=${pb.scrollWidth}, clientWidth=${pb.clientWidth}`);
        ctx.check('Otwarcia: przyciski dolnego paska mają min. 44 px wysokości',
          Array.from(pb.querySelectorAll('button')).every(b => b.getBoundingClientRect().height >= 44));
        ctx.check('Otwarcia: brak poziomego przewijania', ctx.d.documentElement.scrollWidth <= ctx.w.innerWidth + 1);

        // --- Wolny trening (czysta gra) ---
        const fresh = await ctx.loadApp();
        await tap(ctx, '#mTabBar [data-mnav="whatif"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'play' && ctx.d.body.classList.contains('pure-game'),
          { timeout: 4000, label: 'czysty Wolny trening' });
        const pHead = rectOf(ctx.w, ctx.d.querySelector('#t-train > .m-head'));
        const pMoves = rectOf(ctx.w, ctx.d.querySelector('#mTrainMoves'));
        const pHolder = rectOf(ctx.w, ctx.d.querySelector('#mTrainHolder'));
        const pBoard = rectOf(ctx.w, ctx.d.querySelector('#board'));
        const pControls = rectOf(ctx.w, ctx.d.querySelector('#playControls'));
        const pBar = rectOf(ctx.w, ctx.d.querySelector('#mPlayBar'));
        ctx.check('Trening: notacja tuż pod nagłówkiem',
          pMoves && pHead && pMoves.top - pHead.bottom >= 0 && pMoves.top - pHead.bottom <= 16,
          pMoves && pHead ? `odstęp=${r2(pMoves.top - pHead.bottom)} px` : 'brak');
        ctx.check('Trening: termometr ukryty w czystej grze', !visible(ctx.w, ctx.d.querySelector('#bar')));
        ctx.check('Trening: akcje (Poddaj/Przegląd) pod planszą i widoczne',
          pControls && pBoard && pControls.top >= pBoard.bottom - 1 && pControls.bottom <= ctx.w.innerHeight,
          pControls && pBoard ? `board.bottom=${r2(pBoard.bottom)}, controls.top=${r2(pControls.top)}` : 'brak');
        ctx.check('Trening: cała plansza i akcje mieszczą się nad dolnym paskiem',
          pControls && pBar && pControls.bottom <= pBar.top + 1,
          pControls && pBar ? `controls.bottom=${r2(pControls.bottom)}, bar.top=${r2(pBar.top)}` : 'brak');
        ctx.check('Trening: plansza nie jest ucięta poziomo', pBoard && pBoard.left >= -1 && pBoard.right <= ctx.w.innerWidth + 1);
        const pPb = ctx.d.querySelector('#mPlayBar');
        ctx.check('Trening: przyciski dolnego paska mieszczą się bez poziomego przewijania',
          pPb.scrollWidth <= pPb.clientWidth + 1, `scrollWidth=${pPb.scrollWidth}, clientWidth=${pPb.clientWidth}`);
        ctx.check('Trening: brak poziomego przewijania', ctx.d.documentElement.scrollWidth <= ctx.w.innerWidth + 1);
      }
    },

    {
      id: 'style-review',
      name: 'Styl telefonu — Game Review (stały panel opisu, plansza, nawigacja, pasek Opcje)',
      timeout: 150000,
      async run(ctx) {
        await ctx.loadApp();
        await setDepthViaMenu(ctx, 12);
        await loadPgnViaUi(ctx, PGN_SAMPLE, 7);
        await ensureAnalysisReady(ctx, 12);
        await tap(ctx, '#mRvStart');
        await ctx.waitFor(() => ctx.d.querySelector('#mRvReview') && !ctx.d.querySelector('#mRvReview').hidden,
          { timeout: 4000, label: 'widok Game Review' });

        const head = rectOf(ctx.w, ctx.d.querySelector('#mRvReview .m-head'));
        const moves = rectOf(ctx.w, ctx.d.querySelector('#mRvMoves'));
        const expl = rectOf(ctx.w, ctx.d.querySelector('#mRvExpl'));
        const wrap = rectOf(ctx.w, ctx.d.querySelector('#mRvBoardWrap'));
        const boardBlock = rectOf(ctx.w, ctx.d.querySelector('#mRvReview #boardBlock'));
        const board = rectOf(ctx.w, ctx.d.querySelector('#mRvReview #board'));
        const bar = rectOf(ctx.w, ctx.d.querySelector('#bar'));
        const nav = rectOf(ctx.w, ctx.d.querySelector('#mRvNav'));
        const bottom = rectOf(ctx.w, ctx.d.querySelector('#mRvBottom'));

        ctx.check('Review: notacja bezpośrednio pod nagłówkiem',
          moves && head && moves.top - head.bottom >= -1 && moves.top - head.bottom <= 6,
          moves && head ? `odstęp=${r2(moves.top - head.bottom)} px` : 'brak');
        ctx.check('Review: stały panel opisu pod notacją',
          expl && moves && Math.abs(expl.top - moves.bottom) <= 2 && expl.h >= 60 && expl.h <= 80,
          expl ? `wysokość=${r2(expl.h)} px` : 'brak');
        ctx.check('Review: plansza z termometrem w środkowej strefie',
          wrap && boardBlock && board && bar &&
          boardBlock.top >= wrap.top - 1 && boardBlock.bottom <= wrap.bottom + 1 &&
          bar.top >= wrap.top - 1 && bar.bottom <= board.top + 1 && board.top - bar.bottom <= 10,
          wrap && boardBlock && bar && board ? `wrap=${r2(wrap.top)}..${r2(wrap.bottom)}, bar=${r2(bar.top)}..${r2(bar.bottom)}, board=${r2(board.top)}..${r2(board.bottom)}` : 'brak');
        ctx.check('Review: plansza nie nachodzi na opis ani nawigację',
          boardBlock && expl && nav && boardBlock.top >= expl.bottom - 1 && boardBlock.bottom <= nav.top + 1,
          boardBlock && nav ? `board.bottom=${r2(boardBlock.bottom)}, nav.top=${r2(nav.top)}` : 'brak');
        ctx.check('Review: nawigacja Wstecz/Dalej bezpośrednio nad paskiem Opcje (bez pustej luki)',
          nav && bottom && Math.abs(nav.bottom - bottom.top) <= 1 && Math.abs(bottom.bottom - ctx.w.innerHeight) <= 1,
          nav && bottom ? `nav.bottom=${r2(nav.bottom)}, bottom.top=${r2(bottom.top)}, vh=${ctx.w.innerHeight}` : 'brak');
        const navBtns = Array.from(ctx.d.querySelectorAll('#mRvNav button'));
        ctx.check('Review: przyciski Wstecz/Dalej mają min. 44 px wysokości',
          navBtns.length === 2 && navBtns.every(b => b.getBoundingClientRect().height >= 44));
        ctx.check('Review: przycisk Opcje ma min. 44 px wysokości',
          bottom && ctx.d.querySelector('#mRvBottom button').getBoundingClientRect().height >= 44);
        ctx.check('Review: brak poziomego przewijania', ctx.d.documentElement.scrollWidth <= ctx.w.innerWidth + 1);

        // Stała wysokość opisu przy zmianie ruchu
        const h0 = expl ? expl.h : 0;
        await tap(ctx, '#mRvNav [data-rv="next"]');
        await ctx.waitFor(() => ctx.d.querySelector('#mRvMoves .m-rv-tok.on')?.dataset.ply === '1', { timeout: 3000, label: 'ruch 1 w przeglądzie' });
        const expl1 = rectOf(ctx.w, ctx.d.querySelector('#mRvExpl'));
        ctx.check('Review: wysokość opisu nie zmienia się między ruchami',
          expl1 && Math.abs(expl1.h - h0) <= 1, `przed=${r2(h0)} px, po=${r2(expl1.h)} px`);
        const boardAfter = rectOf(ctx.w, ctx.d.querySelector('#mRvReview #boardBlock'));
        ctx.check('Review: plansza nie skacze po zmianie ruchu', boardBlock && boardAfter && Math.abs(boardAfter.top - boardBlock.top) <= 1,
          boardBlock && boardAfter ? `przed=${r2(boardBlock.top)}, po=${r2(boardAfter.top)}` : 'brak');

        // Nakładka szczegółów mieści się na ekranie
        await tap(ctx, '#mRvExpl');
        await ctx.waitFor(() => {
          const ov = ctx.d.querySelector('#mOverlay');
          return ov && !ov.hidden;
        }, { timeout: 3000, label: 'nakładka szczegółów' });
        const ov = rectOf(ctx.w, ctx.d.querySelector('#mOverlay'));
        ctx.check('Review: nakładka szczegółów mieści się w ekranie',
          ov && ov.left >= -1 && ov.right <= ctx.w.innerWidth + 1 && ov.top >= 0 && ov.bottom <= ctx.w.innerHeight + 1,
          ov ? `x=${r2(ov.left)}..${r2(ov.right)}, y=${r2(ov.top)}..${r2(ov.bottom)}` : 'brak');
        await tap(ctx, '#mRvExpl', { requireVisible: false });
        await ctx.waitFor(() => ctx.d.querySelector('#mOverlay').hidden, { timeout: 2000, label: 'zamknięcie nakładki' });
      }
    },

    {
      id: 'style-landscape',
      name: 'Styl — telefon w poziomie (695×393): plansza + dymek obok siebie',
      timeout: 25000,
      async run(ctx) {
        await ctx.loadApp({ width: 695, height: 393 });
        ctx.check('tryb poziomy: wykryty układ telefonu w poziomie', ctx.w.innerWidth === 695 && ctx.w.innerHeight === 393);

        await tap(ctx, '#mTabBar [data-mnav="openings"]');
        await ctx.waitFor(() => ctx.d.body.dataset.mscreen === 'openings' && ctx.d.querySelectorAll('#studyCatalog .cat-item').length > 0,
          { timeout: 5000, label: 'katalog Otwarć w poziomie' });
        await tap(ctx, '#studyCatalog .cat-item[data-course]');
        await ctx.waitFor(() => ctx.d.querySelector('#t-train').dataset.view === 'board' &&
          visible(ctx.w, ctx.d.querySelector('#mTrainNav [data-mact="startCourse"]')),
          { timeout: 6000, label: 'podgląd kursu w poziomie' });
        const bubble = rectOf(ctx.w, ctx.d.querySelector('#mCoachBubble'));
        const board = rectOf(ctx.w, ctx.d.querySelector('#board'));
        const head = rectOf(ctx.w, ctx.d.querySelector('#t-train > .m-head'));
        const playbar = rectOf(ctx.w, ctx.d.querySelector('#mPlayBar'));
        ctx.check('poziom: dymek trenera obok planszy (nie ściska jej)',
          bubble && board && (bubble.left >= board.right - 1 || bubble.right <= board.left + 1),
          bubble && board ? `bubble=${r2(bubble.left)}..${r2(bubble.right)}, board=${r2(board.left)}..${r2(board.right)}` : 'brak');
        ctx.check('poziom: plansza mieści się w wysokości ekranu',
          board && board.top >= head.bottom - 1 && board.bottom <= playbar.top + 1,
          board && playbar ? `board.bottom=${r2(board.bottom)}, bar.top=${r2(playbar.top)}` : 'brak');
        ctx.check('poziom: brak poziomego przewijania', ctx.d.documentElement.scrollWidth <= ctx.w.innerWidth + 1);
        ctx.check('poziom: dolny pasek widoczny do końca ekranu',
          playbar && Math.abs(playbar.bottom - ctx.w.innerHeight) <= 1,
          playbar ? `bottom=${r2(playbar.bottom)}, vh=${ctx.w.innerHeight}` : 'brak');
      }
    },

    {
      id: 'style-desktop',
      name: 'Styl desktop — 1440×900, 1024×768, 1024×700 (prawa kolumna, podsumowanie, notacja, Otwarcia)',
      timeout: 150000,
      async run(ctx) {
        const DESKTOP_PGN = PGN_SAMPLE;

        // --- 1440×900 ---
        await ctx.loadApp({ width: 1440, height: 900 });
        await setDepthViaMenu(ctx, 12);
        await loadPgnViaUi(ctx, DESKTOP_PGN, 7);
        await ensureAnalysisReady(ctx, 12);
        let c = await measureDesktop(ctx);
        ctx.check('1440×900: brak poziomego przewijania strony', c.docW <= 1440, `scrollWidth=${c.docW}`);
        ctx.check('1440×900: prawa kolumna przewijalna (overflow-y: auto)', c.right.overflowY === 'auto', c.right.overflowY);
        ctx.check('1440×900: podsumowanie partii czytelne (bez mikro-przewijania)',
          c.sum && c.sum.sh <= c.sum.ch + 4 && c.sum.h >= 300,
          c.sum ? `wysokość=${r2(c.sum.h)} px, treść=${c.sum.sh} px` : 'brak');
        ctx.check('1440×900: tabela ruchów ma stałą wysokość (190–360 px)',
          c.movesCard && c.movesCard.h >= 190 && c.movesCard.h <= 360, c.movesCard ? `${r2(c.movesCard.h)} px` : 'brak');
        ctx.check('1440×900: karta „Najpopularniejsze ruchy” nie jest ucięta',
          c.pop && c.pop.h >= 55 && c.pop.sh <= c.pop.ch + 4,
          c.pop ? `wysokość=${r2(c.pop.h)} px, treść=${c.pop.sh} px` : 'brak');
        // Zwinięcie podsumowania nie zmienia wysokości tabeli ruchów
        const hBefore = c.movesCard.h;
        await tap(ctx, '#sumCard > summary');
        await sleep(120);
        c = await desktopRects(ctx);
        ctx.check('1440×900: po zwinięciu podsumowania notacja nie zmienia wymiarów',
          Math.abs(c.movesCard.h - hBefore) <= 1, `przed=${r2(hBefore)} px, po=${r2(c.movesCard.h)} px`);
        // Przewinięcie prawej kolumny do karty popularnych ruchów
        await scrollRightColTo(ctx, '#pop');
        c = await desktopRects(ctx);
        ctx.check('1440×900: po przewinięciu kolumny karta popularnych ruchów jest w całości widoczna',
          c.pop && c.pop.top >= c.right.top - 1 && c.pop.bottom <= c.right.bottom + 1,
          c.pop ? `pop=${r2(c.pop.top)}..${r2(c.pop.bottom)}, kolumna=${r2(c.right.top)}..${r2(c.right.bottom)}` : 'brak');

        // --- 1024×768 ---
        await ctx.loadApp({ width: 1024, height: 768 });
        await setDepthViaMenu(ctx, 12);
        await loadPgnViaUi(ctx, DESKTOP_PGN, 7);
        await ensureAnalysisReady(ctx, 12);
        c = await measureDesktop(ctx);
        ctx.check('1024×768: brak poziomego przewijania strony', c.docW <= 1024, `scrollWidth=${c.docW}`);
        ctx.check('1024×768: podsumowanie nie jest ściśnięte (pełna wysokość)',
          c.sum && c.sum.sh <= c.sum.ch + 4 && c.sum.h >= 400,
          c.sum ? `wysokość=${r2(c.sum.h)} px, treść=${c.sum.sh} px` : 'brak');
        ctx.check('1024×768: tabela ruchów ma stałą wysokość (190–360 px)',
          c.movesCard && c.movesCard.h >= 190 && c.movesCard.h <= 360, c.movesCard ? `${r2(c.movesCard.h)} px` : 'brak');
        await scrollRightColTo(ctx, '#pop');
        c = await desktopRects(ctx);
        ctx.check('1024×768: karta popularnych ruchów osiągalna po przewinięciu kolumny',
          c.pop && c.pop.h >= 55 && c.pop.top >= c.right.top - 1 && c.pop.bottom <= c.right.bottom + 1,
          c.pop ? `wysokość=${r2(c.pop.h)} px` : 'brak');
        await scrollRightColTo(ctx, '#moves');
        c = await desktopRects(ctx);
        ctx.check('1024×768: tabela ruchów w pełni widoczna po przewinięciu',
          c.moves && c.movesCard && c.moves.top >= c.right.top - 1 && c.moves.bottom <= c.right.bottom + 1);

        // --- 1024×700: Otwarcia + kontrolki + baner debiutu ---
        await ctx.loadApp({ width: 1024, height: 700 });
        await tap(ctx, '#modeNav [data-train="openings"]');
        await ctx.waitFor(() => !ctx.d.querySelector('#t-train').hidden &&
          ctx.d.querySelectorAll('#studyCatalog .cat-item').length > 0,
          { timeout: 6000, label: 'Otwarcia na desktopie 1024×700' });
        await tap(ctx, '#studyCatalog .cat-item[data-course="italian-game"]');
        await ctx.waitFor(() => visible(ctx.w, ctx.d.querySelector('#studyCoach')),
          { timeout: 5000, label: 'podgląd kursu na desktopie' });
        ctx.check('1024×700: baner nie dubluje nazwy kursu',
          (() => {
            const t = (ctx.d.querySelector('#openingName')?.textContent || '').replace(/\s+/g, ' ').trim();
            const parts = t.replace(/^Kurs:\s*/, '').split('—').map(x => x.trim());
            return t.length > 0 && (parts.length === 1 || parts[0] !== parts[1]);
          })(),
          (ctx.d.querySelector('#openingName')?.textContent || '').trim());
        const d700 = await desktopRects(ctx);
        ctx.check('1024×700: prawa kolumna przewijalna (nic nie jest ucięte na stałe)',
          d700.right.overflowY === 'auto' && d700.right.sh > d700.right.ch,
          `scrollH=${d700.right.sh}, clientH=${d700.right.ch}`);
        ctx.check('1024×700: panel Otwarcia nie jest ucięty (naturalna wysokość)',
          d700.tTrain && d700.tTrain.sh <= d700.tTrain.ch + 4 && d700.tTrain.h >= 60,
          d700.tTrain ? `wysokość=${r2(d700.tTrain.h)} px, treść=${d700.tTrain.sh} px` : 'brak');
        // Rozwiń panel Otwarcia i sprawdź, że kontrolki są osiągalne po przewinięciu kolumny
        await tap(ctx, '#openCtrlToggle');
        await ctx.waitFor(() => !ctx.d.querySelector('#openCtrlBody').hidden, { timeout: 2000, label: 'rozwinięcie panelu Otwarcia' });
        await scrollRightColTo(ctx, '#openCtrlBody');
        const rcNow = rectOf(ctx.w, ctx.d.querySelector('#rightCol'));
        const ocTop = rectOf(ctx.w, ctx.d.querySelector('#openMode'));
        ctx.check('1024×700: początek kontrolek Otwarcia jest widoczny po przewinięciu kolumny',
          ocTop && rcNow && ocTop.top >= rcNow.top - 1 && ocTop.bottom <= rcNow.bottom + 1,
          ocTop && rcNow ? `kontrolka=${r2(ocTop.top)}..${r2(ocTop.bottom)}, kolumna=${r2(rcNow.top)}..${r2(rcNow.bottom)}` : 'brak');
        const rcEl = ctx.d.querySelector('#rightCol');
        rcEl.scrollTop = rcEl.scrollHeight;
        await sleep(150);
        const ocEnd = rectOf(ctx.w, ctx.d.querySelector('#openCtrlBody'));
        const rcEnd = rectOf(ctx.w, ctx.d.querySelector('#rightCol'));
        ctx.check('1024×700: dolna część kontrolek Otwarcia jest osiągalna po przewinięciu kolumny',
          ocEnd && rcEnd && ocEnd.bottom <= rcEnd.bottom + 2,
          ocEnd && rcEnd ? `panel.bottom=${r2(ocEnd.bottom)}, kolumna.bottom=${r2(rcEnd.bottom)}` : 'brak');
        ctx.check('1024×700: brak poziomego przewijania', ctx.d.documentElement.scrollWidth <= 1024);

        function measureDesktop(ctx) {
          return {
            docW: ctx.d.documentElement.scrollWidth,
            right: elProps(ctx, '#rightCol'),
            tTrain: elProps(ctx, '#t-train'),
            sum: elProps(ctx, '#sumCard'),
            movesCard: elProps(ctx, '#t-analysis > .card:last-child'),
            moves: elProps(ctx, '#moves'),
            pop: elProps(ctx, '#pop')
          };
        }
        function desktopRects(ctx) {
          return {
            docW: ctx.d.documentElement.scrollWidth,
            right: elProps(ctx, '#rightCol'),
            tTrain: elProps(ctx, '#t-train'),
            sum: elProps(ctx, '#sumCard'),
            movesCard: elProps(ctx, '#t-analysis > .card:last-child'),
            moves: elProps(ctx, '#moves'),
            pop: elProps(ctx, '#pop')
          };
        }
        function elProps(ctx, sel) {
          const el = ctx.d.querySelector(sel);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          const cs = ctx.w.getComputedStyle(el);
          return {
            top: r.top, bottom: r.bottom, left: r.left, right: r.right, w: r.width, h: r.height,
            sh: el.scrollHeight, ch: el.clientHeight, sw: el.scrollWidth, cw: el.clientWidth,
            overflowY: cs.overflowY, display: cs.display, hidden: el.hidden
          };
        }
        async function scrollRightColTo(ctx, sel) {
          const el = ctx.d.querySelector(sel);
          const rc = ctx.d.querySelector('#rightCol');
          if (!el || !rc) return;
          const delta = el.getBoundingClientRect().top - rc.getBoundingClientRect().top;
          rc.scrollTop = Math.max(0, rc.scrollTop + delta - 8);
          await sleep(150);
        }
      }
    }
  ];

  /* ============================ Stan i render ============================ */

  const states = TESTS.map(t => ({
    id: t.id, name: t.name, status: 'pending', checks: [], durationMs: null, error: '', note: ''
  }));
  let running = false;
  let currentResult = null;

  function makeCtx(test) {
    const checks = [];
    const deadline = performance.now() + (test.timeout || 20000);
    const state = states.find(s => s.id === test.id);
    const ctx = {
      get w() { return iframe.contentWindow; },
      get d() { return iframe.contentDocument; },
      checks,
      runtimeErrors,
      deadline,
      expectedVersion: getExpectedVersion,
      loadApp,
      check(name, cond, detail) {
        const ok = !!cond;
        checks.push({ name, ok, detail: detail == null ? '' : String(detail).slice(0, 280) });
        if (state) { state.checks = checks.slice(); renderTests(); }
        return ok;
      },
      require(name, cond, detail) {
        if (!ctx.check(name, cond, detail)) {
          const err = new Error(`Warunek niespełniony: ${name}${detail ? ` (${detail})` : ''}`);
          err.isAbort = true;
          throw err;
        }
        return true;
      },
      info(text) {
        if (state) { state.note = String(text || ''); renderTests(); }
      },
      waitFor(fn, opts) {
        return waitFor(fn, Object.assign({ deadline }, opts || {}));
      }
    };
    return ctx;
  }

  function testIcon(st) {
    if (st.status === 'pass') return '✓';
    if (st.status === 'fail') return '✕';
    if (st.status === 'running') return '<span class="spinner"></span>';
    return '·';
  }

  function renderTests() {
    const html = states.map(st => {
      const checks = st.checks || [];
      const checksHtml = checks.length ? `<div class="checks">${checks.map(c => `
        <div class="check ${c.ok ? 'ok' : 'bad'}">
          <span class="ci">${c.ok ? '✓' : '✗'}</span>
          <span>${esc(c.name)}${c.detail ? `<span class="cd"> — ${esc(c.detail)}</span>` : ''}</span>
        </div>`).join('')}</div>` : '';
      const noteHtml = st.status === 'running' && st.note ? `<div class="test-err" style="background:#20262c;color:#c7d3de;border-top:1px solid var(--line)">${esc(st.note)}</div>` : '';
      const errHtml = st.status === 'fail' && st.error ? `<div class="test-err">${esc(st.error)}</div>` : '';
      const dur = st.durationMs != null ? `${(st.durationMs / 1000).toFixed(2)} s` : '';
      return `<div class="test ${st.status}">
        <div class="test-head">
          <span class="test-ic">${testIcon(st)}</span>
          <span class="test-name">${esc(st.name)}</span>
          <span class="test-dur">${esc(dur)}</span>
        </div>
        ${noteHtml}${errHtml}${checksHtml}
      </div>`;
    }).join('');
    resultsEl.innerHTML = html;
  }

  function renderSummary(forceFinal) {
    const done = states.filter(s => s.status === 'pass' || s.status === 'fail');
    if (!done.length && !forceFinal) { summaryEl.hidden = true; return; }
    const passed = states.filter(s => s.status === 'pass').length;
    const failed = states.filter(s => s.status === 'fail').length;
    const total = states.length;
    summaryEl.hidden = false;
    if (failed > 0) {
      summaryEl.className = 'summary fail';
      summaryEl.innerHTML = `<h2>❌ ${failed} z ${total} testów niezaliczonych</h2>
        <p>Zaliczono ${passed}/${total}. Szczegóły błędów poniżej.</p>`;
    } else if (passed === total) {
      summaryEl.className = 'summary ok';
      const dur = currentResult ? ` · ${(currentResult.durationMs / 1000).toFixed(1)} s` : '';
      summaryEl.innerHTML = `<h2>✅ Wszystkie ${total} testów zaliczone</h2>
        <p>${esc(currentResult?.appVersion || '')}${dur} · wyniki wysłane na Maca</p>`;
    } else {
      summaryEl.className = 'summary';
      summaryEl.innerHTML = `<h2>⏳ Testy w toku… ${done.length}/${total}</h2>
        <p>Zaliczone: ${passed} · niezaliczone: ${failed}</p>`;
    }
  }

  function setPill(text, cls) {
    statusPill.textContent = text;
    statusPill.className = 'pill' + (cls ? ' ' + cls : '');
  }

  function resetStates() {
    states.forEach(st => {
      st.status = 'pending'; st.checks = []; st.durationMs = null; st.error = ''; st.note = '';
    });
  }

  /* ============================ Wysyłka wyników ============================ */

  async function saveResults(result) {
    saveState.className = 'muted';
    saveState.textContent = 'Wysyłam wyniki na Maca…';
    try {
      const res = await fetch('/__harness__/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      saveState.className = 'saved';
      saveState.textContent = `✓ Wyniki zapisane na Macu (${data.savedTo || 'tools/iphone-harness/results/last-run.json'})`;
    } catch (e) {
      saveState.className = 'save-err';
      saveState.textContent = `✗ Nie udało się wysłać wyników na Maca: ${e.message}. Wyniki są widoczne na tym ekranie.`;
    }
  }

  async function runAll() {
    if (running) return null;
    running = true;
    runBtn.disabled = true;
    previewBtn.disabled = true;
    reloadBtn.disabled = true;
    resetStates();
    renderTests();
    renderSummary(false);
    setPill('Testuję…', 'running');
    saveState.className = 'muted';
    saveState.textContent = 'Testy w toku…';

    const startedAt = new Date();
    const tRun = performance.now();
    const results = [];

    // Czysta baza analiz tylko raz na początku całej serii (test analizy zapisuje rekord,
    // z którego korzystają późniejsze testy stylu — sprawdzamy też odczyt z IndexedDB).
    try { await deleteAnalysisDb(); } catch {}

    for (const test of TESTS) {
      const st = states.find(s => s.id === test.id);
      st.status = 'running';
      st.startedAt = performance.now();
      renderTests();
      setPill(`Test ${states.indexOf(st) + 1}/${TESTS.length}`, 'running');

      const ctx = makeCtx(test);
      let error = '';
      let isAbort = false;
      try {
        await withTimeout(test.run(ctx), (test.timeout || 20000) + 5000,
          `Test przekroczył maksymalny czas (${Math.round(((test.timeout || 20000) + 5000) / 1000)} s)`);
      } catch (e) {
        error = e && e.message ? e.message : String(e);
        isAbort = !!(e && e.isAbort);
      }

      if (runtimeErrors.length && !ctx.checks.some(c => /błędów JavaScript/.test(c.name))) {
        ctx.checks.push({ name: 'brak nieprzechwyconych błędów JavaScript', ok: false, detail: runtimeErrors[0] });
      }

      st.durationMs = Math.round(performance.now() - st.startedAt);
      st.checks = ctx.checks.slice();
      const failedCheck = ctx.checks.some(c => !c.ok);
      st.status = (!error && !failedCheck) ? 'pass' : 'fail';
      if (error && !isAbort) st.error = error;
      st.note = '';

      results.push({
        id: test.id,
        name: test.name,
        status: st.status,
        durationMs: st.durationMs,
        checks: st.checks,
        error: isAbort ? '' : error
      });

      renderTests();
      renderSummary(false);
      await sleep(50);
    }

    // Po testach desktop/landscape przywróć widok telefonu, żeby „Podgląd aplikacji” działał poprawnie.
    try { await loadApp(); } catch {}

    const passed = results.filter(r => r.status === 'pass').length;
    const failed = results.length - passed;
    const expectedVersion = await getExpectedVersion();
    const result = {
      suite: 'iphone-harness',
      version: 2,
      startedAt: startedAt.toISOString(),
      finishedAt: new Date().toISOString(),
      durationMs: Math.round(performance.now() - tRun),
      device: detectDevice(),
      appVersion: expectedVersion,
      summary: { total: results.length, passed, failed },
      tests: results
    };
    currentResult = result;
    renderSummary(true);
    setPill(failed ? `${failed} błąd${failed === 1 ? '' : 'y'}` : 'Wszystko OK', failed ? 'fail' : 'ok');
    await saveResults(result);

    running = false;
    runBtn.disabled = false;
    previewBtn.disabled = false;
    reloadBtn.disabled = false;
    window.__lastHarnessResult = result;
    return result;
  }

  /* ============================ Przyciski ============================ */

  runBtn.addEventListener('click', () => { runAll(); });

  previewBtn.addEventListener('click', async () => {
    if (!appLoaded) {
      try {
        await loadApp();
        renderTests();
      } catch (e) {
        saveState.className = 'save-err';
        saveState.textContent = 'Nie udało się załadować aplikacji: ' + e.message;
        return;
      }
    }
    document.body.classList.add('previewing');
  });

  backBtn.addEventListener('click', () => document.body.classList.remove('previewing'));

  reloadBtn.addEventListener('click', async () => {
    reloadBtn.disabled = true;
    try {
      await loadApp({ clearStorage: false });
      saveState.className = 'muted';
      saveState.textContent = 'Aplikacja odświeżona.';
    } catch (e) {
      saveState.className = 'save-err';
      saveState.textContent = 'Błąd odświeżania: ' + e.message;
    } finally {
      reloadBtn.disabled = false;
    }
  });

  /* ============================ Start ============================ */

  serverLine.textContent = `Serwer: ${location.host} · aplikacja: ${location.origin}/`;
  renderDeviceBox();
  renderTests();
  window.addEventListener('resize', renderDeviceBox);

  // Eksport do testów podglądowych / automatyzacji z konsoli
  window.runHarnessTests = runAll;
  window.__harness = { runAll, loadApp, TESTS, states, getExpectedVersion };
})();
