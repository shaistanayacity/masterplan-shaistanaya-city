// TAHAP 1: KANAYA (40/90) & JENAYA (38/72) satu lantai, TANAKA (53/90) & NAYAKA (66/91) dua lantai. Tampak luar.
// Denah & ukuran dari brosur pemilik, fasad mengikuti render brosur dan foto unit asli: keramik travertin krem, bingkai putih, kisi mendatar abu tua.
// Koordinat sama dengan js/montana.js: x 0..W, dinding depan lantai bawah z=-5, ke belakang negatif. mirror = rumah pasangan (dua teras berdempetan).
import * as THREE from "./vendor/three.module.js";
import { Bag, mats, leafTree, shrub } from "./arnica-facade.js";
import { bm, bxm } from "./bianca.js";
import { wash } from "./interior-kit.js";
import { environment, motor, person } from "./house3d-more.js";
import { yucca, broad, gwenPlants } from "./newgwen.js";
import { kitW, frameBox, bars, at, body, H, ZF, ZP, XM } from "./montana.js";

const Q = Math.PI / 2; let own = null;
export const tm = () => own || (own = (() => {
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: .8, ...o }), c = document.createElement("canvas"); c.width = c.height = 512; const q = c.getContext("2d"); let sd = 9; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  q.fillStyle = "#d9cdb8"; q.fillRect(0, 0, 512, 512); for (let i = 0; i < 150; i++) { const y = rn() * 512, a = 1 + rn() * 4, f = rn() * 6; q.strokeStyle = rn() < .55 ? `rgba(168,146,114,${.08 + rn() * .2})` : `rgba(246,240,228,${.15 + rn() * .3})`; q.lineWidth = a; q.beginPath(); for (let x = 0; x <= 512; x += 16) q.lineTo(x, y + Math.sin(x / 512 * Math.PI * 2 * (1 + i % 3) + f) * 3); q.stroke(); }
  q.strokeStyle = "rgba(150,134,110,.55)"; q.lineWidth = 1.5; q.strokeRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return { trav: std({ map: t, roughness: .5 }), wall: std({ color: 0xc4bfbd }), dark: std({ color: 0x6b6f72 }), shut: std({ color: 0x33363c, roughness: .6 }), pink: std({ color: 0xb09c97 }), white: std({ color: 0xeeeff0 }), door: std({ color: 0x24262a, roughness: .5 }), clear: std({ color: 0xbfd0d6, roughness: .08, metalness: .2, transparent: true, opacity: .28, depthWrite: false }) };
})());
/** Satu lantai: denah seperti keluarga Gwen (js/montana.js). Dua lantai (two): ukuran di komentar kanan. */
export const T1 = {
  kanaya: { W: 6, gs: 2.0, zA: -8, zC: -9.5, zB: -12.5, zK: -9.5, zP: -11.1, zE: -14.5, zR: -8.6, kRight: true, strip: 1.62, plain: [.2, 1.5], win: [{ a: .2, b: 1.5, l: [[.2, .85, 1], [.85, 1.5, 0]] }, { a: 3.09, b: 4.36, l: [[3.09, 4.36, 2]] }], box: { l0: 2.0, l1: 6, gl: [3.36, 5.86, 3, 2], sl: [[2.14, 3.34]], d: .62, y1: 4.72 } },
  jenaya: { W: 6, gs: 2.75, bw: 4.25, zA: -7.5, zC: -8.75, zB: -11.75, zK: -9.25, zP: -10.15, zE: -11.75, zR: -8.2, strip: .9, win: [{ a: 1.55, b: 3.82, l: [[1.55, 2.2, 0], [2.2, 2.91, 1], [3.09, 3.82, 1]] }], box: { l0: 3.05, l1: 5.55, gl: [3.82, 4.78, 2, 2], sl: [[3.17, 3.8], [4.8, 5.43]], d: .24, y1: 4.5 } },
  tanaka: { two: true, W: 7.5, zB: -8, zE: -11.75, xs: 1.15, xm: 4.15, xb: 5.5, zH: -6.95, zUB: -8, wc: 1.15, trav: 2.86, gw: [3.02, 3.7], door: [4.32, 5.12], dgl: [[5.14, 5.82, 1]], can: 4.1, garden: 2, up: { corner: [1.15, 1.74], l: [[1.74, 2.98, 2], [4.54, 5.86, 2]], shut: [3.0, 4.52], panel: [5.9, 7.38] } },
  nayaka: { two: true, W: 7, zB: -8, zE: -12.5, xs: 1.15, xm: 4, xb: 5.4, zH: -7, zUB: -8.75, wc: 1.5, bed: [4, -10.5], trav: 3.95, gw: [2.28, 2.96], door: [5.42, 6.24], dgl: [[4.08, 4.74, 1], [4.74, 5.4, 1]], can: 3.95, garden: 1.5, up: { corner: [1.15, 1.74], l: [[1.74, 2.36, 1]], shut: [2.38, 3.98], balcony: [4, 7], slide: [[4.14, 4.78, 1], [4.78, 5.5, 0], [5.5, 6.22, 0], [6.22, 6.86, 1]] } },
};
export const Y2 = 3.25, YC2 = 6.1, ZU = -4, WY = [3.46, 5.72];                                       // lantai atas, plafon atas, muka lantai atas, tinggi jendela atas
const shut = (bx, m, a, b, y0, y1, z) => { bx(m.dark, a, b, y0, y1, z, z + .02); const n = Math.round((y1 - y0) / .075); for (let i = 0; i < n; i++) { const y = y0 + (i + .5) * (y1 - y0) / n; bx(m.shut, a, b, y - .026, y + .026, z + .02, z + .055); } };
const leaf = (bx, X, M, o, [p, q, n], y0, y1, z) => { if (!o.clear) bx(M.glass, p, q, y0, y1, z - .02, z, (x, y) => [(X(x) - p) / (q - p), (y - y0) / (y1 - y0)]); if (!n) return bars(bx, M.black, [p, q, 1, 1], y0, y1, z); const d = (q - p) / n; for (let k = 0; k < n; k++) bars(bx, M.black, [p + k * d, p + (k + 1) * d, 2, 4], y0, y1, z); };
const blackDoor = (bx, M, m, a, b, z) => { bx(M.black, a, b, .1, 2.24, z, z + .03); bx(m.door, a + .05, b - .05, .1, 2.2, z + .03, z + .05); const c = (a + b) / 2, w = (b - a) * .26; bx(M.glass, c - w, c + w, 1.55, 2.02, z + .05, z + .058, () => [.62, .8]); bx(M.black, c - .012, c + .012, 1.55, 2.02, z + .058, z + .065); bx(M.black, c - w, c + w, 1.775, 1.795, z + .058, z + .065); [[.3, .7], [.82, 1.4]].forEach(([p, q]) => frameBox(bx, M.black, a + .13, b - .13, p, q, z + .05, .008, .02)); bx(M.white, a + .09, a + .115, .95, 1.4, z + .06, z + .1); };

/** Fasad satu lantai. o: mirror, clear, split */
export function front1(S, o = {}) {
  const g = new THREE.Group(), M = mats(), m = tm(), B = new Bag(o.split), { W } = S, { X, bx } = kitW(B, W, o.mirror), zp = ZF + .06, y0 = .2, y1 = 2.3, xd = W - 1.28, f = .12, wm = (a) => a < S.strip - .01 ? (S.plain ? m.wall : m.dark) : m.trav;
  const cuts = [0, S.strip, xd]; S.win.forEach((w) => cuts.push(w.a, w.b)); cuts.sort((a, b) => a - b); for (let i = 0; i < cuts.length - 1; i++) { const [a, b] = [cuts[i], cuts[i + 1]], w = S.win.find((q) => a >= q.a - .001 && b <= q.b + .001), mt = wm(a), zz = mt === m.trav ? zp : ZF + .02; if (!w) bx(mt, a, b, 0, H, ZF, zz); else { bx(mt, a, b, 0, y0, ZF, zz); bx(mt, a, b, y1, H, ZF, zz); } }
  S.win.forEach((w) => { if (!(S.plain && w.a === S.plain[0])) frameBox(bx, m.white, w.a - f, w.b + f, y0 - f, y1 + f, ZF, .24, f); w.l.forEach((l, i) => { if (i && l[0] - w.l[i - 1][1] > .05) bx(m.white, w.l[i - 1][1], l[0], y0, y1, ZF, ZF + .2); leaf(bx, X, M, o, l, y0, y1, ZF + .04); }); });
  // pintu hitam, teras berbingkai putih
  const d0 = xd + .08, d1 = d0 + .86, pl = W - 1.5; bx(m.wall, xd, d0, 0, H, ZF, zp); bx(m.wall, d1, W, 0, H, ZF, zp); bx(m.wall, d0, d1, 2.2, H, ZF, zp); blackDoor(bx, M, m, d0, d1, ZF + .03); bx(M.conc, pl, W, 0, .1, ZF, ZP); bx(m.white, pl - .02, W, 2.74, 2.92, ZF, ZP); bx(m.white, pl - .02, pl + .13, 0, 2.74, ZP - .15, ZP); bx(m.white, W - .1, W, 0, 2.74, ZF, ZP); bx(M.lamp, W - .85, W - .73, 2.725, 2.74, -4.4, -4.28);
  if (S.plain) bx(m.white, 0, S.gs + .12, 2.72, 2.86, ZF, ZF + .5);                                 // kanopi tipis di atas jendela kamar (Kanaya)
  // lantai atas: dinding abu muda, kotak putih berisi kaca dan kisi mendatar
  const { l0, l1, gl, sl, d, y1: u1 } = S.box, zu = ZF + .08, e = .13, u0 = 3.02, a0 = 3.18, a1 = 4.4, WI = wide1(S), t = at(WI, zu); bx(m.wall, 0, S.gs, H, 3.5, ZF, zu); bx(m.wall, S.gs, gl[0], H, t, ZF, zu); bx(m.wall, gl[1], W, H, t, ZF, zu); bx(m.wall, gl[0], gl[1], H, a0, ZF, zu); bx(m.wall, gl[0], gl[1], a1, t, ZF, zu);
  frameBox(bx, m.white, l0, l1, u0, u1, zu, d, e); if (!o.clear) bx(M.glass, gl[0], gl[1], a0, a1, ZF + .03, ZF + .05, (x, y) => [(X(x) - gl[0]) / (gl[1] - gl[0]), .45 + .55 * (y - a0) / (a1 - a0)]); bars(bx, M.black, gl, a0, a1, zu - .02); sl.forEach(([p, q]) => shut(bx, m, p, q, a0, a1, zu));
  bx(m.white, 0, .1, 0, H + .1, ZF, -4.1); bx(m.white, 0, .1, 0, .5, -4.1, -1.9); B.flush(g); return g;
}
const wide1 = (S) => [[ZF + .62, 4.85], [S.zR, 6.95], [S.zB, 3.7]], low1 = (S) => [[ZF + .5, 3.3], [S.zR, 5.7], [S.zB, 3.35]];
/** Kepingan atap slate dua bidang + lis putih + bubungan. */
function roofSlab(add, a, b, P, cut, mx, zu) {
  const M = mats(), m = bm(), cx = mx(a, b), w = b - a, [e, r] = P, end = [cut, at(P, cut)]; [[r, e, 1], [r, end, -1]].forEach(([p, q, s]) => { const dz = Math.abs(q[0] - p[0]), dy = p[1] - q[1], L = Math.hypot(dz, dy), ge = new THREE.BoxGeometry(w, .13, L), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 2.6, uv.getY(i) * L / 3.4); const k = add(new THREE.Mesh(ge, m.roof)); k.position.set(cx, (p[1] + q[1]) / 2 + .05, (p[0] + q[0]) / 2); k.rotation.x = s * Math.atan2(dy, dz); });
  const fs = add(new THREE.Mesh(new THREE.BoxGeometry(w, .22, .07), tm().white)); fs.position.set(cx, e[1] - .06, e[0]); fs.rotation.x = -.45; const so = add(new THREE.Mesh(new THREE.BoxGeometry(w, .05, e[0] - zu), M.soffit)); so.position.set(cx, e[1] - .1, (e[0] + zu) / 2); for (let i = 0, n = Math.round(w / .32); i < n; i++) { const c = add(new THREE.Mesh(new THREE.BoxGeometry(w / n - .02, .1, .24), m.slate)); c.position.set(cx - w / 2 + (i + .5) * w / n, r[1] + .13, r[0]); }
}
const profile = (add, pts, x0, x1, mt, W, mir) => { const s = new THREE.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(-z, y) : s.moveTo(-z, y)); s.closePath(); const q = add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }), mt)); q.rotation.y = Q; q.position.x = mir ? W - x1 : x0; };
const roofKit = (S, o) => { const g = new THREE.Group(); return { g, add: (q) => { q.name = "ceil2"; q.castShadow = q.receiveShadow = true; g.add(q); return q; }, mx: (a, b) => o.mirror ? S.W - (a + b) / 2 : (a + b) / 2 }; };
/** Atap satu lantai: bagian tinggi menjorok di atas bagian rendah, sirip putih di batas rumah. */
export function top1(S, o = {}) {
  const { g, add, mx } = roofKit(S, o), m = tm(), { W, gs } = S, WI = wide1(S), LO = low1(S), mir = o.mirror, zu = ZF + .08, wbox = (a, b, y0, y1, z) => { const q = add(new THREE.Mesh(new THREE.BoxGeometry(b - a, y1 - y0, .12), m.wall)); q.position.set(mx(a, b), (y0 + y1) / 2, z + .06); };
  roofSlab(add, .1, gs + .05, LO, S.zB - .1, mx, zu); if (S.zK > S.zB) { roofSlab(add, gs - .32, XM, WI, S.zB - .1, mx, zu); roofSlab(add, XM, W - .06, WI, S.zK - .15, mx, zu); }
  profile(add, [[zu, H], [zu, at(WI, zu) - .06], [S.zR, WI[1][1] - .06], [S.zB, at(WI, S.zB) - .06], [S.zB, H]], gs, gs + .1, m.wall, W, mir);
  const fin = (x0, x1, P, cut) => profile(add, [[P[0][0] + .1, P[0][1] - .35], [P[0][0] + .1, P[0][1] + .3], [S.zR, P[1][1] + .38], [cut, at(P, cut) + .28], [cut, H], [ZF, H], [ZF, P[0][1] - .35]], x0, x1, m.white, W, mir); fin(0, .1, LO, S.zB); fin(W - .06, W, WI, S.zK);
  wbox(0, gs, H, 3.4, S.zB); wbox(gs, XM, H, 3.7, S.zB); wbox(XM, W, H, at(WI, S.zK), S.zK); profile(add, [[S.zK, H], [S.zK, at(WI, S.zK) - .06], [S.zB, 3.64], [S.zB, H]], XM - .04, XM + .04, m.wall, W, mir); return g;
}
/** Fasad dua lantai: lantai atas menjorok 1 m, jendela sudut kaca, kisi mendatar abu tua. */
export function front2(S, o = {}) {
  const g = new THREE.Group(), M = mats(), m = tm(), B = new Bag(o.split), { W, xs, up } = S, { X, bx } = kitW(B, W, o.mirror), zp = ZF + .06, [a, b] = S.gw, [d0, d1] = S.door, y0 = .2, y1 = 2.3, dl = S.dgl, e0 = Math.min(d0, dl[0][0]), e1 = Math.max(d1, dl[dl.length - 1][1]), [u0, u1] = WY;
  const seg = (p, q, k0 = 0, k1 = 2.95) => { if (p < S.trav) bx(m.trav, p, Math.min(q, S.trav), k0, k1, ZF, zp); if (q > S.trav) bx(m.wall, Math.max(p, S.trav), q, k0, k1, ZF, zp - .03); }; seg(0, a); seg(a, b, 0, y0); seg(a, b, y1); seg(b, e0); seg(e0, e1, 2.24); seg(e1, W); frameBox(bx, m.white, a - .13, b + .13, y0 - .13, y1 + .13, ZF, .24, .13); leaf(bx, X, M, o, [a, b, 1], y0, y1, ZF + .04);
  blackDoor(bx, M, m, d0, d1, ZF + .03); dl.forEach((l) => leaf(bx, X, M, o, l, .1, 2.24, ZF + .04)); bx(M.conc, S.can + .05, W, 0, .1, ZF, ZU); bx(m.white, S.can, W, 2.46, 2.6, ZF, ZF + .95); bx(m.white, W - .1, W, 0, 2.95, ZF, ZU); bx(M.lamp, W - 1.4, W - 1.28, 2.445, 2.46, -4.5, -4.38);
  // pelat menjorok + lis putih
  const zw = ZU + .06, r = up.balcony ? up.balcony[0] : W; bx(m.dark, xs, W, 2.95, 3.235, ZF, ZU - .06); bx(m.dark, xs, W, 2.95, 3.28, ZU - .06, ZU + .02); bx(M.soffit, xs, W, 2.93, 2.95, ZF, ZU + .02); [[3.28, 3.4], [5.78, 5.9]].forEach(([p, q]) => { bx(m.white, xs, r, p, q, ZU, ZU + .22); bx(m.white, xs - .12, xs, p, q, ZF, ZU + .22); });
  // dinding atas
  const top = at(roof2(S), zw), ops = [up.corner, ...up.l, ...(up.slide || [])].map((q) => [q[0], q[1]]).sort((p, q) => p[0] - q[0]); let c = xs; const lo = (q) => up.balcony && q[0] >= up.balcony[0] ? 3.3 : u0; ops.forEach((q) => { bx(m.wall, c, q[0], 3.28, top, ZU - .06, zw); bx(m.wall, q[0], q[1], 3.28, lo(q), ZU - .06, zw); bx(m.wall, q[0], q[1], u1, top, ZU - .06, zw); c = q[1]; }); bx(m.wall, c, W, 3.28, top, ZU - .06, zw);
  leaf(bx, X, M, o, [...up.corner, 0], u0, u1, zw - .03); if (!o.clear) bx(m.clear, xs, xs + .02, u0, u1, ZF, ZU); bx(M.black, xs, xs + .04, u0, u0 + .04, ZF, ZU); bx(M.black, xs, xs + .04, u1 - .04, u1, ZF, ZU); bx(m.wall, xs, xs + .1, 3.28, u0, ZF, ZU); bx(m.wall, xs, xs + .1, u1, 6.2, ZF, ZU); up.l.forEach((l) => leaf(bx, X, M, o, l, u0, u1, zw - .03)); shut(bx, m, up.shut[0], up.shut[1], 3.4, 5.78, zw);
  if (up.panel) { const [p, q] = up.panel; bx(m.pink, p, q, 3.4, 5.78, zw, zw + .03); const n = [p + (q - p) / 2]; n.forEach((x) => bx(M.black, x - .012, x + .012, 3.4, 5.78, zw + .03, zw + .035)); [1, 2].forEach((i) => { const y = 3.4 + 2.38 * i / 3; bx(M.black, p, q, y - .012, y + .012, zw + .03, zw + .035); }); bx(m.white, W - .1, W, 3.28, 5.9, ZU - .06, ZU + .22); }
  if (up.balcony) { const [p, q] = up.balcony, z1 = ZU + .52; frameBox(bx, m.white, p, q, 3.14, 5.98, ZU, .55, .14); up.slide.forEach((l) => leaf(bx, X, M, o, l, 3.3, u1, zw - .03)); bx(m.clear, p + .14, q - .14, 3.36, 4.2, z1 - .1, z1 - .085); bx(M.black, p + .14, q - .14, 4.2, 4.24, z1 - .115, z1 - .07); [p + .5, (p + q) / 2, q - .5].forEach((x) => bx(bm().steel, x - .015, x + .015, 3.28, 4.2, z1 - .13, z1 - .1)); }
  // bagian tangga di kiri: jendela celah tinggi, pilar putih batas rumah
  bx(m.wall, 0, .42, 2.95, 6.3, ZF, ZF + .05); bx(m.wall, .8, xs, 2.95, 6.3, ZF, ZF + .05); bx(m.wall, .42, .8, 2.95, 3.5, ZF, ZF + .05); bx(m.wall, .42, .8, 5.65, 6.3, ZF, ZF + .05); leaf(bx, X, M, o, [.42, .8, 0], 3.5, 5.65, ZF + .03); bx(m.white, 0, xs, 5.78, 5.9, ZF, ZF + .3);
  bx(m.white, 0, .1, 0, 5.9, ZF, -4.15); bx(m.white, 0, .1, 0, .5, -4.15, -1.7); B.flush(g); return g;
}
const roof2 = (S) => [[ZU + .5, 6.38], [(ZU + S.zUB) / 2, 7.95], [S.zUB - .3, 6.3]];
export function top2(S, o = {}) {
  const { g, add, mx } = roofKit(S, o), m = tm(), { W, xs } = S, P = roof2(S), mir = o.mirror, z0 = ZU + .02, zb = S.zUB, pr = [[z0, 6.1], [z0, at(P, z0) - .06], [P[1][0], P[1][1] - .06], [zb, at(P, zb) - .06], [zb, 6.1]];
  roofSlab(add, xs - .3, W - .06, P, zb - .3, mx, z0); profile(add, pr, xs, xs + .1, m.wall, W, mir); profile(add, [[z0 + .3, 6.1], [z0 + .3, at(P, z0 + .3) + .3], [P[1][0], P[1][1] + .38], [zb, at(P, zb) + .28], [zb, 6.1]], W - .06, W, m.white, W, mir);
  const f = add(new THREE.Mesh(new THREE.BoxGeometry(xs, .14, ZF - S.zB + .05), m.wall)); f.position.set(mx(0, xs), 6.27, (ZF + S.zB) / 2); return g;
}
export function body2(S, o = {}) {
  const g = new THREE.Group(), M = mats(), m = tm(), B = new Bag(), { W, zB, zE, xs, zUB } = S, { X, bx } = kitW(B, W, o.mirror), I = m.wall, pn = (p, q, y0, y1, z) => { bx(M.glass, p, q, y0, y1, z - .02, z, (x, y) => [(X(x) - p) / (q - p), (y - y0) / (y1 - y0)]); frameBox(bx, M.black, p, q, y0, y1, z - .06, .05, .05); };
  bx(I, 0, W, 0, 3.28, zB, ZF); bx(I, 0, xs, 3.28, 6.2, zB, ZF); bx(I, xs, W, 3.28, 6.12, zB, ZU - .06);
  if (S.bed) { const [x, z] = S.bed; bx(I, 0, x, 0, 3.05, z, zB); bx(m.dark, 0, x + .1, 3.05, 3.16, z - .15, zB); bx(I, 4, W, 3.28, 6.12, zUB, zB); bx(m.dark, x, W, 2.62, 2.74, zB - 1.05, zB); pn(.3, 1.5, .9, 2.2, z); pn(4.12, 4.95, .1, 2.2, zB); bx(M.slat, 5.3, W - .1, .06, .82, zB - .52, zB); bx(m.white, 5.3, W - .1, .82, .87, zB - .54, zB); bx(M.conc, x, W, 0, .06, zB - 1.05, zB); pn(2.6, 3.9, 4.1, 5.5, zB); pn(4.4, 5.2, 4.2, 5.5, zUB); }
  else { pn(1.24, 2.02, .1, 2.2, zB); bx(M.conc, 1.1, 2.2, 0, .1, zB - .95, zB); bx(m.white, 1.1, 2.2, 2.5, 2.6, zB - .8, zB); pn(3.4, 4.25, 4.1, 5.5, zB); }
  pn(W - 1.1, W - .6, 5.0, 5.5, zUB); const zb = S.bed ? S.bed[1] : zB; bx(bm().lawn, .1, W - .1, 0, .06, zE + .1, zb); if (S.bed) bx(bm().lawn, S.bed[0], W - .1, 0, .06, zb, zB - 1.05); bx(I, 0, W, 0, 2.1, zE, zE + .1); bx(I, 0, .08, 0, 2.1, zE, zb); bx(I, W - .08, W, 0, 2.1, zE, zB); B.flush(g); wash(g, X(W - 1), 2.55, zB - .012, Math.PI, 1, 1.5); g.add(top2(S, o)); return g;
}
Object.values(T1).forEach((S) => { S.ext = S.two ? { facade: front2, top: top2 } : { facade: front1, top: top1 }; });
export function buildT1(key) {
  const S = T1[key], g = new THREE.Group(), { W } = S, n = 4, total = n * W, gx = -total / 2, row = new THREE.Group(), M = mats(), m = bm(); row.position.set(gx, 0, -ZF); g.add(row); const gw = S.garden || 1.5, bays = [], doors = [], cars = [[0xeef0f3, 4.5, 1.4], [0xc98a2e, 4.1, 1.38], [0xdfe4ea, 4.4, 1.38], [0xb02a30, 4.2, 1.38]];
  for (let i = 0; i < n; i++) { const mirror = i % 2 === 1, u = new THREE.Group(), x = gx + i * W, k = S.two ? 1.6 : 1.5; u.position.x = i * W; u.add(S.ext.facade(S, { mirror }), S.two ? body2(S, { mirror }) : body(S, { mirror })); row.add(u); bays.push({ x: x + (mirror ? W - k : k), car: cars[i] }); if (!mirror) doors.push({ x: x + W, w: gw * 2 }); else if (!i) doors.push({ x, w: gw }); }
  const strip = (gg, dx, w0, z0, z1) => { const a = 1.3; gg.add(bxm(w0 - .04, .1, z1 - a, m.lawn, dx, .08, (a + z1) / 2)); [-1, 1].forEach((s) => gg.add(bxm(.09, .34, z1 - a - .3, tm().white, dx + s * (w0 / 2 - .04), .17, (a + z1) / 2 - .15))); gwenPlants(gg, dx, a, 2.8); [-.13, .13].forEach((k) => gg.add(bxm(.25, .62, .6, tm().white, dx + k, .32, a + 2.5))); [[-.7, 1.25, 0xd06aa0], [.6, 1.3, 0xc56aa8]].forEach(([k, z, c]) => shrub(gg, dx + k, a + z, .38, 0x4c7a34, c, 160)); };
  doors.forEach((d) => { d.garden = strip; }); doors.push({ x: gx + total, w: 0, garden: () => {} }); environment(g, { x0: gx, x1: gx + total, doors, bays, flowers: false, bg: null }); if (!S.two) g.add(motor(bays[1].x - 1.7, 2.4, 0x3f7d45, Q));
  const px = gx + .56 * W; g.add(person(px, 4.4, 0xc9d3e0), person(px + .6, 4.6, 0xe9e6e0, 1.65, 0x2a2d3a)); leafTree(g, gx + total + 2.6, 3.2, 5.6, 1.5, 0x7aa83e, 600);
  const back = new THREE.Group(); back.name = "latar"; g.add(back); for (let k = 0; k < 13; k++) leafTree(back, -42 + k * 7 + (k % 2) * 1.5, -20 - (k % 3) * 4, 11 + (k % 4) * 1.6, 5.4, k % 3 ? 0x456f2f : 0x54803a, 2000, .085); return g;
}
Object.keys(T1).forEach((k) => { T1[k].ext.row = () => buildT1(k); });
const def = (k) => ({ build: () => buildT1(k), target: [0, T1[k].two ? 3.8 : 3.2, 0], pos: T1[k].two ? [-10, 3.2, 34] : [-9, 3, 30], rich: true });
export const T1_MODELS = { kanaya: def("kanaya"), jenaya: def("jenaya"), tanaka: def("tanaka"), nayaka: def("nayaka") };
