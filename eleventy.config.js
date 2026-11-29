const fs = require("node:fs");
const path = require("node:path");
const pilotRoutes = require("./scripts/techniques-pilotes.js");

module.exports = function (config) {
  const rootDocument = fs.readFileSync("index.html", "utf8");
  const catalogue = fs.readFileSync("scripts/page-techniques.js", "utf8");
  const ficheIds = new Set(
    [...catalogue.matchAll(/dataTechnique:\s*"([^"]+)"/g)].map((match) => match[1])
  );
  ficheIds.delete("RetourLigne");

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
  for (const id of ficheIds) {
    const directory = `techniques/${id}`;
    if (!fs.readdirSync("techniques").includes(id)) {
      throw new Error(`Dossier de fiche absent ou mauvaise casse : ${directory}`);
    }
    const entries = new Set(fs.readdirSync(directory));
    const script = `${id}.js`;
    if (!entries.has(script)) throw new Error(`Script de fiche absent : ${directory}/${script}`);
    const source = fs.readFileSync(`${directory}/${script}`, "utf8");
    const count = Number(source.match(/^\s*window\.COUNT\s*=\s*[`'"]?(\d+)/m)?.[1]);
    const extension = source.match(/^\s*window\.EXTENSION\s*=\s*[`'"](\.[a-z0-9]+)[`'"]/mi)?.[1] ?? ".gif";
    if (!Number.isSafeInteger(count) || count < 1) throw new Error(`COUNT invalide : ${script}`);
    assets.add(`${directory}/${script}`);
    for (let index = 1; index <= count; index++) {
      const image = `${id}_${index}${extension}`;
      if (!entries.has(image)) throw new Error(`Image absente ou mauvaise casse : ${directory}/${image}`);
      assets.add(`${directory}/${image}`);
      imageCount++;
    }
  }

  const outputs = new Set(["liens/index.html"]);
  for (const route of Object.values(pilotRoutes)) {
    const output = `${route.slice(1)}index.html`.toLowerCase();
    if (outputs.has(output)) throw new Error(`Collision de sortie : ${output}`);
    outputs.add(output);
  }
  for (const file of assets) {
    const output = file.toLowerCase();
    if (outputs.has(output)) throw new Error(`Collision de sortie : ${file}`);
    outputs.add(output);
    config.addPassthroughCopy(file);
  }
  console.log(`Catalogue vérifié : ${ficheIds.size} fiches, ${imageCount} images.`);
  return { dir: { input: "src", output: "_site" } };
};
