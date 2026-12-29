// BIANCA (6 x 12 m): fasad, badan, halaman belakang, dan deretan rumah untuk Tampak Luar. Mengikuti render resmi + denah pemilik (55/72).
// Koordinat denah: x 0..6, z 0 = batas depan kavling, ke belakang negatif; dinding depan rumah z=-5, belakang z=-8.5, taman sampai z=-12.
// Potongan depan: ceruk kiri (tangga, jendela sempit) | volume pelana x 1.1..4.9 yang menjorok | ceruk kanan; pilaster putih di batas kavling.
import * as THREE from "./vendor/three.module.js";
import { Bag, mats, arnicaUnit, leafTree, shrub } from "./arnica-facade.js";
import { walnut, oak, marble, tile, wash } from "./interior-kit.js";
import { environment, motor, person } from "./house3d-more.js";

export const BW = 6, BH = 3.0, BY2 = 3.25, BYC = 6.05, BE = 7.6, BA = 9.6, ZF = -5, ZU = -4.25, ZR = -4.5, ZB = -8.5, ZBB = -9.75, ZE = -12;
const std = (o) => new THREE.MeshStandardMaterial({ roughness: .85, ...o });
let own = null;
export const bm = () => own || (own = { ivory: std({ color: 0xf7f3e8 }), slate: std({ color: 0x4a4e57, roughness: .7 }), roof: std({ roughness: .6, map: (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#3b414d"; x.fillRect(0, 0, 256, 256); x.fillStyle = "#292e38"; for (let r = 0; r < 16; r++) { x.fillRect(0, r * 16, 256, 2); for (let i = (r % 2) * 16; i < 256; i += 32) x.fillRect(i, r * 16, 2, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })() }), lawn: std({ color: 0x6f9f42, roughness: 1 }), steel: std({ color: 0xa9a49b, roughness: .3, metalness: .8 }) });

export const kit = (B, mirror) => { const X = mirror ? (x) => BW - x : (x) => x; return { X, bx: (m, a, b, y0, y1, z0, z1, u) => { const p = X(a), q = X(b); B.box(m, Math.min(p, q), Math.max(p, q), y0, y1, Math.min(z0, z1), Math.max(z0, z1), u); } }; };
export const paneFn = (bx, X, M) => (a, b, y0, y1, z, n, dir = 1) => {                                  // kaca hangat berbingkai hitam; dir 1 = menghadap depan, -1 = belakang
  bx(M.glass, a, b, y0, y1, z, z + .02 * dir, (x, y) => [(X(x) - a) / (b - a), (y - y0) / (y1 - y0)]); const k = .05;
  bx(M.black, a, b, y1 - k, y1, z, z + .06 * dir); bx(M.black, a, b, y0, y0 + k, z, z + .06 * dir); for (let i = 0; i <= n; i++) { const c = a + k / 2 + (b - a - k) * i / n; bx(M.black, c - k / 2, c + k / 2, y0, y1, z, z + .06 * dir); } };

/** Fasad depan satu rumah. o: mirror, clear (kaca balkon bening untuk interior), split (batas angkat atap), pil [kiri, kanan] */
export function biancaFront(o = {}) {
  const g = new THREE.Group(), M = mats(), B = new Bag(o.split), { X, bx } = kit(B, o.mirror), pane = paneFn(bx, X, M), zp = ZF + .07, P = M.plank;
  const up = arnicaUnit({ W: 3.8, gh: BH, fl: BY2, lip: 0, gt: BY2 + 2.25, eave: BE, apex: BA, zG: ZF, zU: ZU, win: [0, 1], door: [2, 3], gl: 1.9, panes: 3, bd: .78, cd: .62, solo: true, upperOnly: true, mirror: o.mirror, clear: o.clear, split: o.split }); up.position.x = 1.1; g.add(up);
  // lantai bawah: papan kayu, jendela pita tinggi, pintu kaca berbingkai abu, pintu utama, kanopi tipis
  bx(P, 0, 1.15, 0, BH, ZF, zp); bx(P, 1.15, 2.15, 0, 1.85, ZF, zp); bx(P, 1.15, 2.15, 2.35, BH, ZF, zp); bx(P, 2.15, 3.0, 0, BH, ZF, zp); bx(P, 3.0, 6, 2.5, BH, ZF, zp); bx(P, 5.62, 6, 0, 2.5, ZF, zp); bx(M.greyL, 0, 3.0, 0, .09, ZF, zp + .03);
  pane(1.15, 2.15, 1.85, 2.35, ZF + .04, 1); [[1.07, 1.15], [2.15, 2.23]].forEach(([a, b]) => bx(M.grey, a, b, 1.77, 2.43, ZF, zp + .1)); bx(M.grey, 1.07, 2.23, 2.35, 2.43, ZF, zp + .1); bx(M.grey, 1.07, 2.23, 1.77, 1.85, ZF, zp + .1);
  if (!o.clear) pane(3.1, 4.45, .1, 2.4, ZF + .04, 2); else { const k = .05; bx(M.black, 3.1, 4.45, 2.35, 2.4, ZF, ZF + .08); bx(M.black, 3.1, 4.45, .06, .1, ZF, ZF + .08); [3.1, 3.75, 4.4].forEach((a) => bx(M.black, a, a + k, .1, 2.4, ZF, ZF + .08)); }
  bx(M.grey, 2.98, 3.1, 0, 2.52, ZF, zp + .14); bx(M.grey, 4.45, 4.57, 0, 2.52, ZF, zp + .14); bx(M.grey, 3.1, 4.45, 2.4, 2.52, ZF, zp + .14); bx(M.grey, 3.1, 4.45, 0, .1, ZF, zp + .14);
  bx(M.white, 4.57, 4.68, 0, 2.5, ZF, zp); bx(M.white, 5.54, 5.62, 0, 2.5, ZF, zp); bx(M.white, 4.68, 5.54, 2.2, 2.5, ZF, zp); bx(M.door, 4.68, 5.54, .1, 2.2, ZF, ZF + .04, (x, y) => [x, y / 2.2]); bx(M.black, 4.76, 4.79, .95, 1.35, ZF + .04, ZF + .09);
  bx(M.grey, 4.57, 4.69, 0, BH, zp, ZU); bx(M.greyL, 2.9, 6, 2.62, 2.72, ZF, ZF + 1.15); bx(M.lamp, 5.05, 5.17, 2.605, 2.62, -4.5, -4.38); bx(M.lamp, 3.7, 3.82, 2.605, 2.62, -4.5, -4.38); bx(M.conc, 4.5, 6, 0, .1, ZF, -4);
  // ceruk kiri (jendela tangga) & kanan, bibir atas abu
  const top = 6.75; bx(M.white, 0, 1.1, BH, top, ZF - .02, ZF + .05); pane(.34, .76, 4.0, 6.0, ZF + .05, 1); bx(M.white, 4.9, 6, BH, top, ZR - .02, ZR + .05); bx(M.soffit, 4.9, 6, BH - .03, BH, ZF, ZR + .05); bx(M.grey, 0, 1.1, top, top + .1, ZF - .02, ZF + .1); bx(M.grey, 4.9, 6, top, top + .1, ZR - .02, ZR + .1); bx(M.grey, 0, 1.1, BH - .02, BH + .14, ZF, ZF + .1); bx(M.grey, 4.9, 6, BH - .02, BH + .14, ZR, ZR + .1);
  (o.pil || [1, 0]).forEach((on, i) => { if (on) bx(M.white, i * 6 - .13, i * 6 + .13, 0, 7.4, ZF - .4, -3.75); });
  B.flush(g); return g;
}
/** Bagian di atas plafon lantai 2: loteng pelana, atap slate, atap datar. Semua bernama "ceil2" (ikut terangkat di maket). */
export function biancaTop(mirror = false) {
  const g = new THREE.Group(), m = bm(), add = (q) => { q.name = "ceil2"; q.castShadow = q.receiveShadow = true; g.add(q); return q; }, bx = (mt, a0, b0, y0, y1, z0, z1) => { const a = mirror ? BW - b0 : a0, b = mirror ? BW - a0 : b0, q = add(new THREE.Mesh(new THREE.BoxGeometry(b - a, y1 - y0, z1 - z0), mt)); q.position.set((a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2); };
  const sh = new THREE.Shape(); [[1.1, BYC], [4.9, BYC], [4.9, BE], [3, BA], [1.1, BE]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const at = add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: ZU - ZB, bevelEnabled: false }), m.ivory)); at.position.z = ZB;
  bx(m.ivory, 0, 1.1, BYC, 6.6, ZB, ZF); bx(m.slate, 0, 1.1, 6.6, 6.7, ZB, ZF); bx(m.ivory, 4.9, 6, BYC, 6.6, ZB, ZR); bx(m.slate, 4.9, 6, 6.6, 6.7, ZB, ZR); bx(m.ivory, 3, 6, BYC, 6.3, ZBB, ZB); bx(m.slate, 2.95, 6.02, 6.3, 6.4, ZBB - .08, ZB);
  const l = Math.hypot(1.9, BA - BE) + .1; [-1, 1].forEach((d) => { const ge = new THREE.BoxGeometry(l, .12, ZU - ZB + .25), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 3); const q = add(new THREE.Mesh(ge, m.roof)); q.position.set(3 + d * .95, (BE + BA) / 2 + .06, (ZU + ZB) / 2 - .1); q.rotation.z = -d * Math.atan2(BA - BE, 1.9); });
  return g;
}
/** Badan + belakang rumah + taman untuk Tampak Luar. */
export function biancaBody(o = {}) {
  const g = new THREE.Group(), M = mats(), m = bm(), B = new Bag(), { X, bx } = kit(B, o.mirror), pane = paneFn(bx, X, M), W = m.ivory, flat = (k) => (x, y, z) => [x * k, z * k];
  bx(W, 0, 6, 0, BH, ZB, ZF); bx(W, 0, 1.1, BH, BYC, ZB, ZF); bx(W, 1.1, 4.9, BH, BYC, ZB, ZU); bx(W, 4.9, 6, BH, BYC, ZB, ZR); bx(W, 3, 6, BH, BYC, ZBB, ZB);
  // belakang: pintu kaca ke dapur, jendela, jendela kamar & hall atas, lampu dinding
  pane(3.1, 3.95, .12, 2.35, ZB, 1, -1); pane(1.95, 2.75, 1.0, 2.3, ZB, 1, -1); pane(3.25, 3.95, BY2 + .95, BY2 + 2.2, ZBB, 1, -1); pane(2.0, 2.7, BY2 + .95, BY2 + 2.2, ZB, 1, -1); bx(M.grey, 0, 6, BH - .04, BH + .1, ZB - .05, ZB); bx(M.grey, 3, 6, BH - .06, BH + .1, ZBB - .05, ZBB);
  wash(g, X(5.0), BY2 + 2.5, ZBB - .012, Math.PI, 1.4, 2.0); bx(M.lamp, 4.95, 5.05, BY2 + 2.48, BY2 + 2.56, ZBB - .08, ZBB);
  // teras dapur: lantai abu, kitchen set di dinding belakang rumah
  const y = .1; bx(tile(0xa39e94, 0x85817a), 3, 6, 0, y, ZBB, ZB, flat(1.6)); biancaKitchen(bx, B, y);
  // taman + tembok kavling
  if (o.deluxe) {                                                                               // Deluxe: kamar tidur lantai 1 di sisi kiri taman, atap datar
    bx(W, 0, 3, 0, BH, ZE, ZB); bx(m.slate, -.05, 3.12, BH, BH + .14, ZE - .1, ZB); const gl = new THREE.Group(); gl.rotation.y = o.mirror ? -Math.PI / 2 : Math.PI / 2; gl.position.set(X(3), 0, o.mirror ? -11.5 : -10.1); g.add(gl); const b2 = new Bag(); paneFn((mt, a, b, y0, y1, z0, z1, u) => b2.box(mt, a, b, y0, y1, Math.min(z0, z1), Math.max(z0, z1), u), (x) => x, M)(0, 1.4, .1, 2.35, .005, 2); b2.flush(gl);
  } else bx(m.lawn, 0, 3, 0, .08, ZE, ZB);
  bx(m.lawn, 3, 6, 0, .08, ZE, ZBB); [0, 1, 2].forEach((i) => bx(M.conc, 3.2 + (i % 2) * .25, 3.85 + (i % 2) * .25, .08, .115, ZBB - .75 - i * .62, ZBB - .35 - i * .62));
  const h = 2.4, hb = 1.4; [[0, .08], [5.92, 6]].forEach(([a, b]) => { bx(W, a, b, 0, h, ZE, ZB); bx(M.white, a - .01, b + .01, h, h + .07, ZE - .1, ZB); }); bx(W, 0, 6, 0, hb, ZE - .1, ZE); bx(M.white, 0, 6, hb, hb + .07, ZE - .13, ZE + .02);
  B.flush(g); biancaGarden(g, X, o.deluxe); g.add(biancaTop(o.mirror)); return g;
}
export function biancaKitchen(bx, B, y) {                                                       // kitchen set kayu dengan mesin cuci, keramik putih, ambalan LED (PDF hal. Kitchen)
  const M = mats(), m = bm(), a = 4.2, b = 5.9, z = ZB, w = walnut(), O = oak(), mt = marble(), wt = tile(0xe9e4da, 0xbdb6a8);
  bx(O, a, a + .55, y, y + .84, z - .56, z); bx(O, b - .55, b, y, y + .84, z - .56, z); bx(m.steel, a + .56, b - .56, y, y + .83, z - .55, z); bx(mt, a - .02, b, y + .84, y + .88, z - .6, z, (x, yy, zz) => [x, zz]);
  bx(M.black, b - .28, b - .275, y + .06, y + .82, z - .565, z - .56); bx(wt, a, b, y + .88, y + 1.42, z - .015, z, (x, yy) => [x * 6, yy * 12]); bx(w, a, b, y + 1.42, y + 1.46, z - .26, z); bx(w, a, b, y + 1.46, y + 1.72, z - .03, z); bx(M.lamp, a + .05, b - .05, y + 1.405, y + 1.42, z - .05, z - .035); bx(M.black, b - .62, b, y + 1.36, y + 1.42, z - .4, z);
  bx(m.steel, a + .1, a + .52, y + .88, y + .885, z - .46, z - .14); bx(M.black, b - .56, b - .06, y + .88, y + .9, z - .48, z - .12);
}
export function biancaGarden(g, X = (x) => x, deluxe = false) {
  if (deluxe) { const f = [0xd96aa0, 0xf1efe8, 0xe9a13a]; for (let i = 0; i < 4; i++) shrub(g, X(3.45 + i * .72), ZE + .42, .32 + (i % 3) * .08, i % 2 ? 0x4c7a34 : 0x5f8f3a, i % 2 ? f[i % 3] : 0, 100); leafTree(g, X(5.2), ZE + 1.15, 3.4, .8, 0x7fae40, 360); return; }
  const fc = [0xd96aa0, 0xf1efe8, 0xe9a13a]; for (let i = 0; i < 7; i++) shrub(g, X(.5 + i * .83), ZE + .42, .32 + (i % 3) * .08, i % 2 ? 0x4c7a34 : 0x5f8f3a, i % 2 ? fc[i % 3] : 0, 100); shrub(g, X(.45), -9.1, .36, 0x4c7a34, fc[0], 90); shrub(g, X(5.5), ZE + 1.15, .5, 0x3f6b30, 0, 120); leafTree(g, X(1.0), ZE + 1.4, 3.6, .9, 0x7fae40, 400);
}
/** Sisi sudut unit Hook (menghadap jalan samping, ke arah -x): volume putih polos + pelana samping berjendela tinggi, papan kayu di bawah. */
export function biancaCorner() {
  const g = new THREE.Group(), M = mats(), m = bm(), B = new Bag(), s = new THREE.Group(); s.rotation.y = -Math.PI / 2; s.position.set(0, 0, ZBB); g.add(s);   // lokal: x = z + 9.75, z = keluar ke samping
  const bx = (mt, a, b, y0, y1, z0, z1, u) => B.box(mt, a, b, y0, y1, z0, z1, u), pane = paneFn((mt, a, b, y0, y1, z0, z1, u) => bx(mt, a, b, y0, y1, Math.min(z0, z1), Math.max(z0, z1), u), (x) => x, M);
  const L = 4.75, d = .5, w = 2.8, e = 7.3, ap = 9.0, zf = d + .03; bx(M.plank, 0, 3.4, 0, BH, 0, .07); bx(M.plank, 3.4, L, 2.45, BH, 0, .07); bx(M.white, 3.4, L, 0, 2.45, 0, .04); pane(3.55, 4.6, .1, 2.35, .04, 2); bx(M.grey, 3.42, 3.55, 0, 2.47, 0, .2); bx(M.grey, 4.6, L, 0, 2.47, 0, .2); bx(M.greyL, 3.2, L + .1, 2.6, 2.7, 0, .9);
  bx(M.white, w, L + .55, BH, 7.0, 0, d + .15); bx(M.soffit, 0, L, BH - .03, BH, 0, d);                                                                       // volume putih
  const roofY = (x) => ap - Math.abs(x - w / 2) * (ap - e) / (w / 2); B.poly(M.white, [[0, BH], [w, BH], [w, e], [w / 2, ap], [0, e]], -2.6, d);                // badan pelana samping, menembus ke atap utama
  const t = .16, k = t * Math.hypot(ap - e, w / 2) / (w / 2); bx(M.grey, 0, t, BH, roofY(t), d, d + .18); bx(M.grey, w - t, w, BH, roofY(t), d, d + .18); bx(M.grey, 0, w, BH, BH + .16, d, d + .18); B.poly(M.grey, [[0, e - k], [w / 2, ap - k], [w / 2, ap], [0, e]], d, d + .2); B.poly(M.grey, [[w / 2, ap - k], [w, e - k], [w, e], [w / 2, ap]], d, d + .2);
  pane(.5, 2.3, 3.75, 6.2, d + .02, 3); bx(M.black, .5, 2.3, 4.9, 4.96, d, d + .07); bx(M.grey, .3, 2.5, 6.3, 6.5, d, d + .6); bx(M.joint, w / 2, w / 2 + .02, 6.5, ap - .2, zf, zf + .005); bx(M.joint, .16, w - .16, 7.2, 7.22, zf, zf + .005);
  B.flush(s); const l = Math.hypot(w / 2, ap - e) + .08; [-1, 1].forEach((q) => { const r = new THREE.Mesh(new THREE.BoxGeometry(l, .12, 3.2), m.roof); r.position.set(w / 2 + q * w / 4, (e + ap) / 2 + .06, -1.0); r.rotation.z = -q * Math.atan2(ap - e, w / 2); r.castShadow = true; s.add(r); }); return g;
}

export function buildBianca(o = {}) {
  const g = new THREE.Group(), n = 4, total = n * BW, gx = -total / 2, row = new THREE.Group(), M = mats(), m = bm(); row.position.set(gx, 0, -ZF); g.add(row);
  const bays = [], doors = [], cars = [[0xd7dade, 4.5, 1.42], [0x1b1d22, 4.6, 1.45], [0xc9ced6, 4.6, 1.4], [0x7d2323, 4.2, 1.4]];
  const strip = (gg, dx, gw, z0, z1) => { const w = 1.32, a = 1.05; gg.add(bxm(w, .16, z1 - a, M.conc, dx, .1, (a + z1) / 2)); gg.add(bxm(w - .16, .06, z1 - a - .16, m.lawn, dx, .18, (a + z1) / 2)); const fc = [0xd96aa0, 0xf1efe8, 0xc9487a]; for (let i = 0; i < 6; i++) shrub(gg, dx + (i % 2 ? .3 : -.3), a + .4 + i * .42, .3 + (i % 3) * .06, i % 2 ? 0x4c7a34 : 0x5f8f3a, i % 2 ? fc[i % 3] : 0, 100); leafTree(gg, dx, z1 - 1.0, 4.4, .95, 0x86b244, 460); };
  for (let i = 0; i < n; i++) {
    const mirror = !!o.hook && i === 0, u = new THREE.Group(); u.position.x = i * BW; u.add(biancaFront({ mirror, pil: mirror ? [0, 0] : [1, i === n - 1] }), biancaBody({ mirror, deluxe: o.deluxe })); row.add(u);
    const x = gx + i * BW; bays.push({ x: x + (mirror ? 4.1 : 1.9), car: cars[i] }); doors.push({ x: x + (mirror ? .75 : 5.25), w: 1.4, garden: strip });
  }
  if (o.hook) row.add(biancaCorner());
  environment(g, { x0: gx, x1: gx + total, doors, bays, flowers: false, bg: null }); g.add(motor(bays[1].x + 1.75, 2.2, 0xc0262d, .35));
  g.add(person(gx + 9.9, 5.2, 0x5c86a8), person(gx + 10.5, 5.3, 0x3f8a5a, 1.65, 0x3f8a5a));
  if (o.hook) {                                                                               // taman sudut: rumput, pagar tanaman rendah, semak bunga, pohon besar
    g.add(bxm(5.6, .12, 13.5, m.lawn, gx - 2.95, .08, -.6)); for (let i = 0; i < 11; i++) shrub(g, gx - 5.3 + i * .52, 5.6, .42, 0x4f8034, 0, 130); for (let i = 0; i < 18; i++) shrub(g, gx - 5.4, 5.1 - i * .62, .42, 0x4f8034, 0, 130); [[-1.0, 1.6, 0xc9487a], [-1.7, .6, 0xf1efe8], [-1.1, -.8, 0xd96aa0], [-1.2, -2.6, 0xe9a13a]].forEach(([x, z, c]) => shrub(g, gx + x, z, .6, 0x4c7a34, c, 170)); leafTree(g, gx - 4.6, -6.4, 6.4, 1.8, 0x6f9c3c, 800);
  }
  leafTree(g, gx + total + 2.4, 3.4, 6.5, 1.8, 0x7aa83e, 700); const back = new THREE.Group(); back.name = "latar"; g.add(back); for (let k = 0; k < 13; k++) leafTree(back, -42 + k * 7 + (k % 2) * 1.5, -20 - (k % 3) * 4, 13 + (k % 4) * 2, 5.8, k % 3 ? 0x456f2f : 0x54803a, 2200, .085);
  return g;
}
export function bxm(w, h, d, mt, x, y, z) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; return q; }
