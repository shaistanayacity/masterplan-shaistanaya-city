// RUKO (5 x 12 m, 2 lantai): fasad kaca berbingkai putih, badan, isi toko, dan 2 unit berjejer untuk Tampak Luar. Mengikuti render resmi + denah pemilik.
// Koordinat denah: x 0..5, z 0 = batas depan kavling, ke belakang negatif. Lt.1: teras 1 m, toko z -1..-10, taman + KM/WC z -10..-12. Lt.2: ruang z 0..-10, KM/WC di belakang.
import * as THREE from "./vendor/three.module.js";
import { Bag, mats, leafTree, shrub } from "./arnica-facade.js";
import { bxm, bm } from "./bianca.js";
import { broad } from "./newgwen.js";
import { oak, tilePlain, tile, once, glow, mat } from "./interior-kit.js";
import { environment, person } from "./house3d-more.js";
import { nyala } from "./suasana.js";

export const RW = 5, RH = 3.5, RY = 3.95, RC = 8.2, RT = 9.5, RF = -1, RB = -10, RE = -12;
const taupe = () => mat(0x8e8d89, .85), wht = () => mat(0xf1f1f3, .55), frm = () => mat(0x35332f, .45, { metalness: .4 }), wood = () => mat(0x2f3033, .6);
const hangat = (m) => { m.emissive.set(0xffcf8f); return m; };
const kacaTur = () => once("rkTur", () => hangat(nyala(new THREE.MeshStandardMaterial({ roughness: .16, metalness: 0, map: (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const k = c.getContext("2d"), g = k.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#c3d0d8"); g.addColorStop(.28, "#7c878f"); g.addColorStop(1, "#454c53"); k.fillStyle = g; k.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 5) { k.fillStyle = `rgba(236,208,180,${.10 + .10 * Math.sin(x * .2)})`; if (x < 70 || x > 186) k.fillRect(x, 60, 4, 196); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }), 1.0)));      // kaca gelap bertirai: tur tidak menggambar isi toko
export const rukoGlass = (o = .2) => once("rkGlass" + o, () => new THREE.MeshPhysicalMaterial({ color: 0xb9c4cb, transparent: true, opacity: o, roughness: .06, metalness: .1, side: THREE.DoubleSide, depthWrite: false, clearcoat: .6 }));
const sign = (text, col, serif) => once("sg" + text, () => { const c = document.createElement("canvas"); c.width = 1024; c.height = 200; const k = c.getContext("2d"); k.textAlign = "center"; k.textBaseline = "middle"; k.font = (serif ? "900 132px Georgia, 'Times New Roman', serif" : "700 138px 'Helvetica Neue', Arial, sans-serif"); k.shadowColor = col; k.shadowBlur = 22; k.fillStyle = col; k.fillText(text, 512, 104, 980); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }); });

/** Fasad depan satu ruko. o: split (batas angkat atap), clear (kaca bening untuk interior), sign [teks, warna, serif] */
export function rukoFront(o = {}) {
  const g = new THREE.Group(), B = new Bag(o.split), F = frm(), T = taupe(), W = wht(), bx = (m, a, b, y0, y1, z0, z1) => B.box(m, a, b, y0, y1, Math.min(z0, z1), Math.max(z0, z1));
  const pane = (a, b, y0, y1, z) => { if (o.tur) return B.box(kacaTur(), a, b, y0, y1, z - .03, z - .01, (x, y) => [(x - a) / (b - a), (y - y0) / (y1 - y0)]); const q = new THREE.Mesh(new THREE.PlaneGeometry(b - a, y1 - y0), rukoGlass(o.clear ? .07 : .24)); q.position.set((a + b) / 2, (y0 + y1) / 2, z); g.add(q); };
  // lantai bawah: pilaster, papan nama, kaca toko + pintu ganda, undakan teras
  bx(T, 0, .2, 0, RH, RF, 0); bx(T, 4.8, 5, 0, RH, RF, 0); bx(T, 0, 5, 3.0, RY, RF - .1, .02); bx(mat(0x5d5651, .8), 0, 5, 2.97, 3.0, RF, .02); bx(tilePlain(0x8b8986, 0x6f6d6a, .5), 0, 5, 0, .1, RF, .02);
  const y0 = .1, y1 = 2.97, k = .055, z = RF, v = (x, a, b, w = k) => bx(F, x - w / 2, x + w / 2, a, b, z - .03, z + .05), h = (y, a, b) => bx(F, a, b, y - k / 2, y + k / 2, z - .03, z + .05);
  [.23, 1.7, 3.3, 4.77].forEach((x) => v(x, y0, y1)); h(y0 + .03, .2, 1.7); h(y0 + .03, 3.3, 4.8); h(2.3, .2, 4.8); h(y1 - .03, .2, 4.8); [.97, 4.03].forEach((x) => v(x, y0, y1)); pane(.2, 1.7, y0, y1, z); pane(3.3, 4.8, y0, y1, z); pane(1.7, 3.3, 2.3, y1, z);
  if (!o.clear) { pane(1.7, 3.3, y0, 2.3, z); v(2.5, y0, 2.3, .1); [1.78, 3.22].forEach((x) => v(x, y0, 2.3, .09)); [2.38, 2.62].forEach((x) => bx(wht(), x - .012, x + .012, .9, 1.5, z + .06, z + .09)); }
  // bingkai putih menerus + dua bidang kaca tinggi + kisi-kisi kayu di atas
  const zf = .34, zg = -.08, t = .24; bx(W, 0, t, RY, RT, zg - .1, zf); bx(W, 5 - t, 5, RY, RT, zg - .1, zf); bx(W, t, 5 - t, RY, RY + .2, zg - .1, zf); bx(W, t, 5 - t, RT - .24, RT, zg - .1, zf); bx(mat(0xe9e9ea, .6), 2.42, 2.58, RY + .2, RT - .24, zg - .05, zf - .1);
  const g0 = RY + .2, g1 = RC + .06, l1 = RT - .24; [[t, 2.42], [2.58, 5 - t]].forEach(([a, b]) => { const w = b - a, c = [a, a + w * .3, a + w * .6, b], r = [g0, g0 + (g1 - g0) * .22, g0 + (g1 - g0) * .7, g1], zz = zg, V = (x, p, q, m = k) => bx(F, x - m / 2, x + m / 2, p, q, zz - .03, zz + .05), H = (y, p, q, m = k) => bx(F, p, q, y - m / 2, y + m / 2, zz - .03, zz + .05);
    pane(a, b, g0, g1, zz); c.forEach((x) => V(Math.min(b - k / 2, Math.max(a + k / 2, x)), g0, g1)); r.forEach((y) => H(Math.min(g1 - k / 2, Math.max(g0 + k / 2, y)), a, b)); V(c[1] + .05, r[1], r[2], .1); V(c[2] - .05, r[1], r[2], .1); H(r[1] + .05, c[1], c[2], .1); H(r[2] - .05, c[1], c[2], .1);
    bx(mat(0xe9e9ea, .6), a, b, g1, g1 + .1, zg - .05, zf - .08); bx(mat(0x17181a, .9), a, b, g1 + .1, l1, zg - .08, zg - .04); const n = 19; for (let i = 0; i < n; i++) { const x = a + (i + .5) * w / n; bx(wood(), x - .03, x + .03, g1 + .1, l1, zg - .02, zg + .14); } });
  B.flush(g); const s = o.sign; if (s) [0, .035, .07].forEach((d, i) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(4.5, .88), sign(...s)); q.position.set(2.5, 3.47, .06 + d); q.renderOrder = i; g.add(q); }); return g;
}
/** Atap dak + sandaran; bernama "ceil2" (terangkat di maket). */
export function rukoTop() {
  const g = new THREE.Group(), add = (m, a, b, y0, y1, z0, z1) => { const q = bxm(b - a, y1 - y0, z1 - z0, m, (a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2); q.name = "ceil2"; g.add(q); }, T = taupe();
  add(mat(0x8f8d8a, .9), 0, 5, RC + .02, RC + .16, RB, -.2); add(T, 0, .14, RC, RT - .02, RB, -.18); add(T, 4.86, 5, RC, RT - .02, RB, -.18); add(T, 0, 5, RC, RC + .8, RB - .02, RB + .1); add(mat(0x8f8d8a, .9), 0, 1.6, 6.9, 7.02, RE, RB); return g;
}
/** Rak & barang dagangan (Bag: satu mesh per warna). kind "digi" | "book" */
export function rukoStock(B, kind) {
  const O = oak(), W = mat(0xf4efe6, .6), cs = (kind === "book" ? [0xb5523a, 0x33557a, 0xd9b45c, 0x4f7a5a, 0xe6dfd2, 0x6a4a6e] : [0x2f7fb0, 0xd8573a, 0xe8b13c, 0x5a9a57, 0xf0ece4, 0x3a3d44]).map((c) => mat(c, .7)); let sd = kind === "book" ? 91 : 37; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, L = glow(0xffe0a8, 2.4);
  const shelf = (xw, dir, z0, z1, y, h) => { const n = Math.round((z1 - z0) / 1.3), w = (z1 - z0) / n, xb = xw + dir * .38, X = (a, b) => [Math.min(a, b), Math.max(a, b)]; for (let i = 0; i <= n; i++) B.box(O, ...X(xw, xb), y, y + h, z0 + i * w - .015, z0 + i * w + .015); B.box(W, ...X(xw, xw + dir * .015), y, y + h, z0, z1); B.box(O, ...X(xw, xb), y + h, y + h + .04, z0 - .015, z1 + .015);
    const T = [.12, .52, .92, 1.32, 1.72].filter((q) => q < h - .2); T.forEach((q) => { B.box(O, ...X(xw, xb), y + q - .025, y + q, z0, z1); B.box(L, ...X(xw + dir * .02, xw + dir * .04), y + q + .36, y + q + .37, z0 + .05, z1 - .05); let p = z0 + .06; while (p < z1 - .16) { const b = kind === "book" ? .035 + R() * .04 : .12 + R() * .14, hh = kind === "book" ? .2 + R() * .09 : .12 + R() * .17; if (Math.abs(((p - z0) % w) - w) > b + .02 && R() > .08) B.box(cs[Math.floor(R() * 6)], ...X(xw + dir * .06, xw + dir * (.24 + R() * .1)), y + q, y + q + hh, p, p + b); p += b + (kind === "book" ? .004 : .03); } }); };
  shelf(.1, 1, -7.4, -2.3, .02, 2.15); shelf(4.9, -1, -7.4, -2.3, .02, 2.15);
  [-3.7, -5.9].forEach((z) => { B.box(W, 2.12, 2.88, .02, .1, z - .62, z + .62); B.box(O, 2.08, 2.92, .1, .72, z - .66, z + .66); B.box(W, 2.04, 2.96, .72, .76, z - .7, z + .7); for (let i = 0; i < 8; i++) { const a = 2.14 + (i % 2) * .42, b = z - .58 + Math.floor(i / 2) * .31, s = .16 + R() * .1; B.box(cs[Math.floor(R() * 6)], a, a + s + .08, .76, .76 + .05 + R() * .16, b, b + s); } });
  B.box(O, .95, 1.4, .02, .98, -9.45, -8.0); B.box(W, .9, 1.45, .98, 1.02, -9.5, -7.95); B.box(mat(0x222226, .4), 1.08, 1.12, 1.1, 1.36, -8.9, -8.5); B.box(mat(0x222226, .4), 1.06, 1.16, 1.02, 1.1, -8.74, -8.66);
  shelf(.1, 1, -7.2, -3.4, RY, 2.2);
}
/** Lampu garis di plafon kedua lantai. */
export function rukoLights(g, name2) { const L = glow(0xffedd0, 3), put = (y, z, nm) => [1.35, 3.65].forEach((x) => { const q = new THREE.Mesh(new THREE.BoxGeometry(1.5, .02, .07), L); q.position.set(x, y, z); if (nm) q.name = nm; g.add(q); }); if (!name2) for (let z = -1.7; z > -8; z -= 1.25) put(RH - .012, z); for (let z = -.9; z > -9.6; z -= 1.25) put(RC - .012, z, name2); }

export function rukoBody(kind, R) {                                                                     // badan untuk Tampak Luar, isinya terlihat lewat kaca
  if (kind === "tur") { const g = new THREE.Group(), B = new Bag(), T = taupe(); [[0, .08], [4.92, 5]].forEach(([a, b]) => { B.box(T, a, b, 0, RC, RB, RF); B.box(T, a, b, RY, RC, RF, -.12); }); B.box(T, 0, 5, 3.0, RY, RF, -.05); B.box(T, 0, 5, 0, RC, RB, RB + .06); B.box(T, 0, 1.55, 0, 6.9, RE, RB); B.box(T, 0, 5, 0, 2.4, RE - .02, RE + .08); B.box(T, 4.92, 5, 0, 2.4, RE, RB); B.box(bm().lawn, 1.55, 4.92, 0, .06, RE + .08, RB); B.flush(g); g.add(rukoTop()); return g; }
  const g = new THREE.Group(), B = new Bag(), T = taupe(), m = bm(), I = mat(0xffe6cc, .9, { emissive: 0xff9a5c, emissiveIntensity: .5 }), fl = tilePlain(0xd9d0c4, 0xb9afa2), bx = (mt, a, b, y0, y1, z0, z1, u) => B.box(mt, a, b, y0, y1, z0, z1, u), flat = (x, y, z) => [x * 1.6, z * 1.6];
  bx(T, 0, .08, 0, RC, RB, RF); bx(T, 4.92, 5, 0, RC, RB, RF); bx(T, 0, .08, RY, RC, RF, -.18); bx(T, 4.92, 5, RY, RC, RF, -.18); bx(T, 0, .1, 3.0, RY, RF, 0); bx(T, 4.9, 5, 3.0, RY, RF, 0); bx(T, 0, 5, 0, RC, RB, RB + .06); [[.08, .1], [4.9, 4.92]].forEach(([a, b]) => { bx(I, a, b, 0, RH, RB, RF); bx(I, a, b, RY, RC, RB, -.18); }); bx(I, .1, 4.9, 0, RH, RB + .06, RB + .08); bx(I, .1, 4.9, RY, RC, RB + .06, RB + .08);
  bx(fl, .1, 4.9, 0, .02, RB, RF, flat); bx(I, .1, 4.9, RH, RY - .04, RB + .08, -.1); bx(fl, .1, 4.9, RY - .04, RY, RB, -.18, flat); bx(I, .1, 4.9, RC, RC + .02, RB + .08, -.18);
  // belakang: KM/WC dua lantai, taman, jendela
  bx(T, 0, 1.55, 0, 6.9, RE, RB); bx(T, 0, 5, 0, 2.4, RE - .02, RE + .08); bx(T, 4.92, 5, 0, 2.4, RE, RB); bx(m.lawn, 1.55, 4.92, 0, .06, RE + .08, RB); bx(mats().door, 1.65, 2.45, .05, 2.15, RB - .03, RB); [[3.0, 4.6, 5.0, 6.8], [.5, .95, 2.2, 2.7], [.5, .95, 6.0, 6.5]].forEach(([a, b, p, q], i) => { const z = i ? RE : RB; bx(frm(), a, b, p, q, z - .03, z); bx(glow(0xffd29a, .9), a + .06, b - .06, p + .06, q - .06, z - .04, z - .03); });
  rukoStock(B, kind); B.flush(g); rukoLights(g); g.add(rukoTop()); broad(g, [[2.2, RE + .5], [2.8, RE + .45], [3.4, RE + .5], [4.0, RE + .45], [4.5, RE + .6]]); return g;
}
export const SIGNS = [["DIGICAM", "#35bfe6", true], ["BOOKstore", "#b7dc2c", false]];
export function buildRuko() {
  const g = new THREE.Group(), row = new THREE.Group(); row.position.set(-RW, 0, 0); g.add(row);
  SIGNS.forEach((s, i) => { const u = new THREE.Group(); u.position.x = i * RW; u.add(rukoFront({ sign: s }), rukoBody(i ? "book" : "digi")); row.add(u); const l = new THREE.PointLight(0xffb070, 14, 9, 1.6); l.position.set(i * RW + 2.5, 2.7, -.2); row.add(l); });
  const cars = [[-6.6, 0xdcdde0, 4.8, 1.6], [-2.0, 0x8f949b, 4.5, 1.5], [2.7, 0xf0f1f3, 4.8, 1.6]];
  environment(g, { x0: -11, x1: 10, bays: cars.map(([x, c, l, h]) => ({ x, car: [c, l, h] })), doors: [], flowers: false, bg: null, lamps: [] });
  g.add(person(-9.6, 5.6, 0x23314f, 1.65, 0x23314f), person(-8.8, 5.7, 0x26272c, 1.8), person(-.1, 5.5, 0x1f2430, 1.75), person(.6, 5.6, 0xdadada, 1.65, 0x2b2c33), person(.2, .9, 0xc23a3a, 1.65), person(5.6, 4.4, 0x39313b, 1.78), person(6.6, 4.6, 0x8a8f96, 1.65));
  // tembok rendah di kiri, pagar tinggi motif + pohon di kanan
  g.add(bxm(6.8, 2.5, .2, mat(0xb9a29a, .9), -8.4, 1.25, -.5), bxm(7, .12, .3, mat(0xd6c9c3, .9), -8.4, 2.55, -.5)); const lt = mat(0x3c3f46, .7); g.add(bxm(4.6, 3.6, .12, lt, 7.4, 1.8, -5)); for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) { const q = bxm(.22, .22, .03, mat(0x5a5e67, .7), 5.35 + i * .38, .3 + j * .38, -4.92); q.rotation.z = Math.PI / 4; g.add(q); }
  for (let i = 0; i < 9; i++) shrub(g, 5.5 + i * .5, -3.9, .42, i % 2 ? 0x4c7a34 : 0x3f6b30, 0, 110); leafTree(g, 7.6, -2.4, 7.4, 1.5, 0x4a7034, 1100, .09); [[-8.9, -4.2, 9, 2.2], [-9.0, -9.5, 11, 2.8], [-12.6, -5.5, 9, 2.6]].forEach(([x, z, h, r]) => leafTree(g, x, z, h, r, 0x64913f, 1500, .085));
  const back = new THREE.Group(); back.name = "latar"; g.add(back); for (let k = 0; k < 11; k++) leafTree(back, -38 + k * 7.6, -22 - (k % 3) * 4, 11 + (k % 4) * 1.6, 5.4, k % 3 ? 0x456f2f : 0x54803a, 1700, .085); return g;
}
