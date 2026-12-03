// Ürün 3D görüntüleyici: GLB (Tripo vb. ile üretilmiş, Draco/KTX2 olmadan da çalışır), sürükle-döndür, yakınlaştır.
import {
  WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, Box3, Vector3, AgXToneMapping, SRGBColorSpace, DirectionalLight,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export async function urunGoruntuleyici(canvas: HTMLCanvasElement, url: string, azalt: boolean) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = AgXToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.8;
  const isik = new DirectionalLight(0xffffff, 1.6); isik.position.set(2, 3, 4); scene.add(isik);

  const camera = new PerspectiveCamera(30, 1, 0.01, 100);
  const kontrol = new OrbitControls(camera, canvas);
  kontrol.enableDamping = true;
  kontrol.enablePan = false;
  kontrol.autoRotate = !azalt;
  kontrol.autoRotateSpeed = 1.2;

  const gltf = await new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath(`${import.meta.env.BASE_URL.replace(/\/$/, "")}/draco/`)).loadAsync(url);
  scene.add(gltf.scene);
  const kutu = new Box3().setFromObject(gltf.scene);
  const merkez = kutu.getCenter(new Vector3());
  const boy = kutu.getSize(new Vector3()).length();
  gltf.scene.position.sub(merkez);
  camera.position.set(0, boy * 0.1, boy * 1.6);
  kontrol.minDistance = boy * 0.6;
  kontrol.maxDistance = boy * 3;
  kontrol.addEventListener("start", () => { kontrol.autoRotate = false; });

  const boyutla = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(boyutla).observe(canvas);
  boyutla();

  renderer.setAnimationLoop(() => { kontrol.update(); renderer.render(scene, camera); });
}
