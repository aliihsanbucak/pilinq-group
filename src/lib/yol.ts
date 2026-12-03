// Sitenin yayınlandığı alt yol (GitHub Pages'te "/pilinq-group", kendi alan adında "").
// Kökten başlayan bütün dosya yolları bundan geçer.
export const KOK = import.meta.env.BASE_URL.replace(/\/$/, "");
export const yol = (p: string) => `${KOK}${p}`;
