import { gsap, azalt, lenis } from "./hareket";

export function katalogMenusunuBaslat() {
  const ac = document.querySelector<HTMLButtonElement>("[data-menu-ac]")!;
  const menu = document.querySelector<HTMLDialogElement>("[data-menu]")!;
  const panel = menu.querySelector<HTMLElement>("[data-menu-panel]")!;
  const kapat = menu.querySelector<HTMLButtonElement>("[data-menu-kapat]")!;
  const masaustu = matchMedia("(min-width: 1024px)");
  const gruplar = [...menu.querySelectorAll<HTMLDetailsElement>(".menu-grup")];
  let kapaniyor = false;
  let oncekiOdak: HTMLElement | null = null;
  let tasma = "";
  let govdeTasma = "";
  const akordeon = () => { gruplar.forEach((grup) => {
    grup.open = masaustu.matches;
    grup.querySelector("summary")!.tabIndex = masaustu.matches ? -1 : 0;
  }); };
  akordeon();
  masaustu.addEventListener("change", akordeon);
  gruplar.forEach((grup) => {
    grup.querySelector("summary")!.addEventListener("click", (e) => { if (masaustu.matches) e.preventDefault(); });
    grup.addEventListener("toggle", () => {
      if (!masaustu.matches && grup.open) gruplar.forEach((diger) => { if (diger !== grup) diger.open = false; });
    });
  });
  function bitir() {
    menu.close();
    document.documentElement.style.overflow = tasma;
    document.body.style.overflow = govdeTasma;
    lenis?.start();
    ac.setAttribute("aria-expanded", "false");
    kapaniyor = false;
    oncekiOdak?.focus({ preventScroll: true });
  }
  function kapatMenu() {
    if (!menu.open || kapaniyor) return;
    kapaniyor = true;
    gsap.killTweensOf(panel);
    if (azalt) bitir();
    else gsap.to(panel, { y: -24, opacity: 0, duration: .35, ease: "power2.inOut", onComplete: bitir });
  }
  ac.addEventListener("click", () => {
    if (menu.open) { kapatMenu(); return; }
    oncekiOdak = document.activeElement as HTMLElement;
    tasma = document.documentElement.style.overflow;
    govdeTasma = document.body.style.overflow;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    menu.showModal();
    ac.setAttribute("aria-expanded", "true");
    gsap.fromTo(panel, { y: azalt ? 0 : -24, opacity: azalt ? 1 : 0 }, { y: 0, opacity: 1, duration: azalt ? 0 : .35, ease: "power2.out" });
    kapat.focus({ preventScroll: true });
  });
  kapat.addEventListener("click", kapatMenu);
  menu.addEventListener("cancel", (e) => { e.preventDefault(); kapatMenu(); });
  menu.addEventListener("click", (e) => { if (e.target === menu) kapatMenu(); });
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    // Sayfa içi bağlantı kaydırılmadan önce Lenis ve doğal kaydırmayı serbest bırak.
    gsap.killTweensOf(panel);
    bitir();
  }));
  // Yerel dialog odak yalıtımına ek olarak son/ilk öğede kesintisiz Tab döngüsü.
  menu.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const odaklar = [...menu.querySelectorAll<HTMLElement>('a[href], button, summary')].filter((el) => el.tabIndex >= 0 && el.checkVisibility());
    const ilk = odaklar[0], son = odaklar.at(-1);
    if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son?.focus(); }
    else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk?.focus(); }
  });
}
