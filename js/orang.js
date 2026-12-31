// Orang 3D dari gambar referensi pemilik (assets/orang/, dibuat oleh scripts/orang.py): badan dari siluet; foto depan, samping, dan belakang dipadukan halus.
// Hadap depan = +z, satuan meter, telapak kaki di y = 0.
import * as THREE from "./vendor/three.module.js";
export const ORANG = ["reza", "bela", "maya", "dimas", "eva", "rocky", "dara"];
const url = (f) => new URL("../assets/orang/" + f, import.meta.url).href, bahan = {}, bentuk = {}, muat = []; let data = null, janji = null;
const HEMAT = matchMedia("(pointer: coarse)").matches;                                       // HP: foto karakter diperkecil supaya memori gambar sepertiganya
const bahanDi = (k) => bahan[k] || (bahan[k] = (() => {
  let ok; muat.push(new Promise((r) => { ok = r; })); const t = new THREE.TextureLoader().load(url(k + ".webp"), (q) => { if (HEMAT) { const i = q.image, c = document.createElement("canvas"); c.width = Math.round(i.width * .6); c.height = Math.round(i.height * .6); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); q.image = c; q.needsUpdate = true; } ok(); }, undefined, ok); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: .86 }), u = (m.userData.u = { uR: { value: Array.from({ length: 7 }, () => new THREE.Vector4()) }, uL: { value: .85 } });
  // gambar berisi tujuh potongan: kepala (diperbesar; depan, samping, belakang, serong) dan badan (depan, samping, belakang); bobot tiap titik menentukan paduannya
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 pa; attribute vec4 bobot; varying vec4 vPa; varying vec4 vBobot;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPa = pa; vBobot = bobot;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec4 uR[7]; uniform float uL; varying vec4 vPa; varying vec4 vBobot;\nvec4 foto(vec4 r, float a, float b, vec4 dx, vec4 dy, vec2 g) { return textureGrad(map, vec2(r.x + clamp(a, .004, .996) * r.y, r.z + b * r.w), vec2(g.x * r.y, dx.z * r.w), vec2(g.y * r.y, dy.z * r.w)); }")
      .replace("#include <map_fragment>", "vec4 dx = dFdx(vPa), dy = dFdy(vPa); bool ka = vPa.z > uL; float b = clamp(vPa.z, .001, .999); vec4 fd = foto(ka ? uR[0] : uR[4], vPa.x, b, dx, dy, vec2(dx.x, dy.x)), fs = foto(ka ? uR[1] : uR[5], vPa.y, b, dx, dy, vec2(dx.y, dy.y)), fb = foto(ka ? uR[2] : uR[6], 1. - vPa.x, b, dx, dy, vec2(dx.x, dy.x)); vec4 bb = vBobot / (vBobot.x + vBobot.y + vBobot.z + vBobot.w); diffuseColor.rgb *= fd.rgb * bb.x + fs.rgb * bb.y + fb.rgb * bb.z; if (ka) diffuseColor.rgb += foto(uR[3], vPa.w, b, dx, dy, vec2(dx.w, dy.w)).rgb * bb.w;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += diffuseColor.rgb * .1;");
    s.fragmentShader = s.fragmentShader.replace("#include <map_pars_fragment>", "").replace("uniform vec4 uR[7];", "uniform sampler2D map; uniform vec4 uR[7];");
  };
  m.customProgramCacheKey = () => "orang"; return m;
})());
/** Tunggu bentuk dan foto selesai diunduh. */
export const orangSiap = () => { ORANG.forEach(bahanDi); janji = janji || fetch(url("orang.json")).then((r) => r.json()).then((j) => { data = j; ORANG.forEach((k) => { const u = bahanDi(k).userData.u; j[k].R.forEach((r, i) => u.uR.value[i].set(...r)); u.uL.value = j[k].leher; }); }).catch(() => { janji = null; }); return Promise.all([janji, ...muat]); };
const u16 = (s) => new Uint16Array(Uint8Array.from(atob(s), (q) => q.charCodeAt(0)).buffer), halus = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Bentuk orang; langkah = besar ayunan kaki dalam radian (0 = berdiri). */
export function bentukOrang(k, langkah = 0) {
  if (data) langkah = +(langkah * data[k].langkah).toFixed(3); const id = k + langkah; if (bentuk[id]) return bentuk[id]; if (!data) return null; const d = data[k], q = u16(d.p), n = q.length / 3, P = new Float32Array(q.length); for (let i = 0; i < q.length; i++) P[i] = q[i] / 12000 - 2;
  const pa = new Float32Array(n * 4), sr = Math.sin(1), cr = Math.cos(1); for (let i = 0; i < n; i++) { const x = P[i * 3], z = P[i * 3 + 2]; pa.set([(x + d.xo) / d.lebar, (d.z0 - z) / d.lz, P[i * 3 + 1] / d.h, (-Math.abs(x) * cr + z * sr - d.q0) / d.lq], i * 4); }
  if (d.turun) for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], s = Math.sign(x), r = d.bahu - y, tepi = d.lengan * .95 + Math.max(0, r) * .16, w = halus(tepi - .02, tepi + .05, Math.abs(x)) * halus(d.bahu + .02, d.bahu - .12, y) * halus(d.sel - .2, d.sel - .1, y); if (w) { const a = -s * d.turun * w, X = x - s * d.lengan, c = Math.cos(a), e = Math.sin(a); P[i * 3] = s * d.lengan + X * c + r * e * 1; P[i * 3 + 1] = d.bahu - (r * c - X * e); } }          // lengan yang terentang diturunkan ke sisi badan
  if (langkah) for (let i = 0; i < n; i++) {
    let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; const xt = x - d.xk[Math.min(24, Math.max(0, Math.round(y / d.sel * 24)))], s = d.langkah < 1 ? Math.max(-1, Math.min(1, xt / .07)) : xt > 0 ? 1 : -1;
    if (d.lengan) { const w = halus(d.lengan * .8, d.lengan * 1.15, Math.abs(x)) * halus(d.bahu, d.bahu - .5, y), a = -s * langkah * .5 * w, r = d.bahu - y; if (w) { z += Math.sin(a) * r; y += (1 - Math.cos(a)) * r; } }
    if (y < d.pinggul && !(d.lengan && Math.abs(x) > d.lengan && y > d.pinggul - .22)) { const w = halus(d.pinggul, d.pinggul - .16, y), a = s * langkah * w, r = d.pinggul - y, lt = d.pinggul * .54, blk = s * langkah < 0, b = blk ? halus(lt + .06, lt - .06, y) * Math.abs(langkah) * .55 : 0; z += Math.sin(a) * r - Math.sin(b) * Math.max(0, lt - y); y += (1 - Math.cos(a)) * r * (blk ? 1.15 : 1); }
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
  }
  if (langkah) { let lo = 9; for (let i = 0; i < n; i++) lo = Math.min(lo, P[i * 3 + 1]); for (let i = 0; i < n; i++) P[i * 3 + 1] -= lo; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("pa", new THREE.BufferAttribute(pa, 4)); g.setAttribute("bobot", new THREE.BufferAttribute(Uint8Array.from(atob(d.b), (c) => c.charCodeAt(0)), 4, true)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(Array.from(u16(d.i))); g.computeVertexNormals();
  return (bentuk[id] = g);
}
export const bahanOrang = bahanDi;
/** Satu orang di (x, z), menghadap arah r (0 = +z). o: jalan, h (tinggi lain). Boleh dipanggil sebelum datanya selesai diunduh. */
export function orang(k, x, z, r = 0, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r;
  const isi = () => { if (!data) return; const m = new THREE.Mesh(bentukOrang(k, o.jalan ? .34 : 0), bahanDi(k)); m.castShadow = m.receiveShadow = true; if (o.h) m.scale.setScalar(o.h / data[k].h); g.add(m); };
  if (data) isi(); else orangSiap().then(isi); return g;
}
