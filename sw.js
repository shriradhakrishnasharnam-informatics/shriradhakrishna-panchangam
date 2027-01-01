/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — Offline-First Service Worker (v2.0.0)
 * Relative paths (./) for GitHub Pages subpath deployment.
 * A Shriradhakrishnasharnam Informatics Initiative
 */
'use strict';

const CACHE_VERSION = 'shriradhakrishna-panchangam-v7.8.0-c20261231';
const FONT_CACHE = 'shriradhakrishna-panchangam-fonts-v2';
const DATA_CACHE = 'shriradhakrishna-panchangam-live-v3';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './favicon.svg',
  './assets/icons/icon-512.png',
  './assets/icons/icon-192.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/shriradhakrishna-panchangam-logo.svg',
  './assets/icons/shriradhakrishna-panchangam-icon.svg',
  './assets/icons/panchangam-icon.svg',
  './assets/icons/panchangam-192.png',
  './assets/icons/panchangam-512.png',
  './assets/org/shriradhakrishnasharnam-informatics-logo-dark.svg',
  './assets/org/shriradhakrishnasharnam-informatics-logo-light.svg',
  './assets/org/shriradhakrishnasharnam-informatics-logo-parchment.svg',
  './assets/org/shriradhakrishnasharnam-informatics-logo-mono.svg',
  './assets/org/shriradhakrishnasharnam-informatics-logo-mono-dark.svg',
  './assets/org/org-logo-dark.png',
  './assets/org/org-logo-light.png',
  './assets/org/org-logo-parchment.png',
  './assets/org/org-logo-mono.png',
  './assets/org/org-logo-mono-dark.png',
  './css/styles.css',
  './css/upgrades.css',
  './css/suite.css',
  './css/ananya-bhakti.css',
  './data/namakaran-sahasranama-names.json',
  './js/org-logo-data.js',
  './js/data.js',
  './js/sadhana-data.js',
  './js/grahan.js',
  './js/astronomy.js',
  './js/festivals.js',
  './js/reminders.js',
  './js/weather.js',
  './js/sankalpa.js',
  './js/db.js',
  './js/sadhana-db.js',
  './js/sharecard.js',
  './js/panchang-upgrades-ui.js',
  './js/sadhana-ui.js',
  './js/app.js',
  './js/panchang-icons.js',
  './js/panchang-deep.js',
  './js/daily-observances.js',
  './js/muhurta-deep.js',
  './js/namakaran.js',
  './js/calendars-13.js',
  './js/jyotish-kundali.js',
  './js/prashnavali.js',
  './js/bhakti-library.js',
  './js/utilities.js',
  './js/hub-ui.js',
  './js/ananya-bhakti.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION && key !== FONT_CACHE && key !== DATA_CACHE)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Lazy-loaded static Bhakti Treasury JSON: cache-first per versioned URL, network fallback
  if (url.pathname.endsWith('/data/bhakti-treasury.json')) {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        const cached = await cache.match(req, { ignoreSearch: true });
        if (cached) return cached;
        const res = await fetch(req);
        if (res && res.status === 200) cache.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  // Network-First with cache fallback for opt-in Weather (Open-Meteo) & Earthquake (USGS) feeds
  if (url.hostname === 'api.open-meteo.com' || url.hostname === 'earthquake.usgs.gov') {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        try {
          const res = await fetch(req);
          if (res && res.status === 200) {
            cache.put(req, res.clone());
          }
          return res;
        } catch (_) {
          const cached = await cache.match(req, { ignoreSearch: true });
          return cached || new Response(JSON.stringify({ offline: true }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
          });
        }
      })
    );
    return;
  }

  // Cache Google Fonts stylesheets & font binaries gently (stale-while-revalidate)
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then(async (cache) => {
        const cached = await cache.match(req, { ignoreSearch: true });
        const fetchPromise = fetch(req)
          .then((res) => {
            if (res && (res.status === 200 || res.type === 'opaque')) {
              cache.put(req, res.clone());
            }
            return res;
          })
          .catch(() => cached || new Response('', { status: 504, statusText: 'Offline' }));
        return cached || fetchPromise;
      })
    );
    return;
  }

  // Only intercept same-origin requests
  if (url.origin !== self.location.origin) return;

  // Navigation requests: serve cached index.html offline cleanly
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put('./index.html', copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))
        )
    );
    return;
  }

  // Static app shell assets: Cache-first with background refresh
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => {
        if (req.destination === 'document') {
          return caches.match('./index.html');
        }
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
