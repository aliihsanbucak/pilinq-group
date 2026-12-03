// Renk paleti ve beden seçenekleri.
// Ürünlerin hangi fotoğrafının hangi renk olduğu src/data/renk-etiket.txt içinde (elle düzeltilebilir).
// Anahtar biçimleri: "siyah" (düz) · "cizgili-gri" (çizgili) · "desen-mavi" (desenli) · "beyaz+mavi" (iki renk)
import etiket from "../data/renk-etiket.txt?raw";
import bedenData from "../data/bedenler.json";
import type { Lang } from "../i18n";

type Ad = Record<Lang, string>;
export const RENK: Record<string, { hex: string; ad: Ad }> = {
  beyaz: { hex: "#f4f4f1", ad: { tr: "Beyaz", en: "White", ar: "أبيض", ru: "Белый" } },
  ekru: { hex: "#ece4cf", ad: { tr: "Ekru", en: "Ecru", ar: "إكرو", ru: "Экрю" } },
  tas: { hex: "#c8bca8", ad: { tr: "Taş", en: "Stone", ar: "حجري", ru: "Каменный" } },
  bej: { hex: "#d4bf98", ad: { tr: "Bej", en: "Beige", ar: "بيج", ru: "Бежевый" } },
  camel: { hex: "#a97a4d", ad: { tr: "Camel", en: "Camel", ar: "جملي", ru: "Кэмел" } },
  vizon: { hex: "#8b7d70", ad: { tr: "Vizon", en: "Taupe", ar: "بني رمادي", ru: "Тауп" } },
  kahve: { hex: "#5a3f2f", ad: { tr: "Kahverengi", en: "Brown", ar: "بني", ru: "Коричневый" } },
  kiremit: { hex: "#9c4a32", ad: { tr: "Kiremit", en: "Rust", ar: "قرميدي", ru: "Терракотовый" } },
  "acik-gri": { hex: "#c5c8cc", ad: { tr: "Açık gri", en: "Light grey", ar: "رمادي فاتح", ru: "Светло-серый" } },
  gri: { hex: "#8f9399", ad: { tr: "Gri", en: "Grey", ar: "رمادي", ru: "Серый" } },
  antrasit: { hex: "#4a4d53", ad: { tr: "Antrasit", en: "Anthracite", ar: "فحمي", ru: "Антрацит" } },
  siyah: { hex: "#1d1e21", ad: { tr: "Siyah", en: "Black", ar: "أسود", ru: "Чёрный" } },
  lacivert: { hex: "#232c46", ad: { tr: "Lacivert", en: "Navy", ar: "كحلي", ru: "Тёмно-синий" } },
  "gri-mavi": { hex: "#6c84a3", ad: { tr: "Gri mavi", en: "Dusty blue", ar: "أزرق رمادي", ru: "Серо-голубой" } },
  mavi: { hex: "#2f6cb4", ad: { tr: "Mavi", en: "Blue", ar: "أزرق", ru: "Синий" } },
  "bebek-mavisi": { hex: "#a9c7e4", ad: { tr: "Bebe mavisi", en: "Light blue", ar: "أزرق فاتح", ru: "Голубой" } },
  turkuaz: { hex: "#4cc3c9", ad: { tr: "Turkuaz", en: "Turquoise", ar: "فيروزي", ru: "Бирюзовый" } },
  petrol: { hex: "#22596a", ad: { tr: "Petrol", en: "Petrol blue", ar: "أزرق بترولي", ru: "Петроль" } },
  mint: { hex: "#9fd0b9", ad: { tr: "Mint", en: "Mint", ar: "نعناعي", ru: "Мятный" } },
  adacayi: { hex: "#8a9e86", ad: { tr: "Adaçayı", en: "Sage", ar: "مريمية", ru: "Шалфей" } },
  yesil: { hex: "#4c8a5a", ad: { tr: "Yeşil", en: "Green", ar: "أخضر", ru: "Зелёный" } },
  haki: { hex: "#66694a", ad: { tr: "Haki", en: "Khaki", ar: "كاكي", ru: "Хаки" } },
  "koyu-yesil": { hex: "#23402f", ad: { tr: "Koyu yeşil", en: "Dark green", ar: "أخضر داكن", ru: "Тёмно-зелёный" } },
  bordo: { hex: "#6a2433", ad: { tr: "Bordo", en: "Burgundy", ar: "عنابي", ru: "Бордовый" } },
  kirmizi: { hex: "#c33a32", ad: { tr: "Kırmızı", en: "Red", ar: "أحمر", ru: "Красный" } },
  turuncu: { hex: "#e06a2c", ad: { tr: "Turuncu", en: "Orange", ar: "برتقالي", ru: "Оранжевый" } },
  somon: { hex: "#e9a183", ad: { tr: "Somon", en: "Salmon", ar: "سلموني", ru: "Лососевый" } },
  sari: { hex: "#e6c03c", ad: { tr: "Sarı", en: "Yellow", ar: "أصفر", ru: "Жёлтый" } },
  pembe: { hex: "#e7a6b8", ad: { tr: "Pembe", en: "Pink", ar: "وردي", ru: "Розовый" } },
  "gul-kurusu": { hex: "#b98d8f", ad: { tr: "Gül kurusu", en: "Dusty rose", ar: "وردي مغبر", ru: "Пыльная роза" } },
};

const ONEK: Record<string, Ad> = {
  cizgili: { tr: "Çizgili", en: "Striped", ar: "مخطط", ru: "В полоску" },
  desen: { tr: "Desenli", en: "Print", ar: "مطبوع", ru: "Принт" },
};

function coz(key: string): { tur: "duz" | "cizgili" | "desen" | "cift"; renk: string[] } {
  if (key.includes("+")) return { tur: "cift", renk: key.split("+") };
  for (const t of ["cizgili", "desen"] as const) if (key.startsWith(`${t}-`)) return { tur: t, renk: [key.slice(t.length + 1)] };
  return { tur: "duz", renk: [key] };
}

const hex = (k: string) => RENK[k]?.hex ?? "#999999";

export function renkAdi(lang: Lang, key: string) {
  const { tur, renk } = coz(key);
  const ad = (k: string) => RENK[k]?.ad[lang] ?? k;
  if (tur === "cift") return renk.map(ad).join(" / ");
  if (tur === "duz") return ad(renk[0]);
  const on = ONEK[tur][lang];
  return lang === "en" ? `${ad(renk[0])} ${on.toLowerCase()}` : `${on} ${ad(renk[0]).toLocaleLowerCase(lang)}`;
}

/** Renk yuvarlağının CSS arka planı */
export function renkStil(key: string) {
  const { tur, renk } = coz(key);
  const a = hex(renk[0]);
  if (tur === "cift") return `linear-gradient(135deg, ${a} 50%, ${hex(renk[1])} 50%)`;
  if (tur === "cizgili") return `repeating-linear-gradient(45deg, ${a} 0 3px, #f4f4f1 3px 6px)`;
  if (tur === "desen") return `radial-gradient(circle at 30% 30%, #f4f4f1 0 1.6px, transparent 2px) 0 0/7px 7px, ${a}`;
  return a;
}

export type Renk = { id: string; gorseller: number[] };

const TABLO: Record<string, string[]> = {};
for (const satir of etiket.split(/\r?\n/)) {
  if (!satir.trim() || satir.startsWith("#")) continue;
  const i = satir.indexOf(":");
  if (i > 0) TABLO[satir.slice(0, i).trim()] = satir.slice(i + 1).trim().split(/\s+/);
}

/** Ürünün renkleri, fotoğraflarda ilk göründükleri sırayla */
export function urunRenkleri(slug: string, images: number[]): Renk[] {
  const t = TABLO[slug];
  if (!t) return [];
  const out: Renk[] = [];
  images.forEach((n, i) => {
    const id = t[i];
    if (!id) return;
    const r = out.find((x) => x.id === id);
    if (r) r.gorseller.push(n);
    else out.push({ id, gorseller: [n] });
  });
  return out;
}

const BEDEN = bedenData as Record<string, string[]>;
export const bedenler = (category: string) => BEDEN[category] ?? BEDEN.varsayilan;
