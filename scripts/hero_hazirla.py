"""raw/hero/hd/<slug>.png (16:9, Real-ESRGAN çıktısı) -> public/hero, raw/kumas -> public/kumas, logo webp.

Kare 3:2'ye üstten duvar uzatılarak getirilir: üst şerit aynalanıp ağır bulanıklaştırılır,
yumuşak geçişle birleştirilir; böylece uzatmanın başladığı yerde çizgi görünmez.
Kullanım: py -3 scripts/hero_hazirla.py [slug ...]
"""
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps, ImageChops

K = Path(__file__).resolve().parent.parent
MERKEZ = {"jyt-965": 0.665, "ja-520": 0.705, "cgt-899": 0.71}  # mankenin yatay konumu
W, H, UST = 2560, 1700, 260


def hero(slug):
    im = Image.open(K / f"raw/hero/hd/{slug}.png").convert("RGB").resize((W, H - UST), Image.LANCZOS)
    # Başın üstünde kalan temiz duvar şeridi; aynalanıp bulanıklaştırılır
    serit = ImageOps.flip(im.crop((0, 0, W, 40))).resize((W, UST + 60), Image.BICUBIC).filter(ImageFilter.GaussianBlur(45))
    tuval = Image.new("RGB", (W, H))
    tuval.paste(im, (0, UST))
    maske = Image.new("L", (W, UST + 60), 255)
    maske.paste(Image.linear_gradient("L").rotate(180).resize((W, 60)), (0, UST))
    gren = Image.effect_noise((W, UST + 60), 1.5).convert("RGB")
    serit = ImageChops.add(serit, gren, 1, -128)
    tuval.paste(serit, (0, 0), maske)
    cik = K / "public/hero"
    tuval.save(cik / f"{slug}.webp", quality=80, method=6)
    tuval.resize((1280, 850), Image.LANCZOS).save(cik / f"{slug}-1280.webp", quality=80, method=6)
    x = max(0, min(W - 810, int(W * MERKEZ[slug]) - 405))
    dikey = tuval.crop((x, 0, x + 810, H))
    dikey.save(cik / f"{slug}-dikey.webp", quality=80, method=6)
    dikey.crop((185, 300, 625, 850)).resize((160, 200), Image.LANCZOS).save(cik / f"{slug}-kucuk.webp", quality=80, method=6)


def kumas(cift):
    ad, hedef = cift
    im = Image.open(K / f"raw/kumas/{ad}.jpg").convert("RGB")
    w, h = im.size
    yk = int(w * 1.25)
    im.crop((0, (h - yk) // 2, w, (h - yk) // 2 + yk)).resize((800, 1000), Image.LANCZOS).save(K / f"public/kumas/{hedef}.webp", quality=78, method=6)


if __name__ == "__main__":
    with ThreadPoolExecutor(4) as e:
        list(e.map(hero, sys.argv[1:] or list(MERKEZ)))
        list(e.map(kumas, [("waffle", "waffle_pique_cotton"), ("jersey", "cotton_jersey"), ("melange", "jogging_melange"), ("stretch", "bi_stretch")]))
    logo = Image.open(K / "public/brand/kaplan-pence.png")
    logo.resize((320, round(320 * logo.height / logo.width)), Image.LANCZOS).save(K / "public/brand/kaplan-pence.webp", quality=88, method=6)
