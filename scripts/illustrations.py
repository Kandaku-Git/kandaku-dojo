"""Depuis la racine, avec Pillow 13.0.0. Les originaux ne sont jamais écrits."""
import csv
import hashlib
import io
import json
from pathlib import Path
import subprocess
from PIL import Image, ImageSequence

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def frames(image):
    return [(frame.convert("RGBA"), frame.info.get("duration", 0))
            for frame in ImageSequence.Iterator(image)]

def encode(sequence, loop):
    # Trames intégrales sans fusion, pour conserver aussi le RVB sous alpha nul.
    if len(sequence) > 1:
        def uint(n, size=3):
            return n.to_bytes(size, "little")
        def chunk(tag, payload):
            return tag + uint(len(payload), 4) + payload + bytes(len(payload) % 2)
        w, h = sequence[0][0].size
        bounds = uint(w - 1) + uint(h - 1)
        body = b"WEBP" + chunk(b"VP8X", uint(18, 4) + bounds)
        body += chunk(b"ANIM", bytes(4) + uint(loop, 2))
        for frame, ms in sequence:
            still = encode([(frame, 0)], 0)
            assert still[12:16] == b"VP8L"
            body += chunk(b"ANMF", bytes(6) + bounds + uint(ms) + bytes([2]) + still[12:])
        return b"RIFF" + uint(len(body), 4) + body
    data = io.BytesIO()
    sequence[0][0].save(data, format="WEBP", lossless=True, exact=True, method=6)
    return data.getvalue()

def audit(path):
    original = sha(path)
    godan = path.parent.name == "Heian_Godan"
    target = path.with_suffix(".webp")
    dest = (path.parent / "dev-350-webp" / target.name if godan
            else Path("assets-dev") / target)
    before = dest if godan else path
    source = Image.open(path)
    ref = Image.open(path.parent / "dev-350" / path.name) if godan else source
    seq = frames(ref)
    loop = ref.info.get("loop", 0)
    full = before.stat().st_size
    if not godan:
        if max(ref.size) > 350:
            full = len(encode(seq, loop))
            size = tuple(round(n * 350 / max(ref.size)) for n in ref.size)
            seq = [(f.resize(size, Image.Resampling.BOX), ms) for f, ms in seq]
        encoded = encode(seq, loop)
        if max(ref.size) <= 350:
            full = len(encoded)
    else:
        encoded = dest.read_bytes()
    out = Image.open(io.BytesIO(encoded))
    decoded = frames(out)
    assert out.format == "WEBP" and max(out.size) <= 350 and len(seq) == len(decoded), path
    if len(seq) > 1:
        assert out.info["loop"] == loop
    for (a, t), (b, u) in zip(seq, decoded):
        assert a.size == b.size and (len(seq) == 1 or t == u) and a.tobytes() == b.tobytes(), (path, t, u)
    if not godan:
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(encoded)
    assert sha(path) == original and dest.read_bytes() == encoded
    return [path.as_posix(), original, *source.size, path.stat().st_size,
            (target if godan else path).as_posix(), *ref.size, before.stat().st_size,
            full, target.as_posix(), *out.size, len(encoded), sha(dest), len(seq)]

catalogue = subprocess.check_output(["node", "-e",
    "console.log(JSON.stringify(require('./src/_data/catalogue')().fiches.flatMap(f=>f.images)))"])
rows = [audit(Path(p)) for p in sorted(set(json.loads(catalogue)))]
with open("docs/illustrations-dev.csv", "w", newline="", encoding="utf8") as file:
    writer = csv.writer(file, lineterminator="\n")
    writer.writerow("original sha256 largeur hauteur octets dev_avant l_avant h_avant octets_avant webp_sans_reduction dev_apres l_finale h_finale octets_apres sha256_final images".split())
    writer.writerows(rows)
print(len(rows), sum(r[6:8] != r[11:13] for r in rows), [sum(r[i] for r in rows) for i in [4,8,9,13]])
