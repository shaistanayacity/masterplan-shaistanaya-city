// Orang 3D dari gambar referensi pemilik (assets/orang/, dibuat oleh scripts/orang.py): badan dari siluet, ditempeli foto depan, samping, dan belakang.
// Hadap depan = +z, satuan meter, telapak kaki di y = 0.
import * as THREE from "./vendor/three.module.js";
export const ORANG = ["putih", "hijau", "jas", "muda"];
const url = (f) => new URL("../assets/orang/" + f, import.meta.url).href, bahan = {}, bentuk = {}, muat = []; let data = null, janji = null;
const bahanDi = (k) => bahan[k] || (bahan[k] = (() => { let ok; muat.push(new Promise((r) => { ok = r; })); const t = new THREE.TextureLoader().load(url(k + ".webp"), ok, undefined, ok); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: .82 }); })());
/** Tunggu bentuk dan foto selesai diunduh. */
export const orangSiap = () => { ORANG.forEach(bahanDi); janji = janji || fetch(url("orang.json")).then((r) => r.json()).then((j) => { data = j; }).catch(() => { janji = null; }); return Promise.all([janji, ...muat]); };
const u16 = (s) => new Uint16Array(Uint8Array.from(atob(s), (q) => q.charCodeAt(0)).buffer), halus = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Bentuk orang; langkah = besar ayunan kaki dalam radian (0 = berdiri). */
export function bentukOrang(k, langkah = 0) {
  const id = k + langkah; if (bentuk[id]) return bentuk[id]; if (!data) return null; const d = data[k], q = u16(d.p), n = q.length / 3, P = new Float32Array(q.length); for (let i = 0; i < q.length; i++) P[i] = q[i] / 12000 - 2;
  if (langkah) for (let i = 0; i < n; i++) {
    let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; const s = x > d.xk[Math.min(24, Math.max(0, Math.round(y / d.sel * 24)))] ? 1 : -1;
    if (d.lengan) { const w = halus(d.lengan * .8, d.lengan * 1.15, Math.abs(x)) * halus(d.bahu, d.bahu - .5, y), a = -s * langkah * .5 * w, r = d.bahu - y; if (w) { z += Math.sin(a) * r; y += (1 - Math.cos(a)) * r; } }
    if (y < d.pinggul && !(d.lengan && Math.abs(x) > d.lengan && y > d.pinggul - .22)) { const w = halus(d.pinggul, d.pinggul - .16, y), a = s * langkah * w, r = d.pinggul - y, lt = d.pinggul * .54, blk = s * langkah < 0, b = blk ? halus(lt + .06, lt - .06, y) * Math.abs(langkah) * .55 : 0; z += Math.sin(a) * r - Math.sin(b) * Math.max(0, lt - y); y += (1 - Math.cos(a)) * r * (blk ? 1.15 : 1); }
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
  }
  if (langkah) { let lo = 9; for (let i = 0; i < n; i++) lo = Math.min(lo, P[i * 3 + 1]); for (let i = 0; i < n; i++) P[i * 3 + 1] -= lo; }
  const v = u16(d.u), U = new Float32Array(v.length); for (let i = 0; i < v.length; i++) U[i] = v[i] / 65535;
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); g.setIndex(Array.from(u16(d.i))); g.computeVertexNormals();
  // titik kembar di sambungan foto memakai arah permukaan yang sama supaya sambungannya tidak terlihat
  const N = g.attributes.normal.array, m = new Map(); for (let i = 0; i < n; i++) { const c = q[i * 3] + "," + q[i * 3 + 1] + "," + q[i * 3 + 2], e = m.get(c); if (e) e.push(i); else m.set(c, [i]); }
  m.forEach((e) => { if (e.length < 2) return; const a = [0, 1, 2].map((j) => e.reduce((t, i) => t + N[i * 3 + j], 0)), l = Math.hypot(...a) || 1; e.forEach((i) => a.forEach((c, j) => { N[i * 3 + j] = c / l; })); });
  return (bentuk[id] = g);
}
export const bahanOrang = bahanDi;
/** Satu orang di (x, z), menghadap arah r (0 = +z). o: jalan, h (tinggi lain). Boleh dipanggil sebelum datanya selesai diunduh. */
export function orang(k, x, z, r = 0, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r;
  const isi = () => { if (!data) return; const m = new THREE.Mesh(bentukOrang(k, o.jalan ? .34 : 0), bahanDi(k)); m.castShadow = m.receiveShadow = true; if (o.h) m.scale.setScalar(o.h / data[k].h); g.add(m); };
  if (data) isi(); else orangSiap().then(isi); return g;
}
