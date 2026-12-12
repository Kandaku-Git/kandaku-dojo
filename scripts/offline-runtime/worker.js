"use strict";

const ROOT = "/_hors-ligne/";
const CACHE = "kandaku-dojo-bibliotheque-1";
const STATE = ROOT + "etat";
const BLOB = ROOT + "contenu/";
const PIN = ROOT + "session/";
const PILOT = { Heian_Shodan: "kata", Hachiji_Dachi: "technique" };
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
const load = (cache) => getJson(cache, STATE, { shelf: {}, shell: null });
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
  const checks = await Promise.all(items.map((entry) => present(cache, entry, deep)));
  return items.filter((_, n) => !checks[n]);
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
  const response = await fetch(ROOT + "manifeste.json", { cache: "no-store", redirect: "error", signal });
  if (!response.ok) throw new Error("Manifeste indisponible sur le serveur.");
  const data = await response.json();
  if (data.schema !== 3 || !data.shell || !data.reader || !data.fiches || !data.files) {
    throw new Error("Le manifeste du pilote n'est pas compatible.");
  }
  return data;
}

function makePlan(manifest, id, mode) {
  const fiche = manifest.fiches[id];
  const kind = PILOT[id];
  if (!kind || !fiche || !["solo", "links"].includes(mode) || (kind !== "kata" && mode === "links")) {
    throw new Error("Cette fiche ou ce mode ne fait pas partie du pilote.");
  }
  const assets = (urls) => Object.fromEntries([...new Set(urls)].map((url) => [url, fileEntry(manifest, url)]));
  const alone = assets([...manifest.reader.urls, ...fiche.alone.urls]);
  const included = mode === "links" ? fiche.withLinks.included : [];
  const bundle = mode === "links" ? assets([...manifest.reader.urls, ...fiche.withLinks.urls]) : alone;
  const shell = { version: manifest.shell.version, index: assets(manifest.shell.urls), routes: manifest.shell.routes };
  const record = {
    id, mode, kind, label: fiche.label, url: fiche.url, version: (mode === "links" ? fiche.withLinks : fiche.alone).version,
    soloVersion: fiche.alone.version, alone, index: bundle,
    routes: [fiche.url, ...included.map((link) => manifest.fiches[link].url)]
  };
  if (!record.index[record.url] || record.routes.some(route => !record.index[route]) ||
      Object.values(shell.routes).some(route => !shell.index[route])) throw new Error("Une page manque au manifeste.");
  return { shell, record, index: { ...shell.index, ...record.index } };
}

async function download(cache, entry, signal) {
  const response = await fetch(entry.download || entry.url, { cache: "no-store", redirect: "error", signal });
  if (!response.ok) throw new Error("Téléchargement impossible (" + response.status + ") pour " + entry.url);
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength !== entry.bytes || await digest(bytes) !== entry.sha256) {
    throw new Error("Le fichier reçu n'est pas celui du manifeste : " + entry.url);
  }
  signal.throwIfAborted();
  await cache.put(address(entry), new Response(bytes, { headers: { "X-Kandaku-Bytes": String(entry.bytes) } }));
}

function publicRecord(record, complete) {
  return { id: record.id, kind: record.kind, mode: record.mode, label: record.label, url: record.url, complete };
}

function owner(state, id) {
  return state.shelf[id] || Object.values(state.shelf)
    .find((record) => record.routes.includes("/techniques/" + id.toLowerCase().replaceAll("_", "-") + "/"));
}

async function collect(cache, state) {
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
    else { seen.delete(id); await cache.delete(request); }
  }
  await Promise.all(keys.filter(request => request.url.startsWith(key(BLOB)) && !keep.has(request.url))
    .map(request => cache.delete(request)));
}

async function tidy(cache, state) {
  try { await collect(cache, state); } catch (error) { console.warn("[Kandaku hors ligne] Nettoyage différé", error); }
}

async function execute(message, progress, signal, abortJob) {
  const { action, id, mode } = message;
  const cache = await open();
  const state = await load(cache);
  const record = state.shelf[id];
  if (action === "status") {
    const saved = await Promise.all(Object.values(state.shelf).map(async (item) =>
      publicRecord(item, (await missing(cache, item.index)).length === 0)));
    const stored = new Map([state.shell, ...Object.values(state.shelf)].filter(Boolean)
      .flatMap(item => Object.values(item.index).map(entry => [entry.sha256, entry])));
    const inherited = Object.keys(PILOT).filter(candidate => !state.shelf[candidate] &&
      saved.some(item => item.complete && state.shelf[item.id].routes.includes(
        "/techniques/" + candidate.toLowerCase().replaceAll("_", "-") + "/")));
    return { saved, inherited, bytes: [...stored.values()].reduce((sum, item) => sum + item.bytes, 0) };
  }
  if (!Object.hasOwn(PILOT, id)) throw new Error("Fiche hors pilote.");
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
  if (!["estimate", "save", "repair", "refresh"].includes(action)) throw new Error("Commande inconnue.");
  const current = action === "refresh" ? owner(state, id) : record;
  if (["refresh", "repair"].includes(action) && !current) return { files: 0, bytes: 0 };
  const manifest = await freshManifest(signal);
  const plan = makePlan(manifest, current?.id ?? id, ["repair", "refresh"].includes(action) ? current.mode : mode);
  const todo = await missing(cache, plan.index, action === "repair");
  const bytes = todo.reduce((sum, entry) => sum + entry.bytes, 0);
  if (action === "estimate") return { files: todo.length, bytes };
  progress(0, bytes);
  let downloaded = 0;
  let cursor = 0;
  let failure;
  async function lane() {
    while (!failure && cursor < todo.length) {
      const entry = todo[cursor++];
      try {
        await download(cache, entry, signal);
        downloaded += entry.bytes;
        progress(downloaded, bytes);
      } catch (error) {
        failure ??= error;
        abortJob();
      }
    }
  }
  try {
    await Promise.all(Array.from({ length: Math.min(4, todo.length) }, lane));
    if (failure) throw failure;
    signal.throwIfAborted();
    if ((await missing(cache, plan.index)).length) throw new Error("L'enregistrement est incomplet.");
    signal.throwIfAborted();
    await commit(cache, { shell: plan.shell, shelf: { ...state.shelf, [plan.record.id]: plan.record } });
  } finally {
    await tidy(cache, await load(cache));
  }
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
      port.postMessage({ error: error?.name === "QuotaExceededError" ? "Espace de stockage insuffisant." : error.message });
    } finally { jobs.delete(jobKey); port.close(); }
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
  const message = forced ? "Le serveur ne répond pas. Tu peux reprendre la lecture locale." : "Cette page n'est pas enregistrée.";
  const link = forced ? '<a href="' + path + '">Ouvrir la fiche locale</a> · ' : "";
  return new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width">' +
    "<title>Kandaku Dojo hors ligne</title><p>" + message + "</p>" + link +
    '<a href="/mes-fiches-hors-ligne/">Mes fiches hors ligne</a>', {
    status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
  });
}

const forced = (url) => url.searchParams.get("lecture") === "en-ligne";

async function navigate(event, url) {
  if (forced(url)) {
    try { return await fetch(event.request, { cache: "no-store" }); }
    catch { return unavailable(url.pathname, true); }
  }
  let cache, state;
  try { cache = await open(); state = await load(cache); } catch { /* Stockage inaccessible : liens natifs. */ }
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
  let network;
  try {
    network = await fetch(event.request);
    if (network.ok || ![401, 403, 502, 503, 504].includes(network.status)) return network;
  } catch { /* Le socle prend le relais quand la navigation normale ne répond pas. */ }
  const shellRoute = state?.shell?.routes[url.pathname];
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
    if (url.pathname === "/" || url.pathname === "/mes-fiches-hors-ligne/" ||
        /^\/techniques\/(?:[a-z0-9-]+\/)?$/.test(url.pathname)) {
      event.respondWith(navigate(event, url).catch(() => fetch(event.request).catch(() => unavailable(url.pathname))));
    }
  } else if (event.clientId && /^(?:\/_hors-ligne\/commandes\.|\/scripts\/|\/images\/|\/assets-versionnes\/|\/techniques\/)/.test(url.pathname)) {
    event.respondWith(resource(event, url));
  }
});
