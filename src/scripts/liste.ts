// Teklif listesi: localStorage'da tutulur, sekmeler arası "storage" olayıyla eşitlenir.
// Her satır bir ürünün bir rengidir; aynı ürün farklı renklerde ayrı satırlar olarak eklenebilir.
// beden: boş dizi = asorti seri (tüm bedenler).
export type Kalem = { slug: string; code: string; qty: number; renk?: string; beden?: string[] };
const KEY = "pilinq-liste-v1";

export const anahtar = (k: { slug: string; renk?: string }) => `${k.slug}|${k.renk ?? ""}`;

export function oku(): Kalem[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((k) => k && typeof k.slug === "string") : [];
  } catch {
    return [];
  }
}

function yaz(list: Kalem[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent("liste:degisti"));
}

export const var_mi = (slug: string) => oku().some((k) => k.slug === slug);
export const urunSatirlari = (slug: string) => oku().filter((k) => k.slug === slug);

/** Aynı ürün + renk varsa günceller, yoksa yeni satır ekler */
export function ekle(slug: string, code: string, qty = 0, renk?: string, beden?: string[]) {
  const list = oku();
  const k = list.find((x) => anahtar(x) === anahtar({ slug, renk }));
  if (k) {
    if (qty) k.qty = qty;
    if (beden) k.beden = beden;
  } else list.push({ slug, code, qty, ...(renk ? { renk } : {}), beden: beden ?? [] });
  yaz(list);
}

/** Satırı siler (anahtar) */
export function cikar(a: string) { yaz(oku().filter((k) => anahtar(k) !== a)); }
/** Ürünün tüm satırlarını siler */
export function urunuCikar(slug: string) { yaz(oku().filter((k) => k.slug !== slug)); }

export function guncelle(a: string, degis: Partial<Pick<Kalem, "qty" | "renk" | "beden">>) {
  const list = oku();
  const i = list.findIndex((k) => anahtar(k) === a);
  if (i < 0) return;
  const k = { ...list[i], ...degis };
  if (degis.qty !== undefined) k.qty = Math.max(0, Math.round(degis.qty) || 0);
  // renk değişti ve aynı renk zaten listede: iki satırı birleştir
  const es = "renk" in degis ? list.findIndex((x, j) => j !== i && anahtar(x) === anahtar(k)) : -1;
  if (es >= 0) {
    const e = list[es];
    e.qty = (e.qty || 0) + (k.qty || 0);
    e.beden = [...new Set([...(e.beden ?? []), ...(k.beden ?? [])])];
    list.splice(i, 1);
  } else list[i] = k;
  yaz(list);
}

export function temizle() { yaz([]); }

// Sayaçlar ve katalog kartlarındaki hızlı ekleme düğmeleri
function boya() {
  const list = oku();
  const n = list.length;
  document.querySelectorAll<HTMLElement>("[data-liste-sayi]").forEach((el) => {
    el.textContent = String(n);
    el.hidden = n === 0;
  });
  const slugs = new Set(list.map((k) => k.slug));
  const cubuk = document.querySelector<HTMLElement>("[data-liste-cubugu]");
  if (cubuk) {
    cubuk.toggleAttribute("data-cubuk-bos", n === 0);
    if (n) cubuk.querySelector("[data-cubuk-metin]")!.textContent = cubuk.dataset.sablon!.replace("9999", String(slugs.size));
  }
  document.querySelectorAll<HTMLButtonElement>("[data-ekle]").forEach((b) => {
    const on = slugs.has(b.dataset.ekle!);
    b.setAttribute("aria-pressed", String(on));
    const label = b.querySelector<HTMLElement>("[data-etiket]");
    if (label) label.textContent = on ? b.dataset.eklendi! : b.dataset.ekleMetin!;
  });
}

export function baslat() {
  document.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-ekle]");
    if (!b) return;
    e.preventDefault();
    const slug = b.dataset.ekle!;
    if (var_mi(slug)) urunuCikar(slug);
    else ekle(slug, b.dataset.kod!, 0);
  });
  window.addEventListener("liste:degisti", boya);
  window.addEventListener("storage", (e) => { if (e.key === KEY) boya(); });
  boya();
}
