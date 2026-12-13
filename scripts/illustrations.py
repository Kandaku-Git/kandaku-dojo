"""Contrôle non destructif des WebP du catalogue. Exécuter à la racine avec Pillow."""
import csv
import hashlib
import json
from pathlib import Path
import subprocess
from PIL import Image, ImageSequence

catalogue = subprocess.check_output(["node", "-e",
    "console.log(JSON.stringify(require('./src/_data/catalogue')().fiches.flatMap(f=>f.images)))"])
paths = set(json.loads(catalogue))
with open("docs/illustrations-dev.csv", encoding="utf8", newline="") as stream:
    rows = list(csv.DictReader(stream))
if paths != {row["dev_apres"] for row in rows} or len(paths) != len(rows):
    raise ValueError("Écart entre le catalogue et les WebP de l’inventaire")
total = 0
for row in rows:
    path = Path(row["dev_apres"])
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != row["sha256_final"] or len(data) != int(row["octets_apres"]):
        raise ValueError(f"Empreinte ou poids différent : {path}")
    with Image.open(path) as image:
        if image.format != "WEBP" or image.size != (int(row["l_finale"]), int(row["h_finale"])):
            raise ValueError(f"Format ou dimensions incorrects : {path}")
        durations = []
        for frame in ImageSequence.Iterator(image):
            frame.load()
            durations.append(frame.info.get("duration"))
        if len(durations) != int(row["images"]):
            raise ValueError(f"Nombre de trames incorrect : {path}")
        if len(durations) > 1:
            print(path, durations, "boucle", image.info.get("loop"))
    total += len(data)
print(len(paths), "WebP vérifiés,", total, "octets")
