"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { current, target } = require("./build-target.cjs");
const catalogue = require("../src/_data/catalogue.js")();
const read = file => fs.readFileSync(path.join("_site", file), "utf8");

test("seule la production main est indexable", () => {
  for (const [environment, branch, visitors, noindex] of [
    ["production", "main", true, false],
    ["production", "dev", false, true],
    ["preview", "dev", true, true],
    ["preview", "main", true, true],
    ["preview", "qualification", true, true],
    ["development", "dev", false, true],
    [undefined, undefined, false, true]
  ]) {
    assert.deepEqual(target({ VERCEL_ENV: environment, VERCEL_GIT_COMMIT_REF: branch }),
      { visitors, noindex });
  }
});

test("pages générées, canoniques, indexation et absence de page de test", () => {
  const origin = "https://dojo.kandaku.com";
  const urls = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  assert.equal(new Set(urls).size, 90);
  assert.equal(urls.length, 90);
  for (const id of ["keito", "seiryuto"]) assert(urls.includes(origin + "/techniques/" + id + "/"));
  const html = fs.readdirSync("_site", { recursive: true })
    .filter(file => file.endsWith("index.html"));
  const editorial = new Set();
  for (const file of html) {
    const body = read(file);
    const route = "/" + file.replaceAll("\\", "/").replace(/index\.html$/, "").toLowerCase();
    const technical = /^\/(?:_hors-ligne|gestion-des-enregistrements|mes-fiches-hors-ligne|navigation-hors-ligne)\//.test(route);
    assert.equal(body.includes('name="robots" content="noindex, nofollow"'), technical || current.noindex, route);
    if (!technical) {
      editorial.add(origin + route);
      assert(body.includes('rel="canonical" href="' + origin + route + '"'), route);
    }
    assert(!body.includes("dev.dojo.kandaku.com"));
    assert.doesNotMatch(body, /test-image-secours|Tester l’image de secours/);
  }
  assert.deepEqual(new Set(urls), editorial);
  assert.equal(fs.existsSync("_site/techniques/test-image-secours/index.html"), false);
  assert.equal(read("techniques/kata/index.html").includes("/techniques/test-image-secours/"), false);
  assert.equal(fs.existsSync("_site/kandaku-hors-ligne-sw.js"), current.visitors);
  assert.equal(read("index.html").includes("/gestion-des-enregistrements/"), current.visitors);
  assert.equal(read("robots.txt").includes("Disallow: /"), current.noindex);
  if (!current.noindex) assert(read("robots.txt").includes("Sitemap: " + origin + "/sitemap.xml"));
});

test("les liens de la description de Manji Uke pointent sur des fiches publiées", () => {
  const script = read("techniques/Manji_Uke/Manji_Uke.js");
  assert.doesNotMatch(script, /newWindow|d_uchiuke\.html|d_gedanbarai\.html/);
  for (const id of ["Uchi_Uke", "Gedan_Barai"]) {
    const fiche = catalogue.fiches.find(f => f.id === id);
    assert(script.includes('href="' + fiche.url + '"'));
    assert(read(fiche.url.slice(1) + "index.html").includes('data-technique-id="' + id + '"'));
  }
});

test("worker et manifeste revalidables, ressources à empreinte immuables", () => {
  const rules = require("../vercel.json").headers;
  for (const source of ["/kandaku-hors-ligne-sw.js", "/_hors-ligne/manifeste.json"]) {
    const rule = rules.find(r => r.source === source);
    assert.equal(rule.headers.find(h => h.key === "Cache-Control").value, "no-cache, must-revalidate");
  }
  assert(rules.some(r => r.source.startsWith("/assets-versionnes/") && r.headers[0].value.includes("immutable")));
});

test("chaque illustration est un WebP directement dans le dossier de sa fiche", () => {
  for (const fiche of catalogue.fiches) {
    const folder = "techniques/" + fiche.id;
    for (const [i, image] of fiche.images.entries()) {
      assert.equal(image, folder + "/" + fiche.id + "_" + (i + 1) + ".webp");
      assert.deepEqual(fs.readFileSync(path.join("_site", image)), fs.readFileSync(image));
      for (const ext of [".gif", ".png"]) {
        assert(!fs.existsSync(image.replace(/\.webp$/, ext)), image);
      }
    }
  }
});
