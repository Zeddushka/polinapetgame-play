'use strict';

const scope = self.registration.scope;
const prefix = 'polinapetgame:' + scope + ':';
const build = '1-f9249094f617b232';
const cacheName = prefix + build;
const files = {"manifest.webmanifest":"sha256-dtAJHoUY2v4A9Yq+tQ6WA3tYkeS9AxxDgC4+nVKK9yI=","icon-192.png":"sha256-5stkv29T5DF8ocveU5KrnkANdX4WRPv7pgiTXxalj5A=","icon-512.png":"sha256-aR/1ReRurRgwhdCGYqdcaI7tjEUykWUUHotm21BPjso=","index.html":"sha256-hmwZXyl07v+kevIXEYd48UmwVL85IDORnTK297GWQmQ="};

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      // Добавляем все четыре файла одной операцией. Даже ответ 200 со старой
      // версией файла прервёт установку, если его контрольная сумма не совпала.
      await cache.addAll(Object.entries(files).map(([file, integrity]) =>
        new Request(new URL(file, scope), { cache: 'reload', integrity })));
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'polinapetgame:version') {
    event.source?.postMessage({ type: 'polinapetgame:version', build });
  }
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  url.search = '';
  const file = url.href.slice(scope.length) || 'index.html';
  if (!Object.hasOwn(files, file)) return;
  event.respondWith(caches.open(cacheName)
    .then(cache => cache.match(new URL(file, scope).href))
    .then(hit => hit || fetch(request)));
});
