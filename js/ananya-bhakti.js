/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — Ananya Bhakti & Complete Sadhana Engine
 * Native, offline-first devotional engine integrated inside Shriradhakrishna Sadhana:
 * - Divya Chakra (2-9 layers, default 7, CW/CCW), 108-bead Mala, Tap Ripple (84px, 50-180%)
 * - Daily Rollover, Wake Lock, Haptics, Offline Web Audio Naad Engine (18-bar visualizer)
 * - Likhit Naam Meditation & Darshan Frame (960px JPEG 0.82 -> IndexedDB)
 * - 26 Padma Purana Ekadashi Kathas + Pure Vaishnava Parana + 5-Level Vrat Log
 * - Deity Selector (9 presets, Default Ananya Bhakti — Shriradhakrishna)
 * - 1-Tap Offline Download from shriradhakrishna-sanskrit-vangmay (adhyatma-shastra) + Dedup
 */

(function (root) {
  'use strict';

  const VANGMAY_JSDELIVR = 'https://cdn.jsdelivr.net/gh/shriradhakrishnasharnam-informatics/shriradhakrishna-sanskrit-vangmay@main/';
  const VANGMAY_RAW = 'https://raw.githubusercontent.com/shriradhakrishnasharnam-informatics/shriradhakrishna-sanskrit-vangmay/main/';
  const TREASURY_URL = './data/bhakti-treasury.json?v=7.1.0';
  const STOTRA_FILES = [
    { id: 'stotra_part1', path: 'adhyatma-shastra/shriradhakrishna-stotra-sangrah-part1.json', label: 'स्तोत्र-संग्रह भाग १ (Stotra Sangrah Part 1)', sizeMB: 23.1 },
    { id: 'stotra_part2', path: 'adhyatma-shastra/shriradhakrishna-stotra-sangrah-part2.json', label: 'स्तोत्र-संग्रह भाग २ (Stotra Sangrah Part 2)', sizeMB: 22.3 }
  ];

  const LS_STATE = 'srk_sadhana_ananya_state';
  const LS_STATE_LEGACY = 'srk_v30_sadhana_state';
  const LS_RIPPLE = 'srk_ripple_scale';
  const LS_EK_LOG = 'srk_ekadashi_vrat_log';

  const DEITIES = [
    { id: 'shriradhakrishna', hi: 'श्रीराधाकृष्ण (अनन्य भक्ति)', en: 'Shriradhakrishna (Default)', naam: 'श्रीराधाकृष्ण शरणम्', iconKey: 'sadhana' },
    { id: 'ram_vishnu',       hi: 'श्रीराम / श्रीविष्णु / नारायण', en: 'Shri Rama / Vishnu / Narayana', naam: 'ॐ नमो भगवते वासुदेवाय', iconKey: 'star' },
    { id: 'shiva',            hi: 'भगवान शिव (महादेव)', en: 'Bhagawan Shiva (Mahadeva)', naam: 'ॐ नमः शिवाय', iconKey: 'rashifal' },
    { id: 'devi',             hi: 'माँ दुर्गा / शक्ति / लक्ष्मी / सरस्वती', en: 'Maa Durga / Shakti / Lakshmi / Saraswati', naam: 'ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे', iconKey: 'utsav' },
    { id: 'ganesh',           hi: 'श्री गणेश', en: 'Shri Ganesha', naam: 'ॐ गं गणपतये नमः', iconKey: 'festivals' },
    { id: 'hanuman',          hi: 'श्री हनुमान', en: 'Shri Hanuman', naam: 'श्रीराम जय राम जय जय राम', iconKey: 'shield' },
    { id: 'surya',            hi: 'सूर्य / नवग्रह', en: 'Surya / Navagraha', naam: 'ॐ घृणि सूर्याय नमः', iconKey: 'deepPanchang' },
    { id: 'all',              hi: 'वैदिक एवं सर्वदेवता', en: 'Vedic & All Deities', naam: 'ॐ तत् सत्', iconKey: 'jyotish' },
    { id: 'custom',           hi: 'कस्टम इष्ट / नाम', en: 'Custom Ishta / Naam', naam: 'श्रीराधाकृष्ण', iconKey: 'myTithi' }
  ];

  const EKADASHI_LEVELS = [
    { id: 'nirjala', hi: 'निर्जला', en: 'Nirjala (No Water)' },
    { id: 'jal',     hi: 'केवल जल', en: 'Water Only' },
    { id: 'phalahar', hi: 'फलाहार', en: 'Phalahar (Fruits)' },
    { id: 'nakta',   hi: 'नक्त-व्रत', en: 'Nakta (One Night Meal)' },
    { id: 'ekabhukta', hi: 'एकभुक्त', en: 'Ekabhukta (One Day Meal)' }
  ];

  const DEFAULT_STATE = {
    activeSub: 'mala', // mala | lekhan | darshan | naad | puja | ekadashi | treasury | offline
    deityId: 'shriradhakrishna',
    customNaam: 'श्रीराधाकृष्ण शरणम्',
    todayCount: 0,
    totalCount: 0,
    dailyGoal: 1080,
    lastDateIso: '',
    chakraLayers: 7,
    chakraDir: 'cw', // cw | ccw
    rippleScale: 100,
    haptic: true,
    sound: true,
    lekhanLines: 12,
    lekhanToday: 0,
    lekhanTotal: 0,
    timerMinutes: 15,
    timerSecLeft: 900,
    timerRunning: false,
    naadPlaying: false,
    readerLang: 'hi', // hi | en | sa
    treasuryCat: 'all', // all | pratah | stotra | kavach | chalisa | aarti | pujan
    treasurySubcat: 'all', // all | ashtakam | naam | gita_bhagavat | prakirna
    treasuryId: 'krishnapremamayi',
    treasuryQuery: '',
    treasuryFontPx: 19,
    pujaDone: [],
    pujaFruit: 'mango',
    diyaLit: false,
    downloadProgress: { active: false, done: 0, total: 2, label: '', mb: 0, error: '' }
  };

  let state = loadState();
  let audioCtx = null;
  let naadNodes = null;
  let timerInterval = null;
  let wakeLock = null;
  let sangrahCache = null;
  let treasuryCache = null;
  let treasuryPromise = null;
  let searchDebounceTimer = null;

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function loadState() {
    try {
      const raw = root.localStorage.getItem(LS_STATE) || root.localStorage.getItem(LS_STATE_LEGACY);
      const parsed = raw ? JSON.parse(raw) : {};
      const st = { ...DEFAULT_STATE, ...parsed };
      const rScale = parseInt(root.localStorage.getItem(LS_RIPPLE) || st.rippleScale, 10);
      st.rippleScale = clampRippleScale(rScale);
      st.chakraLayers = clampChakraLayers(st.chakraLayers);
      return checkDailyRollover(st);
    } catch (_) {
      return { ...DEFAULT_STATE, lastDateIso: todayIso() };
    }
  }

  function saveState() {
    try {
      root.localStorage.setItem(LS_STATE, JSON.stringify({ ...state, timerRunning: false, naadPlaying: false, downloadProgress: DEFAULT_STATE.downloadProgress }));
      root.localStorage.setItem(LS_RIPPLE, String(state.rippleScale));
    } catch (_) {}
  }

  function clampChakraLayers(v) {
    const n = parseInt(v, 10);
    return Math.max(2, Math.min(9, isNaN(n) ? 7 : n));
  }
  function clampRippleScale(v) {
    const n = parseInt(v, 10);
    return Math.max(50, Math.min(180, isNaN(n) ? 100 : n));
  }
  function checkDailyRollover(st) {
    const today = todayIso();
    if (st.lastDateIso && st.lastDateIso !== today) {
      st.todayCount = 0;
      st.lekhanToday = 0;
    }
    st.lastDateIso = today;
    return st;
  }

  function applyRippleScale(pct) {
    state.rippleScale = clampRippleScale(pct);
    if (root.document && root.document.documentElement) {
      root.document.documentElement.style.setProperty('--ripple-size', `${Math.round((84 * state.rippleScale) / 100)}px`);
    }
    saveState();
  }

  function setChakraLayers(n) { state.chakraLayers = clampChakraLayers(n); saveState(); }
  function setChakraDir(dir) { state.chakraDir = dir === 'ccw' ? 'ccw' : 'cw'; saveState(); }
  function applyLekhanLinesUI(n) { state.lekhanLines = Math.max(4, Math.min(54, parseInt(n, 10) || 12)); saveState(); }

  // Devanagari deduplication fingerprint helpers
  function normalizeDevaFingerprint(str) {
    return String(str || '')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/[॥।,.;:!?()[\]{}"'`\-–—\s\d०-९]+/g, '')
      .toLowerCase();
  }

  function buildExistingStotraDedupIndex(items) {
    const titleSet = new Set();
    const bodyPrefixSet = new Set();
    (items || []).forEach((it) => {
      const t = normalizeDevaFingerprint(it.title || (it.hi && it.hi.title) || '');
      const b = normalizeDevaFingerprint(Array.isArray(it.verses) ? it.verses.join('') : (it.body || (it.hi && it.hi.body) || '')).slice(0, 120);
      if (t) titleSet.add(t);
      if (b.length >= 24) bodyPrefixSet.add(b);
    });
    return { titleSet, bodyPrefixSet };
  }

  function isDuplicateStotraCandidate(candidate, index) {
    if (!candidate || !index) return false;
    const t = normalizeDevaFingerprint(candidate.title || (candidate.hi && candidate.hi.title) || '');
    const b = normalizeDevaFingerprint(Array.isArray(candidate.verses) ? candidate.verses.join('') : (candidate.body || '')).slice(0, 120);
    if (t && index.titleSet.has(t)) return true;
    if (b.length >= 24 && index.bodyPrefixSet.has(b)) return true;
    return false;
  }

  // Vaishnava Parana formatter (localized DD-MM-YYYY (Weekday))
  const WEEKDAYS = {
    hi: ['रविवार','सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार'],
    en: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
    sa: ['रविवासरः','सोमवासरः','मङ्गलवासरः','बुधवासरः','गुरुवासरः','शुक्रवासरः','शनिवासरः']
  };
  function formatLocalizedParanaDate(dateObj, lang) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    const wd = (WEEKDAYS[lang] || WEEKDAYS.hi)[d.getDay()];
    return lang === 'en' ? `${yyyy}-${mm}-${dd} (${wd})` : `${dd}-${mm}-${yyyy} (${wd})`;
  }

  // Pure Vaishnava Parana window (excluding Hari Vasara = first 1/4 of Dwadashi & avoiding Madhyahna)
  function computeVaishnavaParana(dwadashiStartMs, dwadashiEndMs, nextSunriseMs, nextSunsetMs, lang) {
    const dur = Math.max(0, dwadashiEndMs - dwadashiStartMs);
    const hariVasaraEnd = dwadashiStartMs + dur * 0.25;
    const paranaStart = Math.max(nextSunriseMs, hariVasaraEnd);
    const madhyahnaStart = nextSunriseMs + (nextSunsetMs - nextSunriseMs) * 0.4;
    const paranaEnd = Math.min(dwadashiEndMs, madhyahnaStart);
    return {
      dateLabel: formatLocalizedParanaDate(new Date(nextSunriseMs), lang),
      hariVasaraEndMs: hariVasaraEnd,
      startMs: paranaStart,
      endMs: Math.max(paranaStart + 15 * 60000, paranaEnd),
      note: lang === 'en'
        ? 'Excluding Hari Vasara (first 1/4 of Dwadashi) and Madhyahna'
        : 'हरि वासर (द्वादशी प्रथम चरण) व मध्याह्न छोड़कर शुद्ध वैष्णव पारण समय'
    };
  }

  // Verbatim stanza formatter preserving original Devanagari (never auto-translates)
  function formatSangrahOriginalHTML(bodyText) {
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return String(bodyText || '').split(/\n\s*\n/).map((blk) => {
      const t = blk.trim();
      if (!t) return '';
      if (/^[॥#]/.test(t) && t.length < 90) return `<div class="ab-kavya-hdr">${esc(t)}</div>`;
      return `<p style="margin:0 0 0.7rem;">${esc(t).replace(/\n/g, '<br>')}</p>`;
    }).join('');
  }

  // IndexedDB helpers for SRK_Sangrah_DB & SRK_Images_DB
  function openIDB(name, store) {
    return new Promise((resolve, reject) => {
      if (!root.indexedDB) { reject(new Error('IndexedDB unavailable')); return; }
      const req = root.indexedDB.open(name, 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(store)) req.result.createObjectStore(store, { keyPath: 'id' }); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function idbPut(name, store, obj) {
    const db = await openIDB(name, store);
    return new Promise((res, rej) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(obj);
      tx.oncomplete = () => res(true);
      tx.onerror = () => rej(tx.error);
    });
  }
  async function idbGet(name, store, id) {
    try {
      const db = await openIDB(name, store);
      return new Promise((res) => {
        const tx = db.transaction(store, 'readonly');
        const r = tx.objectStore(store).get(id);
        r.onsuccess = () => res(r.result || null);
        r.onerror = () => res(null);
      });
    } catch (_) { return null; }
  }

  // Lazy-load Bhakti Treasury JSON on first demand (cached in memory + IndexedDB v2 with schema check)
  async function ensureTreasuryLoaded() {
    if (treasuryCache && treasuryCache.STOTRAS && Object.keys(treasuryCache.STOTRAS).length >= 50) return treasuryCache;
    if (root.SP && root.SP.BhaktiTreasury) {
      treasuryCache = root.SP.BhaktiTreasury;
      return treasuryCache;
    }
    if (treasuryPromise) return treasuryPromise;
    treasuryPromise = (async () => {
      try {
        const cached = await idbGet('SRK_Sangrah_DB', 'packs', 'builtin_bhakti_treasury_v2');
        if (cached && cached.data && cached.data.STOTRAS && Object.keys(cached.data.STOTRAS).length >= 50 && Array.isArray(cached.data.PUJA_UPACHARAS)) {
          treasuryCache = cached.data;
          return treasuryCache;
        }
      } catch (_) {}
      try {
        if (typeof fetch === 'function') {
          const resp = await fetch(TREASURY_URL);
          if (resp && resp.ok) {
            const json = await resp.json();
            if (json && json.STOTRAS && Object.keys(json.STOTRAS).length > 0) {
              treasuryCache = json;
              idbPut('SRK_Sangrah_DB', 'packs', { id: 'builtin_bhakti_treasury_v2', data: json, savedAt: Date.now() }).catch(() => {});
              return treasuryCache;
            }
          }
        }
      } catch (_) {}
      return { EKADASHI_KATHAS: {}, STOTRAS: {}, PUJA_UPACHARAS: [], MANTRAS: [], GRAHAN_RULES: [], TYAG_RULES: [] };
    })().finally(() => { treasuryPromise = null; });
    return treasuryPromise;
  }

  // 1-Tap Offline Downloader for shriradhakrishna-sanskrit-vangmay adhyatma-shastra stotras
  async function downloadVangmayStotras(onProgress) {
    state.downloadProgress = { active: true, done: 0, total: STOTRA_FILES.length, label: 'प्रारम्भ...', mb: 0, error: '' };
    if (onProgress) onProgress(state.downloadProgress);
    const treasury = (await ensureTreasuryLoaded()).STOTRAS || {};
    const builtInList = Object.values(treasury).map((v) => ({ title: v.hi && v.hi.title, body: v.hi && v.hi.body }));
    const dedup = buildExistingStotraDedupIndex(builtInList);
    let totalAdded = 0;

    for (let i = 0; i < STOTRA_FILES.length; i++) {
      const f = STOTRA_FILES[i];
      state.downloadProgress.label = f.label;
      if (onProgress) onProgress({ ...state.downloadProgress });
      let json = null;
      for (const base of [VANGMAY_JSDELIVR, VANGMAY_RAW]) {
        try {
          const resp = await fetch(`${base}${f.path}`);
          if (resp.ok) { json = await resp.json(); break; }
        } catch (_) {}
      }
      if (!json || !Array.isArray(json.stotras)) {
        state.downloadProgress.error = `Could not fetch ${f.id}`;
        continue;
      }
      const kept = [];
      for (const s of json.stotras) {
        if (!isDuplicateStotraCandidate(s, dedup)) {
          kept.push(s);
          dedup.titleSet.add(normalizeDevaFingerprint(s.title));
        }
      }
      totalAdded += kept.length;
      await idbPut('SRK_Sangrah_DB', 'packs', { id: f.id, count: kept.length, stotras: kept, savedAt: Date.now() });
      state.downloadProgress.done = i + 1;
      state.downloadProgress.mb += f.sizeMB;
      if (onProgress) onProgress({ ...state.downloadProgress });
    }
    sangrahCache = null;
    state.downloadProgress.active = false;
    state.downloadProgress.label = `पूर्ण! ${totalAdded} नए स्तोत्र ऑफ़लाइन सहेजे गए`;
    if (onProgress) onProgress({ ...state.downloadProgress });
    return { added: totalAdded };
  }

  async function loadDownloadedSangrah() {
    if (sangrahCache) return sangrahCache;
    const merged = [];
    for (const f of STOTRA_FILES) {
      const pack = await idbGet('SRK_Sangrah_DB', 'packs', f.id);
      if (pack && Array.isArray(pack.stotras)) merged.push(...pack.stotras);
    }
    sangrahCache = merged;
    return merged;
  }

  // Web Audio API Naad & Temple Bell (100% offline, zero external MP3!)
  function getAudioCtx() {
    if (!audioCtx && (root.AudioContext || root.webkitAudioContext)) {
      const AC = root.AudioContext || root.webkitAudioContext;
      audioCtx = new AC();
    }
    return audioCtx;
  }
  function playBell() {
    if (!state.sound) return;
    try {
      const ctx = getAudioCtx(); if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.2);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 2.3);
    } catch (_) {}
  }
  function toggleMasterAudio() {
    const ctx = getAudioCtx();
    if (!ctx) return false;
    if (state.naadPlaying && naadNodes) {
      naadNodes.forEach((n) => { try { n.stop(); } catch (_) {} });
      naadNodes = null;
      state.naadPlaying = false;
      return false;
    }
    if (ctx.state === 'suspended') ctx.resume();
    // Synthesized Tanpura drone (Sa-Pa-Sa: 130.8, 196.0, 261.6 Hz)
    const freqs = [130.81, 196.0, 261.63];
    const master = ctx.createGain();
    master.gain.value = 0.045;
    master.connect(ctx.destination);
    naadNodes = freqs.map((f) => {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = f;
      o.connect(master);
      o.start();
      return o;
    });
    state.naadPlaying = true;
    return true;
  }

  async function requestWakeLock() {
    try {
      if (root.navigator && root.navigator.wakeLock && !wakeLock) {
        wakeLock = await root.navigator.wakeLock.request('screen');
      }
    } catch (_) {}
  }

  // Divya Chakra SVG renderer (2-9 concentric sacred lotus/geometric layers)
  function renderDivyaChakraSVG() {
    const layers = clampChakraLayers(state.chakraLayers);
    let rings = '';
    for (let i = 0; i < layers; i++) {
      const r = 38 + i * (74 / Math.max(1, layers - 1));
      const petals = 8 + i * 2;
      const cls = ((i % 2 === 0) === (state.chakraDir === 'cw')) ? 'ab-chakra-ring-cw' : 'ab-chakra-ring-ccw';
      const dur = 36 + i * 9;
      let dots = '';
      for (let p = 0; p < petals; p++) {
        const a = (p * 2 * Math.PI) / petals;
        const cx = 120 + Math.cos(a) * r;
        const cy = 120 + Math.sin(a) * r;
        dots += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${i % 2 === 0 ? 3.2 : 2.1}" fill="${i % 2 === 0 ? '#E09F1F' : 'var(--accent)'}" fill-opacity="0.72"/>`;
      }
      rings += `<g class="${cls}" style="--spin-dur:${dur}s;"><circle cx="120" cy="120" r="${r.toFixed(1)}" fill="none" stroke="${i % 2 === 0 ? 'var(--gold-ring, #E09F1F)' : 'var(--accent)'}" stroke-opacity="0.35" stroke-width="1.2"/>${dots}</g>`;
    }
    return `<svg viewBox="0 0 240 240" class="ab-chakra-svg" role="img" aria-label="Divya Chakra">${rings}</svg>`;
  }

  function icon(k, s) { return root.SP && root.SP.Icons ? root.SP.Icons.inlineSVG(k, s || 16) : ''; }
  function badge(k, s) { return root.SP && root.SP.Icons ? root.SP.Icons.badgeSVG(k, s || 38) : ''; }
  function esc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function stopTimers() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    state.timerRunning = false;
    if (searchDebounceTimer) { clearTimeout(searchDebounceTimer); searchDebounceTimer = null; }
  }

  function renderEkadashiBlocksHTML(info) {
    if (!info) return '';
    if (Array.isArray(info.blocks) && info.blocks.length > 0) {
      return info.blocks.map((blk) => {
        if (!blk || !blk.text) return '';
        if (blk.type === 'stuti' || blk.type === 'verse') {
          return `<div class="ab-stuti-box">${esc(blk.text)}</div>`;
        }
        if (blk.type === 'h' || blk.type === 'heading') {
          return `<div class="ab-kavya-hdr">${esc(blk.text)}</div>`;
        }
        return `<p class="ab-ek-p">${esc(blk.text).replace(/\n/g, '<br>')}</p>`;
      }).join('');
    }
    const pKeys = Object.keys(info)
      .filter((k) => /^p\d+$/.test(k) && typeof info[k] === 'string' && info[k].trim())
      .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
    if (pKeys.length > 0) {
      return pKeys.map((k) => `<p class="ab-ek-p">${esc(info[k]).replace(/\n/g, '<br>')}</p>`).join('');
    }
    if (info.katha || info.summary) {
      return formatSangrahOriginalHTML(info.katha || info.summary);
    }
    return '';
  }

  function renderUI(container, opts) {
    if (!container) return;
    if (opts && opts.sub) state.activeSub = opts.sub;
    const embedded = Boolean(opts && opts.embedded);
    const deity = DEITIES.find((d) => d.id === state.deityId) || DEITIES[0];
    const activeNaam = state.deityId === 'custom' ? state.customNaam : deity.naam;
    const malas = Math.floor(state.todayCount / 108);
    const beads = state.todayCount % 108;
    const rLang = state.readerLang || 'hi';
    const needsTreasury = state.activeSub === 'ekadashi' || state.activeSub === 'treasury' || state.activeSub === 'puja';
    const treasury = (treasuryCache && treasuryCache.STOTRAS && Object.keys(treasuryCache.STOTRAS).length >= 50)
      ? treasuryCache
      : ((root.SP && root.SP.BhaktiTreasury) || null);

    if (needsTreasury && !treasury) {
      container.innerHTML = `<div class="suite-card" style="text-align:center;padding:1.4rem;"><p style="margin:0;color:var(--text-muted);">स्तोत्र, एकादशी कथाएँ एवं मानस पूजा लोड हो रही हैं…</p></div>`;
      ensureTreasuryLoaded().then(() => {
        if (container.isConnected !== false) renderUI(container, opts);
      });
      return;
    }
    const safeTreasury = treasury || { EKADASHI_KATHAS: {}, STOTRAS: {}, PUJA_UPACHARAS: [], PUJA_FRUITS: [], MANTRAS: [], GRAHAN_RULES: [], TYAG_RULES: [] };

    const tabs = [
      ['mala', 'माला व दिव्य चक्र'],
      ['treasury', 'स्तोत्र, आरती, चालीसा व पूजन (55)'],
      ['ekadashi', '२६ एकादशी कथा व नियम'],
      ['puja', 'मानस पूजा (१२ उपचार)'],
      ['lekhan', 'लिखित नाम'],
      ['darshan', 'दिव्य दर्शन'],
      ['naad', 'ध्यान व नाद'],
      ['offline', '१-टैप डाउनलोड']
    ];

    let body = '';
    if (state.activeSub === 'mala') {
      const mantras = Array.isArray(safeTreasury.MANTRAS) ? safeTreasury.MANTRAS : [];
      body = `
        <div class="suite-card" style="padding:0.75rem;">
          <div class="ab-deity-grid">
            ${DEITIES.map((d) => `<button type="button" class="suite-chip ${state.deityId === d.id ? 'active' : ''}" data-ab-deity="${d.id}">${icon(d.iconKey, 15)} ${esc(d.hi)}</button>`).join('')}
          </div>
          ${state.deityId === 'custom' ? `<div class="suite-form-row" style="margin-top:0.6rem;"><label style="flex:1;">कस्टम नाम<input id="abCustomNaam" value="${esc(state.customNaam)}"></label></div>` : ''}
          ${mantras.length ? `<div style="margin-top:0.65rem;display:flex;flex-wrap:wrap;gap:0.4rem;">${mantras.map((m) => `<span class="badge" style="padding:0.25rem 0.6rem;font-size:0.82rem;">${esc(m.dev || m.hi || m.text || m)}</span>`).join('')}</div>` : ''}
        </div>
        <div class="ab-stage" id="abTapStage" role="button" tabindex="0" aria-label="Tap to count Naam Jaap">
          <div class="ab-chakra-wrap">${renderDivyaChakraSVG()}<div class="ab-chakra-center"><div class="ab-count-big">${state.todayCount}</div><div class="ab-naam-pill">${esc(activeNaam)}</div><small style="color:var(--text-muted);">${malas} माला • ${beads}/108</small></div></div>
        </div>
        <div class="suite-card" style="margin-top:0.8rem;">
          <div class="suite-form-row">
            <label>दिव्य चक्र परतें (2–9): <strong>${state.chakraLayers}</strong><input type="range" id="abChakraLayers" min="2" max="9" value="${state.chakraLayers}"></label>
            <button type="button" class="suite-chip ${state.chakraDir === 'cw' ? 'active' : ''}" data-ab-dir="cw">CW</button>
            <button type="button" class="suite-chip ${state.chakraDir === 'ccw' ? 'active' : ''}" data-ab-dir="ccw">CCW</button>
            <label>स्पर्श तरंग आकार (${state.rippleScale}%):<input type="range" id="abRippleRng" min="50" max="180" value="${state.rippleScale}"></label>
            <button type="button" class="suite-chip" data-ab-ripple="70">छोटा 70%</button>
            <button type="button" class="suite-chip" data-ab-ripple="100">मूल 100%</button>
            <button type="button" class="suite-chip" data-ab-ripple="135">बड़ा 135%</button>
            <button type="button" class="suite-chip" id="abUndoBtn">-1</button>
          </div>
          <small style="color:var(--text-muted);">आज: ${state.todayCount} / लक्ष्य ${state.dailyGoal} • कुल आजीवन जप: ${state.totalCount}</small>
        </div>`;
    } else if (state.activeSub === 'puja') {
      const upacharas = Array.isArray(safeTreasury.PUJA_UPACHARAS) ? safeTreasury.PUJA_UPACHARAS : [];
      const fruits = Array.isArray(safeTreasury.PUJA_FRUITS) ? safeTreasury.PUJA_FRUITS : [];
      const doneSet = new Set(Array.isArray(state.pujaDone) ? state.pujaDone : []);
      const diyaSvgs = safeTreasury.DIYA_SVGS || { unlit: '', lit: '' };
      const mantras = Array.isArray(safeTreasury.MANTRAS) ? safeTreasury.MANTRAS : [];
      body = `
        <div class="suite-card">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.6rem;">
            <div>
              <h3 style="margin:0;">श्रीराधाकृष्ण मानस पूजा (${doneSet.size}/${upacharas.length} अर्पित)</h3>
              <small style="color:var(--text-muted);">प्रत्येक उपचार को स्पर्श कर भावपूर्वक अर्पण करें</small>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;">
              <button type="button" class="ab-diya-btn ${state.diyaLit ? 'lit' : ''}" id="abDiyaToggleBtn">
                <span style="display:inline-flex;width:22px;height:22px;">${state.diyaLit ? (diyaSvgs.lit || '') : (diyaSvgs.unlit || '')}</span>
                ${state.diyaLit ? 'दीप प्रज्वलित' : 'दीप जलाएँ'}
              </button>
              <button type="button" class="suite-chip" id="abPujaResetBtn">पुनः आरम्भ</button>
            </div>
          </div>
          ${mantras.length ? `<div style="margin-top:0.65rem;padding:0.55rem 0.75rem;border-radius:10px;background:rgba(242,196,90,0.12);font-weight:600;text-align:center;">${esc(mantras[0].dev || mantras[0].hi || mantras[0].text || mantras[0])}</div>` : ''}
          <div class="ab-puja-grid">
            ${upacharas.map((u) => {
              const isDone = doneSet.has(u.id);
              const lbl = u[rLang] || u.hi || u.en || u.id;
              return `<button type="button" class="ab-puja-btn ${isDone ? 'done' : ''}" data-ab-puja="${esc(u.id)}">${u.svg || icon('festivals', 32)}<span>${esc(lbl)}</span></button>`;
            }).join('')}
          </div>
          ${fruits.length ? `<div style="margin-top:0.5rem;">
            <strong style="font-size:0.86rem;">नैवेद्य फल चुनें:</strong>
            <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-top:0.4rem;">
              ${fruits.map((f) => `<button type="button" class="suite-chip ${state.pujaFruit === f.id ? 'active' : ''}" data-ab-fruit="${esc(f.id)}">${esc(f[rLang] || f.hi)}</button>`).join('')}
            </div>
          </div>` : ''}
          <div style="margin-top:0.85rem;display:flex;flex-wrap:wrap;gap:0.45rem;">
            <button type="button" class="suite-chip active" data-ab-open-stotra="pujan_vidhi">${icon('bhakti', 14)} वैदिक श्रीराधाकृष्ण पूजन-विधि खोलें</button>
            <button type="button" class="suite-chip" data-ab-open-stotra="pujan_mahatmya">${icon('star', 14)} श्रीराधाकृष्ण पूजन-माहात्म्य खोलें</button>
            <button type="button" class="suite-chip" data-ab-open-aarti="1">${icon('festivals', 14)} सभी १० आरतियाँ</button>
          </div>
        </div>`;
    } else if (state.activeSub === 'lekhan') {
      const lines = Array.from({ length: Math.min(state.lekhanLines, Math.max(1, state.lekhanToday || 1)) }, (_, i) => `<div class="ab-lekhan-line">${i + 1}. ${esc(activeNaam)}</div>`).join('');
      body = `<div class="suite-card">
        <div class="suite-form-row">
          <button type="button" class="suite-chip active" id="abLekhanAddBtn">${icon('check', 14)} +1 लिखें (${esc(activeNaam)})</button>
          <label>पंक्तियाँ: <input type="number" id="abLekhanLines" min="4" max="54" value="${state.lekhanLines}" style="width:72px;"></label>
          <button type="button" class="suite-chip" id="abLekhanPrintBtn">${icon('print', 14)} PDF प्रिन्ट</button>
        </div>
        <div class="ab-lekhan-lines">${lines}</div>
        <small style="color:var(--text-muted);">आज लिखित: ${state.lekhanToday} • कुल: ${state.lekhanTotal}</small>
      </div>`;
    } else if (state.activeSub === 'darshan') {
      body = `<div class="suite-card" style="text-align:center;">
        <div class="ab-darshan-frame" id="abDarshanFrame">${badge(deity.iconKey, 84)}</div>
        <p style="color:var(--text-muted);">${esc(activeNaam)}</p>
        <input type="file" id="abDarshanUpload" accept="image/*">
        <small style="display:block;margin-top:0.5rem;color:var(--text-muted);">960px JPEG (0.82) संपीड़न सहित लोकल IndexedDB में सुरक्षित रहता है।</small>
      </div>`;
    } else if (state.activeSub === 'naad') {
      const bars = Array.from({ length: 18 }, (_, i) => `<div class="ab-wave-bar" style="animation-delay:${(i * 0.08).toFixed(2)}s;"></div>`).join('');
      const mm = String(Math.floor(state.timerSecLeft / 60)).padStart(2, '0');
      const ss = String(state.timerSecLeft % 60).padStart(2, '0');
      body = `<div class="suite-card" style="text-align:center;">
        <div class="ab-count-big" id="abTimerDisp">${mm}:${ss}</div>
        <div class="ab-wave-bars ${state.naadPlaying ? 'playing' : ''}" id="abWaveBars">${bars}</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;justify-content:center;margin-top:0.6rem;">
          <button type="button" class="suite-chip active" id="abNaadBtn">${state.naadPlaying ? 'नाद रोकें' : 'तानपुरा / ॐ नाद चलाएँ'}</button>
          <button type="button" class="suite-chip" id="abTimerToggleBtn">${state.timerRunning ? 'रोकें' : 'टाइमर शुरू'}</button>
          <button type="button" class="suite-chip" data-ab-min="5">5 मि.</button>
          <button type="button" class="suite-chip" data-ab-min="15">15 मि.</button>
          <button type="button" class="suite-chip" data-ab-min="30">30 मि.</button>
          <button type="button" class="suite-chip" id="abBellBtn">घण्टी बजाएँ</button>
        </div>
      </div>`;
    } else if (state.activeSub === 'ekadashi') {
      const ekList = Object.entries(safeTreasury.EKADASHI_KATHAS || {});
      const ekLog = (() => { try { return JSON.parse(root.localStorage.getItem(LS_EK_LOG) || '{}'); } catch (_) { return {}; } })();
      const grahanRules = Array.isArray(safeTreasury.GRAHAN_RULES) ? safeTreasury.GRAHAN_RULES : [];
      const tyagRules = Array.isArray(safeTreasury.TYAG_RULES) ? safeTreasury.TYAG_RULES : [];
      body = `<div class="suite-card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;">
          <h3 style="margin:0;">२६ एकादशी व्रत स्तर लॉग</h3>
          <div style="display:flex;gap:0.35rem;">
            ${[['hi','हिन्दी'],['en','English'],['sa','संस्कृतम्']].map(([lc, ll]) => `<button type="button" class="suite-chip ${rLang === lc ? 'active' : ''}" data-ab-rlang="${lc}">${ll}</button>`).join('')}
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-top:0.65rem;">${EKADASHI_LEVELS.map((l) => `<button type="button" class="suite-chip ${ekLog.lastLevel === l.id ? 'active' : ''}" data-ab-eklvl="${l.id}">${esc(l[rLang] || l.hi)}</button>`).join('')}</div>
      </div>
      <div class="suite-card">
        <h3>पद्म पुराण — २६ एकादशी महात्म्य एवं सम्पूर्ण कथाएँ (${ekList.length})</h3>
        ${ekList.map(([id, v]) => {
          const info = (v && (v[rLang] || v.hi || v.en)) || {};
          return `<details data-ek-id="${esc(id)}" style="margin-bottom:0.55rem;border:1px solid var(--border);border-radius:10px;padding:0.6rem 0.8rem;"><summary style="cursor:pointer;font-weight:700;">${esc(info.name || id)} — <span style="color:var(--text-muted);font-weight:400;">${esc(info.paksha || '')}</span></summary><div class="ab-ek-body" style="margin-top:0.6rem;"></div></details>`;
        }).join('')}
      </div>
      ${grahanRules.length ? `<details class="suite-card"><summary style="cursor:pointer;font-weight:700;">ग्रहण नियम एवं सूतक विचार (${grahanRules.length})</summary><div style="margin-top:0.5rem;">${grahanRules.map((r) => `<div class="ab-rule-row">${esc(typeof r === 'string' ? r : (r[rLang] || r.hi || r.text || JSON.stringify(r)))}</div>`).join('')}</div></details>` : ''}
      ${tyagRules.length ? `<details class="suite-card" style="margin-top:0.75rem;"><summary style="cursor:pointer;font-weight:700;">व्रत एवं साधना त्याज्य नियम (${tyagRules.length})</summary><div style="margin-top:0.5rem;">${tyagRules.map((r) => `<div class="ab-rule-row">${esc(typeof r === 'string' ? r : (r[rLang] || r.hi || r.text || JSON.stringify(r)))}</div>`).join('')}</div></details>` : ''}`;
    } else if (state.activeSub === 'treasury') {
      const allSt = Object.entries(safeTreasury.STOTRAS || {});
      const catCounts = { all: allSt.length, pratah: 0, stotra: 0, kavach: 0, chalisa: 0, aarti: 0, pujan: 0 };
      const subCounts = { all: 0, ashtakam: 0, naam: 0, gita_bhagavat: 0, prakirna: 0 };
      allSt.forEach(([, v]) => {
        if (catCounts[v.cat] !== undefined) catCounts[v.cat]++;
        if (v.cat === 'stotra') {
          subCounts.all++;
          const sc = v.subcat || 'prakirna';
          subCounts[sc] = (subCounts[sc] || 0) + 1;
        }
      });
      const q = (state.treasuryQuery || '').trim().toLowerCase();
      const filtered = allSt.filter(([k, v]) => {
        if (state.treasuryCat !== 'all' && v.cat !== state.treasuryCat) return false;
        if (state.treasuryCat === 'stotra' && state.treasurySubcat !== 'all' && (v.subcat || 'prakirna') !== state.treasurySubcat) return false;
        if (!q) return true;
        const t = `${(v.hi && v.hi.title) || ''} ${(v.en && v.en.title) || ''} ${(v.sa && v.sa.title) || ''} ${k}`.toLowerCase();
        return t.includes(q);
      });
      const curPair = filtered.find(([k]) => k === state.treasuryId) || filtered[0] || null;
      const curKey = curPair ? curPair[0] : null;
      const cur = curPair ? curPair[1] : null;
      const curEdition = cur ? (cur[rLang] || cur.hi || cur.en || cur.sa) : null;
      const cats = [
        ['all', `सभी (${catCounts.all})`],
        ['pratah', `प्रातःस्मरण (${catCounts.pratah})`],
        ['stotra', `स्तोत्र (${catCounts.stotra})`],
        ['kavach', `कवचम् (${catCounts.kavach})`],
        ['chalisa', `चालीसा (${catCounts.chalisa})`],
        ['aarti', `आरती (${catCounts.aarti})`],
        ['pujan', `पूजन-विधि (${catCounts.pujan})`]
      ];
      const subcats = [
        ['all', `सभी स्तोत्र (${subCounts.all})`],
        ['ashtakam', `अष्टकम् (${subCounts.ashtakam})`],
        ['naam', `सहस्रनाम (${subCounts.naam})`],
        ['gita_bhagavat', `गीता-भागवत (${subCounts.gita_bhagavat})`],
        ['prakirna', `प्रकीर्ण (${subCounts.prakirna})`]
      ];
      body = `<div class="suite-toolbar">${cats.map(([k, l]) => `<button type="button" class="suite-chip ${state.treasuryCat === k ? 'active' : ''}" data-ab-cat="${k}">${l}</button>`).join('')}</div>
      ${state.treasuryCat === 'stotra' ? `<div class="suite-toolbar" style="margin-top:0.35rem;">${subcats.map(([k, l]) => `<button type="button" class="suite-chip ${state.treasurySubcat === k ? 'active' : ''}" data-ab-subcat="${k}">${l}</button>`).join('')}</div>` : ''}
      <div class="suite-card" style="margin-top:0.55rem;">
        <div class="suite-form-row" style="gap:0.45rem;flex-wrap:wrap;margin-bottom:0.65rem;align-items:center;">
          <input type="search" id="abTreasurySearch" value="${esc(state.treasuryQuery)}" placeholder="स्तोत्र, अष्टकम्, सहस्रनाम, कवच, चालीसा, आरती या पूजन खोजें…" style="flex:1;min-width:210px;">
          <div style="display:flex;gap:0.3rem;">
            ${[['hi','हिन्दी'],['en','English'],['sa','संस्कृतम्']].map(([lc, ll]) => `<button type="button" class="suite-chip ${rLang === lc ? 'active' : ''}" data-ab-rlang="${lc}">${ll}</button>`).join('')}
          </div>
          <button type="button" class="suite-chip" id="abFontM">A-</button>
          <button type="button" class="suite-chip" id="abFontP">A+</button>
          <button type="button" class="suite-chip" id="abCopyStotraBtn">कॉपी</button>
        </div>
        <div class="suite-form-row">
          <label style="flex:1;">पाठ चुनें (${filtered.length})<select id="abTreasurySel">${filtered.map(([k, v]) => {
            const ed = v[rLang] || v.hi || v.en;
            return `<option value="${esc(k)}" ${curKey === k ? 'selected' : ''}>${esc((ed && ed.title) || k)}</option>`;
          }).join('')}</select></label>
        </div>
        ${curEdition ? `<h3 style="margin-top:0.9rem;margin-bottom:0.3rem;">${esc(curEdition.title)}</h3><div class="ab-stotra-reader" id="abStotraReaderBody" style="font-size:${state.treasuryFontPx}px;">${formatSangrahOriginalHTML(curEdition.body || '')}</div>` : '<p style="color:var(--text-muted);">कोई परिणाम नहीं मिला।</p>'}
      </div>`;
    } else {
      const p = state.downloadProgress;
      const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
      body = `<div class="suite-card">
        <h3>${icon('download', 18)} एक-टैप ऑफ़लाइन स्तोत्र एवं अध्यात्म-शास्त्र डाउनलोड</h3>
        <p style="color:var(--text-muted);">स्रोत: <code>shriradhakrishnasharnam-informatics/shriradhakrishna-sanskrit-vangmay</code> (<code>adhyatma-shastra/</code> भाग १ व २, ~45 MB)</p>
        <div class="ab-progress-bar" style="margin:0.75rem 0;"><div class="ab-progress-fill" id="abDlFill" style="width:${pct}%;"></div></div>
        <div id="abDlStatus" style="margin-bottom:0.75rem;font-size:0.9rem;">${esc(p.label || 'ऑफ़लाइन सहेजने हेतु नीचे बटन दबाएँ')}</div>
        <button type="button" class="suite-chip active" id="abDlAllBtn">${icon('download', 15)} एक-टैप में सम्पूर्ण स्तोत्र-संग्रह डाउनलोड करें</button>
      </div>`;
    }

    const navHtml = embedded ? '' : `<div class="suite-toolbar">${tabs.map(([k, l]) => `<button type="button" class="suite-chip ${state.activeSub === k ? 'active' : ''}" data-ab-sub="${k}">${l}</button>`).join('')}</div>`;
    container.innerHTML = `${navHtml}${body}`;
    bindUI(container, opts, safeTreasury);
    if (state.activeSub === 'darshan') hydrateDarshanImg();
  }

  function renderEmbedded(container, subKey) {
    renderUI(container, { sub: subKey, embedded: true });
  }

  async function hydrateDarshanImg() {
    const rec = await idbGet('SRK_Images_DB', 'frames', state.deityId);
    const frame = root.document && root.document.getElementById('abDarshanFrame');
    if (rec && rec.dataUrl && frame) frame.innerHTML = `<img src="${rec.dataUrl}" alt="Divya Darshan"/>`;
  }

  function bindUI(container, opts, safeTreasury) {
    const rerender = () => renderUI(container, { ...(opts || {}), sub: state.activeSub });
    container.querySelectorAll('[data-ab-sub]').forEach((el) => el.addEventListener('click', () => { state.activeSub = el.dataset.abSub; rerender(); }));
    container.querySelectorAll('[data-ab-deity]').forEach((el) => el.addEventListener('click', () => { state.deityId = el.dataset.abDeity; saveState(); rerender(); }));
    container.querySelectorAll('[data-ab-dir]').forEach((el) => el.addEventListener('click', () => { setChakraDir(el.dataset.abDir); rerender(); }));
    container.querySelectorAll('[data-ab-ripple]').forEach((el) => el.addEventListener('click', () => { applyRippleScale(el.dataset.abRipple); rerender(); }));
    container.querySelectorAll('[data-ab-cat]').forEach((el) => el.addEventListener('click', () => { state.treasuryCat = el.dataset.abCat; state.treasurySubcat = 'all'; rerender(); }));
    container.querySelectorAll('[data-ab-subcat]').forEach((el) => el.addEventListener('click', () => { state.treasurySubcat = el.dataset.abSubcat; rerender(); }));
    container.querySelectorAll('[data-ab-rlang]').forEach((el) => el.addEventListener('click', () => { state.readerLang = el.dataset.abRlang; saveState(); rerender(); }));
    container.querySelectorAll('[data-ab-eklvl]').forEach((el) => el.addEventListener('click', () => {
      try { root.localStorage.setItem(LS_EK_LOG, JSON.stringify({ lastLevel: el.dataset.abEklvl, updatedAt: todayIso() })); } catch (_) {}
      rerender();
    }));
    container.querySelectorAll('[data-ab-min]').forEach((el) => el.addEventListener('click', () => { state.timerMinutes = Number(el.dataset.abMin); state.timerSecLeft = state.timerMinutes * 60; rerender(); }));

    // Manas Puja interactions
    container.querySelectorAll('[data-ab-puja]').forEach((el) => el.addEventListener('click', () => {
      const id = el.dataset.abPuja;
      const set = new Set(Array.isArray(state.pujaDone) ? state.pujaDone : []);
      if (set.has(id)) set.delete(id); else { set.add(id); playBell(); }
      state.pujaDone = Array.from(set);
      saveState();
      rerender();
    }));
    container.querySelectorAll('[data-ab-fruit]').forEach((el) => el.addEventListener('click', () => {
      state.pujaFruit = el.dataset.abFruit;
      saveState();
      rerender();
    }));
    const diyaBtn = container.querySelector('#abDiyaToggleBtn');
    if (diyaBtn) diyaBtn.addEventListener('click', () => { state.diyaLit = !state.diyaLit; if (state.diyaLit) playBell(); saveState(); rerender(); });
    const pujaReset = container.querySelector('#abPujaResetBtn');
    if (pujaReset) pujaReset.addEventListener('click', () => { state.pujaDone = []; state.diyaLit = false; saveState(); rerender(); });
    container.querySelectorAll('[data-ab-open-stotra]').forEach((el) => el.addEventListener('click', () => {
      state.treasuryCat = 'pujan';
      state.treasuryId = el.dataset.abOpenStotra;
      state.activeSub = 'treasury';
      rerender();
    }));
    container.querySelectorAll('[data-ab-open-aarti]').forEach((el) => el.addEventListener('click', () => {
      state.treasuryCat = 'aarti';
      state.activeSub = 'treasury';
      rerender();
    }));

    // Lazy populate Ekadashi Katha body using ACTUAL info.blocks[] schema!
    container.querySelectorAll('details[data-ek-id]').forEach((det) => {
      det.addEventListener('toggle', () => {
        if (!det.open) return;
        const bodyEl = det.querySelector('.ab-ek-body');
        if (!bodyEl || bodyEl.dataset.loaded === state.readerLang) return;
        const entry = (safeTreasury.EKADASHI_KATHAS || {})[det.dataset.ekId];
        const info = (entry && (entry[state.readerLang] || entry.hi || entry.en)) || {};
        bodyEl.innerHTML = renderEkadashiBlocksHTML(info);
        bodyEl.dataset.loaded = state.readerLang;
      });
    });

    const stage = container.querySelector('#abTapStage');
    if (stage) {
      stage.addEventListener('pointerdown', (e) => {
        const rect = stage.getBoundingClientRect();
        const r = root.document.createElement('div');
        r.className = 'ab-tap-ripple';
        r.style.left = `${e.clientX - rect.left}px`;
        r.style.top = `${e.clientY - rect.top}px`;
        stage.appendChild(r);
        setTimeout(() => r.remove(), 620);
        checkDailyRollover(state);
        state.todayCount++;
        state.totalCount++;
        if (state.haptic && root.navigator && root.navigator.vibrate) try { root.navigator.vibrate(14); } catch (_) {}
        if (state.todayCount % 108 === 0) playBell();
        saveState();
        requestWakeLock();
        const cntEl = stage.querySelector('.ab-count-big'); if (cntEl) cntEl.textContent = String(state.todayCount);
        const subEl = stage.querySelector('small'); if (subEl) subEl.textContent = `${Math.floor(state.todayCount / 108)} माला • ${state.todayCount % 108}/108`;
      });
    }
    const chRng = container.querySelector('#abChakraLayers'); if (chRng) chRng.addEventListener('input', () => { setChakraLayers(chRng.value); rerender(); });
    const rpRng = container.querySelector('#abRippleRng'); if (rpRng) rpRng.addEventListener('input', () => { applyRippleScale(rpRng.value); });
    const undo = container.querySelector('#abUndoBtn'); if (undo) undo.addEventListener('click', () => { if (state.todayCount > 0) { state.todayCount--; state.totalCount--; saveState(); rerender(); } });
    const cn = container.querySelector('#abCustomNaam'); if (cn) cn.addEventListener('input', () => { state.customNaam = cn.value; saveState(); });
    const lAdd = container.querySelector('#abLekhanAddBtn'); if (lAdd) lAdd.addEventListener('click', () => { state.lekhanToday++; state.lekhanTotal++; saveState(); rerender(); });
    const lLn = container.querySelector('#abLekhanLines'); if (lLn) lLn.addEventListener('change', () => { applyLekhanLinesUI(lLn.value); rerender(); });
    const lPr = container.querySelector('#abLekhanPrintBtn'); if (lPr) lPr.addEventListener('click', () => root.print());
    const dUp = container.querySelector('#abDarshanUpload');
    if (dUp) dUp.addEventListener('change', () => {
      const f = dUp.files && dUp.files[0]; if (!f) return;
      const img = new Image();
      img.onload = async () => {
        const maxDim = 960;
        const sc = Math.min(1, maxDim / Math.max(img.width, img.height));
        const cv = root.document.createElement('canvas');
        cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        const dataUrl = cv.toDataURL('image/jpeg', 0.82);
        await idbPut('SRK_Images_DB', 'frames', { id: state.deityId, dataUrl, savedAt: Date.now() });
        hydrateDarshanImg();
      };
      img.src = URL.createObjectURL(f);
    });
    const naadBtn = container.querySelector('#abNaadBtn'); if (naadBtn) naadBtn.addEventListener('click', () => { toggleMasterAudio(); rerender(); });
    const bellBtn = container.querySelector('#abBellBtn'); if (bellBtn) bellBtn.addEventListener('click', playBell);
    const tBtn = container.querySelector('#abTimerToggleBtn');
    if (tBtn) tBtn.addEventListener('click', () => {
      if (state.timerRunning) { stopTimers(); }
      else {
        state.timerRunning = true;
        timerInterval = setInterval(() => {
          if (state.timerSecLeft > 0) { state.timerSecLeft--; const el = root.document.getElementById('abTimerDisp'); if (el) el.textContent = `${String(Math.floor(state.timerSecLeft / 60)).padStart(2, '0')}:${String(state.timerSecLeft % 60).padStart(2, '0')}`; }
          else { stopTimers(); playBell(); }
        }, 1000);
      }
      rerender();
    });
    const tSearch = container.querySelector('#abTreasurySearch');
    if (tSearch) {
      tSearch.addEventListener('input', () => {
        if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
          state.treasuryQuery = tSearch.value;
          const pos = tSearch.selectionStart;
          rerender();
          const next = container.querySelector('#abTreasurySearch');
          if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
        }, 180);
      });
    }
    const tSel = container.querySelector('#abTreasurySel'); if (tSel) tSel.addEventListener('change', () => { state.treasuryId = tSel.value; rerender(); });
    const fM = container.querySelector('#abFontM'); if (fM) fM.addEventListener('click', () => { state.treasuryFontPx = Math.max(14, state.treasuryFontPx - 2); rerender(); });
    const fP = container.querySelector('#abFontP'); if (fP) fP.addEventListener('click', () => { state.treasuryFontPx = Math.min(34, state.treasuryFontPx + 2); rerender(); });
    const cpBtn = container.querySelector('#abCopyStotraBtn');
    if (cpBtn) cpBtn.addEventListener('click', () => {
      const b = container.querySelector('#abStotraReaderBody');
      if (b && root.navigator && root.navigator.clipboard) {
        root.navigator.clipboard.writeText(b.innerText || b.textContent || '').catch(() => {});
        cpBtn.textContent = 'कॉपी हो गया';
        setTimeout(() => { cpBtn.textContent = 'कॉपी'; }, 1400);
      }
    });
    const dlBtn = container.querySelector('#abDlAllBtn');
    if (dlBtn) dlBtn.addEventListener('click', async () => {
      await downloadVangmayStotras((prog) => {
        const fill = root.document.getElementById('abDlFill');
        const st = root.document.getElementById('abDlStatus');
        if (fill) fill.style.width = `${Math.round((prog.done / prog.total) * 100)}%`;
        if (st) st.textContent = `${prog.done}/${prog.total} — ${prog.label} (${prog.mb.toFixed(1)} MB)`;
      });
    });
  }

  const api = {
    DEITIES, EKADASHI_LEVELS, STOTRA_FILES,
    clampChakraLayers, clampRippleScale, checkDailyRollover,
    applyRippleScale, setChakraLayers, setChakraDir, applyLekhanLinesUI,
    normalizeDevaFingerprint, buildExistingStotraDedupIndex, isDuplicateStotraCandidate,
    formatLocalizedParanaDate, computeVaishnavaParana, formatSangrahOriginalHTML,
    renderEkadashiBlocksHTML, ensureTreasuryLoaded, downloadVangmayStotras,
    loadDownloadedSangrah, stopTimers, renderEmbedded, renderUI
  };

  root.SP = root.SP || {};
  root.SP.AnanyaBhakti = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
