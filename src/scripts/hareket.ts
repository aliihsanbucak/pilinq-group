// Hareket katmanı: Lenis + GSAP tek saat (web-hareket-kiti). Base.astro'da bir kez çalışır.
// İkinci bir `new Lenis()` ya da ayrı requestAnimationFrame döngüsü açma: çift kaydırma ve titreme yapar.
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const azalt = matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Telefon: kısa hareket mesafesi, dokunmatikte tarayıcının kendi kaydırması (Lenis yalnız tekerleği yumuşatır). */
export const mobil = matchMedia("(max-width: 767px), (pointer: coarse)").matches;
const m = (px: number) => (mobil ? Math.round(px * 0.6) : px);

// Mobilde adres çubuğu açılıp kapanınca tetikleyiciler yeniden hesaplanıp sıçramasın
ScrollTrigger.config({ ignoreMobileResize: true });
export let lenis: Lenis | null = null;

if (!azalt) {
  lenis = new Lenis({ autoRaf: false, lerp: 0.11, anchors: { offset: -72 } });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  (window as any).__lenis = lenis;
}

/** Sayfadaki işaretli öğelere giriş ve kaydırma hareketi verir.
 *  data-gir          → sayfa açılınca sırayla belirir
 *  data-gir-kaydir   → görünüme girince bir kez belirir
 *  data-kart         → kart; görünüme girince yukarı kayarak belirir
 *  data-kart-izgara  → içindeki kartlar toplu ve sırayla belirir */
export function hareketleriBaslat() {
  if (azalt) return;
  const temiz = { clearProps: "transform,opacity" };

  const gir = gsap.utils.toArray<HTMLElement>("[data-gir]");
  if (gir.length) gsap.from(gir, { y: m(18), opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.06, ...temiz });

  gsap.utils.toArray<HTMLElement>("[data-gir-kaydir]").forEach((el, i) => {
    gsap.from(el, { y: m(20), opacity: 0, duration: 0.7, ease: "expo.out", delay: (i % 4) * 0.06, ...temiz, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });

  gsap.utils.toArray<HTMLElement>("[data-kart]").forEach((el, i) => {
    gsap.from(el, { y: m(32), opacity: 0, duration: 0.8, ease: "expo.out", delay: (i % 3) * 0.07, ...temiz, scrollTrigger: { trigger: el, start: mobil ? "top 96%" : "top 92%", once: true } });
  });

  document.querySelectorAll<HTMLElement>("[data-kart-izgara]").forEach((izgara) => {
    // Tek tetikleyici: ızgara görünüme girince kartlar sırayla belirir
    const kartlar = [...izgara.children] as HTMLElement[];
    gsap.from(kartlar, { y: m(28), opacity: 0, duration: 0.75, ease: "expo.out", stagger: 0.07, ...temiz, scrollTrigger: { trigger: izgara, start: "top 92%", once: true } });
  });
}

/** Katalog gibi süzülen ızgaralarda yeni görünen kartları kısa ve hafif belirtir. */
export function kartlariBelirt(kartlar: HTMLElement[]) {
  if (azalt || !kartlar.length) return;
  gsap.fromTo(kartlar.slice(0, 12), { y: m(14), opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "expo.out", stagger: 0.035, overwrite: true, clearProps: "transform,opacity" });
  // görünmeyenleri hemen göster (12'den sonrası)
  kartlar.slice(12).forEach((k) => { k.style.opacity = ""; k.style.transform = ""; });
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

export { gsap, ScrollTrigger };
