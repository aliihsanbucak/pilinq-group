"""İnsanı arka plandan ayırır (BiRefNet lite, MIT) ve isteğe bağlı giysi maskesi çıkarır.

Kullanım: py -3.12 scripts/ayir.py <girdi> [<girdi> ...]   → <ad>-a.png (gri: insan alfası)
Model:    araclar/ayirma/birefnet_lite.onnx (onnx-community/BiRefNet_lite-ONNX)
"""
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image

KOK = Path(__file__).resolve().parent.parent
MODEL = KOK / "araclar" / "ayirma" / "birefnet_lite.onnx"
BOYUT = 1024


def oturum_ac() -> ort.InferenceSession:
    return ort.InferenceSession(str(MODEL), providers=["CPUExecutionProvider"])


def alfa(oturum: ort.InferenceSession, img: Image.Image) -> np.ndarray:
    """0–1 arası insan alfası, girdi boyutunda."""
    w, h = img.size
    x = np.asarray(img.convert("RGB").resize((BOYUT, BOYUT), Image.BILINEAR), dtype=np.float32) / 255.0
    x = ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
    y = oturum.run(None, {oturum.get_inputs()[0].name: x})[-1].squeeze()
    y = 1 / (1 + np.exp(-y))  # logit → olasılık
    a = Image.fromarray((y * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)
    return np.asarray(a, dtype=np.float32) / 255.0


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    o = oturum_ac()
    for a in sys.argv[1:]:
        p = Path(a)
        m = alfa(o, Image.open(p))
        out = p.with_name(p.stem + "-a.png")
        Image.fromarray((m * 255).astype(np.uint8)).save(out)
        print(out)


if __name__ == "__main__":
    main()
