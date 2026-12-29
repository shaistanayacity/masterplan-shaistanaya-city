// NEW GWEN (42/72, 1 lantai, 6 x 12 m): fasad, badan, atap, dan deretan rumah untuk Tampak Luar. Mengikuti render resmi + denah pemilik.
// Koordinat denah: x 0..6, z 0 = batas depan kavling, ke belakang negatif; dinding depan z=-4.75, dapur di belakang beratap panel tembus cahaya mulai z=-10.6, batas belakang z=-12.
// Kiri (x 0..1.8) atap rendah; kanan atap tinggi dengan kotak kisi-kisi; teras lengkung di x 4.5..6. mirror = rumah pasangan (dua teras berdempetan).
import * as THREE from "./vendor/three.module.js";
import { Bag, mats, leafTree, shrub } from "./arnica-facade.js";
import { kit, paneFn, bm, bxm } from "./bianca.js";
import { wash } from "./interior-kit.js";
import { redup } from "./suasana.js";
import { environment, motor, person } from "./house3d-more.js";

export const GW = 6, GH = 3.0, GF = -4.75, GP = -3.55, GK = -10.6, GE = -12, GS = 1.8;
const Q = Math.PI / 2, ZR = -8.2;
let dkP = null; export const plankD = () => dkP || (dkP = (() => { const q = mats().plank.clone(); q.color.set(0xc6b8ae); return q; })());      // papan kayu lebih gelap, sesuai render
const WIDE = [[-3.95, 4.55], [ZR, 7.55], [GE, 3.3]], LOW = [[-4.4, 3.02], [ZR, 6.95], [GE, 3.2]];        // garis atap [z, y]: tepi depan, bubungan, tepi belakang
const at = (P, z) => { const [a, r, b] = P; return z > r[0] ? a[1] + (r[1] - a[1]) * (a[0] - z) / (a[0] - r[0]) : r[1] + (b[1] - r[1]) * (r[0] - z) / (r[0] - b[0]); };

/** Fasad depan. o: mirror, split (batas angkat atap), clear (tanpa kaca buram: untuk interior), side (sisi kanan teras terbuka: Hook) */
export function gwenFront(o = {}) {
  const g = new THREE.Group(), M = mats(), B = new Bag(o.split), { X, bx } = kit(B, o.mirror), pane = paneFn(bx, X, M), zp = GF + .07, P = plankD();
  const a = 2.24, b = 3.78, y0 = .2, y1 = 2.3, f = .13;                                          // jendela dua daun berbingkai abu
  bx(P, 0, a, 0, GH, GF, zp); bx(P, b, 4.72, 0, GH, GF, zp); bx(P, a, b, 0, y0, GF, zp); bx(P, a, b, y1, GH, GF, zp); bx(M.greyL, 0, 4.5, 0, .08, GF, zp + .03);
  [[a - f, a], [b, b + f], [2.93, 3.09]].forEach(([p, q]) => bx(M.grey, p, q, y0 - f, y1 + f, GF, zp + .14)); bx(M.grey, a, b, y1, y1 + f, GF, zp + .14); bx(M.grey, a, b, y0 - f, y0, GF, zp + .14);
  [[a, 2.93], [3.09, b]].forEach(([p, q]) => { if (!o.clear) pane(p, q, y0, y1, GF + .04, 1); else { const k = .05; bx(M.black, p, p + k, y0, y1, GF, GF + .08); bx(M.black, q - k, q, y0, y1, GF, GF + .08); bx(M.black, p, q, y0, y0 + k, GF, GF + .08); bx(M.black, p, q, y1 - k, y1, GF, GF + .08); } [.75, 1.25, 1.75].forEach((h) => bx(M.black, p, q, h, h + .025, GF + .05, GF + .09)); });
  // pintu utama + teras
  bx(M.white, 4.72, 4.8, 0, GH, GF, zp); bx(M.white, 5.66, 6, 0, GH, GF, zp); bx(M.white, 4.8, 5.66, 2.2, GH, GF, zp); bx(M.door, 4.8, 5.66, .1, 2.2, GF, GF + .04, (x, y) => [x, y / 2.2]); [[4.76, 4.8], [5.66, 5.7]].forEach(([p, q]) => bx(M.black, p, q, .1, 2.24, GF, zp + .03)); bx(M.black, 4.76, 5.7, 2.2, 2.24, GF, zp + .03);
  [.65, 1.15, 1.65].forEach((h) => bx(M.joint, 4.8, 5.66, h, h + .012, GF + .04, GF + .044)); bx(M.black, 4.88, 4.91, .9, 1.35, GF + .04, GF + .09); bx(M.conc, 4.45, 6, 0, .1, GF, GP + .02);
  // portal putih berlengkung
  const t = .16, zi = GP - t, pil = .3; bx(M.white, 4.45, 6, 2.86, GH + .02, GF, GP); bx(M.lamp, 5.18, 5.3, 2.845, 2.86, -4.2, -4.08);
  if (!o.side) bx(M.white, 5.92, 6, 0, 2.86, GF, zi); else { bx(M.white, 5.84, 6, 0, 2.86, zi - .12, zi); bx(M.white, 5.84, 6, 2.45, 2.86, GF, zi); }
  bx(M.white, 4.45, 4.61, 0, 2.86, zi - .12, zi); bx(M.white, 4.45, 4.61, 2.45, 2.86, GF, zi);
  const cx = 5.225, r = .47, ys = 2.02, arc = (R, p) => { p.moveTo(X(cx - R), 0); p.lineTo(X(cx - R), ys); for (let i = 1; i <= 24; i++) { const q = Math.PI - i * Math.PI / 24; p.lineTo(X(cx + Math.cos(q) * R), ys + Math.sin(q) * R); } p.lineTo(X(cx + R), 0); return p; };
  const ex = (s, d, m, z) => { const q = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 }), m); q.position.z = z; q.castShadow = q.receiveShadow = true; g.add(q); };
  const w = new THREE.Shape(); w.moveTo(X(4.45), 0); w.lineTo(X(cx - r), 0); arc(r, { moveTo() {}, lineTo: (x, y) => w.lineTo(x, y) }); w.lineTo(X(6), 0); w.lineTo(X(6), GH); w.lineTo(X(4.45), GH); w.closePath(); ex(w, t, M.white, zi);
  const tr = arc(r + .055, new THREE.Shape()); for (let i = 0; i <= 24; i++) { const q = i * Math.PI / 24; if (!i) tr.lineTo(X(cx + r - .02), 0); tr.lineTo(X(cx + Math.cos(q) * (r - .02)), ys + Math.sin(q) * (r - .02)); } tr.lineTo(X(cx - r + .02), 0); tr.closePath(); ex(tr, t + .04, M.grey, zi);
  [.72, 1.38, 2.04].forEach((h) => { bx(M.joint, 4.45, cx - r - .055, h, h + .015, GP, GP + .003); bx(M.joint, cx + r + .055, 6, h, h + .015, GP, GP + .003); });
  // kotak kisi-kisi abu di lantai atas (void, bukan ruang)
  const zu = GF + .15, l0 = 2.3, l1 = 5.5, u0 = GH + .06, u1 = 4.42, zb = zu + .42; bx(M.white, GS, 6, GH, 4.95, GF, zu); bx(M.white, 0, GS, GH, 3.2, GF, zu); bx(M.white, GS, 2.3, GH, 4.6, zu, zu + .02);
  bx(M.glass, l0 + .1, l1 - .1, u0 + .1, u1 - .1, zu, zu + .02, (x, y) => [(X(x) - l0) / (l1 - l0), (y - u0) / (u1 - u0)]); [[l0, l0 + .12], [l1 - .12, l1]].forEach(([p, q]) => bx(M.grey, p, q, u0, u1, zu, zb)); bx(M.grey, l0, l1, u1 - .12, u1, zu, zb); bx(M.grey, l0, l1, u0, u0 + .12, zu, zb);
  [[l0 + .12, l0 + .75], [l1 - .75, l1 - .12]].forEach(([p, q]) => bx(M.grey, p, q, u0 + .12, u1 - .12, zu + .02, zu + .05));
  const n = 30; for (let i = 0; i < n; i++) { const c = l0 + .17 + i * (l1 - l0 - .34) / (n - 1), s = (i * 7) % 3 * .05; bx(M.black, c - .017, c + .017, u0 + .12 + s, u1 - .12 - ((i * 5) % 3) * .05, zb - .16, zb - .12); } [.45, .9].forEach((h) => bx(M.black, l0 + .12, l1 - .12, u0 + h, u0 + h + .025, zb - .18, zb - .16));
  // tembok batas: sirip putih turun ke tanah + bibir rendah di carport
  bx(M.white, 0, .1, 0, GH, GF, -3.95); bx(M.white, 0, .1, 0, .45, -3.95, -2.9); B.flush(g); return g;
}
/** Atap dapur belakang (New Gwen, bukan Hook): dinding dinaikkan + atap permanen rangka baja hitam dengan panel susu tembus cahaya, sesuai foto unit asli (assets/interior/new-gwen/dapur.jpg). */
const KY0 = 4.3, KY1 = 3.72;                                                                       // tinggi atap di sisi rumah dan di tembok belakang
function kitchenRoof(add, X, m, M) {
  const z0 = GK - .02, z1 = GE - .04, L = Math.hypot(z0 - z1, KY0 - KY1), rx = -Math.atan2(KY0 - KY1, z0 - z1), mz = (z0 + z1) / 2, my = (KY0 + KY1) / 2, hy = (z) => KY1 + (KY0 - KY1) * (z - z1) / (z0 - z1);
  const wallS = (x0, x1) => { const s = new THREE.Shape(); [[GK, GH], [GK, hy(GK) - .03], [GE, hy(GE) - .03], [GE, GH]].forEach(([z, y], i) => i ? s.lineTo(-z, y) : s.moveTo(-z, y)); s.closePath(); const q = add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }), m.ivory)); q.rotation.y = Q; q.position.x = Math.min(X(x0), X(x1)); }; wallS(5.9, 6); wallS(2.95, 3.05);
  const bk = add(new THREE.Mesh(new THREE.BoxGeometry(3, KY1 - GH, .1), m.ivory)); bk.position.set(X(4.5), (KY1 + GH) / 2, GE + .05);
  const k = kitchenRoof.m || (kitchenRoof.m = new THREE.MeshStandardMaterial({ color: 0xe6ecee, roughness: .35, emissive: 0xf4f8fb, emissiveIntensity: .42 })); redup(k, .02);
  const slab = (w, h, d, mt, x, dy, dz = 0) => { const q = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt)); q.position.set(X(x), my + dy + dz * Math.sin(-rx), mz + dz * Math.cos(rx)); q.rotation.x = rx; return q; };
  slab(2.98, .03, L, k, 4.5, .06); [3.05, 4.02, 4.98, 5.95].forEach((x) => slab(.06, .09, L, M.black, x, 0)); [-1, -.33, .33, 1].forEach((t) => slab(2.94, .07, .06, M.black, 4.5, 0, t * (L / 2 - .04)));
  const gt = add(new THREE.Mesh(new THREE.BoxGeometry(3.02, .12, .12), M.black)); gt.position.set(X(4.5), KY1 + .02, GE - .06);                  // talang di tepi belakang
}
/** Atap + sirip pelana; semua bernama "ceil2" (ikut terangkat di maket). */
export function gwenTop(o = {}) {
  const g = new THREE.Group(), M = mats(), m = bm(), mir = o.mirror, add = (q) => { q.name = "ceil2"; q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const slab = (a, b, P, cut) => {                                                               // dua bidang atap slate + lis putih di tepi depan
    const cx = mir ? GW - (a + b) / 2 : (a + b) / 2, w = b - a, [e, r] = P, end = [cut, at(P, cut)];
    [[r, e, 1], [r, end, -1]].forEach(([p, q, s]) => { const dz = Math.abs(q[0] - p[0]), dy = p[1] - q[1], L = Math.hypot(dz, dy), ge = new THREE.BoxGeometry(w, .13, L), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 2.6, uv.getY(i) * L / 3.4); const k = add(new THREE.Mesh(ge, m.roof)); k.position.set(cx, (p[1] + q[1]) / 2 + .05, (p[0] + q[0]) / 2); k.rotation.x = s * Math.atan2(dy, dz); });
    const fs = add(new THREE.Mesh(new THREE.BoxGeometry(w, .24, .07), M.white)); fs.position.set(cx, e[1] - .06, e[0]); fs.rotation.x = -.5; const zu = GF + .15, so = add(new THREE.Mesh(new THREE.BoxGeometry(w, .05, Math.max(.05, e[0] - zu)), M.soffit)); so.position.set(cx, e[1] - .1, (e[0] + zu) / 2);
    for (let i = 0, n = Math.round(w / .32); i < n; i++) { const c = add(new THREE.Mesh(new THREE.BoxGeometry(w / n - .02, .1, .24), m.slate)); c.position.set(cx - w / 2 + (i + .5) * w / n, r[1] + .13, r[0]); }
  };
  slab(.1, GS, LOW, GE - .05); slab(GS, 3, WIDE, GE - .05); slab(3, 5.93, WIDE, GK - .12);
  const fin = (x0, x1, P, cut, base, up = .32) => {                                              // dinding pelana menerus di atas atap
    const s = new THREE.Shape(), f = P[0][0] + .12; [[f, base], [f, at(P, f) + up + .12], [ZR, P[1][1] + up + .12], [cut, at(P, cut) + up], [cut, GH]].concat(base < GH ? [] : [[f, GH]]).forEach(([z, y], i) => i ? s.lineTo(-z, y) : s.moveTo(-z, y)); s.closePath();
    const q = add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }), M.white)); q.rotation.y = Q; q.position.x = mir ? GW - x1 : x0;
  };
  fin(0, .1, LOW, GE, GH); fin(GS - .06, GS + .06, WIDE, GE, GH); fin(5.93, 6, WIDE, GK, GH);
  const bk = (a, b, z, h) => { const q = add(new THREE.Mesh(new THREE.BoxGeometry(b - a, h - GH, .12), m.ivory)); q.position.set(mir ? GW - (a + b) / 2 : (a + b) / 2, (h + GH) / 2, z + .06); }; bk(0, 3, GE, 3.35); bk(3, 6, GK, at(WIDE, GK));
  const sd = add(new THREE.Mesh(new THREE.BoxGeometry(.1, 1, 1.4), m.ivory)); sd.scale.y = 1.55; sd.position.set(mir ? 3 : 3, GH + .7, GK - .65); sd.scale.y = 1.3; if (!o.hook) kitchenRoof(add, (x) => mir ? GW - x : x, m, M);
  return g;
}
/** Badan, halaman belakang; hook = sisi kanan terbuka ke taman samping. */
export function gwenBody(o = {}) {
  const g = new THREE.Group(), M = mats(), m = bm(), B = new Bag(), { X, bx } = kit(B, o.mirror), pane = paneFn(bx, X, M), W = m.ivory;
  bx(W, 0, 3, 0, GH, GE, GF); bx(W, 3, 6, 0, GH, GK, GF); pane(3.07, 3.93, .1, 2.3, GK, 1, -1); pane(3.95, 4.2, .1, 2.3, GK, 1, -1); pane(4.5, 5.6, 1.2, 2.2, GK, 2, -1);
  bx(M.conc, 3, 6, 0, .06, GE, GK); const hb = o.hook ? 2.2 : GH; bx(W, 3, 6, 0, hb, GE, GE + .1); if (o.hook) bx(M.white, 3, 6, 2.2, 2.26, GE - .02, GE + .12);
  if (!o.hook) { bx(W, 5.9, 6, 0, GH, GE, GK); bx(M.slate || M.grey, 5.35, 5.9, .06, .86, GE + .1, GK); bx(M.white, 5.33, 5.9, .86, .9, GE + .1, GK); }
  B.flush(g); wash(g, X(4.9), 2.8, GK - .012, Math.PI, 1.2, 1.7); g.add(gwenTop(o)); return g;
}
/** Sisi samping Hook (x=6): panel kayu, jendela samping berbingkai abu, kanopi tipis. */
export function gwenSide(o = {}) {
  const s = new THREE.Group(), M = mats(), B = new Bag(o.split), bx = (mt, a, b, y0, y1, z0, z1, u) => B.box(mt, a, b, y0, y1, Math.min(z0, z1), Math.max(z0, z1), u), pane = paneFn(bx, (x) => x, M);
  s.rotation.y = Q; s.position.set(6, 0, GF);                                                     // lokal: x = GF - z (ke belakang), z = keluar
  const a = 2.97, b = 4.49; bx(plankD(), 0, a - .1, 0, GH, 0, .07); bx(M.grey, a - .1, a, 0, 2.52, 0, .2); bx(M.grey, b, b + .1, 0, 2.52, 0, .2); bx(M.grey, a, b, 2.4, 2.52, 0, .2); bx(M.grey, a, b, 0, .15, 0, .2); bx(M.grey, a - .2, b + .35, 2.62, 2.76, 0, .85);
  if (!o.clear) pane(a, b, .15, 2.4, .03, 2); else [a, (a + b) / 2 - .025, b - .05].forEach((x) => bx(M.black, x, x + .05, .15, 2.4, 0, .08)); [.9, 1.65].forEach((h) => bx(M.black, a, b, h, h + .025, .05, .1)); B.flush(s); return s;
}
// ---------- tanaman tropis ----------
export function blades(list, col, z, flat = 0) {                                                         // roset daun pedang: list [x,y,z,panjang,jumlah]
  const P = [], C = [], c = new THREE.Color(col); let k = 1; const rn = () => (k = k * 16807 % 2147483647) / 2147483647;
  list.forEach(([x, y, zz, L, n]) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + rn(), e = flat ? .1 + rn() * .75 : -.35 + rn() * 1.75, l = L * (.75 + rn() * .4), dx = Math.cos(a) * Math.cos(e), dz = Math.sin(a) * Math.cos(e), dy = Math.sin(e), w = z * l, sx = -Math.sin(a) * w, sz = Math.cos(a) * w, m = [x + dx * l * .5, y + dy * l * .5, zz + dz * l * .5], t = [x + dx * l, y + dy * l - l * .22, zz + dz * l], v = .75 + rn() * .5; [[x, y, zz], [m[0] + sx, m[1], m[2] + sz], [m[0] - sx, m[1], m[2] - sz], [m[0] + sx, m[1], m[2] + sz], t, [m[0] - sx, m[1], m[2] - sz]].forEach((p) => { P.push(...p); C.push(c.r * v, c.g * v, c.b * v); }); } });
  const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); ge.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); ge.computeVertexNormals(); const q = new THREE.InstancedMesh(ge, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .7 }), 1); q.setMatrixAt(0, new THREE.Matrix4()); q.frustumCulled = false; q.castShadow = true; return q;
}
export function yucca(g, x, z, h = 2) { const t = new THREE.Group(), bark = new THREE.MeshStandardMaterial({ color: 0x8a7a66, roughness: 1 }), L = []; [[0, 0, .55], [.34, .1, 1], [-.3, .12, .82], [.06, -.28, .72]].forEach(([a, b, k]) => { const e = new THREE.Vector3(a * h * .5, h * k * .8, b * h * .5), m = new THREE.Mesh(new THREE.CylinderGeometry(.025, .045, e.length(), 7), bark); m.position.copy(e).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e.clone().normalize()); m.castShadow = true; t.add(m); L.push([e.x, e.y, e.z, h * .3, 46]); }); t.add(blades(L, 0x5f8f3c, .05)); t.position.set(x, .05, z); g.add(t); }
export function broad(g, pts, col = 0x3f7d33, L = .55) { g.add(blades(pts.map(([x, z]) => [x, .06, z, L, 16]), col, .13, 1)); }
export function gwenPlants(g, dx, z0, w = 3) {                                                    // bak tanaman di depan dua teras: yucca, palem kipas, kroton kuning, daun lebar
  yucca(g, dx - .25, z0 + .75, 2.1); const p = []; for (let i = 0; i < Math.round(w / .36); i++) p.push([dx - w / 2 + .3 + i * .36, z0 + 1.45 + (i % 2) * .22]); broad(g, p); g.add(blades([[dx + .75, .25, z0 + .6, .8, 60], [dx + 1.05, .2, z0 + .95, .65, 44]], 0x4c7f35, .09, 1));
  [[-.95, .75], [-.45, 1.1], [.3, 1.05]].forEach(([a, b]) => shrub(g, dx + a, z0 + b, .42, 0xc9b52e, 0xe8d23c, 170));
}
/** Taman sudut melengkung unit Hook. e0 = sisi kanan rumah terakhir, zb = batas belakang kavling (dinding depan rumah di z=0). */
export function cornerGarden(g, e0, zb) {
  const M = mats(), m = bm();
    const x0 = e0 - 1.5, x1 = e0 + 4.2, zf = 6.3, R = 4.6, shp = (e) => { const s = new THREE.Shape(); s.moveTo(x0, -zf - e); s.lineTo(x1 - R, -zf - e); s.absarc(x1 - R, -(zf - R), R + e, -Q, 0, false); s.lineTo(x1 + e, -zb); s.lineTo(x0, -zb); s.closePath(); return s; }, lay = (s, h, mt) => { const q = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 28 }), mt); q.rotation.x = -Q; q.receiveShadow = true; g.add(q); };
    // tutup sudut: rumput mulai dari depan teras, tidak menembus rumah
    const lawn = (e, h, mt) => { const s = shp(e), hole = new THREE.Path(); hole.moveTo(x0 - .01, -1.22); hole.lineTo(e0 + .08, -1.22); hole.lineTo(e0 + .08, -zb + .01); hole.lineTo(x0 - .01, -zb + .01); s.holes = []; const t = new THREE.Shape(); t.moveTo(x0, -zf - e); t.lineTo(x1 - R, -zf - e); t.absarc(x1 - R, -(zf - R), R + e, -Q, 0, false); t.lineTo(x1 + e, -zb); t.lineTo(e0 + .08, -zb); t.lineTo(e0 + .08, -1.22); t.lineTo(x0, -1.22); t.closePath(); lay(t, h, mt); };
    lawn(.28, .13, M.conc); lawn(0, .17, m.lawn); const e = e0, p = []; for (let i = 0; i < 17; i++) { const a = i / 16; p.push([x0 + .3 + a * 4.6, 4.1 - Math.max(0, a - .55) * 5.5 + (i % 2) * .2]); } broad(g, p, 0x3f8033, .72); broad(g, p.map(([x, z]) => [x + .15, z - .35]), 0x4f9040, .8);
    yucca(g, e - .75, 2.6, 2.6); yucca(g, e + 1.3, 1.5, 2.3); yucca(g, e + 2.3, -5.6, 2.2); g.add(blades([[e + 3.0, .3, .6, 1.1, 70], [e + 2.2, .25, 2.0, .9, 60], [e + 1.6, .25, -2.2, .9, 60]], 0x6d9a55, .06, 1)); [[1.1, -4.2], [2.6, -3.0], [3.3, -5.2]].forEach(([a, z]) => shrub(g, e + a, z, .5, 0xc9b52e, 0xe8d23c, 170)); leafTree(g, e + 3.2, -6.4, 5.2, 1.2, 0x5d8c3a, 600);
    const rd = M.joint.clone(); rd.color.set(0x55575c); g.add(bxm(7, .05, 44, rd, e0 + 8.3, .021, -9)); [-3, -10, -17].forEach((z) => g.add(bxm(.14, .02, 2.4, M.white, e0 + 8.3, .05, z))); 
}
export function buildNewGwen(o = {}) {
  const g = new THREE.Group(), n = 4, total = n * GW, gx = -total / 2, row = new THREE.Group(), M = mats(), m = bm(); row.position.set(gx, 0, -GF); g.add(row);
  const bays = [], doors = [], cars = [[0xeef0f3, 4.5, 1.36], [0xdfe4ea, 4.6, 1.34], [0x2a3140, 4.5, 1.4], [0xe9e4dc, 4.6, 1.38]];
  for (let i = 0; i < n; i++) {
    const mirror = o.hook ? i % 2 === 0 : i % 2 === 1, hook = !!o.hook && i === n - 1, u = new THREE.Group(), x = gx + i * GW; u.position.x = i * GW; u.add(gwenFront({ mirror, side: hook }), gwenBody({ mirror, hook })); if (hook) u.add(gwenSide()); row.add(u);
    bays.push({ x: x + (mirror ? 4.55 : 1.45), car: cars[i] }); if (!mirror) doors.push({ x: x + 6, w: 3 }); else if (!i) doors.push({ x: x + .75, w: 1.5 });
  }
  const strip = (gg, dx, gw, z0, z1) => { if (o.hook && dx > gx + total - 1) return; const a = 1.3, w = gw - .04; gg.add(bxm(w, .1, z1 - a, m.lawn, dx, .08, (a + z1) / 2)); if (gw > 2) { gwenPlants(gg, dx, a, 2.8); gg.add(bxm(.5, .42, .5, M.white, dx + .55, .3, a + 2.1)); } else { yucca(gg, dx, a + .8, 1.9); broad(gg, [[dx - .4, a + 1.5], [dx, a + 1.6], [dx + .4, a + 1.5]]); shrub(gg, dx - .4, a + .9, .38, 0xc9b52e, 0xe8d23c, 150); } };
  doors.forEach((d) => { d.garden = strip; });
  if (!o.hook) doors.push({ x: gx + total, w: 0, garden: () => {} });
  environment(g, { x0: gx, x1: gx + total, doors, bays, flowers: false, bg: null, lamps: o.hook ? [gx - 1.5] : null }); g.add(motor(bays[1].x - 1.75 * (o.hook ? -1 : 1), 2.4, 0x23262c, Q));
  g.add(person(gx + (o.hook ? 14 : 3.9), 4.4, 0x6a6258), person(gx + (o.hook ? 14.6 : 4.5), 4.6, 0xe9e6e0, 1.65, 0xe9e6e0));
  if (o.hook) cornerGarden(g, gx + total, GE - GF);
  else leafTree(g, gx + total + 2.6, 3.2, 5.6, 1.5, 0x7aa83e, 600);
  const back = new THREE.Group(); back.name = "latar"; g.add(back); for (let k = 0; k < 13; k++) leafTree(back, -42 + k * 7 + (k % 2) * 1.5, -19 - (k % 3) * 4, 11 + (k % 4) * 1.6, 5.4, k % 3 ? 0x456f2f : 0x54803a, 2000, .085);
  return g;
}
