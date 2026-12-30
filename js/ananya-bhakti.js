/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — Ananya Upasana & Sadhana Sanctuary Engine
 * Native, offline-first devotional engine inside Shriradhakrishna Sadhana:
 * - 3 Mantra Selector Pills, Banner Darshan Card (IndexedDB 960px JPEG 0.82)
 * - 7 Jaap Styles: Tulsi Mala, Divya Chakra (2-9 rings, real textPath fit),
 *   Dual Chakra, Digital Tally LCD, Rudraksha Mala, Mini Naam Lekhan, Calm Dhyana
 * - Tap Ripple (84px, 50-180%), Haptics, Wake Lock, Offline Web Audio Tanpura/Om Naad
 * - 55 Trilingual Kavya/Stotra/Pratah/Kavach/Chalisa/Aarti/Pujan texts with
 *   golden left/right-bordered shloka boxes, section headers, prose meanings,
 *   and 3-row direct pill bar (making all 4 Sahasranamas visible in one tap)
 * - 26 Padma Purana Ekadashi Kathas (2-col cards + full modal), 12 Grahan & 16 Tyag Rules
 * - 12-Upachara Interactive Manas Puja w/ Diya & 6 Fruits
 * - Pustika Lekhan + Hastalekhan Canvas Pad & 1-Tap Vangmay Offline Download
 */

(function (root) {
  'use strict';

  const VANGMAY_JSDELIVR = 'https://cdn.jsdelivr.net/gh/shriradhakrishnasharnam-informatics/shriradhakrishna-sanskrit-vangmay@main/';
  const VANGMAY_RAW = 'https://raw.githubusercontent.com/shriradhakrishnasharnam-informatics/shriradhakrishna-sanskrit-vangmay/main/';
  const TREASURY_URL = './data/bhakti-treasury.json?v=7.2.0';
  const STOTRA_FILES = [
    { id: 'stotra_part1', path: 'adhyatma-shastra/shriradhakrishna-stotra-sangrah-part1.json', label: 'स्तोत्र-संग्रह भाग १ (Stotra Sangrah Part 1)', sizeMB: 23.1 },
    { id: 'stotra_part2', path: 'adhyatma-shastra/shriradhakrishna-stotra-sangrah-part2.json', label: 'स्तोत्र-संग्रह भाग २ (Stotra Sangrah Part 2)', sizeMB: 22.3 }
  ];

  const LS_STATE = 'srk_sadhana_ananya_state';
  const LS_STATE_LEGACY = 'srk_v30_sadhana_state';
  const LS_RIPPLE = 'srk_ripple_scale';
  const LS_EK_LOG = 'srk_ekadashi_vrat_log';

  const DEITIES = [
    { id: 'shriradhakrishna', hi: 'श्रीराधाकृष्ण (अनन्य उपासना)', en: 'Shriradhakrishna (Default)', naam: 'श्रीराधाकृष्णः शरणम्', iconKey: 'sadhana' },
    { id: 'ram_vishnu',       hi: 'श्रीराम / श्रीविष्णु / नारायण', en: 'Shri Rama / Vishnu / Narayana', naam: 'ॐ नमो भगवते वासुदेवाय', iconKey: 'star' },
    { id: 'shiva',            hi: 'भगवान शिव (महादेव)', en: 'Bhagawan Shiva (Mahadeva)', naam: 'ॐ नमः शिवाय', iconKey: 'rashifal' },
    { id: 'devi',             hi: 'माँ दुर्गा / शक्ति / लक्ष्मी / सरस्वती', en: 'Maa Durga / Shakti / Lakshmi / Saraswati', naam: 'ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे', iconKey: 'utsav' },
    { id: 'ganesh',           hi: 'श्री गणेश', en: 'Shri Ganesha', naam: 'ॐ गं गणपतये नमः', iconKey: 'festivals' },
    { id: 'hanuman',          hi: 'श्री हनुमान', en: 'Shri Hanuman', naam: 'श्रीराम जय राम जय जय राम', iconKey: 'shield' },
    { id: 'surya',            hi: 'सूर्य / नवग्रह', en: 'Surya / Navagraha', naam: 'ॐ घृणि सूर्याय नमः', iconKey: 'deepPanchang' },
    { id: 'all',              hi: 'वैदिक एवं सर्वदेवता', en: 'Vedic & All Deities', naam: 'ॐ तत् सत्', iconKey: 'jyotish' },
    { id: 'custom',           hi: 'कस्टम इष्ट / नाम', en: 'Custom Ishta / Naam', naam: 'श्रीराधाकृष्णः शरणम्', iconKey: 'myTithi' }
  ];

  const DEFAULT_MANTRAS = [
    {
      id: 'vasudeva',
      hi: 'ॐ नमो भगवते वासुदेवाय',
      en: 'Om Namo Bhagavate Vasudevaya',
      sa: 'ॐ नमो भगवते वासुदेवाय',
      subHi: 'द्वादशाक्षर महामंत्र', subEn: 'Dwadashakshara Mahamantra', subSa: 'द्वादशाक्षरमहामन्त्रः'
    },
    {
      id: 'sharnam',
      hi: 'श्रीराधाकृष्णः शरणम्',
      en: 'Shriradhakrishnah Sharnam',
      sa: 'श्रीराधाकृष्णः शरणम्',
      subHi: 'शरणागति महामंत्र', subEn: 'Sacred Surrender Mantra', subSa: 'शरणागतिमन्त्रः'
    },
    {
      id: 'mahamantra',
      hi: 'राधे कृष्ण राधे कृष्ण कृष्ण कृष्ण राधे राधे। राधे श्याम राधे श्याम श्याम श्याम राधे राधे॥',
      en: 'Radhe Krishna Radhe Krishna Krishna Krishna Radhe Radhe',
      sa: 'राधे कृष्ण राधे कृष्ण कृष्ण कृष्ण राधे राधे। राधे श्याम राधे श्याम श्याम श्याम राधे राधे॥',
      subHi: 'युगल महामंत्र', subEn: 'Yugala Mahamantra', subSa: 'युगलमहामन्त्रः'
    }
  ];

  // Authentic 3-mantra sets per Ishta Devata (changing deity immediately updates mantra everywhere!)
  const DEITY_MANTRAS = {
    shriradhakrishna: DEFAULT_MANTRAS,
    ram_vishnu: [
      { id: 'rv_vasudeva', hi: 'ॐ नमो भगवते वासुदेवाय', en: 'Om Namo Bhagavate Vasudevaya', sa: 'ॐ नमो भगवते वासुदेवाय', subHi: 'द्वादशाक्षर महामंत्र', subEn: 'Dwadashakshara Mahamantra', subSa: 'द्वादशाक्षरमहामन्त्रः' },
      { id: 'rv_narayana', hi: 'ॐ नमो नारायणाय', en: 'Om Namo Narayanaya', sa: 'ॐ नमो नारायणाय', subHi: 'अष्टाक्षर महामंत्र', subEn: 'Ashtakshara Mahamantra', subSa: 'अष्टाक्षरमहामन्त्रः' },
      { id: 'rv_ram',      hi: 'श्रीराम जय राम जय जय राम', en: 'Shri Ram Jai Ram Jai Jai Ram', sa: 'श्रीराम जय राम जय जय राम', subHi: 'त्रयोदशाक्षर तारक मंत्र', subEn: 'Taraka Mantra', subSa: 'तारकमन्त्रः' }
    ],
    shiva: [
      { id: 'sh_panch',  hi: 'ॐ नमः शिवाय', en: 'Om Namah Shivaya', sa: 'ॐ नमः शिवाय', subHi: 'पञ्चाक्षर महामंत्र', subEn: 'Panchakshara Mantra', subSa: 'पञ्चाक्षरमहामन्त्रः' },
      { id: 'sh_mrityu', hi: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्', en: 'Om Tryambakam Yajamahe', sa: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्', subHi: 'महामृत्युञ्जय मंत्र', subEn: 'Mahamrityunjaya Mantra', subSa: 'महामृत्युञ्जयमन्त्रः' },
      { id: 'sh_rudra',  hi: 'ॐ तत्पुरुषाय विद्महे महादेवाय धीमहि', en: 'Om Tatpurushaya Vidmahe', sa: 'ॐ तत्पुरुषाय विद्महे महादेवाय धीमहि', subHi: 'शिव गायत्री मंत्र', subEn: 'Shiva Gayatri', subSa: 'शिवगायत्री' }
    ],
    devi: [
      { id: 'dv_navarna',  hi: 'ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे', en: 'Om Aim Hreem Kleem Chamundayai Vichche', sa: 'ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे', subHi: 'नवार्ण महामंत्र', subEn: 'Navarna Mahamantra', subSa: 'नवार्णमहामन्त्रः' },
      { id: 'dv_lakshmi',  hi: 'ॐ श्रीं महालक्ष्म्यै नमः', en: 'Om Shreem Mahalakshmyai Namah', sa: 'ॐ श्रीं महालक्ष्म्यै नमः', subHi: 'महालक्ष्मी बीज मंत्र', subEn: 'Mahalakshmi Mantra', subSa: 'महालक्ष्मीमन्त्रः' },
      { id: 'dv_saraswati', hi: 'ॐ ऐं सरस्वत्यै नमः', en: 'Om Aim Saraswatyai Namah', sa: 'ॐ ऐं सरस्वत्यै नमः', subHi: 'सरस्वती विद्या मंत्र', subEn: 'Saraswati Mantra', subSa: 'सरस्वतीमन्त्रः' }
    ],
    ganesh: [
      { id: 'gn_beej', hi: 'ॐ गं गणपतये नमः', en: 'Om Gam Ganapataye Namah', sa: 'ॐ गं गणपतये नमः', subHi: 'गणेश मूल मंत्र', subEn: 'Ganesh Moola Mantra', subSa: 'गणेशमूलमन्त्रः' },
      { id: 'gn_vakra', hi: 'वक्रतुण्ड महाकाय सूर्यकोटिसमप्रभ', en: 'Vakratunda Mahakaya', sa: 'वक्रतुण्ड महाकाय सूर्यकोटिसमप्रभ', subHi: 'विघ्नहर्ता ध्यान मंत्र', subEn: 'Vighnaharta Dhyanam', subSa: 'विघ्नहर्ताध्यानम्' },
      { id: 'gn_shri', hi: 'ॐ श्री गणेशाय नमः', en: 'Om Shri Ganeshaya Namah', sa: 'ॐ श्री गणेशाय नमः', subHi: 'प्रथम पूज्य मंत्र', subEn: 'Sacred Invocation', subSa: 'प्रथमपूज्यमन्त्रः' }
    ],
    hanuman: [
      { id: 'hn_beej', hi: 'ॐ हं हनुमते नमः', en: 'Om Ham Hanumate Namah', sa: 'ॐ हं हनुमते नमः', subHi: 'हनुमान मूल मंत्र', subEn: 'Hanuman Moola Mantra', subSa: 'हनुमन्मूलमन्त्रः' },
      { id: 'hn_ram',  hi: 'श्रीराम जय राम जय जय राम', en: 'Shri Ram Jai Ram Jai Jai Ram', sa: 'श्रीराम जय राम जय जय राम', subHi: 'प्रिय राम नाम', subEn: 'Beloved Rama Naam', subSa: 'रामनामजपः' },
      { id: 'hn_mano', hi: 'मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम्', en: 'Manojavam Marutatulyavegam', sa: 'मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम्', subHi: 'हनुमत् ध्यान श्लोक', subEn: 'Hanuman Dhyanam', subSa: 'हनुमद्ध्यानम्' }
    ],
    surya: [
      { id: 'sy_ghrini', hi: 'ॐ घृणि सूर्याय नमः', en: 'Om Ghrini Suryaya Namah', sa: 'ॐ घृणि सूर्याय नमः', subHi: 'सूर्य बीज मंत्र', subEn: 'Surya Beej Mantra', subSa: 'सूर्यबीजमन्त्रः' },
      { id: 'sy_namah',  hi: 'ॐ सूर्याय नमः', en: 'Om Suryaya Namah', sa: 'ॐ सूर्याय नमः', subHi: 'सूर्य प्रणाम मंत्र', subEn: 'Surya Pranam', subSa: 'सूर्यप्रणामः' },
      { id: 'sy_aditya', hi: 'ॐ आदित्याय विद्महे सहस्रकिरणाय धीमहि', en: 'Om Adityaya Vidmahe', sa: 'ॐ आदित्याय विद्महे सहस्रकिरणाय धीमहि', subHi: 'सूर्य गायत्री मंत्र', subEn: 'Surya Gayatri', subSa: 'सूर्यगायत्री' }
    ],
    all: [
      { id: 'al_gayatri', hi: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि', en: 'Om Bhur Bhuvah Svah', sa: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि', subHi: 'वैदिक गायत्री महामंत्र', subEn: 'Vedic Gayatri', subSa: 'गायत्रीमहामन्त्रः' },
      { id: 'al_tatsat',  hi: 'ॐ तत् सत्', en: 'Om Tat Sat', sa: 'ॐ तत् सत्', subHi: 'ब्रह्म निर्देश मंत्र', subEn: 'Supreme Vedic Mantra', subSa: 'ब्रह्मनिर्देशः' },
      { id: 'al_shanti',  hi: 'ॐ शान्तिः शान्तिः शान्तिः', en: 'Om Shantih Shantih Shantih', sa: 'ॐ शान्तिः शान्तिः शान्तिः', subHi: 'वैदिक शान्ति पाठ', subEn: 'Vedic Peace Invocation', subSa: 'शान्तिपाठः' }
    ]
  };

  const UPAPADA_FORMS = {
    sharma: { label: 'शर्मा / शर्मणः', prathama: 'शर्मा', shashthi: 'शर्मणः' },
    varma:  { label: 'वर्मा / वर्मणः',  prathama: 'वर्मा',  shashthi: 'वर्मणः' },
    gupta:  { label: 'गुप्तः / गुप्तस्य', prathama: 'गुप्तः', shashthi: 'गुप्तस्य' },
    das:    { label: 'दासः / दासस्य',   prathama: 'दासः',   shashthi: 'दासस्य' }
  };

  const JAAP_STYLES = [
    { id: 'tulsi',       hi: 'तुलसी माला',  en: 'Tulsi Mala',     sa: 'तुलसीमाला' },
    { id: 'chakra',      hi: 'दिव्य चक्र',  en: 'Divya Chakra',   sa: 'दिव्यचक्रम्' },
    { id: 'dual',        hi: 'द्वि-चक्र',   en: 'Dual Chakra',    sa: 'द्विचक्रम्' },
    { id: 'tally',       hi: 'डिजिटल टैली', en: 'Digital Tally',  sa: 'सङ्ख्यागणकः' },
    { id: 'rudra',       hi: 'रुद्राक्ष माला', en: 'Rudraksha Mala', sa: 'रुद्राक्षमाला' },
    { id: 'lekhan_mini', hi: 'नाम लेखन',    en: 'Naam Lekhan',    sa: 'नामलेखनम्' },
    { id: 'calm',        hi: 'शांत ध्यान',  en: 'Calm Focus',     sa: 'शान्तध्यानम्' }
  ];

  const EKADASHI_LEVELS = [
    { id: 'nirjala',   hi: 'निर्जला',   en: 'Nirjala (No Water)',     sa: 'निर्जला' },
    { id: 'jal',       hi: 'केवल जल',   en: 'Water Only',             sa: 'जलाहारः' },
    { id: 'phalahar',  hi: 'फलाहार',    en: 'Phalahar (Fruits)',      sa: 'फलाहारः' },
    { id: 'nakta',     hi: 'नक्त-व्रत',  en: 'Nakta (One Night Meal)', sa: 'नक्तव्रतम्' },
    { id: 'ekabhukta', hi: 'एकभुक्त',   en: 'Ekabhukta (One Meal)',   sa: 'एकभुक्तम्' }
  ];

  const PURE_SANSKRIT_KAVYA_KEYS = new Set([
    'radha_pratah', 'krishna_pratah', 'krishnastotra', 'gitadhyana', 'sahasranama',
    'radhika_sahasranama', 'krishna_sahasranama', 'vasudeva_krishna_sahasranama'
  ]);

  const DEFAULT_STATE = {
    activeSub: 'mala', // mala | dainandini | sankalp | ekadashi | treasury | puja | lekhan | naad | offline
    deityId: 'shriradhakrishna',
    mantraId: 'sharnam',
    jaapStyle: 'chakra', // tulsi | chakra | dual | tally | rudra | lekhan_mini | calm
    customNaam: 'श्रीराधाकृष्णः शरणम्',
    showDeityPicker: false,
    todayCount: 0,
    totalCount: 0,
    dailyGoal: 1296,
    lastDateIso: '',
    chakraLayers: 7,
    chakraDir: 'cw', // cw | ccw
    rippleScale: 100,
    haptic: true,
    sound: true,
    lekhanMode: 'ledger', // ledger | canvas
    lekhanLines: 9,
    lekhanToday: 0,
    lekhanTotal: 0,
    lekhanLedger: [],
    timerMinutes: 15,
    timerSecLeft: 900,
    timerRunning: false,
    naadPlaying: false,
    readerLang: 'hi', // hi | en | sa
    treasuryCat: 'stotra', // pratah | stotra | kavach | chalisa | aarti | pujan | all
    treasurySubcat: 'naam', // ashtakam | naam | gita_bhagavat | prakirna | sangrah
    treasuryId: 'sahasranama',
    treasuryQuery: '',
    treasuryFontPx: 17,
    pujaDone: [],
    pujaFruit: 'mango',
    diyaLit: false,
    dainDate: '',
    dainSub: 'grahan', // grahan | tyag | prayashchit | profile
    dainandini: {}, // { 'YYYY-MM-DD': { g: {0:'y'}, t: {0:'n'} } }
    prayashchit: [], // [{ date, desc, act, done }]
    profile: {
      name: '', gotra: '', upapada: 'sharma', mandal: '', address: '',
      pujaDev: 'श्रीराधाकृष्ण', sankalpType: 'nishkama', sankalpBasis: 'current',
      sankalpKala: 'auto', sankalpOccasion: 'ध्यानं पूजनं जपं च'
    },
    ekFilter: 'all', // all | today | log | vidhi
    ekVratLog: {}, // { [ekId]: { level, paranaDone, date } }
    sankalpDate: '',
    downloadProgress: { active: false, done: 0, total: 2, label: '', mb: 0, error: '' }
  };

  let state = loadState();
  let audioCtx = null;
  let naadNodes = null;
  let timerInterval = null;
  let vaidicClockTimer = null;
  let wakeLock = null;
  let sangrahCache = null;
  let treasuryCache = null;
  let treasuryPromise = null;
  let searchDebounceTimer = null;
  let chakraAngle = 0;
  let malaAngle = 0;
  let activeKathaModalId = null;

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function loadState() {
    try {
      const raw = root.localStorage.getItem(LS_STATE) || root.localStorage.getItem(LS_STATE_LEGACY);
      const parsed = raw ? JSON.parse(raw) : {};
      const st = { ...DEFAULT_STATE, ...parsed };
      st.profile = { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) };
      if (!st.dainandini || typeof st.dainandini !== 'object') st.dainandini = {};
      if (!Array.isArray(st.prayashchit)) st.prayashchit = [];
      if (!st.ekVratLog || typeof st.ekVratLog !== 'object') st.ekVratLog = {};
      if (!Array.isArray(st.lekhanLedger)) st.lekhanLedger = [];
      if (!Array.isArray(st.pujaDone)) st.pujaDone = [];
      const rScale = parseInt(root.localStorage.getItem(LS_RIPPLE) || st.rippleScale, 10);
      st.rippleScale = clampRippleScale(rScale);
      st.chakraLayers = clampChakraLayers(st.chakraLayers);
      return checkDailyRollover(st);
    } catch (_) {
      return { ...DEFAULT_STATE, profile: { ...DEFAULT_STATE.profile }, lastDateIso: todayIso() };
    }
  }

  function saveState() {
    try {
      const lean = {
        ...state,
        lekhanLedger: (state.lekhanLedger || []).slice(-120),
        timerRunning: false,
        naadPlaying: false,
        downloadProgress: DEFAULT_STATE.downloadProgress
      };
      root.localStorage.setItem(LS_STATE, JSON.stringify(lean));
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
    hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    sa: ['रविवासरः', 'सोमवासरः', 'मङ्गलवासरः', 'बुधवासरः', 'गुरुवासरः', 'शुक्रवासरः', 'शनिवासरः']
  };
  function formatLocalizedParanaDate(dateObj, lang) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    const wd = (WEEKDAYS[lang] || WEEKDAYS.hi)[d.getDay()];
    return lang === 'en' ? `${yyyy}-${mm}-${dd} (${wd})` : `${dd}-${mm}-${yyyy} (${wd})`;
  }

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

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function icon(k, s) { return root.SP && root.SP.Icons ? root.SP.Icons.inlineSVG(k, s || 16) : ''; }
  function badge(k, s) { return root.SP && root.SP.Icons ? root.SP.Icons.badgeSVG(k, s || 38) : ''; }

  // ============ RICH SHLOKA BOX & PROSE MEANING FORMATTERS ============
  function isKavyaHeaderLine(line) {
    const t = String(line || '').trim();
    if (!t) return false;
    if (/^॥.+॥$/.test(t) && t.length <= 140) return true;
    if (/^(इति\s+.+|॥\s*इति\s+.+)$/.test(t) && t.length <= 140) return true;
    if (/^(ध्यानम्|विनियोग\s*[—:-]?|विनियोगः\s*[—:-]?|श्रीशुक उवाच\s*[—:-]?|गजेन्द्र उवाच\s*[—:-]?|महादेव उवाच\s*[—:-]?|भीष्म उवाच\s*[—:-]?|गोप्य ऊचुः\s*[—:-]?|श्रीभगवानुवाच\s*[—:-]?|श्रीपार्वत्युवाच\s*[—:-]?|श्रीमहादेव उवाच\s*[—:-]?|वैशम्पायन उवाच\s*[—:-]?|युधिष्ठिर उवाच\s*[—:-]?|राजोवाच\s*[—:-]?|विश्वरूप उवाच\s*[—:-]?|सनत्कुमार उवाच|स्तोत्रम्|फलश्रुतिः|\(ध्रुवपदम्\)|श्रीराधाकृष्णाय नमः\s*॥?|श्रीराधाकृष्णसहस्रनामस्तोत्रम्)$/.test(t)) return true;
    return false;
  }

  function isHindiProseLine(line) {
    const t = String(line || '').trim();
    if (!t) return false;
    if (/[A-Za-z]{3,}/.test(t) && !/\|/.test(t)) return true;
    if (/^\(.+\)$/.test(t)) return true;
    if (/^(\[|‘|\(\*अत्र|श्रीमधुराधिपतिका|भीष्मजी|गोपियाँ\s|अच्युत,|हे\s+जिह्वे|रे\s+जिह्वे|अहो!|प्यारे\s+श्यामसुन्दर|हमारे\s|तुम्हारे\s|तुम\s+केवल|मेरे\s+लिये|हे\s+परमसखे|हे\s+मुरारे!)/.test(t)) return true;
    if (/^[\u0900-\u097F\sः]+—/.test(t) && /(वाले|वाली|स्वरूप|स्वामी|कारण|स्थान|आधार|रहित|युक्त|करने|देने|होने|यानी|अर्थात्|में|के|की|को|से|पर)/.test(t)) return true;
    if (/^(अर्थ|भावार्थ|नोट|\*|—|आरती-मन्त्र\s*[—:-]|स्नानाङ्ग-आचमन|तदनन्तर|सर्वप्रथम|एक शुद्ध|फिर\s|इस\s|इन\s|जो\s|मैं\s|उसे\s|जिनके|जिनका|जिन्हें|जिनकी|जिन्होंने|जिस\s|जैसे\s|जबतक|पहले\s|अरे,|हे\s+मात|हे\s+देवि|हे\s+माँ|माँ!|हे\s+महादेवि|हे\s+श्यामे|हे\s+शरण्ये|हे\s+जगज्जननी|हे\s+चन्द्रमुखी|हे\s+मां|माता\s+श्री|देवि!|प्रभो!|भगवन्!|परमेश्वरि!|गोविन्द!|वैकुण्ठपते|देवेश!|रमारमण|द्वारकाधीश!|आर्तिहन्!|भक्तवत्सल!|राधापते!|रमेश!|नन्दनन्दन!|अखिललोकविभूषण|सायंकालके|संध्या-वन्दनादि|श्रीशुकदेवजीने|गजराजने|नारदने|नारायण\s+बोले|महादेवजीने|श्रीपार्वतीने|श्रीमहेश्वर|श्रीकृष्ण\s+बोले|शिवजीका|राजन्!|प्रिये!|दुर्गे!|वत्स!|अष्टदलकमल|हाथ\s+की|दूध,\s*दही|भगवान्?\s+का\s+चरणोदक|अन्तमें|कृतेन\s+अनेन|निम्न\s+मन्त्र|यथासम्भव\s+पुरुषसूक्त|तत्पश्चात्\s+सामवेदोक्त)/.test(t)) return true;
    if (/(^|\s)(है|हैं|था|थी|थे|की|में|से|पर|नहीं|करता|करते|करती|किया|चाहिये|चाहिए|होता|होती|होते|हूँ|गये|गयी|गया|करें|करो|कीजिये|लीजिये|जाता|जाती|रहते|रहती|हुआ|हुई|हुए|अपने|अपनी|तुम्हें|तुम्हारे|तुमसे|मुझपर|मेरे|मेरी|मेरा|उनके|उनकी|उनका|इसके|इसकी|इसका|क्योंकि|किन्तु|परन्तु|परंतु|अर्थात्|लिये|द्वारा|वाला|वाली|वाले|उसे|उस|वे|और|देखकर|छोड़कर|आये|लाये|लिया|करके|होकर|देकर|लेकर|तुरन्त|तत्काल|नीचे|बाहर)(\s|[।॥,!?\-—]|$)/.test(t)) return true;
    if (/(?:करने|होने|जाने|देने|लेने|वाले|वाली|वालों|भगवान्|श्रीहरि|गजराज|गरुड़|हाथी|झील|राधा|कृष्ण)(?:को|के|की|में|से|पर|ने)/.test(t) && !/(ः|म्[।॥\s]|ऽ)/.test(t)) return true;
    return false;
  }

  function formatSangrahOriginalHTML(bodyText) {
    const blocks = String(bodyText || '').split(/\n\s*\n/);
    const out = [];
    for (const rawBlk of blocks) {
      const t = rawBlk.trim();
      if (!t) continue;
      const lines = t.split('\n').map((x) => x.trim()).filter(Boolean);
      if (lines.length === 1 && isKavyaHeaderLine(lines[0])) {
        out.push(`<div class="ab-kavya-sec-hdr">${esc(lines[0])}</div>`);
      } else {
        out.push(`<div class="ab-katha-stuti">${esc(lines.join('\n'))}</div>`);
      }
    }
    return out.join('');
  }

  function formatKavyaRichHTML(bodyText, cat, key, lang) {
    const curLang = lang || state.readerLang || 'hi';
    const blocks = String(bodyText || '').split(/\n\s*\n/);
    const out = [];
    const isPureSanskrit = (curLang === 'sa') || (curLang === 'hi' && PURE_SANSKRIT_KAVYA_KEYS.has(key));
    let inEmbeddedAarti = false;

    for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
      const rawBlk = blocks[bIdx].trim();
      if (!rawBlk) continue;

      if (cat === 'aarti' || cat === 'chalisa' || key === 'krishna_prakatya_stuti') {
        const lines = rawBlk.split('\n').map((l) => l.trim()).filter(Boolean);
        if (lines.length === 1 && isKavyaHeaderLine(lines[0])) {
          out.push(`<div class="ab-kavya-sec-hdr">${esc(lines[0])}</div>`);
        } else {
          out.push(`<div class="ab-katha-stuti">${esc(lines.join('\n'))}</div>`);
        }
        continue;
      }

      const lines = rawBlk.split('\n');
      let verseBuf = [];
      let proseBuf = [];

      const flushVerse = () => {
        if (!verseBuf.length) return;
        out.push(`<div class="ab-katha-stuti">${esc(verseBuf.join('\n'))}</div>`);
        verseBuf = [];
      };
      const flushProse = () => {
        if (!proseBuf.length) return;
        const joined = proseBuf.join('\n');
        let safe = esc(joined);
        safe = safe.replace(/^((?:अर्थ|भावार्थ|विनियोग|नम्र निवेदन|श्रीशुकदेवजीने कहा|गजराजने \(मन-ही-मन\) कहा|नारदने पूछा|नारायण बोले|महादेवजीने कहा|श्रीपार्वतीने पूछा|श्रीमहेश्वर बोले|श्रीकृष्ण बोले|Meaning|Essence(?:\s*\([^)]+\))?)\s*[—:-])/gm, '<strong>$1</strong>');
        out.push(`<p class="ab-kavya-prose">${safe.replace(/\n/g, '<br>')}</p>`);
        proseBuf = [];
      };

      for (const rawLine of lines) {
        const t = rawLine.trim();
        if (!t) continue;

        if (isKavyaHeaderLine(t)) {
          if (/श्री\s*राधाकृष्ण\s*जी\s*की\s*आरती/.test(t)) {
            inEmbeddedAarti = true;
          } else if (inEmbeddedAarti && !/ॐ\s*जय\s*श्री\s*राधाकृष्ण/.test(t)) {
            inEmbeddedAarti = false;
          }
          flushVerse();
          flushProse();
          if (inEmbeddedAarti && /ॐ\s*जय\s*श्री\s*राधाकृष्ण/.test(t)) {
            verseBuf.push(t);
          } else {
            out.push(`<div class="ab-kavya-sec-hdr">${esc(t)}</div>`);
          }
          continue;
        }

        if (inEmbeddedAarti) {
          flushProse();
          verseBuf.push(t);
          continue;
        }

        const mantraWithHint = t.match(/^(ॐ\s+[^()]+(?:नमः|समर्पयामि|स्वाहा|दर्शयामि|आघ्रापयामि|निवेदयामि)[।॥\.]*)\s*(\(.+\))$/);
        if (mantraWithHint) {
          flushProse();
          verseBuf.push(mantraWithHint[1].trim());
          flushVerse();
          out.push(`<div class="ab-kavya-note">${esc(mantraWithHint[2].trim())}</div>`);
          continue;
        }

        if (isPureSanskrit || (/^ॐ\s+/.test(t) && !/—/.test(t) && !/[A-Za-z]{3,}/.test(t))) {
          flushProse();
          verseBuf.push(t);
          continue;
        }

        if (isHindiProseLine(t)) {
          flushVerse();
          proseBuf.push(t);
        } else {
          flushProse();
          verseBuf.push(t);
        }
      }
      flushVerse();
      flushProse();
    }
    return out.join('');
  }

  function renderEkadashiBlocksHTML(info) {
    if (!info) return '';
    if (Array.isArray(info.blocks) && info.blocks.length > 0) {
      return info.blocks.map((blk) => {
        if (!blk || !blk.text) return '';
        if (blk.type === 'stuti' || blk.type === 'verse') {
          return `<div class="ab-katha-stuti">${esc(blk.text)}</div>`;
        }
        if (blk.type === 'h' || blk.type === 'heading') {
          return `<div class="ab-kavya-sec-hdr">${esc(blk.text)}</div>`;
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

  // ============ INDEXEDDB HELPERS ============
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
  async function idbDelete(name, store, id) {
    try {
      const db = await openIDB(name, store);
      return new Promise((res) => {
        const tx = db.transaction(store, 'readwrite');
        tx.objectStore(store).delete(id);
        tx.oncomplete = () => res(true);
        tx.onerror = () => res(false);
      });
    } catch (_) { return false; }
  }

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
      return { EKADASHI_KATHAS: {}, STOTRAS: {}, PUJA_UPACHARAS: [], PUJA_FRUITS: [], MANTRAS: [], GRAHAN_RULES: [], TYAG_RULES: [] };
    })().finally(() => { treasuryPromise = null; });
    return treasuryPromise;
  }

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

  // ============ WEB AUDIO NAAD & BELL ============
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
  function stopVaidicClock() {
    if (vaidicClockTimer) { clearInterval(vaidicClockTimer); vaidicClockTimer = null; }
  }
  function stopTimers() {
    stopVaidicClock();
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    state.timerRunning = false;
    if (searchDebounceTimer) { clearTimeout(searchDebounceTimer); searchDebounceTimer = null; }
  }

  // ============ ACTIVE DEITY & MANTRA HELPERS ============
  function isAnanyaDeity() {
    return state.deityId === 'shriradhakrishna';
  }

  function getMantras(safeTreasury) {
    if (state.deityId === 'shriradhakrishna') {
      return (Array.isArray(safeTreasury && safeTreasury.MANTRAS) && safeTreasury.MANTRAS.length >= 3)
        ? safeTreasury.MANTRAS
        : DEFAULT_MANTRAS;
    }
    if (state.deityId === 'custom') {
      const nm = (state.customNaam || 'श्रीराधाकृष्णः शरणम्').trim() || 'श्रीराधाकृष्णः शरणम्';
      return [{ id: 'custom_1', hi: nm, en: nm, sa: nm, subHi: 'इष्ट मंत्र', subEn: 'Chosen Mantra', subSa: 'इष्टमन्त्रः' }];
    }
    return DEITY_MANTRAS[state.deityId] || DEFAULT_MANTRAS;
  }

  function getActiveMantra(safeTreasury) {
    const list = getMantras(safeTreasury);
    const fallback = (state.deityId === 'shriradhakrishna' && list[1]) ? list[1] : list[0];
    const m = list.find((x) => x.id === state.mantraId) || fallback;
    const rLang = state.readerLang || 'hi';
    const text = state.deityId === 'custom'
      ? ((state.customNaam || 'श्रीराधाकृष्णः शरणम्').trim() || 'श्रीराधाकृष्णः शरणम्')
      : (m[rLang] || m.hi || m.en);
    const sub = rLang === 'en' ? (m.subEn || m.subHi || '') : (rLang === 'sa' ? (m.subSa || m.subHi || '') : (m.subHi || ''));
    const pillLabel = m.id === 'mahamantra'
      ? (rLang === 'en' ? 'Radhe Krishna Mahamantra' : (rLang === 'sa' ? 'राधेकृष्णमहामन्त्रः' : 'राधे कृष्ण महामंत्र'))
      : text;
    return { obj: m, text, sub, pillLabel };
  }

  function deityLabelForSankalp() {
    if (state.deityId === 'custom') return (state.customNaam || 'श्रीराधाकृष्ण').trim();
    const map = {
      shriradhakrishna: 'श्रीराधाकृष्ण',
      ram_vishnu: 'श्रीलक्ष्मीनारायण',
      shiva: 'श्रीसाम्बसदाशिव',
      devi: 'श्रीभगवतीमहामाया',
      ganesh: 'श्रीमहागणपति',
      hanuman: 'श्रीहनुमत्',
      surya: 'श्रीसूर्यनारायण',
      all: 'सर्वदेवता'
    };
    return map[state.deityId] || 'श्रीराधाकृष्ण';
  }

  function setActiveDeity(deityId) {
    state.deityId = deityId || 'shriradhakrishna';
    const list = getMantras(treasuryCache);
    state.mantraId = (state.deityId === 'shriradhakrishna' && list[1]) ? list[1].id : (list[0] && list[0].id) || 'sharnam';
    state.profile = state.profile || { ...DEFAULT_STATE.profile };
    state.profile.pujaDev = deityLabelForSankalp();
    // If leaving Shriradhakrishna and currently on Shriradhakrishna-only tab, land on Jaap Mala
    if (!isAnanyaDeity() && (state.activeSub === 'treasury' || state.activeSub === 'puja' || state.activeSub === 'offline')) {
      state.activeSub = 'mala';
    }
    saveState();
  }

  // ============ DAINANDINI (12 GRAHAN + 16 TYAG + PRAYASHCHITTA + PROFILE) ============
  function getDainDay(dk) {
    if (!state.dainandini || typeof state.dainandini !== 'object') state.dainandini = {};
    if (!state.dainandini[dk]) state.dainandini[dk] = { g: {}, t: {} };
    if (!state.dainandini[dk].g) state.dainandini[dk].g = {};
    if (!state.dainandini[dk].t) state.dainandini[dk].t = {};
    return state.dainandini[dk];
  }

  function getDainandiniCounts(dk) {
    const d = getDainDay(dk || state.dainDate || todayIso());
    let yes = 0; let part = 0; let no = 0;
    [...Object.values(d.g), ...Object.values(d.t)].forEach((v) => {
      if (v === 'y') yes++;
      else if (v === 'p') part++;
      else if (v === 'n') no++;
    });
    return { yes, part, no };
  }

  function buildDainandiniHTML(safeTreasury, rLang) {
    const dk = state.dainDate || todayIso();
    state.dainDate = dk;
    const d = getDainDay(dk);
    const cnt = getDainandiniCounts(dk);
    const sub = state.dainSub || 'grahan';
    const grahan = Array.isArray(safeTreasury.GRAHAN_RULES) ? safeTreasury.GRAHAN_RULES : [];
    const tyag = Array.isArray(safeTreasury.TYAG_RULES) ? safeTreasury.TYAG_RULES : [];
    const p = state.profile || DEFAULT_STATE.profile;

    let inner = '';
    if (sub === 'grahan' || sub === 'tyag') {
      const list = sub === 'grahan' ? grahan : tyag;
      const tKey = sub === 'grahan' ? 'g' : 't';
      inner = `<div class="ab-card" style="padding:0.25rem 0.5rem;">${list.map((r, i) => {
        const v = d[tKey][i] || '';
        const raw = typeof r === 'string' ? r : (r[rLang] || r.hi || r.en || '');
        const parts = String(raw).split(' — ');
        const formatted = parts.length > 1
          ? `<span class="ab-rule-title">${esc(parts[0])}</span> — ${esc(parts.slice(1).join(' — '))}`
          : `<span class="ab-rule-title">${esc(raw)}</span>`;
        return `<div class="ab-rule-row">
          <div class="ab-rule-text"><span class="ab-rule-num">(${i + 1})</span>${formatted}</div>
          <div class="ab-mark-group">
            <button type="button" class="ab-mark-btn ${v === 'y' ? 'sel-yes' : ''}" data-ab-dmark="${tKey}:${i}:y" aria-label="Palan">✓</button>
            <button type="button" class="ab-mark-btn ${v === 'p' ? 'sel-part' : ''}" data-ab-dmark="${tKey}:${i}:p" aria-label="Partial">०</button>
            <button type="button" class="ab-mark-btn ${v === 'n' ? 'sel-no' : ''}" data-ab-dmark="${tKey}:${i}:n" aria-label="Missed">×</button>
          </div>
        </div>`;
      }).join('')}</div>`;
    } else if (sub === 'prayashchit') {
      const list = Array.isArray(state.prayashchit) ? state.prayashchit : [];
      inner = `<div class="ab-card">
        <div class="ab-katha-stuti" style="text-align:left;margin-top:0;font-size:0.88rem;">
          <strong>॥ प्रायश्चित्त-विधान ॥</strong><br>
          ${rLang === 'en'
            ? 'For each lapse (×), observe a single-meal fast or chant 1,000 sacred Names or one mala of the Shodash Naam Mahamantra with sincere resolve.'
            : 'प्रत्येक भूल (×) के लिये एक समय का उपवास अथवा षोडश नाम महामंत्र — "राधे कृष्ण राधे कृष्ण कृष्ण कृष्ण राधे राधे। राधे श्याम राधे श्याम श्याम श्याम राधे राधे॥" की एक माला अथवा १,००० नामजप प्रायश्चित्तस्वरूप करना चाहिये।'}
        </div>
        <div class="ab-toolbar-row">
          <input type="text" id="abPrDesc" class="ab-field" style="flex:1;min-width:160px;" placeholder="भूल / त्रुटि का संक्षिप्त विवरण..."/>
          <input type="text" id="abPrAct" class="ab-field" style="flex:1;min-width:160px;" placeholder="प्रायश्चित्त (१००० जप / उपवास)"/>
          <button type="button" class="ab-subtab-btn active" id="abPrAddBtn">+ जोड़ें</button>
        </div>
        ${list.map((it, i) => `<div class="ab-rule-row">
          <div class="ab-rule-text"><strong>${esc(it.date)}</strong>: ${esc(it.desc)} → <span style="color:var(--ab-gold2);">${esc(it.act)}</span></div>
          <div style="display:flex;gap:5px;">
            <button type="button" class="ab-mark-btn ${it.done ? 'sel-yes' : ''}" data-ab-prdone="${i}">${it.done ? '✓' : '०'}</button>
            <button type="button" class="ab-mark-btn" data-ab-prdel="${i}">×</button>
          </div>
        </div>`).join('') || '<div style="text-align:center;color:var(--ab-muted);padding:0.9rem;font-size:0.86rem;">आज कोई प्रायश्चित्त प्रविष्टि नहीं।</div>'}
      </div>`;
    } else {
      inner = `<div class="ab-card">
        <div class="ab-sankalp-grid">
          <input type="text" class="ab-field" data-ab-prof="name" placeholder="साधक का नाम" value="${esc(p.name || '')}"/>
          <input type="text" class="ab-field" data-ab-prof="gotra" placeholder="गोत्र (संकल्प हेतु)" value="${esc(p.gotra || '')}"/>
          <select class="ab-field" data-ab-prof="upapada">
            ${Object.entries(UPAPADA_FORMS).map(([k, v]) => `<option value="${k}" ${(p.upapada || 'sharma') === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
          <input type="text" class="ab-field" data-ab-prof="pujaDev" placeholder="आराध्य देवता" value="${esc(p.pujaDev || deityLabelForSankalp())}"/>
          <input type="text" class="ab-field" data-ab-prof="mandal" placeholder="मण्डल / जनपद" value="${esc(p.mandal || '')}"/>
          <input type="text" class="ab-field" data-ab-prof="address" placeholder="निवास भवन / नगर / ग्राम" value="${esc(p.address || '')}"/>
        </div>
        <small style="color:var(--ab-muted);">ये सभी विवरण स्वतः ही वैदिक संकल्प-मन्त्र में भर जाते हैं।</small>
      </div>`;
    }

    return `
      <div class="ab-card" style="padding:0.75rem 0.9rem;">
        <div class="ab-toolbar-row" style="justify-content:space-between;margin-bottom:0;">
          <div>
            <strong style="color:var(--ab-gold2);font-size:1.05rem;">डिजिटल साधक-दैनन्दिनी</strong>
            <div style="font-size:0.84rem;color:var(--ab-muted);margin-top:2px;">✓ ${cnt.yes}  |  ० ${cnt.part}  |  × ${cnt.no}</div>
          </div>
          <input type="date" id="abDainDate" class="ab-date-inp" value="${esc(dk)}"/>
        </div>
      </div>
      <div class="ab-pill-bar scroll">
        <button type="button" class="ab-subtab-btn ${sub === 'grahan' ? 'active' : ''}" data-ab-dsub="grahan">ग्रहण (${grahan.length} नियम)</button>
        <button type="button" class="ab-subtab-btn ${sub === 'tyag' ? 'active' : ''}" data-ab-dsub="tyag">त्याग (${tyag.length} नियम)</button>
        <button type="button" class="ab-subtab-btn ${sub === 'prayashchit' ? 'active' : ''}" data-ab-dsub="prayashchit">प्रायश्चित्त व समीक्षा</button>
        <button type="button" class="ab-subtab-btn ${sub === 'profile' ? 'active' : ''}" data-ab-dsub="profile">साधक परिचय</button>
      </div>
      ${inner}`;
  }

  // ============ LIVE VEDIC CLOCK, BRIEF DAILY PANCHANG & VEDIC SANKALPA ============
  function detectCurrentKala() {
    const h = new Date().getHours();
    if (h >= 4 && h < 12) return 'प्रातःकाले';
    if (h >= 12 && h < 16) return 'मध्याह्नकाले';
    return 'सायङ्काले';
  }

  function toDevaDigits(val) {
    return String(val).replace(/\d/g, (d) => '०१२३४५६७८९'[d]);
  }

  function formatHMS(ms, tzHours) {
    const d = new Date(ms + (tzHours || 5.5) * 3600000);
    const hh = String(d.getUTCHours()).padStart(2, '0');
    const mm = String(d.getUTCMinutes()).padStart(2, '0');
    const ss = String(d.getUTCSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function formatTime12(ms, tzHours) {
    const d = new Date(ms + (tzHours || 5.5) * 3600000);
    let h = d.getUTCHours();
    const m = String(d.getUTCMinutes()).padStart(2, '0');
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${String(h).padStart(2, '0')}:${m} ${ap}`;
  }

  function getSelectedCity() {
    const C = (root.SP && root.SP.Data && root.SP.Data.CITIES) || [];
    try {
      const saved = root.localStorage.getItem('shri_panchang_city_id');
      const found = C.find((c) => c.id === saved);
      if (found) return found;
    } catch (_) {}
    return C[0] || { id: 'vrindavan', name: { hi: 'वृन्दावन', en: 'Vrindavan, India' }, lat: 27.4924, lon: 77.6737, tz: 5.5 };
  }

  function computePanchangSnapshot(isoDate) {
    const parts = String(isoDate || todayIso()).split('-').map(Number);
    const y = parts[0] || 2026;
    const m1 = parts[1] || 12;
    const d = parts[2] || 29;
    const city = getSelectedCity();
    const lat = Number(city.lat) || 27.4924;
    const lon = Number(city.lon) || 77.6737;
    const tz = Number(city.tz) || 5.5;
    if (!(root.SP && root.SP.PanchangDeep)) return null;
    const dp = root.SP.PanchangDeep.computeDeepPanchang(y, m1 - 1, d, lat, lon, tz);
    let guruIdx = 4;
    try {
      if (root.SP.Jyotish && root.SP.Jyotish.computeKundali) {
        const k = root.SP.Jyotish.computeKundali({ name: 'S', year: y, month1: m1, day: d, hour: 12, minute: 0, lat, lon, tzHours: tz });
        const jp = k.planets && k.planets.find((p) => p.key === 'jupiter');
        if (jp && typeof jp.rashiIdx === 'number') guruIdx = jp.rashiIdx;
      }
    } catch (_) {}
    return { dp, city, lat, lon, tz, y, m1, d, guruIdx };
  }

  function buildSankalpText(isoDate) {
    const p = state.profile || DEFAULT_STATE.profile;
    const snap = computePanchangSnapshot(isoDate);
    const N = (root.SP && root.SP.Data && root.SP.Data.NAMES) || {};
    const rashiNames = (N.rashi && N.rashi.hi) || ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'];
    const masaLoc = N.masaLoc || [];
    const rituLoc = N.rituLoc || [];
    const ayanaLoc = N.ayanaLoc || [];
    const varaSa = (N.vara && N.vara.sa) || ['रविवासरः', 'सोमवासरः', 'मङ्गलवासरः', 'बुधवासरः', 'गुरुवासरः', 'शुक्रवासरः', 'शनिवासरः'];
    const pakshaHi = (N.paksha && N.paksha.hi) || ['शुक्ल', 'कृष्ण'];
    const tithi15 = (N.tithi15 && N.tithi15.hi) || [];
    const nakHi = (N.nakshatra && N.nakshatra.hi) || [];
    const yogaHi = (N.yoga && N.yoga.hi) || [];
    const karaHi = (N.karana && N.karana.hi) || [];
    const samSa = (N.samvatsara && N.samvatsara.sa) || [];

    const cal = (snap && snap.dp.base.cal) || { vikramSamvat: 2083, shakaSamvat: 1948, purnimantaIdx: 9, ayanaIdx: 0, rituIdx: 4, sunRashiIdx: 8, samvatsaraIdx: 39 };
    const base = snap && snap.dp.base;
    const tz = (snap && snap.tz) || 5.5;
    const useSunrise = p.sankalpBasis === 'sunrise';
    const tithiName = base ? (tithi15[base.tithi.number - 1] || (base.tithi.idx === 29 ? 'अमावस्या' : 'पूर्णिमा')) : 'सप्तमी';
    const nakName = base ? (nakHi[base.nakshatra.idx] || '') : '';
    const yogaName = base ? (yogaHi[base.yoga.idx] || '') : '';
    const karaName = base ? (karaHi[base.karana.idx] || '') : '';
    const pakshaName = base ? (pakshaHi[base.tithi.paksha] || '') : 'कृष्ण';
    const masaName = masaLoc[cal.purnimantaIdx] || 'पौषमासे';
    const rituName = rituLoc[cal.rituIdx] || 'हेमन्तर्तौ';
    const ayanaName = ayanaLoc[cal.ayanaIdx] || 'उत्तरायणे';
    const samName = samSa[cal.samvatsaraIdx] || (snap && snap.dp.epochs.brihaspatiSamvatsara && snap.dp.epochs.brihaspatiSamvatsara.hi) || 'सिद्धार्थी';
    const varaName = base ? (varaSa[base.weekday] || 'मङ्गलवासरः').replace(/ः$/, 'े') : 'मङ्गलवासरे';
    const chRashi = base ? rashiNames[base.moonRashiIdx] : 'सिंह';
    const suRashi = rashiNames[cal.sunRashiIdx] || 'धनु';
    const guRashi = rashiNames[(snap && snap.guruIdx) || 4] || 'सिंह';
    const cityName = (snap && snap.city && snap.city.name && (snap.city.name.hi || snap.city.name.en)) || 'वृन्दावन';

    const upa = UPAPADA_FORMS[p.upapada] || UPAPADA_FORMS.sharma;
    const kala = (!p.sankalpKala || p.sankalpKala === 'auto') ? detectCurrentKala() : p.sankalpKala;
    const gotraTxt = (p.gotra && p.gotra.trim()) || '[गोत्र]';
    const nameTxt = (p.name && p.name.trim()) || '[नाम]';
    const devTxt = (p.pujaDev && p.pujaDev.trim()) || deityLabelForSankalp();
    const mandalTxt = (p.mandal && p.mandal.trim()) || cityName;
    const nagarTxt = (p.address && p.address.trim()) || cityName;
    const occTxt = (p.sankalpOccasion && p.sankalpOccasion.trim()) || 'ध्यानं पूजनं जपं च';

    const fmtT = (ms) => (ms ? formatTime12(ms, tz) : '');
    const tithiEnd = (base && base.tithi.endMs && !useSunrise) ? ` (${fmtT(base.tithi.endMs)} तक)` : '';
    const nakEnd = (base && base.nakshatra.endMs && !useSunrise) ? ` (${fmtT(base.nakshatra.endMs)} तक)` : '';
    const yogaEnd = (base && base.yoga.endMs && !useSunrise) ? ` (${fmtT(base.yoga.endMs)} तक)` : '';

    const briefLines = [
      `${cal.vikramSamvat} ${samName} विक्रम संवत्सरे`,
      `${cal.shakaSamvat} ${samName} शक संवत्सरे`,
      `${ayanaName}`,
      `${rituName}`,
      `${masaName} पूर्णिमान्त`,
      `${pakshaName}पक्षे`,
      `${tithiName}${tithiEnd} तिथौ`,
      `${varaName}`,
      `${nakName}${nakEnd} नक्षत्रे`,
      `${yogaName}${yogaEnd} योगे`,
      `${karaName} करणे`,
      `${chRashi}राशिस्थिते चन्द्रे`,
      `${suRashi}राशिस्थिते श्रीसूर्ये`,
      `${guRashi}राशिस्थिते देवगुरौ बृहस्पतौ`
    ];

    const desha = `ॐ विष्णुर्विष्णुर्विष्णुः। श्रीमद्भगवतो महापुरुषस्य विष्णोराज्ञया प्रवर्तमानस्य अद्यैतस्य ब्रह्मणोऽह्नि द्वितीये परार्धे श्रीश्वेतवाराहकल्पे वैवस्वतमन्वन्तरे अष्टाविंशतितमे युगे कलियुगे कलिप्रथमचरणे भूर्लोके जम्बूद्वीपे भारतवर्षे भरतखण्डे आर्यावर्तान्तर्गतब्रह्मावर्तस्यैकदेशे भारतक्षेत्रे ${mandalTxt}-मण्डलान्तर्गते ${nagarTxt}-नगरे/ग्रामे श्री${devTxt}सन्निधौ,`;
    const kalaLine = `देवब्राह्मणानां सन्निधौ श्रीमन्नृपतिवीरविक्रमादित्यसमयतः ${cal.vikramSamvat} संख्यापरिमिते वैक्रमाब्दे प्रवर्तमानसंवत्सरे प्रभवादिषष्टिसंवत्सराणां मध्ये ${samName}-नामसंवत्सरे ${ayanaName} ${rituName} ${masaName} ${pakshaName}पक्षे ${tithiName}तिथौ ${varaName} ${nakName}नक्षत्रे ${yogaName}योगे ${karaName}करणे ${chRashi}राशिस्थिते चन्द्रे ${suRashi}राशिस्थिते श्रीसूर्ये ${guRashi}राशिस्थिते देवगुरौ बृहस्पतौ शेषेषु ग्रहेषु यथायथा राशिस्थानस्थितेषु सत्सु एवं ग्रहगुणविशेषणविशिष्टायां शुभपुण्यतिथौ ${kala},`;
    const endNish = `${gotraTxt}-गोत्रोत्पन्नः ${nameTxt} ${upa.prathama} अहं ममोपात्तदुरितक्षयद्वारा परमपरात्परपरिपूर्णतम-${devTxt}-परमेश्वरप्रीत्यर्थं ${occTxt} करिष्ये।`;
    const endSak = `${gotraTxt}-गोत्रोत्पन्नस्य ${nameTxt} ${upa.shashthi} सपरिवारस्य ममात्मनः श्रुतिस्मृतिपुराणोक्तफलप्राप्त्यर्थं सकुटुम्बस्य सपरिवारस्य क्षेमस्थैर्यायुरारोग्यैश्वर्याभिवृद्ध्यर्थम् आधिभौतिकाधिदैविकाध्यात्मिकत्रिविधतापशमनार्थं धर्मार्थकाममोक्षफलप्राप्त्यर्थं नित्यकल्याणलाभाय भगवत्प्रीत्यर्थं अहं ${devTxt}-परमेश्वरस्य ${occTxt} करिष्ये।`;
    const endLine = (p.sankalpType === 'sakama') ? endSak : endNish;

    return { snap, briefLines, desha, kalaLine, endLine, cityName };
  }

  function updateVedicClockDOM(container) {
    const scope = container || root.document;
    if (!scope || !scope.querySelector) return;
    const vEl = scope.querySelector('#abVedicTimeDisp');
    const gEl = scope.querySelector('#abGregTimeDisp');
    if (!vEl && !gEl) return;
    const now = Date.now();
    const snap = computePanchangSnapshot(todayIso());
    if (snap && root.SP && root.SP.PanchangDeep) {
      const vt = root.SP.PanchangDeep.computeVedicTime(now, snap.dp.sunTimes.sunriseMs, snap.dp.sunTimes.nextSunriseMs);
      if (vEl) vEl.textContent = `${String(vt.ghati).padStart(2, '0')}:${String(vt.pala).padStart(2, '0')}:${String(vt.vipala).padStart(2, '0')}`;
      if (gEl) gEl.textContent = formatHMS(now, snap.tz);
      const srEl = scope.querySelector('#abGregSrVal');
      const ssEl = scope.querySelector('#abGregSsVal');
      if (srEl) srEl.textContent = formatHMS(snap.dp.sunTimes.sunriseMs, snap.tz);
      if (ssEl) ssEl.textContent = formatHMS(snap.dp.sunTimes.sunsetMs, snap.tz);
    } else if (gEl) {
      const d = new Date(now);
      gEl.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
    }
  }

  function buildDailyPanchangAndSankalpHTML() {
    const dt = state.sankalpDate || todayIso();
    state.sankalpDate = dt;
    const p = state.profile || DEFAULT_STATE.profile;
    const data = buildSankalpText(dt);
    const snap = data.snap;
    const sr12 = snap ? formatTime12(snap.dp.sunTimes.sunriseMs, snap.tz) : '--:--';
    const ss12 = snap ? formatTime12(snap.dp.sunTimes.sunsetMs, snap.tz) : '--:--';
    const srSec = snap ? formatHMS(snap.dp.sunTimes.sunriseMs, snap.tz) : '--:--:--';
    const ssSec = snap ? formatHMS(snap.dp.sunTimes.sunsetMs, snap.tz) : '--:--:--';
    const sType = p.sankalpType === 'sakama' ? 'sakama' : 'nishkama';
    const sBasis = p.sankalpBasis === 'sunrise' ? 'sunrise' : 'current';
    const kalaVal = p.sankalpKala || 'auto';
    const occTxt = p.sankalpOccasion || 'ध्यानं पूजनं जपं च';
    const dispDate = formatLocalizedParanaDate(new Date(`${dt}T12:00:00`), state.readerLang || 'hi');
    const lunarLine = snap && snap.dp.base ? `${data.briefLines[4].replace(' पूर्णिमान्त', '')}, ${data.briefLines[5]} ${data.briefLines[6].replace(/ \(.*\)/, '')}, ${data.briefLines[0]}` : '';

    return `
      <div class="ab-clock-card">
        <div class="ab-clock-hdr">वैदिक समय</div>
        <div class="ab-clock-body">
          <div class="ab-clock-big" id="abVedicTimeDisp">--:--:--</div>
          <div class="ab-clock-unit">घटि : पल : विपल</div>
          <div class="ab-clock-sun">
            <span>सूर्योदय ००:००:००</span>
            <span>सूर्यास्त ३०:००:००</span>
          </div>
          <div class="ab-clock-meta">${esc(lunarLine)}</div>
        </div>
        <div class="ab-clock-hdr mid">ग्रेगोरियन समय</div>
        <div class="ab-clock-body">
          <div class="ab-clock-big greg" id="abGregTimeDisp">--:--:--</div>
          <div class="ab-clock-unit">घण्टा : मिनट : सेकण्ड</div>
          <div class="ab-clock-sun">
            <span>सूर्योदय <strong id="abGregSrVal">${srSec}</strong></span>
            <span>सूर्यास्त <strong id="abGregSsVal">${ssSec}</strong></span>
          </div>
          <div class="ab-clock-meta">${esc(dispDate)} • ${esc(data.cityName)}</div>
          <div class="ab-clock-unit" style="margin-top:4px;">घटी, पल और विपल समय की वैदिक इकाइयाँ हैं जो कि घण्टे, मिनट और सेकण्ड के समान हैं।</div>
        </div>
      </div>

      <div class="ab-card">
        <div class="ab-toolbar-row" style="justify-content:space-between;">
          <strong style="color:var(--ab-gold2);font-size:1.02rem;">॥ संक्षिप्त दैनिक पंचांग (${esc(dispDate)}) ॥</strong>
          <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
            <button type="button" class="ab-subtab-btn" id="abSkPrevBtn">◀</button>
            <input type="date" id="abSkDateInp" class="ab-date-inp" value="${esc(dt)}"/>
            <button type="button" class="ab-subtab-btn" id="abSkNextBtn">▶</button>
            <button type="button" class="ab-subtab-btn" id="abSkTodayBtn">आज</button>
          </div>
        </div>
        <div class="ab-katha-stuti" style="margin:0.4rem 0 0.7rem;padding:7px 12px;font-size:0.86rem;">
          सूर्योदय: ${sr12} &nbsp;•&nbsp; सूर्यास्त: ${ss12} &nbsp;(${esc(data.cityName)})
        </div>
        <div class="ab-katha-stuti" style="text-align:center;line-height:1.88;">${esc(data.briefLines.join('\n'))}</div>
      </div>

      <div class="ab-card">
        <div class="ab-toolbar-row" style="justify-content:space-between;">
          <strong style="color:var(--ab-gold2);font-size:1.02rem;">॥ वैदिक संकल्प-मन्त्र ॥</strong>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="ab-subtab-btn ${sType === 'nishkama' ? 'active' : ''}" data-ab-sk="sankalpType:nishkama">(क) निष्काम संकल्प</button>
            <button type="button" class="ab-subtab-btn ${sType === 'sakama' ? 'active' : ''}" data-ab-sk="sankalpType:sakama">(ख) सकाम संकल्प</button>
          </div>
        </div>
        <div class="ab-pill-bar">
          <button type="button" class="ab-subtab-btn ${sBasis === 'current' ? 'active' : ''}" data-ab-sk="sankalpBasis:current">वर्तमान काल (तात्कालिक)</button>
          <button type="button" class="ab-subtab-btn ${sBasis === 'sunrise' ? 'active' : ''}" data-ab-sk="sankalpBasis:sunrise">सूर्योदयव्यापिनी</button>
          <button type="button" class="ab-subtab-btn" id="abCopySankalpBtn">कॉपी करें</button>
        </div>
        <div class="ab-sankalp-grid">
          <input type="text" class="ab-field" data-ab-prof="name" placeholder="साधक का नाम" value="${esc(p.name || '')}"/>
          <input type="text" class="ab-field" data-ab-prof="gotra" placeholder="गोत्र" value="${esc(p.gotra || '')}"/>
          <select class="ab-field" data-ab-prof="upapada">
            ${Object.entries(UPAPADA_FORMS).map(([k, v]) => `<option value="${k}" ${(p.upapada || 'sharma') === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
          <select class="ab-field" data-ab-prof="sankalpKala">
            <option value="auto" ${kalaVal === 'auto' ? 'selected' : ''}>स्वतः काल (${detectCurrentKala()})</option>
            <option value="प्रातःकाले" ${kalaVal === 'प्रातःकाले' ? 'selected' : ''}>प्रातःकाले</option>
            <option value="मध्याह्नकाले" ${kalaVal === 'मध्याह्नकाले' ? 'selected' : ''}>मध्याह्नकाले</option>
            <option value="सायङ्काले" ${kalaVal === 'सायङ्काले' ? 'selected' : ''}>सायङ्काले</option>
          </select>
          <input type="text" class="ab-field" data-ab-prof="pujaDev" placeholder="आराध्य देवता" value="${esc(p.pujaDev || deityLabelForSankalp())}"/>
          <input type="text" class="ab-field" data-ab-prof="sankalpOccasion" placeholder="अवसर (व्रत/पूजन/जप)" value="${esc(occTxt)}"/>
          <input type="text" class="ab-field" data-ab-prof="mandal" placeholder="मण्डल / जनपद" value="${esc(p.mandal || '')}"/>
          <input type="text" class="ab-field" data-ab-prof="address" placeholder="नगर / ग्राम / भवन" value="${esc(p.address || '')}"/>
        </div>
        <div class="ab-pill-bar">
          ${[
            ['ध्यानं पूजनं जपं च', 'ध्यान-पूजन-जप'],
            ['एकादशीव्रतम्', 'एकादशी व्रत'],
            ['नित्यपूजनम्', 'नित्य पूजन'],
            ['नामजपम्', 'नाम जप'],
            ['एकादशीपारणम्', 'पारण']
          ].map(([val, lbl]) => `<button type="button" class="ab-subtab-btn ${occTxt === val ? 'active' : ''}" data-ab-skocc="${esc(val)}">${lbl}</button>`).join('')}
        </div>
        <div class="ab-katha-stuti" id="abSankalpOutput" style="text-align:justify;line-height:1.95;font-size:0.95rem;">${esc(data.desha)}\n\n${esc(data.kalaLine)}\n\n${esc(data.endLine)}</div>
      </div>`;
  }

  function buildEkadashiLogHTML(ekList, rLang) {
    const logs = state.ekVratLog || {};
    return `<div class="ab-card" style="padding:0.4rem 0.6rem;">
      ${ekList.map(([id, v]) => {
        const info = (v && (v[rLang] || v.hi || v.en)) || {};
        const rec = logs[id] || {};
        return `<div class="ab-rule-row" style="flex-wrap:wrap;">
          <div class="ab-rule-text">
            <div class="ab-ek-name" style="font-size:0.95rem;">${esc(info.name || id)}</div>
            <div class="ab-ek-meta">${esc(info.paksha || '')}${rec.date ? ` • ${esc(rec.date)}` : ''}</div>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
            ${EKADASHI_LEVELS.map((l) => `<button type="button" class="ab-subtab-btn ${rec.level === l.id ? 'active' : ''}" style="padding:4px 8px;font-size:0.74rem;" data-ab-ekrec="${esc(id)}:${l.id}">${esc(l[rLang] || l.hi)}</button>`).join('')}
            <button type="button" class="ab-mark-btn ${rec.paranaDone ? 'sel-yes' : ''}" data-ab-ekparana="${esc(id)}" title="पारण पूर्ण">✓</button>
          </div>
        </div>`;
      }).join('')}
    </div>`;
  }

  function buildMahatmyaVidhiHTML() {
    return `<div class="ab-card">
      <div class="ab-kavya-sec-hdr" style="margin-top:0;">॥ शुद्ध वैष्णव एकादशी एवं पारण विधि ॥</div>
      <div class="ab-katha-stuti" style="text-align:left;">१. दशमी को सायंकाल सात्विक अल्प भोजन एवं ब्रह्मचर्य का पालन करें।
२. एकादशी को अरुणोदय-विद्धा रहित शुद्ध वैष्णव व्रत का संकल्प लें।
३. दिनभर अन्न का त्याग कर यथाशक्ति निर्जला, जलाहार या फलाहार रखें और अधिकाधिक नामजप करें।
४. रात्रि में भगवद्-भजन, स्तोत्र-पाठ एवं जागरण करें।
५. द्वादशी को हरिवासर (प्रथम चरण) एवं मध्याह्न छोड़कर शुद्ध पारण समय में तुलसीदल व चरणामृत से व्रत खोलें।</div>
    </div>`;
  }

  function exportEkadashiICS(safeTreasury) {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Shriradhakrishnasharnam Informatics//Shriradhakrishna Panchangam//EN'];
    const entries = Object.entries(safeTreasury.EKADASHI_KATHAS || {});
    entries.forEach(([id, v]) => {
      const info = (v && (v.en || v.hi)) || {};
      lines.push('BEGIN:VEVENT', `UID:${id}@shriradhakrishnasharnam-informatics`, `SUMMARY:${info.name || id}`, `DESCRIPTION:${info.paksha || ''}`, 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    try {
      const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      const a = root.document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'shriradhakrishna-ekadashi.ics';
      a.click();
    } catch (_) {}
  }

  // ============ 7 JAAP STAGE SVG RENDERERS ============
  function renderMalaBeadsSVG(styleId) {
    const isTulsi = (styleId !== 'rudra');
    const totalBeads = 36;
    const R = 128;
    const bead = state.todayCount % 108;
    let beadsSvg = '';
    for (let i = 0; i < totalBeads; i++) {
      const ang = ((i / totalBeads) * Math.PI * 2) - Math.PI / 2;
      const x = 180 + Math.cos(ang) * R;
      const y = 180 + Math.sin(ang) * R;
      const fill = isTulsi ? 'url(#abTulsiGrad)' : 'url(#abRudraGrad)';
      beadsSvg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isTulsi ? 11.2 : 10.6}" fill="${fill}" stroke="${isTulsi ? '#3D220E' : '#260E05'}" stroke-width="1.2"/>`;
      if (isTulsi) {
        const midAng = (((i + 0.5) / totalBeads) * Math.PI * 2) - Math.PI / 2;
        beadsSvg += `<circle cx="${(180 + Math.cos(midAng) * R).toFixed(1)}" cy="${(180 + Math.sin(midAng) * R).toFixed(1)}" r="2.2" fill="#E8BC62"/>`;
      } else {
        beadsSvg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="none" stroke="rgba(255,195,125,0.24)" stroke-width="1" stroke-dasharray="2 2"/>`;
      }
    }
    const topCrown = isTulsi
      ? `<g><path d="M180 18 C176 28 175 35 180 42 C185 35 184 28 180 18 Z" fill="url(#abTasselGrad)"/><circle cx="180" cy="52" r="13.5" fill="url(#abSumeruGlow)" stroke="#FFF5D6" stroke-width="2.2"/><circle cx="180" cy="52" r="4.5" fill="#FFF8E2"/></g>`
      : `<g><circle cx="180" cy="52" r="13" fill="url(#abRudraActive)" stroke="#FFF4D2" stroke-width="2.4"/><circle cx="180" cy="52" r="17" fill="none" stroke="rgba(232,188,98,0.45)" stroke-width="1.2"/></g>`;
    return `<div class="ab-chakra-wrap">
      <svg id="abMalaSvg" viewBox="0 0 360 360" role="img" aria-label="${isTulsi ? 'Tulsi Mala' : 'Rudraksha Mala'}">
        <defs>
          <radialGradient id="abTulsiGrad" cx="35%" cy="30%"><stop offset="0%" stop-color="#F1D097"/><stop offset="55%" stop-color="#B88246"/><stop offset="100%" stop-color="#5B3616"/></radialGradient>
          <radialGradient id="abRudraGrad" cx="35%" cy="30%"><stop offset="0%" stop-color="#BA6536"/><stop offset="60%" stop-color="#6A2B12"/><stop offset="100%" stop-color="#290D04"/></radialGradient>
          <radialGradient id="abSumeruGlow" cx="35%" cy="30%"><stop offset="0%" stop-color="#FFF9E0"/><stop offset="55%" stop-color="#F0B954"/><stop offset="100%" stop-color="#A65314"/></radialGradient>
          <radialGradient id="abRudraActive" cx="35%" cy="30%"><stop offset="0%" stop-color="#FFD28A"/><stop offset="60%" stop-color="#D96B27"/><stop offset="100%" stop-color="#7A240B"/></radialGradient>
          <linearGradient id="abTasselGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F7D98C"/><stop offset="100%" stop-color="#C85A17"/></linearGradient>
        </defs>
        <circle cx="180" cy="180" r="${R}" fill="none" stroke="rgba(228,183,90,0.35)" stroke-width="1.8"/>
        <g id="abMalaBeadsRing" class="ab-mala-ring-rot" style="transform:rotate(${malaAngle.toFixed(2)}deg)">${beadsSvg}</g>
        ${topCrown}
        <circle cx="180" cy="180" r="68" fill="rgba(18,11,8,0.88)" stroke="rgba(228,183,90,0.44)" stroke-width="1.5"/>
        <text id="abStageCount" x="180" y="174" text-anchor="middle" fill="#FFF6DC" font-size="44" font-weight="800" font-family="'Times New Roman', Times, serif">${bead}</text>
        <text x="180" y="200" text-anchor="middle" fill="#C2A98E" font-size="14" font-weight="600" font-family="'Times New Roman', Times, serif">/ 108</text>
        <text x="180" y="222" text-anchor="middle" fill="#A98F73" font-size="10.5">जाप हेतु स्पर्श करें</text>
      </svg>
    </div>`;
  }

  function renderDivyaChakraSVG(opts) {
    const isDualOnly = Boolean(opts && opts.dual);
    const layerCount = isDualOnly ? 2 : clampChakraLayers(state.chakraLayers);
    const mantraText = (opts && opts.text) || 'श्रीराधाकृष्णः शरणम्';
    const basePhrase = /राधे कृष्ण राधे कृष्ण/.test(mantraText) ? 'राधे कृष्ण राधे श्याम' : mantraText;
    const sep = ' • ';
    const bead = state.todayCount % 108;
    const circ = 2 * Math.PI * 82;
    const dashOff = circ * (1 - bead / 108);
    const isDak = state.chakraDir === 'cw';

    const ALL_RINGS = [
      { r: 122, size: 19.5, op: 0.96 },
      { r: 162, size: 18.8, op: 0.85 },
      { r: 202, size: 18.0, op: 0.74 },
      { r: 242, size: 17.4, op: 0.63 },
      { r: 282, size: 16.8, op: 0.52 },
      { r: 322, size: 16.2, op: 0.41 },
      { r: 362, size: 15.6, op: 0.30 },
      { r: 402, size: 15.0, op: 0.25 },
      { r: 442, size: 14.5, op: 0.20 }
    ];
    const rings = ALL_RINGS.slice(0, layerCount).map((rg, idx) =>
      isDualOnly ? { r: rg.r, size: idx === 0 ? 20.0 : 19.2, op: idx === 0 ? 0.98 : 0.86 } : rg
    );
    const outerR = rings[rings.length - 1].r;
    const halfBox = outerR + (layerCount <= 2 ? 34 : 38);
    const vbMin = 400 - halfBox;
    const vbSize = halfBox * 2;
    const glowR = outerR + 28;

    let defs = '';
    let texts = '';
    const unit = `${basePhrase}${sep}`;
    rings.forEach((rg, idx) => {
      const pid = `ab_cp_${idx}`;
      const dir = (idx % 2 === 0) ? (isDak ? 1 : -1) : (isDak ? -1 : 1);
      const rot = (dir * chakraAngle * (1 - idx * 0.07)).toFixed(1);
      const estReps = Math.max(2, Math.round((2 * Math.PI * rg.r * 0.96) / Math.max(120, unit.length * rg.size * 0.56)));
      defs += `<path id="${pid}" d="M 400,400 m -${rg.r},0 a ${rg.r},${rg.r} 0 1,1 ${rg.r * 2},0 a ${rg.r},${rg.r} 0 1,1 -${rg.r * 2},0"/>`;
      texts += `<g class="ab-chakra-ring-group" style="transform:rotate(${rot}deg)"><text id="ab_ct_${idx}" fill="#E8BE6A" fill-opacity="${rg.op}" font-size="${rg.size}" font-weight="600" font-family="'Noto Serif Devanagari', Georgia, serif"><textPath id="ab_ctp_${idx}" href="#${pid}" startOffset="0%">${esc(unit.repeat(estReps))}</textPath></text></g>`;
    });

    return `<div class="ab-chakra-wrap">
      <svg id="abDivyaChakraSvg" data-phrase="${esc(basePhrase)}" data-layers="${layerCount}" viewBox="${vbMin} ${vbMin} ${vbSize} ${vbSize}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Divya Chakra">
        <defs>
          ${defs}
          <radialGradient id="abChakraGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="rgba(228,183,90,0.16)"/>
            <stop offset="65%" stop-color="rgba(217,107,39,0.04)"/>
            <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
          </radialGradient>
        </defs>
        <circle cx="400" cy="400" r="${glowR}" fill="url(#abChakraGlow)"/>
        ${texts}
        <circle cx="400" cy="400" r="82" fill="rgba(18,11,8,0.95)" stroke="rgba(228,183,90,0.22)" stroke-width="11"/>
        <circle id="abChakraProgArc" cx="400" cy="400" r="82" fill="none" stroke="#E8BC62" stroke-width="11" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 400 400)"/>
        <text id="abStageCount" x="400" y="394" text-anchor="middle" fill="#FFF5D6" font-size="56" font-weight="800" font-family="'Times New Roman', Times, serif">${bead}</text>
        <text x="400" y="432" text-anchor="middle" fill="#C2A98E" font-size="22" font-weight="600" font-family="'Times New Roman', Times, serif">/ 108</text>
      </svg>
    </div>`;
  }

  function fitChakraRingsDOM(container) {
    const svg = container && container.querySelector('#abDivyaChakraSvg');
    if (!svg || typeof svg.querySelectorAll !== 'function') return;
    const basePhrase = svg.dataset.phrase || 'श्रीराधाकृष्णः शरणम्';
    const layerCount = Number(svg.dataset.layers) || 7;
    const words = basePhrase.split(/\s+/).filter(Boolean);
    const sep = ' • ';
    const unit = basePhrase + sep;
    const radii = [122, 162, 202, 242, 282, 322, 362, 402, 442];
    const sizes = [19.5, 18.8, 18.0, 17.4, 16.8, 16.2, 15.6, 15.0, 14.5];
    for (let idx = 0; idx < layerCount; idx++) {
      const tEl = svg.querySelector(`#ab_ct_${idx}`);
      const tpEl = svg.querySelector(`#ab_ctp_${idx}`);
      if (!tEl || !tpEl || typeof tEl.getComputedTextLength !== 'function') continue;
      const targetLen = 2 * Math.PI * radii[idx] * 0.985;
      tEl.setAttribute('font-size', sizes[idx]);
      tpEl.textContent = unit;
      let unitW = tEl.getComputedTextLength();
      if (!unitW || unitW < 20) unitW = unit.length * sizes[idx] * 0.58;
      let reps = Math.max(1, Math.floor(targetLen / unitW));
      let str = unit.repeat(reps);
      tpEl.textContent = str;
      let curW = tEl.getComputedTextLength();
      while (curW + unitW <= targetLen && reps < 60) {
        reps++; str += unit; tpEl.textContent = str; curW = tEl.getComputedTextLength();
      }
      let added = false; let partial = '';
      for (let w = 0; w < words.length; w++) {
        const cand = (partial ? partial + ' ' : '') + words[w];
        tpEl.textContent = str + cand + sep;
        const tw = tEl.getComputedTextLength();
        if (tw <= targetLen) { partial = cand; curW = tw; added = true; } else break;
      }
      if (added) { str += partial + sep; tpEl.textContent = str; curW = tEl.getComputedTextLength(); }
      if (curW > 20) {
        const sc = Math.min(1.26, Math.max(0.86, targetLen / curW));
        tEl.setAttribute('font-size', (sizes[idx] * sc).toFixed(1));
      }
    }
  }

  function renderJaapStageInner(activeMantra) {
    const bead = state.todayCount % 108;
    const st = state.jaapStyle || 'chakra';
    if (st === 'tulsi' || st === 'rudra') return renderMalaBeadsSVG(st);
    if (st === 'chakra') return renderDivyaChakraSVG({ dual: false, text: activeMantra.text });
    if (st === 'dual') return renderDivyaChakraSVG({ dual: true, text: activeMantra.text });
    if (st === 'tally') {
      return `<div class="ab-tally-box">
        <div class="ab-tally-lcd" id="abTallyLcd">${String(state.todayCount).padStart(5, '0')}</div>
        <div class="ab-tally-sub-num" id="abStageSub">${bead} / 108</div>
        <div class="ab-tally-btn">ॐ</div>
      </div>`;
    }
    if (st === 'lekhan_mini') {
      const ledger = Array.isArray(state.lekhanLedger) ? state.lekhanLedger : [];
      const vis = Math.max(5, Math.min(9, state.lekhanLines || 5));
      const startIdx = Math.max(0, ledger.length - Math.max(vis * 2, 10));
      const rows = ledger.slice(startIdx).map((txt, i) => `<div class="ab-lekhan-mini-row">${startIdx + i + 1}. ${esc(txt)}</div>`).join('')
        || `<div class="ab-lekhan-mini-row" style="opacity:0.65;">1. ${esc(activeMantra.text)}</div>`;
      return `<div class="ab-lekhan-mini-card">
        <div class="ab-lekhan-mini-hdr"><span>॥ श्रीहरिः ॥</span><span id="abStageSub">${bead} / 108</span></div>
        <div class="ab-lekhan-mini-body" id="abMiniLedgerBody">${rows}</div>
      </div>`;
    }
    // calm focus
    const circ = 2 * Math.PI * 76;
    const dashOff = circ * (1 - bead / 108);
    return `<div class="ab-chakra-wrap" style="width:220px;">
      <svg viewBox="0 0 200 200" role="img" aria-label="Calm Dhyana Focus">
        <circle cx="100" cy="100" r="76" fill="rgba(18,11,8,0.88)" stroke="rgba(228,183,90,0.22)" stroke-width="8"/>
        <circle id="abCalmArc" cx="100" cy="100" r="76" fill="none" stroke="#E8BC62" stroke-width="8" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 100 100)"/>
        <text x="100" y="96" text-anchor="middle" fill="#F7D98C" font-size="42" font-weight="800">ॐ</text>
        <text id="abStageSub" x="100" y="132" text-anchor="middle" fill="#F9EFE0" font-size="19" font-weight="700" font-family="'Times New Roman', Times, serif">${bead} / 108</text>
      </svg>
    </div>`;
  }

  // ============ MASTER RENDER ============
  function renderUI(container, opts) {
    if (!container) return;
    if (opts && opts.sub) state.activeSub = opts.sub;
    const embedded = Boolean(opts && opts.embedded);
    const rLang = state.readerLang || 'hi';
    stopVaidicClock();
    const ananya = isAnanyaDeity();
    const needsTreasury = ['mala', 'ekadashi', 'dainandini', 'treasury', 'puja', 'lekhan'].includes(state.activeSub);
    const treasury = (treasuryCache && treasuryCache.STOTRAS && Object.keys(treasuryCache.STOTRAS).length >= 50)
      ? treasuryCache
      : ((root.SP && root.SP.BhaktiTreasury) || null);

    if (needsTreasury && !treasury) {
      container.innerHTML = `<div class="ab-shell"><div class="ab-card" style="text-align:center;padding:1.6rem;"><p style="margin:0;color:var(--ab-muted);">स्तोत्र, एकादशी कथाएँ, दैनन्दिनी एवं मानस पूजा लोड हो रही हैं…</p></div></div>`;
      ensureTreasuryLoaded().then(() => {
        if (container.isConnected !== false) renderUI(container, opts);
      });
      return;
    }

    const safeTreasury = treasury || { EKADASHI_KATHAS: {}, STOTRAS: {}, PUJA_UPACHARAS: [], PUJA_FRUITS: [], MANTRAS: [], GRAHAN_RULES: [], TYAG_RULES: [] };
    const mantras = getMantras(safeTreasury);
    const activeMantra = getActiveMantra(safeTreasury);
    const malas = Math.floor(state.todayCount / 108);
    const beads = state.todayCount % 108;

    const navTabs = [
      ['mala',       'जाप माला'],
      ['dainandini', 'दैनन्दिनी'],
      ['sankalp',    'वैदिक समय व संकल्प'],
      ['ekadashi',   'एकादशी (26)'],
      ...(ananya ? [
        ['treasury', 'काव्य व स्तोत्र (55)'],
        ['puja',     'मानस पूजा (12)']
      ] : []),
      ['lekhan',     'नाम लेखन'],
      ['naad',       'ध्यान व नाद'],
      ...(ananya ? [['offline', 'ऑफ़लाइन डाउनलोड']] : [])
    ];

    const deityGateBanner = (!ananya && !embedded)
      ? `<div class="ab-deity-gate-note"><span>वर्तमान इष्टदेव: <strong>${esc((DEITIES.find((d) => d.id === state.deityId) || DEITIES[0]).hi)}</strong> — श्रीराधाकृष्ण स्तोत्र-संग्रह व मानस पूजा केवल अनन्य उपासना चयन पर उपलब्ध हैं।</span><button type="button" class="ab-subtab-btn active" data-ab-deity="shriradhakrishna">श्रीराधाकृष्ण (अनन्य उपासना)</button></div>`
      : '';

    let body = '';

    // 1. JAAP MALA (ISHTA DEVATA BAR + 3 DEITY-SYNCED MANTRAS + DARSHAN BANNER + 7 STYLES + STATS BAR)
    if (state.activeSub === 'mala') {
      const styleObj = JAAP_STYLES.find((x) => x.id === state.jaapStyle) || JAAP_STYLES[1];
      const goalPct = Math.min(100, Math.round((state.todayCount / Math.max(1, state.dailyGoal || 1296)) * 100));
      body = `
        <div class="ab-pill-bar scroll" style="margin-bottom:0.45rem;" aria-label="Choose Ishta Devata">
          ${DEITIES.map((d) => `<button type="button" class="ab-subtab-btn ${state.deityId === d.id ? 'active' : ''}" data-ab-deity="${d.id}">${icon(d.iconKey, 13)} ${esc(d.id === 'shriradhakrishna' ? 'श्रीराधाकृष्ण (अनन्य उपासना)' : d.hi.split('/')[0].trim())}</button>`).join('')}
        </div>
        ${state.deityId === 'custom' ? `<input id="abCustomNaam" class="ab-search-input" style="width:100%;margin-bottom:0.5rem;" value="${esc(state.customNaam)}" placeholder="कस्टम मंत्र या इष्ट नाम लिखें"/>` : ''}

        <div class="ab-mantra-pills">
          ${mantras.map((m) => {
            const lbl = m.id === 'mahamantra'
              ? (rLang === 'en' ? 'Radhe Krishna Mahamantra' : (rLang === 'sa' ? 'राधेकृष्णमहामन्त्रः' : 'राधे कृष्ण महामंत्र'))
              : (m[rLang] || m.hi || m.en);
            return `<button type="button" class="ab-mantra-pill ${(activeMantra.obj && activeMantra.obj.id === m.id) ? 'active' : ''}" data-ab-mantra="${esc(m.id)}">${esc(lbl)}</button>`;
          }).join('')}
        </div>

        <div class="ab-darshan-card">
          <div class="ab-darshan-wrap" id="abDarshanWrap">
            <div class="ab-darshan-default" id="abDarshanDefault">
              <span class="ab-darshan-corner tl">${icon('sparkles', 13)}</span><span class="ab-darshan-corner tr">${icon('sparkles', 13)}</span>
              <span class="ab-darshan-corner bl">${icon('sparkles', 13)}</span><span class="ab-darshan-corner br">${icon('sparkles', 13)}</span>
              <div class="ab-darshan-orn">॥ श्रीहरिः ॥</div>
              <div class="ab-darshan-sacred">${esc(activeMantra.text.length > 36 ? deityLabelForSankalp() : activeMantra.text)}</div>
              <div style="color:var(--ab-gold);display:inline-flex;">${icon('vrat', 18)}</div>
            </div>
            <img id="abDarshanImg" class="ab-darshan-img" alt="Divya Darshan" style="display:none;"/>
            <div class="ab-darshan-actions">
              <label class="ab-darshan-btn" style="cursor:pointer;">${icon('edit', 13)} छवि जोड़ें<input type="file" id="abDarshanUpload" accept="image/*" hidden/></label>
              <button type="button" class="ab-darshan-btn" id="abResetDarshanBtn" style="display:none;">${icon('close', 12)} मूल नाम</button>
            </div>
          </div>
          <div class="ab-darshan-mantra-bar">
            <div class="ab-darshan-mantra-text">${esc(activeMantra.text)}</div>
            ${activeMantra.sub ? `<div class="ab-darshan-mantra-sub">${esc(activeMantra.sub)}</div>` : ''}
          </div>
        </div>

        <div class="ab-pill-bar scroll">
          ${JAAP_STYLES.map((s) => `<button type="button" class="ab-subtab-btn ${state.jaapStyle === s.id ? 'active' : ''}" data-ab-style="${s.id}">${esc(s[rLang] || s.hi)}</button>`).join('')}
        </div>

        <div class="ab-stage" id="abTapStage" role="button" tabindex="0" aria-label="Tap to count Naam Jaap">
          <div class="ab-stage-badge">${icon('sparkles', 13)} ${esc(styleObj[rLang] || styleObj.hi)}</div>
          <div class="ab-stage-tools">
            <button type="button" class="ab-icon-pill ${state.sound ? '' : 'off'}" id="abSoundBtn" title="Sound">${icon('bell', 15)}</button>
            <button type="button" class="ab-icon-pill ${state.haptic ? '' : 'off'}" id="abHapticBtn" title="Haptic">${icon('settings', 15)}</button>
          </div>
          ${renderJaapStageInner(activeMantra)}
        </div>

        <div class="ab-stats-bar">
          <div class="ab-stats-row">
            <div>
              <div class="ab-stats-main" id="abStatsMain">आज: ${malas} माला • ${state.todayCount} जाप</div>
              <div class="ab-stats-sub" id="abStatsSub">कुल साधना: <strong>${state.totalCount}</strong> • लक्ष्य: ${state.todayCount}/${state.dailyGoal}</div>
            </div>
            <div style="display:flex;gap:0.4rem;">
              <button type="button" class="ab-subtab-btn" id="abUndoBtn">-1</button>
              <button type="button" class="ab-subtab-btn" id="abResetBtn" style="border-color:rgba(217,107,39,0.55);color:#FFB28A;">रीसेट</button>
            </div>
          </div>
          <div class="ab-progress-bar"><div class="ab-progress-fill" id="abStatsBarFill" style="width:${goalPct}%;"></div></div>
        </div>

        <details class="ab-card" style="margin-top:0.65rem;padding:0.65rem 0.85rem;">
          <summary style="cursor:pointer;font-weight:700;color:var(--ab-gold2);font-size:0.86rem;">दिव्य चक्र व स्पर्श तरंग सेटिंग्स</summary>
          <div class="ab-toolbar-row" style="margin-top:0.6rem;margin-bottom:0;">
            <label style="font-size:0.82rem;">परतें (${state.chakraLayers}): <input type="range" id="abChakraLayers" min="2" max="9" value="${state.chakraLayers}"/></label>
            <button type="button" class="ab-subtab-btn ${state.chakraDir === 'cw' ? 'active' : ''}" data-ab-dir="cw">दक्षिणावर्त</button>
            <button type="button" class="ab-subtab-btn ${state.chakraDir === 'ccw' ? 'active' : ''}" data-ab-dir="ccw">वामावर्त</button>
            <label style="font-size:0.82rem;">तरंग (${state.rippleScale}%): <input type="range" id="abRippleRng" min="50" max="180" value="${state.rippleScale}"/></label>
            <button type="button" class="ab-subtab-btn" data-ab-ripple="70">70%</button>
            <button type="button" class="ab-subtab-btn" data-ab-ripple="100">100%</button>
            <button type="button" class="ab-subtab-btn" data-ab-ripple="135">135%</button>
          </div>
        </details>`;
    }

    // 2. KAVYA & STOTRA TREASURY (EXACT 3-ROW PILL BAR + GOLDEN SHLOKA BOXES + MEANINGS!)
    else if (state.activeSub === 'treasury') {
      const allSt = Object.entries(safeTreasury.STOTRAS || {});
      const catCounts = { pratah: 0, stotra: 0, kavach: 0, chalisa: 0, aarti: 0, pujan: 0, all: allSt.length };
      const subCounts = { ashtakam: 0, naam: 0, gita_bhagavat: 0, prakirna: 0, sangrah: (sangrahCache ? sangrahCache.length : 0) };
      allSt.forEach(([, v]) => {
        if (catCounts[v.cat] !== undefined) catCounts[v.cat]++;
        if (v.cat === 'stotra') {
          const sc = v.subcat || 'prakirna';
          subCounts[sc] = (subCounts[sc] || 0) + 1;
        }
      });

      const q = (state.treasuryQuery || '').trim().toLowerCase();
      const cats = [
        ['pratah',  rLang === 'en' ? `Morning (${catCounts.pratah})` : `प्रातःस्मरण (${catCounts.pratah})`],
        ['stotra',  rLang === 'en' ? `Stotra (${catCounts.stotra})`  : `स्तोत्र (${catCounts.stotra})`],
        ['kavach',  rLang === 'en' ? `Kavach (${catCounts.kavach})`  : `कवच (${catCounts.kavach})`],
        ['chalisa', rLang === 'en' ? `Chalisa (${catCounts.chalisa})` : `चालीसा (${catCounts.chalisa})`],
        ['aarti',   rLang === 'en' ? `Aarti (${catCounts.aarti})`    : `आरती (${catCounts.aarti})`],
        ['pujan',   rLang === 'en' ? `Pujan (${catCounts.pujan})`    : `पूजन (${catCounts.pujan})`],
        ['all',     rLang === 'en' ? `All (${catCounts.all})`        : `सभी (${catCounts.all})`]
      ];
      const subcats = (Array.isArray(safeTreasury.STOTRA_SUBCATS) ? safeTreasury.STOTRA_SUBCATS : [
        { id: 'ashtakam', hi: 'अष्टकम्', en: 'Ashtakam', sa: 'अष्टकानि' },
        { id: 'naam', hi: 'नाम-स्तोत्रम्', en: 'Naam Stotram', sa: 'नामस्तोत्राणि' },
        { id: 'gita_bhagavat', hi: 'गीता-भागवत', en: 'Gita & Bhagavatam', sa: 'गीता-भागवतम्' },
        { id: 'prakirna', hi: 'प्रकीर्ण स्तोत्रम्', en: 'Prakirna Stotram', sa: 'प्रकीर्णस्तोत्राणि' },
        { id: 'sangrah', hi: 'श्रीराधाकृष्ण स्तोत्र-संग्रह', en: 'Stotra Sangrah', sa: 'स्तोत्रसङ्ग्रहः' }
      ]).map((sc) => [sc.id, `${sc[rLang] || sc.hi} (${subCounts[sc.id] || 0})`]);

      const isSangrahView = state.treasuryCat === 'stotra' && state.treasurySubcat === 'sangrah';
      let itemList = [];
      if (isSangrahView) {
        itemList = (sangrahCache || []).map((it, idx) => ({
          key: `sangrah_${idx}`,
          pill: it.title || `स्तोत्र ${idx + 1}`,
          title: it.title || `स्तोत्र ${idx + 1}`,
          body: Array.isArray(it.verses) ? it.verses.join('\n\n') : (it.body || ''),
          cat: 'sangrah'
        })).filter((x) => !q || x.title.toLowerCase().includes(q));
      } else {
        itemList = allSt.filter(([k, v]) => {
          if (state.treasuryCat !== 'all' && v.cat !== state.treasuryCat) return false;
          if (state.treasuryCat === 'stotra' && state.treasurySubcat !== 'all' && (v.subcat || 'prakirna') !== state.treasurySubcat) return false;
          if (!q) return true;
          const hay = `${(v.hi && v.hi.title) || ''} ${(v.en && v.en.title) || ''} ${(v.sa && v.sa.title) || ''} ${k}`.toLowerCase();
          return hay.includes(q);
        }).map(([k, v]) => {
          const ed = v[rLang] || v.hi || v.en || v.sa;
          const rawT = (ed && ed.title) || k;
          const pill = (v.pill && v.pill[rLang]) || rawT.split('(')[0].trim();
          return { key: k, pill, title: rawT, body: (ed && ed.body) || '', cat: v.cat };
        });
      }

      const activeItem = itemList.find((x) => x.key === state.treasuryId) || itemList[0] || null;
      if (activeItem) state.treasuryId = activeItem.key;

      const readerHTML = activeItem
        ? (isSangrahView
            ? formatSangrahOriginalHTML(activeItem.body)
            : formatKavyaRichHTML(activeItem.body, activeItem.cat, activeItem.key, rLang))
        : (isSangrahView
            ? `<div style="text-align:center;color:var(--ab-muted);padding:1.8rem 1rem;">अभी कोई अतिरिक्त डाउनलोड किया हुआ संग्रह नहीं मिला। "ऑफ़लाइन डाउनलोड" टैब से सम्पूर्ण <code>shriradhakrishna-sanskrit-vangmay</code> स्तोत्र-संग्रह 1-टैप में जोड़ें।</div>`
            : `<p style="color:var(--ab-muted);text-align:center;padding:1.2rem;">कोई पाठ नहीं मिला।</p>`);

      body = `
        <div class="ab-pill-bar scroll">
          ${cats.map(([k, l]) => `<button type="button" class="ab-subtab-btn ${state.treasuryCat === k ? 'active' : ''}" data-ab-cat="${k}">${esc(l)}</button>`).join('')}
        </div>
        ${state.treasuryCat === 'stotra' ? `<div class="ab-pill-bar scroll">${subcats.map(([k, l]) => `<button type="button" class="ab-subtab-btn ${state.treasurySubcat === k ? 'active' : ''}" data-ab-subcat="${k}">${esc(l)}</button>`).join('')}</div>` : ''}
        <div class="ab-pill-bar scroll">
          ${itemList.map((it) => `<button type="button" class="ab-subtab-btn ${activeItem && activeItem.key === it.key ? 'active' : ''}" data-ab-stotra-pill="${esc(it.key)}">${esc(it.pill)}</button>`).join('')}
        </div>
        <div class="ab-toolbar-row">
          <input type="search" id="abTreasurySearch" class="ab-search-input" value="${esc(state.treasuryQuery)}" placeholder="स्तोत्र, सहस्रनाम, अष्टकम्, कवच, चालीसा, आरती या पूजन खोजें…"/>
          ${[['hi', 'हिन्दी'], ['en', 'English'], ['sa', 'संस्कृतम्']].map(([lc, ll]) => `<button type="button" class="ab-subtab-btn ${rLang === lc ? 'active' : ''}" data-ab-rlang="${lc}">${ll}</button>`).join('')}
          <button type="button" class="ab-subtab-btn" id="abFontM">A-</button>
          <button type="button" class="ab-subtab-btn" id="abFontP">A+</button>
          <button type="button" class="ab-subtab-btn" id="abCopyStotraBtn">कॉपी</button>
        </div>
        ${activeItem ? `<div class="ab-stotra-title">${esc(activeItem.title)}</div>` : ''}
        <div class="ab-stotra-body" id="abStotraReaderBody" style="font-size:${state.treasuryFontPx}px;">${readerHTML}</div>`;
    }

    // 2B. DAINANDINI (12 GRAHAN + 16 TYAG + PRAYASHCHITTA + PROFILE)
    else if (state.activeSub === 'dainandini') {
      body = buildDainandiniHTML(safeTreasury, rLang);
    }

    // 2C. LIVE VEDIC CLOCK + BRIEF DAILY PANCHANG + VEDIC SANKALPA
    else if (state.activeSub === 'sankalp') {
      body = buildDailyPanchangAndSankalpHTML();
    }

    // 3. EKADASHI (ALL 26 / TODAY PANCHANG & SANKALP / VRAT & PARANA LOG / MAHATMYA VIDHI + .ICS)
    else if (state.activeSub === 'ekadashi') {
      const ekList = Object.entries(safeTreasury.EKADASHI_KATHAS || {});
      const ef = state.ekFilter || 'all';
      let ekBody = '';
      if (ef === 'today') {
        ekBody = buildDailyPanchangAndSankalpHTML();
      } else if (ef === 'log') {
        ekBody = buildEkadashiLogHTML(ekList, rLang);
      } else if (ef === 'vidhi') {
        ekBody = buildMahatmyaVidhiHTML();
      } else {
        const logs = state.ekVratLog || {};
        ekBody = `<div class="ab-ek-grid">
          ${ekList.map(([id, v]) => {
            const info = (v && (v[rLang] || v.hi || v.en)) || {};
            const rec = logs[id];
            return `<div class="ab-ek-card">
              <div>
                <div class="ab-ek-meta">${esc(info.paksha || '')}${rec && rec.paranaDone ? ' • पूर्ण' : ''}</div>
                <div class="ab-ek-name">${esc(info.name || id)}</div>
              </div>
              <button type="button" class="ab-ek-katha-btn" data-ab-open-katha="${esc(id)}">${icon('bhakti', 13)} कथा पढ़ें</button>
            </div>`;
          }).join('')}
        </div>`;
      }

      body = `
        <div class="ab-card" style="padding:0.7rem 0.85rem;">
          <div class="ab-toolbar-row" style="justify-content:space-between;margin-bottom:0.4rem;">
            <strong style="color:var(--ab-gold2);">वैष्णव एकादशी एवं उत्सव पंचांग (${ekList.length} कथाएँ)</strong>
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
              ${[['hi', 'हिन्दी'], ['en', 'English'], ['sa', 'संस्कृतम्']].map(([lc, ll]) => `<button type="button" class="ab-subtab-btn ${rLang === lc ? 'active' : ''}" data-ab-rlang="${lc}">${ll}</button>`).join('')}
              <button type="button" class="ab-subtab-btn active" id="abExportIcsBtn">.ICS</button>
            </div>
          </div>
          <div class="ab-pill-bar scroll" style="margin-bottom:0;">
            <button type="button" class="ab-subtab-btn ${ef === 'all' ? 'active' : ''}" data-ab-ekf="all">सभी (${ekList.length} एकादशी)</button>
            <button type="button" class="ab-subtab-btn ${ef === 'today' ? 'active' : ''}" data-ab-ekf="today">आज का पंचांग एवं संकल्प</button>
            <button type="button" class="ab-subtab-btn ${ef === 'log' ? 'active' : ''}" data-ab-ekf="log">व्रत एवं पारण लॉग</button>
            <button type="button" class="ab-subtab-btn ${ef === 'vidhi' ? 'active' : ''}" data-ab-ekf="vidhi">माहात्म्य विधि</button>
          </div>
        </div>
        ${ekBody}`;
    }

    // 4. MANAS PUJA (12 UPACHARAS + DIYA ALTAR + 6 FRUITS)
    else if (state.activeSub === 'puja') {
      const upacharas = Array.isArray(safeTreasury.PUJA_UPACHARAS) ? safeTreasury.PUJA_UPACHARAS : [];
      const fruits = Array.isArray(safeTreasury.PUJA_FRUITS) ? safeTreasury.PUJA_FRUITS : [];
      const doneSet = new Set(Array.isArray(state.pujaDone) ? state.pujaDone : []);
      const diyaSvgs = safeTreasury.DIYA_SVGS || { unlit: '', lit: '' };
      body = `
        <div class="ab-card">
          <div class="ab-toolbar-row" style="justify-content:space-between;">
            <div>
              <strong style="color:var(--ab-gold2);font-size:1.05rem;">श्रीराधाकृष्ण मानस पूजा (${doneSet.size}/${upacharas.length} अर्पित)</strong>
              <div style="font-size:0.8rem;color:var(--ab-muted);">प्रत्येक उपचार को स्पर्श कर भावपूर्वक अर्पण करें</div>
            </div>
            <div style="display:flex;gap:0.45rem;align-items:center;">
              <button type="button" class="ab-diya-btn ${state.diyaLit ? 'lit' : ''}" id="abDiyaToggleBtn">
                <span style="display:inline-flex;width:22px;height:22px;">${state.diyaLit ? (diyaSvgs.lit || '') : (diyaSvgs.unlit || '')}</span>
                ${state.diyaLit ? 'दीप प्रज्वलित' : 'दीप जलाएँ'}
              </button>
              <button type="button" class="ab-subtab-btn" id="abPujaResetBtn">पुनः आरम्भ</button>
            </div>
          </div>
          <div class="ab-katha-stuti" style="margin:0.5rem 0 0.7rem;">${esc(activeMantra.text)}</div>
          <div class="ab-puja-grid">
            ${upacharas.map((u) => {
              const isDone = doneSet.has(u.id);
              return `<button type="button" class="ab-puja-btn ${isDone ? 'offered' : ''}" data-ab-puja="${esc(u.id)}">${u.svg || icon('festivals', 32)}<span>${esc(u[rLang] || u.hi || u.id)}</span></button>`;
            }).join('')}
          </div>
          ${fruits.length ? `<div style="margin-top:0.55rem;">
            <strong style="font-size:0.86rem;color:var(--ab-gold2);">नैवेद्य फल चुनें:</strong>
            <div class="ab-pill-bar" style="margin-top:0.4rem;">
              ${fruits.map((f) => `<button type="button" class="ab-subtab-btn ${state.pujaFruit === f.id ? 'active' : ''}" data-ab-fruit="${esc(f.id)}">${esc(f[rLang] || f.hi)}</button>`).join('')}
            </div>
          </div>` : ''}
          <div class="ab-pill-bar" style="margin-top:0.75rem;margin-bottom:0;">
            <button type="button" class="ab-subtab-btn active" data-ab-open-stotra="pujan_vidhi">${icon('bhakti', 14)} वैदिक श्रीराधाकृष्ण पूजन-विधि</button>
            <button type="button" class="ab-subtab-btn" data-ab-open-stotra="pujan_mahatmya">${icon('star', 14)} पूजन-माहात्म्य</button>
            <button type="button" class="ab-subtab-btn" data-ab-open-aarti="1">${icon('festivals', 14)} सभी १० आरतियाँ</button>
          </div>
        </div>`;
    }

    // 5. NAAM LEKHAN (PUSTIKA LEDGER + HASTALEKHAN CANVAS)
    else if (state.activeSub === 'lekhan') {
      const ledger = Array.isArray(state.lekhanLedger) ? state.lekhanLedger : [];
      const rows = ledger.slice(-24).map((txt, i) => `<div class="ab-lekhan-mini-row">${Math.max(1, ledger.length - 23 + i)}. ${esc(txt)}</div>`).join('')
        || `<div class="ab-lekhan-mini-row" style="opacity:0.65;">1. ${esc(activeMantra.text)}</div>`;
      body = `
        <div class="ab-pill-bar">
          <button type="button" class="ab-subtab-btn ${state.lekhanMode !== 'canvas' ? 'active' : ''}" data-ab-lmode="ledger">पुस्तिका लेखन</button>
          <button type="button" class="ab-subtab-btn ${state.lekhanMode === 'canvas' ? 'active' : ''}" data-ab-lmode="canvas">हस्तलेखन पटल</button>
        </div>
        ${state.lekhanMode === 'canvas' ? `<div class="ab-card">
          <div class="ab-toolbar-row" style="justify-content:space-between;">
            <strong style="color:var(--ab-gold2);">हस्तलेखन पटल: ${esc(activeMantra.text)}</strong>
            <div style="display:flex;gap:0.4rem;">
              <button type="button" class="ab-subtab-btn active" id="abCanvasCountBtn">सहेजें (+1)</button>
              <button type="button" class="ab-subtab-btn" id="abCanvasClearBtn">साफ़ करें</button>
            </div>
          </div>
          <canvas id="abLekhanCanvas" class="ab-lekhan-canvas"></canvas>
          <div style="margin-top:0.5rem;font-size:0.82rem;color:var(--ab-muted);">आज लिखित: ${state.lekhanToday} • कुल: ${state.lekhanTotal}</div>
        </div>` : `<div class="ab-card">
          <div class="ab-toolbar-row" style="justify-content:space-between;">
            <strong style="color:var(--ab-gold2);">पुस्तिका लेखन: ${state.lekhanTotal}</strong>
            <div style="display:flex;gap:0.4rem;">
              <button type="button" class="ab-subtab-btn active" id="abLekhanAddBtn">${icon('edit', 13)} नाम लिखें (+1)</button>
              <button type="button" class="ab-subtab-btn" id="abLekhanPrintBtn">${icon('print', 14)} PDF प्रिन्ट</button>
              <button type="button" class="ab-subtab-btn" id="abLekhanClearBtn">साफ़ करें</button>
            </div>
          </div>
          <div class="ab-lekhan-mini-card" style="width:100%;max-width:none;margin-top:0.4rem;">
            <div class="ab-lekhan-mini-hdr"><span>॥ श्रीहरिः ॥</span><span>आज: ${state.lekhanToday}</span></div>
            <div class="ab-lekhan-mini-body" style="max-height:310px;">${rows}</div>
          </div>
        </div>`}`;
    }

    // 6. DHYANA TIMER & TANPURA / OM NAAD
    else if (state.activeSub === 'naad') {
      const bars = Array.from({ length: 18 }, (_, i) => `<div class="ab-wave-bar" style="animation-delay:${(i * 0.08).toFixed(2)}s;"></div>`).join('');
      const mm = String(Math.floor(state.timerSecLeft / 60)).padStart(2, '0');
      const ss = String(state.timerSecLeft % 60).padStart(2, '0');
      body = `<div class="ab-card" style="text-align:center;padding:1.3rem;">
        <div class="ab-count-big" id="abTimerDisp">${mm}:${ss}</div>
        <div class="ab-wave-bars ${state.naadPlaying ? 'playing' : ''}" id="abWaveBars">${bars}</div>
        <div class="ab-pill-bar" style="justify-content:center;margin-top:0.75rem;">
          <button type="button" class="ab-subtab-btn active" id="abNaadBtn">${state.naadPlaying ? 'नाद रोकें' : 'तानपुरा / ॐ नाद चलाएँ'}</button>
          <button type="button" class="ab-subtab-btn" id="abTimerToggleBtn">${state.timerRunning ? 'रोकें' : 'टाइमर शुरू'}</button>
          <button type="button" class="ab-subtab-btn" data-ab-min="5">5 मि.</button>
          <button type="button" class="ab-subtab-btn" data-ab-min="15">15 मि.</button>
          <button type="button" class="ab-subtab-btn" data-ab-min="30">30 मि.</button>
          <button type="button" class="ab-subtab-btn" id="abBellBtn">${icon('bell', 14)} घण्टी बजाएँ</button>
        </div>
      </div>`;
    }

    // 7. 1-TAP OFFLINE VANGMAY DOWNLOAD
    else {
      const p = state.downloadProgress;
      const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
      body = `<div class="ab-card">
        <strong style="color:var(--ab-gold2);font-size:1.05rem;">${icon('download', 17)} एक-टैप ऑफ़लाइन स्तोत्र एवं अध्यात्म-शास्त्र डाउनलोड</strong>
        <p style="color:var(--ab-muted);font-size:0.88rem;margin:0.5rem 0;">स्रोत: <code>shriradhakrishnasharnam-informatics/shriradhakrishna-sanskrit-vangmay</code> (<code>adhyatma-shastra/</code> भाग १ व २, ~45 MB)</p>
        <div class="ab-progress-bar" style="margin:0.75rem 0;"><div class="ab-progress-fill" id="abDlFill" style="width:${pct}%;"></div></div>
        <div id="abDlStatus" style="margin-bottom:0.75rem;font-size:0.88rem;color:var(--ab-muted);">${esc(p.label || 'ऑफ़लाइन सहेजने हेतु नीचे बटन दबाएँ')}</div>
        <button type="button" class="ab-subtab-btn active" id="abDlAllBtn">${icon('download', 14)} सम्पूर्ण स्तोत्र-संग्रह डाउनलोड करें</button>
      </div>`;
    }

    const navHtml = embedded ? '' : `<div class="ab-pill-bar scroll">${navTabs.map(([k, l]) => `<button type="button" class="ab-subtab-btn ${state.activeSub === k ? 'active' : ''}" data-ab-sub="${k}">${l}</button>`).join('')}</div>`;
    const modalHtml = activeKathaModalId ? buildKathaModalHTML(safeTreasury, activeKathaModalId, rLang) : '';
    container.innerHTML = `<div class="ab-shell">${navHtml}${deityGateBanner}${body}</div>${modalHtml}`;

    bindUI(container, opts, safeTreasury, activeMantra);
    if (container.querySelector('#abVedicTimeDisp')) {
      updateVedicClockDOM(container);
      vaidicClockTimer = setInterval(() => {
        if (!container.isConnected || !container.querySelector('#abVedicTimeDisp')) {
          stopVaidicClock();
          return;
        }
        updateVedicClockDOM(container);
      }, 400);
    }
    if (state.activeSub === 'mala') {
      hydrateDarshanImg(container);
      if (state.jaapStyle === 'chakra' || state.jaapStyle === 'dual') {
        fitChakraRingsDOM(container);
        if (root.requestAnimationFrame) root.requestAnimationFrame(() => fitChakraRingsDOM(container));
        if (root.document && root.document.fonts && root.document.fonts.ready) {
          root.document.fonts.ready.then(() => fitChakraRingsDOM(container)).catch(() => {});
        }
      }
    }
    if (state.activeSub === 'treasury' && state.treasuryCat === 'stotra' && state.treasurySubcat === 'sangrah' && !sangrahCache) {
      loadDownloadedSangrah().then(() => { if (container.isConnected !== false) renderUI(container, opts); });
    }
    if (state.activeSub === 'lekhan' && state.lekhanMode === 'canvas') initLekhanCanvas(container);
  }

  function buildKathaModalHTML(safeTreasury, ekId, rLang) {
    const entry = (safeTreasury.EKADASHI_KATHAS || {})[ekId];
    if (!entry) return '';
    const info = entry[rLang] || entry.hi || entry.en || {};
    return `<div class="ab-modal-backdrop" id="abKathaModalBackdrop">
      <div class="ab-modal-card ab-shell" style="padding:0;" role="dialog" aria-modal="true">
        <div class="ab-modal-head">
          <div>
            <div style="font-size:0.78rem;color:var(--ab-muted);">${esc(info.paksha || '')}</div>
            <strong style="font-size:1.1rem;color:var(--ab-gold2);">${esc(info.name || ekId)}</strong>
          </div>
          <div style="display:flex;gap:0.35rem;align-items:center;">
            ${[['hi', 'हिन्दी'], ['en', 'EN'], ['sa', 'सं']].map(([lc, ll]) => `<button type="button" class="ab-subtab-btn ${rLang === lc ? 'active' : ''}" data-ab-rlang="${lc}" style="padding:4px 9px;">${ll}</button>`).join('')}
            <button type="button" class="ab-subtab-btn" id="abCloseKathaModal" aria-label="Close">${icon('close', 14)}</button>
          </div>
        </div>
        <div class="ab-modal-body" style="font-size:${state.treasuryFontPx}px;">${renderEkadashiBlocksHTML(info)}</div>
      </div>
    </div>`;
  }

  function renderEmbedded(container, subKey) {
    renderUI(container, { sub: subKey, embedded: true });
  }

  async function hydrateDarshanImg(container) {
    const rec = await idbGet('SRK_Images_DB', 'frames', state.deityId);
    const img = container && container.querySelector('#abDarshanImg');
    const def = container && container.querySelector('#abDarshanDefault');
    const rst = container && container.querySelector('#abResetDarshanBtn');
    if (rec && rec.dataUrl && img && def) {
      img.src = rec.dataUrl;
      img.style.display = 'block';
      def.style.display = 'none';
      if (rst) rst.style.display = 'inline-flex';
    } else if (img && def) {
      img.style.display = 'none';
      def.style.display = 'flex';
      if (rst) rst.style.display = 'none';
    }
  }

  function initLekhanCanvas(container) {
    const cv = container.querySelector('#abLekhanCanvas');
    if (!cv || !cv.getContext) return;
    const rect = cv.getBoundingClientRect();
    cv.width = Math.max(320, Math.round(rect.width * (root.devicePixelRatio || 1)));
    cv.height = Math.round(290 * (root.devicePixelRatio || 1));
    const ctx = cv.getContext('2d');
    ctx.scale(root.devicePixelRatio || 1, root.devicePixelRatio || 1);
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#5B1A0D';
    let drawing = false;
    const pos = (e) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    cv.addEventListener('pointerdown', (e) => { drawing = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
    cv.addEventListener('pointermove', (e) => { if (!drawing) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => cv.addEventListener(ev, () => { drawing = false; }));
  }

  function updateStageCountersInPlace(container, activeMantra) {
    const bead = state.todayCount % 108;
    const malas = Math.floor(state.todayCount / 108);
    const cnt = container.querySelector('#abStageCount');
    if (cnt) cnt.textContent = String(bead);
    const lcd = container.querySelector('#abTallyLcd');
    if (lcd) lcd.textContent = String(state.todayCount).padStart(5, '0');
    const sub = container.querySelector('#abStageSub');
    if (sub) sub.textContent = `${bead} / 108`;
    const main = container.querySelector('#abStatsMain');
    if (main) main.textContent = `आज: ${malas} माला • ${state.todayCount} जाप`;
    const sSub = container.querySelector('#abStatsSub');
    if (sSub) sSub.innerHTML = `कुल साधना: <strong>${state.totalCount}</strong> • लक्ष्य: ${state.todayCount}/${state.dailyGoal}`;
    const fill = container.querySelector('#abStatsBarFill');
    if (fill) fill.style.width = `${Math.min(100, Math.round((state.todayCount / Math.max(1, state.dailyGoal || 1296)) * 100))}%`;

    const ring = container.querySelector('#abMalaBeadsRing');
    if (ring) { malaAngle += 10; ring.style.transform = `rotate(${malaAngle.toFixed(2)}deg)`; }
    const chSvg = container.querySelector('#abDivyaChakraSvg');
    if (chSvg) {
      chakraAngle += 18;
      const isDak = state.chakraDir === 'cw';
      chSvg.querySelectorAll('.ab-chakra-ring-group').forEach((g, idx) => {
        const dir = (idx % 2 === 0) ? (isDak ? 1 : -1) : (isDak ? -1 : 1);
        g.style.transform = `rotate(${(dir * chakraAngle * (1 - idx * 0.07)).toFixed(1)}deg)`;
      });
      const arc = container.querySelector('#abChakraProgArc');
      if (arc) { const circ = 2 * Math.PI * 82; arc.setAttribute('stroke-dashoffset', (circ * (1 - bead / 108)).toFixed(1)); }
    }
    const calmArc = container.querySelector('#abCalmArc');
    if (calmArc) { const circ = 2 * Math.PI * 76; calmArc.setAttribute('stroke-dashoffset', (circ * (1 - bead / 108)).toFixed(1)); }
    const miniBody = container.querySelector('#abMiniLedgerBody');
    if (miniBody) {
      const ledger = state.lekhanLedger || [];
      const startIdx = Math.max(0, ledger.length - 12);
      miniBody.innerHTML = ledger.slice(startIdx).map((txt, i) => `<div class="ab-lekhan-mini-row">${startIdx + i + 1}. ${esc(txt)}</div>`).join('');
      miniBody.scrollTop = miniBody.scrollHeight;
    }
    if (state.jaapStyle === 'lekhan_mini' && activeMantra) {
      // handled above
    }
  }

  function bindUI(container, opts, safeTreasury, activeMantra) {
    const rerender = () => renderUI(container, { ...(opts || {}), sub: state.activeSub });
    container.querySelectorAll('[data-ab-sub]').forEach((el) => el.addEventListener('click', () => { state.activeSub = el.dataset.abSub; rerender(); }));
    container.querySelectorAll('[data-ab-mantra]').forEach((el) => el.addEventListener('click', () => {
      state.mantraId = el.dataset.abMantra;
      if (state.deityId === 'custom') state.deityId = 'shriradhakrishna';
      saveState(); rerender();
    }));
    container.querySelectorAll('[data-ab-style]').forEach((el) => el.addEventListener('click', () => { state.jaapStyle = el.dataset.abStyle; saveState(); rerender(); }));
    container.querySelectorAll('[data-ab-deity]').forEach((el) => el.addEventListener('click', () => { setActiveDeity(el.dataset.abDeity); rerender(); }));
    container.querySelectorAll('[data-ab-dir]').forEach((el) => el.addEventListener('click', () => { setChakraDir(el.dataset.abDir); rerender(); }));
    container.querySelectorAll('[data-ab-ripple]').forEach((el) => el.addEventListener('click', () => { applyRippleScale(el.dataset.abRipple); rerender(); }));
    container.querySelectorAll('[data-ab-cat]').forEach((el) => el.addEventListener('click', () => { state.treasuryCat = el.dataset.abCat; if (state.treasuryCat === 'stotra' && state.treasurySubcat === 'all') state.treasurySubcat = 'ashtakam'; rerender(); }));
    container.querySelectorAll('[data-ab-subcat]').forEach((el) => el.addEventListener('click', () => { state.treasurySubcat = el.dataset.abSubcat; rerender(); }));
    container.querySelectorAll('[data-ab-stotra-pill]').forEach((el) => el.addEventListener('click', () => { state.treasuryId = el.dataset.abStotraPill; saveState(); rerender(); }));
    container.querySelectorAll('[data-ab-rlang]').forEach((el) => el.addEventListener('click', () => { state.readerLang = el.dataset.abRlang; saveState(); rerender(); }));
    container.querySelectorAll('[data-ab-lmode]').forEach((el) => el.addEventListener('click', () => { state.lekhanMode = el.dataset.abLmode; rerender(); }));

    // Dainandini (12 Grahan + 16 Tyag + Prayashchitta + Profile)
    const dDate = container.querySelector('#abDainDate');
    if (dDate) dDate.addEventListener('change', () => { state.dainDate = dDate.value || todayIso(); saveState(); rerender(); });
    container.querySelectorAll('[data-ab-dsub]').forEach((el) => el.addEventListener('click', () => { state.dainSub = el.dataset.abDsub; saveState(); rerender(); }));
    container.querySelectorAll('[data-ab-dmark]').forEach((el) => el.addEventListener('click', () => {
      const [tKey, idx, val] = el.dataset.abDmark.split(':');
      const d = getDainDay(state.dainDate || todayIso());
      d[tKey][idx] = (d[tKey][idx] === val) ? '' : val;
      saveState(); rerender();
    }));
    const prAdd = container.querySelector('#abPrAddBtn');
    if (prAdd) prAdd.addEventListener('click', () => {
      const desc = (container.querySelector('#abPrDesc') || {}).value || '';
      const act = (container.querySelector('#abPrAct') || {}).value || '१००० नामजप';
      if (!desc.trim()) return;
      state.prayashchit = state.prayashchit || [];
      state.prayashchit.unshift({ date: state.dainDate || todayIso(), desc: desc.trim(), act: act.trim(), done: false });
      saveState(); rerender();
    });
    container.querySelectorAll('[data-ab-prdone]').forEach((el) => el.addEventListener('click', () => {
      const i = Number(el.dataset.abPrdone);
      if (state.prayashchit && state.prayashchit[i]) { state.prayashchit[i].done = !state.prayashchit[i].done; saveState(); rerender(); }
    }));
    container.querySelectorAll('[data-ab-prdel]').forEach((el) => el.addEventListener('click', () => {
      const i = Number(el.dataset.abPrdel);
      if (state.prayashchit) { state.prayashchit.splice(i, 1); saveState(); rerender(); }
    }));

    // Profile fields (shared between Dainandini & Sankalpa!)
    container.querySelectorAll('[data-ab-prof]').forEach((el) => {
      const ev = (el.tagName === 'SELECT') ? 'change' : 'change';
      el.addEventListener(ev, () => {
        state.profile = state.profile || { ...DEFAULT_STATE.profile };
        state.profile[el.dataset.abProf] = el.value;
        saveState();
        if (state.activeSub === 'sankalp' || (state.activeSub === 'ekadashi' && state.ekFilter === 'today')) rerender();
      });
    });

    // Sankalpa & Brief Panchang controls
    const stepSk = (delta) => {
      const cur = new Date(`${state.sankalpDate || todayIso()}T12:00:00Z`);
      cur.setUTCDate(cur.getUTCDate() + delta);
      state.sankalpDate = cur.toISOString().slice(0, 10);
      saveState(); rerender();
    };
    const skPrev = container.querySelector('#abSkPrevBtn'); if (skPrev) skPrev.addEventListener('click', () => stepSk(-1));
    const skNext = container.querySelector('#abSkNextBtn'); if (skNext) skNext.addEventListener('click', () => stepSk(1));
    const skToday = container.querySelector('#abSkTodayBtn'); if (skToday) skToday.addEventListener('click', () => { state.sankalpDate = todayIso(); saveState(); rerender(); });
    const skDate = container.querySelector('#abSkDateInp'); if (skDate) skDate.addEventListener('change', () => { if (skDate.value) { state.sankalpDate = skDate.value; saveState(); rerender(); } });
    container.querySelectorAll('[data-ab-sk]').forEach((el) => el.addEventListener('click', () => {
      const [k, v] = el.dataset.abSk.split(':');
      state.profile = state.profile || { ...DEFAULT_STATE.profile };
      state.profile[k] = v; saveState(); rerender();
    }));
    container.querySelectorAll('[data-ab-skocc]').forEach((el) => el.addEventListener('click', () => {
      state.profile = state.profile || { ...DEFAULT_STATE.profile };
      state.profile.sankalpOccasion = el.dataset.abSkocc; saveState(); rerender();
    }));
    const cpSk = container.querySelector('#abCopySankalpBtn');
    if (cpSk) cpSk.addEventListener('click', () => {
      const out = container.querySelector('#abSankalpOutput');
      if (out && root.navigator && root.navigator.clipboard) {
        root.navigator.clipboard.writeText(out.innerText || out.textContent || '').catch(() => {});
        cpSk.textContent = 'कॉपी हो गया';
        setTimeout(() => { cpSk.textContent = 'कॉपी करें'; }, 1400);
      }
    });

    // Ekadashi filters, Vrat & Parana log, .ICS export
    container.querySelectorAll('[data-ab-ekf]').forEach((el) => el.addEventListener('click', () => { state.ekFilter = el.dataset.abEkf; saveState(); rerender(); }));
    container.querySelectorAll('[data-ab-ekrec]').forEach((el) => el.addEventListener('click', () => {
      const [ekId, lvl] = el.dataset.abEkrec.split(':');
      state.ekVratLog = state.ekVratLog || {};
      const cur = state.ekVratLog[ekId] || {};
      state.ekVratLog[ekId] = { ...cur, level: (cur.level === lvl ? '' : lvl), date: todayIso() };
      try { root.localStorage.setItem(LS_EK_LOG, JSON.stringify({ lastLevel: lvl, updatedAt: todayIso() })); } catch (_) {}
      saveState(); rerender();
    }));
    container.querySelectorAll('[data-ab-ekparana]').forEach((el) => el.addEventListener('click', () => {
      const ekId = el.dataset.abEkparana;
      state.ekVratLog = state.ekVratLog || {};
      const cur = state.ekVratLog[ekId] || {};
      state.ekVratLog[ekId] = { ...cur, paranaDone: !cur.paranaDone, date: todayIso() };
      saveState(); rerender();
    }));
    const icsBtn = container.querySelector('#abExportIcsBtn');
    if (icsBtn) icsBtn.addEventListener('click', () => exportEkadashiICS(safeTreasury));

    container.querySelectorAll('[data-ab-open-katha]').forEach((el) => el.addEventListener('click', () => { activeKathaModalId = el.dataset.abOpenKatha; rerender(); }));
    const closeKatha = container.querySelector('#abCloseKathaModal');
    if (closeKatha) closeKatha.addEventListener('click', () => { activeKathaModalId = null; rerender(); });
    const kBackdrop = container.querySelector('#abKathaModalBackdrop');
    if (kBackdrop) kBackdrop.addEventListener('click', (e) => { if (e.target === kBackdrop) { activeKathaModalId = null; rerender(); } });

    container.querySelectorAll('[data-ab-min]').forEach((el) => el.addEventListener('click', () => { state.timerMinutes = Number(el.dataset.abMin); state.timerSecLeft = state.timerMinutes * 60; rerender(); }));

    // Sound, Haptic, Deity toggle
    const sndBtn = container.querySelector('#abSoundBtn');
    if (sndBtn) sndBtn.addEventListener('click', (e) => { e.stopPropagation(); state.sound = !state.sound; saveState(); rerender(); });
    const hapBtn = container.querySelector('#abHapticBtn');
    if (hapBtn) hapBtn.addEventListener('click', (e) => { e.stopPropagation(); state.haptic = !state.haptic; saveState(); rerender(); });
    const togDeity = container.querySelector('#abToggleDeityBtn');
    if (togDeity) togDeity.addEventListener('click', () => { state.showDeityPicker = !state.showDeityPicker; rerender(); });

    // Manas Puja
    container.querySelectorAll('[data-ab-puja]').forEach((el) => el.addEventListener('click', () => {
      const id = el.dataset.abPuja;
      const set = new Set(Array.isArray(state.pujaDone) ? state.pujaDone : []);
      if (set.has(id)) set.delete(id); else { set.add(id); playBell(); }
      state.pujaDone = Array.from(set);
      saveState(); rerender();
    }));
    container.querySelectorAll('[data-ab-fruit]').forEach((el) => el.addEventListener('click', () => { state.pujaFruit = el.dataset.abFruit; saveState(); rerender(); }));
    const diyaBtn = container.querySelector('#abDiyaToggleBtn');
    if (diyaBtn) diyaBtn.addEventListener('click', () => { state.diyaLit = !state.diyaLit; if (state.diyaLit) playBell(); saveState(); rerender(); });
    const pujaReset = container.querySelector('#abPujaResetBtn');
    if (pujaReset) pujaReset.addEventListener('click', () => { state.pujaDone = []; state.diyaLit = false; saveState(); rerender(); });
    container.querySelectorAll('[data-ab-open-stotra]').forEach((el) => el.addEventListener('click', () => {
      state.treasuryCat = 'pujan'; state.treasuryId = el.dataset.abOpenStotra; state.activeSub = 'treasury'; rerender();
    }));
    container.querySelectorAll('[data-ab-open-aarti]').forEach((el) => el.addEventListener('click', () => {
      state.treasuryCat = 'aarti'; state.activeSub = 'treasury'; rerender();
    }));

    // Jaap stage tap (smooth in-place counter & rotation update)
    const stage = container.querySelector('#abTapStage');
    if (stage) {
      stage.addEventListener('pointerdown', (e) => {
        if (e.target && e.target.closest && e.target.closest('.ab-stage-tools')) return;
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
        if (state.jaapStyle === 'lekhan_mini') {
          state.lekhanLedger.push(activeMantra.text);
          state.lekhanToday++; state.lekhanTotal++;
        }
        if (state.haptic && root.navigator && root.navigator.vibrate) try { root.navigator.vibrate(14); } catch (_) {}
        if (state.todayCount % 108 === 0) playBell();
        saveState();
        requestWakeLock();
        updateStageCountersInPlace(container, activeMantra);
      });
    }

    const chRng = container.querySelector('#abChakraLayers'); if (chRng) chRng.addEventListener('input', () => { setChakraLayers(chRng.value); rerender(); });
    const rpRng = container.querySelector('#abRippleRng'); if (rpRng) rpRng.addEventListener('input', () => { applyRippleScale(rpRng.value); });
    const undo = container.querySelector('#abUndoBtn'); if (undo) undo.addEventListener('click', () => { if (state.todayCount > 0) { state.todayCount--; state.totalCount--; saveState(); rerender(); } });
    const rst = container.querySelector('#abResetBtn'); if (rst) rst.addEventListener('click', () => { state.todayCount = 0; saveState(); rerender(); });
    const cn = container.querySelector('#abCustomNaam');
    if (cn) cn.addEventListener('change', () => { state.customNaam = cn.value; state.profile.pujaDev = cn.value || 'श्रीराधाकृष्ण'; saveState(); rerender(); });

    // Lekhan
    const lAdd = container.querySelector('#abLekhanAddBtn');
    if (lAdd) lAdd.addEventListener('click', () => { state.lekhanLedger.push(activeMantra.text); state.lekhanToday++; state.lekhanTotal++; saveState(); rerender(); });
    const lClr = container.querySelector('#abLekhanClearBtn');
    if (lClr) lClr.addEventListener('click', () => { state.lekhanLedger = []; saveState(); rerender(); });
    const lPr = container.querySelector('#abLekhanPrintBtn'); if (lPr) lPr.addEventListener('click', () => root.print());
    const cAdd = container.querySelector('#abCanvasCountBtn');
    if (cAdd) cAdd.addEventListener('click', () => { state.lekhanLedger.push(activeMantra.text); state.lekhanToday++; state.lekhanTotal++; playBell(); saveState(); rerender(); });
    const cClr = container.querySelector('#abCanvasClearBtn');
    if (cClr) cClr.addEventListener('click', () => { initLekhanCanvas(container); });

    // Darshan image upload/reset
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
        await idbPut('SRK_Images_DB', 'frames', { id: state.deityId, dataUrl: cv.toDataURL('image/jpeg', 0.82), savedAt: Date.now() });
        hydrateDarshanImg(container);
      };
      img.src = URL.createObjectURL(f);
    });
    const dRst = container.querySelector('#abResetDarshanBtn');
    if (dRst) dRst.addEventListener('click', async () => { await idbDelete('SRK_Images_DB', 'frames', state.deityId); hydrateDarshanImg(container); });

    // Naad / Timer
    const naadBtn = container.querySelector('#abNaadBtn'); if (naadBtn) naadBtn.addEventListener('click', () => { toggleMasterAudio(); rerender(); });
    const bellBtn = container.querySelector('#abBellBtn'); if (bellBtn) bellBtn.addEventListener('click', playBell);
    const tBtn = container.querySelector('#abTimerToggleBtn');
    if (tBtn) tBtn.addEventListener('click', () => {
      if (state.timerRunning) stopTimers();
      else {
        state.timerRunning = true;
        timerInterval = setInterval(() => {
          if (state.timerSecLeft > 0) {
            state.timerSecLeft--;
            const el = root.document.getElementById('abTimerDisp');
            if (el) el.textContent = `${String(Math.floor(state.timerSecLeft / 60)).padStart(2, '0')}:${String(state.timerSecLeft % 60).padStart(2, '0')}`;
          } else { stopTimers(); playBell(); }
        }, 1000);
      }
      rerender();
    });

    // Treasury Search / Font / Copy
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
    const fM = container.querySelector('#abFontM'); if (fM) fM.addEventListener('click', () => { state.treasuryFontPx = Math.max(13, state.treasuryFontPx - 2); saveState(); rerender(); });
    const fP = container.querySelector('#abFontP'); if (fP) fP.addEventListener('click', () => { state.treasuryFontPx = Math.min(34, state.treasuryFontPx + 2); saveState(); rerender(); });
    const cpBtn = container.querySelector('#abCopyStotraBtn');
    if (cpBtn) cpBtn.addEventListener('click', () => {
      const b = container.querySelector('#abStotraReaderBody');
      if (b && root.navigator && root.navigator.clipboard) {
        root.navigator.clipboard.writeText(b.innerText || b.textContent || '').catch(() => {});
        cpBtn.textContent = 'कॉपी हो गया';
        setTimeout(() => { cpBtn.textContent = 'कॉपी'; }, 1400);
      }
    });

    // Download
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

  async function openKathaByHint(hint) {
    const tr = await ensureTreasuryLoaded();
    const entries = Object.entries((tr && tr.EKADASHI_KATHAS) || {});
    const q = normalizeDevaFingerprint(hint || '');
    let foundId = entries[0] ? entries[0][0] : null;
    if (q) {
      const hit = entries.find(([k, v]) => {
        const hiN = normalizeDevaFingerprint(v && v.hi && v.hi.name);
        const enN = normalizeDevaFingerprint(v && v.en && v.en.name);
        const keyN = normalizeDevaFingerprint(k);
        return (hiN && (hiN.includes(q) || q.includes(hiN.replace(/एकादशी$/, ''))))
          || (enN && (enN.includes(q) || q.includes(enN.replace(/ekadashi$/, ''))))
          || (keyN && (q.includes(keyN) || keyN.includes(q)));
      });
      if (hit) foundId = hit[0];
    }
    state.activeSub = 'ekadashi';
    state.ekFilter = 'all';
    activeKathaModalId = foundId;
    saveState();
    const host = root.document && root.document.getElementById('sadhanaPaneHost');
    if (host) renderUI(host, { sub: 'ekadashi' });
    return foundId;
  }

  const api = {
    DEITIES, DEITY_MANTRAS, UPAPADA_FORMS, EKADASHI_LEVELS, JAAP_STYLES, STOTRA_FILES, PURE_SANSKRIT_KAVYA_KEYS,
    clampChakraLayers, clampRippleScale, checkDailyRollover,
    applyRippleScale, setChakraLayers, setChakraDir, applyLekhanLinesUI,
    isAnanyaDeity, getMantras, getActiveMantra, setActiveDeity,
    getDainandiniCounts, buildSankalpText, openKathaByHint,
    normalizeDevaFingerprint, buildExistingStotraDedupIndex, isDuplicateStotraCandidate,
    formatLocalizedParanaDate, computeVaishnavaParana,
    isKavyaHeaderLine, isHindiProseLine, formatSangrahOriginalHTML, formatKavyaRichHTML,
    renderEkadashiBlocksHTML, renderDivyaChakraSVG,
    ensureTreasuryLoaded, downloadVangmayStotras, loadDownloadedSangrah,
    stopTimers, renderEmbedded, renderUI
  };

  root.SP = root.SP || {};
  root.SP.AnanyaBhakti = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
