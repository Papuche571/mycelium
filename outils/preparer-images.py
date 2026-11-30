"""Prépare les photos du jeu (src/images/*.webp) à partir des originaux téléchargés sur Wikimedia Commons.

Usage : python3 outils/preparer-images.py DOSSIER_DES_ORIGINAUX
Le dossier doit contenir : champignon.jpg, souche.jpg, souche-vieille.jpg, mousse.jpg, ere0.jpg … ere5.jpg
(vignettes 960 ou 1920 px de Commons).
Le champignon est détouré automatiquement avec rembg (pip install rembg onnxruntime).
Les sources et licences sont listées dans src/images.js (crédits affichés dans Options).
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops

source = Path(sys.argv[1])
sortie = Path(__file__).resolve().parent.parent / "src" / "images"
sortie.mkdir(exist_ok=True)


def reduire(im, cote_max):
    im = im.copy()
    im.thumbnail((cote_max, cote_max), Image.LANCZOS)
    return im


# 1. Décors des ères : 1600 px au plus, compression assez forte (ils sont assombris et en mouvement).
for i in range(6):
    im = Image.open(source / f"ere{i}.jpg").convert("RGB")
    reduire(im, 1600).save(sortie / f"ere{i}.webp", "WEBP", quality=62, method=6)

# 2. Le champignon : détourage, recadrage, fondu en bas (il est posé dans la mousse).
from rembg import new_session, remove  # noqa: E402

im = Image.open(source / "champignon.jpg")
detoure = remove(im, session=new_session("isnet-general-use"), alpha_matting=True)
detoure = detoure.crop(detoure.getbbox())
alpha = detoure.getchannel("A")
w, h = detoure.size
seuil = int(h * 0.9)
masque = Image.new("L", (w, h), 255)
for y in range(seuil, h):
    v = int(255 * (1 - (y - seuil) / (h - seuil)))
    masque.paste(v, (0, y, w, y + 1))
detoure.putalpha(ImageChops.multiply(alpha, masque))
reduire(detoure, 1000).save(sortie / "champignon.webp", "WEBP", quality=82, method=6)

# 3. Les deux souches (jeune, puis vieille souche moussue) : détourées aussi.
session = new_session("isnet-general-use")
for nom, cote, rognage_gauche in [("souche", 700, 95), ("souche-vieille", 800, 0)]:
    s = remove(Image.open(source / f"{nom}.jpg"), session=session, alpha_matting=True)
    s = s.crop(s.getbbox())
    s = s.crop((rognage_gauche, 0, s.width, s.height))  # la photo de la jeune souche a un caillou à gauche
    s = s.crop(s.getbbox())
    reduire(s, cote).save(sortie / f"{nom}.webp", "WEBP", quality=80, method=6)

# 4. La mousse : le tapis de mousse ensoleillé au sol de la photo (vignette 1920 px), sans les troncs.
im = Image.open(source / "mousse.jpg").convert("RGB")
im = im.crop((960, 820, 1500, 1280))
im.resize((1000, round(1000 * im.height / im.width)), Image.LANCZOS).save(sortie / "mousse.webp", "WEBP", quality=74, method=6)
print("Images prêtes dans", sortie)
