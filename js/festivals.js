/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/* Shriradhakrishna Panchangam — Comprehensive Hindu Vrat & Tyohar Radar Engine
 * 100% offline astronomical computation from Drik Siddhanta / Lahiri Ayanamsha Masa, Paksha,
 * Tithi, Nakshatra, Vara, Solar Sankranti, Moonrise & Grahan data.
 * Default convention: Purnimanta (North India / Mathura–Vrindavan), supporting Amanta display.
 */
(function (global) {
  'use strict';

  const CATEGORY_META = {
    all:                { hi: 'सभी', en: 'All', sa: 'सर्वाणि' },
    major:              { hi: 'प्रमुख पर्व एवं त्योहार', en: 'Major Festivals', sa: 'प्रमुखपर्वाणि' },
    navratri:           { hi: 'नवरात्रि', en: 'Navratri', sa: 'नवरात्रिः' },
    ekadashi:           { hi: 'एकादशी', en: 'Ekadashi', sa: 'एकादशी' },
    pradosh:            { hi: 'प्रदोष / त्रयोदशी', en: 'Pradosh & Trayodashi', sa: 'प्रदोष-त्रयोदशी' },
    chaturthi:          { hi: 'चतुर्थी', en: 'Chaturthi', sa: 'चतुर्थी' },
    purnima_amavasya:   { hi: 'पूर्णिमा एवं अमावस्या', en: 'Purnima & Amavasya', sa: 'पूर्णिमा-अमावास्या' },
    shivaratri_ashtami: { hi: 'शिवरात्रि एवं अष्टमी', en: 'Shivaratri & Ashtami', sa: 'शिवरात्रि-अष्टमी' },
    sankranti_grahan:   { hi: 'संक्रान्ति एवं ग्रहण', en: 'Sankranti & Eclipses', sa: 'सङ्क्रान्ति-ग्रहणम्' }
  };

  // Purnimanta Masa indices:
  // 0=Chaitra, 1=Vaishakha, 2=Jyeshtha, 3=Ashadha, 4=Shravana, 5=Bhadrapada,
  // 6=Ashwin, 7=Kartika, 8=Margashirsha, 9=Pausha, 10=Magha, 11=Phalguna
  // paksha: 0=Shukla, 1=Krishna; tNum: 1..15 (where 15 on Shukla=Purnima, 15 on Krishna=Amavasya)
  // timing: 'sunrise' | 'sunset' | 'nishita' | 'moonrise' | 'madhyahna'
  const FESTIVAL_RULES = [
    // === CHAITRA (0) ===
    { id: 'hindu_new_year', m: 0, pk: 0, t: 1, cat: 'major', cats: ['major', 'navratri'], icon: 'kalash',
      hi: 'हिन्दू नववर्ष एवं चैत्र (वासन्तिक) नवरात्रि घटस्थापना (गुड़ी पड़वा / उगादि)',
      en: 'Hindu New Year & Chaitra (Vasantik) Navratri Ghatasthapana (Gudi Padwa / Ugadi)',
      sa: 'हिन्दूनववर्षारम्भः चैत्रवासन्तिकनवरात्रि-घटस्थापनं च (गुड़ीपडवा / युगादिः)' },
    { id: 'gangaur', m: 0, pk: 0, t: 3, cat: 'major', icon: 'utsav',
      hi: 'गणगौर तीज (मत्स्य जयन्ती)',
      en: 'Gangaur Teej (Matsya Jayanti)',
      sa: 'गणगौरतृतीया (मत्स्यजयन्ती)' },
    { id: 'chaitra_ashtami', m: 0, pk: 0, t: 8, cat: 'navratri', cats: ['navratri', 'shivaratri_ashtami'], icon: 'festivals',
      hi: 'चैत्र नवरात्रि दुर्गा महाअष्टमी (अशोक अष्टमी)',
      en: 'Chaitra Navratri Durga Maha Ashtami',
      sa: 'चैत्रनवरात्रि-दुर्गामहाष्टमी' },
    { id: 'ram_navami', m: 0, pk: 0, t: 9, cat: 'major', cats: ['major', 'navratri'], icon: 'bow', timing: 'madhyahna',
      hi: 'श्रीराम नवमी (चैत्र नवरात्रि महानवमी)',
      en: 'Shri Ram Navami (Chaitra Navratri Maha Navami)',
      sa: 'श्रीरामनवमी (चैत्रनवरात्रि-महानवमी)' },
    { id: 'hanuman_jayanti', m: 0, pk: 0, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'flag',
      hi: 'श्री हनुमान जयन्ती (चैत्र पूर्णिमा)',
      en: 'Shri Hanuman Jayanti (Chaitra Purnima)',
      sa: 'श्रीहनुमज्जयन्ती (चैत्रपूर्णिमा)' },
    { id: 'holi_dhulendi', m: 0, pk: 1, t: 1, cat: 'major', icon: 'sparkles',
      hi: 'होली / धुलेंडी (रंगोत्सव)',
      en: 'Holi / Dhulendi (Festival of Colors)',
      sa: 'होली-धुलेंडी (रङ्गोत्सवः)' },
    { id: 'rang_panchami', m: 0, pk: 1, t: 5, cat: 'major', icon: 'sparkles',
      hi: 'रंग पञ्चमी',
      en: 'Rang Panchami',
      sa: 'रङ्गपञ्चमी' },
    { id: 'sheetala_ashtami', m: 0, pk: 1, t: 8, cat: 'shivaratri_ashtami', icon: 'festivals',
      hi: 'शीतलाष्टमी (बसोड़ा)',
      en: 'Sheetala Ashtami (Basoda)',
      sa: 'शीतलाष्टमी (बसोड़ा)' },

    // === VAISHAKHA (1) ===
    { id: 'akshaya_tritiya', m: 1, pk: 0, t: 3, cat: 'major', icon: 'sparkles',
      hi: 'अक्षय तृतीया (परशुराम जयन्ती)',
      en: 'Akshaya Tritiya (Parashurama Jayanti)',
      sa: 'अक्षयतृतीया (परशुरामजयन्ती)' },
    { id: 'narasimha_chaturdashi', m: 1, pk: 0, t: 14, cat: 'major', icon: 'flame', timing: 'sunset',
      hi: 'श्रीनृसिंह चतुर्दशी (नृसिंह जयन्ती)',
      en: 'Shri Narasimha Chaturdashi (Jayanti)',
      sa: 'श्रीनृसिंहचतुर्दशी (नृसिंहजयन्ती)' },
    { id: 'buddha_purnima', m: 1, pk: 0, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'sadhana',
      hi: 'बुद्ध पूर्णिमा (वैशाख पूर्णिमा / कूर्म जयन्ती)',
      en: 'Buddha Purnima (Vaishakha Purnima)',
      sa: 'बुद्धपूर्णिमा (वैशाखपूर्णिमा)' },

    // === JYESHTHA (2) ===
    { id: 'vat_savitri_amavasya', m: 2, pk: 1, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'leaf', timing: 'sunset',
      hi: 'वट सावित्री व्रत (ज्येष्ठ अमावस्या) एवं शनि जयन्ती',
      en: 'Vat Savitri Vrat (Jyeshtha Amavasya) & Shani Jayanti',
      sa: 'वटसावित्रीव्रतम् (ज्येष्ठामावास्या) एवं शनिजयन्ती' },
    { id: 'ganga_dussehra', m: 2, pk: 0, t: 10, cat: 'major', icon: 'water',
      hi: 'गंगा दशहरा',
      en: 'Ganga Dussehra',
      sa: 'गङ्गादशहरा' },
    { id: 'vat_purnima', m: 2, pk: 0, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'leaf',
      hi: 'वट पूर्णिमा व्रत (ज्येष्ठ पूर्णिमा)',
      en: 'Vat Purnima Vrat (Jyeshtha Purnima)',
      sa: 'वटपूर्णिमाव्रतम् (ज्येष्ठपूर्णिमा)' },

    // === ASHADHA (3) ===
    { id: 'ashadha_gupt_navratri', m: 3, pk: 0, t: 1, cat: 'navratri', icon: 'trishul',
      hi: 'आषाढ़ गुप्त नवरात्रि घटस्थापना',
      en: 'Ashadha Gupt Navratri Ghatasthapana',
      sa: 'आषाढगुप्तनवरात्रि-घटस्थापनम्' },
    { id: 'jagannath_rathyatra', m: 3, pk: 0, t: 2, cat: 'major', icon: 'temple',
      hi: 'श्रीजगन्नाथ रथयात्रा',
      en: 'Shri Jagannath Ratha Yatra',
      sa: 'श्रीजगन्नाथ-रथयात्रा' },
    { id: 'guru_purnima', m: 3, pk: 0, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'kalash',
      hi: 'गुरु पूर्णिमा (व्यास पूर्णिमा)',
      en: 'Guru Purnima (Vyasa Purnima)',
      sa: 'गुरुपूर्णिमा (व्यासपूर्णिमा)' },

    // === SHRAVANA (4) ===
    { id: 'hariyali_amavasya', m: 4, pk: 1, t: 15, cat: 'purnima_amavasya', cats: ['major', 'purnima_amavasya'], icon: 'leaf',
      hi: 'हरियाली अमावस्या (श्रावण अमावस्या)',
      en: 'Hariyali Amavasya (Shravana Amavasya)',
      sa: 'हरियाली-अमावास्या (श्रावणामावास्या)' },
    { id: 'hariyali_teej', m: 4, pk: 0, t: 3, cat: 'major', icon: 'leaf',
      hi: 'हरियाली तीज (मधुश्रवा तीज)',
      en: 'Hariyali Teej',
      sa: 'हरियालीतृतीया (मधुश्रवातृतीया)' },
    { id: 'nag_panchami', m: 4, pk: 0, t: 5, cat: 'major', icon: 'leaf',
      hi: 'नाग पञ्चमी',
      en: 'Nag Panchami',
      sa: 'नागपञ्चमी' },
    { id: 'raksha_bandhan', m: 4, pk: 0, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'utsav',
      hi: 'रक्षाबन्धन (श्रावणी पूर्णिमा / संस्कृत दिवस)',
      en: 'Raksha Bandhan (Shravani Purnima)',
      sa: 'रक्षाबन्धनम् (श्रावणीपूर्णिमा)' },

    // === BHADRAPADA (5) ===
    { id: 'kajari_teej', m: 5, pk: 1, t: 3, cat: 'major', icon: 'utsav',
      hi: 'कजरी तीज (सातूड़ी तीज)',
      en: 'Kajari Teej (Satudi Teej)',
      sa: 'कजरीततीया' },
    { id: 'bahula_chaturthi', m: 5, pk: 1, t: 4, cat: 'chaturthi', icon: 'purnima', timing: 'moonrise',
      hi: 'बहुला चतुर्थी (संकष्टी चतुर्थी)',
      en: 'Bahula Chaturthi (Sankashti)',
      sa: 'बहुलाचतुर्थी (सङ्कष्टी)' },
    { id: 'halashashthi', m: 5, pk: 1, t: 6, cat: 'major', icon: 'trishul',
      hi: 'हलषष्ठी (श्री बलराम जयन्ती)',
      en: 'Halashashthi (Balarama Jayanti)',
      sa: 'हलषष्ठी (बलरामजयन्ती)' },
    { id: 'janmashtami', m: 5, pk: 1, t: 8, cat: 'major', cats: ['major', 'shivaratri_ashtami'], icon: 'flute', timing: 'nishita',
      hi: 'श्रीकृष्ण जन्माष्टमी (श्रीराधाकृष्ण जन्माष्टमी)',
      en: 'Shri Krishna Janmashtami',
      sa: 'श्रीकृष्णजन्माष्टमी (स्मार्त/वैष्णव-निशीथनिर्णयः)',
      note_hi: 'स्मार्त अष्टमी निशीथव्यापिनी; वैष्णव प्रायः उदयातिथि व रोहिणीयुक्त अगले दिन मनाते हैं।',
      note_en: 'Smarta observes Nishita Ashtami; Vaishnava often observes Udaya-tithi / Rohini next day.',
      note_sa: 'स्मार्ताः निशीथव्यापिनीं, वैष्णवाः उदयातिथि-रोहिणीयुतां मन्यन्ते।' },
    { id: 'hartalika_teej', m: 5, pk: 0, t: 3, cat: 'major', icon: 'utsav',
      hi: 'हरतालिका तीज',
      en: 'Hartalika Teej',
      sa: 'हरतालिकातृतीया' },
    { id: 'ganesh_chaturthi', m: 5, pk: 0, t: 4, cat: 'chaturthi', cats: ['major', 'chaturthi'], icon: 'chaturthi', timing: 'madhyahna',
      hi: 'श्रीगणेश चतुर्थी (विनायक चतुर्थी महोत्सव)',
      en: 'Shri Ganesh Chaturthi (Vinayaka Festival)',
      sa: 'श्रीगणेशचतुर्थी महोत्सवः' },
    { id: 'rishi_panchami', m: 5, pk: 0, t: 5, cat: 'major', icon: 'kalash',
      hi: 'ऋषि पञ्चमी',
      en: 'Rishi Panchami',
      sa: 'ऋषिपञ्चमी' },
    { id: 'radhashtami', m: 5, pk: 0, t: 8, cat: 'major', cats: ['major', 'shivaratri_ashtami'], icon: 'vrat', timing: 'madhyahna',
      hi: 'श्रीराधाष्टमी (राधारानी प्राकट्य महोत्सव)',
      en: 'Shri Radhashtami',
      sa: 'श्रीराधाष्टमी महोत्सवः' },
    { id: 'vamana_jayanti', m: 5, pk: 0, t: 12, cat: 'major', icon: 'festivals',
      hi: 'वामन जयन्ती (वामन द्वादशी)',
      en: 'Vamana Jayanti (Dwadashi)',
      sa: 'वामनजयन्ती (द्वादशी)' },
    { id: 'ananta_chaturdashi', m: 5, pk: 0, t: 14, cat: 'major', icon: 'kalash',
      hi: 'अनन्त चतुर्दशी (गणेश विसर्जन)',
      en: 'Ananta Chaturdashi (Ganesh Visarjan)',
      sa: 'अनन्तचतुर्दशी' },
    { id: 'pitrupaksha_start', m: 5, pk: 0, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'festivals',
      hi: 'पितृपक्ष (महालय श्राद्ध प्रारम्भ / पूर्णिमा श्राद्ध)',
      en: 'Pitrupaksha Begins (Purnima Shraddha)',
      sa: 'पितृपक्षारम्भः (पूर्णिमाश्राद्धम्)' },

    // === ASHWIN (6) ===
    { id: 'jivitputrika', m: 6, pk: 1, t: 8, cat: 'shivaratri_ashtami', cats: ['major', 'shivaratri_ashtami'], icon: 'festivals',
      hi: 'जीवित्पुत्रिका व्रत (जिउतिया)',
      en: 'Jivitputrika Vrat (Jitiya)',
      sa: 'जीवित्पुत्रिकाव्रतम्' },
    { id: 'sarvapitri_amavasya', m: 6, pk: 1, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'festivals',
      hi: 'सर्वपितृ अमावस्या (महालय अमावस्या)',
      en: 'Sarvapitri Amavasya (Mahalaya)',
      sa: 'सर्वपितृ-अमावास्या (महालयः)' },
    { id: 'shardiya_navratri', m: 6, pk: 0, t: 1, cat: 'navratri', cats: ['major', 'navratri'], icon: 'trishul',
      hi: 'शारदीय नवरात्रि घटस्थापना',
      en: 'Shardiya Navratri Ghatasthapana',
      sa: 'शारदीयनवरात्रि-घटस्थापनम्' },
    { id: 'durga_maha_ashtami', m: 6, pk: 0, t: 8, cat: 'navratri', cats: ['major', 'navratri', 'shivaratri_ashtami'], icon: 'festivals',
      hi: 'दुर्गा महाअष्टमी (शारदीय नवरात्रि)',
      en: 'Durga Maha Ashtami (Shardiya Navratri)',
      sa: 'दुर्गामहाष्टमी (शारदीयनवरात्रिः)' },
    { id: 'maha_navami', m: 6, pk: 0, t: 9, cat: 'navratri', cats: ['major', 'navratri'], icon: 'utsav',
      hi: 'शारदीय नवरात्रि महानवमी',
      en: 'Maha Navami (Shardiya Navratri)',
      sa: 'महानवमी (शारदीयनवरात्रिः)' },
    { id: 'vijayadashami', m: 6, pk: 0, t: 10, cat: 'major', cats: ['major', 'navratri'], icon: 'bow',
      hi: 'विजयादशमी (दशहरा)',
      en: 'Vijayadashami (Dussehra)',
      sa: 'विजयादशमी' },
    { id: 'sharad_purnima', m: 6, pk: 0, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'purnima',
      hi: 'शरद पूर्णिमा (कोजागरी पूर्णिमा / रास पूर्णिमा)',
      en: 'Sharad Purnima (Kojagari Purnima)',
      sa: 'शरत्पूर्णिमा (कोजागरीपूर्णिमा)' },

    // === KARTIKA (7) ===
    { id: 'karwa_chauth', m: 7, pk: 1, t: 4, cat: 'chaturthi', cats: ['major', 'chaturthi'], icon: 'purnima', timing: 'moonrise',
      hi: 'करवा चौथ (करक चतुर्थी / संकष्टी चतुर्थी)',
      en: 'Karwa Chauth (Karaka Chaturthi)',
      sa: 'करवाचौथ (करकचतुर्थी)' },
    { id: 'ahoi_ashtami', m: 7, pk: 1, t: 8, cat: 'shivaratri_ashtami', cats: ['major', 'shivaratri_ashtami'], icon: 'star', timing: 'sunset',
      hi: 'अहोई अष्टमी',
      en: 'Ahoi Ashtami',
      sa: 'अहोई-अष्टमी' },
    { id: 'govatsa_dwadashi', m: 7, pk: 1, t: 12, cat: 'major', icon: 'leaf', timing: 'sunset',
      hi: 'गोवत्स द्वादशी (वछ बारस)',
      en: 'Govatsa Dwadashi',
      sa: 'गोवत्सद्वादशी' },
    { id: 'dhanteras', m: 7, pk: 1, t: 13, cat: 'pradosh', cats: ['major', 'pradosh'], icon: 'festivals', timing: 'sunset',
      hi: 'धनतेरस (धनत्रयोदशी / धन्वन्तरि जयन्ती)',
      en: 'Dhanteras (Dhanatrayodashi / Dhanvantari Jayanti)',
      sa: 'धनतेरस (धनत्रयोदशी / धन्वन्तरिजयन्ती)' },
    { id: 'narak_chaturdashi', m: 7, pk: 1, t: 14, cat: 'major', icon: 'festivals',
      hi: 'नरक चतुर्दशी (छोटी दीपावली / रूप चौदस)',
      en: 'Narak Chaturdashi (Chhoti Deepawali)',
      sa: 'नरकचतुर्दशी (लघुदीपावली)' },
    { id: 'deepawali', m: 7, pk: 1, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'festivals', timing: 'sunset',
      hi: 'दीपावली (महालक्ष्मी पूजन)',
      en: 'Deepawali / Diwali (Lakshmi Puja)',
      sa: 'दीपावली (महालक्ष्मीपूजनम्)' },
    { id: 'govardhan_puja', m: 7, pk: 0, t: 1, cat: 'major', icon: 'mountain',
      hi: 'गोवर्धन पूजा (अन्नकूट महोत्सव)',
      en: 'Govardhan Puja (Annakoot)',
      sa: 'गोवर्धनपूजा (अन्नकूटमहोत्सवः)' },
    { id: 'bhai_dooj', m: 7, pk: 0, t: 2, cat: 'major', icon: 'festivals',
      hi: 'भाई दूज (यम द्वितीया)',
      en: 'Bhai Dooj (Yama Dwitiya)',
      sa: 'भ्रातृद्वितीया (यमद्वितीया)' },
    { id: 'chhath_puja', m: 7, pk: 0, t: 6, cat: 'major', icon: 'sun', timing: 'sunset',
      hi: 'छठ पूजा (सूर्य षष्ठी / डाला छठ)',
      en: 'Chhath Puja (Surya Shashthi)',
      sa: 'सूर्यषष्ठी (छठपूजा)' },
    { id: 'gopashtami', m: 7, pk: 0, t: 8, cat: 'shivaratri_ashtami', cats: ['major', 'shivaratri_ashtami'], icon: 'leaf',
      hi: 'गोपाष्टमी',
      en: 'Gopashtami',
      sa: 'गोपाष्टमी' },
    { id: 'akshaya_navami', m: 7, pk: 0, t: 9, cat: 'major', icon: 'leaf',
      hi: 'अक्षया (आँवला) नवमी',
      en: 'Akshaya (Amla) Navami',
      sa: 'अक्षयानवमी (आमलकी-नवमी)' },
    { id: 'tulsi_vivah', m: 7, pk: 0, t: 12, cat: 'major', icon: 'leaf', timing: 'sunset',
      hi: 'तुलसी विवाह (देवउठनी द्वादशी)',
      en: 'Tulsi Vivah (Dwadashi)',
      sa: 'तुलसीविवाहः' },
    { id: 'dev_deepawali', m: 7, pk: 0, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'festivals', timing: 'sunset',
      hi: 'देव दीपावली (कार्तिक पूर्णिमा / त्रिपुरारी पूर्णिमा)',
      en: 'Dev Deepawali (Kartika Purnima)',
      sa: 'देवदीपावली (कार्तिकपूर्णिमा)' },

    // === MARGASHIRSHA (8) ===
    { id: 'kalabhairav_ashtami', m: 8, pk: 1, t: 8, cat: 'shivaratri_ashtami', icon: 'trishul',
      hi: 'कालभैरव जयन्ती (कालभैरवाष्टमी)',
      en: 'Kalabhairav Jayanti (Ashtami)',
      sa: 'कालभैरवजयन्ती (कालभैरवाष्टमी)' },
    { id: 'vivaha_panchami', m: 8, pk: 0, t: 5, cat: 'major', icon: 'bow',
      hi: 'विवाह पञ्चमी (श्रीराम-सीता विवाह)',
      en: 'Vivaha Panchami',
      sa: 'विवाहपञ्चमी' },
    { id: 'dattatreya_jayanti', m: 8, pk: 0, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'kalash',
      hi: 'श्री दत्तात्रेय जयन्ती (मार्गशीर्ष पूर्णिमा)',
      en: 'Shri Dattatreya Jayanti',
      sa: 'श्रीदत्तात्रेयजयन्ती' },

    // === MAGHA (10) ===
    { id: 'sakat_chauth', m: 10, pk: 1, t: 4, cat: 'chaturthi', cats: ['major', 'chaturthi'], icon: 'purnima', timing: 'moonrise',
      hi: 'सकट चौथ / तिलकुटा चौथ (लम्बोदर संकष्टी चतुर्थी)',
      en: 'Sakat Chauth / Tilkuta Chauth (Lambodara Sankashti)',
      sa: 'सकटचतुर्थी / तिलकुटचतुर्थी (लम्बोदरसङ्कष्टी)' },
    { id: 'mauni_amavasya', m: 10, pk: 1, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'water',
      hi: 'मौनी अमावस्या (माघी अमावस्या)',
      en: 'Mauni Amavasya (Maghi Amavasya)',
      sa: 'मौनी-अमावास्या (माघामावास्या)' },
    { id: 'magha_gupt_navratri', m: 10, pk: 0, t: 1, cat: 'navratri', icon: 'trishul',
      hi: 'माघ गुप्त नवरात्रि घटस्थापना',
      en: 'Magha Gupt Navratri Ghatasthapana',
      sa: 'माघगुप्तनवरात्रि-घटस्थापनम्' },
    { id: 'basant_panchami', m: 10, pk: 0, t: 5, cat: 'major', icon: 'sparkles',
      hi: 'बसन्त पञ्चमी (सरस्वती पूजा / श्रीपञ्चमी)',
      en: 'Basant Panchami (Saraswati Puja)',
      sa: 'वसन्तपञ्चमी (सरस्वतीपूजनम्)' },
    { id: 'ratha_saptami', m: 10, pk: 0, t: 7, cat: 'major', icon: 'sun',
      hi: 'रथ सप्तमी (अचला सप्तमी / आरोग्य सप्तमी)',
      en: 'Ratha Saptami (Achala Saptami)',
      sa: 'रथसप्तमी (अचलासप्तमी)' },
    { id: 'bhishma_ashtami', m: 10, pk: 0, t: 8, cat: 'shivaratri_ashtami', icon: 'kalash',
      hi: 'भीष्म अष्टमी',
      en: 'Bhishma Ashtami',
      sa: 'भीष्माष्टमी' },

    // === PHALGUNA (11) ===
    { id: 'mahashivaratri', m: 11, pk: 1, t: 14, cat: 'shivaratri_ashtami', cats: ['major', 'shivaratri_ashtami'], icon: 'trishul', timing: 'nishita',
      hi: 'महाशिवरात्रि (निशीथ काल पूजन)',
      en: 'Mahashivaratri (Nishita Kaal Puja)',
      sa: 'महाशिवरात्रिः (निशीथकालपूजनम्)' },
    { id: 'holika_dahan', m: 11, pk: 0, t: 15, cat: 'major', cats: ['major', 'purnima_amavasya'], icon: 'flame', timing: 'sunset',
      hi: 'होलिका दहन (छोटी होली / फाल्गुन पूर्णिमा)',
      en: 'Holika Dahan (Chhoti Holi / Phalguna Purnima)',
      sa: 'होलिकादहनम् (फाल्गुनपूर्णिमा)' }
  ];

  // Named Sankranti titles by target Rashi index (0=Mesha..11=Meena)
  const SANKRANTI_EXTRAS = {
    0: { hi: 'मेष संक्रान्ति (बैसाखी / विशु / पुथांडु / बिहू)', en: 'Mesha Sankranti (Baisakhi / Vishu / Puthandu / Bihu)', sa: 'मेषसङ्क्रान्तिः (वैशाखी / विषुः)' },
    9: { hi: 'मकर संक्रान्ति (उत्तरायण / पोंगल / लोहड़ी)', en: 'Makar Sankranti (Uttarayan / Pongal / Lohri)', sa: 'मकरसङ्क्रान्तिः (उत्तरायणम्)' }
  };

  function getNishitaWindow(sunsetMs, nextSunriseMs) {
    const mid = (sunsetMs + nextSunriseMs) / 2;
    const dur = (nextSunriseMs - sunsetMs) / 15; // 1 night muhurta (~48 min)
    return { startMs: mid - dur / 2, endMs: mid + dur / 2 };
  }

  function getPradoshWindow(sunsetMs) {
    return { startMs: sunsetMs, endMs: sunsetMs + 144 * 60000 }; // ~2h24m after sunset
  }

  function getChaturmasLabel(p) {
    if (!p.cal.isAdhika && p.cal.purnimantaIdx === 3 && p.tithi.idx === 10) {
      return {
        hi: ' (चातुर्मास प्रारम्भ)',
        en: ' (Chaturmas Begins)',
        sa: ' (चातुर्मास्यारम्भः)'
      };
    }
    return null;
  }

  function matchesRuleAtTithi(rule, p, tIdxOverride) {
    if (p.cal.isAdhika) return false;
    const tIdx = tIdxOverride !== undefined ? tIdxOverride : p.tithi.idx;
    const paksha = tIdx < 15 ? 0 : 1;
    const tNum = (tIdx % 15) + 1;
    return p.cal.purnimantaIdx === rule.m && paksha === rule.pk && tNum === rule.t;
  }

  /**
   * Computes all Hindu Vrats, Tyohars, Ekadashis, Navratris, Pradosh, Chaturthi,
   * Purnima/Amavasya, Shivaratri/Ashtami, Sankranti, Grahan & Pushya Yogas over `daysCount` days.
   */
  function computeComprehensiveFestivals(startYear, startMonth, startDay, lat, lon, tzHours, daysCount) {
    const A = global.SP.Astronomy;
    const D = global.SP.Data;
    const N = D.NAMES;
    const count = Math.max(1, Math.min(400, Number(daysCount) || 60));
    const events = [];
    const seenKeys = new Set();
    const namedSlots = new Set();

    const addUnique = (key, ev) => {
      if (seenKeys.has(key)) return;
      seenKeys.add(key);
      events.push(ev);
    };

    const lastMonthly = {
      ekadashi: -30, pradosh: -30, purnima: -30, amavasya: -30,
      durgashtami: -30, kalashtami: -30, masik_shivaratri: -30,
      sankashti: -30, vinayaka: -30, sankranti: -30, guru_pushya: -10, ravi_pushya: -10
    };

    for (let d = 0; d < count; d++) {
      const dt = new Date(Date.UTC(startYear, startMonth, startDay + d));
      const y = dt.getUTCFullYear();
      const m = dt.getUTCMonth();
      const day = dt.getUTCDate();
      const p = A.computePanchang(y, m, day, lat, lon, tzHours);

      const tIdx = p.tithi.idx;
      const tAtSunset = p.tithiAtSunset;
      const jdNishita = A.msToJD((p.sunsetMs + p.nextSunriseMs) / 2);
      const tAtNishita = Math.floor(A.getElongation(jdNishita) / 12);
      const jdMidday = A.msToJD(p.solarNoonMs);
      const tAtMidday = Math.floor(A.getElongation(jdMidday) / 12);
      const mP = p.cal.purnimantaIdx;
      const mA = p.cal.amantaIdx;
      const dIso = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      const base = {
        date: { year: y, month: m, day },
        dateIso: dIso,
        daysFromStart: d,
        weekday: p.weekday,
        amantaIdx: mA,
        purnimantaIdx: mP,
        isAdhika: p.cal.isAdhika,
        sunriseMs: p.sunriseMs,
        sunsetMs: p.sunsetMs
      };

      // 1. Named Festival Rules (check exact timing preference + kshaya-tithi safety net)
      for (const rule of FESTIVAL_RULES) {
        let hit = false;
        let refTIdx = tIdx;
        const targetTIdx = rule.pk * 15 + (rule.t - 1);
        if (rule.timing === 'sunset' || rule.timing === 'moonrise') {
          if (matchesRuleAtTithi(rule, p, tAtSunset)) { hit = true; refTIdx = tAtSunset; }
          else if (matchesRuleAtTithi(rule, p, tIdx) && tAtSunset !== targetTIdx) {
            const nextDt = new Date(Date.UTC(y, m, day + 1));
            const nextP = A.computePanchang(nextDt.getUTCFullYear(), nextDt.getUTCMonth(), nextDt.getUTCDate(), lat, lon, tzHours);
            if (!matchesRuleAtTithi(rule, nextP, nextP.tithiAtSunset)) { hit = true; refTIdx = tIdx; }
          } else if (p.tithi.spansFullDay && matchesRuleAtTithi(rule, p, p.tithi.nextIdx)) {
            hit = true; refTIdx = p.tithi.nextIdx;
          }
        } else if (rule.timing === 'nishita') {
          if (matchesRuleAtTithi(rule, p, tAtNishita)) { hit = true; refTIdx = tAtNishita; }
          else if (p.tithi.spansFullDay && matchesRuleAtTithi(rule, p, p.tithi.nextIdx)) { hit = true; refTIdx = p.tithi.nextIdx; }
        } else if (rule.timing === 'madhyahna') {
          if (matchesRuleAtTithi(rule, p, tAtMidday)) { hit = true; refTIdx = tAtMidday; }
          else if (p.tithi.spansFullDay && matchesRuleAtTithi(rule, p, p.tithi.nextIdx)) { hit = true; refTIdx = p.tithi.nextIdx; }
        } else {
          if (matchesRuleAtTithi(rule, p, tIdx)) { hit = true; refTIdx = tIdx; }
          else if (p.tithi.spansFullDay && matchesRuleAtTithi(rule, p, p.tithi.nextIdx)) { hit = true; refTIdx = p.tithi.nextIdx; }
        }
        if (hit) {
          const ruleKey = `${rule.id}-${y}`;
          if (!seenKeys.has(ruleKey)) {
            const moonriseMs = rule.timing === 'moonrise' ? A.getMoonriseMs(y, m, day, lat, lon, tzHours) : null;
            const nishita = rule.timing === 'nishita' ? getNishitaWindow(p.sunsetMs, p.nextSunriseMs) : null;
            const pradosh = rule.id === 'dhanteras' ? getPradoshWindow(p.sunsetMs) : null;
            const cats = Array.from(new Set(rule.cats || [rule.cat]));
            let tHi = rule.hi, tEn = rule.en, tSa = rule.sa;
            // Record covered monthly slot so generic duplicate never fires on the same day!
            if (rule.pk === 0 && rule.t === 15) {
              namedSlots.add(`${dIso}:purnima`);
              if (!cats.includes('purnima_amavasya')) cats.push('purnima_amavasya');
            } else if (rule.pk === 1 && rule.t === 15) {
              namedSlots.add(`${dIso}:amavasya`);
              if (!cats.includes('purnima_amavasya')) cats.push('purnima_amavasya');
              if (p.weekday === 1) { tHi = `सोमवती ${tHi}`; tEn = `Somvati ${tEn}`; tSa = `सोमवती ${tSa}`; }
              else if (p.weekday === 6) { tHi = `शनैश्चरी ${tHi}`; tEn = `Shanaishchari ${tEn}`; tSa = `शनैश्चरी ${tSa}`; }
            } else if (rule.pk === 1 && rule.t === 4) {
              namedSlots.add(`${dIso}:sankashti`);
              if (p.weekday === 2) { tHi = `अंगारकी ${tHi}`; tEn = `Angarki ${tEn}`; tSa = `अङ्गारकी ${tSa}`; }
            } else if (rule.pk === 0 && rule.t === 4) {
              namedSlots.add(`${dIso}:vinayaka`);
            } else if (rule.pk === 0 && rule.t === 8) {
              namedSlots.add(`${dIso}:durgashtami`);
            } else if (rule.pk === 1 && rule.t === 8) {
              namedSlots.add(`${dIso}:kalashtami`);
            } else if (rule.pk === 1 && rule.t === 14) {
              namedSlots.add(`${dIso}:masik_shivaratri`);
            } else if (rule.t === 13 && rule.id === 'dhanteras') {
              namedSlots.add(`${dIso}:pradosh`);
            }
            addUnique(ruleKey, {
              ...base,
              id: rule.id,
              type: rule.cat,
              categories: cats,
              icon: rule.icon,
              paksha: refTIdx < 15 ? 0 : 1,
              title: { hi: tHi, en: tEn, sa: tSa },
              note: rule.note_hi ? { hi: rule.note_hi, en: rule.note_en, sa: rule.note_sa } : null,
              endMs: p.tithi.endMs,
              moonriseMs,
              nishita,
              pradosh,
              isMajor: cats.includes('major')
            });
          }
        }
      }

      // 2. Ekadashis (all 24 named + 2 Adhik Maas: Padmini / Parama)
      const isSunEk = (tIdx === 10 || tIdx === 25);
      const isKshEk = (
        (tIdx === 9 || tIdx === 24) &&
        p.tithi.endMs !== null && p.tithi.endMs < p.nextSunriseMs &&
        p.tithi.nextEndMs !== null && p.tithi.nextEndMs < p.nextSunriseMs
      );
      if ((isSunEk || isKshEk) && (d - lastMonthly.ekadashi > 7)) {
        const effIdx = isSunEk ? tIdx : tIdx + 1;
        const pk = effIdx === 10 ? 0 : 1;
        const ekName = p.cal.isAdhika ? N.ekadashiAdhika[pk] : N.ekadashiNames[mA][pk];
        const chaturmas = getChaturmasLabel(p);
        const isGita = !p.cal.isAdhika && mA === 8 && pk === 0;
        const extra = chaturmas || (isGita ? { hi: ' (गीता जयन्ती)', en: ' (Gita Jayanti)', sa: ' (गीताजयन्ती)' } : null);
        const cats = ['ekadashi'];
        if (isGita || chaturmas || p.cal.isAdhika) cats.push('major');
        addUnique(`ek-${dIso}`, {
          ...base,
          id: `ekadashi-${dIso}`,
          type: 'ekadashi',
          categories: cats,
          icon: 'ekadashi',
          paksha: pk,
          title: {
            hi: ekName.hi + (extra ? extra.hi : ''),
            en: ekName.en + (extra ? extra.en : ''),
            sa: ekName.sa + (extra ? extra.sa : '')
          },
          endMs: isSunEk ? p.tithi.endMs : p.tithi.nextEndMs,
          isMajor: isGita || Boolean(chaturmas)
        });
        lastMonthly.ekadashi = d;
      }

      // 3. Pradosh Vrat (Trayodashi at sunset — explicitly labeled by weekday!)
      if ((tAtSunset === 12 || tAtSunset === 27) && (d - lastMonthly.pradosh > 7) && !namedSlots.has(`${dIso}:pradosh`)) {
        const pk = tAtSunset === 12 ? 0 : 1;
        const vp = N.varaPradosh;
        addUnique(`prad-${dIso}`, {
          ...base,
          id: `pradosh-${dIso}`,
          type: 'pradosh',
          categories: ['pradosh'],
          icon: 'pradosh',
          paksha: pk,
          title: {
            hi: `${vp.hi[p.weekday]} प्रदोष व्रत (${pk === 0 ? 'शुक्ल' : 'कृष्ण'} त्रयोदशी)`,
            en: `${vp.en[p.weekday]} Pradosh Vrat (${pk === 0 ? 'Shukla' : 'Krishna'} Trayodashi)`,
            sa: `${vp.sa[p.weekday]}प्रदोषव्रतम् (${pk === 0 ? 'शुक्ल' : 'कृष्ण'}त्रयोदशी)`
          },
          endMs: p.tithi.endMs,
          pradosh: getPradoshWindow(p.sunsetMs),
          isMajor: false
        });
        lastMonthly.pradosh = d;
      }

      // 4. Purnima & Amavasya (highlighting Somvati / Shanaishchari Amavasya!)
      if ((tIdx === 14 || tAtSunset === 14) && (d - lastMonthly.purnima > 20) && !namedSlots.has(`${dIso}:purnima`)) {
        const mLabel = (p.cal.isAdhika ? D.I18N.hi.adhikaPrefix + ' ' : '') + N.masa.hi[mP];
        const mLabelEn = (p.cal.isAdhika ? 'Adhika ' : '') + N.masa.en[mP];
        const mLabelSa = (p.cal.isAdhika ? 'अधिक' : '') + N.masa.sa[mP];
        addUnique(`pur-${dIso}`, {
          ...base,
          id: `purnima-${dIso}`,
          type: 'purnima_amavasya',
          categories: ['purnima_amavasya'],
          icon: 'purnima',
          paksha: 0,
          title: {
            hi: `${mLabel} पूर्णिमा व्रत`,
            en: `${mLabelEn} Purnima`,
            sa: `${mLabelSa}पूर्णिमाव्रतम्`
          },
          endMs: p.tithi.endMs,
          isMajor: false
        });
        lastMonthly.purnima = d;
      }
      if ((tIdx === 29 || tAtSunset === 29) && (d - lastMonthly.amavasya > 20) && !namedSlots.has(`${dIso}:amavasya`)) {
        const mLabel = (p.cal.isAdhika ? D.I18N.hi.adhikaPrefix + ' ' : '') + N.masa.hi[mP];
        const mLabelEn = (p.cal.isAdhika ? 'Adhika ' : '') + N.masa.en[mP];
        const mLabelSa = (p.cal.isAdhika ? 'अधिक' : '') + N.masa.sa[mP];
        const isSomvati = p.weekday === 1;
        const isShani = p.weekday === 6;
        const prefixHi = isSomvati ? 'सोमवती ' : (isShani ? 'शनैश्चरी ' : '');
        const prefixEn = isSomvati ? 'Somvati ' : (isShani ? 'Shanaishchari ' : '');
        const prefixSa = isSomvati ? 'सोमवती ' : (isShani ? 'शनैश्चरी ' : '');
        const cats = ['purnima_amavasya'];
        if (isSomvati || isShani) cats.push('major');
        addUnique(`amav-${dIso}`, {
          ...base,
          id: `amavasya-${dIso}`,
          type: 'purnima_amavasya',
          categories: cats,
          icon: 'amavasya',
          paksha: 1,
          title: {
            hi: `${prefixHi}${mLabel} अमावस्या`,
            en: `${prefixEn}${mLabelEn} Amavasya`,
            sa: `${prefixSa}${mLabelSa}अमावास्या`
          },
          endMs: p.tithi.endMs,
          isMajor: isSomvati || isShani
        });
        lastMonthly.amavasya = d;
      }

      // 5. Monthly Sankashti Chaturthi (highlighting Angarki Sankashti on Tuesday!) & Vinayaka Chaturthi
      if ((tAtSunset === 18) && (d - lastMonthly.sankashti > 20) && !namedSlots.has(`${dIso}:sankashti`)) {
        const isAngarki = p.weekday === 2;
        const moonriseMs = A.getMoonriseMs(y, m, day, lat, lon, tzHours);
        addUnique(`sank-${dIso}`, {
          ...base,
          id: `sankashti-${dIso}`,
          type: 'chaturthi',
          categories: isAngarki ? ['chaturthi', 'major'] : ['chaturthi'],
          icon: isAngarki ? 'flame' : 'chaturthi',
          paksha: 1,
          title: {
            hi: isAngarki ? `अंगारकी संकष्टी चतुर्थी (${N.masa.hi[mP]})` : `मासिक संकष्टी चतुर्थी (${N.masa.hi[mP]})`,
            en: isAngarki ? `Angarki Sankashti Chaturthi (${N.masa.en[mP]})` : `Masik Sankashti Chaturthi (${N.masa.en[mP]})`,
            sa: isAngarki ? `अङ्गारकीसङ्कष्टीचतुर्थी (${N.masa.sa[mP]})` : `मासिकसङ्कष्टीचतुर्थी (${N.masa.sa[mP]})`
          },
          endMs: p.tithi.endMs,
          moonriseMs,
          isMajor: isAngarki
        });
        lastMonthly.sankashti = d;
      }
      if (tIdx === 3 && (d - lastMonthly.vinayaka > 20) && !namedSlots.has(`${dIso}:vinayaka`)) {
        addUnique(`vin-${dIso}`, {
          ...base,
          id: `vinayaka-${dIso}`,
          type: 'chaturthi',
          categories: ['chaturthi'],
          icon: 'chaturthi',
          paksha: 0,
          title: {
            hi: `मासिक विनायक चतुर्थी (${N.masa.hi[mP]})`,
            en: `Masik Vinayaka Chaturthi (${N.masa.en[mP]})`,
            sa: `मासिकविनायकचतुर्थी (${N.masa.sa[mP]})`
          },
          endMs: p.tithi.endMs,
          isMajor: false
        });
        lastMonthly.vinayaka = d;
      }

      // 6. Monthly Masik Durgashtami, Kalashtami & Masik Shivaratri
      if (tIdx === 7 && (d - lastMonthly.durgashtami > 20) && !namedSlots.has(`${dIso}:durgashtami`)) {
        addUnique(`da-${dIso}`, {
          ...base,
          id: `durgashtami-${dIso}`,
          type: 'shivaratri_ashtami',
          categories: ['shivaratri_ashtami'],
          icon: 'festivals',
          paksha: 0,
          title: {
            hi: `मासिक दुर्गाष्टमी (${N.masa.hi[mP]})`,
            en: `Masik Durgashtami (${N.masa.en[mP]})`,
            sa: `मासिकदुर्गाष्टमी (${N.masa.sa[mP]})`
          },
          endMs: p.tithi.endMs,
          isMajor: false
        });
        lastMonthly.durgashtami = d;
      }
      if (tIdx === 22 && (d - lastMonthly.kalashtami > 20) && !namedSlots.has(`${dIso}:kalashtami`)) {
        addUnique(`ka-${dIso}`, {
          ...base,
          id: `kalashtami-${dIso}`,
          type: 'shivaratri_ashtami',
          categories: ['shivaratri_ashtami'],
          icon: 'trishul',
          paksha: 1,
          title: {
            hi: `मासिक कालाष्टमी (${N.masa.hi[mP]})`,
            en: `Masik Kalashtami (${N.masa.en[mP]})`,
            sa: `मासिककालाष्टमी (${N.masa.sa[mP]})`
          },
          endMs: p.tithi.endMs,
          isMajor: false
        });
        lastMonthly.kalashtami = d;
      }
      if ((tAtNishita === 28) && (d - lastMonthly.masik_shivaratri > 20) && !namedSlots.has(`${dIso}:masik_shivaratri`)) {
        addUnique(`ms-${dIso}`, {
          ...base,
          id: `masik-shivaratri-${dIso}`,
          type: 'shivaratri_ashtami',
          categories: ['shivaratri_ashtami'],
          icon: 'trishul',
          paksha: 1,
          title: {
            hi: `मासिक शिवरात्रि (${N.masa.hi[mP]})`,
            en: `Masik Shivaratri (${N.masa.en[mP]})`,
            sa: `मासिकशिवरात्रिः (${N.masa.sa[mP]})`
          },
          endMs: p.tithi.endMs,
          nishita: getNishitaWindow(p.sunsetMs, p.nextSunriseMs),
          isMajor: false
        });
        lastMonthly.masik_shivaratri = d;
      }

      // 7. Shravana Somvar Vrat
      if (!p.cal.isAdhika && mP === 4 && p.weekday === 1) {
        addUnique(`shravan-som-${dIso}`, {
          ...base,
          id: `shravan-somvar-${dIso}`,
          type: 'shivaratri_ashtami',
          categories: ['shivaratri_ashtami', 'major'],
          icon: 'trishul',
          paksha: tIdx < 15 ? 0 : 1,
          title: {
            hi: 'श्रावण सोमवार व्रत',
            en: 'Shravana Somvar Vrat',
            sa: 'श्रावणसोमवारव्रतम्'
          },
          endMs: p.tithi.endMs,
          isMajor: true
        });
      }

      // 8. All 12 Surya Sankrantis (highlighting Makar & Mesha)
      if (p.sankranti && p.sankranti.isToday && (d - lastMonthly.sankranti > 20)) {
        const rIdx = p.sankranti.toRashiIdx;
        const extra = SANKRANTI_EXTRAS[rIdx];
        const rNameHi = N.rashi.hi[rIdx];
        const rNameEn = N.rashi.en[rIdx];
        const rNameSa = N.rashi.sa[rIdx];
        const cats = extra ? ['sankranti_grahan', 'major'] : ['sankranti_grahan'];
        addUnique(`sankr-${rIdx}-${y}`, {
          ...base,
          id: `sankranti-${dIso}`,
          type: 'sankranti_grahan',
          categories: cats,
          icon: 'sun',
          paksha: tIdx < 15 ? 0 : 1,
          title: extra || {
            hi: `${rNameHi} संक्रान्ति`,
            en: `${rNameEn} Sankranti`,
            sa: `${rNameSa}सङ्क्रान्तिः`
          },
          endMs: p.sankranti.ms,
          isMajor: Boolean(extra)
        });
        lastMonthly.sankranti = d;
      }

      // 9. Guru-Pushya & Ravi-Pushya Yogas (Pushya Nakshatra = index 7)
      if (p.nakshatra.idx === 7 && p.weekday === 4 && (d - lastMonthly.guru_pushya > 10)) {
        addUnique(`gp-${dIso}`, {
          ...base,
          id: `guru-pushya-${dIso}`,
          type: 'major',
          categories: ['major'],
          icon: 'sparkles',
          paksha: tIdx < 15 ? 0 : 1,
          title: { hi: 'गुरु-पुष्य योग (सर्वार्थसिद्धि)', en: 'Guru-Pushya Yoga', sa: 'गुरुपुष्ययोगः' },
          endMs: p.nakshatra.endMs,
          isMajor: false
        });
        lastMonthly.guru_pushya = d;
      }
      if (p.nakshatra.idx === 7 && p.weekday === 0 && (d - lastMonthly.ravi_pushya > 10)) {
        addUnique(`rp-${dIso}`, {
          ...base,
          id: `ravi-pushya-${dIso}`,
          type: 'major',
          categories: ['major'],
          icon: 'sparkles',
          paksha: tIdx < 15 ? 0 : 1,
          title: { hi: 'रवि-पुष्य योग (सर्वार्थसिद्धि)', en: 'Ravi-Pushya Yoga', sa: 'रविपुष्ययोगः' },
          endMs: p.nakshatra.endMs,
          isMajor: false
        });
        lastMonthly.ravi_pushya = d;
      }
    }

    // 10. Surya & Chandra Grahan (Eclipses) inside range
    if (global.SP && global.SP.Grahan) {
      const startMs = Date.UTC(startYear, startMonth, startDay, 0, 0, 0) - tzHours * 3600000;
      const endMs = startMs + count * 86400000;
      const eclipses = global.SP.Grahan.getAllEclipses(lat, lon);
      for (const ec of eclipses) {
        if (ec.sparshaMs >= startMs && ec.sparshaMs <= endMs) {
          const shifted = new Date(ec.maxMs + tzHours * 3600000);
          const ed = { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth(), day: shifted.getUTCDate() };
          const dIso = `${ed.year}-${String(ed.month + 1).padStart(2, '0')}-${String(ed.day).padStart(2, '0')}`;
          const isSolar = ec.kind === 'solar';
          addUnique(`gr-${dIso}-${ec.kind}`, {
            id: `grahan-${dIso}-${ec.kind}`,
            date: ed,
            dateIso: dIso,
            daysFromStart: A.civilDayDiff(ed, { year: startYear, month: startMonth, day: startDay }),
            weekday: shifted.getUTCDay(),
            amantaIdx: 0,
            purnimantaIdx: 0,
            isAdhika: false,
            paksha: isSolar ? 1 : 0,
            type: 'sankranti_grahan',
            categories: ['sankranti_grahan', 'major'],
            icon: isSolar ? 'eclipseSolar' : 'eclipseLunar',
            title: {
              hi: `${isSolar ? 'सूर्य ग्रहण' : 'चन्द्र ग्रहण'} (${ec.type})`,
              en: `${isSolar ? 'Solar Eclipse (Surya Grahan)' : 'Lunar Eclipse (Chandra Grahan)'} (${ec.type})`,
              sa: `${isSolar ? 'सूर्यग्रहणम्' : 'चन्द्रग्रहणम्'} (${ec.type})`
            },
            endMs: ec.mokshaMs,
            eclipse: ec,
            isMajor: true
          });
        }
      }
    }

    // Final adjacent-day dedupe: drop generic monthly purnima/amavasya/sankashti/vinayaka
    // if a named rule covers the same lunar tithi slot within ±2 days (e.g. Guru Purnima vs Ashadha Purnima)
    const genericPrefix = /^(purnima|amavasya|sankashti|vinayaka|durgashtami|kalashtami|masik-shivaratri)-/;
    const slotOf = (ev) => {
      if (ev.id.startsWith('purnima-')) return 'purnima';
      if (ev.id.startsWith('amavasya-')) return 'amavasya';
      if (ev.id.startsWith('sankashti-')) return 'sankashti';
      if (ev.id.startsWith('vinayaka-')) return 'vinayaka';
      if (ev.id.startsWith('durgashtami-')) return 'durgashtami';
      if (ev.id.startsWith('kalashtami-')) return 'kalashtami';
      if (ev.id.startsWith('masik-shivaratri-')) return 'masik_shivaratri';
      return null;
    };
    const namedSlotDays = [];
    for (const [key] of namedSlots.entries()) {
      const [dStr, slot] = key.split(':');
      const [yy, mm, dd] = dStr.split('-').map(Number);
      namedSlotDays.push({ slot, diff: A.civilDayDiff({ year: yy, month: mm - 1, day: dd }, { year: startYear, month: startMonth, day: startDay }) });
    }
    const deduped = events.filter((ev) => {
      if (!genericPrefix.test(ev.id)) return true;
      const sl = slotOf(ev);
      if (!sl) return true;
      return !namedSlotDays.some((n) => n.slot === sl && Math.abs(n.diff - ev.daysFromStart) <= 2);
    });

    deduped.sort((a, b) => a.daysFromStart - b.daysFromStart || (b.isMajor ? 1 : 0) - (a.isMajor ? 1 : 0));
    return deduped;
  }

  function downloadSingleICS(ev, lang, cityName) {
    const d = ev.date;
    const ds = `${d.year}${String(d.month + 1).padStart(2, '0')}${String(d.day).padStart(2, '0')}`;
    const nd = new Date(Date.UTC(d.year, d.month, d.day + 1));
    const de = `${nd.getUTCFullYear()}${String(nd.getUTCMonth() + 1).padStart(2, '0')}${String(nd.getUTCDate()).padStart(2, '0')}`;
    const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const summary = String((ev.title && (ev.title[lang] || ev.title.hi)) || ev.title || 'Festival').replace(/[,;\\]/g, ' ');
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Shriradhakrishnasharnam Informatics//Shriradhakrishna Panchangam//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:${ev.id || ds}-${ds}@shriradhakrishna-panchangam`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;VALUE=DATE:${ds}`,
      `DTEND;VALUE=DATE:${de}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:Shriradhakrishna Panchangam (${cityName || 'India'}) — https://shriradhakrishnasharnam-informatics.github.io/shriradhakrishna-panchangam/`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${summary}`,
      'TRIGGER:-PT12H',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    const blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shriradhakrishna-${ev.id || 'vrat'}-${ds}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  global.SP = global.SP || {};
  global.SP.Festivals = {
    CATEGORY_META,
    FESTIVAL_RULES,
    computeComprehensiveFestivals,
    downloadSingleICS
  };
})(window);
