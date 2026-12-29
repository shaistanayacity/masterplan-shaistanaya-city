// Suasana siang / malam, dipakai bersama oleh kawasan (kawasan-view.js), Tampak Luar (house3d.js), dan Interior (interior-newgwen.js mountWith).
// Material yang ikut berubah didaftarkan sekali: nyala(m) = menyala di malam hari, siang(m) = hanya ada di siang hari (berkas matahari).
import * as THREE from "./vendor/three.module.js";
let night = false; const subs = new Set(), mats = new Map();
const put = (m, o) => { if (o.sun) m.visible = !night; else if (o.c) m.color.set(night ? o.c[1] : o.c[0]); else { m.emissiveIntensity = night ? o.n : o.d; } };
export const isNight = () => night;
export function setNight(v) { v = !!v; if (v === night) return; night = v; mats.forEach((o, m) => put(m, o)); subs.forEach((f) => f(night)); }
export const onSuasana = (f) => { subs.add(f); f(night); return () => subs.delete(f); };
/** Kaca jendela: di malam hari bercahaya hangat. Pada rumah yang digandakan (InstancedMesh) sebagian jendela dibuat redup supaya tidak seragam. */
export function nyala(m, n = 1.5) {
  if (mats.has(m)) return m; if (!m.emissiveMap && m.map) { m.emissiveMap = m.map; m.emissive.set(0xffffff); m.emissiveIntensity = 0; } const o = { d: m.emissiveIntensity, n }; mats.set(m, o);
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vLit;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLit = 1.;\n#ifdef USE_INSTANCING\nvLit = step(.3, fract(sin(dot(floor(instanceMatrix[3].xz * 4.), vec2(12.9898, 78.233))) * 43758.5453)) * .72 + .28;\n#endif"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vLit;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vLit;"); };
  put(m, o); return m;
}
/** redup: emisi berganti d -> n; warna: warna dasar berganti (pemandangan di balik jendela). */
export const redup = (m, n) => { if (!mats.has(m)) { mats.set(m, { d: m.emissiveIntensity, n }); put(m, mats.get(m)); } return m; };
export const warna = (m, c) => { if (!mats.has(m)) { mats.set(m, { c: [m.color.getHex(), c] }); put(m, mats.get(m)); } return m; };
export const siang = (m) => { if (!mats.has(m)) mats.set(m, { sun: true }); put(m, { sun: true }); return m; };
const skyT = (stops) => { const c = document.createElement("canvas"); c.width = 512; c.height = 512; const q = c.getContext("2d"), g = q.createLinearGradient(0, 0, 0, 512); stops.forEach(([k, v]) => g.addColorStop(k, v)); q.fillStyle = g; q.fillRect(0, 0, 512, 512); return [c, q]; };
/** Langit malam bertabur bintang; eq = tekstur keliling untuk dunia 3D, selain itu latar layar biasa. */
export function nightSky(eq) { const [c, q] = skyT(eq ? [[0, "#070c1c"], [.3, "#0e1830"], [.47, "#223152"], [.52, "#2b3a5a"], [1, "#1b2438"]] : [[0, "#070c1c"], [.6, "#16223f"], [1, "#2a3757"]]); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { q.fillStyle = `rgba(255,255,255,${.2 + r() * .6})`; const k = r() < .1 ? 1.5 : .8; q.fillRect(r() * 512, r() * 225, k, k); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (eq) t.mapping = THREE.EquirectangularReflectionMapping; return t; }
/** Redupkan cahaya siang sebuah adegan di malam hari. k: pengali per jenis lampu. Mengembalikan fungsi (malam) => void. */
export function lampuAdegan(scene, k) { const L = []; scene.traverse((o) => { if (o.isLight) L.push([o, o.intensity, o.color.clone()]); }); return (n) => L.forEach(([o, i, c]) => { const t = o.isPointLight || o.isSpotLight ? "point" : o.isDirectionalLight ? "sun" : "hemi"; o.intensity = i * (n ? k[t][0] : 1); if (n && k[t][1]) o.color.set(k[t][1]); else o.color.copy(c); }); }
