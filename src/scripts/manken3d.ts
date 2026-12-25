// Paketli videonun sağ yarısı veri olarak kalır; yalnız sol yarının rengi lineerleştirilir.
import {
  WebGLRenderer, Scene, OrthographicCamera, PlaneGeometry, ShaderMaterial, Mesh,
  VideoTexture, CanvasTexture, Color, Vector2, SRGBColorSpace, AdditiveBlending,
  type Texture,
} from "three";
import { gsap } from "./hareket";
import { yol } from "../lib/yol";

export type Gorunum = "on" | "yan" | "arka";
export type MankenUrunu = { slug: string; taban: string; duraklar: Record<Gorunum, number>; sure: number };
export type MankenOlayi = { slug: string; gorunum: Gorunum; oynuyor: boolean };
// Pozlarda bekleme süreleri (ms): ön → yan → arka → ön.
const BEKLEME: Record<Gorunum, number> = { on: 3000, yan: 2500, arka: 2500 };
const GORUNUMLER: Gorunum[] = ["on", "yan", "arka"];
const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragmentShader = /* glsl */ `
  uniform sampler2D uVideo;
  uniform sampler2D uEski;
  uniform vec2 uPiksel;
  uniform vec3 uRenk;
  uniform float uBoya, uTabanLum, uKoyu, uGecis;
  varying vec2 vUv;
  vec2 maske(sampler2D tx, vec2 p) {
    // Paket sınırında renk yarısından örnek almak dikey bir kart kenarı üretir.
    vec2 q = clamp(p, uPiksel * 0.5, 1.0 - uPiksel * 0.5);
    return texture2D(tx, vec2(0.5 + q.x * 0.5, q.y)).rg;
  }
  vec4 manken(sampler2D tx, vec2 p) {
    vec2 m = maske(tx, p);
    float a = smoothstep(0.08, 0.6, m.r);
    // Nötr griyle karışmış kenarı aç, içerideki daha opak komşularla destekle.
    vec3 toplam = vec3(0.0);
    float agirlik = 0.0;
    for (int i = 0; i < 5; i++) {
      vec2 ofset = i == 0 ? vec2(0.0) : i == 1 ? vec2(uPiksel.x, 0.0)
        : i == 2 ? vec2(-uPiksel.x, 0.0) : i == 3 ? vec2(0.0, uPiksel.y) : vec2(0.0, -uPiksel.y);
      vec2 q = clamp(p + ofset, uPiksel * 0.5, 1.0 - uPiksel * 0.5);
      float alfa = maske(tx, q).r;
      vec3 c = texture2D(tx, vec2(q.x * 0.5, q.y)).rgb;
      c = clamp((c - vec3(0.502) * (1.0 - alfa)) / max(alfa, 0.15), 0.0, 1.0);
      float w = pow(alfa, 4.0) * (i == 0 ? 4.0 : 1.0);
      toplam += c * w;
      agirlik += w;
    }
    vec3 renk = sRGBTransferEOTF(vec4(toplam / max(agirlik, 0.00001), 1.0)).rgb;
    float lum = dot(renk, vec3(0.2126, 0.7152, 0.0722));
    // gölgeli kenar/yaka pikselleri boyada siyah çizgiye dönmesin: oranı sınırla
    float oran = 1.0 + (clamp(lum / uTabanLum, 0.5, 1.2) - 1.0) * 0.65;
    // yaka ve etek sınırında ten/kot karışımı gri çizgi bırakmasın
    oran = mix(max(oran, 0.9), oran, smoothstep(0.55, 0.95, m.g));
    // koyu renklerde çarpım kıvrımı yok eder: hedef koyulaştıkça ışık-gölge ayrıntısını ekleyerek koru
    float hedefLum = dot(uRenk, vec3(0.2126, 0.7152, 0.0722));
    float ayrinti = mix(0.05, 0.2, 1.0 - smoothstep(0.0, 0.25, hedefLum));
    vec3 boyali = max(vec3(0.0), uRenk * oran + (oran - 1.0) * ayrinti);
    // Maske renk kanalında taşındığı için kol kenarına ince bir boya izi sızar:
    // boya yalnız birkaç piksel ötesinde de kumaş olan yere uygulanır.
    vec2 uzak = uPiksel * 5.0;
    float kumas = max(max(maske(tx, p + vec2(uzak.x, 0.0)).g, maske(tx, p - vec2(uzak.x, 0.0)).g),
      max(maske(tx, p + vec2(0.0, uzak.y)).g, maske(tx, p - vec2(0.0, uzak.y)).g));
    renk = mix(renk, boyali, smoothstep(0.04, 0.5, m.g) * smoothstep(0.45, 0.8, kumas) * uBoya);
    float rim = max(0.0, m.r - min(maske(tx, p + vec2(uPiksel.x * 2.0, 0.0)).r,
      maske(tx, p - vec2(uPiksel.x * 2.0, 0.0)).r));
    renk *= mix(1.0, mix(0.7, 1.0, smoothstep(0.0, 0.85, p.y)), uKoyu);
    renk += vec3(1.0, 0.91, 0.77) * rim * uKoyu * 0.12;
    return vec4(renk * a, a);
  }
  void main() {
    vec4 sonuc = manken(uVideo, vUv);
    if (uGecis < 1.0) sonuc = mix(manken(uEski, vUv), sonuc, uGecis);
    if (sonuc.a < 0.02) discard;
    // Çıkış dönüşümünden sonra premultiply: sayfanın iki zemininde de temiz kenar.
    gl_FragColor = vec4(sonuc.rgb / max(sonuc.a, 0.00001), sonuc.a);
    #include <colorspace_fragment>
    gl_FragColor.rgb *= gl_FragColor.a;
  }
`;

export async function mankenSahnesi(canvas: HTMLCanvasElement, opts: {
  azalt: boolean;
  hazir?: () => void;
  hata?: () => void;
  signal?: AbortSignal;
  urun: MankenUrunu;
}) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) throw new Error("WebGL kullanılamıyor");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 2, -2, 0.1, 20);
  camera.position.z = 5;
  const TEMEL_ZOOM = 1.16; // videodaki boşluğu kırpar, manken kadrajı doldurur
  camera.zoom = TEMEL_ZOOM;
  const geo = new PlaneGeometry(1, 1);
  const video = document.createElement("video");
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.crossOrigin = "anonymous";
  video.hidden = true;
  video.setAttribute("playsinline", "");
  canvas.parentElement!.append(video);
  let doku = new VideoTexture(video);
  doku.colorSpace = SRGBColorSpace;
  const eskiKare = document.createElement("canvas");
  const eskiDoku = new CanvasTexture(eskiKare);
  const u = {
    uVideo: { value: doku as Texture }, uEski: { value: eskiDoku as Texture },
    uPiksel: { value: new Vector2(1 / 512, 1 / 1024) },
    uRenk: { value: new Color("#f4f4f1") }, uBoya: { value: 0 },
    uTabanLum: { value: 0.8 }, uKoyu: { value: document.documentElement.dataset.tema === "koyu" ? 1 : 0 },
    uGecis: { value: 1 },
  };
  const mat = new ShaderMaterial({ uniforms: u, vertexShader, fragmentShader, transparent: true, premultipliedAlpha: true, depthWrite: false });
  const manken = new Mesh(geo, mat);
  manken.renderOrder = 2;
  scene.add(manken);
  const isiklar: ShaderMaterial[] = [];
  function isik(koni: boolean, genislik: number, yukseklik: number, y: number, genis = false) {
    const m = new ShaderMaterial({
      uniforms: { uKoyu: u.uKoyu }, vertexShader, transparent: true, depthWrite: false,
      blending: koni || genis ? AdditiveBlending : undefined,
      fragmentShader: /* glsl */ `
        uniform float uKoyu;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          ${koni ? `
            float w = mix(0.95, 0.08, vUv.y);
            float alfa = (1.0 - smoothstep(w * 0.45, w, abs(p.x)))
              * smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.8, 1.0, vUv.y));
            gl_FragColor = vec4(vec3(1.0, 0.92, 0.8), alfa * uKoyu * 0.045);
          ` : genis ? `
            float alfa = exp(-dot(p, p) * 3.8) * (1.0 - smoothstep(0.75, 1.0, length(p)));
            gl_FragColor = vec4(vec3(1.0, 0.91, 0.77), alfa * uKoyu * 0.16);
          ` : `
            float alfa = exp(-dot(p, p) * 4.0) * (1.0 - smoothstep(0.7, 1.0, length(p)));
            gl_FragColor = vec4(vec3(0.04), alfa * (1.0 - uKoyu) * ${genislik > 1.5 ? "0.07" : "0.22"});
          `}
          #include <colorspace_fragment>
        }
      `,
    });
    const mesh = new Mesh(geo, m);
    mesh.scale.set(genislik, yukseklik, 1);
    mesh.position.set(0, y, -0.1);
    scene.add(mesh);
    isiklar.push(m);
  }
  isik(true, 2.5, 4.2, 0.1);
  // Video kırpmasının ayak altındaki payını gölgeye ekleme: temas zeminde kalır.
  const zemin = -1.42;
  isik(false, 2.0, 0.32, zemin);
  isik(false, 1.3, 0.16, zemin);
  isik(false, 2.1, 0.4, zemin, true);

  let urun = opts.urun, hedef: Gorunum = "on";
  let kapali = false, gorunur = false, hazir = false, donuyor = false, saracak = false;
  let oran = 0.6, fps = 24, yukleme = 0, videoKaresi: number | undefined;
  let zamanlayici: number | undefined;
  let kalan = BEKLEME.on, bitis = 0;
  let yuklemeIptal: AbortController | undefined;
  const dinle = new AbortController();
  const dinleyenler = new Set<(olay: MankenOlayi) => void>();
  const bildir = () => dinleyenler.forEach((cb) => cb({ slug: urun.slug, gorunum: hedef, oynuyor: donuyor }));
  const etkin = () => gorunur && !document.hidden && !kapali && hazir;
  const animasyonlar = [u.uBoya, u.uRenk.value, u.uKoyu, u.uGecis];
  function renk(hex: string | null) {
    gsap.to(u.uBoya, { value: hex ? 1 : 0, duration: 0.45, overwrite: true });
    if (hex) {
      const c = new Color(hex);
      gsap.to(u.uRenk.value, { r: c.r, g: c.g, b: c.b, duration: 0.45, overwrite: true });
    }
  }
  function tema(koyu: boolean) {
    gsap.to(u.uKoyu, { value: koyu ? 1 : 0, duration: 0.6, overwrite: true });
  }
  function kareyiIptalEt() {
    if (videoKaresi !== undefined) video.cancelVideoFrameCallback(videoKaresi);
    videoKaresi = undefined;
  }
  function beklemeyiDurdur() {
    if (zamanlayici === undefined) return;
    clearTimeout(zamanlayici);
    zamanlayici = undefined;
    kalan = Math.max(0, bitis - performance.now());
  }
  let elle = false;
  function beklemeyiBaslat() {
    if (elle || opts.azalt || !etkin() || donuyor || zamanlayici !== undefined) return;
    bitis = performance.now() + kalan;
    zamanlayici = window.setTimeout(() => {
      zamanlayici = undefined;
      if (etkin()) ileri();
    }, kalan);
  }
  function duragaVar() {
    video.pause();
    kareyiIptalEt();
    donuyor = false;
    saracak = false;
    video.currentTime = urun.duraklar[hedef];
    kalan = BEKLEME[hedef];
    beklemeyiBaslat();
    bildir();
  }
  function denetle(t: number) {
    if (donuyor && saracak && t >= Math.min(urun.sure, video.duration) - 0.5 / fps) { basaSar(); return; }
    if (donuyor && !saracak && t >= urun.duraklar[hedef] - 0.5 / fps) duragaVar();
  }
  function kareyiBekle() {
    if (typeof video.requestVideoFrameCallback !== "function" || videoKaresi !== undefined || !etkin() || !donuyor) return;
    videoKaresi = video.requestVideoFrameCallback((_t, meta) => {
      videoKaresi = undefined;
      denetle(meta.mediaTime);
      kareyiBekle();
    });
  }
  function oynat() {
    if (!etkin() || !donuyor) return;
    kareyiBekle();
    void video.play().catch((e: unknown) => {
      if (e instanceof DOMException && e.name === "AbortError") return;
      // Otomatik oynatmayı reddeden tarayıcıda erişilebilir durağa doğrudan geç.
      if (!kapali && donuyor && etkin()) duragaVar();
    });
  }
  function git(g: Gorunum) {
    if (kapali || !hazir || !GORUNUMLER.includes(g)) return;
    beklemeyiDurdur();
    kalan = BEKLEME[g];
    hedef = g;
    gsap.killTweensOf(u.uGecis);
    u.uGecis.value = 1;
    if (opts.azalt) {
      video.pause();
      kareyiIptalEt();
      donuyor = false;
      video.currentTime = urun.duraklar[g];
      bildir();
      return;
    }
    if (Math.abs(video.currentTime - urun.duraklar[g]) < 0.5 / fps) { duragaVar(); return; }
    saracak = urun.duraklar[g] < video.currentTime;
    donuyor = true;
    bildir();
    oynat();
  }
  function sec(g: Gorunum) {
    elle = true;
    hedef = g;
    beklemeyiDurdur();
    duragaVar();
  }
  function yakinlastir(yakin: boolean) {
    camera.zoom = yakin ? 1.95 : TEMEL_ZOOM;
    camera.position.y = yakin ? 0.48 : 0;
    camera.updateProjectionMatrix();
  }
  const ileri = () => git(GORUNUMLER[(GORUNUMLER.indexOf(hedef) + 1) % 3]);
  function basaSar() {
    if (!donuyor) return;
    saracak = false;
    video.currentTime = 0;
    if (hedef === "on") duragaVar(); else oynat();
  }
  video.addEventListener("ended", basaSar, { signal: dinle.signal });
  video.addEventListener("seeked", () => {
    doku.needsUpdate = true;
  }, { signal: dinle.signal });
  video.addEventListener("error", () => { if (hazir) opts.hata?.(); }, { signal: dinle.signal });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); opts.hata?.(); yokEt(); }, { signal: dinle.signal });
  let bas: { x: number; y: number } | undefined;
  canvas.addEventListener("pointerdown", (e) => { if (e.isPrimary && e.button === 0) bas = { x: e.clientX, y: e.clientY }; }, { signal: dinle.signal });
  canvas.addEventListener("pointerup", (e) => {
    if (bas) {
      const dx = e.clientX - bas.x, dy = e.clientY - bas.y;
      if (Math.hypot(dx, dy) < 12 || (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy))) {
        sec(GORUNUMLER[(GORUNUMLER.indexOf(hedef) + (dx > 32 ? 2 : 1)) % 3]);
      }
    }
    bas = undefined;
  }, { signal: dinle.signal });
  canvas.addEventListener("pointercancel", () => { bas = undefined; }, { signal: dinle.signal });
  canvas.addEventListener("pointerleave", () => { bas = undefined; }, { signal: dinle.signal });
  canvas.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sec(GORUNUMLER[(GORUNUMLER.indexOf(hedef) + 1) % 3]); }
  }, { signal: dinle.signal });
  const boyutla = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || kapali) return;
    renderer.setSize(w, h, false);
    // Ayaklar alt %10 civarında kalır; nefes ölçeği aynı zemin noktasından büyür.
    const boy = Math.max(4, 3.2 * oran / (w / h * 0.88));
    camera.top = boy / 2;
    camera.bottom = -boy / 2;
    camera.left = -boy * w / h / 2;
    camera.right = boy * w / h / 2;
    camera.updateProjectionMatrix();
    manken.scale.set(3.2 * oran, 3.2, 1);
  };
  function ciz(t: number) {
    if (!etkin()) return;
    if (typeof video.requestVideoFrameCallback !== "function") denetle(video.currentTime);
    const nefes = !donuyor && !opts.azalt ? 1 + (1 - Math.cos(t * Math.PI / 2)) * 0.0015 : 1;
    manken.scale.y = 3.2 * nefes;
    manken.position.y = (nefes - 1) * -zemin;
    renderer.render(scene, camera);
  }
  function gorunurluguUygula() {
    gsap.ticker.remove(ciz);
    if (etkin()) { gsap.ticker.add(ciz); oynat(); beklemeyiBaslat(); }
    else { beklemeyiDurdur(); video.pause(); kareyiIptalEt(); }
  }
  const boyutGozlemci = new ResizeObserver(boyutla);
  const gorunumGozlemci = new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; gorunurluguUygula(); });
  const temaGozlemci = new MutationObserver(() => tema(document.documentElement.dataset.tema === "koyu"));
  boyutGozlemci.observe(canvas);
  gorunumGozlemci.observe(canvas);
  temaGozlemci.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
  document.addEventListener("visibilitychange", gorunurluguUygula, { signal: dinle.signal });
  function bekle(ad: string, signal: AbortSignal) {
    return new Promise<void>((resolve, reject) => {
      const temizle = () => { clearTimeout(zaman); video.removeEventListener(ad, bitti); video.removeEventListener("error", hata); signal.removeEventListener("abort", iptal); };
      const bitti = () => { temizle(); resolve(); };
      const hata = () => { temizle(); reject(new Error("Manken videosu yüklenemedi")); };
      const iptal = () => { temizle(); reject(new DOMException("Yükleme iptal edildi", "AbortError")); };
      const zaman = window.setTimeout(hata, 20000);
      video.addEventListener(ad, bitti, { once: true });
      video.addEventListener("error", hata, { once: true });
      signal.addEventListener("abort", iptal, { once: true });
      if (signal.aborted) iptal();
    });
  }
  async function urunDegistir(yeni: MankenUrunu) {
    if (kapali) return;
    beklemeyiDurdur();
    kalan = BEKLEME.on;
    const sira = ++yukleme;
    yuklemeIptal?.abort();
    const iptal = new AbortController();
    yuklemeIptal = iptal;
    video.pause();
    kareyiIptalEt();
    hazir = donuyor = saracak = false;
    hedef = "on";
    urun = yeni;
    renk(null);
    gsap.killTweensOf(u.uGecis);
    u.uGecis.value = 1;
    gorunurluguUygula();
    bildir();
    try {
      const kok = yol(`/kabin/${yeni.slug}/`);
      const res = await fetch(`${kok}manken.json`, { signal: iptal.signal });
      if (!res.ok) throw new Error("Manken bilgisi yüklenemedi");
      const bilgi = await res.json() as { w: number; h: number; fps: number; sure: number };
      if (!(bilgi.w > 0 && bilgi.h > 0 && bilgi.fps > 0)) throw new Error("Geçersiz manken boyutu");
      if (kapali || sira !== yukleme) return;
      oran = bilgi.w / bilgi.h;
      fps = bilgi.fps;
      u.uPiksel.value.set(1 / bilgi.w, 1 / bilgi.h);
      const yuklendi = bekle("loadeddata", iptal.signal);
      video.src = `${kok}manken.mp4`;
      video.load();
      await yuklendi;
      if (kapali || sira !== yukleme) return;
      // Ürünler farklı çözünürlükte olabilir; yüklenmiş GPU dokusunu yeniden kur.
      doku.dispose();
      doku = new VideoTexture(video);
      doku.colorSpace = SRGBColorSpace;
      u.uVideo.value = doku;
      eskiDoku.dispose();
      eskiKare.width = video.videoWidth;
      eskiKare.height = video.videoHeight;
      if (yeni.duraklar.on > 0) {
        const atlandi = bekle("seeked", iptal.signal);
        video.currentTime = yeni.duraklar.on;
        await atlandi;
      }
      if (kapali || sira !== yukleme) return;
      doku.needsUpdate = true;
      boyutla();
      await renderer.compileAsync(scene, camera);
      if (kapali || sira !== yukleme) return;
      renderer.render(scene, camera);
      hazir = true;
      gorunurluguUygula();
      opts.hazir?.();
      bildir();
    } catch (e) {
      if (kapali || sira !== yukleme) return;
      opts.hata?.();
      throw e;
    }
  }
  function yokEt() {
    if (kapali) return;
    kapali = true;
    beklemeyiDurdur();
    yuklemeIptal?.abort();
    video.pause();
    kareyiIptalEt();
    video.removeAttribute("src");
    video.load();
    video.remove();
    dinle.abort();
    opts.signal?.removeEventListener("abort", yokEt);
    gsap.ticker.remove(ciz);
    animasyonlar.forEach((a) => gsap.killTweensOf(a));
    boyutGozlemci.disconnect();
    gorunumGozlemci.disconnect();
    temaGozlemci.disconnect();
    dinleyenler.clear();
    doku.dispose();
    eskiDoku.dispose();
    eskiKare.width = eskiKare.height = 0;
    isiklar.forEach((m) => m.dispose());
    mat.dispose();
    geo.dispose();
    renderer.dispose();
  }
  opts.signal?.addEventListener("abort", yokEt, { once: true });
  if (opts.signal?.aborted) yokEt();
  try { await urunDegistir(urun); } catch (e) { yokEt(); throw e; }
  return {
    sec, yakinlastir, git, ileri, renk, urunDegistir, tema, yokEt,
    olay(cb: (olay: MankenOlayi) => void) {
      dinleyenler.add(cb);
      cb({ slug: urun.slug, gorunum: hedef, oynuyor: donuyor });
      return () => { dinleyenler.delete(cb); };
    },
  };
}
