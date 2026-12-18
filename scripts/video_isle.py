"""Flow klibini kabin için işler: insan alfası + giysi maskesi → paketli video.

Kullanım: py -3.12 scripts/video_isle.py <girdi.mp4> <slug> [--giysi beyaz]
Çıktı:    public/kabin/<slug>/manken.mp4  (sol yarı: renk · sağ yarı: R=alfa, G=giysi maskesi)
          public/kabin/<slug>/manken.json (boyut, fps, süre)
Ara kareler raw/kabin/video/<slug>-kareler/ altında tutulur; alfa önbelleği yeniden kullanılır.
"""
import argparse
import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from ayir import alfa, oturum_ac  # noqa: E402

KOK = Path(__file__).resolve().parent.parent


def kareleri_ac(video: Path, klasor: Path) -> list[Path]:
    klasor.mkdir(parents=True, exist_ok=True)
    if not any(klasor.glob("k*.png")):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), str(klasor / "k%04d.png")], check=True)
    return sorted(klasor.glob("k*.png"))


def giysi_maskesi(rgb: np.ndarray, a: np.ndarray, tur: str) -> np.ndarray:
    """Beyaz tişört: insanın üst gövdesindeki parlak, doygunluğu düşük bölge (yumuşak kenarlı)."""
    h = rgb.shape[0]
    ys = np.where(a.max(1) > 0.5)[0]
    if len(ys) == 0:
        return np.zeros_like(a)
    ust, alt = ys[0], ys[-1]
    boy = alt - ust
    mx, mn = rgb.max(2), rgb.min(2)
    sat = (mx - mn) / (mx + 1e-3)
    v = mx / 255.0
    # beyaz kumaşın gölgeli kıvrımları da girsin: değer eşiği yumuşak
    m = np.clip((v - 0.45) / 0.2, 0, 1) * np.clip((0.2 - sat) / 0.1, 0, 1)
    yy = (np.arange(h)[:, None] - ust) / max(boy, 1)
    bolge = ((yy > 0.13) & (yy < 0.56)).astype(np.float32)  # boyundan bele
    m = m * bolge * (a > 0.4)
    img = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.6))
    return np.asarray(img, np.float32) / 255.0


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("slug"); ap.add_argument("--giysi", default="beyaz")
    ap.add_argument("--fps", type=int, default=24)
    x = ap.parse_args()
    video = Path(x.video)
    klasor = KOK / "raw/kabin/video" / f"{x.slug}-kareler"
    kareler = kareleri_ac(video, klasor)
    oturum = oturum_ac()

    alfalar, renkler = [], []
    for i, k in enumerate(kareler):
        onbellek = k.with_suffix(".alfa.png")
        im = Image.open(k).convert("RGB")
        if onbellek.exists():
            a = np.asarray(Image.open(onbellek), np.float32) / 255.0
        else:
            a = alfa(oturum, im)
            Image.fromarray((a * 255).astype(np.uint8)).save(onbellek)
        alfalar.append(a); renkler.append(np.asarray(im, np.float32))
        if i % 24 == 0:
            print(f"kare {i}/{len(kareler)}", flush=True)

    # tüm kareleri kapsayan kırpma kutusu (+ pay), 16'nın katı
    birlesik = np.max(np.stack(alfalar), 0) > 0.05
    ys, xs = np.where(birlesik)
    pay = 24
    y0, y1 = max(0, ys.min() - pay), min(birlesik.shape[0], ys.max() + pay)
    x0, x1 = max(0, xs.min() - pay), min(birlesik.shape[1], xs.max() + pay)
    w = (x1 - x0 + 15) // 16 * 16; h = (y1 - y0 + 15) // 16 * 16
    x1, y1 = min(birlesik.shape[1], x0 + w), min(birlesik.shape[0], y0 + h)
    x0, y0 = x1 - w, y1 - h

    cikti = KOK / "public/kabin" / x.slug
    cikti.mkdir(parents=True, exist_ok=True)
    paket = klasor / "paket"; paket.mkdir(exist_ok=True)
    for i, (rgb, a) in enumerate(zip(renkler, alfalar)):
        g = giysi_maskesi(rgb, a, x.giysi)
        r, aa, gg = rgb[y0:y1, x0:x1], a[y0:y1, x0:x1], g[y0:y1, x0:x1]
        # renk yarısı: kenar taşmasını önlemek için arka planı nötr griye bastır
        r = r * aa[..., None] + 128 * (1 - aa[..., None])
        maske = np.stack([aa * 255, gg * 255, np.zeros_like(aa)], -1)
        Image.fromarray(np.concatenate([r, maske], 1).clip(0, 255).astype(np.uint8)).save(paket / f"p{i:04d}.png")

    mp4 = cikti / "manken.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(x.fps), "-i", str(paket / "p%04d.png"),
                    "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p",
                    "-movflags", "+faststart", str(mp4)], check=True)
    # ilk kare: yükleme sırasında ve WebGL'siz cihazda gösterilir
    Image.fromarray(np.dstack([renkler[0][y0:y1, x0:x1], alfalar[0][y0:y1, x0:x1] * 255]).clip(0, 255).astype(np.uint8)).save(
        cikti / "manken-ilk.webp", "WEBP", quality=88)
    (cikti / "manken.json").write_text(json.dumps({"w": int(w), "h": int(h), "fps": x.fps, "sure": len(kareler) / x.fps}))
    print("bitti", mp4, mp4.stat().st_size // 1024, "KB", w, "x", h)


if __name__ == "__main__":
    main()
