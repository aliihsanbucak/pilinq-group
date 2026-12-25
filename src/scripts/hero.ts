// Slayt saati Web Animations API'den gelir; Lenis/GSAP için ikinci RAF açılmaz.
export function heroBaslat() {
  document.querySelectorAll<HTMLElement>("[data-hero-sahne]").forEach((hero) => {
    if (hero.dataset.heroHazir) return;
    hero.dataset.heroHazir = "true";

    const slides = [...hero.querySelectorAll<HTMLElement>("[data-hero-slide]")];
    const controls = [...hero.querySelectorAll<HTMLButtonElement>("[data-hero-control]")];
    const products = [...hero.querySelectorAll<HTMLAnchorElement>("[data-hero-product]")];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const zooms: (Animation | undefined)[] = [];
    let active = 0;
    let progress: Animation | undefined;
    let hovering = matchMedia("(hover: hover)").matches && hero.matches(":hover");
    let focused = hero.contains(document.activeElement);
    let visible = true;

    function sync() {
      const paused = hovering || focused || !visible || document.hidden;
      [progress, zooms[active]].forEach((animation) => {
        if (!animation) return;
        if (paused) animation.pause();
        else animation.play();
      });
    }

    function show(index: number) {
      if (progress) {
        progress.onfinish = null;
        progress.cancel();
        progress = undefined;
      }
      // Çıkış sırasında büyütme sabit kalsın; çapraz geçişte kadraj sıçramasın.
      zooms[active]?.pause();
      active = index;
      slides.forEach((slide, i) => { slide.dataset.active = String(i === active); });
      controls.forEach((control, i) => { control.setAttribute("aria-pressed", String(i === active)); });
      products.forEach((product, i) => { product.hidden = i !== active; });

      zooms[active]?.cancel();
      zooms[active] = undefined;
      if (reduced.matches) return;

      zooms[active] = slides[active].querySelector<HTMLElement>("[data-hero-zoom]")!.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.05)" }],
        { duration: 6000, easing: "linear", fill: "forwards" },
      );
      progress = controls[active].querySelector<HTMLElement>("[data-hero-progress]")!.animate(
        [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
        { duration: 6000, easing: "linear", fill: "forwards" },
      );
      progress.onfinish = () => show((active + 1) % slides.length);
      sync();
    }

    let start: Touch | undefined;
    hero.addEventListener("touchstart", e => {
      start = e.touches.length === 1 ? e.touches[0] : undefined;
    }, { passive: true });
    hero.addEventListener("touchend", e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = undefined;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const next = (dx < 0) !== (document.documentElement.dir === "rtl");
      show((active + (next ? 1 : -1) + slides.length) % slides.length);
    }, { passive: true });

    controls.forEach((control, index) => control.addEventListener("click", () => show(index)));
    hero.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      hovering = true;
      sync();
    });
    hero.addEventListener("pointerleave", () => { hovering = false; sync(); });
    hero.addEventListener("focusin", () => { focused = true; sync(); });
    hero.addEventListener("focusout", (event) => {
      focused = event.relatedTarget instanceof Node && hero.contains(event.relatedTarget);
      sync();
    });
    document.addEventListener("visibilitychange", sync);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(hero);
    reduced.addEventListener("change", () => {
      zooms.forEach((animation) => animation?.cancel());
      show(0);
    });
    show(0);
  });
}
