// Ana sayfa vitrini ve kategori kapakları. Ürün değiştirmek için yalnız kodları düzenleyin.
import { products, type Product } from "./products";
import { urunRenkleri } from "./renkler";

const bul = (slug: string) => {
  const p = products.find((x) => x.slug === slug);
  if (!p) throw new Error(`Vitrin ürünü katalogda yok: ${slug}`);
  return p;
};

export const vitrin = ["gt-721", "g-34", "ktk-453", "sa-507", "g-12", "otk-711", "gt-711", "cgt-900"].map(bul);

/** Kategori kapağı: ürün + kadraj konumu */
export const kapaklar: Record<string, { p: Product; pos: string }> = {
  tshirt: { p: bul("g-51"), pos: "50% 20%" },
  set: { p: bul("ut-714"), pos: "50% 12%" },
  jogger: { p: bul("mj-858"), pos: "50% 60%" },
  shorts: { p: bul("as-812"), pos: "50% 45%" },
  sweatpants: { p: bul("ka-503"), pos: "50% 60%" },
  kids: { p: bul("cgt-893"), pos: "50% 4%" },
  swim: { p: bul("ds-7"), pos: "50% 62%" },
};

/** Katalog sırası: önce vitrin, sonra türler dönüşümlü (ilk sayfa tek türden oluşmasın). */
export const karma: Product[] = (() => {
  const gruplar = new Map<string, Product[]>();
  for (const p of products) {
    if (vitrin.includes(p)) continue;
    const k = p.category === "kids" ? `kids-${p.type}` : p.type;
    gruplar.set(k, [...(gruplar.get(k) ?? []), p]);
  }
  const sira = [...gruplar.values()].sort((a, b) => b.length - a.length);
  const out = [...vitrin];
  for (let i = 0; sira.some((g) => i < g.length); i++) for (const g of sira) if (g[i]) out.push(g[i]);
  return out;
})();

/** Renk süzgeci: 30 renk 11 aileye iner. Anahtar aynı zamanda RENK içindeki temsilci renktir. */
export const RENK_AILE: Record<string, string[]> = {
  siyah: ["siyah"], beyaz: ["beyaz", "ekru"], gri: ["acik-gri", "gri", "antrasit"], bej: ["tas", "bej", "camel", "vizon"],
  kahve: ["kahve", "kiremit"], lacivert: ["lacivert"], mavi: ["mavi", "gri-mavi", "bebek-mavisi", "turkuaz", "petrol"],
  yesil: ["yesil", "koyu-yesil", "haki", "adacayi", "mint"], bordo: ["bordo"], kirmizi: ["kirmizi"], turuncu: ["turuncu", "somon", "sari"], pembe: ["pembe", "gul-kurusu"],
};
const aileBul = (id: string) => Object.keys(RENK_AILE).find((a) => RENK_AILE[a].includes(id));

/** Ürünün renk aileleri ve o rengi gösteren ilk görsel: { siyah: 3, bej: 1 } */
export function renkAileleri(p: Product): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of urunRenkleri(p.slug, p.images))
    for (const parca of r.id.replace(/^(cizgili|desen)-/, "").split("+")) {
      const a = aileBul(parca);
      if (a && !(a in out)) out[a] = r.gorseller[0];
    }
  return out;
}
