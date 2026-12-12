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
  let outage = false;
  const cache = {
    async match(url) { return entries.get(url)?.clone(); },
    async put(url, response) { entries.set(url, response.clone()); },
    async delete(input) { return entries.delete(input.url || input); },
    async keys() { return [...entries.keys()].map((url) => new Request(url)); }
  };
  const context = vm.createContext({
    self: { location: { origin: site }, addEventListener() {}, clients: { matchAll: async () => [] } },
    caches: { open: async () => cache }, URL, Response, Uint8Array, crypto: webcrypto, console,
    fetch: async (target, options) => {
      requests.push({ url: target.url || target, cache: options?.cache });
      if (outage) throw new TypeError("hors connexion");
      if (target.url) return new Response("Version du serveur");
      if (target === root + "manifeste.json") return Response.json(manifest);
      return new Response(changed.get(target) || fs.readFileSync("_site" + target));
    }
  });
  vm.runInContext(fs.readFileSync("scripts/offline-runtime/worker.js", "utf8"), context);
  const runtime = vm.runInContext("({ execute, navigate, load, local })", context);
  const id = "Heian_Shodan";
  const linked = "Hachiji_Dachi";
  const run = (action, fiche = id, mode = "solo") => {
    const controller = new AbortController();
    return runtime.execute({ action, id: fiche, mode }, () => {}, controller.signal, () => controller.abort());
  };
  const read = pathname => runtime.navigate({ request: { url: site + pathname } }, new URL(site + pathname));
  const cached = entry => site + root + "contenu/" + entry.sha256;
  return { manifest, changed, cache, requests, read, run, cached, id, linked, load: () => runtime.load(cache),
    local: (entry, solo) => runtime.local(cache, entry, solo),
    setOffline: (value) => { outage = value; } };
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
  const image = h.manifest.fiches[h.id].alone.urls.find(url => /^\/techniques\/Heian_Shodan\/[^/]+\.(?:png|gif)$/.test(url));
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
