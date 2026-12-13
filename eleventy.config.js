const fs = require("node:fs");
const path = require("node:path");
const loadCatalogue = require("./src/_data/catalogue.js");

module.exports = function (config) {
  const catalogue = loadCatalogue();
  const { visitors } = require("./scripts/build-target.cjs").current;
  const scripts = new Set(catalogue.fiches.map(f => f.script));
  const optimizedArtwork = new Map([
    ["images/travaux.png", "assets-dev/travaux.png"],
    ["images/favicon.png", "assets-dev/favicon.png"]
  ]);

  const assets = new Set([
    "scripts/styles.css",
    "scripts/navigation-multipage.js",
    "scripts/kplayer-page.js",
    "scripts/diaporama.js",
    "scripts/lexique.js",
    "scripts/page-lexique.js",
    "scripts/page-videos.js",
    "scripts/page-tuto.js",
    "scripts/page-contact.js"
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

  const outputs = new Set(["index.html", "liens/index.html", "techniques/index.html",
    "videos/index.html", "lexique/index.html", "histoires/index.html", "tutoriel/index.html",
    "mises-a-jour/index.html", "contact/index.html"]);
  for (const {url} of [...catalogue.categories, ...catalogue.fiches, ...require("./src/_data/histoires.js")]) {
    const output = `${url.slice(1)}index.html`.toLowerCase();
    if (outputs.has(output)) throw new Error(`Collision de sortie : ${output}`);
    outputs.add(output);
  }
  for (const file of assets) {
    // Les données des lecteurs WebP sont générées après la copie des images.
    if (visitors && scripts.has(file)) continue;
    const output = file.toLowerCase();
    if (outputs.has(output)) throw new Error(`Collision de sortie : ${file}`);
    outputs.add(output);
    const variant = visitors && optimizedArtwork.get(file);
    if (variant) {
      if (!fs.existsSync(variant)) throw new Error(`Variante manquante : ${variant}`);
      config.addPassthroughCopy({ [variant]: file });
    } else config.addPassthroughCopy(file);
  }
  if (visitors) {
    config.on("eleventy.after", ({ dir }) => {
      const hash = data => require("node:crypto").createHash("sha256").update(data).digest("hex");
      const audit = new Map(fs.readFileSync("docs/illustrations-dev.csv", "utf8").trim().split(/\r?\n/).slice(1)
        .map(row => row.split(",")).map(fields => [fields[10], fields[14]]));
      for (const fiche of catalogue.fiches) {
        const versions = fiche.images.map(image => {
          const digest = hash(fs.readFileSync(image));
          if (audit.get(image) !== digest) {
            throw new Error("WebP absent de l’inventaire ou modifié : " + image);
          }
          return digest;
        });
        const content = fs.readFileSync(fiche.script, "utf8").replace(/^[ \t]*window\.EXTENSION\s*=.*$/m, "");
        const version = hash(versions.join("")).slice(0, 24);
        fs.writeFileSync(path.join(dir.output, fiche.script),
          content + '\nwindow.EXTENSION = ".webp?v=' + version + '";\n');
      }
    });
    config.on("eleventy.after", ({ dir }) => require("./scripts/offline-build.cjs").publish(dir.output));
  }
  console.log(`Catalogue vérifié : ${catalogue.fiches.length} fiches, ${imageCount} images.`);
  return { dir: { input: "src", output: "_site" } };
};
