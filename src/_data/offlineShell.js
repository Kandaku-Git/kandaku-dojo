"use strict";

const loadCatalogue = require("./catalogue.js");
const navigation = require("../../scripts/site-navigation.js");

const enabled = process.env.VERCEL_ENV === "preview" &&
  process.env.VERCEL_GIT_COMMIT_REF === "dev";
const pilot = Object.freeze({ Heian_Shodan: "kata", Hachiji_Dachi: "technique" });

function page(route, output, title, mode, category = null) {
  return { route, output: "/_hors-ligne/" + output + "/", title, mode, category };
}

module.exports = function () {
  if (!enabled) return { pages: [], savedPages: [] };
  const catalogue = loadCatalogue();
  const categories = catalogue.categories;
  const savedPages = [page("/mes-fiches-hors-ligne/", "mes-fiches", "Mes fiches hors ligne", "saved")];
  return {
    enabled,
    pilot,
    navigation: navigation.map(({ url, label }) => ({ url, label, available: url === "/" || url === "/techniques/" })),
    categories,
    savedPages,
    pages: [
      page("/", "accueil", "Accueil", "home"),
      page("/techniques/", "techniques", "Techniques fondamentales", "categories"),
      ...categories.map(category => page(category.url, "categories/" + category.key, category.title, "category", category)),
      ...savedPages
    ]
  };
};
module.exports.enabled = enabled;
