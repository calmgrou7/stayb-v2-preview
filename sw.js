/* STAY B. V2 — Service Worker (오프라인 앱 셸 캐시)
   범위: 같은 출처의 정적 자산만 캐시합니다. 외부 링크(tel:, https://…)와 POST는 건드리지 않습니다. */
const CACHE = 'stayb-v2-shell-v3';
const SHELL = [
  './',
  './index.html',
  './students.html',
  './family.html',
  './guides.html',
  './services.html',
  './partners.html',
  './manifest.json',
  './images/hero-home.webp',
  './images/student-campus.webp',
  './images/family-settle.webp',
  './images/community-supper.webp',
  './images/family-care-guide.webp',
  './images/family-visit.webp',
  './images/og-image.jpg',
  './images/logo-mark.svg',
  './images/icons/icon-192.png',
  './images/icons/icon-512.png',
  './images/icons/icon-maskable-512.png',
  './images/icons/apple-touch-icon.png',
  './images/icons/favicon.svg',
  './images/icons/favicon-32.png',
  './images/icons/favicon-16.png',
  './favicon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 페이지 이동: 네트워크 우선, 오프라인이면 요청한 페이지 캐시 → 없으면 index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  // 정적 자산: 캐시 우선, 없으면 네트워크에서 받아 캐시에 저장
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
