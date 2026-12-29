/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — Bhakti Gitikavya (9 Reading-First Devotional Categories)
 * Public-domain classical Devanagari texts + duplicate-free custom JSON import/export.
 */

(function (root) {
  'use strict';

  const CUSTOM_KEY = 'srk_panchangam_bhakti_custom';

  const CATEGORIES = [
    { id: 'aarti',      hi: 'आरती',           en: 'Aarti',            sa: 'नीराजनम् (आरती)' },
    { id: 'chalisa',    hi: 'चालीसा',         en: 'Chalisa',          sa: 'चत्वारिंशिका' },
    { id: 'stotram',    hi: 'स्तोत्रम्',       en: 'Stotram',          sa: 'स्तोत्रम्' },
    { id: 'ashtakam',   hi: 'अष्टकम्',         en: 'Ashtakam',         sa: 'अष्टकम्' },
    { id: 'kavacham',   hi: 'कवचम्',          en: 'Kavacham',         sa: 'कवचम्' },
    { id: 'shatkam',    hi: 'षट्कम्',          en: 'Shatkam',          sa: 'षट्कम्' },
    { id: 'names',      hi: 'देवी देवता नाम', en: 'Deity Names (108/1000)', sa: 'नामावली' },
    { id: 'naamRam',    hi: 'नाम रामायणम्',   en: 'Naam Ramayanam',   sa: 'नामरामायणम्' },
    { id: 'saptashati', hi: 'दुर्गा सप्तशती', en: 'Durga Saptashati', sa: 'दुर्गासप्तशती' }
  ];

  // 100% public-domain classical devotional seeds
  const SEEDED_TEXTS = [
    {
      id: 'aarti-kunjbihari',
      category: 'aarti',
      deity: 'Shriradhakrishna',
      title: { hi: 'आरती कुंजबिहारी की', en: 'Aarti Kunj Bihari Ki', sa: 'कुञ्जविहारिणः आरती' },
      text: `आरती कुंजबिहारी की, श्री गिरिधर कृष्णमुरारी की॥
गले में बैजंती माला, बजावै मुरली मधुर बाला।
श्रवण में कुण्डल झलकाला, नंद के आनंद नंदलाला।
गगन सम अंग कांति काली, राधिका चमक रही आली।
लतन में ठाढ़े बनमाली; भ्रमर सी अलक, कस्तूरी तिलक,
चंद्र सी झलक, ललित छवि श्यामा प्यारी की॥
श्री गिरिधर कृष्णमुरारी की॥`
    },
    {
      id: 'aarti-ganesh',
      category: 'aarti',
      deity: 'Ganesh',
      title: { hi: 'जय गणेश जय गणेश देवा', en: 'Jai Ganesh Deva Aarti', sa: 'गणेश-आरती' },
      text: `जय गणेश जय गणेश जय गणेश देवा।
माता जाकी पार्वती पिता महादेवा॥
एक दंत दयावंत चार भुजा धारी।
माथे सिंदूर सोहे मूसे की सवारी॥
अंधन को आंख देत, कोढ़िन को काया।
बांझन को पुत्र देत, निर्धन को माया॥`
    },
    {
      id: 'aarti-shiv',
      category: 'aarti',
      deity: 'Shiva',
      title: { hi: 'ॐ जय शिव ओंकारा', en: 'Om Jai Shiv Omkara', sa: 'शिव-आरती' },
      text: `ॐ जय शिव ओंकारा, प्रभु हर शिव ओंकारा।
ब्रह्मा विष्णु सदाशिव अर्द्धांगी धारा॥
एकानन चतुरानन पंचानन राजे।
हंसानन गरुड़ासन वृषवाहन साजे॥`
    },
    {
      id: 'chalisa-hanuman-intro',
      category: 'chalisa',
      deity: 'Hanuman',
      title: { hi: 'श्री हनुमान चालीसा (सार पाठ)', en: 'Shri Hanuman Chalisa (Opening)', sa: 'श्रीहनुमच्चालीसा' },
      text: `श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि।
बरनउँ रघुबर बिमल जसु, जो दायकु फल चारि॥
बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार।
बल बुधि बिद्या देहु मोहिं, हरहु कलेस बिकार॥
जय हनुमान ज्ञान गुन सागर। जय कपीस तिहुँ लोक उजागर॥
राम दूत अतुलित बल धामा। अंजनि-पुत्र पवनसुत नामा॥
(पूर्ण ४० चौपाइयाँ JSON आयात द्वारा जोड़ें।)`
    },
    {
      id: 'stotra-radha-kripa',
      category: 'stotram',
      deity: 'Shriradhakrishna',
      title: { hi: 'श्री राधाकृपाकटाक्ष स्तोत्रम्', en: 'Shri Radha Kripa Kataksha Stotram', sa: 'श्रीराधाकृपाकटाक्षस्तोत्रम्' },
      text: `मुनीन्द्रवृन्दवन्दिते त्रिलोकशोकहारिणि।
प्रसन्नवक्त्रपङ्कजे निकुञ्जभूविलासिनि॥
व्रजेन्द्रभानुनन्दिनि व्रजेन्द्रसूनुसंगते।
कदा करिष्यसीह मां कृपाकटाक्षभाजनम्॥`
    },
    {
      id: 'ashtakam-madhurashtakam',
      category: 'ashtakam',
      deity: 'Shriradhakrishna',
      title: { hi: 'मधुराष्टकम् (श्रीमद्वल्लभाचार्य)', en: 'Madhurashtakam', sa: 'मधुराष्टकम्' },
      text: `अधरं मधुरं वदनं मधुरं नयनं मधुरं हसितं मधुरम्।
हृदयं मधुरं गमनं मधुरं मधुराधिपतेरखिलं मधुरम्॥ १ ॥
वचनं मधुरं चरितं मधुरं वसनं मधुरं वलितं मधुरम्।
चलितं मधुरं भ्रमितं मधुरं मधुराधिपतेरखिलं मधुरम्॥ २ ॥
वेणुर्मधुरो रेणुर्मधुरः पाणिर्मधुरः पादौ मधुरौ।
नृत्यं मधुरं सख्यं मधुरं मधुराधिपतेरखिलं मधुरम्॥ ३ ॥`
    },
    {
      id: 'ashtakam-lingashtakam',
      category: 'ashtakam',
      deity: 'Shiva',
      title: { hi: 'लिङ्गाष्टकम्', en: 'Lingashtakam', sa: 'लिङ्गाष्टकम्' },
      text: `ब्रह्ममुरारिसुरार्चितलिङ्गं निर्मलभासितशोभितलिङ्गम्।
जन्मजदुःखविनाशकलिङ्गं तत्प्रणमामि सदाशिवलिङ्गम्॥ १ ॥`
    },
    {
      id: 'kavacham-narayan-intro',
      category: 'kavacham',
      deity: 'Vishnu',
      title: { hi: 'श्री नारायण कवचम् (श्लोक १)', en: 'Shri Narayana Kavacham (Opening)', sa: 'नारायणकवचम्' },
      text: `हरिर्विदध्यान्मम सर्वरक्षां न्यस्ताङ्घ्रिपद्मः पतगेन्द्रपृष्ठे।
दरारिचर्मासिगदेषुचापपाशान्दधानोऽष्टगुणोऽष्टबाहुः॥`
    },
    {
      id: 'shatkam-nirvana',
      category: 'shatkam',
      deity: 'Shiva',
      title: { hi: 'निर्वाणषट्कम् (आदि शंकराचार्य)', en: 'Nirvana Shatkam', sa: 'निर्वाणषट्कम्' },
      text: `मनोबुद्ध्यहंकारचित्तानि नाहं न च श्रोत्रजिह्वे न च घ्राणनेत्रे।
न च व्योमभूमिर्न तेजो न वायुश्चिदानन्दरूपः शिवोऽहं शिवोऽहम्॥ १ ॥`
    },
    {
      id: 'names-radha-krishna',
      category: 'names',
      deity: 'Shriradhakrishna',
      title: { hi: 'श्रीराधाकृष्ण युगल स्तुति नामावली', en: 'Shriradhakrishna Namavali', sa: 'श्रीराधाकृष्णनामावली' },
      text: `१. ॐ श्रीराधाकृष्णाय नमः।
२. ॐ वृन्दावनविहारिणे नमः।
३. ॐ रासेश्वराय नमः।
४. ॐ मधुरेश्वराय नमः।
५. ॐ कृष्णप्राणप्रियायै नमः।
६. ॐ गोपीजनवल्लभाय नमः।`
    },
    {
      id: 'naam-ramayanam-bal',
      category: 'naamRam',
      deity: 'Rama',
      title: { hi: 'नाम रामायणम् (बालकाण्ड)', en: 'Naam Ramayanam (Bala Kanda)', sa: 'नामरामायणम् (बालकाण्डम्)' },
      text: `शुद्धब्रह्मपरात्पर राम। कालात्मकपरमेश्वर राम।
शेषतल्पसुखनिद्रित राम। ब्रह्माद्यमरप्रार्थित राम।
चण्डकिरणकुलमण्डन राम। श्रीमद्दशरथनन्दन राम॥`
    },
    {
      id: 'saptashati-argala',
      category: 'saptashati',
      deity: 'Devi',
      title: { hi: 'दुर्गा सप्तशती — अर्गला व नवार्ण स्तुति', en: 'Durga Saptashati (Argala & Mangala)', sa: 'दुर्गासप्तशती-स्तुतिः' },
      text: `जयन्ती मङ्गला काली भद्रकाली कपालिनी।
दुर्गा क्षमा शिवा धात्री स्वाहा स्वधा नमोऽस्तु ते॥
सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके।
शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥`
    }
  ];

  function loadCustomTexts() {
    try {
      const raw = root.localStorage.getItem(CUSTOM_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveCustomTexts(list) {
    try { root.localStorage.setItem(CUSTOM_KEY, JSON.stringify(list)); } catch (_) {}
  }

  function getAllTexts() {
    return [...SEEDED_TEXTS, ...loadCustomTexts()];
  }

  function addCustomText(item) {
    const custom = loadCustomTexts();
    const id = item.id || `custom_${Date.now()}`;
    const entry = {
      id,
      category: item.category || 'stotram',
      deity: item.deity || 'General',
      title: typeof item.title === 'string' ? { hi: item.title, en: item.title, sa: item.title } : item.title,
      text: String(item.text || '').trim(),
      isCustom: true
    };
    const next = [...custom.filter((t) => t.id !== id && t.title.hi !== entry.title.hi), entry];
    saveCustomTexts(next);
    return entry;
  }

  function importCustomJSON(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    const items = Array.isArray(parsed) ? parsed : (parsed.texts || []);
    const existing = getAllTexts();
    const existingKeys = new Set(existing.map((x) => `${x.category}::${(x.title.hi || x.title.en || '').trim()}`));
    let added = 0;
    const custom = loadCustomTexts();
    items.forEach((it) => {
      if (!it || !it.text || !it.title) return;
      const tHi = typeof it.title === 'string' ? it.title : (it.title.hi || it.title.en || '');
      const key = `${it.category || 'stotram'}::${tHi.trim()}`;
      if (existingKeys.has(key)) return;
      existingKeys.add(key);
      custom.push({
        id: it.id || `imp_${Date.now()}_${added}`,
        category: it.category || 'stotram',
        deity: it.deity || 'General',
        title: typeof it.title === 'string' ? { hi: it.title, en: it.title, sa: it.title } : it.title,
        text: String(it.text).trim(),
        isCustom: true
      });
      added++;
    });
    saveCustomTexts(custom);
    return { added, totalCustom: custom.length };
  }

  function exportCustomJSON() {
    return JSON.stringify({ app: 'Shriradhakrishna Panchangam', exportedAt: new Date().toISOString(), texts: loadCustomTexts() }, null, 2);
  }

  const api = {
    CATEGORIES,
    SEEDED_TEXTS,
    getAllTexts,
    loadCustomTexts,
    addCustomText,
    importCustomJSON,
    exportCustomJSON
  };

  root.SP = root.SP || {};
  root.SP.BhaktiLibrary = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
