const fs = require("node:fs");
const path = require("node:path");
const loadCatalogue = require("./src/_data/catalogue.js");

module.exports = function (config) {
  const catalogue = loadCatalogue();
  const devPreview = process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF === "dev";
  const devArtwork = new Map([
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
    const output = file.toLowerCase();
    if (outputs.has(output)) throw new Error(`Collision de sortie : ${file}`);
    outputs.add(output);
    const variant = devPreview && (/^techniques\/Heian_Godan\/Heian_Godan_\d+\.png$/.test(file)
      ? path.posix.join(path.posix.dirname(file), "dev-350", path.posix.basename(file))
      : devArtwork.get(file));
    if (variant) {
      if (!fs.existsSync(variant)) throw new Error(`Copie dev manquante : ${variant}`);
      config.addPassthroughCopy({ [variant]: file });
    } else config.addPassthroughCopy(file);
  }
  if (require("./src/_data/offlineShell.js").enabled) {
    config.on("eleventy.after", ({ dir }) => require("./scripts/offline-build.cjs").publish(dir.output));
  }
  console.log(`Catalogue vérifié : ${catalogue.fiches.length} fiches, ${imageCount} images.`);
  return { dir: { input: "src", output: "_site" } };
};
