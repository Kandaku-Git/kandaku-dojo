"use strict";

const ROOT = "/_hors-ligne/";
const CACHE = "kandaku-dojo-bibliotheque-1";
const STATE = ROOT + "etat";
const BLOB = ROOT + "contenu/";
const PIN = ROOT + "session/";
const LANDING = "/navigation-hors-ligne/";

const jobs = new Map();
const seen = new Map();
let sequence = Promise.resolve();

const open = () => caches.open(CACHE);
const key = (part) => self.location.origin + part;
const address = (entry) => key(BLOB + entry.sha256);
const digest = async (data) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", data)),
  (byte) => byte.toString(16).padStart(2, "0")).join("");
const json = (value) => new Response(JSON.stringify(value), { headers: { "Content-Type": "application/json" } });
const getJson = async (cache, name, fallback) => (await cache.match(key(name)))?.json() ?? fallback;
const catalog = () => typeof KANDAKU_LIBRARY === "undefined" ? { fiches: {}, categories: [] } : KANDAKU_LIBRARY;
async function load(cache) {
  const state = await getJson(cache, STATE, { shelf: {}, shell: null });
  state.preferences ??= {};
  retainTechniques(state, catalog().fiches);
  return state;
}
const commit = (cache, state) => cache.put(key(STATE), json(state)); // Un seul pointeur après validation de tous les octets.

self.addEventListener("install", (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

function media(url) {
  if (url.endsWith("/")) return "text/html; charset=utf-8";
  return ({
    js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", png: "image/png",
    jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml",
    woff2: "font/woff2"
  })[url.split(".").at(-1)] || "application/octet-stream";
}

function unique(index) {
  return [...new Map(Object.values(index).map((entry) => [entry.sha256, entry])).values()];
}

async function present(cache, entry, deep = false) {
  const found = await cache.match(address(entry));
  if (!found || found.headers.get("X-Kandaku-Bytes") !== String(entry.bytes)) return false;
  if (!deep) return true;
  const bytes = await found.arrayBuffer();
  return bytes.byteLength === entry.bytes && await digest(bytes) === entry.sha256;
}

async function missing(cache, index, deep = false) {
  const items = unique(index);
  const absent = [];
  for (let i = 0; i < items.length; i += 24) {
    const group = items.slice(i, i + 24);
    const checks = await Promise.all(group.map(entry => present(cache, entry, deep)));
    absent.push(...group.filter((_, n) => !checks[n]));
  }
  return absent;
}

function fileEntry(manifest, url) {
  const entry = manifest.files[url];
  if (!/^\/(?:[A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]*$/.test(url) ||
      url.split("/").some(part => part === "." || part === "..") ||
      !entry || entry.url !== url || !/^[0-9a-f]{64}$/.test(entry.sha256) ||
      !Number.isSafeInteger(entry.bytes) || entry.bytes <= 0 ||
      (entry.download && entry.download !== ROOT + "documents/" + entry.sha256 + ".txt")) {
    throw new Error("Ressource invalide dans le manifeste.");
  }
  return entry;
}

async function freshManifest(signal) {
  const timeout = typeof AbortSignal !== "undefined" && AbortSignal.any && AbortSignal.timeout
    ? AbortSignal.any([signal, AbortSignal.timeout(20000)]) : signal;
  const response = await fetch(ROOT + "manifeste.json", { cache: "no-cache", redirect: "error", signal: timeout });
  if (!response.ok) throw new Error("Manifeste indisponible sur le serveur.");
  const data = await response.json();
  if (data.schema !== 3 || !data.shell || !data.reader || !data.fiches || !data.files) {
    throw new Error("Le manifeste n'est pas compatible.");
  }
  return data;
}

function makePlan(manifest, id, mode) {
  const fiche = manifest.fiches[id];
  const kind = fiche?.kind;
  if (!kind || !fiche || !["solo", "links"].includes(mode) || (kind !== "kata" && mode === "links")) {
    throw new Error("Cette fiche ou ce mode est indisponible.");
  }
  const assets = (urls) => Object.fromEntries([...new Set(urls)].map((url) => [url, fileEntry(manifest, url)]));
  const alone = assets([...manifest.reader.urls, ...fiche.alone.urls]);
  const included = mode === "links" ? fiche.withLinks.included : [];
  const bundle = mode === "links" ? assets([...manifest.reader.urls, ...fiche.withLinks.urls]) : alone;
  const shell = { version: manifest.shell.version, index: assets(manifest.shell.urls), routes: manifest.shell.routes };
  const record = {
    id, mode, kind, label: fiche.label, url: fiche.url, version: (mode === "links" ? fiche.withLinks : fiche.alone).version,
    soloVersion: fiche.alone.version, alone, index: bundle, categories: fiche.categories,
    routes: [fiche.url, ...included.map((link) => manifest.fiches[link].url)]
  };
  if (!record.index[record.url] || record.routes.some(route => !record.index[route]) ||
      Object.values(shell.routes).some(route => !shell.index[route])) throw new Error("Une page manque au manifeste.");
  return { shell, record, index: { ...shell.index, ...record.index } };
}

async function download(cache, entry, signal, added) {
  const response = await fetch(entry.download || entry.url, { cache: "no-store", redirect: "error", signal });
  if (!response.ok) throw new Error("Téléchargement impossible (" + response.status + ") pour " + entry.url);
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength !== entry.bytes || await digest(bytes) !== entry.sha256) {
    throw new Error("Le fichier reçu n'est pas celui du manifeste : " + entry.url);
  }
  signal.throwIfAborted();
  const alreadyStored = await cache.match(address(entry));
  await cache.put(address(entry), new Response(bytes, { headers: { "X-Kandaku-Bytes": String(entry.bytes) } }));
  if (!alreadyStored) added.add(entry.sha256);
}

const usersOf = (state, route) => Object.values(state.shelf)
  .filter(item => item.kind === "kata" && item.mode === "links" && item.url !== route && item.routes.includes(route));

// Anciennes bibliothèques : les fichiers étaient déjà présents, mais seule la
// fiche du kata était indexée. Retenir la technique sans faire de requête.
function retainTechniques(state, fiches, refreshed) {
  for (const kata of (refreshed ? [refreshed] : Object.values(state.shelf))) {
    if (kata.kind !== "kata" || kata.mode !== "links") continue;
    for (const fiche of Object.values(fiches)) {
      if (fiche.kind !== "technique" || !kata.routes.includes(fiche.url) ||
          !kata.index[fiche.url] || (state.shelf[fiche.id] && (!refreshed || !state.shelf[fiche.id].retained))) continue;
      const entries = Object.values(kata.index).filter(entry => entry.url === fiche.url ||
        entry.url.startsWith(fiche.folder) || (!entry.url.endsWith("/") && !entry.url.startsWith("/techniques/")));
      if (!entries.some(entry => entry.url.startsWith(fiche.folder) && entry.url.endsWith(".js"))) continue;
      const alone = Object.fromEntries(entries.map(entry => [entry.url, entry]));
      state.shelf[fiche.id] = { id: fiche.id, label: fiche.label, url: fiche.url, kind: "technique",
        mode: "solo", index: alone, alone, routes: [fiche.url], categories: fiche.categories, retained: true };
    }
  }
}

function publicRecord(state, record, complete) {
  return { id: record.id, kind: record.kind, mode: record.mode, label: record.label, url: record.url, complete,
    protected: usersOf(state, record.url).length > 0, categories: record.categories ?? catalog().fiches[record.id]?.categories ?? [] };
}

async function collect(cache, state, only) {
  const keep = new Set([key(STATE)]);
  const include = (index = {}) => unique(index).forEach(entry => keep.add(address(entry)));
  include(state.shell?.index);
  for (const record of Object.values(state.shelf)) include(record.index);
  const active = new Set((await self.clients.matchAll({ type: "window", includeUncontrolled: true })).map(client => client.id));
  const keys = await cache.keys();
  for (const request of keys.filter(item => item.url.startsWith(key(PIN)))) {
    const id = request.url.slice(key(PIN).length);
    const pin = await getJson(cache, PIN + id, null);
    if (pin && (active.has(id) || Date.now() - pin.created < 60000)) include(pin.index);
    else if (!only) { seen.delete(id); await cache.delete(request); }
  }
  await Promise.all(keys.filter(request => request.url.startsWith(key(BLOB)) && !keep.has(request.url) &&
      (!only || only.has(request.url.slice(key(BLOB).length))))
    .map(request => cache.delete(request)));
}

async function tidy(cache, state) {
  try { await collect(cache, state); } catch (error) { console.warn("[Kandaku hors ligne] Nettoyage différé", error); }
}

async function transfer(cache, todo, signal, added, abortJob, report) {
  let downloaded = 0;
  let cursor = 0;
  let failure;
  async function lane() {
    while (!failure && cursor < todo.length) {
      const entry = todo[cursor++];
      try {
        await download(cache, entry, signal, added);
        downloaded += entry.bytes;
        report(downloaded);
      } catch (error) {
        failure ??= error;
        abortJob();
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, todo.length) }, lane));
  if (failure) throw failure;
}

const MANAGEMENT = "/gestion-des-enregistrements/";
let globalJob = false;

async function storageBytes(cache) {
  let total = 0;
  const keys = (await cache.keys()).filter(r => r.url.startsWith(key(BLOB)));
  for (let i = 0; i < keys.length; i += 16) {
    await Promise.all(keys.slice(i, i + 16).map(async r => {
      const response = await cache.match(r.url);
      total += Number(response?.headers.get("X-Kandaku-Bytes")) || 0;
    }));
  }
  return total;
}

async function batch(cache, state, estimate, progress, signal, abortJob) {
  if (!estimate) {
    state.interrupted = true;
    await commit(cache, state);
  }
  const manifest = await freshManifest(signal);
  const plans = Object.values(manifest.fiches)
    .sort((a, b) => Number(a.kind === "kata") - Number(b.kind === "kata"))
    .map(f => makePlan(manifest, f.id, f.kind === "kata" ? "links" : "solo"));
  const entries = unique(plans.flatMap(plan => Object.values(plan.index)));
  const pending = new Set();
  let bytes = 0;
  for (let i = 0; i < entries.length; i += 12) {
    signal.throwIfAborted();
    for (const entry of await missing(cache, entries.slice(i, i + 12), true)) {
      pending.add(entry.sha256);
      bytes += entry.bytes;
    }
  }
  const files = pending.size;
  if (estimate) return { bytes, files };
  let done = 0;
  const added = new Set();
  for (const plan of plans) {
    signal.throwIfAborted();
    const todo = unique(plan.index).filter(entry => pending.has(entry.sha256));
    await transfer(cache, todo, signal, added, abortJob, () => {});
    signal.throwIfAborted();
    if ((await missing(cache, plan.index)).length) throw new Error("Fiche incomplète.");
    for (const entry of todo) pending.delete(entry.sha256);
    const { id } = plan.record;
    const current = state.shelf[id];
    const unchanged = !todo.length && state.shell?.version === plan.shell.version &&
      current?.version === plan.record.version && current.mode === plan.record.mode &&
      Object.keys(plan.record.index).every(url => current.index[url]?.sha256 === plan.record.index[url].sha256);
    state.interrupted = ++done < plans.length;
    if (!unchanged) {
      state.shell = plan.shell;
      state.shelf[id] = plan.record;
      state.preferences[id] ??= "local";
    }
    if (!unchanged || !state.interrupted) await commit(cache, state);
    progress(done, plans.length);
  }
  await tidy(cache, state);
  return { bytes, files };
}

async function execute(message, progress, signal, abortJob) {
  const { action, id, mode } = message;
  const cache = await open();
  const state = await load(cache);
  const record = Object.hasOwn(state.shelf, id) ? state.shelf[id] : undefined;
  if (action === "discard") {
    const hashes = Array.isArray(message.temporary) ? message.temporary.filter(hash => typeof hash === "string" && /^[0-9a-f]{64}$/.test(hash)) : [];
    await collect(cache, state, new Set(hashes));
    return {};
  }
  if (action === "status") {
    const records = Object.values(state.shelf);
    const entries = records.flatMap(item => Object.values(item.index));
    const absent = new Set((await missing(cache, entries)).map(entry => entry.sha256));
    const intact = index => Object.values(index).every(entry => !absent.has(entry.sha256));
    const saved = records.map(item => {
      const complete = intact(item.index);
      return { ...publicRecord(state, item, complete),
        diagramReady: item.kind === "kata" && (complete || intact(item.alone)) };
    });
    return { saved, preferences: state.preferences, categories: catalog().categories };
  }
  if (action === "storage") return { bytes: await storageBytes(cache), interrupted: !!state.interrupted };
  if (action === "estimateAll" || action === "saveAll") {
    return batch(cache, state, action === "estimateAll", progress, signal, abortJob);
  }
  if (action === "clearAll") {
    await caches.delete(CACHE);
    seen.clear();
    if (await caches.has(CACHE)) throw new Error("Suppression non confirmée.");
    return {};
  }
  if (!Object.hasOwn(catalog().fiches, id) && !record) throw new Error("Fiche inconnue.");
  if (action === "preference") {
    if (!["online", "local"].includes(mode) || (mode === "local" && (!record || (await missing(cache, record.index)).length))) {
      throw new Error("Cette copie locale n'est pas disponible.");
    }
    state.preferences[id] = mode;
    if (record && state.preferences[id] === "local" && !record.index[record.url]) throw new Error("Fiche locale incomplète.");
    await commit(cache, state);
    return {};
  }
  if (action === "verify") {
    if (!record) throw new Error("Aucun enregistrement indépendant.");
    const [pack, shell] = await Promise.all([
      missing(cache, record.index, true), missing(cache, state.shell?.index || {}, true)
    ]);
    // Un octet corrompu ne doit plus pouvoir être déclaré disponible par son seul nom.
    await Promise.all([...pack, ...shell].map(entry => cache.delete(address(entry))));
    return { valid: !!state.shell && !pack.length && !shell.length, missing: pack.length + shell.length };
  }
  if (action === "remove" || action === "downgrade") {
    if (!record) throw new Error("La fiche n'a pas d'enregistrement indépendant.");
    if (action === "remove") {
      if (usersOf(state, record.url).length) throw new Error("Cette technique est utilisée par un kata enregistré.");
      delete state.shelf[id];
      if (!Object.keys(state.shelf).length) state.shell = null;
    } else {
      if (record.mode !== "links" || (await missing(cache, record.alone)).length) {
        throw new Error("La copie du kata seul est incomplète. Répare d'abord la fiche.");
      }
      state.shelf[id] = { ...record, version: record.soloVersion, mode: "solo", index: record.alone, routes: [record.url] };
    }
    await commit(cache, state);
    await tidy(cache, state);
    return {};
  }
  if (!["estimate", "save", "repair", "refresh", "reload"].includes(action)) throw new Error("Commande inconnue.");
  const reloading = ["repair", "refresh", "reload"].includes(action);
  if (reloading && !record) return { files: 0, bytes: 0 };
  const manifest = await freshManifest(signal);
  const plan = makePlan(manifest, id, reloading ? record.mode : mode);
  const todo = await missing(cache, plan.index, action === "repair" || action === "reload");
  const bytes = todo.reduce((sum, entry) => sum + entry.bytes, 0);
  if (action === "estimate") return { files: todo.length, bytes };
  progress(0, bytes);
  const added = new Set();
  try {
    await transfer(cache, todo, signal, added, abortJob, done => progress(done, bytes));
    signal.throwIfAborted();
    if ((await missing(cache, plan.index)).length) throw new Error("L'enregistrement est incomplet.");
    signal.throwIfAborted();
    state.shell = plan.shell;
    if (record?.retained && reloading) plan.record.retained = true;
    state.shelf[id] = plan.record;
    if (!reloading && !Object.hasOwn(state.preferences, id)) state.preferences[id] = "local";
    retainTechniques(state, manifest.fiches, plan.record);
    await commit(cache, state);
  } catch (error) {
    if (action === "refresh") await collect(cache, await load(cache), added).catch(() => {});
    else error.temporary = [...added];
    throw error;
  }
  await tidy(cache, state);
  return { files: todo.length, bytes };
}

self.addEventListener("message", (event) => {
  const message = event.data;
  const sender = event.source?.id;
  if (!sender || message?.protocol !== "kandaku-offline-1" || typeof message.job !== "string") return;
  if (message.action === "cancel") {
    jobs.get(sender + ":" + message.job)?.abort(new DOMException("Téléchargement annulé.", "AbortError"));
    return;
  }
  const port = event.ports[0];
  if (!port) return;
  const exclusive = ["saveAll", "clearAll"].includes(message.action);
  if (exclusive && globalJob) {
    port.postMessage({ error: "Une opération globale est déjà en cours." });
    port.close();
    return;
  }
  if (exclusive) globalJob = true;
  const jobKey = sender + ":" + message.job;
  const controller = new AbortController();
  jobs.set(jobKey, controller);
  const run = async () => {
    try {
      controller.signal.throwIfAborted();
      const result = await execute(message, (done, total) => port.postMessage({ progress: { done, total } }),
        controller.signal, () => controller.abort());
      port.postMessage({ result });
    } catch (error) {
      port.postMessage({ error: error?.name === "QuotaExceededError" ? "Espace de stockage insuffisant" :
        error?.name === "TypeError" ? "Téléchargement interrompu : connexion au serveur indisponible." : error.message,
        temporary: error.temporary });
    } finally { if (exclusive) globalJob = false; jobs.delete(jobKey); port.close(); }
  };
  const work = sequence.then(run, run);
  sequence = work.catch(() => {});
  event.waitUntil(work);
});

async function pin(cache, event, index, kataSolo = false) {
  const id = event.resultingClientId;
  if (!id) return;
  const view = { index, kataSolo, created: Date.now() };
  seen.set(id, view);
  await cache.put(key(PIN + id), json(view));
}

const plainTechnicalLinks = String.raw`
;(() => {
  const parseLinks = Diaporama.prototype.parseLinks;
  Diaporama.prototype.parseLinks = function (text) {
    return parseLinks.call(this, text).replace(/<span class="diaporama-link" data-target="[^"]*">/g, "<span>");
  };
})();
`;

const localResponse = (url, body) => new Response(body, {
  headers: { "Content-Type": media(url), "Cache-Control": "no-store" }
});

async function local(cache, entry, kataSolo = false) {
  const response = await cache.match(address(entry));
  if (!response) return undefined;
  let body = response.body;
  // La copie locale se lit sans requête bloquante vers les polices externes.
  if (entry.url.endsWith("/")) {
    body = (await response.text()).replace(/<link\b[^>]*\bhttps:\/\/fonts\.(?:googleapis|gstatic)\.com[^>]*>/gi, "");
  } else if (entry.url.endsWith(".css")) {
    body = (await response.text()).replace(/@import\s+url\([^)]*fonts\.googleapis\.com[^)]*\)\s*;/gi, "");
  } else if (kataSolo && entry.url === "/scripts/diaporama.js") {
    // Étend uniquement la réponse servie au document local en mode solo,
    // y compris si son KPlayer a été enregistré avant le correctif.
    body = (await response.text()) + plainTechnicalLinks;
  }
  return localResponse(entry.url, body);
}

function unavailable(path, forced = false) {
  const message = forced ? "Connexion réseau impossible" : "Cette page n'est pas enregistrée.";
  return new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width">' +
    "<title>Kandaku Dojo hors ligne</title><p>" + message + "</p>" +
    '<a href="' + LANDING + '">Navigation hors ligne</a>', {
    status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
  });
}

const forced = (url) => url.searchParams.get("lecture") === "en-ligne";

async function landing(cache, event, state) {
  const html = catalog().landing;
  if (!html) return unavailable(LANDING);
  try { if (cache) await pin(cache, event, state?.shell?.index || {}); } catch { /* La vue est déjà épinglée. */ }
  return localResponse(LANDING, html);
}

async function navigate(event, url) {
  if (forced(url)) {
    try {
      const response = await fetch(event.request, { cache: "no-store" });
      return [502, 503, 504].includes(response.status) ? unavailable(url.pathname, true) : response;
    }
    catch { return unavailable(url.pathname, true); }
  }
  let cache, state;
  try { cache = await open(); state = await load(cache); } catch { /* Stockage inaccessible : liens natifs. */ }
  if (url.pathname === LANDING) return landing(cache, event, state);
  if (state) {
    const packs = Object.values(state.shelf);
    packs.sort((a, b) => Number(b.url === url.pathname) - Number(a.url === url.pathname));
    for (const pack of packs.filter(item => item.routes.includes(url.pathname))) {
      if ((await missing(cache, pack.index)).length || !await present(cache, pack.index[url.pathname], true)) continue;
      const result = await local(cache, pack.index[url.pathname]);
      if (result) {
        try { await pin(cache, event, pack.index, pack.kind === "kata" && pack.mode === "solo" && pack.url === url.pathname); }
        catch { /* La vue en mémoire est déjà épinglée. */ }
        return result;
      }
    }
  }
  if (url.searchParams.get("lecture") === "locale") return landing(cache, event, state);
  let network;
  try {
    network = await fetch(event.request);
    if (network.ok || ![401, 403, 502, 503, 504].includes(network.status)) return network;
  } catch { /* Le socle prend le relais quand la navigation normale ne répond pas. */ }
  const shellRoute = state?.shell?.routes[url.pathname];
  if (url.pathname !== MANAGEMENT && shellRoute && catalog().landing) return landing(cache, event, state);
  if (url.pathname === MANAGEMENT && catalog().management) {
    await pin(cache, event, state?.shell?.index || {}).catch(() => {});
    return localResponse(MANAGEMENT, catalog().management);
  }
  if (shellRoute && !(await missing(cache, state.shell.index)).length) {
    const result = await local(cache, state.shell.index[shellRoute]);
    if (result) {
      try { await pin(cache, event, state.shell.index); } catch { /* Voir ci-dessus. */ }
      return result;
    }
  }
  return network || unavailable(url.pathname);
}

async function resource(event, url) {
  let client;
  try { client = await self.clients.get(event.clientId); } catch { /* Navigation terminée. */ }
  if (!client) return fetch(event.request);
  if (forced(new URL(client.url))) return fetch(event.request, { cache: "no-store" });
  let view = seen.get(client.id);
  try {
    if (view === undefined) {
      view = await getJson(await open(), PIN + client.id, null);
      seen.set(client.id, view);
    }
    if (view && typeof KANDAKU_PANEL !== "undefined" && Object.hasOwn(KANDAKU_PANEL, url.pathname)) {
      return localResponse(url.pathname, KANDAKU_PANEL[url.pathname]);
    }
    if (view?.index[url.pathname]) {
      const response = await local(await open(), view.index[url.pathname], view.kataSolo);
      if (response) return response;
    }
  } catch { /* Une éviction laisse fonctionner la lecture en ligne. */ }
  return fetch(event.request);
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname === ROOT + "manifeste.json" ||
      url.pathname.startsWith(ROOT + "documents/") || url.pathname === "/kandaku-hors-ligne-sw.js") return;
  if (event.request.mode === "navigate") {
    if (url.pathname === MANAGEMENT || url.pathname === "/" || url.pathname === "/mes-fiches-hors-ligne/" || url.pathname === LANDING ||
        /^\/techniques\/(?:[a-z0-9-]+\/)?$/.test(url.pathname)) {
      event.respondWith(navigate(event, url).catch(() => fetch(event.request).catch(() => unavailable(url.pathname))));
    }
  } else if (event.clientId && /^(?:\/_hors-ligne\/commandes\.|\/scripts\/|\/images\/|\/assets-versionnes\/|\/techniques\/)/.test(url.pathname)) {
    event.respondWith(resource(event, url));
  }
});
