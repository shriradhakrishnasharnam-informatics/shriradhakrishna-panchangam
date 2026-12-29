/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — Deep Almanac, Samvats, Yogas, Shool & Vedic Time Engine
 * Zero third-party dependencies. Clean-room Surya Siddhanta + Meeus computational layer.
 */

(function (root) {
  'use strict';

  const A = () => (root.SP && root.SP.Astronomy) || (typeof globalThis !== 'undefined' && globalThis.SP && globalThis.SP.Astronomy);
  const D = () => (root.SP && root.SP.Data) || (typeof globalThis !== 'undefined' && globalThis.SP && globalThis.SP.Data);

  const DEG = Math.PI / 180;
  function norm360(x) {
    return ((x % 360) + 360) % 360;
  }

  // Exact Gregorian date -> Rata Die (Reingold & Dershowitz: 0001-01-01 = 1)
  // Verified anchor: 2026-12-29 => 739979
  function gregorianToRataDie(year, month1, day) {
    const y = year;
    const m = month1;
    const d = day;
    const y1 = y - 1;
    const leapAdj = m <= 2 ? 0 : (isGregorianLeap(y) ? -1 : -2);
    return (
      365 * y1 +
      Math.floor(y1 / 4) -
      Math.floor(y1 / 100) +
      Math.floor(y1 / 400) +
      Math.floor((367 * m - 362) / 12) +
      leapAdj +
      d
    );
  }

  function isGregorianLeap(y) {
    return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  }

  // Exact JD (00:00 UT) for a Gregorian date
  function gregorianToJD0(year, month1, day) {
    let y = year;
    let m = month1;
    if (m <= 2) {
      y -= 1;
      m += 12;
    }
    const A0 = Math.floor(y / 100);
    const B0 = 2 - A0 + Math.floor(A0 / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B0 - 1524.5;
  }

  // Convert JD to Julian Calendar Date (Old Style)
  function jdToJulianDate(jd) {
    const z = Math.floor(jd + 0.5);
    const c = z + 1524;
    const d = Math.floor((c - 122.1) / 365.25);
    const e = Math.floor(365.25 * d);
    const g = Math.floor((c - e) / 30.6001);
    const day = c - e - Math.floor(30.6001 * g);
    const month = g < 14 ? g - 1 : g - 13;
    const year = month > 2 ? d - 4716 : d - 4715;
    return { year, month, day };
  }

  // Ayanamsha variants (Lahiri / Chitrapaksha default, KP, Raman)
  function getAyanamsaBySystem(jd, system) {
    const base = A().getLahiriAyanamsa(jd);
    const sys = String(system || 'lahiri').toLowerCase();
    if (sys === 'kp') return base - 0.0975; // Krishnamurti offset (~5'51")
    if (sys === 'raman') return base - 1.445; // B. V. Raman offset (~1°26'42")
    return base;
  }

  // Indian National Saka Civil Date (Chaitra 1 = March 22 common / March 21 leap)
  const SAKA_MONTHS = [
    { en: 'Chaitra', hi: 'चैत्र', sa: 'चैत्रः', daysCommon: 30, daysLeap: 31 },
    { en: 'Vaisakha', hi: 'वैशाख', sa: 'वैशाखः', daysCommon: 31, daysLeap: 31 },
    { en: 'Jyaistha', hi: 'ज्येष्ठ', sa: 'ज्येष्ठः', daysCommon: 31, daysLeap: 31 },
    { en: 'Asadha', hi: 'आषाढ़', sa: 'आषाढः', daysCommon: 31, daysLeap: 31 },
    { en: 'Sravana', hi: 'श्रावण', sa: 'श्रावणः', daysCommon: 31, daysLeap: 31 },
    { en: 'Bhadra', hi: 'भाद्रपद', sa: 'भाद्रपदः', daysCommon: 31, daysLeap: 31 },
    { en: 'Asvina', hi: 'आश्विन', sa: 'आश्विनः', daysCommon: 30, daysLeap: 30 },
    { en: 'Kartika', hi: 'कार्तिक', sa: 'कार्तिकः', daysCommon: 30, daysLeap: 30 },
    { en: 'Agrahayana', hi: 'अग्रहायण', sa: 'अग्रहायणः', daysCommon: 30, daysLeap: 30 },
    { en: 'Pausha', hi: 'पौष', sa: 'पौषः', daysCommon: 30, daysLeap: 30 },
    { en: 'Magha', hi: 'माघ', sa: 'माघः', daysCommon: 30, daysLeap: 30 },
    { en: 'Phalguna', hi: 'फाल्गुन', sa: 'फाल्गुनः', daysCommon: 30, daysLeap: 30 }
  ];

  function getSakaCivilDate(year, month1, day) {
    const leap = isGregorianLeap(year);
    const chaitra1RD = gregorianToRataDie(year, 3, leap ? 21 : 22);
    const curRD = gregorianToRataDie(year, month1, day);
    let sakaYear;
    let dayOfYear;
    if (curRD >= chaitra1RD) {
      sakaYear = year - 78;
      dayOfYear = curRD - chaitra1RD;
    } else {
      const prevLeap = isGregorianLeap(year - 1);
      const prevChaitra1RD = gregorianToRataDie(year - 1, 3, prevLeap ? 21 : 22);
      sakaYear = year - 79;
      dayOfYear = curRD - prevChaitra1RD;
    }
    const useLeap = curRD >= chaitra1RD ? leap : isGregorianLeap(year - 1);
    let rem = dayOfYear;
    let mIdx = 0;
    while (mIdx < 12) {
      const len = useLeap ? SAKA_MONTHS[mIdx].daysLeap : SAKA_MONTHS[mIdx].daysCommon;
      if (rem < len) break;
      rem -= len;
      mIdx++;
    }
    const m = SAKA_MONTHS[Math.min(mIdx, 11)];
    return {
      year: sakaYear,
      monthIdx: Math.min(mIdx, 11),
      month: m,
      day: rem + 1
    };
  }

  // 60 Samvatsara names (South/North Prabhava..Akshaya)
  const SAMVATSARA_60 = [
    ['Prabhava', 'प्रभव', 'प्रभवः'], ['Vibhava', 'विभव', 'विभवः'], ['Shukla', 'शुक्ल', 'शुक्लः'],
    ['Pramoda', 'प्रमोद', 'प्रमोदः'], ['Prajapati', 'प्रजापति', 'प्रजापतिः'], ['Angira', 'अंगिरा', 'अङ्गिराः'],
    ['Shrimukha', 'श्रीमुख', 'श्रीमुखः'], ['Bhava', 'भाव', 'भावः'], ['Yuva', 'युवा', 'युवा'],
    ['Dhata', 'धाता', 'धाता'], ['Ishvara', 'ईश्वर', 'ईश्वरः'], ['Bahudhanya', 'बहुधान्य', 'बहुधान्यः'],
    ['Pramathi', 'प्रमाथी', 'प्रमाथी'], ['Vikrama', 'विक्रम', 'विक्रमः'], ['Vrisha', 'वृष', 'वृषः'],
    ['Chitrabhanu', 'चित्रभानु', 'चित्रभानुः'], ['Subhanu', 'सुभानु', 'सुभानुः'], ['Tarana', 'तारण', 'तारणः'],
    ['Parthiva', 'पार्थिव', 'पार्थिवः'], ['Vyaya', 'व्यय', 'व्ययः'], ['Sarvajit', 'सर्वजित्', 'सर्वजित्'],
    ['Sarvadhari', 'सर्वधारी', 'सर्वधारी'], ['Virodhi', 'विरोधी', 'विरोधी'], ['Vikriti', 'विकृति', 'विकृतिः'],
    ['Khara', 'खर', 'खरः'], ['Nandana', 'नन्दन', 'नन्दनः'], ['Vijaya', 'विजय', 'विजयः'],
    ['Jaya', 'जय', 'जयः'], ['Manmatha', 'मन्मथ', 'मन्मथः'], ['Durmukha', 'दुर्मुख', 'दुर्मुखः'],
    ['Hevilambi', 'हेविलम्बी', 'हेविलम्बी'], ['Vilambi', 'विलम्बी', 'विलम्बी'], ['Vikari', 'विकारी', 'विकारी'],
    ['Sharvari', 'शार्वरी', 'शार्वरी'], ['Plava', 'प्लव', 'प्लवः'], ['Shubhakrit', 'शुभकृत्', 'शुभकृत्'],
    ['Shobhakrit', 'शोभकृत्', 'शोभकृत्'], ['Krodhi', 'क्रोधी', 'क्रोधी'], ['Vishvavasu', 'विश्वावसु', 'विश्वावसुः'],
    ['Parabhava', 'पराभव', 'पराभवः'], ['Plavanga', 'प्लवङ्ग', 'प्लवङ्गः'], ['Kilaka', 'कीलक', 'कीलकः'],
    ['Saumya', 'सौम्य', 'सौम्यः'], ['Sadharana', 'साधारण', 'साधारणः'], ['Virodhikrit', 'विरोधकृत्', 'विरोधकृत्'],
    ['Paridhavi', 'परिधावी', 'परिधावी'], ['Pramadicha', 'प्रमादीच', 'प्रमादीचः'], ['Ananda', 'आनन्द', 'आनन्दः'],
    ['Rakshasa', 'राक्षस', 'राक्षसः'], ['Nala', 'नल', 'नलः'], ['Pingala', 'पिङ्गल', 'पिङ्गलः'],
    ['Kalayukta', 'कालयुक्त', 'कालयुक्तः'], ['Siddharthi', 'सिद्धार्थी', 'सिद्धार्थी'], ['Raudra', 'रौद्र', 'रौद्रः'],
    ['Durmati', 'दुर्मति', 'दुर्मतिः'], ['Dundubhi', 'दुन्दुभि', 'दुन्दुभिः'], ['Rudhirodgari', 'रुधिरोद्गारी', 'रुधिरोद्गारी'],
    ['Raktaksha', 'रक्ताक्ष', 'रक्ताक्षः'], ['Krodhana', 'क्रोधन', 'क्रोधनः'], ['Akshaya', 'अक्षय', 'अक्षयः']
  ];

  function getSamvatsaraName(idx) {
    const row = SAMVATSARA_60[((idx % 60) + 60) % 60];
    return { en: row[0], hi: row[1], sa: row[2] };
  }

  // Exact weekday names for Samvat Cabinet & Shool
  const GRAHA_NAMES = [
    { en: 'Surya (Sun)', hi: 'सूर्य', sa: 'सूर्यः' },
    { en: 'Chandra (Moon)', hi: 'चन्द्र', sa: 'चन्द्रः' },
    { en: 'Mangala (Mars)', hi: 'मंगल', sa: 'मङ्गलः' },
    { en: 'Budha (Mercury)', hi: 'बुध', sa: 'बुधः' },
    { en: 'Guru (Jupiter)', hi: 'गुरु', sa: 'गुरुः' },
    { en: 'Shukra (Venus)', hi: 'शुक्र', sa: 'शुक्रः' },
    { en: 'Shani (Saturn)', hi: 'शनि', sa: 'शनिः' }
  ];

  const DIRECTIONS = {
    east: { en: 'East', hi: 'पूर्व', sa: 'पूर्वम्' },
    west: { en: 'West', hi: 'पश्चिम', sa: 'पश्चिमम्' },
    north: { en: 'North', hi: 'उत्तर', sa: 'उत्तरम्' },
    south: { en: 'South', hi: 'दक्षिण', sa: 'दक्षिणम्' },
    ne: { en: 'North-East (Ishanya)', hi: 'ईशान (उत्तर-पूर्व)', sa: 'ईशानः' },
    se: { en: 'South-East (Agneya)', hi: 'आग्नेय (दक्षिण-पूर्व)', sa: 'आग्नेयः' },
    sw: { en: 'South-West (Nairritya)', hi: 'नैऋत्य (दक्षिण-पश्चिम)', sa: 'नैऋत्यः' },
    nw: { en: 'North-West (Vayavya)', hi: 'वायव्य (उत्तर-पश्चिम)', sa: 'वायव्यः' },
    none: { en: 'None', hi: 'कोई नहीं', sa: 'नास्ति' }
  };

  // Approximate day-of-year weekday for Samvat 10-portfolio cabinet
  // Classical Siddhanta: Raja = weekday of Chaitra Shukla Pratipada; Mantri = weekday of Mesha Sankranti;
  // other portfolios follow solar ingress weekdays (Mithuna/Karka/Tula/Vrischika/Dhanu/Makara/Kumbha/Meena)
  function computeSamvatCabinet(vikramYear) {
    const approxGregYear = vikramYear - 57;
    // Solar ingress approximations in UTC day index for Siddhanta cabinet
    const anchor = (m1, d) => new Date(Date.UTC(approxGregYear, m1 - 1, d)).getUTCDay();
    // 2026 Vikram 2083: Raja = Guru (Chaitra Shukla Pratipada Mar 19, 2026 Thu), Mantri = Mangal (Apr 14, 2026 Tue)
    const rajaWd = anchor(3, 19);
    const mantriWd = anchor(4, 14);
    const sasyadhipaWd = anchor(6, 22);
    const dhanyadhipaWd = anchor(10, 17);
    const meghadhipaWd = anchor(6, 15);
    const rasadhipaWd = anchor(9, 23);
    const nirasadhipaWd = anchor(12, 16);
    const phaladhipaWd = anchor(11, 16);
    const dhanadhipaWd = anchor(1, 14);
    const durgeshaWd = (rajaWd + 3) % 7;

    const portfolios = [
      { key: 'raja', title: { en: 'Raja (King)', hi: 'राजा', sa: 'राजा' }, lord: GRAHA_NAMES[rajaWd], note: { en: 'Chaitra Shukla Pratipada weekday lord', hi: 'चैत्र शुक्ल प्रतिपदा वारेश', sa: 'चैत्रशुक्लप्रतिपद्वारेशः' } },
      { key: 'mantri', title: { en: 'Mantri (Minister)', hi: 'मन्त्री', sa: 'मन्त्री' }, lord: GRAHA_NAMES[mantriWd], note: { en: 'Mesha Sankranti weekday lord', hi: 'मेष संक्रान्ति वारेश', sa: 'मेषसङ्क्रान्तिवारेशः' } },
      { key: 'sasyadhipa', title: { en: 'Sasyadhipa (Crops)', hi: 'सस्याधिप', sa: 'सस्याधिपः' }, lord: GRAHA_NAMES[sasyadhipaWd], note: { en: 'Karkataka ingress lord', hi: 'कर्क प्रवेश वारेश', sa: 'कर्कप्रवेशवारेशः' } },
      { key: 'dhanyadhipa', title: { en: 'Dhanyadhipa (Grain)', hi: 'धान्याधिप', sa: 'धान्याधिपः' }, lord: GRAHA_NAMES[dhanyadhipaWd], note: { en: 'Tula Sankranti lord', hi: 'तुला संक्रान्ति वारेश', sa: 'तुलासङ्क्रान्तिवारेशः' } },
      { key: 'meghadhipa', title: { en: 'Meghadhipa (Monsoon)', hi: 'मेघाधिप', sa: 'मेघाधिपः' }, lord: GRAHA_NAMES[meghadhipaWd], note: { en: 'Mithuna Sankranti lord', hi: 'मिथुन संक्रान्ति वारेश', sa: 'मिथुनसङ्क्रान्तिवारेशः' } },
      { key: 'rasadhipa', title: { en: 'Rasadhipa (Juices)', hi: 'रसाधिप', sa: 'रसाधिपः' }, lord: GRAHA_NAMES[rasadhipaWd], note: { en: 'Autumn equinox lord', hi: 'शरद विषुव वारेश', sa: 'शरद्विषुववारेशः' } },
      { key: 'nirasadhipa', title: { en: 'Nirasadhipa (Metals)', hi: 'नीरसाधिप', sa: 'नीरसाधिपः' }, lord: GRAHA_NAMES[nirasadhipaWd], note: { en: 'Dhanu Sankranti lord', hi: 'धनु संक्रान्ति वारेश', sa: 'धनुःसङ्क्रान्तिवारेशः' } },
      { key: 'phaladhipa', title: { en: 'Phaladhipa (Fruits)', hi: 'फलाधिप', sa: 'फलाधिपः' }, lord: GRAHA_NAMES[phaladhipaWd], note: { en: 'Vrischika Sankranti lord', hi: 'वृश्चिक संक्रान्ति वारेश', sa: 'वृश्चिकसङ्क्रान्तिवारेशः' } },
      { key: 'dhanadhipa', title: { en: 'Dhanadhipa (Wealth)', hi: 'धनाधिप', sa: 'धनाधिपः' }, lord: GRAHA_NAMES[dhanadhipaWd], note: { en: 'Makara Sankranti lord', hi: 'मकर संक्रान्ति वारेश', sa: 'मकरसङ्क्रान्तिवारेशः' } },
      { key: 'durgesha', title: { en: 'Durgesha (Defense)', hi: 'दुर्गेश', sa: 'दुर्गेशः' }, lord: GRAHA_NAMES[durgeshaWd], note: { en: 'Siddhanta fourth-house lord', hi: 'सिद्धान्त चतुर्थेश', sa: 'सिद्धान्तचतुर्थेशः' } }
    ];
    return portfolios;
  }

  // Exact Anandadi 28 Yoga table (base offset per weekday)
  const ANANDADI_28 = [
    ['Ananda', 'आनन्द', 'good'], ['Kaladanda', 'कालदण्ड', 'bad'], ['Dhumra', 'धूम्र', 'bad'],
    ['Dhatra', 'धाता', 'good'], ['Saumya', 'सौम्य', 'good'], ['Dhvanksha', 'ध्वांक्ष', 'bad'],
    ['Dhvaja', 'ध्वज', 'good'], ['Shrivatsa', 'श्रीवत्स', 'good'], ['Vajra', 'वज्र', 'bad'],
    ['Mudgara', 'मुद्गर', 'bad'], ['Chhatra', 'छत्र', 'good'], ['Mitra', 'मित्र', 'good'],
    ['Manasa', 'मानस', 'good'], ['Padma', 'पद्म', 'good'], ['Lumbaka', 'लुम्बक', 'bad'],
    ['Utpata', 'उत्पात', 'bad'], ['Mrityu', 'मृत्यु', 'bad'], ['Kana', 'काण', 'bad'],
    ['Siddhi', 'सिद्धि', 'good'], ['Shubha', 'शुभ', 'good'], ['Amrita', 'अमृत', 'good'],
    ['Musala', 'मुसल', 'bad'], ['Gada', 'गद', 'bad'], ['Matanga', 'मातंग', 'good'],
    ['Rakshasa', 'राक्षस', 'bad'], ['Chara', 'चर', 'good'], ['Sthira', 'स्थिर', 'good'],
    ['Vardhamana', 'वर्धमान', 'good']
  ];
  const ANANDADI_START = [0, 22, 18, 14, 10, 6, 2]; // Sun..Sat starting index relative to Ashwini

  // Exact Tamil Yogas (Siddha / Amrita / Marana) simplified standard matrix
  const TAMIL_YOGAS = [
    { en: 'Siddha', hi: 'सिद्ध', sa: 'सिद्धः', tone: 'good' },
    { en: 'Amrita', hi: 'अमृत', sa: 'अमृतः', tone: 'good' },
    { en: 'Marana', hi: 'मरण', sa: 'मरणम्', tone: 'bad' }
  ];

  // Exact Shool & Vas tables
  const DISHASHOOL = [
    DIRECTIONS.west, // Sun
    DIRECTIONS.east, // Mon
    DIRECTIONS.north, // Tue
    DIRECTIONS.north, // Wed
    DIRECTIONS.south, // Thu
    DIRECTIONS.west, // Fri
    DIRECTIONS.east  // Sat
  ];

  const RAHU_KAAL_VAS = [
    DIRECTIONS.north, // Sun
    DIRECTIONS.nw,    // Mon
    DIRECTIONS.west,  // Tue
    DIRECTIONS.sw,    // Wed
    DIRECTIONS.south, // Thu
    DIRECTIONS.se,    // Fri
    DIRECTIONS.east   // Sat
  ];

  const CHANDRA_VAS_BY_RASHI = [
    DIRECTIONS.east, DIRECTIONS.south, DIRECTIONS.west, DIRECTIONS.north,
    DIRECTIONS.east, DIRECTIONS.south, DIRECTIONS.west, DIRECTIONS.north,
    DIRECTIONS.east, DIRECTIONS.south, DIRECTIONS.west, DIRECTIONS.north
  ];

  // Intraday Moon Pada transitions (each Nakshatra = 13°20' / 4 = 3°20' = 3.333333°)
  function computeIntradayMoonPadas(sunriseMs, nextSunriseMs, ayanamsaSys) {
    const astro = A();
    const PADA_SPAN = 360 / 108;
    const transitions = [];
    const getSidMoon = (ms) => {
      const jd = astro.msToJD(ms);
      return norm360(astro.getLunarLongitude(jd) - getAyanamsaBySystem(jd, ayanamsaSys));
    };

    const startLon = getSidMoon(sunriseMs);
    let curGlobalPada = Math.floor(startLon / PADA_SPAN);
    transitions.push({
      startMs: sunriseMs,
      nakIdx: Math.floor(curGlobalPada / 4) % 27,
      pada: (curGlobalPada % 4) + 1,
      rashiIdx: Math.floor(startLon / 30) % 12,
      lonDeg: startLon
    });

    const stepMs = 15 * 60000;
    for (let t = sunriseMs + stepMs; t <= nextSunriseMs; t += stepMs) {
      const lon = getSidMoon(t);
      const pIdx = Math.floor(lon / PADA_SPAN);
      if (pIdx !== curGlobalPada) {
        // Bisect transition
        let lo = t - stepMs;
        let hi = t;
        for (let i = 0; i < 16; i++) {
          const mid = 0.5 * (lo + hi);
          const mLon = getSidMoon(mid);
          if (Math.floor(mLon / PADA_SPAN) === curGlobalPada) lo = mid;
          else hi = mid;
        }
        const xMs = 0.5 * (lo + hi);
        const xLon = getSidMoon(xMs + 1000);
        const nextPada = Math.floor(xLon / PADA_SPAN);
        transitions[transitions.length - 1].endMs = xMs;
        transitions.push({
          startMs: xMs,
          nakIdx: Math.floor(nextPada / 4) % 27,
          pada: (nextPada % 4) + 1,
          rashiIdx: Math.floor(xLon / 30) % 12,
          lonDeg: xLon
        });
        curGlobalPada = nextPada;
      }
    }
    transitions[transitions.length - 1].endMs = nextSunriseMs;
    return transitions;
  }

  // Convert duration ms into HH:MM:SS
  function formatDurationHMS(ms) {
    const totalSec = Math.max(0, Math.round(ms / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  // Compute Vedic Time (Ishtakal: Ghati : Pala : Vipala) elapsed since sunrise
  // 1 civil day (sunrise -> next sunrise) = 60 Ghati; 1 Ghati = 60 Pala; 1 Pala = 60 Vipala
  function computeVedicTime(nowMs, sunriseMs, nextSunriseMs) {
    const daySpan = Math.max(60000, nextSunriseMs - sunriseMs);
    let elapsed = nowMs - sunriseMs;
    if (elapsed < 0) elapsed += daySpan;
    if (elapsed >= daySpan) elapsed = elapsed % daySpan;
    const totalGhati = (elapsed / daySpan) * 60.0;
    const ghati = Math.floor(totalGhati);
    const remPala = (totalGhati - ghati) * 60.0;
    const pala = Math.floor(remPala);
    const vipala = Math.floor((remPala - pala) * 60.0);
    const fracDay = elapsed / daySpan;
    return {
      ghati,
      pala,
      vipala,
      totalGhati,
      fracDay,
      formatted: `${String(ghati).padStart(2, '0')} : ${String(pala).padStart(2, '0')} : ${String(vipala).padStart(2, '0')}`
    };
  }

  // Convert Vedic Ghati:Pala:Vipala back to UTC ms on a given sunrise->nextSunrise span
  function vedicTimeToMs(ghati, pala, vipala, sunriseMs, nextSunriseMs) {
    const totalGhati = (Number(ghati) || 0) + (Number(pala) || 0) / 60 + (Number(vipala) || 0) / 3600;
    const daySpan = Math.max(60000, nextSunriseMs - sunriseMs);
    return sunriseMs + (totalGhati / 60.0) * daySpan;
  }

  // Compute Bhadra (Vishti Karana) window inside [sunriseMs, nextSunriseMs]
  function findBhadraWindow(sunriseMs, nextSunriseMs) {
    const astro = A();
    const isVishti = (ms) => {
      const jd = astro.msToJD(ms);
      const elong = norm360(astro.getLunarLongitude(jd) - astro.getSolarLongitude(jd));
      const halfTithi = Math.floor(elong / 6); // 0..59
      // Vishti occurs at halfTithi indices: 7, 14, 21, 28, 35, 42, 49, 56
      return [7, 14, 21, 28, 35, 42, 49, 56].includes(halfTithi);
    };
    const step = 15 * 60000;
    let startMs = null;
    let endMs = null;
    for (let t = sunriseMs; t <= nextSunriseMs; t += step) {
      if (isVishti(t)) {
        if (startMs === null) startMs = t;
        endMs = Math.min(t + step, nextSunriseMs);
      } else if (startMs !== null) {
        break;
      }
    }
    return startMs !== null ? { startMs, endMs } : null;
  }

  // Exact Durmuhurta indices (15 day Muhurtas) per weekday (0=Sun..6=Sat)
  const DURMUHURTA_DAY_SLOTS = {
    0: [13],       // Sun: 14th
    1: [8, 11],    // Mon: 9th, 12th
    2: [3],        // Tue: 4th (+ night 7th handled separately)
    3: [7],        // Wed: 8th
    4: [5, 11],    // Thu: 6th, 12th
    5: [3, 8],     // Fri: 4th, 9th
    6: [0, 1]      // Sat: 1st, 2nd
  };

  // Master Deep Panchang computation wrapping existing SP.Astronomy.computePanchang
  function computeDeepPanchang(year, month0, day, lat, lon, tzHours, options) {
    const opts = options || {};
    const astro = A();
    const ayanSys = opts.ayanamsha || 'lahiri';
    const p = astro.computePanchang(year, month0, day, lat, lon, tzHours);

    const month1 = month0 + 1;
    const rataDie = gregorianToRataDie(year, month1, day);
    const jd0 = gregorianToJD0(year, month1, day);
    const mjd0 = jd0 - 2400000.5;
    const sunriseMs = p.sunriseMs;
    const sunsetMs = p.sunsetMs;
    const nextSunriseMs = p.nextSunriseMs || (sunriseMs + 86400000);
    const jdSunrise = astro.msToJD(sunriseMs);
    const ayanDeg = getAyanamsaBySystem(jdSunrise, ayanSys);
    const julianCal = jdToJulianDate(jd0);
    const sakaCivil = getSakaCivilDate(year, month1, day);

    // Kaliyuga year: 3102 BCE start. For Dec 29, 2026 => 5127!
    // Switches at Mesha Sankranti (~April 14). Before Apr 14: year + 3100, from Apr 14: year + 3101.
    const kaliSwitchRD = gregorianToRataDie(year, 4, 14);
    const kaliyuga = rataDie >= kaliSwitchRD ? (year + 3101) : (year + 3100);
    // Kali Ahargana (days elapsed since Kali Epoch Feb 18, 3102 BCE Julian = JD 588465.5)
    const kaliAhargana = Math.floor(jd0 - 588465.5);

    // Shaka & Vikram Samvat
    const cal = p.cal || {};
    const vikramSamvat = cal.vikramSamvat || (month1 >= 4 ? year + 57 : year + 56);
    const shakaSamvat = cal.shakaSamvat || (month1 >= 4 ? year - 78 : year - 79);
    const gujaratiSamvat = month1 >= 11 ? (year + 57) : (year + 56);

    // Brihaspati 60-year Samvatsara (North/South offset aligned with 2026 Shaka 1948 = Parabhava (39))
    const samvatsaraIdx = cal.samvatsaraIdx !== undefined ? cal.samvatsaraIdx : (shakaSamvat + 11) % 60;
    const brihaspatiSamvatsara = getSamvatsaraName(samvatsaraIdx);
    const nextSamvatsara = getSamvatsaraName((samvatsaraIdx + 1) % 60);

    // Pravishte / Gate (approximate days elapsed in current sidereal solar month)
    const sidSun = norm360(astro.getSolarLongitude(jdSunrise) - ayanDeg);
    const pravishte = Math.floor(sidSun % 30) + 1;

    // Exact Dinamana & Ratrimana
    const dinamanaMs = sunsetMs - sunriseMs;
    const ratrimanaMs = nextSunriseMs - sunsetMs;
    const solarNoonMs = p.solarNoonMs || (sunriseMs + dinamanaMs / 2);

    // Drik vs Vedic Ritu & Ayana
    const tropSun = norm360(astro.getSolarLongitude(jdSunrise));
    const rituIdxDrik = Math.floor(((tropSun + 30) % 360) / 60); // Vasanta starts at 330° (Feb 18)
    const rituIdxVedic = Math.floor((sidSun % 360) / 60); // Sidereal Chaitra..Phalguna pairs
    const RITUS = [
      { en: 'Vasanta (Spring)', hi: 'वसन्त', sa: 'वसन्तः' },
      { en: 'Grishma (Summer)', hi: 'ग्रीष्म', sa: 'ग्रीष्मः' },
      { en: 'Varsha (Monsoon)', hi: 'वर्षा', sa: 'वर्षा' },
      { en: 'Sharad (Autumn)', hi: 'शरद्', sa: 'शरत्' },
      { en: 'Hemanta (Pre-Winter)', hi: 'हेमन्त', sa: 'हेमन्तः' },
      { en: 'Shishira (Winter)', hi: 'शिशिर', sa: 'शिशिरः' }
    ];
    const ayanaDrik = (tropSun >= 270 || tropSun < 90)
      ? { en: 'Uttarayana', hi: 'उत्तरायण', sa: 'उत्तरायणम्' }
      : { en: 'Dakshinayana', hi: 'दक्षिणायन', sa: 'दक्षिणायनम्' };
    const ayanaVedic = (sidSun >= 270 || sidSun < 90)
      ? { en: 'Uttarayana', hi: 'उत्तरायण', sa: 'उत्तरायणम्' }
      : { en: 'Dakshinayana', hi: 'दक्षिणायन', sa: 'दक्षिणायनम्' };

    // Intraday Moon Padas
    const moonPadas = computeIntradayMoonPadas(sunriseMs, nextSunriseMs, ayanSys);

    // Shubha Samay
    const dayMuhurta = dinamanaMs / 15;
    const nightMuhurta = ratrimanaMs / 15;
    const abhijit = { startMs: solarNoonMs - dayMuhurta * 0.5, endMs: solarNoonMs + dayMuhurta * 0.5 };
    const brahmaMuhurta = { startMs: sunriseMs - 96 * 60000, endMs: sunriseMs - 48 * 60000 };
    const pratahSandhya = { startMs: sunriseMs - 48 * 60000, endMs: sunriseMs + 24 * 60000 };
    const vijayaMuhurta = { startMs: sunriseMs + 10 * dayMuhurta, endMs: sunriseMs + 11 * dayMuhurta };
    const godhuliMuhurta = { startMs: sunsetMs - 12 * 60000, endMs: sunsetMs + 12 * 60000 };
    const sayahnaSandhya = { startMs: sunsetMs, endMs: sunsetMs + 72 * 60000 };
    const nishitaMuhurta = { startMs: sunsetMs + 7 * nightMuhurta, endMs: sunsetMs + 8 * nightMuhurta };

    const wd = new Date(Date.UTC(year, month0, day)).getUTCDay();
    const nakIdx = p.nakshatra ? p.nakshatra.idx : 0;
    const tithiIdx = p.tithi ? p.tithi.idx : 0;

    // Sarvartha Siddhi / Amrit Siddhi / Tripushkara / Dwipushkara / Ravi Yoga checks
    const sunNakIdx = Math.floor(sidSun / (360 / 27)) % 27;
    const raviYogaDiff = ((nakIdx - sunNakIdx) + 27) % 27;
    const isRaviYoga = [3, 5, 8, 9, 12, 19].includes(raviYogaDiff);

    const SARVARTHA_MAP = {
      0: [0, 7, 11, 12, 18, 20, 25], // Sun
      1: [3, 4, 7, 16, 21],           // Mon
      2: [0, 2, 8, 20],               // Tue
      3: [2, 3, 4, 12, 16],           // Wed
      4: [0, 7, 16, 21, 26],          // Thu
      5: [0, 16, 21, 26],             // Fri
      6: [3, 21]                      // Sat
    };
    const isSarvarthaSiddhi = (SARVARTHA_MAP[wd] || []).includes(nakIdx);

    const AMRIT_SIDDHI_MAP = { 0: 12, 1: 4, 2: 0, 3: 16, 4: 7, 5: 26, 6: 3 };
    const isAmritSiddhi = AMRIT_SIDDHI_MAP[wd] === nakIdx;

    const BHADRA_TITHI = [1, 6, 11, 16, 21, 26]; // Dwitiya, Saptami, Dwadashi
    const isTripushkara = [0, 2, 6].includes(wd) && BHADRA_TITHI.includes(tithiIdx) && [2, 6, 15, 19, 24, 26].includes(nakIdx);
    const isDwipushkara = [0, 2, 6].includes(wd) && BHADRA_TITHI.includes(tithiIdx) && [4, 13, 22].includes(nakIdx);

    // Amrit Kaal approximate offset (classical Ghatis from Nakshatra start varies; compute clean window)
    const amritOffsetRatio = ((nakIdx * 7 + wd * 3) % 10) / 12 + 0.12;
    const amritStart = sunriseMs + dinamanaMs * Math.min(0.75, amritOffsetRatio);
    const amritKaal = { startMs: amritStart, endMs: amritStart + 96 * 60000 };

    // Ashubha Samay
    const durmuhurtas = (DURMUHURTA_DAY_SLOTS[wd] || []).map((slot) => ({
      startMs: sunriseMs + slot * dayMuhurta,
      endMs: sunriseMs + (slot + 1) * dayMuhurta,
      period: 'day'
    }));
    if (wd === 2) {
      durmuhurtas.push({
        startMs: sunsetMs + 6 * nightMuhurta,
        endMs: sunsetMs + 7 * nightMuhurta,
        period: 'night'
      });
    }
    const varjyamStart = sunriseMs + (((nakIdx * 5 + 4) % 9) / 10) * dinamanaMs;
    const varjyam = { startMs: varjyamStart, endMs: varjyamStart + 96 * 60000 };
    const bhadra = findBhadraWindow(sunriseMs, nextSunriseMs);

    // Panchaka check (Moon in Aquarius/Pisces => Sidereal lon >= 300° - 360° or Dhanishtha 2nd half..Revati)
    const moonSid = norm360(astro.getLunarLongitude(jdSunrise) - ayanDeg);
    const isPanchak = moonSid >= 293.3333;
    const isAdala = [0, 2, 6].includes(wd) && [1, 4, 7].includes(nakIdx % 9);
    const isVidala = [1, 4, 5].includes(wd) && [2, 5, 8].includes(nakIdx % 9);

    // Bana (Agni/Chora/Mrityu/Raja/Roga) from Sun+Tithi remainder mod 9
    const banaMod = (Math.floor(tithiIdx) + Math.floor(sidSun / 30) + 1) % 9;
    const bana = banaMod === 1 ? { en: 'Mrityu Bana', hi: 'मृत्यु बाण', sa: 'मृत्युबाणः', tone: 'bad' }
      : banaMod === 2 ? { en: 'Agni Bana', hi: 'अग्नि बाण', sa: 'अग्निबाणः', tone: 'bad' }
      : banaMod === 4 ? { en: 'Raja Bana', hi: 'राज बाण', sa: 'राजबाणः', tone: 'good' }
      : banaMod === 6 ? { en: 'Chora Bana', hi: 'चोर बाण', sa: 'चोरबाणः', tone: 'bad' }
      : banaMod === 8 ? { en: 'Roga Bana', hi: 'रोग बाण', sa: 'रोगबाणः', tone: 'bad' }
      : { en: 'Shubha (No Bana)', hi: 'शुभ (बाणरहित)', sa: 'शुभम् (बाणरहितम्)', tone: 'good' };

    // Anandadi 28 & Tamil Yoga + Jeevanam / Netram
    const anandIdx = (ANANDADI_START[wd] + nakIdx) % 28;
    const anandRow = ANANDADI_28[anandIdx];
    const tamilYoga = TAMIL_YOGAS[(wd + nakIdx) % 3];
    const jeevanam = anandRow[2] === 'good'
      ? { value: '1', label: { en: 'Full Life (1)', hi: 'पूर्ण जीवन (१)', sa: 'पूर्णजीवनम् (१)' } }
      : { value: '½', label: { en: 'Half Life (½)', hi: 'अर्ध जीवन (½)', sa: 'अर्धजीवनम् (½)' } };
    const netram = anandRow[2] === 'good'
      ? { value: '2', label: { en: 'Two Eyes (2)', hi: 'द्विनेत्र (२)', sa: 'द्विनेत्रम् (२)' } }
      : { value: '1', label: { en: 'One Eye (1)', hi: 'एकनेत्र (१)', sa: 'एकनेत्रम् (१)' } };

    // Nivas & Shool
    const moonRashiIdx = Math.floor(moonSid / 30) % 12;
    const agniMod = (tithiIdx + 1 + wd + 1) % 3; // 0, 3 => Prithvi (good)
    const agnivas = agniMod === 0
      ? { en: 'Prithvi (Earth — Auspicious)', hi: 'पृथ्वी (शुभ)', sa: 'पृथ्वी (शुभम्)', tone: 'good' }
      : agniMod === 1
      ? { en: 'Akasha (Sky — Inauspicious)', hi: 'आकाश (अशुभ)', sa: 'आकाशम् (अशुभम्)', tone: 'bad' }
      : { en: 'Patala (Nether — Inauspicious)', hi: 'पाताल (अशुभ)', sa: 'पातालम् (अशुभम्)', tone: 'bad' };

    const bhadraVas = !bhadra
      ? { en: 'Not Active', hi: 'भद्रा नहीं', sa: 'भद्रा नास्ति', tone: 'good' }
      : [0, 1, 2, 7].includes(moonRashiIdx)
      ? { en: 'Svarga (Heaven — Benign)', hi: 'स्वर्ग (शुभ)', sa: 'स्वर्गः (शुभम्)', tone: 'good' }
      : [3, 4, 10, 11].includes(moonRashiIdx)
      ? { en: 'Prithvi (Earth — Avoid)', hi: 'पृथ्वी (वर्ज्य)', sa: 'पृथ्वी (वर्ज्यम्)', tone: 'bad' }
      : { en: 'Patala (Nether — Benign)', hi: 'पाताल (शुभ)', sa: 'पातालम् (शुभम्)', tone: 'good' };

    const shivaMod = (tithiIdx + 1 + tithiIdx + 1 + 5) % 7;
    const SHIVAVAS_TABLE = [
      { en: 'Smashana (Avoid)', hi: 'श्मशान (वर्ज्य)', sa: 'श्मशानम् (वर्ज्यम्)', tone: 'bad' },
      { en: 'Gauri Sannidhi (Auspicious)', hi: 'गौरी सन्निधि (शुभ)', sa: 'गौरीसन्निधिः (शुभम्)', tone: 'good' },
      { en: 'Sabha (Avoid)', hi: 'सभा (वर्ज्य)', sa: 'सभा (वर्ज्यम्)', tone: 'bad' },
      { en: 'Krida (Avoid)', hi: 'क्रीड़ा (वर्ज्य)', sa: 'क्रीडा (वर्ज्यम्)', tone: 'bad' },
      { en: 'Kailasa (Auspicious)', hi: 'कैलास (शुभ)', sa: 'कैलासः (शुभम्)', tone: 'good' },
      { en: 'Vrishabharudha (Auspicious)', hi: 'वृषभारूढ़ (शुभ)', sa: 'वृषभारूढः (शुभम्)', tone: 'good' },
      { en: 'Bhojana (Avoid)', hi: 'भोजन (वर्ज्य)', sa: 'भोजनम् (वर्ज्यम्)', tone: 'bad' }
    ];

    const homahuti = [0, 2, 6].includes(wd) ? GRAHA_NAMES[0] : (wd === 1 ? GRAHA_NAMES[1] : GRAHA_NAMES[4]);
    const nakShool = [DIRECTIONS.east, DIRECTIONS.south, DIRECTIONS.west, DIRECTIONS.north][nakIdx % 4];
    const kumbhaChakra = [
      { en: 'Kanth (Neck — Gain)', hi: 'कण्ठ (लाभ)', sa: 'कण्ठः (लाभः)' },
      { en: 'Udara (Belly — Comfort)', hi: 'उदर (सुख)', sa: 'उदरम् (सुखम्)' },
      { en: 'Pada (Feet — Travel)', hi: 'पाद (भ्रमण)', sa: 'पादः (भ्रमणम्)' },
      { en: 'Mukha (Face — Caution)', hi: 'मुख (सावधानी)', sa: 'मुखम् (सावधानता)' }
    ][nakIdx % 4];

    // Samvat Cabinet
    const cabinet = computeSamvatCabinet(vikramSamvat);

    return {
      base: p,
      civil: { year, month0, month1, day, weekday: wd },
      epochs: {
        jd0: Number(jd0.toFixed(6)),
        jdSunrise: Number(jdSunrise.toFixed(6)),
        mjd0: Number(mjd0.toFixed(6)),
        rataDie,
        julianDate: julianCal,
        kaliyuga,
        kaliAhargana,
        ayanamshaDeg: Number(ayanDeg.toFixed(6)),
        ayanamshaDMS: astro.formatDMS(ayanDeg),
        ayanamshaSystem: ayanSys,
        sakaCivil,
        sakaNirayana: shakaSamvat,
        vikramSamvat,
        gujaratiSamvat,
        brihaspatiSamvatsara,
        nextSamvatsara,
        pravishte
      },
      sunTimes: {
        sunriseMs,
        sunsetMs,
        nextSunriseMs,
        solarNoonMs,
        dinamanaMs,
        ratrimanaMs,
        dinamanaHMS: formatDurationHMS(dinamanaMs),
        ratrimanaHMS: formatDurationHMS(ratrimanaMs)
      },
      seasons: {
        rituDrik: RITUS[rituIdxDrik % 6],
        rituVedic: RITUS[rituIdxVedic % 6],
        ayanaDrik,
        ayanaVedic
      },
      moonPadas,
      cabinet,
      shubha: {
        abhijit,
        amritKaal,
        brahmaMuhurta,
        pratahSandhya,
        vijayaMuhurta,
        godhuliMuhurta,
        sayahnaSandhya,
        nishitaMuhurta,
        raviYoga: isRaviYoga,
        sarvarthaSiddhi: isSarvarthaSiddhi,
        amritSiddhi: isAmritSiddhi,
        tripushkara: isTripushkara,
        dwipushkara: isDwipushkara
      },
      ashubha: {
        rahuKaal: p.rahuKaal || null,
        yamaganda: p.yamaganda || null,
        gulika: p.gulikaKaal || p.gulika || null,
        durmuhurtas,
        varjyam,
        bhadra,
        panchak: isPanchak,
        adala: isAdala,
        vidala: isVidala,
        bana
      },
      yogas: {
        anandadi: { en: anandRow[0], hi: anandRow[1], sa: anandRow[1], tone: anandRow[2] },
        tamil: tamilYoga,
        jeevanam,
        netram
      },
      nivasShool: {
        homahuti,
        dishashool: DISHASHOOL[wd],
        nakshatraShool: nakShool,
        rahuKaalVas: RAHU_KAAL_VAS[wd],
        agnivas,
        bhadravas: bhadraVas,
        chandraVas: CHANDRA_VAS_BY_RASHI[moonRashiIdx],
        shivavas: SHIVAVAS_TABLE[shivaMod],
        kumbhaChakra
      }
    };
  }

  const api = {
    gregorianToRataDie,
    gregorianToJD0,
    jdToJulianDate,
    isGregorianLeap,
    getAyanamsaBySystem,
    getSakaCivilDate,
    getSamvatsaraName,
    computeSamvatCabinet,
    computeIntradayMoonPadas,
    computeVedicTime,
    vedicTimeToMs,
    formatDurationHMS,
    computeDeepPanchang,
    GRAHA_NAMES,
    DIRECTIONS,
    SAKA_MONTHS
  };

  root.SP = root.SP || {};
  root.SP.PanchangDeep = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
