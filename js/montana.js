// GWEN (38/72), ANGELINE (45/90, mezzanine), DARLENE (45/91, mezzanine): rumah deret American style cluster Montana.
// Denah & ukuran dari pemilik data, fasad mengikuti render resmi dan foto unit asli.
// Koordinat: x 0..W, z 0 = batas depan kavling, ke belakang negatif; dinding depan z=-5. Kiri dua kamar + kamar mandi, kanan ruang tamu berplafon tinggi.
import * as THREE from "./vendor/three.module.js";
import { Bag, mats, leafTree, shrub } from "./arnica-facade.js";
import { bm, bxm, paneFn } from "./bianca.js";
import { wash } from "./interior-kit.js";
import { environment, motor, person } from "./house3d-more.js";
import { plankD, yucca, broad, gwenPlants, cornerGarden } from "./newgwen.js";

const Q = Math.PI / 2;
export const H = 3.0, YC = 5.0, ZF = -5, ZP = -3.8, XM = 3;                                        // tinggi kamar, plafon ruang tamu, dinding depan, muka teras, dinding tengah
// zA/zC: dinding kamar mandi, zB: belakang kamar utama, zK: belakang ruang makan, zP: tepi atap dapur, zE: batas belakang
// win: jendela lantai bawah {a, b, l: daun [dari, sampai, jumlah kaca]}, box: kotak jendela atas {l0, l1, gl: kaca [a, b, kolom, baris], sl: panel kisi, louv: kisi penuh}
export const TYPES = {
  gwen:     { W: 6, bw: 4.25, gs: 1.8, zA: -8, zC: -9.25, zB: -12, zK: -9.25, zP: -10.15, zE: -12, zR: -8.2, win: [{ a: 2.25, b: 3.76, l: [[2.25, 2.92, 1], [3.09, 3.76, 1]] }],
    box: { l0: 2.3, l1: 5.4, gl: [3.72, 5.28, 3, 2], sl: [[2.42, 3.68]] }, cars: 1 },
  angeline: { W: 6, kRight: true, gs: 1.8, zA: -8, zC: -9.4, zB: -12.4, zK: -10.7, zP: -12.35, zE: -15, zR: -8.7, mezz: true, win: [{ a: .3, b: 1.62, l: [[.3, 1.62, 2]] }, { a: 3.09, b: 3.76, l: [[3.09, 3.76, 1]] }],
    box: { l0: 2.3, l1: 5.78, gl: [3.1, 5.08, 4, 3], sl: [[2.42, 3.06], [5.12, 5.66]] }, cars: 2 },
  darlene:  { W: 6.5, gs: 1.95, zA: -8, zC: -9.25, zB: -12, zK: -10.25, zP: -11.45, zE: -14, zR: -8.4, mezz: true, win: [{ a: 2.26, b: 4.4, l: [[2.26, 2.92, 1], [3.09, 4.4, 2]] }],
    box: { l0: 2.4, l1: 5.95, gl: [3.1, 5.25, 3, 2], sl: [[2.52, 3.06], [5.29, 5.83]], louv: true }, cars: 2 },
};
export const kitW = (B, W, mirror) => { const X = mirror ? (x) => W - x : (x) => x; return { X, bx: (m, a, b, y0, y1, z0, z1, u) => { const p = X(a), q = X(b); B.box(m, Math.min(p, q), Math.max(p, q), y0, y1, Math.min(z0, z1), Math.max(z0, z1), u); } }; };
export const wide = (S) => [[ZF + .8, 4.6], [S.zR, 7.6], [S.zB, 3.35]], low = (S) => [[ZF + .35, 3.05], [S.zR, 6.95], [S.zB, 3.2]];     // garis atap [z, y]
export const at = (P, z) => { const [a, r, b] = P; return z > r[0] ? a[1] + (r[1] - a[1]) * (a[0] - z) / (a[0] - r[0]) : r[1] + (b[1] - r[1]) * (r[0] - z) / (r[0] - b[0]); };
/** Kotak jendela berbingkai abu yang menonjol: bukaan a..b, y0..y1, muka dinding z, tonjolan d */
export const frameBox = (bx, m, a, b, y0, y1, z, d, f) => { bx(m, a, a + f, y0, y1, z, z + d); bx(m, b - f, b, y0, y1, z, z + d); bx(m, a + f, b - f, y1 - f, y1, z, z + d); bx(m, a + f, b - f, y0, y0 + f, z, z + d); };
const slatPanel = (bx, m, back, a, b, y0, y1, z, step = .085) => { bx(back, a, b, y0, y1, z, z + .03); const n = Math.max(3, Math.round((b - a) / step)); for (let i = 0; i < n; i++) { const c = a + (i + .5) * (b - a) / n; bx(m, c - .02, c + .02, y0, y1, z + .03, z + .075); } };
export const bars = (bx, m, [a, b, nx, ny], y0, y1, z) => { const k = .045; bx(m, a, b, y1 - k, y1, z, z + .06); bx(m, a, b, y0, y0 + k, z, z + .06); [a, b - k].forEach((x) => bx(m, x, x + k, y0, y1, z, z + .06)); for (let i = 1; i < nx; i++) { const c = a + (b - a) * i / nx; bx(m, c - .014, c + .014, y0, y1, z + .01, z + .05); } for (let i = 1; i < ny; i++) { const c = y0 + (y1 - y0) * i / ny; bx(m, a, b, c - .014, c + .014, z + .01, z + .05); } };

/** Fasad depan. o: mirror, clear (kaca bening, untuk interior), split (batas angkat atap), side (sisi kanan teras terbuka: Hook) */
export function front(S, o = {}) {
  const g = new THREE.Group(), M = mats(), B = new Bag(o.split), { W } = S, { X, bx } = kitW(B, W, o.mirror), zp = ZF + .07, P = plankD(), y0 = .2, y1 = 2.3, f = .13, xd = W - 1.28;
  // papan kayu lantai bawah dengan jendela berbingkai abu
  let cur = 0; S.win.forEach((w) => { bx(P, cur, w.a, 0, H, ZF, zp); bx(P, w.a, w.b, 0, y0, ZF, zp); bx(P, w.a, w.b, y1, H, ZF, zp); cur = w.b; frameBox(bx, M.grey, Math.max(.1, w.a - f), w.b + f, y0 - f, y1 + f, ZF, .21, f);
    w.l.forEach(([p, q, n], i) => { if (i) bx(M.white, w.l[i - 1][1], p, y0, y1, ZF, ZF + .16); if (!o.clear) bx(M.glass, p, q, y0, y1, ZF + .02, ZF + .04, (x, y) => [(X(x) - p) / (q - p), (y - y0) / (y1 - y0)]); const d = (q - p) / n; for (let k = 0; k < n; k++) bars(bx, M.black, [p + k * d, p + (k + 1) * d, 2, 4], y0, y1, ZF + .04); }); });
  bx(P, cur, xd, 0, H, ZF, zp); bx(M.greyL, 0, W - 1.5, 0, .08, ZF, zp + .03);
  // pintu utama + teras
  const d0 = xd + .08, d1 = d0 + .86; bx(M.white, xd, d0, 0, H, ZF, zp); bx(M.white, d1, W, 0, H, ZF, zp); bx(M.white, d0, d1, 2.2, H, ZF, zp); bx(M.door, d0, d1, .1, 2.2, ZF, ZF + .04, (x, y) => [x, y / 2.2]); [[d0 - .04, d0], [d1, d1 + .04]].forEach(([p, q]) => bx(M.black, p, q, .1, 2.24, ZF, zp + .03)); bx(M.black, d0 - .04, d1 + .04, 2.2, 2.24, ZF, zp + .03);
  [.55, 1.0, 1.45, 1.85].forEach((h) => bx(M.black, d0, d1, h, h + .01, ZF + .04, ZF + .044)); bx(M.black, d0 + .06, d0 + .1, .95, 1.2, ZF + .04, ZF + .09); bx(M.conc, W - 1.55, W, 0, .1, ZF, ZP + .02);
  // portal putih berlengkung dengan alur mendatar
  const t = .18, zi = ZP - t, pl = W - 1.55, cx = W - .775, r = .48, ys = 2.02; bx(M.white, pl, W, 2.86, H + .02, ZF, ZP); bx(M.lamp, cx - .06, cx + .06, 2.845, 2.86, -4.45, -4.33);
  if (!o.side) bx(M.white, W - .08, W, 0, 2.86, ZF, zi); else { bx(M.white, W - .16, W, 0, 2.86, zi - .12, zi); bx(M.white, W - .16, W, 2.45, 2.86, ZF, zi); } bx(M.white, pl, pl + .16, 0, 2.86, zi - .12, zi); bx(M.white, pl, pl + .16, 2.45, 2.86, ZF, zi);
  const ex = (s, d, m, z) => { const q = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 }), m); q.position.z = z; q.castShadow = q.receiveShadow = true; g.add(q); }, arcTo = (p, R, rev) => { for (let i = 0; i <= 24; i++) { const a = rev ? i * Math.PI / 24 : Math.PI - i * Math.PI / 24; p.lineTo(X(cx + Math.cos(a) * R), ys + Math.sin(a) * R); } };
  const w = new THREE.Shape(); w.moveTo(X(pl), 0); w.lineTo(X(cx - r), 0); arcTo(w, r); w.lineTo(X(cx + r), 0); w.lineTo(X(W), 0); w.lineTo(X(W), H + .02); w.lineTo(X(pl), H + .02); w.closePath(); ex(w, t, M.white, zi);
  const tr = new THREE.Shape(); tr.moveTo(X(cx - r - .055), 0); arcTo(tr, r + .055); tr.lineTo(X(cx + r + .055), 0); tr.lineTo(X(cx + r - .02), 0); arcTo(tr, r - .02, true); tr.lineTo(X(cx - r + .02), 0); tr.closePath(); ex(tr, t + .04, M.grey, zi);
  [.72, 1.38, 2.04].forEach((h) => { bx(M.joint, pl, cx - r - .055, h, h + .015, ZP, ZP + .003); bx(M.joint, cx + r + .055, W, h, h + .015, ZP, ZP + .003); });
  // lantai atas: dinding putih, kotak abu berisi kaca dan kisi
  const { l0, l1, gl, sl, louv } = S.box, zu = ZF + .1, u0 = H + .06, u1 = 4.52, e = .12, a0 = u0 + e, a1 = u1 - e, top = at(wide(S), zu); bx(M.white, 0, S.gs, H, 3.25, ZF, zu); bx(M.white, S.gs, gl[0], H, top, ZF, zu); bx(M.white, gl[1], W, H, top, ZF, zu); bx(M.white, gl[0], gl[1], H, a0, ZF, zu); bx(M.white, gl[0], gl[1], a1, top, ZF, zu);
  frameBox(bx, M.grey, l0, l1, u0, u1, zu, .42, e); if (!o.clear) bx(M.glass, gl[0], gl[1], a0, a1, ZF + .03, ZF + .05, (x, y) => [(X(x) - gl[0]) / (gl[1] - gl[0]), .45 + .55 * (y - a0) / (a1 - a0)]); bars(bx, M.black, gl, a0, a1, zu - .02);
  if (!louv) sl.forEach(([p, q]) => slatPanel(bx, M.grey, mats().black, p, q, a0, a1, zu)); else { sl.forEach(([p, q]) => bx(M.grey, p, q, a0, a1, zu, zu + .02)); const n = 38; for (let i = 0; i < n; i++) { const c = l0 + .16 + i * (l1 - l0 - .32) / (n - 1), s = (i % 3) * .07; bx(M.black, c - .017, c + .017, a0 + s, a1 - ((i + 1) % 3) * .07, zu + .27, zu + .31); } [.33, .66, .95].forEach((k) => bx(M.black, l0 + e, l1 - e, a0 + k, a0 + k + .025, zu + .25, zu + .27)); }
  // tembok batas: sirip putih turun ke tanah + bibir rendah di carport
  bx(M.white, 0, .1, 0, H, ZF, -4.2); bx(M.white, 0, .1, 0, .42, -4.2, -2.6); B.flush(g); return g;
}
/** Atap slate + sirip pelana putih, semua bernama "ceil2" (ikut terangkat di maket). */
export function top(S, o = {}) {
  const g = new THREE.Group(), M = mats(), m = bm(), { W, gs } = S, WI = wide(S), LO = low(S), mir = o.mirror, add = (q) => { q.name = "ceil2"; q.castShadow = q.receiveShadow = true; g.add(q); return q; }, mx = (a, b) => mir ? W - (a + b) / 2 : (a + b) / 2;
  const slab = (a, b, P, cut) => {
    const cx = mx(a, b), w = b - a, [e, r] = P, end = [cut, at(P, cut)];
    [[r, e, 1], [r, end, -1]].forEach(([p, q, s]) => { const dz = Math.abs(q[0] - p[0]), dy = p[1] - q[1], L = Math.hypot(dz, dy), ge = new THREE.BoxGeometry(w, .13, L), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 2.6, uv.getY(i) * L / 3.4); const k = add(new THREE.Mesh(ge, m.roof)); k.position.set(cx, (p[1] + q[1]) / 2 + .05, (p[0] + q[0]) / 2); k.rotation.x = s * Math.atan2(dy, dz); });
    const fs = add(new THREE.Mesh(new THREE.BoxGeometry(w, .24, .07), M.white)); fs.position.set(cx, e[1] - .06, e[0]); fs.rotation.x = -.5; const zu = ZF + .1, so = add(new THREE.Mesh(new THREE.BoxGeometry(w, .05, e[0] - zu), M.soffit)); so.position.set(cx, e[1] - .1, (e[0] + zu) / 2);
    for (let i = 0, n = Math.round(w / .32); i < n; i++) { const c = add(new THREE.Mesh(new THREE.BoxGeometry(w / n - .02, .1, .24), m.slate)); c.position.set(cx - w / 2 + (i + .5) * w / n, r[1] + .13, r[0]); }
  };
  slab(.1, gs, LO, S.zB - .05); if (S.zK > S.zB) { slab(gs, XM, WI, S.zB - .05); slab(XM, W - .07, WI, S.zK - .12); }
  const fin = (x0, x1, P, cut, base, up = .3) => { const s = new THREE.Shape(), f = P[0][0] + .12; [[f, base], [f, at(P, f) + up + .12], [S.zR, P[1][1] + up + .12], [cut, at(P, cut) + up], [cut, H]].concat(base < H ? [] : [[f, H]]).forEach(([z, y], i) => i ? s.lineTo(-z, y) : s.moveTo(-z, y)); s.closePath(); const q = add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }), M.white)); q.rotation.y = Q; q.position.x = mir ? W - x1 : x0; };
  fin(0, .1, LO, S.zB, H); fin(gs - .06, gs + .06, WI, S.zB, H); fin(W - .07, W, WI, S.zK, H);
  const bk = (a, b, z, h) => { const q = add(new THREE.Mesh(new THREE.BoxGeometry(b - a, h - H, .12), m.ivory)); q.position.set(mx(a, b), (h + H) / 2, z + .06); }; bk(0, XM, S.zB, 3.4); bk(XM, W, S.zK, at(WI, S.zK));
  { const s = new THREE.Shape(); [[S.zK, H], [S.zK, at(WI, S.zK)], [S.zB, 3.4], [S.zB, H]].forEach(([z, y], i) => i ? s.lineTo(-z, y) : s.moveTo(-z, y)); s.closePath(); const q = add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }), m.ivory)); q.rotation.y = Q; q.position.x = mir ? W - XM - .04 : XM - .04; }      // dinding samping di atas atap dapur
  return g;
}
/** Badan dan halaman belakang; hook = sisi kanan terbuka ke taman samping. */
export function body(S, o = {}) {
  const g = new THREE.Group(), M = mats(), m = bm(), B = new Bag(), { W } = S, { X, bx } = kitW(B, W, o.mirror), pane = paneFn(bx, X, M), I = m.ivory, k = S.zK;
  bx(I, 0, XM, 0, H, S.zB, ZF); bx(I, XM, W, 0, H, k, ZF); pane(3.08, 3.95, .1, 2.2, k, 1, -1); pane(3.97, S.bw || 4.6, .9, 2.2, k, 1, -1); if (S.zE < S.zB - .1) pane(2.26, 2.9, .9, 2.3, S.zB, 1, -1);
  bx(M.conc, XM, W, 0, .06, S.zP, k); bx(m.slate, XM, W, 2.62, 2.72, S.zP, k); bx(M.white, XM, W, 2.6, 2.76, S.zP - .05, S.zP);                      // dapur beratap datar
  if (S.kRight) { bx(M.slat, W - .62, W - .1, .06, .82, S.zP + .1, k - .1); bx(M.white, W - .64, W - .1, .82, .87, S.zP + .1, k - .1); } else { bx(M.slat, W - 1.65, W - .1, .06, .82, k - .52, k); bx(M.white, W - 1.65, W - .1, .82, .87, k - .54, k); }
  bx(m.lawn, S.zE < S.zB - .1 ? .1 : XM + .05, W - .05, 0, .07, S.zE + .1, Math.min(S.zP, S.zB)); if (S.zB < S.zP) bx(m.lawn, XM + .05, W - .05, 0, .07, S.zB, S.zP); else if (S.zP < S.zB) bx(m.lawn, .1, XM, 0, .07, S.zP, S.zB);
  bx(I, 0, W, 0, 2.1, S.zE, S.zE + .1); bx(I, W - .08, W, 0, o.hook ? 2.1 : 2.6, S.zP, k); if (!o.hook) bx(I, W - .08, W, 0, 2.1, S.zE, S.zP); if (S.zE < S.zB) bx(I, 0, .1, 0, 2.1, S.zE, S.zB);
  B.flush(g); wash(g, X(W - 1), 2.55, k - .012, Math.PI, 1.0, 1.5); g.add((S.ext ? S.ext.top : top)(S, o)); return g;
}
/** Sisi samping Hook. Gwen: jendela bawah berkanopi. Angeline: tiga lajur putih + kotak jendela atas. */
export function side(S, o = {}) {
  const s = new THREE.Group(), M = mats(), B = new Bag(o.split), bx = (mt, a, b, y0, y1, z0, z1, u) => B.box(mt, a, b, y0, y1, Math.min(z0, z1), Math.max(z0, z1), u); s.rotation.y = Q; s.position.set(S.W, 0, ZF);     // lokal: x = jarak ke belakang dari dinding depan, z = keluar
  if (!S.mezz) { const [a, b] = SIDEW.gwen; bx(plankD(), 0, a - .12, 0, H, 0, .07); frameBox(bx, M.grey, a - .12, b + .12, .03, 2.47, 0, .2, .12); bx(M.white, a - .15, b + .3, 2.62, 2.74, 0, .7); if (!o.clear) bx(M.glass, a, b, .15, 2.35, .02, .04, (x, y) => [(x - a) / (b - a), (y - .15) / 2.2]); [[a, (a + b) / 2], [(a + b) / 2, b]].forEach(([p, q]) => bars(bx, M.black, [p, q, 2, 4], .15, 2.35, .04)); }
  else { const [a, b] = SIDEW.angeline, L = -5 - S.zK, y0 = 3.24, y1 = 4.36; bx(plankD(), 0, L, 0, H, 0, .07); [3.75, 4.25, 4.75].forEach((x) => bx(M.white, x, x + .17, .12, 2.35, .06, .085)); frameBox(bx, M.grey, a - .55, b + .12, y0 - .12, y1 + .12, 0, .38, .12); slatPanel(bx, M.grey, M.black, a - .43, a - .04, y0, y1, .02); if (!o.clear) bx(M.glass, a, b, y0, y1, .02, .04, (x, y) => [(x - a) / (b - a), .45 + .55 * (y - y0) / (y1 - y0)]); bars(bx, M.black, [a, b, 4, 3], y0, y1, .04); }
  B.flush(s); return s;
}
export const SIDEW = { gwen: [2.86, 4.2], angeline: [3.75, 5.35] };                                // letak jendela samping, diukur dari dinding depan
export function buildMontana(key, o = {}) {
  const S = TYPES[key], g = new THREE.Group(), n = 4, { W } = S, total = n * W, gx = -total / 2, row = new THREE.Group(), M = mats(), m = bm(); row.position.set(gx, 0, -ZF); g.add(row);
  const bays = [], doors = [], cars = [[0xeef0f3, 4.5, 1.4], [0xdfe4ea, 4.5, 1.38], [0x2a3140, 4.5, 1.4], [0xe9e4dc, 4.6, 1.38]];
  for (let i = 0; i < n; i++) { const mirror = o.hook ? i % 2 === 0 : i % 2 === 1, hook = !!o.hook && i === n - 1, u = new THREE.Group(), x = gx + i * W, k = S.cars > 1 ? 1.25 : 1.5; u.position.x = i * W; u.add(front(S, { mirror, side: hook }), body(S, { mirror, hook })); if (hook) u.add(side(S)); row.add(u); bays.push({ x: x + (mirror ? W - k : k), car: cars[i] }); if (!mirror) doors.push({ x: x + W, w: 3 }); else if (!i) doors.push({ x: x + .75, w: 1.5 }); }
  const strip = (gg, dx, gw, z0, z1) => { if (o.hook && dx > gx + total - 1) return; const a = 1.3, w = gw - .04; gg.add(bxm(w, .1, z1 - a, m.lawn, dx, .08, (a + z1) / 2)); if (gw > 2) { gwenPlants(gg, dx, a, 2.8); [-.13, .13].forEach((k) => gg.add(bxm(.25, .42, .5, M.white, dx + k, .3, a + 2.25))); [[-.6, 1.25, 0xf3f0ea], [.55, 1.3, 0xc56aa8]].forEach(([k, z, c]) => shrub(gg, dx + k, a + z, .36, 0x4c7a34, c, 150)); } else { yucca(gg, dx, a + .8, 1.9); broad(gg, [[dx - .4, a + 1.5], [dx, a + 1.6], [dx + .4, a + 1.5]]); shrub(gg, dx - .4, a + .9, .38, 0x4c7a34, 0xf3f0ea, 150); } };
  doors.forEach((d) => { d.garden = strip; }); if (!o.hook) doors.push({ x: gx + total, w: 0, garden: () => {} });
  environment(g, { x0: gx, x1: gx + total, doors, bays, flowers: false, bg: null, lamps: o.hook ? [gx - 1.5] : null }); if (S.cars === 1) g.add(motor(bays[1].x - 1.7 * (o.hook ? -1 : 1), 2.4, 0xb8323a, Q));
  const px = gx + (o.hook ? 2.5 * W - .2 : .62 * W); g.add(person(px, 4.4, 0x6a6258), person(px + .6, 4.6, 0xe9e6e0, 1.65, 0xe9e6e0));
  if (o.hook) cornerGarden(g, gx + total, S.zE - ZF); else leafTree(g, gx + total + 2.6, 3.2, 5.6, 1.5, 0x7aa83e, 600);
  const back = new THREE.Group(); back.name = "latar"; g.add(back); for (let k = 0; k < 13; k++) leafTree(back, -42 + k * 7 + (k % 2) * 1.5, -20 - (k % 3) * 4, 11 + (k % 4) * 1.6, 5.4, k % 3 ? 0x456f2f : 0x54803a, 2000, .085);
  return g;
}
const def = (key, hook) => ({ build: () => buildMontana(key, { hook }), target: hook ? [7.5, 3.2, 0] : [0, 3.4, 0], pos: hook ? [23.5, 3, 23.5] : [-9, 3, 30], rich: true });
export const MONTANA_MODELS = { gwen: def("gwen"), "gwen-hook": def("gwen", true), angeline: def("angeline"), "angeline-hook": def("angeline", true), darlene: def("darlene") };
