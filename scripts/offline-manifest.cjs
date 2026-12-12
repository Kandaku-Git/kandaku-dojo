"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const loadCatalogue = require("../src/_data/catalogue.js");
const loadOfflineShell = require("../src/_data/offlineShell.js");
const { referencesForFiche } = require("./kplayer-references.cjs");

const sort = (values) => [...new Set(values)].sort();
const digest = (value) => createHash("sha256").update(value).digest("hex");

function makeManifest(output = path.resolve("_site")) {
  const catalogue = loadCatalogue();
  const files = Object.create(null);
  const knownOrigin = "https://offline.invalid";
  function register(url) {
    if (files[url]) return files[url];
    if (!/^\/(?:[A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]*$/.test(url) ||
        url.split("/").some(part => part === "." || part === "..")) {
      throw new Error("URL de ressource invalide : " + url);
    }
    const filename = path.join(output, url.slice(1), url.endsWith("/") ? "index.html" : "");
    const bytes = fs.readFileSync(filename);
    if (!bytes.length) throw new Error("Fichier vide : " + url);
    return files[url] = { url, bytes: bytes.length, sha256: digest(bytes) };
  }
  function localUrl(url, base) {
    const target = new URL(url, knownOrigin + base);
    if (target.origin !== knownOrigin || target.pathname.startsWith("/_vercel/")) return null;
    return target.pathname;
  }
  function pageAssets(route) {
    const source = fs.readFileSync(path.join(output, route.slice(1), "index.html"), "utf8");
    const refs = [];
    for (const tag of source.matchAll(/<(?:script|img|link)\b[^>]*>/gi)) {
      if (/^<link\b/i.test(tag[0]) && !/\brel=["'](?:stylesheet|icon|apple-touch-icon)["']/i.test(tag[0])) continue;
      const raw = /\b(?:src|href)=["']([^"']+)["']/i.exec(tag[0])?.[1];
      if (!raw) continue;
      const url = localUrl(raw, route);
      if (!url) continue;
      refs.push(url);
      if (url.endsWith(".css")) {
        const css = fs.readFileSync(path.join(output, url.slice(1)), "utf8");
        for (const match of css.matchAll(/\burl\(\s*["']?([^)"'\s]+)["']?\s*\)/g)) {
          const linked = localUrl(match[1], url);
          if (linked) refs.push(linked);
        }
      }
    }
    return sort(refs);
  }
  function bundle(urls) {
    const assets = sort(urls).map(register);
    return {
      urls: assets.map(asset => asset.url),
      bytes: assets.reduce((sum, asset) => sum + asset.bytes, 0),
      version: digest(JSON.stringify(assets.map(({ url, sha256 }) => [url, sha256])))
    };
  }
  const routes = ["/", "/techniques/", ...catalogue.categories.map(category => category.url)];
  const playerAssets = ["/scripts/diaporama.js", "/scripts/kplayer-page.js", "/scripts/lexique.js", "/images/travaux.png"];
  const reader = bundle(playerAssets);
  const shared = bundle([...routes, ...routes.flatMap(pageAssets), ...playerAssets]);
  const definitions = catalogue.fiches.map((fiche) => {
    const ownUrls = [fiche.url, "/" + fiche.script, ...fiche.images.map(image => "/" + (loadOfflineShell.enabled ? image.replace(/\.(gif|png)$/, ".webp") : image)),
      ...pageAssets(fiche.url)];
    const script = fs.readFileSync(path.join(output, fiche.script), "utf8");
    const direct = sort([...referencesForFiche(script, fiche)].map(ref => ref.target));
    return [fiche.id, {id: fiche.id, url: fiche.url, label: fiche.title, folder: "/" + path.posix.dirname(fiche.script) + "/",
      kind: fiche.categories.includes("kata") ? "kata" : "technique", categories: fiche.categories, direct, alone: bundle(ownUrls)}];
  });
  const fiches = Object.fromEntries(definitions);
  for (const fiche of Object.values(fiches)) {
    const visited = new Set([fiche.id]);
    const queue = [...fiche.direct];
    for (let cursor = 0; cursor < queue.length; cursor++) {
      const id = queue[cursor];
      if (id === fiche.id) throw new Error("Renvoi circulaire : " + id);
      if (visited.has(id)) continue;
      if (!Object.hasOwn(fiches, id)) throw new Error("Renvoi non publié : " + fiche.id + " → " + id);
      visited.add(id);
      queue.push(...fiches[id].direct);
    }
    const included = sort(visited).filter(id => id !== fiche.id);
    fiche.withLinks = { ...bundle([...visited].flatMap(id => fiches[id].alone.urls)), included };
  }
  const shellPages = loadOfflineShell().pages;
  const offlineShell = shellPages.length ? {
    ...bundle([...shellPages.map(page => page.output), "/_hors-ligne/commandes.css", "/_hors-ligne/commandes.js"]),
    routes: Object.fromEntries(shellPages.map(page => [page.route, page.output]))
  } : null;
  return { schema: 3, baselineNotLightweight: true, shared, reader, offlineShell, fiches, files };
}

if (require.main === module) {
  process.stdout.write(JSON.stringify(makeManifest(), null, 2) + "\n");
}
module.exports = { makeManifest };
