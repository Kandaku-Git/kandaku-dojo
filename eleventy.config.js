const fs = require("node:fs");
const path = require("node:path");
const loadCatalogue = require("./src/_data/catalogue.js");

module.exports = function (config) {
  const rootDocument = fs.readFileSync("index.html", "utf8");
  const catalogue = loadCatalogue();

  const assets = new Set([
    "index.html",
    "techniques/Tekki_Shodan/tekkishodan.html",
    "scripts/navigation-multipage.js",
    "scripts/kplayer-page.js",
    ...[...rootDocument.matchAll(/(?:src|href)="(scripts\/[^"]+)"/g)]
      .map((match) => match[1])
      .filter((file) => file !== "scripts/vocabulaire.js")
  ]);

  // The image tree is reserved for site artwork. Work files and legacy pages
  // outside the explicit list never enter the output.
  for (const file of fs.readdirSync("images", { recursive: true })) {
    if (/\.(?:png|jpe?g|gif|webp|svg)$/i.test(file)) {
      assets.add(path.posix.join("images", file.replaceAll("\\", "/")));
    }
  }

  let imageCount = 0;
  for (const fiche of catalogue.fiches) {
    assets.add(fiche.script);
    for (const image of fiche.images) assets.add(image);
    imageCount += fiche.images.length;
  }
  assets.add("scripts/diaporama.js");

  const outputs = new Set(["liens/index.html", "techniques/index.html"]);
  for (const {url} of [...catalogue.categories, ...catalogue.fiches]) {
    const output = `${url.slice(1)}index.html`.toLowerCase();
    if (outputs.has(output)) throw new Error(`Collision de sortie : ${output}`);
    outputs.add(output);
  }
  for (const file of assets) {
    const output = file.toLowerCase();
    if (outputs.has(output)) throw new Error(`Collision de sortie : ${file}`);
    outputs.add(output);
    config.addPassthroughCopy(file);
  }
  console.log(`Catalogue vérifié : ${catalogue.fiches.length} fiches, ${imageCount} images.`);
  return { dir: { input: "src", output: "_site" } };
};
