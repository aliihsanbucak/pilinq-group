import data from "../data/products.json";
import models from "../data/models.json";
import type { Lang } from "../i18n";
import { t } from "../i18n";

export type Product = {
  slug: string;
  code: string;
  id: number;
  type: "tshirt" | "jogger" | "shorts" | "set" | "sweatpants" | "swim" | "capri" | "other";
  category: "kompak" | "kids" | "swim" | "other";
  color: string | null;
  images: number[];
};

export const products = (data as Product[]).filter((p) => p.images.length > 0);

// 3D modeli olan ürünler: { "<slug>": "/3d/urun/<dosya>.glb" }
export const productModels = models as Record<string, string>;

export const img = (p: Product, n = p.images[0], size: "l" | "s" = "s") => `${import.meta.env.BASE_URL.replace(/\/$/, "")}/u/${p.slug}/${n}-${size}.webp`;

export const typeName = (lang: Lang, p: Product) =>
  p.type === "other" ? "" : t(lang).types[p.type];

export const catName = (lang: Lang, p: Product) =>
  p.category === "other" ? "" : t(lang).cats[p.category];

export const productTitle = (lang: Lang, p: Product) => `${typeName(lang, p)} ${p.code}`.trim();

export const countBy = <K extends keyof Product>(key: K) =>
  products.reduce<Record<string, number>>((acc, p) => {
    const k = String(p[key]);
    acc[k] = (acc[k] ?? 0) + 1;
    return acc;
  }, {});

export const related = (p: Product, n = 4) =>
  products.filter((x) => x.slug !== p.slug && x.type === p.type && x.category === p.category).slice(0, n);
