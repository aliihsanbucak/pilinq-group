import { path, t, type Lang } from "../i18n";
import { products, img, type Product } from "./products";

// Menü sayıları ve bağlantılar aynı filtre tanımından üretilir.
export function catalogLink(lang: Lang, type = "", category = "", label?: string) {
  const params = new URLSearchParams();
  if (type) params.set("tur", type);
  if (category) params.set("koleksiyon", category);
  const count = products.filter((p) => (!type || p.type === type) && (!category || category.split(",").includes(p.category))).length;
  return { label: label ?? t(lang).types[type as keyof ReturnType<typeof t>["types"]], count, href: `${path(lang, "katalog/")}${params.size ? `?${params}` : ""}` };
}

export function navigation(lang: Lang) {
  const d = t(lang);
  const link = (type = "", category = "", label?: string) => catalogLink(lang, type, category, label);
  const cover = (filter: (p: Product) => boolean) => img([...products].filter(filter).sort((a, b) => b.images.length - a.images.length)[0]);
  return {
    groups: [
      { title: d.menu.men, sections: [
        { title: d.menu.tops, links: [link("tshirt", "kompak"), link("set", "kompak")] },
        { title: d.menu.bottoms, links: [link("jogger", "kompak"), link("sweatpants", "kompak"), link("shorts", "kompak"), link("capri", "kompak"), link("swim", "swim")] },
        { title: "", links: [link("", "kompak,swim", d.menu.allMen)] },
      ] },
      { title: d.cats.kids, sections: [{ title: "", links: [link("set", "kids"), link("tshirt", "kids"), link("sweatpants", "kids"), link("", "kids", d.menu.allKids)] }] },
      { title: d.menu.collections, sections: [{ title: "", links: [link("", "kompak", d.cats.kompak), link("", "kids", d.cats.kids), link("", "swim", d.types.swim), link("", "", d.collection.all)] }] },
    ],
    corporate: [
      { href: path(lang, "hakkimizda/"), label: d.about.title },
      { href: `${path(lang)}#showroom`, label: d.menu.showroom },
      { href: `${path(lang)}#iletisim`, label: d.nav.contact },
      { href: path(lang, "teklif/"), label: d.nav.list },
    ],
    popular: [link("tshirt"), link("jogger"), link("set"), link("shorts"), link("swim", "swim"), link("set", "kids", d.menu.kidsSet)],
    featured: [
      { ...link("tshirt", "kompak", d.menu.newTshirts), image: cover((p) => p.slug === "kt-304") },
      { ...link("", "kids", d.menu.kidsCollection), image: cover((p) => p.category === "kids") },
    ],
  };
}
