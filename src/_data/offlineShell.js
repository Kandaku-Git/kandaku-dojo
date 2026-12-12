"use strict";

const loadCatalogue = require("./catalogue.js");

const { visitors: enabled, diagnostics } = require("../../scripts/build-target.cjs").current;

function page(route, output, title, mode, category = null) {
  return { route, output: "/_hors-ligne/" + output + "/", title, mode, category };
}

module.exports = function () {
  if (!enabled) return { pages: [], management: [], savedPages: [], testPages: [] };
  const catalogue = loadCatalogue();
  const categories = catalogue.categories;
  const savedPages = [page("/mes-fiches-hors-ligne/", "mes-fiches", "Mes fiches hors ligne", "saved")];
  return {
    enabled,
    pilot: Object.fromEntries(catalogue.fiches.map(f => [f.id, f.categories.includes("kata") ? "kata" : "technique"])),
    management: ["/gestion-des-enregistrements/"],
    categories,
    savedPages,
    testPages: diagnostics ? ["/techniques/test-image-secours/"] : [],
    pages: [
      page("/", "accueil", "Accueil", "home"),
      page("/techniques/", "techniques", "Techniques fondamentales", "categories"),
      ...categories.map(category => page(category.url, "categories/" + category.key, category.title, "category", category)),
      page("/gestion-des-enregistrements/", "gestion", "Gestion des enregistrements", "manage"),
      ...savedPages
    ]
  };
};
module.exports.enabled = enabled;
