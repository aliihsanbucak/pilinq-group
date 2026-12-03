// Teklif listesi: localStorage'da tutulur, sekmeler arası "storage" olayıyla eşitlenir.
export type Kalem = { slug: string; code: string; qty: number };
const KEY = "pilinq-liste-v1";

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

export function ekle(slug: string, code: string, qty = 0) {
  const list = oku();
  const k = list.find((x) => x.slug === slug);
  if (k) { if (qty) k.qty = qty; } else list.push({ slug, code, qty });
  yaz(list);
}

export function cikar(slug: string) { yaz(oku().filter((k) => k.slug !== slug)); }

export function adet(slug: string, qty: number) {
  const list = oku();
  const k = list.find((x) => x.slug === slug);
  if (k) { k.qty = Math.max(0, Math.round(qty) || 0); yaz(list); }
}

export function temizle() { yaz([]); }

// Sayaçlar ve "listeye ekle" düğmeleri
function boya() {
  const n = oku().length;
  document.querySelectorAll<HTMLElement>("[data-liste-sayi]").forEach((el) => {
    el.textContent = String(n);
    el.hidden = n === 0;
  });
  document.querySelectorAll<HTMLButtonElement>("[data-ekle]").forEach((b) => {
    const on = var_mi(b.dataset.ekle!);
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
    if (var_mi(slug)) cikar(slug);
    else {
      const q = b.dataset.adetGiris ? Number((document.querySelector<HTMLInputElement>(b.dataset.adetGiris))?.value || 0) : 0;
      ekle(slug, b.dataset.kod!, q);
    }
  });
  window.addEventListener("liste:degisti", boya);
  window.addEventListener("storage", (e) => { if (e.key === KEY) boya(); });
  boya();
}
