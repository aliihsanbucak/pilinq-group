"""Poly Haven kumaş taramasından (CC0) büyüteç dokusu: 8K kırpma + kabartma haritasıyla yan ışık + ürün rengi.

Kullanım: py -3 scripts/doku_hazirla.py public/kumas <api.polyhaven.com files/<ad>.json ve info/<ad>.info klasörü>
"""
import io, json, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
import os
CIK = sys.argv[1]; os.chdir(sys.argv[2])
# ad: (gösterilen parça mm, renk ya da None, kabartma gücü)
K = {"waffle_pique_cotton": (62, (184, 162, 132), 1.5), "cotton_jersey": (30, (204, 196, 181), 1.5), "jogging_melange": (34, None, 1.3), "bi_stretch": (26, (25, 63, 69), 1.4)}
def al(j, ad):
    b = j[ad]; c = "8k" if "8k" in b else "4k"
    q = urllib.request.Request(b[c]["jpg"]["url"], headers={"User-Agent": "Mozilla/5.0"})
    return Image.open(io.BytesIO(urllib.request.urlopen(q, timeout=80).read())).convert("RGB"), c
def yap(k):
    mm, renk, guc = K[k]
    j = json.load(open(k + ".json")); boy = json.load(open(k + ".info"))["dimensions"][0]
    with ThreadPoolExecutor(3) as e: (d, c), (n, _), (a, _) = e.map(lambda x: al(j, x), ("Diffuse", "nor_gl", "AO"))
    w, h = d.size; p = int(w * mm / boy); x, y = int(w * .37), int(h * .41); kutu = (x, y, x + p, y + p)
    S = 1100
    f = lambda im: np.asarray(im.crop(kutu).resize((S, S), Image.LANCZOS), float) / 255
    D, N, A = f(d), f(n) * 2 - 1, f(a)[..., :1]
    N[..., :2] *= guc; N /= np.linalg.norm(N, axis=2, keepdims=True)
    L = np.array([-.55, .5, .67]); L /= np.linalg.norm(L)
    isik = np.clip((N * L).sum(2, keepdims=True), 0, 1) / L[2]
    lum = D.mean(2, keepdims=True); lum = lum / lum.mean()
    taban = D * (0.62 / D.mean()) if renk is None else (np.array(renk) / 255) * (1 + (lum - 1) * 1.6)
    r = np.clip(taban * (0.32 + 0.68 * isik ** 1.25) * (0.45 + 0.55 * A / A.mean()), 0, 1)
    im = Image.fromarray((r * 255).astype("uint8")); im.save(f"{CIK}/{k}-makro.webp", quality=74, method=6)
    return k, c, d.size, p, im
with ThreadPoolExecutor(2) as e: s = list(e.map(yap, K))
W = Image.new("RGB", (2000, 500))
for i, (k, c, z, p, im) in enumerate(s): print(k, c, z, "kırpma", p); W.paste(im.crop((200, 200, 700, 700)), (500 * i, 0))
W.save("bak2.jpg", quality=90)
