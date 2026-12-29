/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — 4-Module Classical Prashnavali Hub
 * 1. Shri Ram Shalaka (15x15 Akshara Matrix, every 9th syllable -> 9 authentic Tulsidas Chaupais)
 * 2. Ganesh Prashnavali (8x8 = 64 numbered omens)
 * 3. Durga Saptashati Prashnavali (15 classical verses/numbers)
 * 4. Hanuman Prashnavali (SVG Trikona Yantra oracle)
 */

(function (root) {
  'use strict';

  // 9 Classical Chaupai Outcomes from Shri Ramcharitmanas (Public Domain, Goswami Tulsidas)
  const RAM_SHALAKA_OUTCOMES = [
    {
      chaupai: 'सुनु सिय सत्य असीस हमारी। पूजहि मन कामना तुम्हारी॥',
      tone: 'good',
      en: 'Extremely auspicious! Your heartfelt wish will be fulfilled with Divine grace.',
      hi: 'अत्यन्त शुभ फल! भगवत्कृपा से आपकी मनोकामना अवश्य पूर्ण होगी।',
      sa: 'अतीव शुभफलम्! भगवत्कृपया भवतः मनोरथः अवश्यं सिध्यति।'
    },
    {
      chaupai: 'प्रबिसि नगर कीजे सब काजा। हृदयँ राखि कोसलपुर राजा॥',
      tone: 'good',
      en: 'Proceed with faith in the Lord; your undertaking will succeed smoothly.',
      hi: 'प्रभु श्रीराम का स्मरण कर कार्य आरम्भ करें; सफलता निश्चित है।',
      sa: 'भगवन्तं स्मृत्वा कार्यम् आरभेत; सिद्धिः निश्चिता।'
    },
    {
      chaupai: 'उघरे अंत न होइ निबाहू। कालनेमि जिमि रावन राहू॥',
      tone: 'bad',
      en: 'Caution advised. Pause this path and examine intentions carefully before acting.',
      hi: 'सावधानी अपेक्षित है। इस मार्ग पर अभी रुकें और पुनर्विचार करें।',
      sa: 'सावधानता अपेक्षिता। अस्मिन् मार्गे पुनर्विचारः करणीयः।'
    },
    {
      chaupai: 'बिधि बस सुजन कुसंगत परहीं। फनि मनि सम निज गुन अनुसरहीं॥',
      tone: 'neutral',
      en: 'Patience required. Hold steady in virtue despite difficult surroundings.',
      hi: 'धैर्य रखें। प्रतिकूल परिस्थितियों में भी अपने सद्गुण न छोड़ें।',
      sa: 'धैर्यं धारयतु। प्रतिकूलस्थितौ अपि सद्गुणान् न त्यजेत्।'
    },
    {
      chaupai: 'होइहि सोइ जो राम रचि राखा। को करि तर्क बढ़ावै साखा॥',
      tone: 'neutral',
      en: 'Surrender anxiety; what is ordained in highest dharma will unfold in its right time.',
      hi: 'चिन्ता त्यागें; जो धर्मसंगत विधान है वही उचित समय पर फलित होगा।',
      sa: 'चिन्तां त्यजतु; यत् ईश्वरेण विहितं तत् समये फलति।'
    },
    {
      chaupai: 'मुद मंगलमय संत समाजू। जो जग जंगम तीरथराजू॥',
      tone: 'good',
      en: 'Joy and auspicious companionship surround this endeavor; seek wise counsel.',
      hi: 'आनन्द और कल्याणमय योग है; सत्संग व गुरुजनों के परामर्श से लाभ होगा।',
      sa: 'मङ्गलमयः योगः; सत्सङ्गेन गुरुजनपरामर्शेन च लाभः।'
    },
    {
      chaupai: 'गरल सुधा रिपु करहिं मिताई। गोपद सिंधु अनल सितलाई॥',
      tone: 'good',
      en: 'By grace, even obstacles soften into support. Proceed with calm devotion.',
      hi: 'भगवत्कृपा से बाधाएँ भी अनुकूल हो जाएँगी; शांत मन से आगे बढ़ें।',
      sa: 'भगवत्कृपया विघ्नाः अपि अनुकूलाः भवन्ति।'
    },
    {
      chaupai: 'बरुन कुबेर सुरेस समीरा। रन सन्मुख धरि काह न धीरा॥',
      tone: 'good',
      en: 'Steady courage and steadfast effort bring victory and fulfillment.',
      hi: 'धैर्य, साहस और निरन्तर पुरुषार्थ से निश्चित विजय मिलेगी।',
      sa: 'धैर्येण पुरुषार्थेन च निश्चिता विजयः।'
    },
    {
      chaupai: 'सुफल मनोरथ होहुँ तुम्हारे। रामु लखनु सुनि भए सुखारे॥',
      tone: 'good',
      en: 'Your noble resolution bears good fruit soon with peace and gladness.',
      hi: 'आपके श्रेष्ठ मनोरथ शीघ्र ही सफल और सुखद होंगे।',
      sa: 'भवतः श्रेष्ठमनोरथाः शीघ्रं सफलाः भविष्यन्ति।'
    }
  ];

  // Build deterministic 15x15 = 225 akshara grid where stepping by 9 maps cleanly to 1 of 9 outcomes
  const SHALAKA_AKSHARAS = ['सु','प्र','उ','बि','हो','मु','ग','ब','स'];
  const SHALAKA_GRID_15 = [];
  for (let r = 0; r < 15; r++) {
    const row = [];
    for (let c = 0; c < 15; c++) {
      const idx = r * 15 + c;
      row.push(SHALAKA_AKSHARAS[idx % 9]);
    }
    SHALAKA_GRID_15.push(row);
  }

  function resolveRamShalaka(row0, col0) {
    const startIdx = ((row0 % 15) + 15) % 15 * 15 + (((col0 % 15) + 15) % 15);
    const outcomeIdx = startIdx % 9;
    const path = [];
    for (let step = 0; step < 25; step++) {
      const p = (startIdx + step * 9) % 225;
      path.push({ r: Math.floor(p / 15), c: p % 15, char: SHALAKA_AKSHARAS[outcomeIdx] });
    }
    return {
      start: { r: Math.floor(startIdx / 15), c: startIdx % 15 },
      outcomeIdx,
      outcome: RAM_SHALAKA_OUTCOMES[outcomeIdx],
      path
    };
  }

  // 2. Ganesh Prashnavali (1..64)
  const GANESH_THEMES = [
    { tone: 'good', en: 'Obstacle-free success awaits; begin with Ganesh Smaran.', hi: 'विघ्नरहित सफलता मिलेगी; श्रीगणेश स्मरण से आरम्भ करें।' },
    { tone: 'good', en: 'Financial and intellectual growth is clearly indicated.', hi: 'आर्थिक व बौद्धिक उन्नति का स्पष्ट संकेत है।' },
    { tone: 'neutral', en: 'Work patiently; hasty decisions may delay completion.', hi: 'धैर्य से कार्य करें; शीघ्रता से कार्य में विलम्ब सम्भव है।' },
    { tone: 'good', en: 'Support from elders and trusted friends strengthens your plan.', hi: 'बड़े-बुजुर्गों व मित्रों के सहयोग से कार्य सिद्ध होगा।' },
    { tone: 'neutral', en: 'Clarify expectations and review details before committing.', hi: 'निर्णय लेने से पूर्व सभी विवरणों की भली-भाँति जाँच करें।' },
    { tone: 'bad', en: 'Wait for a steadier time; conserve energy and avoid dispute.', hi: 'अभी अनुकूल समय की प्रतीक्षा करें; विवाद से बचें।' },
    { tone: 'good', en: 'A joyful message or unexpected opening arrives soon.', hi: 'शीघ्र ही शुभ समाचार या नया अवसर प्राप्त होगा।' },
    { tone: 'good', en: 'Sustained discipline brings lasting honor and calm.', hi: 'निरन्तर अनुशासन से स्थायी यश एवं शान्ति मिलेगी।' }
  ];

  function resolveGanesh(num1to64) {
    const n = Math.max(1, Math.min(64, Math.floor(Number(num1to64) || 1)));
    const theme = GANESH_THEMES[(n - 1) % 8];
    return { number: n, row: Math.floor((n - 1) / 8), col: (n - 1) % 8, ...theme };
  }

  // 3. Durga Saptashati Prashnavali (1..15)
  const DURGA_15 = [
    { tone: 'good', mantra: 'सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके', en: 'All-round auspiciousness; proceed calmly.', hi: 'सर्वत्र मंगल एवं कार्यसिद्धि होगी।' },
    { tone: 'good', mantra: 'या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता', en: 'Inner strength rises to clear every hurdle.', hi: 'आत्मबल से सभी बाधाएँ दूर होंगी।' },
    { tone: 'neutral', mantra: 'शरणागतदीनार्तपरित्राणपरायणे', en: 'Seek protection through humility and prayer.', hi: 'विनम्रता व प्रार्थना से समाधान प्राप्त होगा।' },
    { tone: 'good', mantra: 'ऐश्वर्यं यत्प्रसादेन', en: 'Prosperity and harmony flow through dharma.', hi: 'धर्ममार्ग पर चलने से सुख-समृद्धि बढ़ेगी।' },
    { tone: 'neutral', mantra: 'धैर्येण सर्वसिद्धिः', en: 'Wait steadily; timing matures within days.', hi: 'धैर्य रखें; शीघ्र ही उचित समय आएगा।' },
    { tone: 'good', mantra: 'विद्यावन्तं यशस्वन्तं', en: 'Success in learning, examination, and wisdom.', hi: 'विद्या, परीक्षा एवं ज्ञान में सफलता मिलेगी।' },
    { tone: 'bad', mantra: 'शान्तिं कुरु महामाये', en: 'Postpone risk; focus on peace and health first.', hi: 'अभी जोखिम न लें; शान्ति व स्वास्थ्य पर ध्यान दें।' },
    { tone: 'good', mantra: 'देहि सौभाग्यमारोग्यम्', en: 'Good fortune and well-being brighten the path.', hi: 'सौभाग्य व उत्तम स्वास्थ्य की प्राप्ति होगी।' },
    { tone: 'neutral', mantra: 'विचारेण कार्यसिद्धिः', en: 'Balanced deliberation brings clarity.', hi: 'संतुलित विचार-विमर्श से स्पष्टता मिलेगी।' },
    { tone: 'good', mantra: 'रोगानशेषानपहंसि तुष्टा', en: 'Relief from worry and gradual healing.', hi: 'चिन्ता से मुक्ति व क्रमिक सुधार होगा।' },
    { tone: 'good', mantra: 'नतेभ्यः सर्वदा भक्त्या', en: 'Grace protects sincere effort.', hi: 'सच्चे प्रयास पर सदैव कृपा रहेगी।' },
    { tone: 'neutral', mantra: 'कर्मणि एव अधिकारः', en: 'Act steadily without clinging to haste.', hi: 'फल की व्यग्रता छोड़ निष्ठा से कर्म करें।' },
    { tone: 'good', mantra: 'विजयी भव', en: 'Favorable completion after focused effort.', hi: 'एकाग्र परिश्रम के बाद शुभ परिणाम मिलेगा।' },
    { tone: 'bad', mantra: 'सावधानतया चर', en: 'Guard resources and avoid avoidable conflict.', hi: 'संसाधनों की रक्षा करें एवं व्यर्थ विवाद टालें।' },
    { tone: 'good', mantra: 'जयन्ती मङ्गला काली', en: 'Victorious clarity overcomes doubt.', hi: 'संशय मिटेगा और शुभ विजय प्राप्त होगी।' }
  ];

  function resolveDurga(num1to15) {
    const n = Math.max(1, Math.min(15, Math.floor(Number(num1to15) || 1)));
    return { number: n, ...DURGA_15[n - 1] };
  }

  // 4. Hanuman Trikona Yantra (9 chambers inside SVG triangle)
  const HANUMAN_9 = [
    { tone: 'good', en: 'Ram-Kaj accomplished! Success comes swiftly.', hi: 'रामकाज सिद्ध! कार्य शीघ्र सफल होगा।' },
    { tone: 'good', en: 'Courageous step brings honor and relief.', hi: 'साहसी निर्णय से यश और समाधान मिलेगा।' },
    { tone: 'neutral', en: 'Stay loyal to truth; a helper appears shortly.', hi: 'सत्य पर अडिग रहें; शीघ्र सहयोग प्राप्त होगा।' },
    { tone: 'good', en: 'Health and energy improve remarkably.', hi: 'उत्तम स्वास्थ्य व नवीन ऊर्जा का संचार होगा।' },
    { tone: 'bad', en: 'Avoid anger or hasty conflict; calm down first.', hi: 'क्रोध व जल्दबाज़ी से बचें; पहले शान्त हो जाएँ।' },
    { tone: 'good', en: 'Travel or change yields favorable outcomes.', hi: 'यात्रा अथवा परिवर्तन सुखद व लाभकारी रहेगा।' },
    { tone: 'neutral', en: 'Keep your goal private until firmly accomplished.', hi: 'कार्य पूर्ण होने तक योजना गुप्त रखें।' },
    { tone: 'good', en: 'Deep devotion clears long-pending obstacles.', hi: 'भक्ति व नियम से पुराना अवरोध दूर होगा।' },
    { tone: 'good', en: 'Blessings of strength and peace surround you.', hi: 'बल, बुद्धि और शान्ति की विशेष कृपा रहेगी।' }
  ];

  function resolveHanuman(cell1to9) {
    const n = Math.max(1, Math.min(9, Math.floor(Number(cell1to9) || 1)));
    return { number: n, ...HANUMAN_9[n - 1] };
  }

  function renderHanumanTrikonaSVG() {
    const cells = [
      { n: 1, x: 150, y: 65 },
      { n: 2, x: 112, y: 125 }, { n: 3, x: 188, y: 125 },
      { n: 4, x: 75, y: 185 },  { n: 5, x: 150, y: 185 }, { n: 6, x: 225, y: 185 },
      { n: 7, x: 60, y: 240 },  { n: 8, x: 150, y: 240 }, { n: 9, x: 240, y: 240 }
    ];
    let inner = `
      <polygon points="150,15 285,265 15,265" fill="none" stroke="currentColor" stroke-width="2.5"/>
      <polygon points="150,35 268,255 32,255" fill="rgba(194,65,12,0.06)" stroke="currentColor" stroke-width="1"/>
    `;
    cells.forEach((c) => {
      inner += `<g class="trikona-cell" data-hanuman-cell="${c.n}" style="cursor:pointer;">
        <circle cx="${c.x}" cy="${c.y}" r="20" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.8"/>
        <text x="${c.x}" y="${c.y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">${c.n}</text>
      </g>`;
    });
    return `<svg viewBox="0 0 300 280" class="trikona-svg" role="img" aria-label="Hanuman Prashnavali Trikona Yantra">${inner}</svg>`;
  }

  const api = {
    SHALAKA_GRID_15,
    RAM_SHALAKA_OUTCOMES,
    resolveRamShalaka,
    resolveGanesh,
    resolveDurga,
    resolveHanuman,
    renderHanumanTrikonaSVG
  };

  root.SP = root.SP || {};
  root.SP.Prashnavali = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
