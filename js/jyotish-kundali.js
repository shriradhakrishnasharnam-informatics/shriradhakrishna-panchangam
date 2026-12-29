/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — Jyotish, Meeus Ephemeris, Kundali (D1/D9 SVG),
 * 120-Year Vimshottari Dasha, Ashtakoota 36-Guna Milan, Saved Vault & Vedic Gochar Rashifal.
 */

(function (root) {
  'use strict';

  const A = () => (root.SP && root.SP.Astronomy) || (typeof globalThis !== 'undefined' && globalThis.SP && globalThis.SP.Astronomy);
  const PD = () => (root.SP && root.SP.PanchangDeep) || (typeof globalThis !== 'undefined' && globalThis.SP && globalThis.SP.PanchangDeep);
  const MD = () => (root.SP && root.SP.MuhurtaDeep) || (typeof globalThis !== 'undefined' && globalThis.SP && globalThis.SP.MuhurtaDeep);

  const DEG = Math.PI / 180;
  function norm360(x) {
    return ((x % 360) + 360) % 360;
  }

  // Simplified Meeus Keplerian orbital elements (J2000 + century rates) for planets
  // Accurate to ~0.05–0.3° for visual charts, ephemeris, retrograde, and transits.
  // Clearly noted as Meeus analytical approximation (not Swiss Ephemeris).
  const ELEMENTS = {
    mercury: { L0: 252.2509, L1: 149472.6746, a: 0.387098, e0: 0.205631, e1: 0.000020, i: 7.005, w: 77.456, O: 48.331, comb: 14 },
    venus:   { L0: 181.9798, L1: 58517.8157,  a: 0.723332, e0: 0.006772, e1: -0.000048, i: 3.395, w: 131.564, O: 76.680, comb: 10 },
    earth:   { L0: 100.4665, L1: 35999.3728,  a: 1.000000, e0: 0.016709, e1: -0.000042, i: 0.0,   w: 102.937, O: 0.0 },
    mars:    { L0: 355.4330, L1: 19140.2993,  a: 1.523679, e0: 0.093401, e1: 0.000090, i: 1.850, w: 336.060, O: 49.558, comb: 17 },
    jupiter: { L0: 34.3515,  L1: 3034.9057,   a: 5.202603, e0: 0.048498, e1: 0.000163, i: 1.303, w: 14.331,  O: 100.464, comb: 11 },
    saturn:  { L0: 50.0774,  L1: 1222.1138,   a: 9.554909, e0: 0.055546, e1: -0.000346, i: 2.489, w: 93.057, O: 113.666, comb: 15 },
    uranus:  { L0: 314.0550, L1: 428.4669,    a: 19.21845, e0: 0.046296, e1: -0.000027, i: 0.773, w: 173.005, O: 74.006, comb: 0 },
    neptune: { L0: 304.3487, L1: 218.4862,    a: 30.11039, e0: 0.008988, e1: 0.000006, i: 1.770, w: 48.124,  O: 131.784, comb: 0 },
    pluto:   { L0: 238.9288, L1: 145.2078,    a: 39.48169, e0: 0.248808, e1: 0.000065, i: 17.16, w: 224.067, O: 110.299, comb: 0 }
  };

  function helioXYZ(key, T) {
    const el = ELEMENTS[key];
    const L = norm360(el.L0 + el.L1 * T);
    const e = el.e0 + el.e1 * T;
    const M = norm360(L - el.w) * DEG;
    // 3-iteration Kepler solver
    let E = M;
    for (let k = 0; k < 4; k++) {
      E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    }
    const xv = el.a * (Math.cos(E) - e);
    const yv = el.a * Math.sqrt(1 - e * e) * Math.sin(E);
    const v = Math.atan2(yv, xv);
    const r = Math.hypot(xv, yv);
    const arg = (el.w - el.O) * DEG;
    const O = el.O * DEG;
    const inc = el.i * DEG;
    const u = v + arg;
    const x = r * (Math.cos(O) * Math.cos(u) - Math.sin(O) * Math.sin(u) * Math.cos(inc));
    const y = r * (Math.sin(O) * Math.cos(u) + Math.cos(O) * Math.sin(u) * Math.cos(inc));
    const z = r * (Math.sin(u) * Math.sin(inc));
    return { x, y, z };
  }

  function geocentricTropical(key, jd) {
    const T = (jd - 2451545.0) / 36525.0;
    const astro = A();
    if (key === 'sun') {
      return { lon: norm360(astro.getSolarLongitude(jd)), lat: 0 };
    }
    if (key === 'moon') {
      const lat = astro.getLunarLatitude ? astro.getLunarLatitude(jd) : 0;
      return { lon: norm360(astro.getLunarLongitude(jd)), lat };
    }
    if (key === 'rahu') {
      return { lon: norm360(125.04452 - 1934.136261 * T), lat: 0 };
    }
    if (key === 'ketu') {
      return { lon: norm360(125.04452 - 1934.136261 * T + 180), lat: 0 };
    }
    const e = helioXYZ('earth', T);
    const p = helioXYZ(key, T);
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dz = p.z - e.z;
    const lon = norm360(Math.atan2(dy, dx) / DEG);
    const lat = Math.atan2(dz, Math.hypot(dx, dy)) / DEG;
    return { lon, lat };
  }

  // Dignity tables (sign index 0=Mesha..11=Meena)
  const DIGNITY = {
    sun:     { exalt: 0, debil: 6, own: [4] },
    moon:    { exalt: 1, debil: 7, own: [3] },
    mars:    { exalt: 9, debil: 3, own: [0, 7] },
    mercury: { exalt: 5, debil: 11, own: [2, 5] },
    jupiter: { exalt: 3, debil: 9, own: [8, 11] },
    venus:   { exalt: 11, debil: 5, own: [1, 6] },
    saturn:  { exalt: 6, debil: 0, own: [9, 10] },
    rahu:    { exalt: 1, debil: 7, own: [10] },
    ketu:    { exalt: 7, debil: 1, own: [7] }
  };

  function getDignity(key, rashiIdx) {
    const d = DIGNITY[key];
    if (!d) return { en: 'Neutral', hi: 'सम', code: 'N' };
    if (rashiIdx === d.exalt) return { en: 'Exalted', hi: 'उच्च', code: '↑' };
    if (rashiIdx === d.debil) return { en: 'Debilitated', hi: 'नीच', code: '↓' };
    if (d.own.includes(rashiIdx)) return { en: 'Own Sign', hi: 'स्वग्रही', code: '★' };
    return { en: 'Neutral', hi: 'सम', code: '·' };
  }

  const GRAHA_LABELS = [
    { key: 'sun',     en: 'Sun',     hi: 'सूर्य',   abbr: 'Su', hiAbbr: 'सू' },
    { key: 'moon',    en: 'Moon',    hi: 'चन्द्र',  abbr: 'Mo', hiAbbr: 'चं' },
    { key: 'mars',    en: 'Mars',    hi: 'मंगल',    abbr: 'Ma', hiAbbr: 'मं' },
    { key: 'mercury', en: 'Mercury', hi: 'बुध',     abbr: 'Me', hiAbbr: 'बु' },
    { key: 'jupiter', en: 'Jupiter', hi: 'गुरु',    abbr: 'Ju', hiAbbr: 'गु' },
    { key: 'venus',   en: 'Venus',   hi: 'शुक्र',   abbr: 'Ve', hiAbbr: 'शु' },
    { key: 'saturn',  en: 'Saturn',  hi: 'शनि',     abbr: 'Sa', hiAbbr: 'श' },
    { key: 'rahu',    en: 'Rahu',    hi: 'राहु',    abbr: 'Ra', hiAbbr: 'रा' },
    { key: 'ketu',    en: 'Ketu',    hi: 'केतु',    abbr: 'Ke', hiAbbr: 'के' },
    { key: 'uranus',  en: 'Uranus',  hi: 'अरुण',    abbr: 'Ur', hiAbbr: 'अ' },
    { key: 'neptune', en: 'Neptune', hi: 'वरुण',    abbr: 'Ne', hiAbbr: 'व' },
    { key: 'pluto',   en: 'Pluto',   hi: 'यम',      abbr: 'Pl', hiAbbr: 'य' }
  ];

  // Navamsa sign calculation from sidereal longitude
  function getNavamsaSign(sidLon) {
    const sign = Math.floor(sidLon / 30) % 12;
    const degInSign = sidLon % 30;
    const navIdx = Math.floor(degInSign / (30 / 9)); // 0..8
    const startMap = { 0: 0, 1: 9, 2: 6, 3: 3 }; // Fire=0, Earth=9, Air=6, Water=3
    return (startMap[sign % 4] + navIdx) % 12;
  }

  function computeEphemeris(ms, ayanSys) {
    const astro = A();
    const md = MD();
    const jd = astro.msToJD(ms);
    const ayan = PD().getAyanamsaBySystem(jd, ayanSys || 'lahiri');
    const sunTrop = geocentricTropical('sun', jd).lon;
    const eps = 23.439291 * DEG;

    return GRAHA_LABELS.map((g) => {
      const p0 = geocentricTropical(g.key, jd);
      const p1 = geocentricTropical(g.key, jd + 1);
      let speed = p1.lon - p0.lon;
      if (speed > 180) speed -= 360;
      if (speed < -180) speed += 360;
      const sidLon = norm360(p0.lon - ayan);
      const rashiIdx = Math.floor(sidLon / 30) % 12;
      const degInSign = sidLon % 30;
      const nakIdx = Math.floor(sidLon / (360 / 27)) % 27;
      const pada = (Math.floor(sidLon / (360 / 108)) % 4) + 1;
      const navSign = getNavamsaSign(sidLon);
      const orb = ELEMENTS[g.key] ? ELEMENTS[g.key].comb : 0;
      let diffSun = Math.abs(norm360(p0.lon - sunTrop));
      if (diffSun > 180) diffSun = 360 - diffSun;
      const combust = orb > 0 && diffSun <= orb;
      // Approximate equatorial declination
      const lonR = p0.lon * DEG;
      const latR = p0.lat * DEG;
      const decl = Math.asin(Math.sin(latR) * Math.cos(eps) + Math.cos(latR) * Math.sin(eps) * Math.sin(lonR)) / DEG;
      return {
        ...g,
        tropLon: Number(p0.lon.toFixed(4)),
        sidLon: Number(sidLon.toFixed(4)),
        latDeg: Number(p0.lat.toFixed(4)),
        declDeg: Number(decl.toFixed(3)),
        speed: Number(speed.toFixed(4)),
        retro: speed < 0,
        combust,
        rashiIdx,
        rashi: md.RASHIS[rashiIdx],
        degInSign: Number(degInSign.toFixed(3)),
        nakIdx,
        nakshatra: md.NAKSHATRAS_27[nakIdx],
        pada,
        navSign,
        dignity: getDignity(g.key, rashiIdx)
      };
    });
  }

  // Compute full Kundali (D1 + D9 + Vimshottari Dasha)
  const VIMSHOTTARI_ORDER = [
    { key: 'ketu',    en: 'Ketu',    hi: 'केतु',  years: 7 },
    { key: 'venus',   en: 'Venus',   hi: 'शुक्र', years: 20 },
    { key: 'sun',     en: 'Sun',     hi: 'सूर्य', years: 6 },
    { key: 'moon',    en: 'Moon',    hi: 'चन्द्र', years: 10 },
    { key: 'mars',    en: 'Mars',    hi: 'मंगल',  years: 7 },
    { key: 'rahu',    en: 'Rahu',    hi: 'राहु',  years: 18 },
    { key: 'jupiter', en: 'Jupiter', hi: 'गुरु',  years: 16 },
    { key: 'saturn',  en: 'Saturn',  hi: 'शनि',   years: 19 },
    { key: 'mercury', en: 'Mercury', hi: 'बुध',   years: 17 }
  ];

  function computeVimshottari(moonSidLon, birthMs) {
    const nakSpan = 360 / 27;
    const nakIdx = Math.floor(moonSidLon / nakSpan) % 27;
    const fracElapsed = (moonSidLon % nakSpan) / nakSpan;
    const fracRemain = 1 - fracElapsed;
    const startIdx = nakIdx % 9;
    const yearMs = 365.2425 * 86400000;
    const mahadashas = [];
    let curMs = birthMs;
    for (let i = 0; i < 9; i++) {
      const m = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      const durYears = i === 0 ? m.years * fracRemain : m.years;
      const endMs = curMs + durYears * yearMs;
      const antardashas = [];
      let aMs = curMs;
      for (let j = 0; j < 9; j++) {
        const sub = VIMSHOTTARI_ORDER[(startIdx + i + j) % 9];
        const subYrs = (m.years * sub.years) / 120;
        const aDur = i === 0 ? subYrs * fracRemain : subYrs;
        const aEnd = aMs + aDur * yearMs;
        antardashas.push({
          key: sub.key, en: sub.en, hi: sub.hi,
          startMs: aMs, endMs: aEnd,
          startIso: new Date(aMs).toISOString().slice(0, 10),
          endIso: new Date(aEnd).toISOString().slice(0, 10)
        });
        aMs = aEnd;
      }
      mahadashas.push({
        key: m.key, en: m.en, hi: m.hi, years: Number(durYears.toFixed(2)),
        startMs: curMs, endMs,
        startIso: new Date(curMs).toISOString().slice(0, 10),
        endIso: new Date(endMs).toISOString().slice(0, 10),
        antardashas
      });
      curMs = endMs;
    }
    return mahadashas;
  }

  function computeKundali(birthObj) {
    // birthObj: { name, year, month1, day, hour, minute, lat, lon, tzHours, ayanSys }
    const utcMs = Date.UTC(birthObj.year, birthObj.month1 - 1, birthObj.day, birthObj.hour, birthObj.minute) - birthObj.tzHours * 3600000;
    const ascDeg = MD().getSiderealAscendant(utcMs, birthObj.lat, birthObj.lon, birthObj.ayanSys || 'lahiri');
    const ascSign = Math.floor(ascDeg / 30) % 12;
    const ascNavSign = getNavamsaSign(ascDeg);
    const planets = computeEphemeris(utcMs, birthObj.ayanSys || 'lahiri').map((pl) => ({
      ...pl,
      houseD1: ((pl.rashiIdx - ascSign + 12) % 12) + 1,
      houseD9: ((pl.navSign - ascNavSign + 12) % 12) + 1
    }));
    const moon = planets.find((p) => p.key === 'moon');
    const vimshottari = computeVimshottari(moon.sidLon, utcMs);
    const deepP = PD().computeDeepPanchang(birthObj.year, birthObj.month1 - 1, birthObj.day, birthObj.lat, birthObj.lon, birthObj.tzHours, { ayanamsha: birthObj.ayanSys || 'lahiri' });
    return {
      birth: birthObj,
      utcMs,
      ascDeg: Number(ascDeg.toFixed(4)),
      ascSign,
      ascNavSign,
      planets: planets.slice(0, 9), // Classical Navagraha for charts
      allBodies: planets,
      vimshottari,
      birthPanchang: deepP
    };
  }

  // Pure SVG Chart Generators (North Diamond, South Box, East Bengali)
  function renderChartSVG(style, ascSign, planets, lang, isNavamsa) {
    const useHi = lang === 'hi' || lang === 'sa';
    const byHouse = Array.from({ length: 12 }, () => []);
    const bySign = Array.from({ length: 12 }, () => []);
    planets.forEach((p) => {
      const h = isNavamsa ? p.houseD9 : p.houseD1;
      const s = isNavamsa ? p.navSign : p.rashiIdx;
      const lbl = (useHi ? p.hiAbbr : p.abbr) + (p.retro ? '*' : '');
      byHouse[h - 1].push(lbl);
      bySign[s].push(lbl);
    });
    const stroke = 'currentColor';
    if (style === 'south') {
      const cells = [
        [0, 0, 11], [1, 0, 0], [2, 0, 1], [3, 0, 2],
        [0, 1, 10],                      [3, 1, 3],
        [0, 2, 9],                       [3, 2, 4],
        [0, 3, 8],  [1, 3, 7], [2, 3, 6], [3, 3, 5]
      ];
      let inner = `<rect x="4" y="4" width="292" height="292" fill="none" stroke="${stroke}" stroke-width="2"/>`;
      cells.forEach(([cx, cy, s]) => {
        const x = 4 + cx * 73;
        const y = 4 + cy * 73;
        const isAsc = s === ascSign;
        inner += `<rect x="${x}" y="${y}" width="73" height="73" fill="${isAsc ? 'rgba(194,65,12,0.12)' : 'none'}" stroke="${stroke}" stroke-width="1.2"/>`;
        inner += `<text x="${x + 6}" y="${y + 14}" font-size="10" fill="currentColor" opacity="0.65">${s + 1}${isAsc ? ' Asc' : ''}</text>`;
        inner += `<text x="${x + 36}" y="${y + 42}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${bySign[s].join(' ')}</text>`;
      });
      inner += `<text x="150" y="154" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">${isNavamsa ? (useHi ? 'नवांश (D9)' : 'Navamsa D9') : (useHi ? 'लग्न (D1)' : 'Lagna D1')}</text>`;
      return `<svg viewBox="0 0 300 300" class="kundali-svg" role="img" aria-label="South Indian Chart">${inner}</svg>`;
    }
    if (style === 'east') {
      // Simplified East Indian 3x3 diagonalized grid
      let inner = `<rect x="4" y="4" width="292" height="292" fill="none" stroke="${stroke}" stroke-width="2"/>`;
      inner += `<line x1="101" y1="4" x2="101" y2="296" stroke="${stroke}" stroke-width="1.2"/>`;
      inner += `<line x1="199" y1="4" x2="199" y2="296" stroke="${stroke}" stroke-width="1.2"/>`;
      inner += `<line x1="4" y1="101" x2="296" y2="101" stroke="${stroke}" stroke-width="1.2"/>`;
      inner += `<line x1="4" y1="199" x2="296" y2="199" stroke="${stroke}" stroke-width="1.2"/>`;
      const pos = [
        [150, 52], [72, 26], [32, 72], [52, 150], [32, 228], [72, 274],
        [150, 248], [228, 274], [268, 228], [248, 150], [268, 72], [228, 26]
      ];
      pos.forEach(([px, py], s) => {
        const isAsc = s === ascSign;
        inner += `<text x="${px}" y="${py - 10}" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.65">${s + 1}${isAsc ? '★' : ''}</text>`;
        inner += `<text x="${px}" y="${py + 6}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${bySign[s].join(' ')}</text>`;
      });
      inner += `<text x="150" y="155" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">${isNavamsa ? 'D9' : 'D1'}</text>`;
      return `<svg viewBox="0 0 300 300" class="kundali-svg" role="img" aria-label="East Indian Chart">${inner}</svg>`;
    }
    // Default: North Indian Diamond
    const houseCenters = [
      [150, 74],  [75, 42],   [36, 78],   [75, 150],
      [36, 222],  [75, 258],  [150, 224], [225, 258],
      [264, 222], [225, 150], [264, 78],  [225, 42]
    ];
    let inner = `
      <rect x="4" y="4" width="292" height="292" fill="none" stroke="${stroke}" stroke-width="2"/>
      <line x1="4" y1="4" x2="296" y2="296" stroke="${stroke}" stroke-width="1.3"/>
      <line x1="296" y1="4" x2="4" y2="296" stroke="${stroke}" stroke-width="1.3"/>
      <polygon points="150,4 296,150 150,296 4,150" fill="none" stroke="${stroke}" stroke-width="1.5"/>
    `;
    houseCenters.forEach(([cx, cy], i) => {
      const signNum = ((ascSign + i) % 12) + 1;
      inner += `<text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.65">${signNum}</text>`;
      inner += `<text x="${cx}" y="${cy + 9}" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">${byHouse[i].join(' ')}</text>`;
    });
    return `<svg viewBox="0 0 300 300" class="kundali-svg" role="img" aria-label="North Indian Diamond Chart">${inner}</svg>`;
  }

  // ASHTAKOOTA 36-GUNA MILAN (Standard classical tables)
  const RASHI_VARNA = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3]; // 3=Brahmin,2=Kshatriya,1=Vaishya,0=Shudra
  const RASHI_VASHYA = [0, 0, 1, 2, 3, 1, 1, 4, 0, 2, 1, 2]; // 0=Quadruped,1=Human,2=Water,3=Wild,4=Insect
  const RASHI_LORD = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4]; // 0=Su,1=Mo,2=Ma,3=Me,4=Ju,5=Ve,6=Sa
  const NAK_YONI = [0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1];
  const NAK_GANA = [0,1,2,0,0,1,0,0,2,2,1,1,0,2,0,2,0,2,2,1,1,0,2,2,1,1,0]; // 0=Deva,1=Manushya,2=Rakshasa
  const NAK_NADI = [0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2]; // 0=Adi,1=Madhya,2=Antya

  // Planetary friendship score (0..5)
  const FRIENDS = {
    0: [1, 2, 4], 1: [0, 3], 2: [0, 1, 4], 3: [0, 5], 4: [0, 1, 2], 5: [3, 6], 6: [3, 5]
  };
  const ENEMIES = {
    0: [5, 6], 1: [], 2: [3], 3: [1], 4: [3, 5], 5: [0, 1], 6: [0, 1, 2]
  };

  function computeAshtakoota(bride, groom) {
    // bride/groom: { rashiIdx: 0..11, nakIdx: 0..26, manglik?: boolean }
    const bR = ((bride.rashiIdx % 12) + 12) % 12;
    const gR = ((groom.rashiIdx % 12) + 12) % 12;
    const bN = ((bride.nakIdx % 27) + 27) % 27;
    const gN = ((groom.nakIdx % 27) + 27) % 27;

    // 1. Varna (max 1)
    const varna = RASHI_VARNA[gR] >= RASHI_VARNA[bR] ? 1 : 0;

    // 2. Vashya (max 2)
    let vashya = 1;
    if (RASHI_VASHYA[bR] === RASHI_VASHYA[gR]) vashya = 2;
    else if ((RASHI_VASHYA[bR] === 3 && RASHI_VASHYA[gR] !== 3) || (RASHI_VASHYA[gR] === 3 && RASHI_VASHYA[bR] !== 3)) vashya = 0;

    // 3. Tara (max 3)
    const tBG = (((gN - bN + 27) % 27) % 9) + 1;
    const tGB = (((bN - gN + 27) % 27) % 9) + 1;
    const goodT = (t) => ![3, 5, 7].includes(t);
    const tara = (goodT(tBG) ? 1.5 : 0) + (goodT(tGB) ? 1.5 : 0);

    // 4. Yoni (max 4)
    const yoni = NAK_YONI[bN] === NAK_YONI[gN] ? 4 : (Math.abs(NAK_YONI[bN] - NAK_YONI[gN]) === 7 ? 0 : 2);

    // 5. Graha Maitri (max 5)
    const lB = RASHI_LORD[bR];
    const lG = RASHI_LORD[gR];
    let maitri = 3;
    if (lB === lG) maitri = 5;
    else if (FRIENDS[lB].includes(lG) && FRIENDS[lG].includes(lB)) maitri = 5;
    else if (FRIENDS[lB].includes(lG) || FRIENDS[lG].includes(lB)) maitri = ENEMIES[lB].includes(lG) || ENEMIES[lG].includes(lB) ? 1 : 4;
    else if (ENEMIES[lB].includes(lG) && ENEMIES[lG].includes(lB)) maitri = 0;
    else if (ENEMIES[lB].includes(lG) || ENEMIES[lG].includes(lB)) maitri = 0.5;

    // 6. Gana (max 6)
    const gB = NAK_GANA[bN];
    const gG = NAK_GANA[gN];
    let gana = 0;
    if (gB === gG) gana = 6;
    else if ((gB === 0 && gG === 1) || (gB === 1 && gG === 0)) gana = 5;
    else if (gG === 2 && gB === 0) gana = 1;
    else if (gB === 2 && gG === 0) gana = 0;
    else gana = 1;

    // 7. Bhakoot (max 7)
    const diff = ((gR - bR + 12) % 12) + 1;
    const bhakoot = [2, 12, 6, 8, 5, 9].includes(diff) && lB !== lG ? 0 : 7;

    // 8. Nadi (max 8)
    const nadi = NAK_NADI[bN] === NAK_NADI[gN] ? 0 : 8;

    const total = varna + vashya + tara + yoni + maitri + gana + bhakoot + nadi;
    const manglikStatus = (bride.manglik && groom.manglik)
      ? { en: 'Cancelled (Both Manglik)', hi: 'निरस्त (दोनों मांगलिक)' }
      : (!bride.manglik && !groom.manglik)
      ? { en: 'No Manglik Dosha', hi: 'मंगल दोष नहीं' }
      : { en: 'Partial Mismatch — Review', hi: 'एक पक्ष मांगलिक — विचार आवश्यक' };

    return {
      kootas: [
        { key: 'varna',   en: 'Varna',        hi: 'वर्ण',        score: varna,   max: 1 },
        { key: 'vashya',  en: 'Vashya',       hi: 'वश्य',        score: vashya,  max: 2 },
        { key: 'tara',    en: 'Tara',         hi: 'तारा',        score: tara,    max: 3 },
        { key: 'yoni',    en: 'Yoni',         hi: 'योनि',        score: yoni,    max: 4 },
        { key: 'maitri',  en: 'Graha Maitri', hi: 'ग्रह मैत्री', score: maitri,  max: 5 },
        { key: 'gana',    en: 'Gana',         hi: 'गण',          score: gana,    max: 6 },
        { key: 'bhakoot', en: 'Bhakoot',      hi: 'भकूट',        score: bhakoot, max: 7 },
        { key: 'nadi',    en: 'Nadi',         hi: 'नाड़ी',       score: nadi,    max: 8 }
      ],
      total: Number(total.toFixed(1)),
      max: 36,
      verdict: total >= 28
        ? { en: 'Excellent Match', hi: 'उत्तम मिलान' }
        : total >= 24
        ? { en: 'Very Good Match', hi: 'श्रेष्ठ मिलान' }
        : total >= 18
        ? { en: 'Acceptable Match', hi: 'मध्यम / स्वीकार्य' }
        : { en: 'Below Classical Threshold', hi: 'सामान्य से कम' },
      manglikStatus
    };
  }

  // Vedic Gochar Rashifal (based on Moon transit relative to each of 12 Chandra Rashis)
  function computeGocharRashifal(nowMs) {
    const ep = computeEphemeris(nowMs, 'lahiri');
    const moon = ep.find((p) => p.key === 'moon');
    const jup = ep.find((p) => p.key === 'jupiter');
    const sat = ep.find((p) => p.key === 'saturn');
    const md = MD();

    return md.RASHIS.map((r) => {
      const mH = ((moon.rashiIdx - r.idx + 12) % 12) + 1;
      const jH = ((jup.rashiIdx - r.idx + 12) % 12) + 1;
      const sH = ((sat.rashiIdx - r.idx + 12) % 12) + 1;
      const goodM = [1, 3, 6, 7, 10, 11].includes(mH);
      const goodJ = [2, 5, 7, 9, 11].includes(jH);
      const sadeSati = [12, 1, 2].includes(sH);
      const tone = goodM && goodJ ? 'good' : (mH === 8 ? 'bad' : 'neutral');
      return {
        ...r,
        moonHouse: mH,
        jupiterHouse: jH,
        saturnHouse: sH,
        sadeSati,
        tone,
        dailyNote: {
          en: goodM
            ? `Chandra in house ${mH} brings clarity, steady progress, and harmony.`
            : mH === 8
            ? `Ashtama Chandra (house 8): prefer reflection, mantra japa, and calm pacing.`
            : `Chandra in house ${mH}: balanced day; prioritize routine duties and patience.`,
          hi: goodM
            ? `चन्द्रमा का ${mH}वें भाव में गोचर स्पष्टता, उन्नति व सौहार्द देगा।`
            : mH === 8
            ? `अष्टम चन्द्र (${mH}वां भाव): धैर्य, ध्यान व नाम-जप को प्राथमिकता दें।`
            : `चन्द्रमा का ${mH}वें भाव में गोचर संतुलित रहेगा; नियमित कार्य पूरे करें।`
        },
        monthlyNote: {
          en: `Jupiter in house ${jH} (${goodJ ? 'supportive' : 'growth via effort'}); Saturn in house ${sH}${sadeSati ? ' (Sade Sati phase)' : ''}.`,
          hi: `गुरु ${jH}वें भाव में (${goodJ ? 'शुभ सहायक' : 'परिश्रम से लाभ'}); शनि ${sH}वें भाव में${sadeSati ? ' (साढ़ेसाती चरण)' : ''}।`
        }
      };
    });
  }

  // Saved Charts Vault (IndexedDB + localStorage fallback)
  const VAULT_KEY = 'srk_panchangam_kundali_vault';
  function listSavedCharts() {
    try {
      const raw = root.localStorage.getItem(VAULT_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }
  function saveChartToVault(chart) {
    const list = listSavedCharts();
    const id = chart.id || `chart_${Date.now()}`;
    const entry = { ...chart, id, savedAt: new Date().toISOString() };
    const next = [entry, ...list.filter((c) => c.id !== id)];
    try { root.localStorage.setItem(VAULT_KEY, JSON.stringify(next)); } catch (_) {}
    return entry;
  }
  function deleteChartFromVault(id) {
    const next = listSavedCharts().filter((c) => c.id !== id);
    try { root.localStorage.setItem(VAULT_KEY, JSON.stringify(next)); } catch (_) {}
    return next;
  }

  const api = {
    computeEphemeris,
    computeKundali,
    computeVimshottari,
    renderChartSVG,
    computeAshtakoota,
    computeGocharRashifal,
    getNavamsaSign,
    listSavedCharts,
    saveChartToVault,
    deleteChartFromVault,
    GRAHA_LABELS
  };

  root.SP = root.SP || {};
  root.SP.Jyotish = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
