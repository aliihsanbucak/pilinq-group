// Fuar duyurusu: geri sayım, bitince gizleme, video görünürken oynatma, ses düğmesi.
export function fuarBaslat() {
  const bolum = document.querySelector<HTMLElement>("section[data-fuar-bitis]");
  if (!bolum) return;
  const bas = new Date(bolum.dataset.fuarBaslangic!).getTime();
  const bit = new Date(bolum.dataset.fuarBitis!).getTime();
  const simdi = Date.now();

  if (simdi > bit) {
    document.querySelectorAll<HTMLElement>("[data-fuar]").forEach((el) => (el.hidden = true));
    return;
  }

  const kalan = bolum.querySelector<HTMLElement>("[data-fuar-kalan]");
  if (kalan) {
    const yazi = kalan.querySelector("span")!;
    if (simdi >= bas) yazi.textContent = kalan.dataset.bugun!;
    else {
      const gun = Math.ceil((bas - simdi) / 86_400_000);
      yazi.textContent = kalan.dataset.sablon!.replace("9999", String(gun));
    }
    kalan.hidden = false;
  }

  const video = bolum.querySelector<HTMLVideoElement>("[data-fuar-video]");
  if (!video) return;
  const azalt = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (azalt) video.controls = true;
  else {
    new IntersectionObserver(([g]) => {
      if (g.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.35 }).observe(video);
  }

  const ses = bolum.querySelector<HTMLButtonElement>("[data-fuar-ses]");
  ses?.addEventListener("click", () => {
    video.muted = !video.muted;
    if (!video.muted) video.play().catch(() => {});
    const acik = !video.muted;
    ses.setAttribute("aria-pressed", String(acik));
    ses.querySelector(".ses-acik")?.classList.toggle("hidden", !acik);
    ses.querySelector(".ses-kapali")?.classList.toggle("hidden", acik);
    ses.querySelector("span")!.textContent = acik ? ses.dataset.kapat! : ses.dataset.ac!;
  });
}
