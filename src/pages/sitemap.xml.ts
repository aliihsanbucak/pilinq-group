// Dört dilin bütün sayfaları, birbirinin çevirisi olarak işaretli.
import type { APIRoute } from "astro";
import { LANGS, path } from "../i18n";
import { products } from "../lib/products";

export const GET: APIRoute = ({ site }) => {
  const kok = site!.toString().replace(/\/$/, "");
  const yollar = ["", "katalog/", "hakkimizda/", ...products.map((p) => `urun/${p.slug}/`)];
  const url = yollar.flatMap((y) => {
    const alt = LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${kok}${path(l, y)}"/>`).join("");
    return LANGS.map((l) => `<url><loc>${kok}${path(l, y)}</loc>${alt}</url>`);
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${url.join("\n")}\n</urlset>\n`, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
