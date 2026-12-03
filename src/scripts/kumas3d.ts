// Açılış sahnesi: havada süzülen kumaş numunesi. Kıvrımlar tarayıcıda canlı hesaplanır
// (yavaş, üst üste binen dalgalar), yüzeye taranmış gerçek kumaş dokusu giydirilir.
// Kumaş türü kumas.sec(ad), renk kumas.renk(hex) ile değişir; sürükleyerek döndürülür.
import {
  WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, MeshPhysicalMaterial, TextureLoader,
  RepeatWrapping, SRGBColorSpace, Color, Group, Mesh, PlaneGeometry, DirectionalLight, NeutralToneMapping,
  PCFSoftShadowMap, HemisphereLight, DoubleSide, type Texture, type BufferAttribute,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type KumasAdi = "waffle_pique_cotton" | "cotton_jersey" | "jogging_melange" | "bi_stretch";

const AYAR: Record<KumasAdi, { ton: string; tekrar: number; sheen: number; normal: number; dalga: number }> = {
  waffle_pique_cotton: { ton: "#5a76d8", tekrar: 3, sheen: 0.3, normal: 2.0, dalga: 1.0 },
  cotton_jersey: { ton: "#4a505a", tekrar: 7, sheen: 0.3, normal: 1.5, dalga: 1.15 },
  jogging_melange: { ton: "#c9cccf", tekrar: 5, sheen: 0.2, normal: 1.2, dalga: 0.9 },
  bi_stretch: { ton: "#3d8f9c", tekrar: 5, sheen: 0.5, normal: 1.3, dalga: 1.2 },
};

// Numune ölçüsü (sahne birimi) ve çözünürlük
const EN = 2.6, BOY = 1.8, SX = 150, SY = 104;

export async function kumasSahnesi(canvas: HTMLCanvasElement, opts: { azalt: boolean; hazir?: () => void }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.3;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.18;

  const key = new DirectionalLight(0xfff3e6, 3.4); key.position.set(-4.5, 2.2, 1.6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 0.5, far: 15 });
  scene.add(key);
  const rim = new DirectionalLight(0xd6e4ff, 1.3); rim.position.set(3.5, 1, -2.5); scene.add(rim);
  scene.add(new HemisphereLight(0xf4f6ff, 0x8a8f99, 0.7));

  const camera = new PerspectiveCamera(30, 1, 0.1, 50);

  // kumaş geometrisi: düz levha, her karede yeniden bükülür
  const geo = new PlaneGeometry(EN, BOY, SX, SY);
  const pos = geo.attributes.position as BufferAttribute;
  const taban = Float32Array.from(pos.array as Float32Array);

  const mat = new MeshPhysicalMaterial({ roughness: 0.88, sheen: 0.3, sheenRoughness: 0.5, sheenColor: new Color("#d3dcff"), side: DoubleSide });
  const kumas = new Mesh(geo, mat);
  kumas.castShadow = kumas.receiveShadow = true;
  const grup = new Group();
  grup.add(kumas);
  // numune çapraz dursun: hafif öne eğik, yana dönük
  kumas.rotation.set(-0.42, 0.38, 0.2);
  scene.add(grup);

  // kıvrım fonksiyonu: büyük S kıvrımı + yürüyen dalgalar + serbest kenarda dalgalanma
  let guc = 1;
  const bukul = (t: number) => {
    const a = pos.array as Float32Array;
    for (let i = 0; i < a.length; i += 3) {
      const x = taban[i], y = taban[i + 1];
      const u = x / EN + 0.5, v = y / BOY + 0.5; // 0..1
      const serbest = u * u; // sağ kenara doğru daha serbest
      let z =
        0.36 * Math.sin(x * 1.5 + 0.6 + t * 0.35) +
        // çapraz kıvrımlar: rüzgâra dik, yavaş yürüyen
        0.085 * Math.sin((x * 0.8 + y) * 3.4 + t * 0.7) * (0.35 + u) +
        0.05 * Math.sin((x - y * 0.6) * 5.6 - t * 0.9) * (0.25 + serbest) +
        0.12 * Math.sin(y * 2.3 - x * 0.8 + t * 0.55) * (0.5 + serbest) +
        0.055 * Math.sin(x * 5.2 + y * 1.4 - t * 1.3) * serbest +
        0.03 * Math.sin(x * 9.0 - y * 3.1 - t * 1.9) * serbest * v;
      // köşeler hafifçe kıvrılsın
      z += 0.18 * Math.pow(Math.abs(v - 0.5) * 2, 3) * Math.sin(t * 0.4 + u * 2.0) * serbest;
      a[i + 2] = z * guc;
      // kumaş esnemez: kıvrıldıkça kenar biraz içeri çekilir
      a[i] = x - 0.04 * guc * Math.sin(x * 1.5 + 0.6 + t * 0.35) * u;
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };

  const yukleyici = new TextureLoader();
  const onbellek = new Map<string, Texture>();
  const doku = (url: string, srgb: boolean, tekrar: number) => {
    const k = `${url}|${tekrar}`;
    if (onbellek.has(k)) return Promise.resolve(onbellek.get(k)!);
    return yukleyici.loadAsync(url).then((tx) => {
      tx.wrapS = tx.wrapT = RepeatWrapping;
      tx.repeat.set((tekrar * EN) / BOY, tekrar);
      tx.anisotropy = renderer.capabilities.getMaxAnisotropy();
      if (srgb) tx.colorSpace = SRGBColorSpace;
      onbellek.set(k, tx);
      return tx;
    });
  };

  const kok = import.meta.env.BASE_URL.replace(/\/$/, "");
  let hedefTon = new Color(AYAR.waffle_pique_cotton.ton);
  let hedefDalga = 1, dalga = 1;
  let ozelRenk: string | null = null;
  let aktif: KumasAdi = "waffle_pique_cotton";
  async function sec(ad: KumasAdi) {
    aktif = ad;
    const a = AYAR[ad];
    const [map, normalMap] = await Promise.all([
      doku(`${kok}/3d/${ad}_diff.webp`, true, a.tekrar),
      doku(`${kok}/3d/${ad}_nor.webp`, false, a.tekrar),
    ]);
    if (aktif !== ad) return;
    mat.map = map; mat.normalMap = normalMap;
    mat.normalScale.set(a.normal, a.normal);
    mat.sheen = a.sheen;
    mat.needsUpdate = true;
    hedefDalga = a.dalga;
    hedefTon = new Color(ozelRenk ?? a.ton);
    if (opts.azalt) mat.color.copy(hedefTon);
  }
  function renk(hex: string | null) {
    ozelRenk = hex;
    hedefTon = new Color(hex ?? AYAR[aktif].ton);
    if (opts.azalt) mat.color.copy(hedefTon);
  }
  await sec("waffle_pique_cotton");
  mat.color.copy(hedefTon);

  const boyutla = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // numune kadrajın ~%85'ini doldursun; dar ekranda genişliğe göre
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const dikey = 1.2 / tan, yatay = 1.5 / (tan * camera.aspect);
    camera.position.set(0, 0.05, Math.max(dikey, yatay));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(boyutla).observe(canvas);
  boyutla();

  let hedefY = 0, y = 0, surukle = false, sonX = 0;
  canvas.addEventListener("pointerdown", (e) => { surukle = true; sonX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => {
    if (!surukle) return;
    hedefY = Math.max(-1.1, Math.min(1.1, hedefY + (e.clientX - sonX) * 0.006));
    sonX = e.clientX;
  });
  const birak = () => { surukle = false; };
  canvas.addEventListener("pointerup", birak);
  canvas.addEventListener("pointercancel", birak);

  let gorunur = true;
  new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; }).observe(canvas);

  let t0 = performance.now(), zaman = 2.0;
  const ciz = () => renderer.render(scene, camera);
  bukul(zaman);
  const dongu = (now: number) => {
    requestAnimationFrame(dongu);
    if (!gorunur) return;
    const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
    if (!opts.azalt) {
      dalga += (hedefDalga - dalga) * Math.min(1, dt * 1.5);
      zaman += dt * dalga;
      guc = 1;
      bukul(zaman);
    }
    if (!surukle) hedefY *= 1 - Math.min(1, dt * 1.2);
    y += (hedefY - y) * Math.min(1, dt * 6);
    grup.rotation.y = y + (opts.azalt ? 0 : Math.sin(now / 4200) * 0.08);
    grup.position.y = opts.azalt ? 0 : Math.sin(now / 2300) * 0.03;
    mat.color.lerp(hedefTon, Math.min(1, dt * 3));
    ciz();
  };
  requestAnimationFrame(dongu);
  opts.hazir?.();

  // afiş/mobil görselleri üretmek için: anlık kareyi PNG olarak verir
  (window as any).__kumasKare = () => { ciz(); return canvas.toDataURL("image/png"); };
  (window as any).__kumas = { sec, renk };

  return { sec, renk };
}
