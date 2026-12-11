const { createHash } = require("node:crypto");
const { mkdirSync, readFileSync, writeFileSync } = require("node:fs");
const { basename, join } = require("node:path");

const FILIGRANE = "/images/logo-filigrane.webp";
const CSS = "/scripts/styles.css";
const output = join(__dirname, "..", "..", "_site", "assets-versionnes");
const resources = [
  "/images/zuki-waza.png",
  "/images/empi-waza.png",
  "/images/geri-waza.png",
  "/images/uke-waza.png",
  "/images/kata.png",
  "/images/dachi.png",
  FILIGRANE,
  "/scripts/navigation-multipage.js",
  CSS
];

module.exports = function () {
  const manifest = {};
  for (const resource of resources) {
    let bytes = readFileSync(join(__dirname, "..", "..", resource.slice(1)));
    if (resource === CSS) {
      const source = bytes.toString("utf8");
      const original = "../images/logo-filigrane.webp";
      if (source.split(original).length !== 2) throw new Error("URL du filigrane inattendue.");
      bytes = Buffer.from(source.replace(original, manifest[FILIGRANE]), "utf8");
    }
    const digest = createHash("sha256").update(bytes).digest("hex").slice(0, 24);
    const filename = basename(resource);
    const dir = join(output, digest);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, filename), bytes);
    manifest[resource] = `/assets-versionnes/${digest}/${filename}`;
  }
  return manifest;
};
