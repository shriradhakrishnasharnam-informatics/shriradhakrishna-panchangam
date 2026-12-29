/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — Complete 11-Module Daily Muhurat Engine
 * Choghadiya, Gauri Panchangam, Hora, Udaya Lagna, Chandrabalam, Tarabalam,
 * Panchak Rahit, Do Ghati (30 Muhurtas), Panjika Yoga, Jain Pachchakkhan, Panch Pakshi.
 */

(function (root) {
  'use strict';

  const A = () => (root.SP && root.SP.Astronomy) || (typeof globalThis !== 'undefined' && globalThis.SP && globalThis.SP.Astronomy);
  const PD = () => (root.SP && root.SP.PanchangDeep) || (typeof globalThis !== 'undefined' && globalThis.SP && globalThis.SP.PanchangDeep);

  const DEG = Math.PI / 180;
  function norm360(x) {
    return ((x % 360) + 360) % 360;
  }

  // Unified 12h / 24h / 24h+ time formatter relative to a civil day start in tzHours
  function formatSlotTime(ms, civilDate, tzHours, mode) {
    if (ms === null || ms === undefined || isNaN(ms)) return '—';
    const fmtMode = mode || '12h';
    const tzMs = tzHours * 3600000;
    const localDt = new Date(ms + tzMs);
    const civilMidnightUtc = Date.UTC(civilDate.year, civilDate.month0, civilDate.day);
    const localMidnightUtc = Date.UTC(localDt.getUTCFullYear(), localDt.getUTCMonth(), localDt.getUTCDate());
    const dayDiff = Math.round((localMidnightUtc - civilMidnightUtc) / 86400000);
    let hh = localDt.getUTCHours();
    const mm = localDt.getUTCMinutes();
    if (fmtMode === '24h+') {
      const hPlus = hh + Math.max(0, dayDiff) * 24;
      return `${String(hPlus).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    }
    if (fmtMode === '24h') {
      const base = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
      return dayDiff > 0 ? `${base} (+${dayDiff})` : base;
    }
    const ampm = hh >= 12 ? 'PM' : 'AM';
    let h12 = hh % 12;
    if (h12 === 0) h12 = 12;
    const base = `${h12}:${String(mm).padStart(2, '0')} ${ampm}`;
    return dayDiff > 0 ? `${base} (+${dayDiff})` : base;
  }

  function formatCountdown(remMs) {
    if (remMs <= 0) return '00:00:00';
    const sec = Math.floor(remMs / 1000);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function overlaps(aStart, aEnd, bStart, bEnd) {
    if (bStart === null || bEnd === null || bStart === undefined || bEnd === undefined) return false;
    return Math.max(aStart, bStart) < Math.min(aEnd, bEnd);
  }

  // 1. CHOGHADIYA (8 Day + 8 Night, with Rahu Kaal, Vaar Vela, Kaal Vela, Kaal Ratri overlaps)
  const CHOG_META = {
    udveg: { en: 'Udveg', hi: 'उद्वेग', sa: 'उद्वेगः', quality: 'bad', rating: { en: 'Inauspicious', hi: 'अशुभ', sa: 'अशुभम्' } },
    chal:  { en: 'Char',  hi: 'चर',    sa: 'चरः',    quality: 'neutral', rating: { en: 'Neutral / Travel', hi: 'सामान्य / यात्रा', sa: 'सामान्यम् / यात्रा' } },
    labh:  { en: 'Labh',  hi: 'लाभ',   sa: 'लाभः',   quality: 'good', rating: { en: 'Gain / Business', hi: 'उत्तम / लाभ', sa: 'उत्तमम् / लाभः' } },
    amrit: { en: 'Amrit', hi: 'अमृत',  sa: 'अमृतम्', quality: 'good', rating: { en: 'Best / Auspicious', hi: 'सर्वोत्तम / अमृत', sa: 'सर्वोत्तमम्' } },
    kaal:  { en: 'Kaal',  hi: 'काल',   sa: 'कालः',   quality: 'bad', rating: { en: 'Loss / Avoid', hi: 'अशुभ / हानि', sa: 'अशुभम् / हानिः' } },
    shubh: { en: 'Shubh', hi: 'शुभ',   sa: 'शुभः',   quality: 'good', rating: { en: 'Auspicious', hi: 'शुभ', sa: 'शुभम्' } },
    rog:   { en: 'Rog',   hi: 'रोग',   sa: 'रोगः',   quality: 'bad', rating: { en: 'Disease / Avoid', hi: 'अशुभ / रोग', sa: 'अशुभम् / रोगः' } }
  };

  // Day starts with weekday lord (Sun->Udveg, Mon->Amrit, Tue->Rog, Wed->Labh, Thu->Shubh, Fri->Chal, Sat->Kaal)
  const CHOG_CYCLE = ['udveg', 'chal', 'labh', 'amrit', 'kaal', 'shubh', 'rog'];
  const CHOG_DAY_START = [0, 3, 6, 2, 5, 1, 4];
  const CHOG_NIGHT_ORDER = ['shubh', 'amrit', 'chal', 'rog', 'kaal', 'labh', 'udveg'];
  const CHOG_NIGHT_START = [0, 2, 4, 6, 1, 3, 5];

  // Classic Vela slots (1-indexed out of 8) per weekday (0=Sun..6=Sat)
  const VAAR_VELA_DAY = { 0: 4, 1: 7, 2: 2, 3: 5, 4: 8, 5: 3, 6: 6 };
  const KAAL_VELA_DAY = { 0: 5, 1: 2, 2: 6, 3: 3, 4: 7, 5: 4, 6: 1 };
  const KAAL_RATRI_NIGHT = { 0: 6, 1: 4, 2: 2, 3: 7, 4: 5, 5: 3, 6: 1 };
  const RAHU_KAAL_SLOT = [8, 2, 7, 5, 6, 4, 3]; // 1-indexed out of 8 day slots

  function computeChoghadiya(wd, sunriseMs, sunsetMs, nextSunriseMs, nowMs) {
    const daySlot = (sunsetMs - sunriseMs) / 8;
    const nightSlot = (nextSunriseMs - sunsetMs) / 8;
    const rahuStart = sunriseMs + (RAHU_KAAL_SLOT[wd] - 1) * daySlot;
    const rahuEnd = rahuStart + daySlot;

    const day = [];
    for (let i = 0; i < 8; i++) {
      const k = CHOG_CYCLE[(CHOG_DAY_START[wd] + i) % 7];
      const startMs = sunriseMs + i * daySlot;
      const endMs = startMs + daySlot;
      const warnings = [];
      if (overlaps(startMs, endMs, rahuStart, rahuEnd)) warnings.push('rahu');
      if (i + 1 === VAAR_VELA_DAY[wd]) warnings.push('vaarVela');
      if (i + 1 === KAAL_VELA_DAY[wd]) warnings.push('kaalVela');
      day.push({
        index: i + 1,
        period: 'day',
        key: k,
        ...CHOG_META[k],
        startMs,
        endMs,
        warnings,
        active: nowMs >= startMs && nowMs < endMs,
        remainingMs: nowMs >= startMs && nowMs < endMs ? endMs - nowMs : 0
      });
    }

    const night = [];
    for (let i = 0; i < 8; i++) {
      const k = CHOG_NIGHT_ORDER[(CHOG_NIGHT_START[wd] + i) % 7];
      const startMs = sunsetMs + i * nightSlot;
      const endMs = startMs + nightSlot;
      const warnings = [];
      if (i + 1 === KAAL_RATRI_NIGHT[wd]) warnings.push('kaalRatri');
      night.push({
        index: i + 1,
        period: 'night',
        key: k,
        ...CHOG_META[k],
        startMs,
        endMs,
        warnings,
        active: nowMs >= startMs && nowMs < endMs,
        remainingMs: nowMs >= startMs && nowMs < endMs ? endMs - nowMs : 0
      });
    }

    const active = day.find((s) => s.active) || night.find((s) => s.active) || null;
    return { day, night, active };
  }

  // 2. GAURI PANCHANGAM (8 Day + 8 Night)
  const GAURI_NAMES = [
    { key: 'udyoga', en: 'Udyoga', hi: 'उद्योग', sa: 'उद्योगः', quality: 'good' },
    { key: 'amrita', en: 'Amrita', hi: 'अमृत', sa: 'अमृतम्', quality: 'good' },
    { key: 'roga',   en: 'Roga',   hi: 'रोग',   sa: 'रोगः',   quality: 'bad' },
    { key: 'labha',  en: 'Labha',  hi: 'लाभ',   sa: 'लाभः',   quality: 'good' },
    { key: 'dhana',  en: 'Dhana',  hi: 'धन',    sa: 'धनम्',   quality: 'good' },
    { key: 'shubha', en: 'Shubha', hi: 'शुभ',   sa: 'शुभम्',  quality: 'good' },
    { key: 'sora',   en: 'Sora (Chora)', hi: 'शोर (चोर)', sa: 'चोरः', quality: 'bad' },
    { key: 'visha',  en: 'Visha',  hi: 'विष',   sa: 'विषम्',  quality: 'bad' }
  ];
  const GAURI_DAY_START = [0, 1, 2, 3, 4, 5, 6];
  const GAURI_NIGHT_START = [4, 5, 6, 7, 0, 1, 2];

  function computeGauriPanchangam(wd, sunriseMs, sunsetMs, nextSunriseMs, nowMs) {
    const daySlot = (sunsetMs - sunriseMs) / 8;
    const nightSlot = (nextSunriseMs - sunsetMs) / 8;
    const day = [];
    const night = [];
    for (let i = 0; i < 8; i++) {
      const dm = GAURI_NAMES[(GAURI_DAY_START[wd] + i) % 8];
      const ds = sunriseMs + i * daySlot;
      const de = ds + daySlot;
      day.push({ index: i + 1, period: 'day', ...dm, startMs: ds, endMs: de, active: nowMs >= ds && nowMs < de });

      const nm = GAURI_NAMES[(GAURI_NIGHT_START[wd] + i) % 8];
      const ns = sunsetMs + i * nightSlot;
      const ne = ns + nightSlot;
      night.push({ index: i + 1, period: 'night', ...nm, startMs: ns, endMs: ne, active: nowMs >= ns && nowMs < ne });
    }
    return { day, night };
  }

  // 3. HORA (24 Contiguous Chaldean Order Slots: 12 Day + 12 Night)
  const CHALDEAN_ORDER = [
    { key: 'saturn',  en: 'Saturn (Shani)',   hi: 'शनि',   sa: 'शनिः',   temp: { en: 'Patience & Discipline', hi: 'धैर्य व श्रम', sa: 'धैर्यं श्रमश्च' }, quality: 'bad' },
    { key: 'jupiter', en: 'Jupiter (Guru)',   hi: 'गुरु',  sa: 'गुरुः',  temp: { en: 'Wisdom & Prosperity', hi: 'ज्ञान व शुभकार्य', sa: 'ज्ञानं शुभं च' }, quality: 'good' },
    { key: 'mars',    en: 'Mars (Mangala)',   hi: 'मंगल',  sa: 'मङ्गलः', temp: { en: 'Courage & Action', hi: 'साहस व ऊर्जा', sa: 'साहसं पराक्रमः' }, quality: 'bad' },
    { key: 'sun',     en: 'Sun (Surya)',      hi: 'सूर्य', sa: 'सूर्यः', temp: { en: 'Authority & Vitality', hi: 'तेज व नेतृत्व', sa: 'तेजः नेतृत्वम्' }, quality: 'neutral' },
    { key: 'venus',   en: 'Venus (Shukra)',   hi: 'शुक्र', sa: 'शुक्रः', temp: { en: 'Arts & Harmony', hi: 'कला व सौहार्द', sa: 'कला सौहार्दम्' }, quality: 'good' },
    { key: 'mercury', en: 'Mercury (Budha)',  hi: 'बुध',   sa: 'बुधः',   temp: { en: 'Trade & Learning', hi: 'व्यापार व विद्या', sa: 'व्यापारः विद्या' }, quality: 'good' },
    { key: 'moon',    en: 'Moon (Chandra)',   hi: 'चन्द्र', sa: 'चन्द्रः', temp: { en: 'Calm & Travel', hi: 'सौम्यता व यात्रा', sa: 'सौम्यता यात्रा' }, quality: 'good' }
  ];
  // Weekday 0=Sun->3, 1=Mon->6, 2=Tue->2, 3=Wed->5, 4=Thu->1, 5=Fri->4, 6=Sat->0
  const HORA_WEEKDAY_IDX = [3, 6, 2, 5, 1, 4, 0];

  function computeHora(wd, sunriseMs, sunsetMs, nextSunriseMs, nowMs) {
    const startIdx = HORA_WEEKDAY_IDX[wd];
    const dayDur = (sunsetMs - sunriseMs) / 12;
    const nightDur = (nextSunriseMs - sunsetMs) / 12;
    const slots = [];
    for (let i = 0; i < 12; i++) {
      const m = CHALDEAN_ORDER[(startIdx + i) % 7];
      const s = sunriseMs + i * dayDur;
      const e = s + dayDur;
      slots.push({ index: i + 1, period: 'day', ...m, startMs: s, endMs: e, active: nowMs >= s && nowMs < e, remainingMs: nowMs >= s && nowMs < e ? e - nowMs : 0 });
    }
    for (let i = 0; i < 12; i++) {
      const m = CHALDEAN_ORDER[(startIdx + 12 + i) % 7];
      const s = sunsetMs + i * nightDur;
      const e = s + nightDur;
      slots.push({ index: 13 + i, period: 'night', ...m, startMs: s, endMs: e, active: nowMs >= s && nowMs < e, remainingMs: nowMs >= s && nowMs < e ? e - nowMs : 0 });
    }
    return { slots, active: slots.find((s) => s.active) || null };
  }

  // 4. UDAYA LAGNA (12 Rising Sidereal Signs from Sunrise -> Next Sunrise)
  const RASHIS = [
    { idx: 0, en: 'Mesha (Aries)',       hi: 'मेष',     sa: 'मेषः',     sym: '♈', lord: 'Mars' },
    { idx: 1, en: 'Vrishabha (Taurus)',  hi: 'वृषभ',    sa: 'वृषभः',    sym: '♉', lord: 'Venus' },
    { idx: 2, en: 'Mithuna (Gemini)',    hi: 'मिथुन',   sa: 'मिथुनम्',  sym: '♊', lord: 'Mercury' },
    { idx: 3, en: 'Karka (Cancer)',      hi: 'कर्क',    sa: 'कर्कः',    sym: '♋', lord: 'Moon' },
    { idx: 4, en: 'Simha (Leo)',         hi: 'सिंह',    sa: 'सिंहः',    sym: '♌', lord: 'Sun' },
    { idx: 5, en: 'Kanya (Virgo)',       hi: 'कन्या',   sa: 'कन्या',    sym: '♍', lord: 'Mercury' },
    { idx: 6, en: 'Tula (Libra)',        hi: 'तुला',    sa: 'तुला',     sym: '♎', lord: 'Venus' },
    { idx: 7, en: 'Vrischika (Scorpio)', hi: 'वृश्चिक', sa: 'वृश्चिकः', sym: '♏', lord: 'Mars' },
    { idx: 8, en: 'Dhanu (Sagittarius)', hi: 'धनु',     sa: 'धनुः',     sym: '♐', lord: 'Jupiter' },
    { idx: 9, en: 'Makara (Capricorn)',  hi: 'मकर',    sa: 'मकरः',    sym: '♑', lord: 'Saturn' },
    { idx: 10, en: 'Kumbha (Aquarius)',  hi: 'कुम्भ',   sa: 'कुम्भः',   sym: '♒', lord: 'Saturn' },
    { idx: 11, en: 'Meena (Pisces)',     hi: 'मीन',     sa: 'मीनः',    sym: '♓', lord: 'Jupiter' }
  ];

  function getSiderealAscendant(ms, latDeg, lonDeg, ayanSys) {
    const astro = A();
    const jd = astro.msToJD(ms);
    const T = (jd - 2451545.0) / 36525.0;
    // Greenwich Mean Sidereal Time in degrees
    let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T;
    gmst = norm360(gmst);
    const lst = norm360(gmst + lonDeg) * DEG;
    const eps = (23.439291 - 0.0130042 * T) * DEG;
    const phi = latDeg * DEG;
    const num = Math.cos(lst);
    const den = -(Math.sin(lst) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps));
    const tropAsc = norm360(Math.atan2(num, den) / DEG);
    const ayan = PD() ? PD().getAyanamsaBySystem(jd, ayanSys) : astro.getLahiriAyanamsa(jd);
    return norm360(tropAsc - ayan);
  }

  function computeUdayaLagna(sunriseMs, nextSunriseMs, latDeg, lonDeg, ayanSys, nowMs) {
    const stepMs = 5 * 60000;
    const startAsc = getSiderealAscendant(sunriseMs, latDeg, lonDeg, ayanSys);
    let curSign = Math.floor(startAsc / 30) % 12;
    const slots = [{
      rashiIdx: curSign,
      ...RASHIS[curSign],
      startMs: sunriseMs,
      endMs: nextSunriseMs
    }];

    for (let t = sunriseMs + stepMs; t < nextSunriseMs && slots.length < 13; t += stepMs) {
      const asc = getSiderealAscendant(t, latDeg, lonDeg, ayanSys);
      const s = Math.floor(asc / 30) % 12;
      if (s !== curSign) {
        let lo = t - stepMs;
        let hi = t;
        for (let i = 0; i < 16; i++) {
          const mid = 0.5 * (lo + hi);
          const msSign = Math.floor(getSiderealAscendant(mid, latDeg, lonDeg, ayanSys) / 30) % 12;
          if (msSign === curSign) lo = mid;
          else hi = mid;
        }
        const xMs = 0.5 * (lo + hi);
        slots[slots.length - 1].endMs = xMs;
        curSign = s;
        slots.push({
          rashiIdx: curSign,
          ...RASHIS[curSign],
          startMs: xMs,
          endMs: nextSunriseMs
        });
      }
    }
    slots[slots.length - 1].endMs = nextSunriseMs;
    const finalSlots = slots.map((sl, i) => ({
      ...sl,
      index: i + 1,
      active: nowMs >= sl.startMs && nowMs < sl.endMs,
      remainingMs: nowMs >= sl.startMs && nowMs < sl.endMs ? sl.endMs - nowMs : 0
    }));
    return { slots: finalSlots, active: finalSlots.find((s) => s.active) || null };
  }

  // 5. CHANDRABALAM (Houses 1,3,6,7,10,11 from Janma Rashi auspicious — split on sign transition!)
  function evalRashiChandrabalam(moonRashiIdx) {
    const goodHouses = new Set([1, 3, 6, 7, 10, 11]);
    return RASHIS.map((r) => {
      const house = ((moonRashiIdx - r.idx + 12) % 12) + 1;
      const isGood = goodHouses.has(house);
      const isAshtama = house === 8;
      return {
        ...r,
        house,
        status: isGood ? 'good' : (isAshtama ? 'bad' : 'neutral'),
        label: isGood
          ? { en: 'Auspicious', hi: 'शुभ', sa: 'शुभम्' }
          : (isAshtama ? { en: 'Ashtama Chandra (Avoid)', hi: 'अष्टम चन्द्र (वर्ज्य)', sa: 'अष्टमचन्द्रः (वर्ज्यम्)' }
                       : { en: 'Weak / Caution', hi: 'सामान्य / मध्यम', sa: 'सामान्यम्' })
      };
    });
  }

  function computeChandrabalam(sunriseMs, nextSunriseMs, ayanSys) {
    const astro = A();
    const moonSignAt = (ms) => {
      const jd = astro.msToJD(ms);
      const ayan = PD() ? PD().getAyanamsaBySystem(jd, ayanSys) : astro.getLahiriAyanamsa(jd);
      return Math.floor(norm360(astro.getLunarLongitude(jd) - ayan) / 30) % 12;
    };
    const startSign = moonSignAt(sunriseMs);
    let transitionMs = null;
    let nextSign = null;
    const step = 15 * 60000;
    for (let t = sunriseMs + step; t <= nextSunriseMs; t += step) {
      const s = moonSignAt(t);
      if (s !== startSign) {
        let lo = t - step;
        let hi = t;
        for (let i = 0; i < 16; i++) {
          const mid = 0.5 * (lo + hi);
          if (moonSignAt(mid) === startSign) lo = mid;
          else hi = mid;
        }
        transitionMs = 0.5 * (lo + hi);
        nextSign = s;
        break;
      }
    }
    return {
      beforeSign: RASHIS[startSign],
      beforeList: evalRashiChandrabalam(startSign),
      transitionMs,
      afterSign: nextSign !== null ? RASHIS[nextSign] : null,
      afterList: nextSign !== null ? evalRashiChandrabalam(nextSign) : null
    };
  }

  // 6. TARABALAM (All 27 Nakshatras -> 9 Taras — split on Nakshatra transition!)
  const NAKSHATRAS_27 = [
    ['Ashwini', 'अश्विनी'], ['Bharani', 'भरणी'], ['Krittika', 'कृत्तिका'],
    ['Rohini', 'रोहिणी'], ['Mrigashira', 'मृगशिरा'], ['Ardra', 'आर्द्रा'],
    ['Punarvasu', 'पुनर्वसु'], ['Pushya', 'पुष्य'], ['Ashlesha', 'आश्लेषा'],
    ['Magha', 'मघा'], ['Purva Phalguni', 'पूर्वाफाल्गुनी'], ['Uttara Phalguni', 'उत्तराफाल्गुनी'],
    ['Hasta', 'हस्त'], ['Chitra', 'चित्रा'], ['Swati', 'स्वाती'],
    ['Vishakha', 'विशाखा'], ['Anuradha', 'अनुराधा'], ['Jyeshtha', 'ज्येष्ठा'],
    ['Mula', 'मूल'], ['Purva Ashadha', 'पूर्वाषाढ़ा'], ['Uttara Ashadha', 'उत्तराषाढ़ा'],
    ['Shravana', 'श्रवण'], ['Dhanishtha', 'धनिष्ठा'], ['Shatabhisha', 'शतभिषा'],
    ['Purva Bhadrapada', 'पूर्वाभाद्रपद'], ['Uttara Bhadrapada', 'उत्तराभाद्रपद'], ['Revati', 'रेवती']
  ];

  const TARA_9 = [
    { num: 1, en: 'Janma',       hi: 'जन्म',      status: 'neutral' },
    { num: 2, en: 'Sampat',      hi: 'सम्पत्',    status: 'good' },
    { num: 3, en: 'Vipat',       hi: 'विपत्',     status: 'bad' },
    { num: 4, en: 'Kshema',      hi: 'क्षेम',     status: 'good' },
    { num: 5, en: 'Pratyak',     hi: 'प्रत्यक्',  status: 'bad' },
    { num: 6, en: 'Sadhana',     hi: 'साधन',     status: 'good' },
    { num: 7, en: 'Naidhana',    hi: 'नैधन',     status: 'bad' },
    { num: 8, en: 'Mitra',       hi: 'मित्र',     status: 'good' },
    { num: 9, en: 'Param Mitra', hi: 'परम मित्र', status: 'good' }
  ];

  function evalNakshatraTarabalam(dayNakIdx) {
    return NAKSHATRAS_27.map((row, janmaIdx) => {
      const dist = ((dayNakIdx - janmaIdx + 27) % 27) + 1;
      const taraIdx = (dist - 1) % 9;
      return {
        nakIdx: janmaIdx,
        en: row[0],
        hi: row[1],
        tara: TARA_9[taraIdx]
      };
    });
  }

  function computeTarabalam(sunriseMs, nextSunriseMs, ayanSys) {
    const astro = A();
    const nakAt = (ms) => {
      const jd = astro.msToJD(ms);
      const ayan = PD() ? PD().getAyanamsaBySystem(jd, ayanSys) : astro.getLahiriAyanamsa(jd);
      return Math.floor(norm360(astro.getLunarLongitude(jd) - ayan) / (360 / 27)) % 27;
    };
    const startNak = nakAt(sunriseMs);
    let transitionMs = null;
    let nextNak = null;
    const step = 15 * 60000;
    for (let t = sunriseMs + step; t <= nextSunriseMs; t += step) {
      const n = nakAt(t);
      if (n !== startNak) {
        let lo = t - step;
        let hi = t;
        for (let i = 0; i < 16; i++) {
          const mid = 0.5 * (lo + hi);
          if (nakAt(mid) === startNak) lo = mid;
          else hi = mid;
        }
        transitionMs = 0.5 * (lo + hi);
        nextNak = n;
        break;
      }
    }
    return {
      beforeNak: { idx: startNak, en: NAKSHATRAS_27[startNak][0], hi: NAKSHATRAS_27[startNak][1] },
      beforeList: evalNakshatraTarabalam(startNak),
      transitionMs,
      afterNak: nextNak !== null ? { idx: nextNak, en: NAKSHATRAS_27[nextNak][0], hi: NAKSHATRAS_27[nextNak][1] } : null,
      afterList: nextNak !== null ? evalNakshatraTarabalam(nextNak) : null
    };
  }

  // 7. PANCHAK RAHIT (Classical sum: Tithi + Vara + Nakshatra + Lagna mod 9)
  function computePanchakRahit(udayaLagna, tithiIdx, wd, nakIdx) {
    const PANCHAK_MAP = {
      1: { en: 'Mrityu Panchaka', hi: 'मृत्यु पंचक', sa: 'मृत्यु-पञ्चकम्', status: 'bad' },
      2: { en: 'Agni Panchaka',   hi: 'अग्नि पंचक',  sa: 'अग्नि-पञ्चकम्',  status: 'bad' },
      4: { en: 'Raja Panchaka',   hi: 'राज पंचक',    sa: 'राज-पञ्चकम्',    status: 'bad' },
      6: { en: 'Chora Panchaka',  hi: 'चोर पंचक',    sa: 'चोर-पञ्चकम्',    status: 'bad' },
      8: { en: 'Roga Panchaka',   hi: 'रोग पंचक',    sa: 'रोग-पञ्चकम्',    status: 'bad' }
    };
    return udayaLagna.slots.map((sl) => {
      const sum = (tithiIdx + 1) + (wd + 1) + (nakIdx + 1) + (sl.rashiIdx + 1);
      const rem = sum % 9;
      const p = PANCHAK_MAP[rem] || { en: 'Panchak Rahit (Good)', hi: 'पंचक रहित (शुभ)', sa: 'पञ्चकरहितम् (शुभम्)', status: 'good' };
      return { ...sl, rem, panchak: p };
    });
  }

  // 8. DO GHATI MUHURAT (30 Vedic Muhurtas = 15 Day + 15 Night)
  const DO_GHATI_DAY = [
    ['Rudra', 'रुद्र', 'bad'], ['Ahi', 'आहि', 'bad'], ['Mitra', 'मित्र', 'good'],
    ['Pitru', 'पितृ', 'bad'], ['Vasu', 'वसु', 'good'], ['Varaha', 'वराह', 'good'],
    ['Vishwadeva', 'विश्वेदेव', 'good'], ['Vidhi (Abhijit)', 'विधि (अभिजित)', 'good'], ['Satamukhi', 'सतमखी', 'good'],
    ['Puruhuta', 'पुरुहूत', 'bad'], ['Vahini', 'वाहिनी', 'bad'], ['Naktankara', 'नक्तनकरा', 'bad'],
    ['Varuna', 'वरुण', 'good'], ['Aryaman', 'अर्यमा', 'good'], ['Bhaga', 'भग', 'bad']
  ];
  const DO_GHATI_NIGHT = [
    ['Girisha', 'गिरीश', 'bad'], ['Ajapada', 'अजपाद', 'bad'], ['Ahirbudhnya', 'अहिर्बुध्न्य', 'good'],
    ['Pushan', 'पूषा', 'good'], ['Ashwin', 'अश्विन', 'good'], ['Yama', 'यम', 'bad'],
    ['Agni', 'अग्नि', 'bad'], ['Vidhatr', 'विधातृ', 'good'], ['Kanda', 'कन्द', 'good'],
    ['Aditi', 'अदिति', 'good'], ['Jiva (Amrita)', 'जीव (अमृत)', 'good'], ['Vishnu', 'विष्णु', 'good'],
    ['Yumigadyuti', 'द्युमद्गद्युति', 'good'], ['Brahma', 'ब्रह्म', 'good'], ['Samudram', 'समुद्रम्', 'good']
  ];

  function computeDoGhatiMuhurat(sunriseMs, sunsetMs, nextSunriseMs, nowMs) {
    const dayM = (sunsetMs - sunriseMs) / 15;
    const nightM = (nextSunriseMs - sunsetMs) / 15;
    const day = DO_GHATI_DAY.map((row, i) => {
      const s = sunriseMs + i * dayM;
      const e = s + dayM;
      return { index: i + 1, period: 'day', en: row[0], hi: row[1], sa: row[1], status: row[2], startMs: s, endMs: e, active: nowMs >= s && nowMs < e };
    });
    const night = DO_GHATI_NIGHT.map((row, i) => {
      const s = sunsetMs + i * nightM;
      const e = s + nightM;
      return { index: 16 + i, period: 'night', en: row[0], hi: row[1], sa: row[1], status: row[2], startMs: s, endMs: e, active: nowMs >= s && nowMs < e };
    });
    return { day, night };
  }

  // 9. PANJIKA YOGA (Summary auspicious day yogas)
  function computePanjikaYoga(deepPanchang) {
    const sh = deepPanchang.shubha;
    const list = [];
    if (sh.amritSiddhi) list.push({ en: 'Amrita Siddhi Yoga', hi: 'अमृत सिद्धि योग', sa: 'अमृतसिद्धियोगः', status: 'good' });
    if (sh.sarvarthaSiddhi) list.push({ en: 'Sarvartha Siddhi Yoga', hi: 'सर्वार्थ सिद्धि योग', sa: 'सर्वार्थसिद्धियोगः', status: 'good' });
    if (sh.raviYoga) list.push({ en: 'Ravi Yoga', hi: 'रवि योग', sa: 'रवियोगः', status: 'good' });
    if (sh.tripushkara) list.push({ en: 'Tripushkara Yoga', hi: 'त्रिपुष्कर योग', sa: 'त्रिपुष्करयोगः', status: 'neutral' });
    if (sh.dwipushkara) list.push({ en: 'Dwipushkara Yoga', hi: 'द्विपुष्कर योग', sa: 'द्विपुष्करयोगः', status: 'neutral' });
    const wd = deepPanchang.civil.weekday;
    const nakIdx = deepPanchang.base.nakshatra ? deepPanchang.base.nakshatra.idx : 0;
    if (wd === 0 && nakIdx === 7) list.push({ en: 'Ravi Pushya Yoga', hi: 'रवि पुष्य योग', sa: 'रविपुष्ययोगः', status: 'good' });
    if (wd === 4 && nakIdx === 7) list.push({ en: 'Guru Pushya Yoga', hi: 'गुरु पुष्य योग', sa: 'गुरुपुष्ययोगः', status: 'good' });
    if (!list.length) list.push({ en: 'No special Panjika Yoga today', hi: 'आज विशेष पंजिका योग नहीं', sa: 'अद्य विशेषयोगो नास्ति', status: 'neutral' });
    return list;
  }

  // 10. JAIN PACHCHAKKHAN
  function computeJainPachchakkhan(sunriseMs, sunsetMs) {
    const din = sunsetMs - sunriseMs;
    return [
      { key: 'navkarshi',   en: 'Navkarshi',     hi: 'नवकारसी',     sa: 'नवकारसी',     timeMs: sunriseMs + 48 * 60000, desc: { en: '48 min after sunrise', hi: 'सूर्योदय के ४८ मिनट बाद' } },
      { key: 'porishi',     en: 'Porishi',       hi: 'पोरिसी',      sa: 'पोरिसी',      timeMs: sunriseMs + din / 4,    desc: { en: '1/4th of day length', hi: 'दिनमान का चौथा भाग' } },
      { key: 'sadhPorishi', en: 'Sadh-Porishi',  hi: 'साढ़-पोरिसी',  sa: 'सार्धपोरिसी',  timeMs: sunriseMs + (din * 3) / 8, desc: { en: '3/8th of day length', hi: 'दिनमान का ३/८ भाग' } },
      { key: 'purimaddha',  en: 'Purimaddha',    hi: 'पुरिमद्ध',    sa: 'पुरिमद्धः',    timeMs: sunriseMs + din / 2,    desc: { en: 'Solar noon (1/2 day)', hi: 'मध्याह्न (दिनमान आधा)' } },
      { key: 'avaddha',     en: 'Avaddha',       hi: 'अवद्ध',       sa: 'अवद्धः',       timeMs: sunriseMs + (din * 3) / 4, desc: { en: '3/4th of day length', hi: 'दिनमान का ३/४ भाग' } },
      { key: 'chauvihar',   en: 'Chauvihar',     hi: 'चौविहार',     sa: 'चतुर्विहारः',  timeMs: sunsetMs,               desc: { en: 'At Sunset (stop food & water)', hi: 'सूर्यास्त (अन्न-जल त्याग)' } }
    ];
  }

  // 11. PANCH PAKSHI (5 Birds across 5 Day + 5 Night Yamas)
  const BIRDS = [
    { key: 'vulture', en: 'Vulture (Giddh)', hi: 'गिद्ध', sa: 'गृध्रः' },
    { key: 'owl',     en: 'Owl (Ullu)',      hi: 'उल्लू', sa: 'उलूकः' },
    { key: 'crow',    en: 'Crow (Kaua)',     hi: 'कौआ',  sa: 'काकः' },
    { key: 'cock',    en: 'Cock (Murga)',    hi: 'मुर्गा', sa: 'कुक्कुटः' },
    { key: 'peacock', en: 'Peacock (Mor)',   hi: 'मोर',  sa: 'मयूरः' }
  ];
  const BIRD_STATES = [
    { key: 'ruling',   en: 'Ruling (Best)',   hi: 'शासन (सर्वोत्तम)', status: 'good' },
    { key: 'eating',   en: 'Eating (Good)',   hi: 'भोजन (शुभ)',       status: 'good' },
    { key: 'walking',  en: 'Walking (Avg)',   hi: 'गमन (मध्यम)',     status: 'neutral' },
    { key: 'sleeping', en: 'Sleeping (Weak)', hi: 'शयन (कमज़ोर)',     status: 'bad' },
    { key: 'dying',    en: 'Dying (Avoid)',   hi: 'मरण (वर्ज्य)',     status: 'bad' }
  ];

  function computePanchPakshi(wd, isShukla, janmaNakIdx, sunriseMs, sunsetMs, nextSunriseMs) {
    // Map birth Nakshatra to Bird (Shukla vs Krishna order)
    const birdIdx = isShukla
      ? Math.min(4, Math.floor((janmaNakIdx || 0) / 5.5))
      : 4 - Math.min(4, Math.floor((janmaNakIdx || 0) / 5.5));
    const dayDur = (sunsetMs - sunriseMs) / 5;
    const nightDur = (nextSunriseMs - sunsetMs) / 5;
    const day = [];
    const night = [];
    for (let i = 0; i < 5; i++) {
      const ds = sunriseMs + i * dayDur;
      const dn = ns => BIRD_STATES[ns % 5];
      day.push({ yama: i + 1, startMs: ds, endMs: ds + dayDur, state: dn(birdIdx + wd + i) });
      const ns = sunsetMs + i * nightDur;
      night.push({ yama: i + 1, startMs: ns, endMs: ns + nightDur, state: dn(birdIdx + wd + 2 + i) });
    }
    return { bird: BIRDS[birdIdx], day, night };
  }

  function computeAll11Muhurtas(deepPanchang, lat, lon, opts) {
    const o = opts || {};
    const wd = deepPanchang.civil.weekday;
    const { sunriseMs, sunsetMs, nextSunriseMs } = deepPanchang.sunTimes;
    const nowMs = o.nowMs !== undefined ? o.nowMs : Date.now();
    const ayanSys = o.ayanamsha || deepPanchang.epochs.ayanamshaSystem || 'lahiri';
    const tithiIdx = deepPanchang.base.tithi ? deepPanchang.base.tithi.idx : 0;
    const nakIdx = deepPanchang.base.nakshatra ? deepPanchang.base.nakshatra.idx : 0;
    const isShukla = tithiIdx < 15;

    const choghadiya = computeChoghadiya(wd, sunriseMs, sunsetMs, nextSunriseMs, nowMs);
    const gauri = computeGauriPanchangam(wd, sunriseMs, sunsetMs, nextSunriseMs, nowMs);
    const hora = computeHora(wd, sunriseMs, sunsetMs, nextSunriseMs, nowMs);
    const udayaLagna = computeUdayaLagna(sunriseMs, nextSunriseMs, lat, lon, ayanSys, nowMs);
    const chandrabalam = computeChandrabalam(sunriseMs, nextSunriseMs, ayanSys);
    const tarabalam = computeTarabalam(sunriseMs, nextSunriseMs, ayanSys);
    const panchakRahit = computePanchakRahit(udayaLagna, tithiIdx, wd, nakIdx);
    const doGhati = computeDoGhatiMuhurat(sunriseMs, sunsetMs, nextSunriseMs, nowMs);
    const panjikaYoga = computePanjikaYoga(deepPanchang);
    const jainPachchakkhan = computeJainPachchakkhan(sunriseMs, sunsetMs);
    const panchPakshi = computePanchPakshi(wd, isShukla, o.janmaNakIdx || nakIdx, sunriseMs, sunsetMs, nextSunriseMs);

    return {
      choghadiya, gauri, hora, udayaLagna, chandrabalam,
      tarabalam, panchakRahit, doGhati, panjikaYoga,
      jainPachchakkhan, panchPakshi
    };
  }

  const api = {
    formatSlotTime,
    formatCountdown,
    computeChoghadiya,
    computeGauriPanchangam,
    computeHora,
    getSiderealAscendant,
    computeUdayaLagna,
    computeChandrabalam,
    computeTarabalam,
    computePanchakRahit,
    computeDoGhatiMuhurat,
    computePanjikaYoga,
    computeJainPachchakkhan,
    computePanchPakshi,
    computeAll11Muhurtas,
    RASHIS,
    NAKSHATRAS_27,
    TARA_9,
    BIRDS
  };

  root.SP = root.SP || {};
  root.SP.MuhurtaDeep = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
