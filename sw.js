// Service worker — cache do app para funcionar offline.
// Estratégia: network-first com fallback para o cache (mantém fresco quando online,
// funciona offline quando não há rede). A senha é sempre exigida ao abrir.
//
// IMPORTANTE: ao publicar uma atualização, troque o número da versão abaixo para
// forçar a renovação do cache nos dispositivos.
const CACHE = "cuidado-v15";
const ASSETS = [
  ".",
  "index.html",
  "css/styles.css",
  "js/app.js",
  "js/crypto.js",
  "data/dados.enc.json",
  "data/img/vivest-frente.enc.json",
  "data/img/vivest-verso.enc.json",
  "data/img/mediservice-frente.enc.json",
  "data/img/mediservice-verso.enc.json",
  "data/img/cassi-frente.enc.json",
  "data/img/cassi-verso.enc.json",
  "data/img/cra-identidade.enc.json",
  "data/img/cnh.enc.json",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((resp) => {
        const copy = resp.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        return resp;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("index.html")))
  );
});
