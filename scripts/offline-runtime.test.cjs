"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const { createHash, webcrypto } = require("node:crypto");
const vm = require("node:vm");
const root = "/_hors-ligne/";
const site = "https://dojo.test";
const hash = (value) => createHash("sha256").update(value).digest("hex");

function harness() {
  const manifest = JSON.parse(fs.readFileSync("_site" + root + "manifeste.json"));
  const entries = new Map(), changed = new Map(), requests = [];
  let outage = false, fault = async () => {}, quota;
  const cache = {
    async match(url) { return entries.get(url)?.clone(); },
    async put(url, response) {
      if (quota?.(url)) throw new DOMException("Quota simulé", "QuotaExceededError");
      entries.set(url, response.clone());
    },
    async delete(input) { return entries.delete(input.url || input); },
    async keys() { return [...entries.keys()].map((url) => new Request(url)); }
  };
  const context = vm.createContext({
    self: { location: { origin: site }, addEventListener() {}, clients: { matchAll: async () => [] } },
    caches: { open: async () => cache, delete: async () => entries.clear(), has: async () => entries.size > 0 }, URL, Response, Uint8Array, crypto: webcrypto, console, DOMException,
    KANDAKU_LIBRARY: { fiches: manifest.fiches, categories: manifest.categories,
      landing: fs.readFileSync("_site/navigation-hors-ligne/index.html", "utf8") },
    fetch: async (target, options) => {
      requests.push({ url: target.url || target, cache: options?.cache });
      if (outage) throw new TypeError("hors connexion");
      if (target.url) return new Response("Version du serveur");
      if (target === root + "manifeste.json") return Response.json(manifest);
      await fault(target);
      return new Response(changed.get(target) || fs.readFileSync("_site" + target + (target.endsWith("/") ? "index.html" : "")));
    }
  });
  vm.runInContext(fs.readFileSync("scripts/offline-runtime/worker.js", "utf8"), context);
  const runtime = vm.runInContext("({ execute, navigate, load, local })", context);
  const id = "Heian_Shodan";
  const linked = "Hachiji_Dachi";
  const run = (action, fiche = id, mode = "solo", temporary) => {
    const controller = new AbortController();
    return runtime.execute({ action, id: fiche, mode, temporary }, () => {}, controller.signal, () => controller.abort());
  };
  const read = pathname => runtime.navigate({ request: { url: site + pathname } }, new URL(site + pathname));
  const cached = entry => site + root + "contenu/" + entry.sha256;
  return { manifest, changed, cache, requests, read, run, cached, id, linked, load: () => runtime.load(cache),
    local: (entry, solo) => runtime.local(cache, entry, solo),
    setOffline: (value) => { outage = value; },
    setFault: (fn) => { fault = fn; },
    setQuota: (fn) => { quota = fn; },
    addIsolatedKata: () => {
      const id2 = "Heian_Nidan", route = "/techniques/heian-nidan/";
      const bytes = fs.readFileSync("_site" + route + "index.html");
      manifest.files[route] = { url: route, bytes: bytes.length, sha256: hash(bytes) };
      manifest.fiches[id2] = { id: id2, kind: "kata", url: route, label: "Heian Nidan", categories: ["kata"],
        alone: { version: "isolated", urls: [route] },
        withLinks: { version: "shared", included: [linked], urls: [route, ...manifest.fiches[linked].alone.urls] } };

      return id2;
    } };
}

test("socle avec le premier kata, extension et partage jusqu'à la suppression", async () => {
  const h = harness();
  const estimate = await h.run("estimate");
  assert(estimate.bytes > 0);
  assert.equal((await h.run("save")).bytes, estimate.bytes);
  assert(await h.cache.match(h.cached(h.manifest.files[h.manifest.shell.routes["/"]])));
  assert(!(await h.cache.match(h.cached(h.manifest.files["/techniques/hachiji-dachi/"]))));
  h.setOffline(true);
  assert.match(await (await h.read("/")).text(), /Navigation hors ligne/);
  assert.match(await (await h.read("/techniques/heian-shodan/")).text(), /Heian Shodan/);
  h.setOffline(false);
  h.requests.length = 0;
  assert((await h.run("save", h.id, "links")).files > 0);
  assert(!h.requests.some(r => r.url.startsWith("/techniques/Heian_Shodan/")));
  assert.equal((await h.run("save", h.linked)).files, 0);
  assert((await h.run("verify", h.linked)).valid);
  h.setOffline(true);
  await h.run("downgrade");
  await h.run("remove");
  assert.match(await (await h.read("/techniques/hachiji-dachi/")).text(), /Hachiji Dachi/);
  assert.equal((await h.read("/techniques/heian-shodan/")).status, 503);
});

test("les choix de lecture restent par fiche, un rechargement du diagramme ne change pas son mode", async () => {
  const h = harness();
  await h.run("save");
  await h.run("save", h.linked);
  await h.run("preference", h.id, "online");
  h.requests.length = 0;
  assert.equal((await h.run("reload")).files, 0);
  assert.deepEqual(h.requests.map(r => r.url), [root + "manifeste.json"]);
  const status = await h.run("status");
  assert.equal(status.preferences[h.id], "online");
  assert.equal(status.preferences[h.linked], "local");
  assert.equal(status.saved.find(item => item.id === h.id).mode, "solo");
});

test("ancienne copie et deux katas : une technique est partagée, protégée puis conservée après les deux suppressions", async () => {
  const h = harness();
  const second = h.addIsolatedKata();
  await h.run("save", h.id, "links");
  const previous = await h.load();
  // État de la version a96aa8a : les dépendances ne sont pas encore des entrées.
  delete previous.preferences;
  for (const id of Object.keys(previous.shelf)) if (id !== h.id) delete previous.shelf[id];
  await h.cache.put(site + root + "etat", Response.json(previous));
  assert((await h.run("status")).saved.find(item => item.id === h.linked).protected);
  h.requests.length = 0;
  await h.run("save", second, "links");
  assert(!h.requests.some(r => r.url.includes("/Hachiji_Dachi/")));
  await h.run("remove", h.id);
  await assert.rejects(h.run("remove", h.linked), /utilisée/);
  await h.run("remove", second);
  h.setOffline(true);
  const retained = (await h.run("status")).saved.find(item => item.id === h.linked);
  assert(retained.complete && !retained.protected);
  assert.match(await (await h.read(retained.url + "?lecture=locale")).text(), /Hachiji Dachi/);
  await h.run("remove", h.linked);
  assert(!(await h.run("status")).saved.some(item => item.id === h.linked));
});

test("une coupure laisse le diagramme et ne retire que les nouveaux fichiers au nettoyage", async () => {
  const h = harness();
  await h.run("save");
  const previous = await h.load();
  const protectedKeys = new Set((await h.cache.keys()).map(key => key.url));
  const fixture = h.manifest.fiches[h.linked].alone.urls.find(url => url.includes("/Hachiji_Dachi/") && url.endsWith(".webp"));
  h.setFault(async target => {
    if (target === fixture) { await new Promise(resolve => setTimeout(resolve, 70)); throw new TypeError("Coupure simulée"); }
  });
  let error;
  try { await h.run("save", h.id, "links"); } catch (caught) { error = caught; }
  assert(error?.temporary?.length);
  assert.deepEqual((await h.load()).shelf, previous.shelf);
  assert((await h.cache.keys()).some(key => !protectedKeys.has(key.url)));
  await h.run("discard", h.id, null, error.temporary);
  assert.deepEqual(new Set((await h.cache.keys()).map(key => key.url)), protectedKeys);
  assert((await h.run("verify", h.id)).valid);
});

test("un dépassement de quota ne remplace jamais l'enregistrement", async () => {
  const h = harness();
  await h.run("save");
  h.setQuota(url => url.includes("/contenu/"));
  await assert.rejects(h.run("save", h.id, "links"), { name: "QuotaExceededError" });
  assert.equal((await h.load()).shelf[h.id].mode, "solo");
});

test("la copie part sans réseau ; le mode forcé et seul le delta utilisent le serveur", async () => {
  const h = harness();
  await h.run("save");
  h.requests.length = 0;
  assert.doesNotMatch(await (await h.read("/techniques/heian-shodan/")).text(), /fonts\.googleapis/);
  assert.equal(h.requests.length, 0);
  assert.equal(await (await h.read("/techniques/heian-shodan/?lecture=en-ligne")).text(), "Version du serveur");
  assert.equal(h.requests[0].cache, "no-store");
  h.requests.length = 0;
  assert.equal((await h.run("refresh")).files, 0);
  assert.equal(h.requests.length, 1);
  const image = h.manifest.fiches[h.id].alone.urls.find(url => /^\/techniques\/Heian_Shodan\/[^/]+\.webp$/.test(url));
  assert(image);
  const original = h.manifest.files[image];
  const bytes = fs.readFileSync("_site" + image);
  bytes[bytes.length - 1] ^= 1;
  h.manifest.files[image] = { ...original, sha256: hash(bytes) };
  await assert.rejects(h.run("refresh"), /pas celui du manifeste/);
  assert.equal((await h.load()).shelf[h.id].index[image].sha256, original.sha256);
  assert(await h.cache.match(h.cached(original)));
  h.changed.set(image, bytes);
  h.requests.length = 0;
  assert.equal((await h.run("refresh")).files, 1);
  assert.deepEqual(h.requests.map(r => r.url), [root + "manifeste.json", image]);
  assert.equal((await h.load()).shelf[h.id].index[image].sha256, hash(bytes));
});

test("un fichier manquant n'est plus annoncé comme prêt et se répare seul", async () => {
  const h = harness();
  await h.run("save", h.linked);
  const route = h.manifest.files["/techniques/hachiji-dachi/"];
  await h.cache.delete(h.cached(route));
  assert.equal((await h.run("status")).saved[0].complete, false);
  assert.equal((await h.run("verify", h.linked)).valid, false);
  h.requests.length = 0;
  assert.equal((await h.run("repair", h.linked)).files, 1);
  assert.deepEqual(h.requests.map(r => r.url), [root + "manifeste.json", route.download]);
  assert.equal((await h.run("status")).saved[0].complete, true);
});

test("les renvois seuls sont neutralisés dans la réponse locale solo, sans modifier le cache", async () => {
  const h = harness();
  await h.run("save");
  const asset = h.manifest.files["/scripts/diaporama.js"];
  const previous = fs.readFileSync("_site/scripts/diaporama.js", "utf8");
  assert.equal(await (await h.local(asset, false)).text(), previous);
  const solo = await (await h.local(asset, true)).text();
  const reader = vm.createContext({ window: {} });
  vm.runInContext(solo, reader);
  const rendered = vm.runInContext(`Diaporama.prototype.parseLinks(
    '<Hachiji Dachi> <<Position>><Hachiji Dachi> <span class="diaporama-vocab" data-def="main">Te</span>'
  )`, reader);
  assert.equal(rendered, '<span>Hachiji Dachi</span> <span>Position</span> <span class="diaporama-vocab" data-def="main">Te</span>');
  assert.equal(await (await h.cache.match(h.cached(asset))).text(), previous);
});

test("lot avec quota, reprise, partage, suppression sans réseau et réenregistrement", async () => {
  const h = harness();
  const estimate = await h.run("estimateAll");
  const distinct = new Map(Object.values(h.manifest.files).map(f => [f.sha256, f.bytes]));
  assert.equal(estimate.bytes, [...distinct.values()].reduce((a,b) => a+b, 0));
  await h.run("save", "Heian_Godan", "solo");
  const fail = h.cached(h.manifest.files["/techniques/haishu/"]);
  h.setQuota(url => url === fail);
  await assert.rejects(h.run("saveAll"), { name: "QuotaExceededError" });
  assert((await h.run("storage")).interrupted);
  const partial = (await h.run("status")).saved;
  assert(partial.length > 1 && partial.every(i => i.complete && i.id !== "Haishu"));
  h.setQuota(null);
  h.requests.length = 0;
  const remaining = await h.run("estimateAll");
  assert.equal((await h.run("saveAll")).bytes, remaining.bytes);
  assert(!h.requests.some(r => r.url.includes("/Heian_Godan/")));
  const all = (await h.run("status")).saved;
  const { fiches } = require("../src/_data/catalogue.js")();
  const expected = kata => fiches.filter(f => f.categories.includes("kata") === kata).map(f => f.id).sort();
  const savedIds = items => Array.from(items, item => item.id).sort();
  assert.equal(all.length, fiches.length);
  assert.deepEqual(savedIds(all.filter(i => i.complete && i.kind === "technique")), expected(false));
  assert.deepEqual(savedIds(all.filter(i => i.complete && i.mode === "links")), expected(true));
  assert(!(await h.run("storage")).interrupted);
  h.requests.length = 0;
  assert.equal((await h.run("saveAll")).files, 0);
  assert.equal(h.requests.length, 1);
  h.setOffline(true);
  await h.run("clearAll");
  assert.equal((await h.run("status")).saved.length, 0);
  assert.equal((await h.run("storage")).bytes, 0);
  h.setOffline(false);
  await h.run("save", "Zuki");
  assert((await h.run("verify", "Zuki")).valid);
});
