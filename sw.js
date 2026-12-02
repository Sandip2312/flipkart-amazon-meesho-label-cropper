/* ============================================================================
 *  ECOM SANDIP — OFFLINE-FIRST PWA SERVICE WORKER (v30)
 *  - Pre-caches App Shell, ES Brand Logos, Marketplace Icons & PDF/QR Engines
 *  - Enables 100% OFFLINE Flipkart / Amazon / Meesho Label Cropping
 *  - NEVER caches Admin Portal, Apps Script Webhooks, or any POST data!
 * ============================================================================ */

const CACHE_NAME = "ecom-sandip-pwa-v30";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./premium-ui.css?v=28",
  "./premium-ui.js?v=28",
  "./favicon.ico",
  "./favicon-32x32.png",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./es-logo-icon-dark.png",
  "./es-logo-horiz-dark.png",
  "./logo-flipkart-icon.png",
  "./logo-flipkart-bag.png",
  "./logo-flipkart-wide.png",
  "./logo-amazon-icon.png",
  "./logo-amazon-box.png",
  "./logo-amazon-wide.png",
  "./logo-meesho-icon.png",
  "./logo-meesho-wide.png",
  "./privacy-policy.html",
  "./terms.html",
  "./about.html"
];

// Trusted third-party PDF/QR engines required for 100% offline label cropping
const OFFLINE_ENGINE_URLS = [
  "https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Cache local shell reliably
    await Promise.allSettled(
      CORE_ASSETS.map((url) => cache.add(new Request(url, { cache: "reload" })).catch(() => {}))
    );
    // Pre-cache PDF & QR libraries for immediate offline cropping
    await Promise.allSettled(
      OFFLINE_ENGINE_URLS.map(async (url) => {
        try {
          const resp = await fetch(new Request(url, { mode: "cors", credentials: "omit" }));
          if (resp && resp.ok) await cache.put(url, resp);
        } catch (e) {}
      })
    );
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Strictly NEVER cache Admin Portal, Apps Script APIs, or non-http(s) requests
  if (
    (url.protocol !== "https:" && url.protocol !== "http:") ||
    url.hostname.includes("script.google.com") ||
    url.hostname.includes("script.googleusercontent.com") ||
    url.pathname.includes("sandip-hq-portal")
  ) {
    return;
  }

  // 1. Navigation requests (HTML pages): Network-First with Offline Cache fallback
  if (req.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const netResp = await fetch(req);
        if (netResp && netResp.ok && url.origin === self.location.origin) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(req, netResp.clone()).catch(() => {});
        }
        return netResp;
      } catch (e) {
        const cached = await caches.match(req, { ignoreSearch: true });
        return cached || (await caches.match("./index.html"));
      }
    })());
    return;
  }

  // 2. Trusted PDF/QR CDN scripts: Cache-First so offline cropping is instant!
  if (
    url.hostname === "unpkg.com" ||
    url.hostname === "cdnjs.cloudflare.com"
  ) {
    event.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const netResp = await fetch(req);
        if (netResp && netResp.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(req, netResp.clone()).catch(() => {});
        }
        return netResp;
      } catch (e) {
        return new Response("", { status: 503, statusText: "Offline" });
      }
    })());
    return;
  }

  // 3. Same-origin static assets (CSS, JS, Logos, Icons): Stale-While-Revalidate
  if (url.origin === self.location.origin) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(req);
      const netPromise = fetch(req).then((netResp) => {
        if (netResp && netResp.ok) {
          cache.put(req, netResp.clone()).catch(() => {});
        }
        return netResp;
      }).catch(() => null);
      return cached || (await netPromise) || new Response("", { status: 504 });
    })());
  }
});
