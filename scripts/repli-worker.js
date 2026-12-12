"use strict";

// À publier uniquement sur une sortie de repli sans commandes hors ligne.
// Sans gestionnaire fetch, les onglets contrôlés utilisent déjà le réseau.
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    await self.registration.unregister();
  })());
});
