"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { makeManifest } = require("./offline-manifest.cjs");

const read = (url) => fs.readFileSync(path.join("_site", url.slice(1), "index.html"), "utf8");

test("socle de dix routes, autonome et absent du sitemap", () => {
  const { offlineShell, files } = makeManifest();
  assert(offlineShell, "Construire en Preview ou production/main");
  assert.equal(Object.keys(offlineShell.routes).length, 10);
  assert(offlineShell.bytes < 80 * 1024);
  const sitemap = fs.readFileSync("_site/sitemap.xml", "utf8");
  assert(!sitemap.includes("/_hors-ligne/"));
  const robots = fs.readFileSync("_site/robots.txt", "utf8");
  assert.match(robots, require("./build-target.cjs").current.noindex ? /Disallow: \// : /Allow: \//);
  for (const [canonical, url] of Object.entries(offlineShell.routes)) {
    assert(!canonical.startsWith("/_hors-ligne/"));
    const body = read(url);
    assert.match(body, /<meta name="robots" content="noindex, nofollow">/);
    assert(!body.includes('href="/gestion-des-enregistrements/"'));
    if (canonical === "/gestion-des-enregistrements/") {
      assert.match(body, /Tout enregistrer/);
      continue;
    }
    const limited = body.replace('<script defer src="/_hors-ligne/commandes.js"></script>', "")
      .replace('<link rel="stylesheet" href="/_hors-ligne/commandes.css">', "");
    assert(!/<script\b|(?:src|poster)="[^"]+"|<link\b|https?:\/\//i.test(limited), url);
    assert.match(body, /data-offline-go-online>Accéder au site en ligne/);
    assert.match(body, /data-offline-categories/);
    assert.doesNotMatch(body, /Menu du site|<img\b/);
    assert(files[url].bytes > 0);
  }
});

test("navigation par catégories locales et maintien des liens canoniques", () => {
  const routes = makeManifest().offlineShell.routes;
  assert.match(read(routes["/"]), /data-offline-category-view hidden/);
  assert.match(read(routes["/"]), /class="offline-categories" data-offline-categories/);
  assert.doesNotMatch(read(routes["/"]), /Toutes les catégories/);
  assert.doesNotMatch(read(routes["/techniques/kata/"]), /Heian Shodan/);
  assert.match(read(routes["/mes-fiches-hors-ligne/"]), /data-offline-saved/);
  assert(!read("/techniques/kata/").includes("Navigation hors ligne"));
  assert.match(read("/techniques/kata/"), /data-offline-fiche="Heian_Shodan"[^>]*>\s*<a[^>]+href="\/techniques\/heian-shodan\/"/);
  assert.match(read("/navigation-hors-ligne/"), /data-offline-shell/);
  assert.doesNotMatch(fs.readFileSync("_site/sitemap.xml", "utf8"), /navigation-hors-ligne/);
});

test("les artefacts du pilote sont inclus et les documents sont vérifiables octet pour octet", () => {
  const manifest = JSON.parse(fs.readFileSync("_site/_hors-ligne/manifeste.json", "utf8"));
  const digest = value => require("node:crypto").createHash("sha256").update(value).digest("hex");
  assert.equal(manifest.schema, 3);
  const catalogue = require("../src/_data/catalogue.js")();
  assert.equal(Object.keys(manifest.pilot).length, catalogue.fiches.length);
  const expectedImages = new Set(catalogue.fiches.flatMap(fiche => fiche.images.map(image => "/" + image)));
  const actualImages = new Set(Object.keys(manifest.files).filter(url => url.endsWith(".webp") && url.startsWith("/techniques/")));
  assert.deepEqual(actualImages, expectedImages);
  assert.equal(manifest.pilot.Gojushio_Sho, "kata");
  assert.equal(manifest.pilot.Heian_Godan, "kata");
  assert(manifest.fiches.Heian_Shodan.withLinks.included.includes("Hachiji_Dachi"));
  for (const asset of Object.values(manifest.files)) {
    const file = asset.download || asset.url;
    const bytes = fs.readFileSync(path.join("_site", file.slice(1)));
    assert.equal(bytes.length, asset.bytes, file);
    assert.equal(digest(bytes), asset.sha256, file);
  }
  assert.match(read("/mes-fiches-hors-ligne/"), /data-offline-saved/);
  assert.doesNotMatch(read("/"), /href="\/mes-fiches-hors-ligne\/"/);
  assert(!fs.readFileSync("_site/sitemap.xml", "utf8").includes("/mes-fiches-hors-ligne/"));
  assert(fs.existsSync("_site/kandaku-hors-ligne-sw.js"));
});

test("une illustration liée ne modifie pas le kata seul", () => {
  const before = makeManifest();
  const id = "Heian_Shodan";
  const target = "Hachiji_Dachi";
  const kata = before.fiches[id];
  assert(kata.withLinks.included.includes(target));
  const resource = before.fiches[target].alone.urls.find(url =>
    url.startsWith("/techniques/" + target + "/") && /\.(gif|png|jpe?g|webp)$/.test(url));
  assert(resource);
  const file = path.join("_site", resource.slice(1));
  const old = fs.readFileSync(file);
  try {
    const changed = Buffer.from(old);
    changed[changed.length - 1] ^= 1;
    fs.writeFileSync(file, changed);
    const after = makeManifest();
    assert.equal(before.offlineShell.version, after.offlineShell.version);
    assert.equal(kata.alone.version, after.fiches[id].alone.version);
    assert.notEqual(kata.withLinks.version, after.fiches[id].withLinks.version);
  } finally {
    fs.writeFileSync(file, old);
  }
  assert.deepEqual(makeManifest(), before);
});

test("le tutoriel guide vers C1 et D1 et les menus distinguent les deux types de kata", () => {
  const page = read("/tutoriel/");
  const grid = page.split('class="tuto-tiles-grid"')[1].split("</div>")[0];
  assert.deepEqual([...grid.matchAll(/href="#([^"]+)"/g)].map(m => m[1]),
    ["tuto-nav-kdojo", "tuto-techniques", "tuto-kplayer-lecture", "tuto-enregistrements"]);
  assert(!grid.includes("card-description"));
  for (const id of ["tuto-kplayer-lecture", "tuto-enregistrements", "tuto-retrouver", "tuto-gerer", "tuto-hors-ligne"])
    assert(page.includes('id="' + id + '"'));
  assert(!read("/navigation-hors-ligne/").includes('href="/gestion-des-enregistrements/"'));
  const commands = fs.readFileSync("_site/_hors-ligne/commandes.js", "utf8");
  assert(commands.includes('"Enregistrer le kata", "save", "solo"'));
  assert(commands.includes('"Enregistrer le kata détaillé", "save", "links"'));
  assert.doesNotMatch(commands, /diagramme local|Enregistrer le diagramme|Kata complet/i);
});
