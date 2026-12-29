/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — Utilities, My Tithi Vault, Utsav Sangrah (12 Hubs),
 * Vrat Categories (18+), Disha Yantra Compass & Trilingual Panchang Encyclopedia.
 */

(function (root) {
  'use strict';

  const MY_TITHI_KEY = 'srk_panchangam_my_tithi';

  // 12 Multi-Day Utsav Sangrah Hubs (zero raw emojis)
  const UTSAV_HUBS = [
    { id: 'deepawali', iconKey: 'festivals', hi: 'दीपावली (५ दिवसीय)', en: 'Deepawali (5 Days)', sa: 'दीपावली-महोत्सवः', days: ['धनतेरस (त्रयोदशी)', 'नरक चतुर्दशी (छोटी दीपावली)', 'लक्ष्मी पूजन (दीपावली)', 'गोवर्धन पूजा / अन्नकूट', 'भाई दूज (यम द्वितीया)'] },
    { id: 'sharadiya', iconKey: 'utsav', hi: 'शारदीय नवरात्रि (९ रंग)', en: 'Sharadiya Navratri (9 Colours)', sa: 'शारदीय-नवरात्रम्', days: ['प्रतिपदा — शैलपुत्री (श्वेत/पीत)', 'द्वितीया — ब्रह्मचारिणी (हरा)', 'तृतीया — चन्द्रघण्टा (स्लेटी)', 'चतुर्थी — कूष्माण्डा (नारंगी)', 'पञ्चमी — स्कन्दमाता (श्वेत)', 'षष्ठी — कात्यायनी (लाल)', 'सप्तमी — कालरात्रि (नीला)', 'अष्टमी — महागौरी (गुलाबी)', 'नवमी — सिद्धिदात्री (बैंगनी)'] },
    { id: 'chaitra', iconKey: 'utsav', hi: 'चैत्र (वासन्तिक) नवरात्रि', en: 'Chaitra Navratri', sa: 'वासन्तिक-नवरात्रम्', days: ['घटस्थापना व गुड़ी पड़वा', 'दुर्गा महाअष्टमी', 'श्रीराम नवमी महापर्व'] },
    { id: 'durgaPuja', iconKey: 'utsav', hi: 'दुर्गा पूजा', en: 'Durga Puja', sa: 'दुर्गापूजा', days: ['महालया अमावस्या', 'महाषष्ठी (बोधन)', 'महासप्तमी', 'महाअष्टमी (सन्धि पूजा)', 'महानवमी', 'विजयादशमी (सिन्दूर खेला)'] },
    { id: 'ashadhaGupt', iconKey: 'festivals', hi: 'आषाढ़ गुप्त नवरात्रि', en: 'Ashadha Gupt Navratri', sa: 'आषाढगुप्तनवरात्रम्', days: ['प्रतिपदा साधना आरम्भ', 'महाअष्टमी तन्त्र उपासना', 'नवमी पूर्णाहुति'] },
    { id: 'maghaGupt', iconKey: 'festivals', hi: 'माघ गुप्त नवरात्रि', en: 'Magha Gupt Navratri', sa: 'माघगुप्तनवरात्रम्', days: ['प्रतिपदा कलश स्थापना', 'वसन्त पञ्चमी (माघ शुक्ल ५)', 'अष्टमी व नवमी'] },
    { id: 'saraswati', iconKey: 'bhakti', hi: 'सरस्वती पूजा', en: 'Saraswati Puja', sa: 'सरस्वतीपूजा', days: ['वसन्त पञ्चमी प्रातः पूजन', 'अक्षरारम्भ व विद्यारम्भ संस्कार'] },
    { id: 'chhath', iconKey: 'sunrise', hi: 'छठ महापर्व (४ दिवसीय)', en: 'Chhath Puja (4 Days)', sa: 'सूर्यषष्ठी-महोत्सवः', days: ['नहाय-खाय (चतुर्थी)', 'खरना / लोहण्डा (पञ्चमी)', 'सन्ध्या अर्घ्य (षष्ठी)', 'उषा अर्घ्य व पारण (सप्तमी)'] },
    { id: 'sankranti', iconKey: 'deepPanchang', hi: 'मकर संक्रान्ति', en: 'Makar Sankranti', sa: 'मकरसङ्क्रान्तिः', days: ['लोहड़ी / भोगी', 'मकर संक्रान्ति व उत्तरायण पुण्यकाल', 'पोंगल / खिचड़ी पर्व'] },
    { id: 'dasara', iconKey: 'star', hi: 'मैसूर दसरा', en: 'Mysuru Dasara', sa: 'महिषूर-दशहरा', days: ['चामुण्डेश्वरी उद्घाटन', 'सरस्वती पूजन', 'आयुध पूजा', 'जम्बो सवारी (विजयादशमी)'] },
    { id: 'onam', iconKey: 'utsav', hi: 'ओणम (तिरुओणम)', en: 'Onam', sa: 'ओणम्-महोत्सवः', days: ['अथम् पूक्कलम् आरम्भ', 'उथ्रादम्', 'तिरुओणम् महाभोज (सद्य)'] },
    { id: 'purnima', iconKey: 'moon', hi: 'पूर्णिमा संग्रह (१२ मास)', en: 'Purnima Sangrah', sa: 'पूर्णिमा-सङ्ग्रहः', days: ['बुद्ध पूर्णिमा', 'गुरु पूर्णिमा', 'रक्षाबन्धन', 'शरद पूर्णिमा (कोजागरी)', 'कार्तिक पूर्णिमा (देव दीपावली)', 'माघ पूर्णिमा'] }
  ];

  // 18+ Vrat Categories Icon Grid (vector iconKey mapped to SP.Icons — zero raw emojis)
  const VRAT_CATEGORIES = [
    { id: 'all', iconKey: 'hubGrid', hi: 'सभी व्रत', en: 'All Vrats' },
    { id: 'ekadashi', iconKey: 'vrat', hi: 'एकादशी (२४+)', en: 'Ekadashi' },
    { id: 'pradosh', iconKey: 'deepPanchang', hi: 'प्रदोष व्रत', en: 'Pradosh' },
    { id: 'purnima', iconKey: 'moon', hi: 'पूर्णिमा', en: 'Purnima' },
    { id: 'amavasya', iconKey: 'rashifal', hi: 'अमावस्या', en: 'Amavasya' },
    { id: 'chaturthi', iconKey: 'utsav', hi: 'संकष्टी / विनायक चतुर्थी', en: 'Chaturthi' },
    { id: 'karwa', iconKey: 'moonrise', hi: 'करवा चौथ', en: 'Karwa Chauth' },
    { id: 'navratri', iconKey: 'festivals', hi: 'नवरात्रि (४)', en: 'Navratri' },
    { id: 'shivaratri', iconKey: 'jyotish', hi: 'शिवरात्रि (मासिक व महा)', en: 'Shivaratri' },
    { id: 'ashtami', iconKey: 'shield', hi: 'दुर्गाष्टमी / कालाष्टमी', en: 'Ashtami' },
    { id: 'sankranti', iconKey: 'sun', hi: 'संक्रान्ति', en: 'Sankranti' },
    { id: 'eclipse', iconKey: 'sunrise', hi: 'सूर्य / चन्द्र ग्रहण', en: 'Eclipses' },
    { id: 'somvar', iconKey: 'moon', hi: 'सोमवार व्रत', en: 'Somvar Vrat' },
    { id: 'mangalwar', iconKey: 'festivals', hi: 'मंगलवार / गौरी', en: 'Mangalwar' },
    { id: 'guruwar', iconKey: 'star', hi: 'बृहस्पतिवार', en: 'Guruwar' },
    { id: 'shaniwar', iconKey: 'vedicTime', hi: 'शनिवार / शनि प्रदोष', en: 'Shaniwar' },
    { id: 'rohinivrat', iconKey: 'star', hi: 'रोहिणी व्रत (जैन)', en: 'Rohini Vrat' },
    { id: 'satyanarayan', iconKey: 'sankalpa', hi: 'सत्यनारायण व्रत', en: 'Satyanarayan' }
  ];

  // Trilingual Panchang Encyclopedia
  const ENCYCLOPEDIA = [
    {
      id: 'five-limbs',
      title: { hi: 'पञ्चाङ्ग के ५ अङ्ग', en: 'The 5 Limbs of Panchang', sa: 'पञ्चाङ्गस्य पञ्च अङ्गानि' },
      body: {
        hi: 'तिथि (सूर्य-चन्द्रमा का १२° अंतर), वार (सूर्योदय से अगले सूर्योदय तक), नक्षत्र (चन्द्रमा की १३°२०′ स्थिति), योग (सूर्य+चन्द्र का १३°२०′ योग), और करण (आधी तिथि — ६°)।',
        en: 'Tithi (12° Moon-Sun elongation), Vara (weekday sunrise to sunrise), Nakshatra (Moon 13°20′ sector), Yoga (Sun+Moon 13°20′ sum), and Karana (half Tithi, 6°).',
        sa: 'तिथिः (१२°), वारः, नक्षत्रम् (१३°२०′), योगः, करणम् (६°) इति पञ्च अङ्गानि पञ्चाङ्गम् उच्यते।'
      }
    },
    {
      id: 'choghadiya',
      title: { hi: 'चौघड़िया एवं वेला', en: 'Choghadiya & Vela Overlaps', sa: 'चौघडिया-वेला च' },
      body: {
        hi: 'दिनमान और रात्रिमान को ८-८ भागों में बाँटा जाता है। अमृत, शुभ, लाभ सर्वोत्तम हैं। यदि शुभ चौघड़िया पर राहुकाल, वार वेला, काल वेला या काल रात्रि पड़े तो सावधानी रखनी चाहिए।',
        en: 'Daylight and night are split into 8 equal slots each. Amrit, Shubh, and Labh are auspicious; avoid starting new ventures if overlapped by Rahu Kaal, Vaar Vela, Kaal Vela, or Kaal Ratri.',
        sa: 'दिनरात्रिमानस्य अष्टभागाः चौघडिया। राहुकाल-वारवेला-कालवेला-कालरात्रि-समये सावधानता अपेक्षिता।'
      }
    },
    {
      id: 'tarachandra',
      title: { hi: 'ताराबल व चन्द्रबल', en: 'Tarabalam & Chandrabalam', sa: 'ताराबलं चन्द्रबलं च' },
      body: {
        hi: 'जन्म राशि से १, ३, ६, ७, १०, ११वें स्थान पर गोचर चन्द्रमा शुभ है (८वाँ अष्टम चन्द्र वर्ज्य)। जन्म नक्षत्र से २(सम्पत्), ४(क्षेम), ६(साधन), ८(मित्र), ९(परम मित्र) ताराएँ शुभ हैं।',
        en: 'Transit Moon in houses 1, 3, 6, 7, 10, 11 from birth Moon sign is favorable (8th is Ashtama). Taras 2 (Sampat), 4 (Kshema), 6 (Sadhana), 8 (Mitra), 9 (Param Mitra) are favorable.',
        sa: 'जन्मराशेः १,३,६,७,१०,११ चन्द्रः शुभः। जन्म-नक्षत्रात् २,४,६,८,९ ताराः शुभाः।'
      }
    },
    {
      id: 'ayanamsha',
      title: { hi: 'अयनांश (लाहिड़ी / केपी / रमन)', en: 'Ayanamsha Systems', sa: 'अयनांशः' },
      body: {
        hi: 'सायन और निरयण राशियों के बीच का अंतर अयनांश है (लगभग २४°१३′)। भारत में चित्रापक्ष (लाहिड़ी) सर्वमान्य है; केपी एवं बी.वी. रमन विकल्प भी सेटिंग्स में उपलब्ध हैं।',
        en: 'Ayanamsha is the precessional offset (~24°13′) between tropical (Sayana) and sidereal (Nirayana) zodiacs. Lahiri (Chitrapaksha) is the default standard, with KP and Raman options.',
        sa: 'सायननिरयणराशिचक्रयोः अन्तरम् अयनांशः। चित्रापक्षः (लाहिड़ी) प्रमुखः मान्यः।'
      }
    },
    {
      id: 'ashtakoota',
      title: { hi: 'अष्टकूट ३६ गुण मिलान', en: 'Ashtakoota 36-Guna Matching', sa: 'अष्टकूटमेलनम्' },
      body: {
        hi: 'वर्ण(१), वश्य(२), तारा(३), योनि(४), ग्रह मैत्री(५), गण(६), भकूट(७), और नाड़ी(८) — कुल ३६ गुण। १८ या अधिक को सामान्यतः स्वीकार्य तथा २८+ को उत्तम माना जाता है।',
        en: 'Varna (1), Vashya (2), Tara (3), Yoni (4), Graha Maitri (5), Gana (6), Bhakoot (7), and Nadi (8) sum to 36. 18+ is considered acceptable and 28+ excellent.',
        sa: 'वर्ण-वश्य-तारा-योनि-मैत्री-गण-भकूट-नाडी इति अष्टकूटानि ३६ गुणाः।'
      }
    },
    {
      id: 'adhik',
      title: { hi: 'अधिक मास एवं क्षय तिथि', en: 'Adhik Maas & Kshaya Tithi', sa: 'अधिकमासः क्षयतिथिश्च' },
      body: {
        hi: 'जिस चान्द्र मास में कोई सूर्य संक्रान्ति न हो, वह अधिक (पुरुषोत्तम) मास कहलाता है। जब कोई तिथि दो सूर्योदयों के बीच ही समाप्त हो जाए, वह क्षय तिथि होती है।',
        en: 'A lunar month without any solar ingress (Sankranti) is an Adhik (Purushottama) Maas. A Tithi that starts and ends between two sunrises is a Kshaya Tithi.',
        sa: 'सङ्क्रान्तिहीनः चान्द्रमासः अधिकमासः। द्विसूर्योदयमध्ये समाप्ततिथिः क्षयतिथिः।'
      }
    }
  ];

  // My Tithi Vault CRUD
  function loadMyTithis() {
    try {
      const raw = root.localStorage.getItem(MY_TITHI_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }
  function saveMyTithi(entry) {
    const list = loadMyTithis();
    const id = entry.id || `mt_${Date.now()}`;
    const rec = {
      id,
      title: String(entry.title || '').trim(),
      anchorType: entry.anchorType === 'gregorian' ? 'gregorian' : 'lunar',
      masaIdx: Number(entry.masaIdx || 0),
      paksha: entry.paksha === 'krishna' ? 'krishna' : 'shukla',
      tithiNum: Number(entry.tithiNum || 1),
      gregDate: String(entry.gregDate || ''),
      note: String(entry.note || ''),
      createdAt: new Date().toISOString()
    };
    const next = [rec, ...list.filter((x) => x.id !== id)];
    try { root.localStorage.setItem(MY_TITHI_KEY, JSON.stringify(next)); } catch (_) {}
    return rec;
  }
  function deleteMyTithi(id) {
    const next = loadMyTithis().filter((x) => x.id !== id);
    try { root.localStorage.setItem(MY_TITHI_KEY, JSON.stringify(next)); } catch (_) {}
    return next;
  }

  // Disha Yantra SVG Compass
  function renderDishaCompassSVG(headingDeg, dishashoolLabel) {
    const rot = -((Number(headingDeg) || 0) % 360);
    return `<svg viewBox="0 0 240 240" class="disha-svg" role="img" aria-label="Disha Yantra Compass">
      <circle cx="120" cy="120" r="108" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="2.5"/>
      <circle cx="120" cy="120" r="92" fill="none" stroke="var(--border)" stroke-width="1" stroke-dasharray="4 4"/>
      <g transform="rotate(${rot} 120 120)">
        <text x="120" y="34" text-anchor="middle" font-size="14" font-weight="700" fill="var(--accent)">N · उत्तर</text>
        <text x="120" y="216" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">S · दक्षिण</text>
        <text x="206" y="124" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">E · पूर्व</text>
        <text x="34" y="124" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">W · पश्चिम</text>
        <polygon points="120,46 130,120 120,108 110,120" fill="var(--accent)"/>
        <polygon points="120,194 130,120 120,132 110,120" fill="var(--text-muted)" opacity="0.7"/>
      </g>
      <circle cx="120" cy="120" r="7" fill="var(--gold-ring)" stroke="currentColor" stroke-width="1.5"/>
      <text x="120" y="236" text-anchor="middle" font-size="10" fill="var(--text-muted)">${dishashoolLabel || ''}</text>
    </svg>`;
  }

  const api = {
    UTSAV_HUBS,
    VRAT_CATEGORIES,
    ENCYCLOPEDIA,
    loadMyTithis,
    saveMyTithi,
    deleteMyTithi,
    renderDishaCompassSVG
  };

  root.SP = root.SP || {};
  root.SP.Utilities = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
