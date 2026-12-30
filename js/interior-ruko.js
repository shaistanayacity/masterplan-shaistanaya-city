// Interior 3D RUKO (5 x 12 m, 2 lantai). Denah & ukuran dari pemilik data; isi toko (lt.1) dan kantor (lt.2) hanya contoh penataan.
// Koordinat sama dengan js/ruko.js. Tangga di kanan belakang: naik ke kanan, berputar, lalu naik ke kiri sampai lantai 2.
import * as THREE from "./vendor/three.module.js";
import * as K from "./interior-kit.js";
import { Bag, mats, shrub } from "./arnica-facade.js";
import { broad } from "./newgwen.js";
import { rukoFront, rukoTop, rukoStock, rukoLights, buildRuko, SIGNS, RH as H, RY as Y2, RC as YC, RF as ZF, RB as ZB, RE as ZE } from "./ruko.js";
import { car } from "./house3d-more.js";
import { bath } from "./interior-bianca.js";
import { mountWith, M, box, plane, wallWithOpenings, ac } from "./interior-newgwen.js";

const Q = Math.PI / 2, EXT_X = 300, E = 4.9, W0 = .1, wallM = () => K.mat(0xf2ebdf, .95), blk = () => K.mat(0x1d1c1c, .4, { metalness: .5 });
const NR = 19, R = Y2 / NR, X0 = 2.9, XT = 3.95, ZI = -9.03;                                         // 4 anak lurus + 5 anak putar + 9 anak lurus
function stairs(g, up) {
  const ter = K.oak(), wh = K.mat(0xe4ddd1, .85), b = blk(), run = (XT - X0) / 4, step = (a, c, z0, z1, n) => { K.bx(g, c - a, .17, z1 - z0, wh, (a + c) / 2, R * n - .105, (z0 + z1) / 2); K.bx(g, c - a + .02, .02, z1 - z0, ter, (a + c) / 2, R * n - .01, (z0 + z1) / 2); };
  for (let i = 0; i < 4; i++) step(X0 + i * run, X0 + (i + 1) * run, ZB + .02, ZI - .02, i + 1);
  const edge = (a) => { const c = Math.cos(a), s = Math.sin(a), t = Math.min(c > 1e-6 ? (E - XT) / c : 1e9, Math.abs(s) > 1e-6 ? (s < 0 ? (ZB + .02 - ZI) / s : .93 / s) : 1e9); return [XT + c * t, ZI + s * t]; }, corners = [[-Math.atan2(.95, E - XT), [E, ZB + .02]], [Math.atan2(.93, E - XT), [E, ZI + .93]]];
  for (let i = 0; i < 5; i++) { const a0 = -Q + i * Math.PI / 5, a1 = a0 + Math.PI / 5, pts = [[XT, ZI], edge(a0), ...corners.filter(([a]) => a > a0 + .001 && a < a1 - .001).map(([, p]) => p), edge(a1)], s = new THREE.Shape(); pts.forEach(([x, z], k) => k ? s.lineTo(x, -z) : s.moveTo(x, -z)); [[.17, wh, .02], [.02, ter, 0]].forEach(([d, m, o]) => { const q = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), m); q.rotation.x = -Q; q.position.y = R * (5 + i) - o - d; g.add(q); }); }
  const r2 = (XT - 1.6) / 9; for (let j = 0; j < 9; j++) step(XT - (j + 1) * r2, XT - j * r2, ZI + .02, ZI + .93, 10 + j);
  // pagar: sisi luar anak tangga atas, dan tepi lubang di lantai 2
  const y = (x) => R * 10 + (XT - x) / r2 * R; for (let x = XT; x > 1.62; x -= .16) K.rod(g, [x, y(x) - .05, ZI + .92], [x, y(x) + .88, ZI + .92], .007, b); K.rod(g, [XT, y(XT) + .88, ZI + .92], [1.6, y(1.6) + .88, ZI + .92], .016, b); K.rod(g, [E, y(XT) + .75, ZI + .92], [XT, y(XT) + .88, ZI + .92], .016, b);
  const rail = (a, c) => { const n = Math.round(Math.hypot(c[0] - a[0], c[1] - a[1]) / .12); for (let i = 0; i <= n; i++) { const x = a[0] + (c[0] - a[0]) * i / n, z = a[1] + (c[1] - a[1]) * i / n; K.rod(up, [x, Y2, z], [x, Y2 + .95, z], .007, b); } K.rod(up, [a[0], Y2 + .95, a[1]], [c[0], Y2 + .95, c[1]], .015, b); }; rail([1.62, -8.04], [E, -8.04]); rail([1.56, ZB + .1], [1.56, ZI]);
}
function office(up) {                                                                            // contoh kantor/ruang baca lantai 2
  const sofa = (x, z, ry) => K.sofa(up, x, Y2, z, ry, 1.5, 0x8f8a82); K.rug(up, 2.5, Y2, -1.55, 2.6, 1.7); sofa(1.0, -1.5, Q); K.coffee(up, 2.2, Y2 + .012, -1.5); K.armChair(up, 3.5, Y2, -1.05, -Q * .9, 0xb9733f); K.armChair(up, 3.5, Y2, -2.0, -Q * 1.1, 0xb9733f);
  const m = K.walnut(), x = 2.95, z = -5.3; K.contact(up, x, Y2, z, 1.0, 2.3); K.bx(up, 1.0, .045, 2.3, m, x, Y2 + .74, z, { h: true }); [-.95, .95].forEach((d) => K.bx(up, .8, .72, .06, blk(), x, Y2 + .36, z + d)); [-.65, .1, .8].forEach((d) => { K.armChair(up, x - .78, Y2, z + d - .1, Q, 0xd8d0c2); K.armChair(up, x + .78, Y2, z + d - .1, -Q, 0xd8d0c2); }); K.vase(up, x, Y2 + .765, z + .5, .2, 0xe9e1d3); K.leaves(up, x, Y2 + .94, z + .5, .34, 0x5d6b3a, 9); [-.45, .3].forEach((d) => { K.bx(up, .3, .012, .22, K.mat(0x2a2b2e, .4), x - .2, Y2 + .77, z + d - .1); K.bx(up, .012, .2, .3, K.mat(0x2a2b2e, .4), x - .03, Y2 + .87, z + d - .1, { rz: -.2 }); });
  K.tv(up, E - .03, Y2 + 1.6, -5.3, -Q, 1.5); K.vase(up, .45, Y2, -.75, .36, 0x4a423c); K.leaves(up, .45, Y2 + .3, -.75, 1.2, 0x47583a, 14); K.vase(up, 4.5, Y2, -7.6, .34, 0x4a423c); K.leaves(up, 4.5, Y2 + .3, -7.6, 1.1, 0x47583a, 12); K.art(up, "dark", 1.1, 1.1, E - .025, Y2 + 1.75, -1.7, -Q); K.wash(up, E - .012, YC - 1.6, -1.7, -Q, 1.7, 1.7); K.wash(up, W0 + .4, YC - 1.2, -5.3, Q, 2.6, 1.6);
}
export function build() {
  const g = new THREE.Group(), wall = wallM(), b = blk(), wo = (p, ax, f, a, c, h, ops, y0 = 0, t = .12) => wallWithOpenings(p, wall, ax, f, a, c, h, ops, y0, t), up = new THREE.Group(), fx = new THREE.Group(); up.name = fx.name = "upper"; g.add(up, fx);
  const gp = (w, d, x, z, mt, y) => { const p = plane(w, d, mt, x, y, z); p.rotation.x = -Q; g.add(p); return p; }; gp(70, 40, 2.5, -20, M(0x7da653, 1), -.01); const pv = gp(60, 9, 2.5, 4.5, K.tilePlain(0x9ea1a8, 0x7f8289, .9), -.004), u = pv.geometry.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * 120, u.getY(i) * 18); gp(60, 8, 2.5, 13, M(0x55575c, 1), -.005); gp(60, 20, 2.5, 27, M(0x7da653, 1), -.008);
  const fl = K.tilePlain(0xc6bcae, 0xa79c8d, .25); K.floorPl(g, W0, E, ZB, ZF, .02, fl); K.floorPl(up, W0, E, ZI + .93, -.18, Y2, fl); K.floorPl(up, W0, 1.6, ZB, ZI + .93, Y2, fl);
  // pelat lantai 2 berlubang untuk tangga
  up.add(box(4.8, .4, 7.86, wall, 2.5, Y2 - .205, (ZI + .93 - .18) / 2), box(1.5, .4, 1.9, wall, .85, Y2 - .205, -9.05));
  // dinding
  g.add(box(.1, H + .44, 9, wall, .05, (H + .44) / 2, -5.5), box(.1, H + .44, 9, wall, 4.95, (H + .44) / 2, -5.5)); wo(g, "x", ZB, 0, 5, Y2, [[1.62, 2.48, 2.2]]); wo(g, "z", 1.5, ZE, ZB, 2.8, [[-10.95, -10.2, 2.1]], 0, .1); g.add(box(.1, 2.8, 2, wall, .05, 1.4, -11), box(1.5, 2.8, .1, wall, .75, 1.4, ZE)); g.add(box(1.5, .1, 2, wall, .75, 2.85, -11));
  up.add(box(.1, YC - Y2, 9.82, wall, .05, (YC + Y2) / 2, -5.09), box(.1, YC - Y2, 9.82, wall, 4.95, (YC + Y2) / 2, -5.09)); wo(up, "x", ZB, 0, 5, YC, [[.3, 1.1, Y2 + 2.1], [2.6, 4.4, Y2 + 2.6, Y2 + 1.0]], Y2); up.add(box(.1, 2.95, 2, wall, .05, Y2 + 1.475, -11), box(.1, 2.95, 2, wall, 1.5, Y2 + 1.475, -11), box(1.5, 2.95, .1, wall, .75, Y2 + 1.475, ZE)); { const c = box(1.5, .05, 2, wall, .75, Y2 + 2.95, -11); c.name = "ceil2"; up.add(c); }
  // kulit luar abu kecokelatan (terlihat di maket)
  { const T = K.mat(0x7f7670, .8), sk = (p, x, h, y0, z0, z1) => p.add(box(.012, h, z1 - z0, T, x, y0 + h / 2, (z0 + z1) / 2)); [-.007, 5.007].forEach((x) => { sk(g, x, Y2, 0, ZB, ZF); sk(g, x, 2.4, 0, ZE, ZB); sk(up, x, YC - Y2, Y2, ZB, -.18); }); sk(up, -.007, 2.95, Y2, ZE, ZB); g.add(box(5.03, 2.4, .012, T, 2.5, 1.2, ZE - .057)); }
  const fr = (p, x, y, z, w, h, ax) => { const q = K.grp(p, x, y, z, ax ? Q : 0); [-1, 1].forEach((s) => K.bx(q, .05, h, .16, b, s * (w / 2 - .025), h / 2, 0)); K.bx(q, w, .05, .16, b, 0, h - .025, 0); }; fr(g, 2.05, 0, ZB, .86, 2.2); fr(g, 1.5, 0, -10.575, .75, 2.1, 1); fr(up, .7, Y2, ZB, .8, 2.1); K.glassWin(up, 3.5, Y2 + 1.0, ZB, 1.8, 1.6, 0, 3, true);
  // pintu ganda kaca depan, terbuka ke dalam
  K.pintuKeluar(g, 2.5, ZF - .04, 1.45);
  [[1.74, 1], [3.26, -1]].forEach(([x, s]) => { const q = K.grp(g, x, .1, ZF - .04, s * 1.35); [0, .74].forEach((d) => K.bx(q, .06, 2.18, .04, b, s * (d + .03), 1.09, 0)); [.03, 2.15].forEach((y) => K.bx(q, .8, .06, .04, b, s * .4, y, 0)); K.bx(q, .025, .6, .05, K.mat(0xd8d8d8, .3, { metalness: .8 }), s * .68, 1.1, .05); const p = K.clearGlass(q, s * .4, 1.09, 0, .7, 2.1); p.rotation.y = 0; });
  const B = new Bag(); rukoStock(B, "book"); const tmp = new THREE.Group(); B.flush(tmp); tmp.children.slice().forEach((q) => { const src = q.geometry, pos = src.attributes.position, uv = src.attributes.uv, hi = { p: [], u: [] }, lo = { p: [], u: [] }; for (let i = 0; i < pos.count; i += 3) { const t = Math.min(pos.getY(i), pos.getY(i + 1), pos.getY(i + 2)) > Y2 - .05 ? hi : lo; for (let k = 0; k < 3; k++) { t.p.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k)); t.u.push(uv.getX(i + k), uv.getY(i + k)); } } [[hi, up], [lo, g]].forEach(([t, par]) => { if (!t.p.length) return; const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(t.p, 3)); e.setAttribute("uv", new THREE.Float32BufferAttribute(t.u, 2)); e.computeVertexNormals(); const h = new THREE.Mesh(e, q.material); h.userData.cast = true; par.add(h); }); });      // pisahkan stok lt.1 dan lt.2
  stairs(g, up); office(up); bath(g, W0, 1.45, ZE + .05, ZB - .06, .02, 2.8, 1, false, true); bath(up, W0, 1.45, ZE + .05, ZB - .06, Y2, 2.92, 1, false, true);
  // plafon & lampu
  const cl = (p, y, x0, x1, z0, z1, n) => { const q = plane(x1 - x0, z1 - z0, M(0xfaf6ee, 1), (x0 + x1) / 2, y, (z0 + z1) / 2); q.rotation.x = Q; q.name = n; p.add(q); }; cl(g, H, W0, E, ZI + .93, ZF + .0, "ceil"); cl(g, H, W0, 1.6, ZB, ZI + .93, "ceil"); cl(up, YC, W0, E, ZB, -.18, "ceil2"); { const t = new THREE.Group(); rukoLights(t, "ceil2"); t.children.slice().forEach((q) => { if (q.name === "ceil2") up.add(q); else { q.name = "ceil"; g.add(q); } }); }
  [[2.5, 2.9, -3.2, 4, g], [2.5, 2.9, -7, 4, g], [2.5, 7.3, -2.2, 5, up], [2.5, 7.3, -6.4, 5, up]].forEach(([x, y, z, k, p]) => { const l = new THREE.PointLight(0xffe2ba, k, 8, 1.8); l.position.set(x, y, z); p.add(l); }); [[W0 + .008, -5.2, Q, 7.5], [E - .008, -4.6, -Q, 6.5]].forEach(([x, z, r, w]) => { K.cove(g, x, H - .01, z, r, w, 1.0); K.cove(up, x, YC - .01, z, r, w, 1.8); });
  ac(up, 4.2, YC - 1.2, ZB + .2, 0);
  // taman belakang
  gp(3.4, 1.9, 3.2, -11, K.mat(0x6f9e42, 1), .012); g.add(box(1.0, .05, .9, K.tilePlain(0x8b8986, 0x6f6d6a, .5), 2.05, .02, -10.5), box(3.5, 2.4, .1, wall, 3.25, 1.2, ZE), box(.1, 2.4, 2, wall, 4.95, 1.2, -11)); broad(g, [[1.9, -11.6], [2.4, -11.65], [2.9, -11.6], [3.5, -11.65], [4.4, -11.5]]); [[2.2, 0xd96aa0], [3.2, 0xf1efe8], [4.1, 0xc9b52e]].forEach(([x, c]) => shrub(g, x, -11.55, .34, 0x4c7a34, c, 130));
  g.add(car(-.6, 4.2, 0xe4e5e8, 4.6, 1.5, Q), car(4.6, 4.4, 0x3a3f49, 4.5, 1.45, Q));
  for (let i = 0; i < 3; i++) { const q = new THREE.Group(); q.position.set(-2.5 + (i + 1) * 5, 0, 19); q.rotation.y = Math.PI; g.add(q); q.add(rukoFront({}), box(4.9, 9.2, .3, K.mat(0xffdcb8, .9), 2.5, 4.6, -1.4)); }
  const ext = buildRuko(); ext.position.set(EXT_X, 0, 0); g.add(ext); ext.traverse((o) => { if (o.name === "ceil2") o.name = ""; }); fx.add(rukoFront({ clear: true, split: YC + .01, sign: SIGNS[1] }), rukoTop());
  g.add(new THREE.HemisphereLight(0xfff6ea, 0xcfc2ae, .85)); const sun = new THREE.DirectionalLight(0xfff0d8, .6); sun.position.set(-3, 18, 2); sun.target.position.set(2.5, 0, -6); sun.name = "sun"; g.add(sun, sun.target); return g;
}
const y = (v) => Y2 + v;
export const ROOMS = [
  { walk: false, key: "carport", label: "Tampak Depan", floor: 1, pos: [EXT_X - 4.5, 2.2, 23], look: [EXT_X, 4.4, 0], fov: 34, photos: [] },
  { key: "toko", mark: [2.5, -4.6], label: "Ruang Toko", floor: 1, pos: [2.5, 1.6, -1.6], look: [2.6, 1.25, -9], fov: 78, photos: [] },
  { key: "tangga", mark: [3.6, -8.6], label: "Tangga & Kasir", floor: 1, pos: [2.5, 1.6, -7.05], look: [2.9, 1.5, -9.6], fov: 84, photos: [] },
  { key: "mandi", mark: [.8, -11], label: "Kamar Mandi", floor: 1, pos: [1.25, 1.55, -10.5], look: [.55, .75, -11.8], fov: 90, photos: [] },
  { key: "taman", mark: [3.3, -11], label: "Taman Belakang", floor: 1, pos: [2.05, 1.55, -10.5], look: [4.6, .6, -11.3], fov: 80, photos: [] },
  { walk: false, key: "atas", label: "Denah Lt. 1", floor: 1, pos: [2.5, 15, -6], look: [2.5, 0, -6.01], fov: 50, hide: ["ceil", "upper"], photos: [] },
  { key: "kantor", mark: [2.8, -5.3], label: "Ruang Lantai 2 (Lt.2)", floor: 2, pos: [1.35, y(1.6), -7.75], look: [3.2, y(1.35), -1.5], fov: 78, photos: [] },
  { key: "santai", mark: [2.2, -1.5], label: "Area Depan (Lt.2)", floor: 2, pos: [2.4, y(1.6), -3.35], look: [2.3, y(1.3), 1.5], fov: 80, photos: [] },
  { key: "mandi2", mark: [.8, -11], label: "Kamar Mandi (Lt.2)", floor: 2, pos: [.8, y(1.55), -10.3], look: [.6, y(.7), -11.8], fov: 90, photos: [] },
  { walk: false, key: "atas2", label: "Denah Lt. 2", floor: 2, pos: [2.5, 20, -6], look: [2.5, 0, -6.01], fov: 50, hide: ["ceil2"], photos: [] },
];
const WALK = { speed: 1.8, maket: { x: [-.15, 5.15], z: [-12.1, .45], target: [2.5, 4.2, -5.8], radius: 8.6, split: Y2 - .02, cut: YC }, stairs: { path: [[X0 - .5, (ZB + ZI) / 2], [XT, (ZB + ZI) / 2], [4.4, -9.28], [4.4, -8.8], [XT, ZI + .47], [1.15, ZI + .47]], up: "kantor", down: "tangga", upView: { pos: [1.0, y(1.6), -8.6], look: [2.9, y(1.2), -3.5], fov: 82 } }, floors: {
  1: { eye: 1.6, x: [.3, 4.7], z: [-11.7, -1.25], pass: [[1.7, 2.4, -10.45, -9.5], [1.15, 1.95, -10.8, -10.3]], zones: [["mandi", [0, 1.5, -13, ZB]], ["taman", [1.5, 6, -13, ZB]], ["tangga", [0, 6, ZB, -7.6]], ["toko", [0, 6, -7.6, 1]]] },
  2: { eye: Y2 + 1.6, x: [.3, 4.7], z: [-11.7, -.45], pass: [[.4, 1.0, -10.5, -9.5]], holes: [[1.52, 6, -13, -8.06]], zones: [["mandi2", [0, 1.5, -13, ZB]], ["santai", [0, 6, -3.2, 1]], ["kantor", [0, 6, ZB, -3.2]]] } } };
export function mountInterior(el, onRoom) { return mountWith(el, onRoom, build, ROOMS, { bg: 0xcfe2f0, walk: WALK, rich: true }); }
