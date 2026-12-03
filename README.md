# Pilinq Group — katalog sitesi

Mersin'de toptan giyim üreten Pilinq Group için 4 dilli (TR / EN / AR / RU) katalog sitesi.
Astro ile üretilen statik site: çıktı düz HTML, CSS ve JavaScript'tir.

## Çalıştırma

```bash
npm install
npm run dev        # geliştirme: http://localhost:4321
npm run build      # dist/ klasörüne derler (kendi alan adı için)
```

GitHub Pages sürümü `main` dalına her gönderimde otomatik derlenip yayınlanır
(`.github/workflows/yayinla.yml`, `GH=1` ile `/pilinq-group/` alt yolunda).

## Klasörler

| Klasör | İçerik |
|---|---|
| `src/pages/[lang]/` | Sayfalar: ana sayfa, katalog, ürün, teklif listesi |
| `src/i18n.ts` | Dört dildeki bütün metinler |
| `src/data/products.json` | Ürün listesi (`scripts/urunleri_hazirla.py` üretir) |
| `src/scripts/` | Teklif listesi, açılış kumaş sahnesi (three.js), ürün 3D görüntüleyici |
| `public/` | Ürün görselleri, kumaş dokuları, marka görselleri |
| `blender/` | Kumaş simülasyonu betikleri |
