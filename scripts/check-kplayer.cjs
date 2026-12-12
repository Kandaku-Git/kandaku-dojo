"use strict";

const fs = require("node:fs");
const path = require("node:path");
const loadCatalogue = require("../src/_data/catalogue.js");
const { referencesForFiche } = require("./kplayer-references.cjs");

const output = path.resolve("_site");
const catalogue = loadCatalogue();
const fiches = new Map(catalogue.fiches.map((fiche) => [fiche.id, fiche]));
const errors = [];
const missingByFiche = new Map();
const directoryEntries = new Map();
const checkedImages = new Set();
const targets = new Set();
let references = 0;
const webpExpected = process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF === "dev";

function entries(directory) {
  if (!directoryEntries.has(directory)) {
    try {
      directoryEntries.set(directory, fs.readdirSync(directory, { withFileTypes: true }));
    } catch (error) {
      if (!["ENOENT", "ENOTDIR"].includes(error.code)) throw error;
      directoryEntries.set(directory, []);
    }
  }
  return directoryEntries.get(directory);
}

function checkFile(relative, fiche = null) {
  const segments = relative.split("/");
  let directory = output;
  for (const [index, segment] of segments.entries()) {
    const last = index === segments.length - 1;
    const siblings = entries(directory);
    let entry = siblings.find((child) => child.name === segment);
    // NTFS peut réunir une fiche /fumikomi/ et son dossier d'images /Fumikomi/.
    // La casse de l'identifiant source et des fichiers reste contrôlée.
    if (!entry && process.platform === "win32" && index === 1 &&
        segments[0] === "techniques" && fiche?.url === "/techniques/" + segment.toLowerCase() + "/") {
      entry = siblings.find((child) => child.name === segment.toLowerCase());
    }
    const filename = path.join(directory, entry?.name ?? segment);
    if (!entry || (last ? !entry.isFile() : !entry.isDirectory())) {
      return "absent de la sortie ou casse incorrecte (" + relative + ")";
    }
    if (last && fs.statSync(filename).size === 0) return "fichier vide (" + relative + ")";
    directory = filename;
  }
  return null;
}

if (!fs.existsSync(output)) {
  console.error("[KPlayer] Le dossier _site est absent. Lance d’abord npm run build.");
  process.exitCode = 1;
} else {
  const fallbackProblem = checkFile("images/travaux.png");
  if (fallbackProblem) errors.push("Illustration de secours — " + fallbackProblem);

  for (const fiche of fiches.values()) {
    const resources = [];
    const scriptProblem = checkFile(fiche.script, fiche);
    if (scriptProblem) {
      resources.push(fiche.script);
      errors.push(fiche.title + " — données du KPlayer : " + scriptProblem);
    }
    const isGodan = fiche.id === "Heian_Godan";
    if ((isGodan || webpExpected) && !scriptProblem) {
      const data = fs.readFileSync(path.join(output, fiche.script), "utf8");
      const extension = data.match(/^\s*window\.EXTENSION\s*=\s*[`'"](\.[a-z0-9]+)(?:\?v=[a-f0-9]{24})?[`'"]/m)?.[1];
      const expected = webpExpected ? ".webp" : ".png";
      if (extension !== expected) errors.push(`${fiche.title} - extension attendue : ${expected}`);
    }
    for (const [index, image] of fiche.images.entries()) {
      checkedImages.add(image);
      const problem = checkFile(image, fiche);
      if (problem) {
        resources.push(image);
        errors.push(fiche.title + " — diapo " + (index + 1) + " — " + problem);
      }
    }
    if (webpExpected) {
      for (const [index, image] of fiche.images.entries()) {
        const webp = image.replace(/\.(png|gif)$/, ".webp");
        const problem = checkFile(webp, fiche);
        if (problem) {
          resources.push(webp);
          errors.push(`${fiche.title} - WebP ${index + 1} - ${problem}`);
        }
      }
    }
    if (resources.length) missingByFiche.set(fiche.id, resources);
  }

  for (const fiche of fiches.values()) {
    if (missingByFiche.get(fiche.id)?.includes(fiche.script)) continue;
    const script = fs.readFileSync(path.join(output, fiche.script), "utf8");
    let outgoing;
    try {
      outgoing = [...referencesForFiche(script, fiche)];
    } catch (error) {
      errors.push(fiche.title + " — " + fiche.script + " — " + error.message);
      continue;
    }
    for (const { label, target, index, line } of outgoing) {
    references++;
    targets.add(target);
    const origin = fiche.title + " — diapo " + (index + 1) + " (" + line + ") — « " + label + " »";
    if (!fiches.has(target)) {
      errors.push(origin + " — cible non publiée ou casse incorrecte (techniques/" + target + "/" + target + ".js)");
    } else if (missingByFiche.has(target)) {
      errors.push(origin + " — cible incomplète : " + missingByFiche.get(target).join(", "));
    }
    }
  }

  if (errors.length) {
    for (const error of errors) console.error("[KPlayer] " + error);
    console.error("[KPlayer] Contrôle échoué (" + errors.length + " erreurs).");
    process.exitCode = 1;
  } else {
    console.log("[KPlayer] " + fiches.size + " fiches, " + checkedImages.size + " illustrations et " +
      references + " renvois vers " + targets.size + " cibles vérifiés dans _site.");
  }
}
