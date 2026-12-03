"""raw/products.json + raw/img -> src/data/products.json + public/u/<slug>/<n>-{l,s}.webp

Gemini'nin sağ alt köşedeki yıldız logosu varsa OpenCV ile fondan doldurulur (geçici çözüm;
görseller logosuz yeniden üretilince bu adım hiçbir şey yapmaz). Sonra 4:5 orana ortadan kırpılır.
Tekrar çalıştırılabilir: var olan çıktıyı atlar.
"""
import json, re, sys, unicodedata
from pathlib import Path
from PIL import Image, ImageOps
import numpy as np
import cv2

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "raw"
OUT_IMG = ROOT / "public" / "u"
OUT_DATA = ROOT / "src" / "data" / "products.json"
SIZES = {"l": 1200, "s": 560}
RATIO = 4 / 5

TYPE = {"tisort": "tshirt", "t-shirt": "tshirt", "takim": "set", "pantolon": "jogger",
        "sort": "shorts", "esofman": "sweatpants", "denizsortu": "swim", "kapri": "capri"}
CAT = {"kompak": "kompak", "cocuk": "kids", "denizsortu": "swim"}

def slugify(code: str) -> str:
    tr = str.maketrans({"ı": "i", "İ": "i", "ş": "s", "Ş": "s", "ğ": "g", "Ğ": "g",
                        "ü": "u", "Ü": "u", "ö": "o", "Ö": "o", "ç": "c", "Ç": "c"})
    s = unicodedata.normalize("NFKD", code.translate(tr)).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

def logo_sil(im: Image.Image) -> tuple[Image.Image, bool]:
    a = np.array(im)
    h, w = a.shape[:2]
    cx, cy, r = w - 0.066 * w, h - 0.066 * w, 0.036 * w
    yy, xx = np.ogrid[:h, :w]
    # yıldız: elmas biçimli bölge; çevresindeki halka ile parlaklığı karşılaştır
    elmas = (np.abs(xx - cx) + np.abs(yy - cy)) <= r
    halka = ((np.abs(xx - cx) + np.abs(yy - cy)) <= r * 1.9) & ~((np.abs(xx - cx) + np.abs(yy - cy)) <= r * 1.25)
    gri = a.mean(axis=2)
    # Açık fonlarda logo çok soluk kalıyor (fark 3-5); tüm görsellerde aynı yerde olduğu için
    # yalnız köşede belirgin koyu bir nesne varsa (ürün/eşya) dokunma.
    if gri[elmas].mean() - gri[halka].mean() < -3:
        return im, False
    maske = cv2.dilate(elmas.astype(np.uint8) * 255, np.ones((5, 5), np.uint8), iterations=2)
    out = cv2.inpaint(a, maske, max(3, int(r * 0.3)), cv2.INPAINT_TELEA)
    return Image.fromarray(out), True

def crop45(im: Image.Image) -> Image.Image:
    w, h = im.size
    if w / h < RATIO:          # dikey: ortadan kes, ürün kadrajın altında da olabilir
        nh = round(w / RATIO); y = (h - nh) // 2
        return im.crop((0, y, w, y + nh))
    nw = round(h * RATIO)       # yatay/kare: ortadan kes
    x = (w - nw) // 2
    return im.crop((x, 0, x + nw, h))

LOGO = [0]

def main():
    items = json.loads((RAW / "products.json").read_text(encoding="utf-8"))
    out, seen = [], set()
    for p in sorted(items, key=lambda p: p["id"]):
        if not p["images"]:
            continue
        slug = slugify(p["code"]) or f"urun-{p['id']}"
        if slug in seen:
            slug = f"{slug}-{p['id']}"
        seen.add(slug)
        imgs = []
        for i, name in enumerate(p["images"], 1):
            src = RAW / "img" / name
            if not src.exists():
                continue
            d = OUT_IMG / slug; d.mkdir(parents=True, exist_ok=True)
            targets = {k: d / f"{i}-{k}.webp" for k in SIZES}
            if not all(t.exists() for t in targets.values()):
                im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
                im, silindi = logo_sil(im)
                LOGO[0] += silindi
                im = crop45(im)
                for k, w in SIZES.items():
                    r = im.resize((w, round(w / RATIO)), Image.LANCZOS)
                    r.save(targets[k], "WEBP", quality=80 if k == "l" else 76, method=6)
            imgs.append(i)
        if not imgs:
            continue
        out.append({
            "slug": slug, "code": p["code"], "id": p["id"],
            "type": TYPE.get(p["type"], "other"),
            "category": CAT.get(p["category"], "other"),
            "color": p["color"] or None,
            "images": imgs,
        })
    OUT_DATA.parent.mkdir(parents=True, exist_ok=True)
    OUT_DATA.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print("ürün:", len(out), "görsel:", sum(len(o["images"]) for o in out), "logo silinen:", LOGO[0])

if __name__ == "__main__":
    main()
