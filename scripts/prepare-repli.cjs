"use strict";

const fs = require("node:fs");
const path = require("node:path");
const [previous, destination] = process.argv.slice(2);
if (!previous || !destination) {
  throw new Error("Usage : node scripts/prepare-repli.cjs <ancienne sortie _site> <nouveau répertoire>");
}
const source = fs.realpathSync(previous);
const out = path.resolve(destination);
const worker = "kandaku-hors-ligne-sw.js";
if (fs.existsSync(out) || out.startsWith(source + path.sep)) {
  throw new Error("Choisir un nouveau répertoire hors de la source.");
}
if (!fs.statSync(path.join(source, "index.html")).isFile() ||
    [worker, "_hors-ligne", "gestion-des-enregistrements"].some(name => fs.existsSync(path.join(source, name))) ||
    fs.readFileSync(path.join(source, "index.html"), "utf8").includes("/_hors-ligne/")) {
  throw new Error("Le repli nécessite un build stable sans enregistrement du worker.");
}
fs.cpSync(source, out, { recursive: true, errorOnExist: true, force: false });
fs.copyFileSync(path.join(__dirname, "repli-worker.js"), path.join(out, worker), fs.constants.COPYFILE_EXCL);
console.log("Repli statique préparé sans publication :", out);
