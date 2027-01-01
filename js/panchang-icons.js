/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — Unified Rounded-Square Vector SVG Icon System (Zero Emojis)
 * Matches the Shriradhakrishna Software Ecosystem portal badge aesthetic.
 */

(function (root) {
  'use strict';

  // Crisp uniform 24x24 monoline vector motifs (stroke=currentColor, fill=none unless small dot/disc)
  const PATHS = {
    calendar:     '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/><rect x="7" y="13" width="4" height="3.5" rx="0.8" fill="currentColor" stroke="none"/>',
    deepPanchang: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
    festivals:    '<path d="M12 3.2c1.2 2.1 2.4 3.5 2.4 5.3a2.4 2.4 0 1 1-4.8 0c0-1.8 1.2-3.2 2.4-5.3z" fill="currentColor" stroke="none"/><path d="M4.5 13.5c0 4.1 3.3 6.5 7.5 6.5s7.5-2.4 7.5-6.5H4.5z"/><path d="M8.5 20.5h7"/>',
    muhurta11:    '<path d="M6.5 3h11M6.5 21h11M8 3v3.5l4 4.2 4-4.2V3M8 21v-3.5l4-4.2 4 4.2V21"/><path d="M10.5 18.2h3" stroke-width="2.1"/>',
    kundali:      '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M3.5 3.5l17 17M20.5 3.5l-17 17M12 3.5l8.5 8.5L12 20.5 3.5 12z"/>',
    jyotish:      '<circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9.5" ry="4"/><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(120 12 12)"/>',
    utilities:    '<circle cx="12" cy="12" r="9.2"/><polygon points="15.8 8.2 13.9 13.9 8.2 15.8 10.1 10.1 15.8 8.2" fill="currentColor" stroke="none"/>',
    rashifal:     '<path d="M15.8 16.5A6.8 6.8 0 0 1 8.5 5.2a7.5 7.5 0 1 0 9.8 10 6.8 6.8 0 0 1-2.5 1.3z"/><path d="M17.2 4.8l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="currentColor" stroke="none"/>',
    bhakti:       '<path d="M3 6.2c2.8-.9 6-.6 9 1.3 3-1.9 6.2-2.2 9-1.3v12c-2.8-.9-6-.6-9 1.3-3-1.9-6.2-2.2-9-1.3z"/><path d="M12 7.5v12"/>',
    utsav:        '<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="5.5" r="2"/><circle cx="17.6" cy="8.8" r="2"/><circle cx="17.6" cy="15.2" r="2"/><circle cx="12" cy="18.5" r="2"/><circle cx="6.4" cy="15.2" r="2"/><circle cx="6.4" cy="8.8" r="2"/>',
    vrat:         '<path d="M12 4.2c2.2 2.9 3.1 6 3.1 8.7A3.1 3.1 0 0 1 12 16a3.1 3.1 0 0 1-3.1-3.1c0-2.7.9-5.8 3.1-8.7z"/><path d="M8.9 14.5C6.2 13.6 4.4 11.4 4.1 8.6c2.8.5 4.9 1.8 6 4"/><path d="M15.1 14.5c2.7-.9 4.5-3.1 4.8-5.9-2.8.5-4.9 1.8-6 4"/><path d="M5.5 17.8c2 .9 4.2 1.3 6.5 1.3s4.5-.4 6.5-1.3"/>',
    myTithi:      '<path d="M6.5 3.5h11a1.5 1.5 0 0 1 1.5 1.5v16l-7-4.2L5 21V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M12 8v5M9.5 10.5h5"/>',
    vedicTime:    '<circle cx="12" cy="11.5" r="7.8"/><path d="M12 7.2v4.3l3 1.9M3.5 21h17"/>',
    settings:     '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.42 1.08H21a2 2 0 0 1 0 4h-.09c-.65.06-1.16.48-1.51 1.08z"/>',
    regional13:   '<circle cx="12" cy="12" r="9.2"/><path d="M2.8 12h18.4M12 2.8a14 14 0 0 1 0 18.4M12 2.8a14 14 0 0 0 0 18.4"/>',
    encyclopedia: '<circle cx="12" cy="12" r="9.2"/><path d="M12 11v5.5"/><circle cx="12" cy="7.6" r="1" fill="currentColor" stroke="none"/>',
    // Companion & UI chrome icons
    sadhana:      '<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="4.4" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.6" cy="8.2" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.6" cy="15.8" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="19.6" r="1.4" fill="currentColor" stroke="none"/><circle cx="5.4" cy="15.8" r="1.4" fill="currentColor" stroke="none"/><circle cx="5.4" cy="8.2" r="1.4" fill="currentColor" stroke="none"/>',
    sankalpa:     '<path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
    namakaran:    '<circle cx="12" cy="8" r="3.4"/><path d="M5 19.5c1.1-3.5 3.9-5.3 7-5.3s5.9 1.8 7 5.3"/><path d="M18.5 4.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z" fill="currentColor" stroke="none"/>',
    shareCard:    '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16.5l-4.5-4.5-5 5-2.5-2.5-4.5 4"/>',
    hubGrid:      '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
    pin:          '<path d="M12 21.2s6.8-5.7 6.8-11.2a6.8 6.8 0 0 0-13.6 0c0 5.5 6.8 11.2 6.8 11.2z"/><circle cx="12" cy="10" r="2.4"/>',
    moon:         '<path d="M20.4 13.3A8.2 8.2 0 1 1 10.7 3.6a6.4 6.4 0 0 0 9.7 9.7z"/>',
    sun:          '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
    sunrise:      '<path d="M12 3.5v4.5M9.5 6l2.5-2.5L14.5 6M5.2 14.5a6.8 6.8 0 0 1 13.6 0M2.8 17.5h18.4M6.5 20.5h11"/>',
    sunset:       '<path d="M12 8V3.5M9.5 5.5L12 8l2.5-2.5M5.2 14.5a6.8 6.8 0 0 1 13.6 0M2.8 17.5h18.4M6.5 20.5h11"/>',
    moonrise:     '<path d="M12 3.5v4.5M9.5 6l2.5-2.5L14.5 6M15.2 16.8A4.8 4.8 0 0 1 10 9.6a5.4 5.4 0 1 0 6.8 6.9c-.5.2-1 .3-1.6.3zM3 20.2h18"/>',
    moonset:      '<path d="M12 8V3.5M9.5 5.5L12 8l2.5-2.5M15.2 16.8A4.8 4.8 0 0 1 10 9.6a5.4 5.4 0 1 0 6.8 6.9c-.5.2-1 .3-1.6.3zM3 20.2h18"/>',
    clock:        '<circle cx="12" cy="12" r="9"/><path d="M12 7.2V12l3.4 2"/>',
    check:        '<path d="M5 12.5l4.8 4.8L19.2 7.5"/>',
    warning:      '<path d="M12 3.8l9.2 16.2H2.8L12 3.8z"/><path d="M12 10v4.2M12 17.2h.01"/>',
    save:         '<path d="M5 4h11l3 3v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4z"/><path d="M8.5 4v5h7V4M8 20v-6h8v6"/>',
    print:        '<path d="M6.5 9V3.8h11V9M6 17.5H4.2A1.7 1.7 0 0 1 2.5 15.8v-4.6A2.2 2.2 0 0 1 4.7 9h14.6a2.2 2.2 0 0 1 2.2 2.2v4.6a1.7 1.7 0 0 1-1.7 1.7H18"/><rect x="6.5" y="14.5" width="11" height="6.2"/>',
    download:     '<path d="M12 3.5v12M7.5 11.2L12 15.7l4.5-4.5M4 19.8h16"/>',
    dice:         '<rect x="3.5" y="3.5" width="17" height="17" rx="3.2"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
    star:         '<polygon points="12 2.8 14.9 8.7 21.4 9.6 16.7 14.2 17.8 20.7 12 17.6 6.2 20.7 7.3 14.2 2.6 9.6 9.1 8.7 12 2.8"/>',
    shield:       '<path d="M12 2.8l7.5 3.1v6.2c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V5.9L12 2.8z"/>',
    arrowLeft:    '<path d="M15.5 5.5L9 12l6.5 6.5"/>',
    arrowRight:   '<path d="M8.5 5.5L15 12l-6.5 6.5"/>',
    arrowUp:      '<path d="M6.5 14.5L12 9l5.5 5.5"/>',
    arrowDown:    '<path d="M6.5 9.5L12 15l5.5-5.5"/>',
    // Festival, Vrat & UI chrome icons (zero Unicode emojis)
    bell:         '<path d="M18 8.8A6 6 0 0 0 6 8.8c0 6.5-2.5 8.2-2.5 8.2h17S18 15.3 18 8.8z"/><path d="M10.2 20.2a2 2 0 0 0 3.6 0"/>',
    edit:         '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7.2 18.8l-4 1 1-4z"/>',
    close:        '<path d="M6 6l12 12M18 6L6 18"/>',
    sound:        '<polygon points="11 5 6 9 2.5 9 2.5 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9.8 9.8 0 0 1 0 14"/>',
    mute:         '<polygon points="11 5 6 9 2.5 9 2.5 15 6 15 11 19 11 5"/><path d="M22 9l-6 6M16 9l6 6"/>',
    vibrate:      '<rect x="7" y="4" width="10" height="16" rx="2"/><path d="M3.5 8.5v7M20.5 8.5v7"/>',
    lock:         '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    unlock:       '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.7"/>',
    scroll:       '<path d="M7 4.5h11a2 2 0 0 1 0 4H9v10a2 2 0 0 1-4 0v-12a2 2 0 0 1 2-2z"/><path d="M9 19.5h8.5a2 2 0 0 0 2-2V8.5M12 12h4.5M12 15.5h3.5"/>',
    sparkles:     '<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3z"/><path d="M19 16.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z" fill="currentColor" stroke="none"/>',
    trishul:      '<path d="M12 2.5v19M6.5 6.5c0 4 2.5 5.5 5.5 5.5s5.5-1.5 5.5-5.5M6.5 6.5l-1.3 2M17.5 6.5l1.3 2M12 2.5l-1.4 2.2M12 2.5l1.4 2.2M9 16.5h6"/>',
    chaturthi:    '<circle cx="12" cy="11.5" r="7.5"/><path d="M12 8.2v3.3l2.2 1.8"/><path d="M9 19.5l3 1.5 3-1.5"/>',
    kalash:       '<path d="M9 4.5h6M10.2 4.5l-.8 3.2c-2.6 1.1-4.2 3.5-4.2 6.3 0 3.7 3 6.5 6.8 6.5s6.8-2.8 6.8-6.5c0-2.8-1.6-5.2-4.2-6.3l-.8-3.2"/><path d="M12 2.5c-1.5 0-2.6 1-2.6 2h5.2c0-1-1.1-2-2.6-2z"/>',
    ekadashi:     '<path d="M12 3.2c2.1 2.8 3.2 5.6 3.2 8.2a3.2 3.2 0 1 1-6.4 0c0-2.6 1.1-5.4 3.2-8.2z"/><circle cx="12" cy="11.6" r="1.1" fill="currentColor" stroke="none"/><path d="M5.2 16.8c2.2 1.4 4.5 2 6.8 2s4.6-.6 6.8-2"/><path d="M8.5 14.5c-2.4-.5-4.2-2-4.8-4.4 2.2.3 3.9 1.3 4.8 3.2M15.5 14.5c2.4-.5 4.2-2 4.8-4.4-2.2.3-3.9 1.3-4.8 3.2"/>',
    purnima:      '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.22"/><circle cx="12" cy="12" r="8.5"/>',
    amavasya:     '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3.2 2.4"/><circle cx="12" cy="12" r="3" fill="currentColor" fill-opacity="0.25" stroke="none"/>',
    pradosh:      '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" fill-opacity="0.32" stroke="none"/>',
    eclipseSolar: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none"/><path d="M12 2v1.8M12 20.2V22M2 12h1.8M20.2 12H22M4.9 4.9l1.3 1.3M17.8 17.8l1.3 1.3M4.9 19.1l1.3-1.3M17.8 6.2l1.3-1.3"/>',
    eclipseLunar: '<circle cx="12" cy="12" r="8"/><path d="M15.5 4.9A8 8 0 0 0 15.5 19.1A7 7 0 0 1 15.5 4.9z" fill="currentColor" fill-opacity="0.35" stroke="none"/>',
    flute:        '<path d="M3.5 17.5L18.5 6.5a1.6 1.6 0 0 1 2 2.5L5.5 20a1.6 1.6 0 0 1-2-2.5z"/><circle cx="9.2" cy="14.9" r="0.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12.9" r="0.8" fill="currentColor" stroke="none"/><circle cx="14.8" cy="10.9" r="0.8" fill="currentColor" stroke="none"/><path d="M8 5.2c1.8-1 3.6.3 3.2 2.4-1.8 1-3.6-.3-3.2-2.4z"/>',
    bow:          '<path d="M6.5 4.5c6 3.5 6 11.5 0 15"/><path d="M6.5 4.5v15M6.5 12h13M16.5 9.2L19.8 12l-3.3 2.8"/>',
    temple:       '<path d="M12 2.5l3.5 5H8.5L12 2.5z"/><path d="M6.5 11.5L12 7.5l5.5 4M5 20.5V11.5h14v9M10 20.5v-4.5h4v4.5M3.5 20.5h17"/>',
    water:        '<path d="M3 10c2.2-1.8 4.4-1.8 6.6 0s4.4 1.8 6.6 0 4.4-1.8 4.8-1"/><path d="M3 15.5c2.2-1.8 4.4-1.8 6.6 0s4.4 1.8 6.6 0 4.4-1.8 4.8-1"/>',
    flame:        '<path d="M12 3.2c1.6 2.8 5 5.4 5 9.5a5 5 0 0 1-10 0c0-2.5 1.3-4.6 2.5-6.2.3 1.5 1.3 2.5 2.5 2.8-.2-2 .2-4.3 0-6.1z"/>',
    leaf:         '<path d="M5.5 19.5c.8-6.8 5-12.5 13-14-1.2 8-6.5 12.6-13 14z"/><path d="M5.5 19.5l7.5-7.5"/>',
    flag:         '<path d="M5.5 21V3.5M5.5 4.5h12l-2.5 4 2.5 4h-12"/>',
    mountain:     '<path d="M2.5 19.5L9.5 7l4.2 7 2.8-4 5 9.5z"/>',
    cloud:        '<path d="M6.5 18.5h11a4 4 0 0 0 .5-7.95A5.5 5.5 0 0 0 7.2 9.4 4.2 4.2 0 0 0 6.5 18.5z"/>',
    rain:         '<path d="M6.5 14.5h11a3.8 3.8 0 0 0 .5-7.55A5.2 5.2 0 0 0 7.4 5.9 4 4 0 0 0 6.5 14.5z"/><path d="M8.5 17.8l-1 2.7M12.5 17.8l-1 2.7M16.5 17.8l-1 2.7"/>',
    storm:        '<path d="M6.5 14h11a3.8 3.8 0 0 0 .5-7.55A5.2 5.2 0 0 0 7.4 5.4 4 4 0 0 0 6.5 14z"/><path d="M13 14l-2.2 4h3L11.5 22"/>',
    snow:         '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><circle cx="12" cy="12" r="2.2"/>',
    fog:          '<path d="M3.5 9h17M5 13h14M3.5 17h17"/>',
    scissors:     '<circle cx="6.5" cy="6.5" r="2.8"/><circle cx="6.5" cy="17.5" r="2.8"/><path d="M20 4.5L8.6 15.9M14.5 14.5L20 19.5M8.6 8.1L12.5 12"/>',
    pause:        '<rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/>',
    play:         '<polygon points="7 5 19 12 7 19 7 5"/>',
    navNext:      '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };

  // Exact badge gradients for all 16 Home Hub modules + sub-modules + festival/vrat categories
  const GRADIENTS = {
    calendar:     ['#C85A17', '#9E3E0B'],
    deepPanchang: ['#D96B14', '#A8440A'],
    festivals:    ['#B83B1E', '#872410'],
    muhurta11:    ['#9E6F16', '#734D0A'],
    kundali:      ['#8E2430', '#63151E'],
    jyotish:      ['#2B4C7E', '#1C3459'],
    utilities:    ['#7A1E46', '#54112E'],
    rashifal:     ['#393685', '#25225C'],
    bhakti:       ['#0F6B5B', '#094A3F'],
    utsav:        ['#9E1F3A', '#6E1226'],
    vrat:         ['#B33D26', '#7F2515'],
    myTithi:      ['#8F5E1A', '#643F0E'],
    vedicTime:    ['#5A3B24', '#3C2515'],
    settings:     ['#3E4B57', '#27313B'],
    regional13:   ['#1D5B79', '#123C52'],
    encyclopedia: ['#146B46', '#0D4A30'],
    sadhana:      ['#B4341C', '#7F2010'],
    sankalpa:     ['#A14D12', '#70340A'],
    namakaran:    ['#B45309', '#78350F'],
    shareCard:    ['#0F6D66', '#0A4B46'],
    // Festival & Vrat semantic badge palettes
    trishul:      ['#9E2A2B', '#681718'],
    chaturthi:    ['#C95D14', '#8F3C08'],
    kalash:       ['#A8381E', '#722210'],
    ekadashi:     ['#B86F14', '#824B0A'],
    pradosh:      ['#4A3B8C', '#2D225C'],
    purnima:      ['#B3861B', '#7C5A0E'],
    amavasya:     ['#3B4252', '#222731'],
    eclipseSolar: ['#A13D12', '#662409'],
    eclipseLunar: ['#38416B', '#212642'],
    flute:        ['#1F5B78', '#123B50'],
    bow:          ['#A83E1C', '#70240C'],
    temple:       ['#B3461E', '#7A2C10'],
    water:        ['#1D657A', '#11414F'],
    flame:        ['#C44B14', '#8A2E08'],
    leaf:         ['#1E6B47', '#12462E'],
    flag:         ['#C24912', '#862E08'],
    mountain:     ['#5D4B3B', '#3E3024'],
    sparkles:     ['#AD7714', '#78500A'],
    sun:          ['#D46B14', '#9A4809'],
    moon:         ['#393B7A', '#232550']
  };

  function inlineSVG(name, size, strokeWidth) {
    const body = PATHS[name] || PATHS.sparkles;
    const sz = size || 20;
    const sw = strokeWidth || 1.85;
    return `<svg class="pi-glyph" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function badgeSVG(name, size) {
    const sz = size || 42;
    const inner = Math.round(sz * 0.56);
    const pair = GRADIENTS[name] || ['#C2410C', '#8A2D06'];
    return `<span class="pi-badge" style="--pi-bg1:${pair[0]};--pi-bg2:${pair[1]};width:${sz}px;height:${sz}px;" aria-hidden="true">${inlineSVG(name, inner, 1.9)}</span>`;
  }

  // Exact astronomical Moon Phase disc SVG (tithiIdx 0..29 -> Shukla 1..15 waxing, Krishna 16..30 waning)
  function moonDiscSVG(tithiIdx, size) {
    const sz = size || 22;
    const idx = ((Number(tithiIdx) || 0) % 30 + 30) % 30;
    const isWaxing = idx < 15;
    const p = isWaxing ? (idx + 1) / 15 : (idx - 14) / 15; // 0..1
    const r = 9.2;
    const cx = 12, cy = 12;
    if (idx === 14) {
      return `<svg class="pi-moon" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="${r}" fill="#F6E6A9" stroke="#9B7A2C" stroke-width="1.2"/></svg>`;
    }
    if (idx === 29) {
      return `<svg class="pi-moon" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="${r}" fill="#2E2622" stroke="#8C7A6B" stroke-width="1.2"/></svg>`;
    }
    const rx = Math.abs(Math.cos(p * Math.PI)) * r;
    const sweepRight = isWaxing ? 1 : 0;
    const sweepTerm = p < 0.5 ? (isWaxing ? 0 : 1) : (isWaxing ? 1 : 0);
    const d = `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${sweepRight} ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweepTerm} ${cx} ${cy - r} Z`;
    return `<svg class="pi-moon" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="${r}" fill="#2E2622" stroke="#8C7A6B" stroke-width="1.1"/><path d="${d}" fill="#F6E6A9"/></svg>`;
  }

  const api = { inlineSVG, badgeSVG, moonDiscSVG, PATHS, GRADIENTS };
  root.SP = root.SP || {};
  root.SP.Icons = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
