/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Namakaran Sanskar & Sacred Name Suggester (100% Offline, Trilingual hi | en | sa)
 * Computes Lagna, Janma Rashi, Nakshatra, Pada (1-4) & 108-Pada Akshara using
 * the built-in Drik/Lahiri sidereal engine and recommends pure Matri-Pitra names
 * exclusively from the 4 purified built-in Sahasranamas.
 */
(function (global) {
  'use strict';

  const LS_SHORTLIST = 'srk_namakaran_shortlist_v1';
  const DATA_URL = './data/namakaran-sahasranama-names.json';

  const RASHI_LORDS = [
    { en: 'Mars',    hi: 'मंगल',  sa: 'भौमः' },   // 0 Aries
    { en: 'Venus',   hi: 'शुक्र',  sa: 'शुक्रः' },  // 1 Taurus
    { en: 'Mercury', hi: 'बुध',   sa: 'बुधः' },   // 2 Gemini
    { en: 'Moon',    hi: 'चन्द्र', sa: 'चन्द्रः' }, // 3 Cancer
    { en: 'Sun',     hi: 'सूर्य',  sa: 'सूर्यः' },  // 4 Leo
    { en: 'Mercury', hi: 'बुध',   sa: 'बुधः' },   // 5 Virgo
    { en: 'Venus',   hi: 'शुक्र',  sa: 'शुक्रः' },  // 6 Libra
    { en: 'Mars',    hi: 'मंगल',  sa: 'भौमः' },   // 7 Scorpio
    { en: 'Jupiter', hi: 'गुरु',   sa: 'गुरुः' },   // 8 Sagittarius
    { en: 'Saturn',  hi: 'शनि',   sa: 'शनिः' },   // 9 Capricorn
    { en: 'Saturn',  hi: 'शनि',   sa: 'शनिः' },   // 10 Aquarius
    { en: 'Jupiter', hi: 'गुरु',   sa: 'गुरुः' }    // 11 Pisces
  ];

  const NAK_LORDS = [
    { en: 'Ketu', hi: 'केतु', sa: 'केतुः' },
    { en: 'Venus', hi: 'शुक्र', sa: 'शुक्रः' },
    { en: 'Sun', hi: 'सूर्य', sa: 'सूर्यः' },
    { en: 'Moon', hi: 'चन्द्र', sa: 'चन्द्रः' },
    { en: 'Mars', hi: 'मंगल', sa: 'भौमः' },
    { en: 'Rahu', hi: 'राहु', sa: 'राहुः' },
    { en: 'Jupiter', hi: 'गुरु', sa: 'गुरुः' },
    { en: 'Saturn', hi: 'शनि', sa: 'शनिः' },
    { en: 'Mercury', hi: 'बुध', sa: 'बुधः' }
  ];

  // Authoritative 108-Pada table embedded for instant synchronous Jyotisha lookup even before JSON loads
  const NAKSHATRA_108_PADAS = [
    ['चू', 'चे', 'चो', 'ला'],
    ['ली', 'लू', 'ले', 'लो'],
    ['अ',  'इ',  'उ',  'ए'],
    ['ओ',  'वा', 'वी', 'वू'],
    ['वे', 'वो', 'का', 'की'],
    ['कु', 'घ',  'ङ',  'छ'],
    ['के', 'को', 'हा', 'ही'],
    ['हु', 'हे', 'हो', 'डा'],
    ['डी', 'डू', 'डे', 'डो'],
    ['मा', 'मी', 'मू', 'मे'],
    ['मो', 'टा', 'टी', 'टू'],
    ['टे', 'टो', 'पा', 'पी'],
    ['पू', 'ष',  'ण',  'ठ'],
    ['पे', 'पो', 'रा', 'री'],
    ['रू', 'रे', 'रो', 'ता'],
    ['ती', 'तू', 'ते', 'तो'],
    ['ना', 'नी', 'नू', 'ने'],
    ['नो', 'या', 'यी', 'यू'],
    ['ये', 'यो', 'भा', 'भी'],
    ['भू', 'धा', 'फा', 'ढा'],
    ['भे', 'भो', 'जा', 'जी'],
    ['खी', 'खू', 'खे', 'खो'],
    ['गा', 'गी', 'गू', 'गे'],
    ['गो', 'सा', 'सी', 'सू'],
    ['से', 'सो', 'दा', 'दी'],
    ['दू', 'थ',  'झ',  'ञ'],
    ['दे', 'दो', 'चा', 'ची']
  ];

  const UI_STATE = {
    initialized: false,
    year: 0, month0: 0, day: 0, hour: 0, minute: 0,
    cityId: '',
    customLat: null, customLon: null, customTz: null,
    gender: 'all', // 'all' | 'boy' | 'girl'
    selectedAkshara: '',
    showLimit: 24,
    data: null,
    loadPromise: null
  };

  function icon(name, size) {
    return (global.SP && global.SP.Icons) ? global.SP.Icons.inlineSVG(name, size || 16) : '';
  }

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function locNum(v, lang) {
    return (lang === 'en' || !global.SP.Data || !global.SP.Data.toDevaNum) ? String(v) : global.SP.Data.toDevaNum(v);
  }

  function getCurrentLang() {
    return (global.SP.AppContext && global.SP.AppContext.getLang && global.SP.AppContext.getLang()) || 'hi';
  }

  function getActiveCity() {
    const fallback = (global.SP.Data && global.SP.Data.CITIES && global.SP.Data.CITIES[0]) || { id: 'varanasi', lat: 25.3176, lon: 82.9739, tz: 5.5, name: { hi: 'वाराणसी', en: 'Varanasi', sa: 'वाराणसी' } };
    if (UI_STATE.cityId === '__custom__' && typeof UI_STATE.customLat === 'number') {
      return { id: '__custom__', custom: true, label: `${UI_STATE.customLat.toFixed(2)}°, ${UI_STATE.customLon.toFixed(2)}°`, lat: UI_STATE.customLat, lon: UI_STATE.customLon, tz: UI_STATE.customTz ?? 5.5 };
    }
    if (UI_STATE.cityId && global.SP.Data && global.SP.Data.CITIES) {
      const hit = global.SP.Data.CITIES.find((c) => c.id === UI_STATE.cityId);
      if (hit) return hit;
    }
    return (global.SP.AppContext && global.SP.AppContext.getCity && global.SP.AppContext.getCity()) || fallback;
  }

  function initNowIfNeeded(forceNow) {
    if (UI_STATE.initialized && !forceNow) return;
    const now = new Date();
    const city = getActiveCity();
    const tz = city.tz ?? 5.5;
    const shifted = new Date(now.getTime() + tz * 3600000);
    UI_STATE.year = shifted.getUTCFullYear();
    UI_STATE.month0 = shifted.getUTCMonth();
    UI_STATE.day = shifted.getUTCDate();
    UI_STATE.hour = shifted.getUTCHours();
    UI_STATE.minute = shifted.getUTCMinutes();
    if (!UI_STATE.cityId) UI_STATE.cityId = city.id || 'varanasi';
    UI_STATE.selectedAkshara = '';
    UI_STATE.initialized = true;
  }

  function formatDegMin(degInSign, lang) {
    const d = Math.floor(degInSign);
    const m = Math.floor((degInSign - d) * 60);
    return `${locNum(String(d).padStart(2, '0'), lang)}° ${locNum(String(m).padStart(2, '0'), lang)}'`;
  }

  function computeNamakaran(year, month0, day, hour, minute, city, opts) {
    const A = global.SP.Astronomy;
    const PD = global.SP.PanchangDeep;
    const MD = global.SP.MuhurtaDeep;
    const tz = Number(city.tz ?? city.tzHours ?? 5.5);
    const lat = Number(city.lat ?? 27.4924);
    const lon = Number(city.lon ?? 77.6737);
    const ayanSys = (opts && opts.ayanamsha) || 'lahiri';

    const utcMs = Date.UTC(year, month0, day, hour, minute, 0) - tz * 3600000;
    const jd = A.msToJD(utcMs);
    const ayan = (PD && PD.getAyanamsaBySystem) ? PD.getAyanamsaBySystem(jd, ayanSys) : A.getLahiriAyanamsa(jd);
    const moonTrop = A.getLunarLongitude(jd);
    const moonSid = ((moonTrop - ayan) % 360 + 360) % 360;

    let lagnaSid = 0;
    if (MD && MD.getSiderealAscendant) {
      lagnaSid = MD.getSiderealAscendant(utcMs, lat, lon, ayanSys);
    } else {
      // Fallback approximate ascendant from LST if MuhurtaDeep isn't loaded
      const dDays = jd - 2451545.0;
      const gmst = ((280.46061837 + 360.98564736629 * dDays) % 360 + 360) % 360;
      const lst = ((gmst + lon) % 360 + 360) % 360;
      const obl = 23.4393 * Math.PI / 180;
      const latR = lat * Math.PI / 180;
      const ramc = lst * Math.PI / 180;
      const ascTrop = (Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(obl) + Math.tan(latR) * Math.sin(obl))) * 180 / Math.PI + 360) % 360;
      lagnaSid = ((ascTrop - ayan) % 360 + 360) % 360;
    }

    const lagnaRashiIdx = Math.floor(lagnaSid / 30) % 12;
    const lagnaDegInSign = lagnaSid % 30;
    const moonRashiIdx = Math.floor(moonSid / 30) % 12;
    const moonDegInSign = moonSid % 30;

    const NAK_SPAN = 360 / 27;
    const PADA_SPAN = 360 / 108;
    const nakshatraIdx = Math.floor(moonSid / NAK_SPAN) % 27;
    const posInNak = moonSid - nakshatraIdx * NAK_SPAN;
    const pada = Math.min(4, Math.max(1, Math.floor(posInNak / PADA_SPAN) + 1));
    const nakRemainingPct = Math.max(0, Math.min(100, Math.round((1 - posInNak / NAK_SPAN) * 100)));

    const nakPadas = NAKSHATRA_108_PADAS[nakshatraIdx];
    const primaryAkshara = nakPadas[pada - 1];
    const otherPadas = nakPadas.map((ax, i) => ({ pada: i + 1, akshara: ax })).filter((p) => p.pada !== pada);

    // Collect all unique syllables belonging to the same Moon Rashi (9 padas)
    const rashiAksharas = [];
    const rStartDeg = moonRashiIdx * 30;
    for (let k = 0; k < 108; k++) {
      const pMid = (k + 0.5) * PADA_SPAN;
      if (pMid >= rStartDeg && pMid < rStartDeg + 30) {
        const nIdx = Math.floor(k / 4);
        const pIdx = k % 4;
        const ax = NAKSHATRA_108_PADAS[nIdx][pIdx];
        if (!rashiAksharas.includes(ax)) rashiAksharas.push(ax);
      }
    }

    return {
      birth: { year, month0, day, hour, minute, tz, lat, lon },
      utcMs,
      ayanamshaDeg: ayan,
      moonSiderealDeg: moonSid,
      lagnaSiderealDeg: lagnaSid,
      lagnaRashiIdx,
      lagnaDegInSign,
      lagnaLord: RASHI_LORDS[lagnaRashiIdx],
      moonRashiIdx,
      moonDegInSign,
      moonLord: RASHI_LORDS[moonRashiIdx],
      nakshatraIdx,
      nakshatraLord: NAK_LORDS[nakshatraIdx % 9],
      pada,
      nakRemainingPct,
      primaryAkshara,
      nakPadas,
      otherPadas,
      rashiAksharas
    };
  }

  function loadShortlist() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(LS_SHORTLIST);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (_) {}
    return [];
  }

  function saveShortlist(list) {
    try {
      if (global.localStorage) global.localStorage.setItem(LS_SHORTLIST, JSON.stringify(list));
    } catch (_) {}
  }

  function toggleShortlist(entry) {
    const list = loadShortlist();
    const key = `${entry.n}|${entry.src}|${entry.v}`;
    const idx = list.findIndex((x) => `${x.n}|${x.src}|${x.v}` === key);
    let saved = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.unshift({ n: entry.n, e: entry.e, g: entry.g, src: entry.src, v: entry.v, m: entry.m || null });
      saved = true;
    }
    saveShortlist(list);
    return { saved, list };
  }

  function setNamakaranData(dataObj) {
    UI_STATE.data = dataObj;
  }

  function loadNamakaranData() {
    if (UI_STATE.data) return Promise.resolve(UI_STATE.data);
    if (UI_STATE.loadPromise) return UI_STATE.loadPromise;
    UI_STATE.loadPromise = fetch(DATA_URL)
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load Sahasranama names');
        return r.json();
      })
      .then((json) => {
        UI_STATE.data = json;
        return json;
      })
      .catch((err) => {
        UI_STATE.loadPromise = null;
        throw err;
      });
    return UI_STATE.loadPromise;
  }

  function resolveMeaningText(entry, sources, lang) {
    if (entry.m && (entry.m[lang] || entry.m.hi || entry.m.en)) {
      return entry.m[lang] || entry.m.hi || entry.m.en;
    }
    const srcMeta = (sources && sources[entry.src]) || { hi: entry.src, en: entry.src, sa: entry.src };
    const srcLbl = srcMeta[lang] || srcMeta.hi || srcMeta.en;
    if (entry.g === 'g') {
      return lang === 'en'
        ? `Sacred filial epithet from ${srcLbl}`
        : (lang === 'sa' ? `पावनं मातृभाववाचकं नाम (${srcLbl})` : `${srcLbl} में वर्णित पावन मातृ-भाव नाम`);
    }
    return lang === 'en'
      ? `Sacred divine epithet from ${srcLbl}`
      : (lang === 'sa' ? `पावनं भगवन्नाम (${srcLbl})` : `${srcLbl} में वर्णित पावन भगवन्नाम`);
  }

  function suggestNames(data, akshara, genderFilter, limit) {
    if (!data || !Array.isArray(data.names)) return { exact: [], sameBase: [], phonetic: [], total: 0 };
    const target = String(akshara || '').trim();
    const base = target ? target[0] : '';
    const gFilter = genderFilter === 'boy' ? 'b' : (genderFilter === 'girl' ? 'g' : null);
    const maxItems = limit || 36;

    const pool = gFilter ? data.names.filter((x) => x.g === gFilter) : data.names;
    const exact = [];
    const sameBase = [];
    const phonetic = [];
    const seen = new Set();

    for (const x of pool) {
      if (x.s === target && !seen.has(x.n + '|' + x.g)) {
        seen.add(x.n + '|' + x.g);
        exact.push({ ...x, matchTier: 'exact' });
      }
    }
    for (const x of pool) {
      if (x.b === base && x.s !== target && !seen.has(x.n + '|' + x.g)) {
        seen.add(x.n + '|' + x.g);
        sameBase.push({ ...x, matchTier: 'sameBase' });
      }
    }

    if (exact.length + sameBase.length === 0) {
      const fbBases = (data.phoneticFallback && data.phoneticFallback[base]) || ['श', 'र', 'क', 'व', 'म'];
      for (const fb of fbBases) {
        for (const x of pool) {
          if (x.b === fb && !seen.has(x.n + '|' + x.g)) {
            seen.add(x.n + '|' + x.g);
            phonetic.push({ ...x, matchTier: 'phonetic' });
          }
          if (phonetic.length >= maxItems) break;
        }
        if (phonetic.length >= maxItems) break;
      }
    }

    return {
      exact: exact.slice(0, maxItems),
      sameBase: sameBase.slice(0, Math.max(0, maxItems - exact.length)),
      phonetic: phonetic.slice(0, maxItems),
      totalExact: exact.length,
      totalSameBase: sameBase.length,
      totalPhonetic: phonetic.length,
      total: exact.length + sameBase.length + phonetic.length
    };
  }

  function buildNamakaranSummaryText(nk, city, shortlist, activeAkshara, lang) {
    const N = global.SP.Data.NAMES;
    const cityName = city.custom ? city.label : (city.name[lang] || city.name.en);
    const pad2 = (v) => String(v).padStart(2, '0');
    const dateStr = `${pad2(nk.birth.day)}-${pad2(nk.birth.month0 + 1)}-${nk.birth.year}`;
    const timeStr = `${pad2(nk.birth.hour)}:${pad2(nk.birth.minute)}`;
    const lagnaStr = N.rashi[lang][nk.lagnaRashiIdx];
    const rashiStr = N.rashi[lang][nk.moonRashiIdx];
    const nakStr = N.nakshatra[lang][nk.nakshatraIdx];
    const greet = lang === 'en' ? 'Jai Shriradhakrishna' : (lang === 'sa' ? 'जय श्रीराधाकृष्णः' : 'जय श्रीराधाकृष्ण');
    const title = lang === 'en' ? 'Namakaran Sanskar Patrika' : (lang === 'sa' ? 'नामकरणसंस्कारपत्रिका' : 'नामकरण संस्कार पत्रिका');
    const lines = [
      greet,
      title,
      `${lang === 'en' ? 'Birth' : (lang === 'sa' ? 'जन्म' : 'जन्म')}: ${dateStr} • ${timeStr} • ${cityName}`,
      `${lang === 'en' ? 'Lagna' : (lang === 'sa' ? 'लग्नम्' : 'जन्म लग्न')}: ${lagnaStr} (${formatDegMin(nk.lagnaDegInSign, lang)}) — ${nk.lagnaLord[lang] || nk.lagnaLord.en}`,
      `${lang === 'en' ? 'Moon Rashi' : (lang === 'sa' ? 'चन्द्रराशिः' : 'चन्द्र राशि')}: ${rashiStr} — ${nk.moonLord[lang] || nk.moonLord.en}`,
      `${lang === 'en' ? 'Nakshatra & Pada' : (lang === 'sa' ? 'नक्षत्रपादश्च' : 'नक्षत्र एवं पाद')}: ${nakStr} (${lang === 'en' ? 'Pada' : (lang === 'sa' ? 'पादः' : 'पाद')} ${locNum(nk.pada, lang)})`,
      `${lang === 'en' ? 'Auspicious Akshara' : (lang === 'sa' ? 'शुभनामाक्षरम्' : 'शुभ नामाक्षर')}: ${activeAkshara || nk.primaryAkshara}`
    ];
    if (shortlist && shortlist.length) {
      const sLbl = lang === 'en' ? 'Shortlisted Sacred Names' : (lang === 'sa' ? 'चयनितनामानि' : 'चयनित पावन नाम');
      lines.push(`${sLbl}: ${shortlist.slice(0, 6).map((x) => `${x.n} (${x.e})`).join(' • ')}`);
    }
    lines.push('', 'Shriradhakrishnasharnam Informatics', 'https://shriradhakrishnasharnam-informatics.github.io/shriradhakrishna-panchangam/');
    return lines.join('\n');
  }

  async function renderNamakaranPatrikaPNG(nk, city, shortlist, activeAkshara, lang) {
    const canvas = document.createElement('canvas');
    const W = 1080, H = 1350;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const N = global.SP.Data.NAMES;
    const cityName = city.custom ? city.label : (city.name[lang] || city.name.en);
    const pad2 = (v) => String(v).padStart(2, '0');
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (isDark) {
      bg.addColorStop(0, '#1A1110'); bg.addColorStop(1, '#120C0E');
    } else {
      bg.addColorStop(0, '#FFFDF7'); bg.addColorStop(0.5, '#FFF4E0'); bg.addColorStop(1, '#FCE7C8');
    }
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = isDark ? '#D99B26' : '#B73212';
    ctx.lineWidth = 5;
    ctx.strokeRect(34, 34, W - 68, H - 68);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = isDark ? 'rgba(255,213,79,0.5)' : 'rgba(183,50,18,0.4)';
    ctx.strokeRect(48, 48, W - 96, H - 96);

    const serif = '"Noto Serif Devanagari", Georgia, serif';
    const sans = '"Noto Sans Devanagari", system-ui, sans-serif';
    const accent = isDark ? '#FFD54F' : '#A52A0A';
    const textMain = isDark ? '#FFF4DE' : '#2A140B';
    const textMuted = isDark ? '#D7C1A1' : '#6A4432';

    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = `700 28px ${serif}`;
    ctx.fillText(lang === 'en' ? 'Jai Shriradhakrishna' : (lang === 'sa' ? 'जय श्रीराधाकृष्णः' : 'जय श्रीराधाकृष्ण'), W / 2, 130);
    ctx.font = `700 50px ${serif}`;
    ctx.fillText(lang === 'en' ? 'Namakaran Sanskar Patrika' : (lang === 'sa' ? 'नामकरणसंस्कारपत्रिका' : 'नामकरण संस्कार पत्रिका'), W / 2, 200);
    ctx.fillStyle = textMuted;
    ctx.font = `600 26px ${sans}`;
    ctx.fillText(`${pad2(nk.birth.day)}-${pad2(nk.birth.month0 + 1)}-${nk.birth.year}  •  ${pad2(nk.birth.hour)}:${pad2(nk.birth.minute)}  •  ${cityName}`, W / 2, 255);

    // Golden Akshara medallion
    ctx.beginPath();
    ctx.arc(W / 2, 390, 96, 0, Math.PI * 2);
    const mGrad = ctx.createRadialGradient(W / 2, 370, 12, W / 2, 390, 96);
    mGrad.addColorStop(0, '#FFB300'); mGrad.addColorStop(1, '#B73212');
    ctx.fillStyle = mGrad; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#FFD54F'; ctx.stroke();
    ctx.fillStyle = '#FFFDF7'; ctx.font = `700 84px ${serif}`; ctx.textBaseline = 'middle';
    ctx.fillText(activeAkshara || nk.primaryAkshara, W / 2, 392);
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = textMuted; ctx.font = `600 22px ${sans}`;
    ctx.fillText(lang === 'en' ? 'Primary Namakaran Akshara' : (lang === 'sa' ? 'शुभनामाक्षरम्' : 'शुभ नामाक्षर'), W / 2, 520);

    // 4 astronomical boxes
    const rows = [
      [lang === 'en' ? 'Janma Lagna' : (lang === 'sa' ? 'जन्मलग्नम्' : 'जन्म लग्न'), `${N.rashi[lang][nk.lagnaRashiIdx]} (${formatDegMin(nk.lagnaDegInSign, lang)}) — ${nk.lagnaLord[lang] || nk.lagnaLord.en}`],
      [lang === 'en' ? 'Moon Rashi' : (lang === 'sa' ? 'चन्द्रराशिः' : 'चन्द्र राशि'), `${N.rashi[lang][nk.moonRashiIdx]} — ${nk.moonLord[lang] || nk.moonLord.en}`],
      [lang === 'en' ? 'Nakshatra & Pada' : (lang === 'sa' ? 'नक्षत्रपादश्च' : 'नक्षत्र एवं पाद'), `${N.nakshatra[lang][nk.nakshatraIdx]} • ${lang === 'en' ? 'Pada' : 'पाद'} ${locNum(nk.pada, lang)} (${locNum(nk.nakRemainingPct, lang)}% rem.)`],
      [lang === 'en' ? 'Other Padas' : (lang === 'sa' ? 'अन्यपादाक्षराणि' : 'अन्य नक्षत्र अक्षर'), nk.nakPadas.join('  •  ')]
    ];
    let y = 570;
    for (const [lbl, val] of rows) {
      ctx.fillStyle = isDark ? 'rgba(255,244,222,0.06)' : 'rgba(255,255,255,0.75)';
      ctx.fillRect(86, y, W - 172, 86);
      ctx.strokeStyle = isDark ? 'rgba(255,213,79,0.28)' : 'rgba(183,50,18,0.22)';
      ctx.lineWidth = 1.5; ctx.strokeRect(86, y, W - 172, 86);
      ctx.textAlign = 'left'; ctx.fillStyle = accent; ctx.font = `700 21px ${sans}`;
      ctx.fillText(lbl, 114, y + 32);
      ctx.fillStyle = textMain; ctx.font = `700 29px ${serif}`;
      ctx.fillText(val, 114, y + 68);
      y += 102;
    }

    // Shortlisted Names
    if (shortlist && shortlist.length) {
      ctx.textAlign = 'center'; ctx.fillStyle = accent; ctx.font = `700 25px ${sans}`;
      ctx.fillText(lang === 'en' ? 'Shortlisted Sacred Names (Sahasranamas)' : (lang === 'sa' ? 'चयनितपावननामानि (सहस्रनामेभ्यः)' : 'चयनित पावन नाम (सहस्रनामों से)'), W / 2, y + 36);
      ctx.fillStyle = textMain; ctx.font = `700 34px ${serif}`;
      ctx.fillText(shortlist.slice(0, 4).map((x) => x.n).join('  •  '), W / 2, y + 84);
      ctx.fillStyle = textMuted; ctx.font = `500 22px ${sans}`;
      ctx.fillText(shortlist.slice(0, 4).map((x) => x.e).join('  •  '), W / 2, y + 118);
    }

    // Footer with org logo
    const logoKey = isDark ? 'dark' : 'parchment';
    const logoSrc = (global.SP.ORG_LOGOS && global.SP.ORG_LOGOS[logoKey]) || `./assets/org/org-logo-${logoKey}.png`;
    const logoImg = await new Promise((resolve) => {
      const im = new Image(); im.onload = () => resolve(im); im.onerror = () => resolve(null); im.src = logoSrc;
    });
    const fy = H - 102;
    ctx.beginPath(); ctx.moveTo(86, fy - 62); ctx.lineTo(W - 86, fy - 62);
    ctx.strokeStyle = isDark ? 'rgba(255,213,79,0.35)' : 'rgba(183,50,18,0.28)'; ctx.stroke();
    if (logoImg) ctx.drawImage(logoImg, 130, fy - 42, 84, 84);
    ctx.textAlign = logoImg ? 'left' : 'center';
    const tx = logoImg ? 236 : W / 2;
    ctx.fillStyle = accent; ctx.font = `700 25px ${serif}`;
    ctx.fillText('Shriradhakrishna Panchangam', tx, fy - 18);
    ctx.fillStyle = textMain; ctx.font = `600 21px ${sans}`;
    ctx.fillText('Shriradhakrishnasharnam Informatics', tx, fy + 10);
    ctx.fillStyle = textMuted; ctx.font = `500 15px ${sans}`;
    ctx.fillText('https://shriradhakrishnasharnam-informatics.github.io/shriradhakrishna-panchangam/', tx, fy + 36);

    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
  }

  function renderNamakaranPanel(container) {
    if (!container) return;
    initNowIfNeeded(false);
    const lang = getCurrentLang();
    const N = global.SP.Data.NAMES;
    const city = getActiveCity();
    const nk = computeNamakaran(UI_STATE.year, UI_STATE.month0, UI_STATE.day, UI_STATE.hour, UI_STATE.minute, city);
    const activeAkshara = UI_STATE.selectedAkshara || nk.primaryAkshara;
    const shortlist = loadShortlist();
    const slKeys = new Set(shortlist.map((x) => `${x.n}|${x.src}|${x.v}`));

    const pad2 = (v) => String(v).padStart(2, '0');
    const dateVal = `${UI_STATE.year}-${pad2(UI_STATE.month0 + 1)}-${pad2(UI_STATE.day)}`;
    const timeVal = `${pad2(UI_STATE.hour)}:${pad2(UI_STATE.minute)}`;
    const cities = (global.SP.Data && global.SP.Data.CITIES) || [];
    const cityOptions = cities.map((ct) => `<option value="${esc(ct.id)}" ${city.id === ct.id ? 'selected' : ''}>${esc(ct.name[lang] || ct.name.en)}</option>`).join('') +
      `<option value="__custom__" ${city.id === '__custom__' ? 'selected' : ''}>${lang === 'en' ? 'Custom Lat/Lon…' : (lang === 'sa' ? 'स्वनिश्चितस्थानम्…' : 'कस्टम अक्षांश/देशान्तर…')}</option>`;

    const lbl = {
      title: lang === 'en' ? 'Namakaran Sanskar & Sacred Name Suggester' : (lang === 'sa' ? 'नामकरणसंस्कारः शुभनामपरामर्शश्च' : 'नामकरण संस्कार एवं शुभ नाम सुझाव'),
      sub: lang === 'en' ? 'Exact Lagna, Rashi, Nakshatra & Pada from Lahiri Sidereal Engine • Names strictly from our 4 purified Sahasranamas' : (lang === 'sa' ? 'लाहिरी-निरयणगणनायाः लग्नं राशिः नक्षत्रं पादश्च • चतसृभ्यः शुद्धसहस्रनामावलीभ्यः नामानि' : 'सटीक जन्म लग्न, राशि, नक्षत्र, पाद एवं ४ शुद्ध सहस्रनामों से पावन नाम सुझाव'),
      now: lang === 'en' ? 'Now' : (lang === 'sa' ? 'अधुना' : 'अभी का समय'),
      bDate: lang === 'en' ? 'Birth Date' : (lang === 'sa' ? 'जन्मदिनाङ्कः' : 'जन्म तिथि'),
      bTime: lang === 'en' ? 'Birth Time' : (lang === 'sa' ? 'जन्मसमयः' : 'जन्म समय'),
      bCity: lang === 'en' ? 'Birth City' : (lang === 'sa' ? 'जन्मस्थानम्' : 'जन्म स्थान'),
      genderAll: lang === 'en' ? 'All Names' : (lang === 'sa' ? 'सर्वाणि' : 'सभी'),
      genderBoy: lang === 'en' ? 'Boy (Krishna/Vasudeva)' : (lang === 'sa' ? 'बालकः (कृष्ण/वासुदेव)' : 'बालक (कृष्ण/वासुदेव)'),
      genderGirl: lang === 'en' ? 'Girl (Radha/Radhika)' : (lang === 'sa' ? 'बालिका (राधा/राधिका)' : 'बालिका (राधा/राधिका)'),
      lagna: lang === 'en' ? 'Janma Lagna' : (lang === 'sa' ? 'जन्मलग्नम्' : 'जन्म लग्न'),
      rashi: lang === 'en' ? 'Janma Rashi (Moon)' : (lang === 'sa' ? 'चन्द्रराशिः' : 'चन्द्र राशि'),
      nakPada: lang === 'en' ? 'Nakshatra & Pada' : (lang === 'sa' ? 'नक्षत्रपादश्च' : 'जन्म नक्षत्र एवं पाद'),
      akshara: lang === 'en' ? 'Primary Akshara' : (lang === 'sa' ? 'शुभनामाक्षरम्' : 'शुभ नामाक्षर'),
      otherPadas: lang === 'en' ? 'Same Nakshatra Padas:' : (lang === 'sa' ? 'अन्यपादाक्षराणि:' : 'इसी नक्षत्र के अन्य पाद:'),
      rashiAk: lang === 'en' ? 'Moon Rashi Aksharas:' : (lang === 'sa' ? 'राशि-अक्षराणि:' : 'चन्द्र राशि के अक्षर:'),
      sharePatrika: lang === 'en' ? 'Share Namakaran Patrika' : (lang === 'sa' ? 'नामकरणपत्रिकां प्रेषयतु' : 'नामकरण पत्रिका शेयर करें'),
      copyTxt: lang === 'en' ? 'Copy Summary' : (lang === 'sa' ? 'सारांशं प्रतिलिप्यताम्' : 'सारांश कॉपी करें'),
      shortlistTitle: lang === 'en' ? 'Shortlisted Names' : (lang === 'sa' ? 'चयनितनामानि' : 'पसंदीदा नाम सूची')
    };

    let namesHtml = `<div class="empty-state">${esc(lang === 'en' ? 'Loading 2,100+ purified Sahasranama names…' : '२,१००+ शुद्ध सहस्रनाम लोड हो रहे हैं…')}</div>`;
    let resStats = null;
    if (UI_STATE.data) {
      const sug = suggestNames(UI_STATE.data, activeAkshara, UI_STATE.gender, UI_STATE.showLimit);
      resStats = sug;
      const srcs = UI_STATE.data.sources || {};
      const renderCard = (x) => {
        const isSaved = slKeys.has(`${x.n}|${x.src}|${x.v}`);
        const srcMeta = srcs[x.src] || {};
        const srcLabel = `${srcMeta[lang] || srcMeta.hi || x.src} • ${lang === 'en' ? 'v.' : (lang === 'sa' ? 'श्लो.' : 'श्लोक ')}${locNum(x.v, lang)}`;
        const gLabel = x.g === 'g'
          ? (lang === 'en' ? 'Girl' : (lang === 'sa' ? 'बालिका' : 'बालिका'))
          : (lang === 'en' ? 'Boy' : (lang === 'sa' ? 'बालकः' : 'बालक'));
        const meaning = resolveMeaningText(x, srcs, lang);
        return `
          <article class="nk-name-card">
            <div class="nk-name-top">
              <div>
                <div class="nk-name-dev">${esc(x.n)}</div>
                <div class="nk-name-rom">${esc(x.e)}</div>
              </div>
              <span class="nk-gender-pill ${x.g === 'g' ? 'is-girl' : 'is-boy'}">${esc(gLabel)}</span>
            </div>
            <p class="nk-name-mean">${esc(meaning)}</p>
            <div class="nk-src-pill">${esc(srcLabel)}</div>
            <div class="nk-card-actions">
              <button type="button" class="btn btn-sm" data-nk-copy="${esc(x.n + ' (' + x.e + ')')}">${icon('edit', 13)} ${lang === 'en' ? 'Copy' : 'कॉपी'}</button>
              <button type="button" class="btn btn-sm ${isSaved ? 'btn-primary' : ''}" data-nk-fav="${esc(x.n + '|' + x.src + '|' + x.v)}">${icon('star', 13)} ${isSaved ? (lang === 'en' ? 'Saved' : 'सहेजा गया') : (lang === 'en' ? 'Shortlist' : 'पसंदीदा')}</button>
            </div>
          </article>`;
      };
      const parts = [];
      if (sug.exact.length) {
        parts.push(`<div class="nk-tier-head">${esc(lang === 'en' ? `Exact "${activeAkshara}" Matches (${sug.totalExact})` : (lang === 'sa' ? `मुख्य अक्षरम् "${activeAkshara}" (${locNum(sug.totalExact, lang)})` : `मुख्य अक्षर "${activeAkshara}" के सटीक नाम (${locNum(sug.totalExact, lang)})`))}</div><div class="nk-names-grid">${sug.exact.map(renderCard).join('')}</div>`);
      }
      if (sug.sameBase.length) {
        parts.push(`<div class="nk-tier-head is-sub">${esc(lang === 'en' ? `Same Base Consonant "${activeAkshara[0]}" (${sug.totalSameBase})` : (lang === 'sa' ? `समानव्यञ्जनवर्गः "${activeAkshara[0]}" (${locNum(sug.totalSameBase, lang)})` : `समान व्यञ्जन / समीपस्थ अक्षर "${activeAkshara[0]}" (${locNum(sug.totalSameBase, lang)})`))}</div><div class="nk-names-grid">${sug.sameBase.map(renderCard).join('')}</div>`);
      }
      if (sug.phonetic.length) {
        parts.push(`<div class="nk-tier-head is-sub">${esc(lang === 'en' ? `Related Phonetic Class Names (Rare Syllable "${activeAkshara}")` : (lang === 'sa' ? `समीपस्थध्वनिवर्गनामानि ("${activeAkshara}")` : `समीपस्थ ध्वनि-वर्ग के पावन नाम (दुर्लभ अक्षर "${activeAkshara}")`))}</div><div class="nk-names-grid">${sug.phonetic.map(renderCard).join('')}</div>`);
      }
      const moreBtn = (sug.totalExact + sug.totalSameBase) > UI_STATE.showLimit
        ? `<div style="text-align:center;margin-top:12px;"><button type="button" class="btn btn-sm" id="nkShowMoreBtn">${esc(lang === 'en' ? 'Show More Names' : 'और नाम देखें')}</button></div>`
        : '';
      namesHtml = parts.join('') + moreBtn;
    }

    const customCoordsHtml = UI_STATE.cityId === '__custom__' ? `
      <div class="nk-custom-coords">
        <input type="number" step="0.0001" id="nkLatInp" class="text-input" placeholder="Lat" value="${UI_STATE.customLat ?? 27.4924}">
        <input type="number" step="0.0001" id="nkLonInp" class="text-input" placeholder="Lon" value="${UI_STATE.customLon ?? 77.6737}">
        <input type="number" step="0.5" id="nkTzInp" class="text-input" placeholder="TZ" value="${UI_STATE.customTz ?? 5.5}">
      </div>` : '';

    const shortlistHtml = shortlist.length ? `
      <div class="nk-shortlist-box">
        <strong>${icon('star', 14)} ${esc(lbl.shortlistTitle)} (${locNum(shortlist.length, lang)}):</strong>
        <div class="nk-sl-chips">
          ${shortlist.map((s) => `<span class="nk-sl-chip">${esc(s.n)} (${esc(s.e)}) <button type="button" data-nk-rm="${esc(s.n + '|' + s.src + '|' + s.v)}" aria-label="Remove">×</button></span>`).join('')}
        </div>
      </div>` : '';

    container.innerHTML = `
      <div class="card-panel nk-panel">
        <div class="nk-head">
          <div>
            <h3>${icon('namakaran', 20)} ${esc(lbl.title)}</h3>
            <p class="section-sub">${esc(lbl.sub)}</p>
          </div>
          <div class="nk-head-actions">
            <button type="button" class="btn btn-primary btn-sm" id="nkNowBtn">${icon('clock', 14)} ${esc(lbl.now)}</button>
            <button type="button" class="btn btn-sm" id="nkSharePatrikaBtn">${icon('shareCard', 14)} ${esc(lbl.sharePatrika)}</button>
            <button type="button" class="btn btn-sm" id="nkCopySummaryBtn">${icon('edit', 14)} ${esc(lbl.copyTxt)}</button>
          </div>
        </div>

        <div class="nk-form-grid">
          <label class="field"><span>${esc(lbl.bDate)}</span><input type="date" id="nkDateInp" class="date-input" value="${dateVal}"></label>
          <label class="field"><span>${esc(lbl.bTime)}</span><input type="time" id="nkTimeInp" class="date-input" value="${timeVal}"></label>
          <label class="field"><span>${esc(lbl.bCity)}</span><select id="nkCitySel" class="select-input">${cityOptions}</select></label>
        </div>
        ${customCoordsHtml}

        <div class="nk-astro-grid">
          <div class="nk-medallion-card">
            <div class="nk-medallion">${esc(activeAkshara)}</div>
            <div class="nk-med-label">${esc(lbl.akshara)}</div>
            ${activeAkshara !== nk.primaryAkshara ? `<button type="button" class="btn btn-sm" id="nkResetAxBtn" style="margin-top:6px;">${esc(lang === 'en' ? `Reset (${nk.primaryAkshara})` : `मुख्य (${nk.primaryAkshara})`)}</button>` : ''}
          </div>
          <div class="nk-astro-stats">
            <div class="nk-stat"><span class="nk-stat-k">${esc(lbl.lagna)}</span><strong>${esc(N.rashi[lang][nk.lagnaRashiIdx])}</strong><small>${esc(formatDegMin(nk.lagnaDegInSign, lang))} • ${esc(nk.lagnaLord[lang] || nk.lagnaLord.en)}</small></div>
            <div class="nk-stat"><span class="nk-stat-k">${esc(lbl.rashi)}</span><strong>${esc(N.rashi[lang][nk.moonRashiIdx])}</strong><small>${esc(formatDegMin(nk.moonDegInSign, lang))} • ${esc(nk.moonLord[lang] || nk.moonLord.en)}</small></div>
            <div class="nk-stat"><span class="nk-stat-k">${esc(lbl.nakPada)}</span><strong>${esc(N.nakshatra[lang][nk.nakshatraIdx])} • ${lang === 'en' ? 'Pada' : (lang === 'sa' ? 'पादः' : 'पाद')} ${locNum(nk.pada, lang)}</strong><small>${esc(nk.nakshatraLord[lang] || nk.nakshatraLord.en)} • ${locNum(nk.nakRemainingPct, lang)}% ${lang === 'en' ? 'left' : 'शेष'}</small></div>
          </div>
        </div>

        <div class="nk-chip-rows">
          <div class="nk-chip-row">
            <span class="nk-row-lbl">${esc(lbl.otherPadas)}</span>
            <button type="button" class="chip-btn" data-nk-ax="${esc(nk.primaryAkshara)}" aria-pressed="${activeAkshara === nk.primaryAkshara ? 'true' : 'false'}">${esc(nk.primaryAkshara)} (${locNum(nk.pada, lang)})</button>
            ${nk.otherPadas.map((p) => `<button type="button" class="chip-btn" data-nk-ax="${esc(p.akshara)}" aria-pressed="${activeAkshara === p.akshara ? 'true' : 'false'}">${esc(p.akshara)} (${locNum(p.pada, lang)})</button>`).join('')}
          </div>
          <div class="nk-chip-row">
            <span class="nk-row-lbl">${esc(lbl.rashiAk)}</span>
            ${nk.rashiAksharas.map((ax) => `<button type="button" class="chip-btn" data-nk-ax="${esc(ax)}" aria-pressed="${activeAkshara === ax ? 'true' : 'false'}">${esc(ax)}</button>`).join('')}
          </div>
          <div class="nk-chip-row">
            <button type="button" class="chip-btn" data-nk-gender="all" aria-pressed="${UI_STATE.gender === 'all' ? 'true' : 'false'}">${esc(lbl.genderAll)}</button>
            <button type="button" class="chip-btn" data-nk-gender="boy" aria-pressed="${UI_STATE.gender === 'boy' ? 'true' : 'false'}">${esc(lbl.genderBoy)}</button>
            <button type="button" class="chip-btn" data-nk-gender="girl" aria-pressed="${UI_STATE.gender === 'girl' ? 'true' : 'false'}">${esc(lbl.genderGirl)}</button>
          </div>
        </div>

        ${shortlistHtml}
        <div class="nk-names-wrap">${namesHtml}</div>
      </div>`;

    // Bind events
    const toast = (m) => { if (global.SP.AppContext && global.SP.AppContext.showToast) global.SP.AppContext.showToast(m); };
    const dateInp = container.querySelector('#nkDateInp');
    if (dateInp) dateInp.onchange = () => {
      const p = dateInp.value.split('-').map(Number);
      if (p.length === 3 && p[0] > 1800) { UI_STATE.year = p[0]; UI_STATE.month0 = p[1] - 1; UI_STATE.day = p[2]; UI_STATE.selectedAkshara = ''; renderNamakaranPanel(container); }
    };
    const timeInp = container.querySelector('#nkTimeInp');
    if (timeInp) timeInp.onchange = () => {
      const p = timeInp.value.split(':').map(Number);
      if (p.length >= 2) { UI_STATE.hour = p[0]; UI_STATE.minute = p[1]; UI_STATE.selectedAkshara = ''; renderNamakaranPanel(container); }
    };
    const citySel = container.querySelector('#nkCitySel');
    if (citySel) citySel.onchange = () => {
      UI_STATE.cityId = citySel.value;
      if (UI_STATE.cityId === '__custom__' && UI_STATE.customLat === null) { UI_STATE.customLat = city.lat; UI_STATE.customLon = city.lon; UI_STATE.customTz = city.tz; }
      UI_STATE.selectedAkshara = '';
      renderNamakaranPanel(container);
    };
    ['#nkLatInp', '#nkLonInp', '#nkTzInp'].forEach((sel) => {
      const el = container.querySelector(sel);
      if (el) el.onchange = () => {
        UI_STATE.customLat = Number(container.querySelector('#nkLatInp').value);
        UI_STATE.customLon = Number(container.querySelector('#nkLonInp').value);
        UI_STATE.customTz = Number(container.querySelector('#nkTzInp').value);
        renderNamakaranPanel(container);
      };
    });
    const nowBtn = container.querySelector('#nkNowBtn');
    if (nowBtn) nowBtn.onclick = () => { initNowIfNeeded(true); renderNamakaranPanel(container); };
    const resetAx = container.querySelector('#nkResetAxBtn');
    if (resetAx) resetAx.onclick = () => { UI_STATE.selectedAkshara = ''; renderNamakaranPanel(container); };
    container.querySelectorAll('[data-nk-ax]').forEach((b) => b.onclick = () => { UI_STATE.selectedAkshara = b.dataset.nkAx; UI_STATE.showLimit = 24; renderNamakaranPanel(container); });
    container.querySelectorAll('[data-nk-gender]').forEach((b) => b.onclick = () => { UI_STATE.gender = b.dataset.nkGender; UI_STATE.showLimit = 24; renderNamakaranPanel(container); });
    const moreB = container.querySelector('#nkShowMoreBtn');
    if (moreB) moreB.onclick = () => { UI_STATE.showLimit += 36; renderNamakaranPanel(container); };

    container.querySelectorAll('[data-nk-copy]').forEach((b) => b.onclick = async () => {
      try { await navigator.clipboard.writeText(b.dataset.nkCopy); } catch (_) {}
      toast(lang === 'en' ? 'Name copied!' : 'नाम कॉपी हो गया!');
    });
    container.querySelectorAll('[data-nk-fav]').forEach((b) => b.onclick = () => {
      if (!UI_STATE.data) return;
      const [n, src, vStr] = b.dataset.nkFav.split('|');
      const found = UI_STATE.data.names.find((x) => x.n === n && x.src === src && String(x.v) === vStr);
      if (found) {
        const res = toggleShortlist(found);
        toast(res.saved ? (lang === 'en' ? 'Added to shortlist' : 'पसंदीदा सूची में जोड़ा गया') : (lang === 'en' ? 'Removed from shortlist' : 'सूची से हटाया गया'));
        renderNamakaranPanel(container);
      }
    });
    container.querySelectorAll('[data-nk-rm]').forEach((b) => b.onclick = () => {
      const [n, src, vStr] = b.dataset.nkRm.split('|');
      const list = loadShortlist().filter((x) => `${x.n}|${x.src}|${x.v}` !== `${n}|${src}|${vStr}`);
      saveShortlist(list);
      renderNamakaranPanel(container);
    });

    const copySumBtn = container.querySelector('#nkCopySummaryBtn');
    if (copySumBtn) copySumBtn.onclick = async () => {
      const txt = buildNamakaranSummaryText(nk, city, loadShortlist(), activeAkshara, lang);
      try { await navigator.clipboard.writeText(txt); } catch (_) {}
      toast(lang === 'en' ? 'Namakaran summary copied!' : 'नामकरण सारांश कॉपी हो गया!');
    };
    const shareBtn = container.querySelector('#nkSharePatrikaBtn');
    if (shareBtn) shareBtn.onclick = async () => {
      const sl = loadShortlist();
      const blob = await renderNamakaranPatrikaPNG(nk, city, sl, activeAkshara, lang);
      const txt = buildNamakaranSummaryText(nk, city, sl, activeAkshara, lang);
      if (blob && navigator.canShare) {
        const file = new File([blob], `namakaran-patrika-${dateVal}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          try { await navigator.share({ title: lbl.title, text: txt, files: [file] }); return; } catch (_) {}
        }
      }
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `namakaran-patrika-${dateVal}.png`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        toast(lang === 'en' ? 'Namakaran Patrika PNG downloaded!' : 'नामकरण पत्रिका PNG डाउनलोड हुई!');
      }
    };

    if (!UI_STATE.data && typeof fetch === 'function') {
      loadNamakaranData().then(() => {
        if (container.isConnected) renderNamakaranPanel(container);
      }).catch(() => {
        const nw = container.querySelector('.nk-names-wrap');
        if (nw) nw.innerHTML = `<div class="empty-state">${esc(lang === 'en' ? 'Unable to load Sahasranama names offline yet. Please refresh once online.' : 'सहस्रनाम सूची अभी उपलब्ध नहीं है।')}</div>`;
      });
    }
  }

  global.SP = global.SP || {};
  global.SP.Namakaran = {
    NAKSHATRA_108_PADAS,
    RASHI_LORDS,
    NAK_LORDS,
    computeNamakaran,
    suggestNames,
    loadNamakaranData,
    setNamakaranData,
    loadShortlist,
    toggleShortlist,
    buildNamakaranSummaryText,
    renderNamakaranPatrikaPNG,
    renderNamakaranPanel
  };
})(window);
