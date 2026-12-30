/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — 13 Regional & Tradition Calendars + Annotated Monthly Grid + Festivals Extension
 * Hindu, Saka Civil, Tamil, Telugu, Marathi, Gujarati, Bengali, Odia, Kannada, Malayalam, Jain, Assamese, ISKCON/Vaishnava.
 */

(function (root) {
  'use strict';

  const PD = () => (root.SP && root.SP.PanchangDeep) || (typeof globalThis !== 'undefined' && globalThis.SP && globalThis.SP.PanchangDeep);
  const A = () => (root.SP && root.SP.Astronomy) || (typeof globalThis !== 'undefined' && globalThis.SP && globalThis.SP.Astronomy);
  const F = () => (root.SP && root.SP.Festivals) || (typeof globalThis !== 'undefined' && globalThis.SP && globalThis.SP.Festivals);

  const SOLAR_MONTHS_BY_TRADITION = {
    tamil: ['Chithirai','Vaikasi','Aani','Aadi','Aavani','Purattasi','Aippasi','Karthigai','Margazhi','Thai','Maasi','Panguni'],
    tamilHi: ['चित्तिरै','वैकासि','आणि','आडि','आवणि','पुरट्टासि','ऐप्पसि','कार्त्तिगै','मार्गळि','तै','मासि','पङ्गुनि'],
    bengali: ['Boishakh','Jyoishtho','Asharh','Srabon','Bhadro','Ashwin','Kartik','Ogrohayon','Poush','Magh','Falgun','Choitro'],
    bengaliHi: ['वैशाख','ज्येष्ठ','आषाढ़','श्रावण','भाद्र','आश्विन','कार्तिक','अग्रहायण','पौष','माघ','फाल्गुन','चैत्र'],
    odia: ['Baisakha','Jyestha','Asadha','Srabana','Bhadraba','Aswina','Kartika','Margasira','Pausa','Magha','Phalguna','Chaitra'],
    malayalam: ['Medam','Edavam','Mithunam','Karkidakam','Chingam','Kanni','Thulam','Vrischikam','Dhanu','Makaram','Kumbham','Meenam'],
    malayalamHi: ['मेडम्','एडवम्','मिथुनम्','कर्किडकम्','चिङ्गम्','कन्नि','तुलाम्','वृश्चिकम्','धनु','मकरम्','कुम्भम्','मीनम्'],
    assamese: ['Bohag','Jeth','Ahar','Xaun','Bhado','Ahin','Kati','Aghun','Puh','Magh','Fagun','Sot'],
    assameseHi: ['बोहाग','जेठ','आहार','साउन','भादो','आहिन','काति','आघुन','पुह','माघ','फागुन','चैत']
  };

  const LUNAR_MONTHS_12 = [
    ['Chaitra', 'चैत्र'], ['Vaishakha', 'वैशाख'], ['Jyeshtha', 'ज्येष्ठ'], ['Ashadha', 'आषाढ़'],
    ['Shravana', 'श्रावण'], ['Bhadrapada', 'भाद्रपद'], ['Ashwin', 'आश्विन'], ['Kartika', 'कार्तिक'],
    ['Margashirsha', 'मार्गशीर्ष'], ['Pausha', 'पौष'], ['Magha', 'माघ'], ['Phalguna', 'फाल्गुन']
  ];

  const VAISHNAVA_MONTHS = [
    ['Vishnu', 'विष्णु'], ['Madhusudana', 'मधुसूदन'], ['Trivikrama', 'त्रिविक्रम'], ['Vamana', 'वामन'],
    ['Shridhara', 'श्रीधर'], ['Hrishikesha', 'हृषीकेश'], ['Padmanabha', 'पद्मनाभ'], ['Damodara', 'दामोदर'],
    ['Keshava', 'केशव'], ['Narayana', 'नारायण'], ['Madhava', 'माधव'], ['Govinda', 'गोविन्द']
  ];

  const TRADITIONS = [
    { id: 'hindu',     name: { en: 'Hindu (Purnimanta)', hi: 'हिन्दू (पूर्णिमान्त)', sa: 'हिन्दू (पूर्णिमान्तः)' }, type: 'lunar', conv: 'purnimanta', era: 'Vikram Samvat' },
    { id: 'saka',      name: { en: 'Indian National (Saka)', hi: 'भारतीय राष्ट्रीय (शक)', sa: 'राष्ट्रियशकः' }, type: 'civil', era: 'Saka Era' },
    { id: 'tamil',     name: { en: 'Tamil', hi: 'तमिल', sa: 'तमिलः' }, type: 'solar', era: 'Thiruvalluvar' },
    { id: 'telugu',    name: { en: 'Telugu', hi: 'तेलुगु', sa: 'तेलुगु' }, type: 'lunar', conv: 'amanta', era: 'Shalivahana Saka' },
    { id: 'marathi',   name: { en: 'Marathi', hi: 'मराठी', sa: 'मराठी' }, type: 'lunar', conv: 'amanta', era: 'Shalivahana Saka' },
    { id: 'gujarati',  name: { en: 'Gujarati', hi: 'गुजराती', sa: 'गुजराती' }, type: 'lunar', conv: 'amanta', era: 'Gujarati Samvat' },
    { id: 'bengali',   name: { en: 'Bengali (Bangabda)', hi: 'बंगाली (बंगाब्द)', sa: 'बङ्गाब्दः' }, type: 'solar', era: 'Bangabda' },
    { id: 'odia',      name: { en: 'Odia (Panji)', hi: 'ओड़िया (पञ्जी)', sa: 'उत्कलपञ्जी' }, type: 'solar', era: 'Odia Era' },
    { id: 'kannada',   name: { en: 'Kannada', hi: 'कन्नड़', sa: 'कन्नडम्' }, type: 'lunar', conv: 'amanta', era: 'Shalivahana Saka' },
    { id: 'malayalam', name: { en: 'Malayalam (Kollavarsham)', hi: 'मलयालम (कोल्लवर्षम्)', sa: 'कोल्लवर्षम्' }, type: 'solar', era: 'Kollavarsham' },
    { id: 'jain',      name: { en: 'Jain (Vir Nirvana)', hi: 'जैन (वीर निर्वाण)', sa: 'वीरनिर्वाणसंवत्' }, type: 'lunar', conv: 'purnimanta', era: 'Vir Nirvana Samvat' },
    { id: 'assamese',  name: { en: 'Assamese (Bhaskarabda)', hi: 'असमिया (भास्कराब्द)', sa: 'भास्कराब्दः' }, type: 'solar', era: 'Bhaskarabda' },
    { id: 'vaishnava', name: { en: 'ISKCON / Vaishnava', hi: 'वैष्णव / गौड़ीय', sa: 'वैष्णवपञ्चाङ्गम्' }, type: 'lunar', conv: 'purnimanta', era: 'Gaurabda' }
  ];

  // Get tradition-specific date info for a single day given base deep panchang
  function getTraditionDayInfo(traditionId, deepP) {
    const { year, month1, day } = deepP.civil;
    const astro = A();
    const jd = astro.msToJD(deepP.sunTimes.sunriseMs);
    const sidSun = ((astro.getSolarLongitude(jd) - deepP.epochs.ayanamshaDeg) % 360 + 360) % 360;
    const solarSign = Math.floor(sidSun / 30) % 12; // 0=Mesha..11=Meena
    const solarDay = Math.floor(sidSun % 30) + 1;
    const lunarIdxAmanta = deepP.base.cal ? (deepP.base.cal.amantaIdx || 0) : 0;
    const lunarIdxPurn = deepP.base.cal ? (deepP.base.cal.purnimantaIdx || 0) : 0;
    const tithiNum = deepP.base.tithi ? deepP.base.tithi.idx + 1 : 1; // 1..30
    const isShukla = tithiNum <= 15;
    const pakshaDay = isShukla ? tithiNum : (tithiNum - 15);
    const pakshaEn = isShukla ? 'Shukla' : 'Krishna';
    const pakshaHi = isShukla ? 'शुक्ल' : 'कृष्ण';

    switch (traditionId) {
      case 'saka': {
        const s = deepP.epochs.sakaCivil;
        return {
          eraYear: s.year,
          eraLabel: { en: 'Saka', hi: 'शक', sa: 'शकः' },
          month: s.month,
          day: s.day,
          sub: { en: `${s.day} ${s.month.en} ${s.year}`, hi: `${s.day} ${s.month.hi} ${s.year}`, sa: `${s.day} ${s.month.sa} ${s.year}` }
        };
      }
      case 'tamil': {
        const tvYear = year + 31 - (month1 < 4 || (month1 === 4 && day < 14) ? 1 : 0);
        return {
          eraYear: tvYear,
          eraLabel: { en: 'Thiruvalluvar', hi: 'तिरुवल्लुवर', sa: 'तिरुवल्लुवरः' },
          month: { en: SOLAR_MONTHS_BY_TRADITION.tamil[solarSign], hi: SOLAR_MONTHS_BY_TRADITION.tamilHi[solarSign], sa: SOLAR_MONTHS_BY_TRADITION.tamilHi[solarSign] },
          day: solarDay,
          sub: { en: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.tamil[solarSign]} ${tvYear}`, hi: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.tamilHi[solarSign]} ${tvYear}`, sa: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.tamilHi[solarSign]} ${tvYear}` }
        };
      }
      case 'bengali': {
        const bYear = year - (month1 < 4 || (month1 === 4 && day < 15) ? 594 : 593);
        return {
          eraYear: bYear,
          eraLabel: { en: 'Bangabda', hi: 'बंगाब्द', sa: 'बङ्गाब्दः' },
          month: { en: SOLAR_MONTHS_BY_TRADITION.bengali[solarSign], hi: SOLAR_MONTHS_BY_TRADITION.bengaliHi[solarSign], sa: SOLAR_MONTHS_BY_TRADITION.bengaliHi[solarSign] },
          day: solarDay,
          sub: { en: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.bengali[solarSign]} ${bYear}`, hi: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.bengaliHi[solarSign]} ${bYear}`, sa: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.bengaliHi[solarSign]} ${bYear}` }
        };
      }
      case 'odia': {
        const oYear = year - (month1 < 4 || (month1 === 4 && day < 14) ? 593 : 592);
        return {
          eraYear: oYear,
          eraLabel: { en: 'Odia', hi: 'ओड़िया', sa: 'उत्कलः' },
          month: { en: SOLAR_MONTHS_BY_TRADITION.odia[solarSign], hi: SOLAR_MONTHS_BY_TRADITION.bengaliHi[solarSign], sa: SOLAR_MONTHS_BY_TRADITION.bengaliHi[solarSign] },
          day: solarDay,
          sub: { en: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.odia[solarSign]} ${oYear}`, hi: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.bengaliHi[solarSign]} ${oYear}`, sa: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.bengaliHi[solarSign]} ${oYear}` }
        };
      }
      case 'malayalam': {
        const kSign = (solarSign + 8) % 12; // Medam=Mesha starts index 0; Kollam year begins Chingam (Aug 17)
        const kYear = year - (month1 < 8 || (month1 === 8 && day < 17) ? 825 : 824);
        return {
          eraYear: kYear,
          eraLabel: { en: 'Kollavarsham', hi: 'कोल्लवर्ष', sa: 'कोल्लवर्षम्' },
          month: { en: SOLAR_MONTHS_BY_TRADITION.malayalam[solarSign], hi: SOLAR_MONTHS_BY_TRADITION.malayalamHi[solarSign], sa: SOLAR_MONTHS_BY_TRADITION.malayalamHi[solarSign] },
          day: solarDay,
          sub: { en: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.malayalam[solarSign]} ${kYear}`, hi: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.malayalamHi[solarSign]} ${kYear}`, sa: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.malayalamHi[solarSign]} ${kYear}` }
        };
      }
      case 'assamese': {
        const aYear = year - (month1 < 4 || (month1 === 4 && day < 15) ? 594 : 593);
        return {
          eraYear: aYear,
          eraLabel: { en: 'Bhaskarabda', hi: 'भास्कराब्द', sa: 'भास्कराब्दः' },
          month: { en: SOLAR_MONTHS_BY_TRADITION.assamese[solarSign], hi: SOLAR_MONTHS_BY_TRADITION.assameseHi[solarSign], sa: SOLAR_MONTHS_BY_TRADITION.assameseHi[solarSign] },
          day: solarDay,
          sub: { en: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.assamese[solarSign]} ${aYear}`, hi: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.assameseHi[solarSign]} ${aYear}`, sa: `${solarDay} ${SOLAR_MONTHS_BY_TRADITION.assameseHi[solarSign]} ${aYear}` }
        };
      }
      case 'telugu':
      case 'marathi':
      case 'kannada': {
        const m = LUNAR_MONTHS_12[lunarIdxAmanta % 12];
        const sy = deepP.epochs.sakaNirayana;
        return {
          eraYear: sy,
          eraLabel: { en: 'Shalivahana Saka', hi: 'शालिवाहन शक', sa: 'शालिवाहनशकः' },
          month: { en: m[0], hi: m[1], sa: m[1] },
          day: pakshaDay,
          sub: { en: `${m[0]} ${pakshaEn} ${pakshaDay} (${sy})`, hi: `${m[1]} ${pakshaHi} ${pakshaDay} (${sy})`, sa: `${m[1]} ${pakshaHi} ${pakshaDay} (${sy})` }
        };
      }
      case 'gujarati': {
        const m = LUNAR_MONTHS_12[lunarIdxAmanta % 12];
        const gy = deepP.epochs.gujaratiSamvat;
        return {
          eraYear: gy,
          eraLabel: { en: 'Gujarati Vikram', hi: 'गुजराती विक्रम', sa: 'गुजरातविक्रमः' },
          month: { en: m[0], hi: m[1], sa: m[1] },
          day: pakshaDay,
          sub: { en: `${m[0]} ${pakshaEn} ${pakshaDay} (${gy})`, hi: `${m[1]} ${pakshaHi} ${pakshaDay} (${gy})`, sa: `${m[1]} ${pakshaHi} ${pakshaDay} (${gy})` }
        };
      }
      case 'jain': {
        const m = LUNAR_MONTHS_12[lunarIdxPurn % 12];
        const vn = year + (month1 >= 11 ? 527 : 526);
        return {
          eraYear: vn,
          eraLabel: { en: 'Vir Nirvana', hi: 'वीर निर्वाण', sa: 'वीरनिर्वाणः' },
          month: { en: m[0], hi: m[1], sa: m[1] },
          day: pakshaDay,
          sub: { en: `${m[0]} ${pakshaEn} ${pakshaDay} (VNS ${vn})`, hi: `${m[1]} ${pakshaHi} ${pakshaDay} (वीर नि. ${vn})`, sa: `${m[1]} ${pakshaHi} ${pakshaDay} (${vn})` }
        };
      }
      case 'vaishnava': {
        const m = VAISHNAVA_MONTHS[lunarIdxPurn % 12];
        const gb = year - (month1 < 3 ? 1487 : 1486); // Chaitanya Mahaprabhu 1486 CE
        return {
          eraYear: gb,
          eraLabel: { en: 'Gaurabda', hi: 'गौराब्द', sa: 'गौराब्दः' },
          month: { en: m[0], hi: m[1], sa: m[1] },
          day: pakshaDay,
          sub: { en: `${m[0]} ${pakshaEn} ${pakshaDay} (Gaurabda ${gb})`, hi: `${m[1]} ${pakshaHi} ${pakshaDay} (गौराब्द ${gb})`, sa: `${m[1]} ${pakshaHi} ${pakshaDay} (${gb})` }
        };
      }
      case 'hindu':
      default: {
        const m = LUNAR_MONTHS_12[lunarIdxPurn % 12];
        const vs = deepP.epochs.vikramSamvat;
        return {
          eraYear: vs,
          eraLabel: { en: 'Vikram Samvat', hi: 'विक्रम संवत्', sa: 'विक्रमसंवत्' },
          month: { en: m[0], hi: m[1], sa: m[1] },
          day: pakshaDay,
          sub: { en: `${m[0]} ${pakshaEn} ${pakshaDay} (VS ${vs})`, hi: `${m[1]} ${pakshaHi} ${pakshaDay} (वि.सं. ${vs})`, sa: `${m[1]} ${pakshaHi} ${pakshaDay} (${vs})` }
        };
      }
    }
  }

  // Annotated 7-column monthly grid with dual tithi numbers (kshaya/bridging) & festival micro-icons
  function buildAnnotatedMonthGrid(year, month0, lat, lon, tzHours, traditionId) {
    const deep = PD();
    const fest = F();
    const firstDt = new Date(Date.UTC(year, month0, 1));
    const startWeekday = firstDt.getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();

    let festList = [];
    if (fest && fest.computeComprehensiveFestivals) {
      try {
        festList = fest.computeComprehensiveFestivals(year, month0, 1, lat, lon, tzHours, daysInMonth, 'purnimanta') || [];
      } catch (_) {}
    }
    const festByIso = {};
    festList.forEach((ev) => {
      const k = ev.dateIso || ev.date;
      if (!k) return;
      festByIso[k] = festByIso[k] || [];
      festByIso[k].push(ev);
    });

    const cells = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ empty: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dp = deep.computeDeepPanchang(year, month0, d, lat, lon, tzHours);
      const tInfo = getTraditionDayInfo(traditionId || 'hindu', dp);
      const iso = `${year}-${String(month0 + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayEvents = festByIso[iso] || [];
      const tIdx = dp.base.tithi ? dp.base.tithi.idx : 0;
      const isPurnima = tIdx === 14;
      const isAmavasya = tIdx === 29;
      const isEkadashi = tIdx === 10 || tIdx === 25;
      const isPradosh = tIdx === 12 || tIdx === 27;
      const isKshaya = Boolean(dp.base.tithi && dp.base.tithi.isKshaya);
      const isSankranti = dp.epochs.pravishte === 1;
      const microIcons = [];
      if (isPurnima) microIcons.push((window.SP && window.SP.Icons) ? (window.SP && window.SP.Icons).inlineSVG('purnima', 12) : 'P');
      if (isAmavasya) microIcons.push((window.SP && window.SP.Icons) ? (window.SP && window.SP.Icons).inlineSVG('amavasya', 12) : 'A');
      if (isEkadashi) microIcons.push((window.SP && window.SP.Icons) ? (window.SP && window.SP.Icons).inlineSVG('ekadashi', 12) : 'E');
      if (isPradosh) microIcons.push((window.SP && window.SP.Icons) ? (window.SP && window.SP.Icons).inlineSVG('trishul', 12) : 'Pr');
      if (isSankranti) microIcons.push((window.SP && window.SP.Icons) ? (window.SP && window.SP.Icons).inlineSVG('sun', 12) : 'S');
      if (dayEvents.some((e) => e.category === 'major')) microIcons.push((window.SP && window.SP.Icons) ? (window.SP && window.SP.Icons).inlineSVG('festivals', 12) : 'F');

      cells.push({
        empty: false,
        day: d,
        iso,
        weekday: (startWeekday + d - 1) % 7,
        tithiIdx: tIdx,
        tithiNum: (tIdx % 15) + 1,
        nextTithiNum: dp.base.tithi && dp.base.tithi.spansFullDay ? null : (((tIdx + 1) % 15) + 1),
        isKshaya,
        isShukla: tIdx < 15,
        isPurnima,
        isAmavasya,
        isEkadashi,
        isPradosh,
        isSankranti,
        microIcons,
        tradition: tInfo,
        events: dayEvents,
        moonPhasePct: Math.round(((tIdx + 0.5) / 30) * 100)
      });
    }
    return { year, month0, daysInMonth, startWeekday, cells, monthEvents: festList };
  }

  // Annual extra observance injector (Solstices/Equinoxes, Anvadhan/Ishti, Rohini Vrat, Arudra, Mandala, *Uttar/*Dakshin)
  function computeAnnualSpecialObservances(year) {
    const items = [
      { iso: `${year}-03-20`, cat: 'solar', en: 'Vernal Equinox (Mahavishuva)', hi: 'वसन्त विषुव', sa: 'वसन्तविषुवम्' },
      { iso: `${year}-06-21`, cat: 'solar', en: 'Summer Solstice (Dakshinayana)', hi: 'ग्रीष्म अयनान्त (दक्षिणायन)', sa: 'दक्षिणायनारम्भः' },
      { iso: `${year}-09-22`, cat: 'solar', en: 'Autumnal Equinox', hi: 'शरद विषुव', sa: 'शरद्विषुवम्' },
      { iso: `${year}-12-21`, cat: 'solar', en: 'Winter Solstice (Uttarayana)', hi: 'शीत अयनान्त (उत्तरायण)', sa: 'उत्तरायणम्' },
      { iso: `${year}-11-16`, cat: 'regional', en: 'Mandala Kalam Begins (*Dakshin)', hi: 'मण्डल पूजन आरम्भ (*दक्षिण)', sa: 'मण्डलकालारम्भः' },
      { iso: `${year}-12-24`, cat: 'regional', en: 'Arudra Darshan (*Dakshin)', hi: 'आर्द्रा दर्शन (*दक्षिण)', sa: 'आर्द्रादर्शनम्' }
    ];
    return items;
  }

  const api = {
    TRADITIONS,
    getTraditionDayInfo,
    buildAnnotatedMonthGrid,
    computeAnnualSpecialObservances
  };

  root.SP = root.SP || {};
  root.SP.Calendars13 = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
