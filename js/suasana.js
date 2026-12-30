// Suasana senja (tampilan awal) / malam / siang, dipakai bersama oleh kawasan (kawasan-view.js), Tampak Luar (house3d.js), dan Interior (interior-newgwen.js mountWith).
// Material yang ikut berubah didaftarkan sekali: nyala(m) = menyala di malam hari, siang(m) = hanya ada di siang hari (berkas matahari).
import * as THREE from "./vendor/three.module.js";
let suasana = "senja", night = false; const subs = new Set(), mats = new Map();
const put = (m, o) => { if (o.sun) m.visible = !night; else if (o.c) m.color.set(night || (o.s && suasana === "senja") ? o.c[1] : o.c[0]); else { m.emissiveIntensity = night ? o.n : suasana === "senja" && o.s ? o.d + (o.n - o.d) * .8 : o.d; } };
/** Kuat lampu sorot taman (daun dan batang pohon), dipakai material pohon di js/kawasan.js. */
export const uSorot = { value: .3 };
export const suasanaKini = () => suasana;
export function setSuasana(v) { if (v === suasana) return; suasana = v; night = v === "malam"; uSorot.value = night ? .62 : v === "senja" ? .3 : 0; mats.forEach((o, m) => put(m, o)); subs.forEach((f) => f(night, suasana)); }
export const isNight = () => night;
export const setNight = (v) => setSuasana(v ? "malam" : "siang");
export const onSuasana = (f) => { subs.add(f); f(night, suasana); return () => subs.delete(f); };
/** Kaca jendela: di malam hari bercahaya hangat. Pada rumah yang digandakan (InstancedMesh) sebagian jendela dibuat redup supaya tidak seragam. */
export function nyala(m, n = 1.5) {
  if (mats.has(m)) return m; if (!m.emissiveMap && m.map) { m.emissiveMap = m.map; m.emissive.set(0xffffff); m.emissiveIntensity = 0; } const o = { d: m.emissiveIntensity, n, s: 1 }; mats.set(m, o);
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vLit;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLit = 1.;\n#ifdef USE_INSTANCING\nvLit = step(.3, fract(sin(dot(floor(instanceMatrix[3].xz * 4.), vec2(12.9898, 78.233))) * 43758.5453)) * .72 + .28;\n#endif"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vLit;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vLit;"); };
  put(m, o); return m;
}
/** redup: emisi berganti d -> n; warna: warna dasar berganti (pemandangan di balik jendela). */
export const redup = (m, n) => { if (!mats.has(m)) { mats.set(m, { d: m.emissiveIntensity, n }); put(m, mats.get(m)); } return m; };
/** senja = true: warna malam juga dipakai saat senja (bola lampu). */
export const warna = (m, c, senja) => { if (!mats.has(m)) { mats.set(m, { c: [m.color.getHex(), c], s: senja }); put(m, mats.get(m)); } return m; };
export const siang = (m) => { if (!mats.has(m)) mats.set(m, { sun: true }); put(m, { sun: true }); return m; };
const skyT = (stops) => { const c = document.createElement("canvas"); c.width = 512; c.height = 512; const q = c.getContext("2d"), g = q.createLinearGradient(0, 0, 0, 512); stops.forEach(([k, v]) => g.addColorStop(k, v)); q.fillStyle = g; q.fillRect(0, 0, 512, 512); return [c, q]; };
/** Langit malam bertabur bintang; eq = tekstur keliling untuk dunia 3D, selain itu latar layar biasa. */
export function nightSky(eq) { const [c, q] = skyT(eq ? [[0, "#070c1c"], [.3, "#0e1830"], [.47, "#223152"], [.52, "#2b3a5a"], [1, "#1b2438"]] : [[0, "#070c1c"], [.6, "#16223f"], [1, "#2a3757"]]); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { q.fillStyle = `rgba(255,255,255,${.2 + r() * .6})`; const k = r() < .1 ? 1.5 : .8; q.fillRect(r() * 512, r() * 225, k, k); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (eq) t.mapping = THREE.EquirectangularReflectionMapping; return t; }
/** Redupkan cahaya siang sebuah adegan di malam hari. k: pengali per jenis lampu. Mengembalikan fungsi (malam) => void. */
export function lampuAdegan(scene, k) { const L = []; scene.traverse((o) => { if (o.isLight) L.push([o, o.intensity, o.color.clone()]); }); return (n, m) => L.forEach(([o, i, c]) => { const t = o.isPointLight || o.isSpotLight ? "point" : o.isDirectionalLight ? "sun" : "hemi"; const q = n ? k[t] : m === "senja" ? { hemi: [.86, 0xffe6cc], sun: [1.02, 0xffc48a], point: [1.15, 0] }[t] : [1, 0]; o.intensity = i * q[0]; if (q[1]) o.color.set(q[1]); else o.color.copy(c); }); }
/** Langit senja keemasan. arah = vektor ke matahari untuk dunia 3D (tekstur keliling); tanpa arah = latar layar biasa. */
export function senjaSky(arah) {
  const W = 1024, H = 512, c = document.createElement("canvas"); c.width = W; c.height = H; const q = c.getContext("2d"), g = q.createLinearGradient(0, 0, 0, H); (arah ? [[0, "#38598f"], [.24, "#5f80b3"], [.36, "#97a3bf"], [.425, "#d5b9ad"], [.465, "#f0c59a"], [.495, "#f6d0a0"], [.51, "#f0cda8"], [1, "#e9c8a8"]] : [[0, "#4d6c9e"], [.4, "#a9a6b8"], [.68, "#eab994"], [.86, "#f8d2a2"], [1, "#f3cfa8"]]).forEach(([k, v]) => g.addColorStop(k, v)); q.fillStyle = g; q.fillRect(0, 0, W, H);
  let s = 21; const r = () => (s = s * 16807 % 2147483647) / 2147483647; q.filter = "blur(5px)"; for (let i = 0; i < 46; i++) { const y = (arah ? .22 : .2) * H + r() * H * (arah ? .22 : .5), x = r() * W, w = 50 + r() * 130; q.fillStyle = `rgba(${i % 3 ? "255,214,178" : "214,160,160"},${.1 + r() * .16})`; [-W, 0, W].forEach((d) => { q.beginPath(); q.ellipse(x + d, y, w, 2.5 + r() * 5, 0, 0, 7); q.fill(); }); } q.filter = "none";
  if (arah) { const l = arah.length(), x = (Math.atan2(arah.z, arah.x) / (2 * Math.PI) + .5) * W, y = (.5 - Math.asin(arah.y / l) / Math.PI) * H; [-W, 0, W].forEach((d) => { const k = q.createRadialGradient(x + d, y, 3, x + d, y, 210); k.addColorStop(0, "rgba(255,246,220,1)"); k.addColorStop(.05, "rgba(255,232,184,.8)"); k.addColorStop(.3, "rgba(255,205,140,.32)"); k.addColorStop(1, "rgba(255,190,120,0)"); q.fillStyle = k; q.fillRect(0, 0, W, H * .52); }); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (arah) t.mapping = THREE.EquirectangularReflectionMapping; return t;
}
