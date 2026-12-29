// Interior 3D ARNICA POOL, mengikuti denah lantai 1 (assets/interior/arnica-pool/denah.jpg). Kavling 6 x 15 m, depan (jalan) di z=0, ke belakang z negatif.
// Urutan dari depan: carport + taman, ruang tamu & makan (tangga di kiri), kamar mandi tamu, kamar tidur, dapur terbuka + teras kayu, lalu
// kolam renang di belakang yang TANPA ATAP (terbuka ke langit). Lantai 2 tidak dimodelkan; tangga naik menembus plafon.
import * as THREE from "./vendor/three.module.js";
import { canvasTex } from "./house3d.js";
import { car } from "./house3d-more.js";
import { buildArnica } from "./house3d.js";
import { mountWith, M, emi, rnd, rep, box, cyl, sph, plane, curtain, windowDaylight, doorFrame, wallWithOpenings, downlight, plant, orchid, framedArt, ac, marbleTex, duvetTex } from "./interior-newgwen.js";

import * as K from "./interior-kit.js";

const W = 6.0, H = 3.0, ZF = -4.94, ZM = -9.05, ZB = -11.5, ZE = -15.0, WX = 5.9;       // lebar, tinggi lantai 1, dinding depan rumah, partisi, dinding belakang, ujung kavling, dinding kanan
const px = (x, y) => [x / 133.7, -(2000 - y) / 133.7];                                   // koordinat piksel denah -> meter
const matTex = (t, r = .85, o = {}) => new THREE.MeshStandardMaterial({ map: t, roughness: r, ...o });
const tileTex = (a, b, line, rx, ry) => rep(canvasTex(128, 128, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = b; c.fillRect(rnd() * w, rnd() * h, 4, 4); } c.strokeStyle = line; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }), rx, ry);
const grassTex = (rx, ry) => rep(canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#6e9a4a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c.fillStyle = ["#7aab55", "#5f8a3f", "#84b45e"][i % 3]; c.fillRect(rnd() * w, rnd() * h, 2, 4); } }), rx, ry);
const woodSlats = (rx, ry) => rep(canvasTex(128, 128, (c, w, h) => { for (let x = 0; x < w; x += 16) { c.fillStyle = (x / 16) % 2 ? "#c98e5e" : "#d9a06c"; c.fillRect(x, 0, 15, h); } for (let i = 0; i < 90; i++) { c.fillStyle = "rgba(110,60,25,.22)"; c.fillRect(rnd() * w, rnd() * h, 1, 14); } }), rx, ry);
const woodTex = () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = "#c98e5e"; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = "rgba(110,60,25,.2)"; c.fillRect(rnd() * w, rnd() * h, 14, 1); } });
const rugTex = () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#2c3a7a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { c.fillStyle = ["#6b4f9a", "#e3c35a", "#8aa0d6", "#7a2f5a"][i % 4]; c.fillRect(rnd() * w, rnd() * h, 14, 6); } c.strokeStyle = "#e3c35a"; c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12); });
const poolTile = () => rep(canvasTex(128, 128, (c, w, h) => { for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const t = rnd(); c.fillStyle = t < .3 ? "#2a62b8" : t < .6 ? "#3a7fd0" : t < .85 ? "#2f6fc4" : "#5aa0e0"; c.fillRect(x, y, 7, 7); } }), 10, 5);
const deckTiles = (rx, ry) => rep(canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#b8703c"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) { c.fillStyle = (y / 4) % 2 ? "#c47c45" : "#ad6733"; c.fillRect(0, y, w, 2); } c.strokeStyle = "#5a3a22"; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }), rx, ry);
const walnutTex = () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#4a3326"; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(${20 + rnd() * 40},${12 + rnd() * 25},${6 + rnd() * 18},.35)`; c.fillRect(rnd() * w, rnd() * h, 1.5, 10 + rnd() * 30); } });
const marbleSplash = () => canvasTex(256, 128, (c, w, h) => { c.fillStyle = "#e6e7e8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#9a9da2"; for (let i = 0; i < 12; i++) { c.lineWidth = .6 + rnd() * 2.4; c.beginPath(); let x = 0, y = rnd() * h; c.moveTo(x, y); for (let k = 0; k < 8; k++) { x += w / 8; y += (rnd() - .5) * 40; c.lineTo(x, y); } c.stroke(); } });
const walnutM = (rx = 1, ry = 1) => matTex(rep(walnutTex(), rx, ry), .55);
const brickTile = (rx, ry) => rep(canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#cfd1d3"; c.fillRect(0, 0, w, h); for (let y = 0, i = 0; y < h; y += 16, i++) for (let x = (i % 2) * 32 - 32; x < w; x += 64) { const g2 = c.createLinearGradient(x, y, x, y + 14); g2.addColorStop(0, "#ffffff"); g2.addColorStop(1, "#eceeef"); c.fillStyle = g2; c.fillRect(x + 1, y + 1, 62, 14); c.fillStyle = "rgba(255,255,255,.9)"; c.fillRect(x + 2, y + 1, 60, 2); } }), rx, ry);
const blackM = () => M(0x16171a, .4);
const woodM = (c = 0xc98e5e) => M(c, .6);
const glowM = (c, k = 1) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: .6 });
const cushion = (c = 0xf0dcc0) => M(c, 1);

// ---------- bagian dalam ----------
// Mengikuti dokumen desain interior Arnica Pool (Studio LBA): ruang tamu, makan + tangga + pantry, kamar/kerja lt.1.
const STZ0 = -5.9, STZ1 = -7.84, NS = 16, RISE = (H + .25) / NS;                             // tangga: 3 anak bawah ke barat, 2 belok, lalu lurus ke belakang
function living(g) {
  const oak = K.oak(), wal = K.walnut(), dk = K.dkwal(), led = K.glow(0xffc98c, 3), X = WX - .08;
  // ---- dinding TV: sirip walnut di plafon, cermin, panel oak melayang, sandaran walnut, meja gantung, rak marmer berlampu ----
  const z0 = -8.98, z1 = -6.72, zc = (z0 + z1) / 2, L = z1 - z0, w = K.grp(g, X, 0, zc, -Math.PI / 2);      // lokal: +z ke ruang, +x ke pintu depan
  K.bx(w, L, .3, .02, dk, 0, .68, .02, { h: true }); K.bx(w, L, .34, .02, dk, 0, .16, .02, { h: true });
  K.bx(w, L, .035, .42, oak, 0, .53, .22, { h: true }); K.bx(w, L, .2, .4, wal, 0, .41, .21, { h: true }); for (let i = 1; i < 4; i++) K.bx(w, .006, .2, .004, dk, -L / 2 + i * L / 4, .41, .412);
  K.bx(w, L, 1.2, .07, oak, 0, 1.45, .07); [-.31, .06, .32].forEach((t) => K.bx(w, .008, 1.2, .004, dk, t * L, 1.45, .107)); K.bx(w, L - .1, .014, .014, led, 0, .842, .07, { cast: false }); K.wash(w, 0, 2.05, .109, 0, 1.5, 1.2);
  K.mirror(w, new THREE.PlaneGeometry(L, .34), 0, 2.22, .03, 0); [-.31, -.05, .2].forEach((t) => K.bx(w, .008, .34, .004, dk, t * L, 2.22, .034));
  K.slats(w, .32, 2.42, .02, 0, L + .64, H - 2.42, 48, wal, .07, dk); K.bx(w, L + .56, .014, .014, led, .32, 2.41, .06, { cast: false });
  K.bx(w, .035, H, .44, dk, -L / 2 - .03, H / 2, .22); K.bx(w, .035, 2.42, .44, dk, L / 2 + .017, 1.21, .22);
  K.tv(w, .02, 1.42, .14, 0, 1.3); K.vase(w, -L / 2 + .25, .55, .22, .27, 0xe4dac9); K.leaves(w, -L / 2 + .25, .8, .22, .5, 0x3f4a34, 10); K.books(w, L / 2 - .5, .55, .22, 4); K.deskLamp(w, L / 2 - .34, .55, .2, Math.PI);
  K.litShelf(g, X - .15, 0, z1 + .36, -Math.PI / 2, .62, 2.42, .3, [.12, .52, 1.12, 1.27, 1.68, 2.1]);
  // ---- sofa abu, karpet, meja bundar ----
  K.rug(g, 4.35, 0, zc, 2.0, 2.7); K.sofa(g, 3.62, 0, zc, Math.PI / 2, 2.05); K.coffee(g, 4.62, .012, zc + .35);
  K.rings(g, 3.9, 2.42, -7.2); const pl = new THREE.PointLight(0xffe2b8, 5, 7, 2); pl.position.set(3.9, 2.2, -7.2); g.add(pl);
  // ---- meja makan bundar oak + kursi kulit ----
  const dx = 2.3, dz = -6.35; K.dinTable(g, dx, 0, dz); [.7, 2.35, 3.9, 5.5].forEach((a) => K.dinChair(g, dx + Math.sin(a) * .74, 0, dz + Math.cos(a) * .74, a + Math.PI));
  // ---- tangga teraso + stringer putih + pagar besi ----
  const ter = K.terrazzo(), wh = K.mat(0xf1e9dc, .85), blk = K.mat(0x1b1715, .4, { metalness: .5 }), zf = ZF - .09, sx0 = .09, sx1 = 1.0;
  [0, 1, 2].forEach((i) => K.bx(g, .26, RISE * (i + 1), zf - STZ0, ter, 1.65 - i * .26, RISE * (i + 1) / 2, (zf + STZ0) / 2));
  const wedge = (pts, y) => { const sh = new THREE.Shape(); pts.forEach(([a, b], i) => i ? sh.lineTo(a, -b) : sh.moveTo(a, -b)); const ge = new THREE.ExtrudeGeometry(sh, { depth: y, bevelEnabled: false }), m = new THREE.Mesh(ge, ter); m.rotation.x = -Math.PI / 2; g.add(m); };
  wedge([[sx1, STZ0], [sx1, zf], [sx0, zf]], RISE * 4); wedge([[sx1, STZ0], [sx0, zf], [sx0, STZ0]], RISE * 5);
  const n = 11, run = (STZ0 - STZ1) / n; for (let i = 0; i < n; i++) { const top = RISE * (6 + i); K.bx(g, sx1 - sx0, .02, run + .015, ter, (sx0 + sx1) / 2, top - .008, STZ0 - (i + .5) * run); }
  const saw = new THREE.Shape(); saw.moveTo(-STZ0, RISE * 4); for (let i = 0; i < n; i++) { saw.lineTo(-STZ0 + i * run, RISE * (6 + i) - .018); saw.lineTo(-STZ0 + (i + 1) * run, RISE * (6 + i) - .018); } saw.lineTo(-STZ1, RISE * 14.9);
  const sm = new THREE.Mesh(new THREE.ExtrudeGeometry(saw, { depth: sx1 - sx0, bevelEnabled: false }), wh); sm.rotation.y = Math.PI / 2; sm.position.x = sx0; g.add(sm);                 // badan tangga putih bergerigi, sisi bawah miring rata
  const yAt = (z) => RISE * 5 + (STZ0 - z) / (STZ0 - STZ1) * RISE * n; for (let i = 0; i < 15; i++) { const z = STZ0 - .05 - i * (STZ0 - STZ1 - .1) / 14; K.rod(g, [sx1 - .02, yAt(z), z], [sx1 - .02, yAt(z) + .92, z], .008, blk); } K.rod(g, [sx1 - .02, yAt(STZ0) + .92, STZ0 - .02], [sx1 - .02, yAt(STZ1) + .92, STZ1], .016, blk);
  for (let i = 0; i < 6; i++) { const x = 1.7 - i * .13, y = RISE * (1 + Math.min(2, Math.floor(i / 2))); K.rod(g, [x, y, STZ0 + .03], [x, .95 + i * .11, STZ0 + .03], .008, blk); } K.rod(g, [1.72, .93, STZ0 + .03], [1.02, 1.52, STZ0 + .03], .014, blk);
  // ---- pantry di bawah tangga: panel walnut miring dengan ceruk microwave + dispenser ----
  const cab = new THREE.Shape(), yy = (z) => yAt(z) - RISE * 1.0; [[STZ0, 0], [STZ1 + .04, 0], [STZ1 + .04, 2.0], [-7.3, 2.0], [STZ0, .82]].forEach(([z, y], i) => { const v = Math.min(y, z === STZ0 && y ? yy(STZ0) - .05 : y); i ? cab.lineTo(-z, v) : cab.moveTo(-z, v); });
  const hole = (a, b, c, d) => { const h = new THREE.Path(); [[a, c], [b, c], [b, d], [a, d]].forEach(([u, v], i) => i ? h.lineTo(u, v) : h.moveTo(u, v)); h.closePath(); cab.holes.push(h); }; hole(7.32, 7.76, 1.02, 1.36); hole(7.32, 7.76, 1.42, 1.86); hole(6.9, 7.26, .06, 1.3);
  const cm = new THREE.Mesh(new THREE.ExtrudeGeometry(cab, { depth: .03, bevelEnabled: false }), wal); cm.rotation.y = Math.PI / 2; cm.position.x = sx1 - .03; g.add(cm); [6.3, 6.6, 6.86, 7.29].forEach((z) => K.bx(g, .004, z > 7 ? 1.9 : .75, .008, dk, sx1 + .002, (z > 7 ? 1.9 : .75) / 2, -z));
  K.bx(g, .02, 1.98, .98, dk, .56, .99, -7.32); [1.0, 1.39, 1.88].forEach((y) => K.bx(g, .42, .03, .48, wal, .78, y, -7.54, { h: true })); K.bx(g, .012, .012, .42, led, sx1 - .06, 1.845, -7.54, { cast: false }); K.wash(g, .575, 1.86, -7.54, Math.PI / 2, .5, .5);
  K.bx(g, .34, .28, .42, blk, .79, 1.17, -7.54); K.bx(g, .01, .2, .27, K.mat(0x3d5058, .15), .966, 1.17, -7.48); K.cy(g, .11, .06, .07, K.mat(0x3a2a1e, .6), .8, 1.45, -7.54); [[0xc8452a, 0], [0xe0a030, 1], [0x7a9a3a, 2], [0xc86a2a, 3]].forEach(([c, i]) => { const f = sph(.038, K.mat(c, .5), .8 + Math.cos(i * 1.6) * .05, 1.5, -7.54 + Math.sin(i * 1.6) * .05); g.add(f); });
  K.bx(g, .32, 1.02, .32, K.mat(0x121113, .3), .8, .57, -7.08); K.bx(g, .01, .26, .22, K.mat(0x2c2a2c, .2), .964, .88, -7.08); [[0x4a90d9, -.05], [0xd9483a, .05]].forEach(([c, o]) => K.bx(g, .012, .012, .02, K.glow(c, 1.5), .97, .97, -7.08 + o, { cast: false }));
  // ---- dinding jendela: panel walnut tinggi, tirai voil, lampu dinding tabung ----
  K.bx(g, 1.62, H, .03, wal, .9, H / 2, ZF - .1); K.bx(g, 1.62, .01, .004, dk, .9, 2.3, ZF - .117); K.glassWin(g, 2.25, .9, ZF + .02, 1.3, 1.4, Math.PI, 2); K.sheer(g, 2.35, .02, ZF - .2, 1.45, H - .06, Math.PI); K.sheer(g, 1.82, .02, ZF - .17, .3, H - .06, Math.PI, { solid: 0xdccab0 }); K.sheer(g, 3.2, .02, ZF - .17, .32, H - .06, Math.PI, { solid: 0xdccab0 });
  K.wallTube(g, .1, 2.3, -5.62, Math.PI / 2);
  // ---- pintu utama, pintu kamar mandi & kamar, lukisan emas ----
  K.doorLeaf(g, 5.15, 0, ZF, .82, 2.1, 0); K.doorLeaf(g, 1.44, 0, -7.78, .6, 2.06, 0);
  K.art(g, "gold", .85, 1.15, 1.885, 1.35, -8.42, Math.PI / 2); K.wash(g, 1.88, 2.85, -8.42, Math.PI / 2, 1.3, 1.6); K.wash(g, 4.1, 2.9, ZF - .09, Math.PI, 1.3, 1.8);
  // ---- pintu kaca ke dapur + voil ----
  K.glassWin(g, 4.44, 0, ZM, .98, H - .03, 0, 2, false); K.sheer(g, 4.5, .02, ZM + .16, .85, H - .05); K.sheer(g, 3.2, .02, ZM + .16, .22, H - .05, 0, { solid: 0xcdbb9f });
  [[2.3, -6.3], [2.3, -8.0], [3.6, -5.6], [5.0, -5.6], [5.1, -7.2], [5.1, -8.4], [3.0, -8.6]].forEach(([x, z]) => K.spot(g, x, H, z));
}
function bedroom(g) {                                                                       // kamar/kerja lt.1: ranjang tunggal di sisi jendela, meja walnut, rak tinggi, lampu lantai hitam
  const wal = K.walnut(), dk = K.dkwal(), zN = ZB + .08, zS = ZM - .07;
  K.bed(g, 1.18, 0, zN + .56, Math.PI / 2, .98, 2.0, {}); K.art(g, "dark", .95, .95, .1, 1.62, zN + 1.12, Math.PI / 2); K.wash(g, .09, 2.75, zN + 1.12, Math.PI / 2, 1.6, 1.7);
  const d = K.grp(g, 1.35, 0, zS - .3); K.contact(d, 0, 0, 0, 1.3, .6); K.bx(d, 1.35, .035, .58, wal, 0, .74, 0, { h: true }); K.bx(d, 1.35, .42, .025, wal, 0, .96, .28, { h: true }); K.bx(d, .04, .72, .5, dk, .5, .36, 0); K.bx(d, .04, .72, .5, dk, .2, .36, 0);
  K.books(d, -.05, .76, .02, 2, .3); K.vase(d, -.5, .76, .08, .16, 0xb9a48c); K.leaves(d, -.5, .9, .08, .36, 0x33402c, 9);
  const sh = K.grp(g, .42, 0, zS - .17); K.bx(sh, .06, 2.35, .3, dk, .24, 1.175, 0); K.bx(sh, .3, 2.1, .02, wal, .06, 1.05, .14); [.75, 1.1, 1.45, 1.8].forEach((y) => { K.bx(sh, .34, .025, .26, wal, .05, y, 0, { h: true }); }); K.books(sh, -.06, 1.115, 0, 5, 0, true); K.vase(sh, .02, 1.465, 0, .18, 0x2a2220);
  K.armChair(g, 1.3, 0, zS - .85, .5); K.floorLamp(g, 2.35, 0, zS - .16, Math.PI * .9);
  K.glassWin(g, 2.47, 0, ZB, .74, 2.32, 0, 1); K.sheer(g, 2.3, .02, ZB + .16, 1.1, H - .06); K.sheer(g, 1.74, .02, ZB + .14, .2, H - .06, 0, { solid: 0xcdbb9f }); K.spot(g, 1.1, H, -10.3); K.spot(g, 2.2, H, -9.9);
  const l = new THREE.PointLight(0xffe0b4, 3, 5, 2); l.position.set(1.7, 2.5, -10.1); g.add(l);
}
function wallTile(g, axis, fixed, a0, a1, y0, y1, face, rx = 2) {                  // lapisan bata putih satu sisi (menghadap ke dalam ruangan)
  const len = Math.abs(a1 - a0), h = y1 - y0; const t = brickTile(len / .5, h / .5);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(len, h), new THREE.MeshStandardMaterial({ map: t, roughness: .25 }));
  if (axis === "x") { m.position.set((a0 + a1) / 2, (y0 + y1) / 2, fixed); m.rotation.y = face > 0 ? 0 : Math.PI; } else { m.position.set(fixed, (y0 + y1) / 2, (a0 + a1) / 2); m.rotation.y = face > 0 ? Math.PI / 2 : -Math.PI / 2; }
  g.add(m);
}
function roundMirror(g, x, y, z, ry, r = .3) {                                           // cermin bulat berbingkai hitam + rak hitam di bawahnya
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry;
  grp.add(new THREE.Mesh(new THREE.CircleGeometry(r, 36), M(0xcfd6dc, .05, { metalness: .9 }))); const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .015, 8, 36), blackM()); grp.add(ring);
  const sh = box(.55, .025, .14, blackM(), 0, -r - .2, .08, false); grp.add(sh); grp.add(box(.02, .06, .1, blackM(), -.25, -r - .17, .06, false)); grp.add(box(.02, .06, .1, blackM(), .25, -r - .17, .06, false)); g.add(grp);
}
function toilet(g, x, y, z, ry, col = 0xf7f7f7) {
  const wc = new THREE.Group(); wc.position.set(x, y, z); wc.rotation.y = ry; wc.add(cyl(.2, .14, .4, M(col, .15), 0, .2, 0)); const st = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .04, 20), M(col, .15)); st.position.set(0, .42, .12); st.scale.z = 1.25; wc.add(st);
  wc.add(box(.38, .45, .18, M(col, .15), 0, .62, -.22)); wc.add(box(.1, .03, .02, M(0x2d7fd0, .5), .12, .55, -.12, false)); wc.add(cyl(.012, .012, .5, blackM(), .3, .3, .12, 6)); g.add(wc);
}
function bathroom(g) {                                                                       // video: bata putih, lantai gelap, aksesori hitam, cermin bulat
  const bx0 = .16, bx1 = 1.8, bz0 = -9.05, bz1 = -7.78; const tl = matTex(tileTex("#41444a", "#383b41", "#2c2e33", 6, 3), .35);
  const fl = plane(bx1 - bx0, Math.abs(bz0 - bz1), tl, (bx0 + bx1) / 2, .03, (bz0 + bz1) / 2); fl.rotation.x = -Math.PI / 2; g.add(fl);
  wallTile(g, "x", bz0 + .075, bx0 + .08, bx1 - .07, 0, 2.7, 1); wallTile(g, "z", bx0 + .085, bz0 + .07, bz1 - .06, 0, 2.7, 1); wallTile(g, "z", bx1 - .075, bz0 + .07, bz1 - .06, 0, 2.7, -1);
  toilet(g, .55, 0, -8.7, 0);
  g.add(box(.1, .12, .05, blackM(), .24, .95, -8.55, false)); g.add(box(.08, .03, .12, blackM(), .22, .86, -8.55, false));              // tempat tisu hitam
  g.add(box(.5, .08, .4, M(0xf0f0f2, .2), 1.4, .85, -8.9)); g.add(cyl(.015, .015, .2, blackM().clone(), 1.4, .98, -9.0)); roundMirror(g, 1.4, 1.55, -9.03, 0, .3);
  downlight(g, 1.0, 2.6, -8.4);
}
function kitchen(g) {                                                                       // kitchen set walnut 4 pintu, backsplash marmer, ambalan LED, cooker hood
  const kx0 = 3.07, kx1 = 5.82, wal = K.walnut(), dk = K.dkwal(), led = K.glow(0xffc27a, 3.2), st = K.mat(0xb9b4ab, .25, { metalness: .9 }), blk = K.mat(0x121113, .3);
  K.floorPl(g, kx0, kx1, -10.55, ZM + .07, .012, K.tile(0xb5a68e, 0x958770)); const zc = -9.92, w = K.grp(g, WX - .08, 0, zc, -Math.PI / 2), L = 1.6; K.contact(w, 0, 0, .3, L, .6);
  K.bx(w, L, .06, .54, dk, 0, .03, .28); K.bx(w, L, .78, .58, wal, 0, .45, .29); for (let i = 0; i < 4; i++) { K.bx(w, L / 4 - .012, .76, .02, wal, -L / 2 + (i + .5) * L / 4, .45, .59); if (i) K.bx(w, .012, .78, .004, dk, -L / 2 + i * L / 4, .45, .583); }
  K.bx(w, L + .03, .03, .63, K.marble(), 0, .865, .3, { s: 1 }); K.bx(w, L, .98, .02, K.marble(), 0, 1.36, .01, { s: .9 });
  K.bx(w, .5, .01, .38, st, -.42, .884, .3); K.bx(w, .44, .012, .32, K.mat(0x77736c, .3, { metalness: .8 }), -.42, .886, .3); K.rod(w, [-.42, .88, .08], [-.42, 1.14, .08], .012, st); K.rod(w, [-.42, 1.14, .08], [-.42, 1.14, .24], .012, st);
  K.bx(w, .56, .012, .4, blk, .42, .886, .3); [-.13, .13].forEach((a) => { K.cy(w, .055, .06, .02, blk, .42 + a, .9, .3); [0, 1].forEach((k) => K.bx(w, .17, .012, .012, blk, .42 + a, .918, .3, { ry: k * Math.PI / 2 })); });
  K.bx(w, L + .02, .035, .26, wal, 0, 1.5, .13, { h: true }); K.bx(w, L - .1, .012, .012, led, 0, 1.476, .05, { cast: false }); K.bx(w, L - .1, .012, .012, led, 0, 1.838, .05, { cast: false }); K.bx(w, .62, .09, .36, blk, .46, 1.43, .19); K.bx(w, .1, .02, .004, K.mat(0x8a8a8a, .3), .46, 1.44, .372);
  K.wash(w, -.3, 1.47, .022, 0, 1.0, .62); K.wash(w, 0, 1.84, .022, 0, 1.5, .34); K.vase(w, -.62, 1.518, .13, .14, 0xcfd2c8, "cyl"); K.leaves(w, -.62, 1.62, .13, .24, 0x5d6b3a, 6); K.cy(w, .07, .04, .035, K.mat(0xe8dfd0, .5), -.1, 1.535, .13);
  K.bx(w, L, .74, .36, wal, 0, 2.22, .18); for (let i = 0; i < 4; i++) { K.bx(w, L / 4 - .012, .73, .02, wal, -L / 2 + (i + .5) * L / 4, 2.22, .37); if (i) K.bx(w, .012, .74, .004, dk, -L / 2 + i * L / 4, 2.22, .363); }
  // teras kayu ke kolam
  const deck = K.oak(); for (let i = 0; i < 21; i++) K.bx(g, .124, .02, 1.25, deck, kx0 + .07 + i * .131, .012, -11.175, { cast: false });
  K.vase(g, 5.5, 0, -11.15, .42, 0x3a3330); K.leaves(g, 5.5, .38, -11.15, 1.0, 0x3f5a34, 14); K.spot(g, 4.4, H, -9.8); K.spot(g, 4.4, H, -11.0); const l = new THREE.PointLight(0xffdcae, 3, 5, 2); l.position.set(4.2, 2.4, -9.9); g.add(l);
}
function carportGarden(g) {
  const cf = plane(4.3, -ZF, matTex(tileTex("#b9bbbe", "#a8aaad", "#8e9094", 5, 6), .8), .15 + 2.15, .01, ZF / 2); cf.rotation.x = -Math.PI / 2; g.add(cf);
  const mt = new THREE.Group(); const tire = M(0x151515, .9); [[-.55, 0], [.55, 0]].forEach(([a]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .12, 18), tire); w.rotation.z = Math.PI / 2; w.position.set(0, .32, a); mt.add(w); });
  mt.add(box(.18, .35, .9, M(0xf2f2f2, .3), 0, .6, 0)); mt.add(box(.16, .22, .6, M(0x1a1a1e, .5), 0, .9, .0)); mt.add(box(.5, .05, .05, M(0x111), 0, 1.05, -.45)); mt.add(box(.16, .3, .3, M(0xc23a3a, .4), 0, .75, .55));
  mt.position.set(3.1, 0, -2.6); g.add(mt); const c = car(1.35, -2.4, 0xf4f0e0, 4.3, 1.5, Math.PI / 2); g.add(c);
  const gp = plane(1.55, -ZF - 1.2, matTex(grassTex(2, 3), 1), 5.2, .012, ZF + (-ZF - 1.2) / 2 + 1.2 - 1.2); gp.rotation.x = -Math.PI / 2; gp.position.z = -2.6; g.add(gp);
  const path = plane(1.3, 1.3, matTex(tileTex("#a6a8ac", "#999b9f", "#85878b", 4, 4), .8), 5.2, .013, ZF + .65 - .02); path.rotation.x = -Math.PI / 2; g.add(path);
  const palm = (x, z, h) => { g.add(cyl(.08, .12, h, M(0x7a6a50, 1), x, h / 2, z)); for (let i = 0; i < 9; i++) { const a = i * .7; const f = new THREE.Mesh(new THREE.ConeGeometry(.09, 1.1, 5), M(0x4f8a35, 1)); f.position.set(x + Math.cos(a) * .45, h - .05, z + Math.sin(a) * .45); f.rotation.set(Math.sin(a) * 1.0, 0, -Math.cos(a) * 1.0); g.add(f); } };
  palm(5.0, -1.2, 1.9); palm(5.4, -2.5, 1.6); palm(5.0, -3.8, 1.3); [0, 1, 2, 3, 4, 5].forEach((i) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.2, 1), M(i % 2 ? 0xe6c93a : 0x5f9a45, 1)); b.position.set(4.6 + (i % 3) * .5, .2, -.3 - (i % 2) * .3); g.add(b); });
}
function pool(g) {
  const px0 = .36, px1 = 5.65, pz0 = -11.8, pz1 = -14.65, d = 1.4;
  const dmat = matTex(deckTiles(12, 6), .6);
  // dek di sekeliling kolam
  g.add(box(W, .1, Math.abs(pz0 - ZB), dmat, W / 2, -.05, (ZB + pz0) / 2)); g.add(box(W, .1, pz1 - ZE, dmat, W / 2, -.05, (pz1 + ZE) / 2)); g.add(box(px0, .1, pz0 - pz1, dmat, px0 / 2, -.05, (pz0 + pz1) / 2)); g.add(box(W - px1, .1, pz0 - pz1, dmat, (px1 + W) / 2, -.05, (pz0 + pz1) / 2));
  const tl = poolTile();
  g.add(box(px1 - px0, .1, pz0 - pz1, matTex(tl, .3), (px0 + px1) / 2, -d, (pz0 + pz1) / 2)); [[px0, "x"], [px1, "x"]].forEach(([x]) => g.add(box(.1, d, pz0 - pz1, matTex(tl, .3), x, -d / 2, (pz0 + pz1) / 2))); [pz0, pz1].forEach((z) => g.add(box(px1 - px0, d, .1, matTex(tl, .3), (px0 + px1) / 2, -d / 2, z)));
  const ledge = box(.6, .15, pz0 - pz1 - .2, matTex(tl, .3), px0 + .35, -.55, (pz0 + pz1) / 2); g.add(ledge);                                    // bangku di kiri kolam
  const water = new THREE.Mesh(new THREE.PlaneGeometry(px1 - px0, pz0 - pz1), new THREE.MeshStandardMaterial({ color: 0x79bbdc, roughness: .08, metalness: .15, transparent: true, opacity: .82 })); water.rotation.x = -Math.PI / 2; water.position.set((px0 + px1) / 2, -.12, (pz0 + pz1) / 2); g.add(water);
  const rim = [[(px0 + px1) / 2, pz0 + .03, px1 - px0 + .2, .12], [(px0 + px1) / 2, pz1 - .03, px1 - px0 + .2, .12]]; rim.forEach(([x, z, w, h]) => g.add(box(w, .06, h, M(0x7e8185, .6), x, .02, z))); [px0 - .03, px1 + .03].forEach((x) => g.add(box(.12, .06, pz0 - pz1, M(0x7e8185, .6), x, .02, (pz0 + pz1) / 2)));
  [4.5, 5.0].forEach((x) => { const lad = new THREE.Mesh(new THREE.TorusGeometry(.2, .018, 8, 16, Math.PI), M(0xd3d6da, .15, { metalness: .95 })); lad.position.set(x, .22, pz0 + .05); g.add(lad); g.add(cyl(.018, .018, .4, M(0xd3d6da, .15, { metalness: .95 }), x - .2, .2 - .2 + .2, pz0 + .05, 8)); });
  // dua kursi berjemur + pot tanaman
  [0, 1].forEach((i) => { const l = new THREE.Group(); l.add(box(.6, .08, 1.7, M(0xf4f0e6, 1), 0, .3, 0)); const bk = box(.6, .08, .6, M(0xf4f0e6, 1), 0, .5, -.7); bk.rotation.x = .6; l.add(bk); [[-.25, -.7], [.25, -.7], [-.25, .7], [.25, .7]].forEach(([a, b]) => l.add(box(.04, .26, .04, M(0x555), a, .13, b))); l.position.set(1.0 + i * .8, 0, -11.95 - .0); l.rotation.y = Math.PI / 2 * 0; g.add(l); });
  [[5.6, -11.75], [.45, -12.0]].forEach(([x, z]) => { K.vase(g, x, 0, z, .36, 0x2a2624); K.leaves(g, x, .32, z, 1.1, 0x3f5a34, 16); });
}

const EXT_X = 300;                                                                         // posisi model tampak luar (jauh dari interior)
const Y2 = H + .25, HU = 2.8, YC = Y2 + HU;                                                // lantai 2: permukaan lantai, tinggi dinding, plafon
const stripeTex = (a, b, c) => canvasTex(128, 128, (cx, w, h) => { for (let y = 0; y < h; y += 16) { cx.fillStyle = (y / 16) % 2 ? a : b; cx.fillRect(0, y, w, 15); cx.fillStyle = c; cx.fillRect(0, y + 7, w, 2); } });
const duvetGrey = () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#f5f4f2"; c.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(150,150,150,${.04 + rnd() * .08})`; c.fillRect(rnd() * w, rnd() * h, 24, 1.4); } c.fillStyle = "#9a9c9e"; c.fillRect(0, 100, w, 8); });
const linenGrey = () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = "#a9aaa8"; c.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(${130 + rnd() * 50},${130 + rnd() * 50},${128 + rnd() * 50},.5)`; c.fillRect(rnd() * w, rnd() * h, 3, 1); } });
const geoPillow = () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = "#f2efe8"; c.fillRect(0, 0, w, h); const cols = ["#2f3440", "#9a9ea8", "#e0b88a", "#c9ccd2"]; for (let i = 0; i < 12; i++) { c.fillStyle = cols[i % 4]; c.beginPath(); const x = (i % 4) * 16, y = Math.floor(i / 4) * 21; c.moveTo(x, y); c.lineTo(x + 16, y); c.lineTo(x + 8, y + 21); c.closePath(); c.fill(); } });
function floor2(up) {
  const wall = K.mat(0xf3e9d8, .95), white = M(0xf4f4f2, .9), ftile = matTex(tileTex("#ecebe6", "#e2e1dc", "#c9c8c2", 14, 14), .22), gtile = matTex(tileTex("#8c8e92", "#7e8084", "#686a6e", 5, 3), .4);
  const slab = (x0, x1, z0, z1, mat = ftile) => { const w = x1 - x0, d = z1 - z0; up.add(box(w, .25, d, M(0xe8e8e4, .9), (x0 + x1) / 2, H + .125, (z0 + z1) / 2)); if (mat === ftile) K.floorPl(up, x0, x1, z0, z1, Y2 + .004, K.tile()); else { const t = plane(w, d, mat, (x0 + x1) / 2, Y2 + .006, (z0 + z1) / 2); t.rotation.x = -Math.PI / 2; up.add(t); } };
  slab(2.95, 5.9, -10.5, -4.3); slab(1.0, 2.95, -9.0, -4.3); slab(.15, 1.0, -8.95, STZ1);
  slab(1.0, 2.9, -5.8, -4.3, matTex(tileTex("#41444a", "#383b41", "#2c2e33", 6, 3), .35));                                  // lantai kamar mandi
  slab(2.9, 5.98, -4.3, -3.74, gtile); 
  // dinding
  const dop = (a, b) => [a, b, Y2 + 2.1, 0];
  wallWithOpenings(up, wall, "z", 2.95, -10.5, -4.3, YC, [dop(-8.89, -7.85), dop(-7.66, -6.8)], Y2, .14);                      // dinding barat kamar (pintu A & B)
  wallWithOpenings(up, wall, "x", -10.5, 2.95, 5.9, YC, [[3.1, 3.74, Y2 + 2.1, Y2 + 1.0]], Y2, .14);                            // utara kamar A (jendela)
  up.add(box(.14, HU, 6.2, wall, 5.9, Y2 + HU / 2, -7.4));                                                                       // timur
  wallWithOpenings(up, wall, "x", -4.3, 1.0, 5.9, YC, [[3.15, 5.75, Y2 + 2.3, 0]], Y2, .16);   // depan kamar B: pintu kaca ke balkon
  up.add(box(2.95, HU, .12, wall, 4.425, Y2 + HU / 2, -7.74));                                                                   // partisi kamar A / B
  wallWithOpenings(up, wall, "x", -9.0, .15, 2.95, YC, [], Y2, .14);                                                             // ujung ruang santai / tangga
  up.add(box(.14, HU, 5.0, wall, .15, Y2 + HU / 2, -6.45));
  wallWithOpenings(up, wall, "x", -5.0, .15, 1.0, YC, [[.4, .75, Y2 + 2.0, Y2 + 1.1]], Y2, .14); up.add(box(.12, HU, 1.5, wall, 1.0, Y2 + HU / 2, -5.05));                 // depan tangga + dinding barat kamar mandi
  wallWithOpenings(up, wall, "x", -5.8, 1.0, 2.9, YC, [[2.2, 2.85, Y2 + 2.05, 0]], Y2, .12);                                    // utara kamar mandi + pintu
  const blk = K.mat(0x1b1715, .4, { metalness: .5 }), wal = K.walnut(), dk = K.dkwal(), up2 = K.grp(up, 0, Y2, 0);
  for (let i = 0; i < 20; i++) K.rod(up2, [1.03, 0, -5.88 - i * .1], [1.03, .95, -5.88 - i * .1], .007, blk); K.rod(up2, [1.03, .95, -5.86], [1.03, .95, -7.8], .014, blk); K.rod(up2, [1.03, .07, -5.86], [1.03, .07, -7.8], .009, blk);
  // meja kerja di balik pagar tangga: kabinet kiri, panel kanan, kursi abu, lukisan di dinding tangga
  const d = K.grp(up2, 1.4, 0, -6.75, Math.PI / 2); K.contact(d, 0, 0, 0, 1.7, .55); K.bx(d, 1.72, .045, .56, wal, 0, .755, 0, { h: true }); K.bx(d, .74, .7, .52, dk, -.47, .37, 0); [-.655, -.285].forEach((x) => K.bx(d, .355, .68, .02, wal, x, .37, .262)); K.bx(d, .045, .73, .54, wal, .83, .365, 0);
  K.books(d, -.35, .78, .02, 3, .15); K.bx(d, .34, .012, .22, K.mat(0xf2eadb, .9), -.4, .88, .03, { ry: .3, rz: .06 }); K.cy(d, .1, .06, .02, K.mat(0xd8cdb9, .6), .2, .79, .05); [0, 1, 2].forEach((i) => d.add(sph(.022, K.mat(0x4a2c1c, .6), .18 + i * .05, .81, .05)));
  K.cy(d, .045, .045, .24, K.mat(0xd9dcd8, .1, { transparent: true, opacity: .35 }), .66, .9, -.05); K.twigs(d, .66, .8, -.05, .75, 0xb89a60, 6, .014);
  K.armChair(up2, 2.02, 0, -6.72, -Math.PI / 2 + .1); K.art(up2, "land", .95, .95, .24, 1.6, -6.75, Math.PI / 2); K.wash(up2, .235, 2.76, -6.75, Math.PI / 2, 1.5, 1.5);
  // kamar belakang: ranjang + sandaran kain, dua ambalan LED, lemari walnut terbuka berlampu, meja panjang, lukisan bersandar
  const E = 5.83, zA = -10.43; K.bed(up2, E - 1.05, 0, zA + .54, -Math.PI / 2, 1.0, 1.98, { head: 0x8d8b86 }); const hb = K.grp(up2, E, 0, zA + .53, -Math.PI / 2);
  K.bx(hb, 1.06, 1.42, .03, K.fabric(0xb39f82, 0x5d4c38, .3), 0, 1.68, .015); [1.18, 1.5].forEach((y) => K.bx(hb, 1.06, .03, .2, wal, 0, y, .12, { h: true })); K.bx(hb, 1.06, .3, .02, dk, 0, 1.34, .035, { h: true }); K.bx(hb, .98, .012, .012, K.glow(0xffc27a, 3), 0, 1.478, .05, { cast: false }); K.wash(hb, 0, 2.4, .034, 0, 1.1, .85); K.frame(hb, -.15, 1.515, .11, .2, .22, 0); K.books(hb, .15, 1.195, .12, 2); K.vase(hb, .15, 1.25, .12, .08, 0x3a2620);
  K.wardrobe(up2, E - .26, 0, -8.6, -Math.PI / 2, 1.5, 2.5, .5); K.art(up2, "dark", 1.0, .95, 4.45, .5, -7.87, Math.PI, -.1); K.wash(up2, 4.3, 2.75, -7.815, Math.PI, 1.6, 1.8);
  const d2 = K.grp(up2, 3.3, 0, -9.55, -Math.PI / 2); K.bx(d2, 1.1, .04, .5, wal, 0, .74, 0, { h: true }); K.bx(d2, .04, .72, .46, dk, -.5, .36, 0); K.bx(d2, .04, .72, .46, dk, .5, .36, 0); K.books(d2, .25, .76, -.05, 2, .4);
  // kamar depan: ranjang empuk, panel lamel krem, lukisan, cermin setengah lingkaran + meja rias + pouf hijau, lemari walnut, rak marmer, karpet motif, tirai voil
  const zb = -5.42, fw = K.fabric(0xc9b697, 0x6d5a42, .28); K.slats(up2, E - .012, 0, -6.02, -Math.PI / 2, 3.22, 2.28, 16, fw, .022, fw, .1); K.rug(up2, 4.35, .004, -5.75, 2.5, 2.4, "brick"); K.bed(up2, E - 1.12, 0, zb, -Math.PI / 2, 1.6, 2.0, { soft: true, throw: 0xc4b49c });
  K.art(up2, "land", .98, .98, E - .05, 1.68, zb, -Math.PI / 2); K.wash(up2, E - .04, 2.75, zb, -Math.PI / 2, 1.9, 1.9);
  const hm = new THREE.Shape(); hm.moveTo(0, -.52); hm.absarc(0, 0, .52, -Math.PI / 2, Math.PI / 2, false); hm.lineTo(0, -.52); const vz = -7.1; K.mirror(up2, new THREE.ShapeGeometry(hm, 40), E - .05, 1.42, vz, -Math.PI / 2);
  const vn = K.grp(up2, E - .24, 0, vz + .32, -Math.PI / 2); K.bx(vn, .68, .04, .42, wal, 0, .8, 0, { h: true }); K.bx(vn, .04, .78, .4, dk, .32, .39, 0); K.bx(vn, .6, .012, .012, K.glow(0xffc27a, 3), 0, .775, -.17, { cast: false }); K.vase(vn, .22, .82, .02, .16, 0xf0ebe2, "cyl"); K.twigs(vn, .22, .95, .02, .3, 0x9a4a26, 8, .014); K.pouf(up2, E - .62, 0, vz + .34);
  K.wardrobe(up2, 4.98, 0, -7.42, 0, 1.6, 2.6, .48); K.litShelf(up2, 3.93, 0, -7.42, 0, .48, 2.6, .46, [.45, .85, 1.45, 1.85, 2.2]);
  K.glassWin(up2, 4.45, 0, -4.3, 2.55, 2.28, Math.PI, 3); K.sheer(up2, 4.55, .01, -4.52, 2.3, HU - .05, Math.PI); K.sheer(up2, 5.62, .01, -4.48, .32, HU - .05, Math.PI, { solid: 0xa9977e }); K.sheer(up2, 3.24, .01, -4.48, .3, HU - .05, Math.PI, { solid: 0xa9977e });
  K.glassWin(up2, 3.42, 1.0, -10.5, .62, 1.1, 0, 1); K.sheer(up2, 3.45, .05, -10.36, .85, HU - .1);
  // kamar mandi lantai 2 (video): bata putih, lantai gelap, pemanas air Modena, keran hitam, jendela tinggi sempit, cermin bulat
  const yb = Y2 + 2.7;
  wallTile(up, "x", -5.73, 1.07, 2.2, Y2, yb, 1); wallTile(up, "z", 1.07, -5.8, -4.3, Y2, yb, 1); wallTile(up, "z", 2.88, -5.8, -4.3, Y2, yb, -1); wallTile(up, "x", -4.37, 1.07, 2.88, Y2, yb, -1);
  toilet(up, 1.75, Y2, -4.62, Math.PI, 0xf7f7f7);
  const wh = new THREE.Group(); wh.position.set(1.5, Y2 + 2.05, -5.58); wh.add(box(.46, .6, .26, M(0xf6f6f6, .3), 0, 0, 0)); wh.add(box(.18, .34, .02, M(0x1b3350, .3), .1, .04, .14)); wh.add(cyl(.05, .05, .02, M(0xcfd2d6, .3, { metalness: .8 }), -.1, -.1, .14, 12)); wh.add(cyl(.012, .012, .3, M(0xcfd2d6, .3, { metalness: .8 }), -.1, -.45, .0, 6)); wh.add(cyl(.012, .012, .3, M(0xcfd2d6, .3, { metalness: .8 }), .08, -.45, .0, 6)); up.add(wh);
  up.add(box(.06, .1, .22, blackM(), 1.12, Y2 + 1.1, -4.9, false)); up.add(cyl(.012, .012, .12, blackM(), 1.14, Y2 + 1.1, -4.9, 6));                   // keran hitam
  up.add(plane(.28, 1.8, glowM(0xf4f9ff, 1.1), 2.52, Y2 + 1.35, -4.375, Math.PI));                                                                        // jendela tinggi buram
  roundMirror(up, 2.86, Y2 + 1.55, -5.1, -Math.PI / 2, .3); 
  ac(up, 3.13, YC - .3, -5.3, Math.PI / 2); [[4.4, -9.4], [5.2, -8.6], [4.0, -5.6], [5.2, -5.4], [1.9, -7.0], [1.9, -8.3], [2.0, -5.0]].forEach(([x, z]) => K.spot(up, x, YC, z));
  [[4.0, -9.2], [4.2, -5.9], [1.9, -6.9]].forEach(([x, z]) => { const l = new THREE.PointLight(0xffe0b4, 4, 6, 2); l.position.set(x, YC - .45, z); up.add(l); });
  // plafon lantai 2 + atap pelana (disembunyikan pada tampak atas lantai 2)
  const c2 = plane(5.75, 6.2, M(0xf6f6f4, 1), 3.025, YC, -7.4); c2.rotation.x = Math.PI / 2; c2.name = "ceil2"; up.add(c2);
  const roofM = new THREE.MeshStandardMaterial({ map: rep(canvasTex(128, 128, (cx, w, h) => { cx.fillStyle = "#4f5768"; cx.fillRect(0, 0, w, h); cx.fillStyle = "#3b4252"; for (let y = 0; y < h; y += 12) cx.fillRect(0, y, w, 2); }), 4, 4), roughness: .6 });
  [-1, 1].forEach((sd) => { const len = Math.hypot(2.95, 1.6) + .3, r = box(len, .16, 7.0, roofM, 3.025 + sd * 1.5, YC + .8, -7.4); r.rotation.z = -sd * Math.atan2(1.6, 2.95); r.name = "ceil2"; up.add(r); });
  const gz = [-10.5, -4.2]; gz.forEach((z) => { const sh = new THREE.Shape(); [[-2.95, 0], [2.95, 0], [0, 1.6]].forEach(([a, b], i) => i ? sh.lineTo(a, b) : sh.moveTo(a, b)); const gm = new THREE.Mesh(new THREE.ShapeGeometry(sh), wall); gm.position.set(3.025, YC, z + (z > -5 ? -.04 : -.02)); gm.rotation.y = z > -5 ? 0 : Math.PI; gm.name = "ceil2"; up.add(gm); });
  // atap slate di atas kamar tidur lantai 1 (terlihat dari lantai 2)
  const sr = box(3.4, .16, 2.85, new THREE.MeshStandardMaterial({ map: rep(canvasTex(128, 128, (cx, w, h) => { cx.fillStyle = "#4a4d55"; cx.fillRect(0, 0, w, h); cx.fillStyle = "#383b42"; for (let y = 0; y < h; y += 16) { cx.fillRect(0, y, w, 2); for (let x = (y / 16 % 2) * 16; x < w; x += 32) cx.fillRect(x, y, 2, 16); } }), 5, 4), roughness: .6 }), 1.7, H + .1, -10.4); up.add(sr);
}

// ---------- fasad depan: disamakan dengan foto utama Arnica (papan kayu gelap bawah, panel putih-biru atas, pelana kayu vertikal, balkon abu gelap) ----------
function frontFacade(g) {
  const plankT = () => rep(canvasTex(128, 128, (c, w, h) => { for (let y = 0, i = 0; y < h; y += 16, i++) { c.fillStyle = i % 2 ? "#6a5545" : "#5d4a3c"; c.fillRect(0, y, w, 15); c.fillStyle = "rgba(40,28,20,.5)"; c.fillRect(0, y + 15, w, 1); } for (let i = 0; i < 80; i++) { c.fillStyle = "rgba(30,20,12,.15)"; c.fillRect(rnd() * w, rnd() * h, 10 + rnd() * 20, 1); } }), 1, 1);
  const panelT = () => canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#e1e1dd"; c.fillRect(0, 0, w, h); c.strokeStyle = "#b5b6b8"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(w * .35, 0); c.lineTo(w * .35, h * .55); c.moveTo(0, h * .55); c.lineTo(w * .62, h * .55); c.stroke(); });
  const vWood = () => rep(canvasTex(128, 128, (c, w, h) => { for (let x = 0; x < w; x += 12) { c.fillStyle = (x / 12) % 2 ? "#5a4636" : "#6b5543"; c.fillRect(x, 0, 11, h); c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(x + 11, 0, 1, h); } }), 1, 1);
  const seg = (tex, x0, x1, y0, y1, z, rx, ry) => { const w = x1 - x0, h = y1 - y0; if (w < .02 || h < .02) return; const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / rx, h / ry); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .75 })); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); g.add(m); };
  const pl = plankT(), pn = panelT(), vw = vWood();
  const zL = ZF + .09, zU = -4.2, X1 = WX + .1, grey = M(0x4e4f53, .7), dgrey = M(0x45464a, .7);
  // ---- lantai bawah: papan kayu, pintu oranye berbingkai krem, jendela bersinar ----
  seg(pl, 0, 1.6, 0, H, zL, 1.3, 1.0); seg(pl, 1.6, 2.9, 0, .9, zL, 1.3, 1.0); seg(pl, 1.6, 2.9, 2.3, H, zL, 1.3, 1.0); seg(pl, 2.9, 4.55, 0, H, zL, 1.3, 1.0); seg(pl, 4.55, 5.75, 2.2, H, zL, 1.3, 1.0); seg(pl, 5.75, X1, 0, H, zL, 1.3, 1.0);
  const winG = canvasTex(128, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#ffe9b8"); gr.addColorStop(1, "#ffd48a"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,.65)"; c.fillRect(w * .12, h * .12, w * .2, h * .6); c.fillRect(w * .68, h * .12, w * .2, h * .6); c.strokeStyle = "#8a6a3a"; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke(); });
  g.add(plane(1.3, 1.4, new THREE.MeshStandardMaterial({ map: winG, emissive: 0xffffff, emissiveMap: winG, emissiveIntensity: .5 }), 2.25, 1.6, zL + .01)); g.add(box(1.36, .05, .05, M(0x2a2420, .5), 2.25, .9, zL + .02, false)); g.add(box(1.36, .05, .05, M(0x2a2420, .5), 2.25, 2.3, zL + .02, false));
  g.add(box(1.2, 2.2, .04, M(0xc9a87c, .7), 5.15, 1.1, zL + .01));                                                            // bingkai krem
  const doorT = canvasTex(64, 128, (c, w, h) => { c.fillStyle = "#d98a4e"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { c.fillStyle = "rgba(120,60,20,.25)"; c.fillRect(x, 0, 1, h); } });
  g.add(plane(.82, 2.1, new THREE.MeshStandardMaterial({ map: doorT, roughness: .6 }), 5.15, 1.05, zL + .035)); g.add(box(.96, .07, .1, M(0x46464a, .5), 5.15, 2.25, zL + .06, false));
  // ---- pilaster putih dengan alas abu gelap + jendela kecil bersinar di lantai atas ----
  [[-.1, 0], [W + .1, 1]].forEach(([x]) => { g.add(box(.3, 6.04, .75, M(0xd7d8d4, .8), x, 3.02, -4.65)); g.add(box(.34, .6, .8, dgrey, x, .3, -4.65)); });
  g.add(box(W + .2, .2, .1, dgrey, W / 2, H + .1, zL + .04, false));
  // ---- lantai atas: panel abu muda berbingkai abu gelap ----
  const yT = Y2 + HU;
  seg(pn, 0, 3.15, Y2, yT, zU, 1.6, 1.6); seg(pn, 3.15, 5.75, Y2 + 2.3, yT, zU, 1.6, 1.6); seg(pn, 5.75, X1, Y2, yT, zU, 1.6, 1.6);
  const fr = (x0, y0, x1, y1, t = .12) => { g.add(box(Math.abs(x1 - x0) + .0, t, .08, grey, (x0 + x1) / 2, y0, zU + .04, false)); };
  g.add(box(.14, yT - Y2 + .05, .08, grey, .04, (Y2 + yT) / 2, zU + .04, false)); g.add(box(.14, yT - Y2 + .05, .08, grey, W - .04, (Y2 + yT) / 2, zU + .04, false)); g.add(box(W, .12, .08, grey, W / 2, yT + .02, zU + .04, false));
  // ---- pelana kayu vertikal dengan bingkai abu tebal ----
  const gb = new THREE.Shape(); [[0, yT], [W, yT], [W / 2, yT + 1.8]].forEach(([a, b], i) => i ? gb.lineTo(a, b) : gb.moveTo(a, b));
  const gbm = new THREE.Mesh(new THREE.ShapeGeometry(gb), new THREE.MeshStandardMaterial({ map: (() => { const t = vw.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); return t; })(), roughness: .8 })); gbm.position.set(0, 0, zU + .05); gbm.name = "ceil2"; g.add(gbm);
  const edge = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0), e = box(l, .16, .1, grey, (x0 + x1) / 2, (y0 + y1) / 2, zU + .06, false); e.rotation.z = Math.atan2(y1 - y0, x1 - x0); e.name = "ceil2"; g.add(e); };
  edge(0, yT, W / 2, yT + 1.8); edge(W / 2, yT + 1.8, W, yT);
  // ---- dinding kaca peach lebar: gradasi hangat, persegi terang, kisi tipis; kanopi gelap di atasnya ----
  const glT = canvasTex(256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#fbdcae"); gr.addColorStop(1, "#f0b76e"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,240,215,.7)"; [[.06, .22, .12, .1], [.3, .3, .1, .12], [.5, .16, .14, .1], [.72, .26, .12, .12], [.84, .52, .1, .1], [.14, .56, .12, .1]].forEach(([x, y, a, b]) => c.fillRect(w * x, h * y, w * a, h * b)); });
  g.add(plane(2.6, 2.3, new THREE.MeshStandardMaterial({ map: glT, emissive: 0xffffff, emissiveMap: glT, emissiveIntensity: .55 }), 4.45, Y2 + 1.15, zU + .01));
  [3.15, 3.8, 4.45, 5.1, 5.75].forEach((x) => g.add(box(.04, 2.3, .05, M(0x2a2a2e, .4), x, Y2 + 1.15, zU + .04, false))); g.add(box(2.7, .05, .05, M(0x2a2a2e, .4), 4.45, Y2 + 2.3, zU + .04, false));
  g.add(box(2.85, .22, .22, grey, 4.45, Y2 + 2.42, zU + .1, false));
  // ---- balkon: slab abu gelap tebal + pagar vertikal rapat ----
  g.add(box(3.25, .34, 1.1, grey, 4.45, Y2 - .1, -3.8)); g.add(box(3.25, .08, 1.12, M(0x3c3d41, .7), 4.45, Y2 + .08, -3.8, false));
  for (let i = 0; i <= 30; i++) g.add(box(.025, .98, .025, M(0x16161a, .4), 2.88 + i * .1, Y2 + .55, -3.3, false)); g.add(box(3.1, .05, .05, M(0x16161a, .4), 4.45, Y2 + 1.04, -3.3, false)); g.add(box(3.1, .04, .04, M(0x16161a, .4), 4.45, Y2 + .2, -3.3, false));
}

export function build() {
  const g = new THREE.Group();
  const wall = K.mat(0xf3e9d8, .95), side = M(0xd9d9d6, .95);
  // tanah
  const gm = matTex(grassTex(16, 16), 1), gy = -.002;                                    // tanah berlubang di area kolam
  const gpiece = (w, d, x, z) => { const m = plane(w, d, gm, x, gy, z); m.rotation.x = -Math.PI / 2; g.add(m); };
  gpiece(40, 12.85, 3, -21.075); gpiece(40, 12.4, 3, -5.6); gpiece(17.36, 2.85, -8.32, -13.225); gpiece(17.35, 2.85, 14.325, -13.225);
  const st = plane(40, 6, matTex(tileTex("#9a9ca0", "#8c8e92", "#7a7c80", 40, 4), .9), 3, -.001, 3.6); st.rotation.x = -Math.PI / 2; g.add(st);
  // lantai rumah: ruang tamu & makan (ubin putih), kamar tidur (ubin putih)
  const ftile = matTex(tileTex("#ecebe6", "#e2e1dc", "#c9c8c2", 14, 14), .22);
  K.floorPl(g, .08, WX - .08, ZB, ZF, .006, K.tile());
  // plafon (disembunyikan pada "Tampak Atas")
  const cl = (w, d, x, z, y) => { const c = plane(w, d, M(0xf6f6f4, 1), x, y, z); c.rotation.x = Math.PI / 2; c.name = "ceil"; g.add(c); };
  cl(WX - 1.0, ZF - ZB, (WX + 1.0) / 2, (ZF + ZB) / 2, H); cl(.9, STZ1 - ZB, .55, (STZ1 + ZB) / 2, H);                       // lubang tangga dibiarkan terbuka
  // dinding kiri/kanan kavling, belakang rumah, depan rumah, partisi
  const lw = M(0xf6f6f8, .95); g.add(box(.12, 3.0, 15.0, lw, -.0, 1.5, -7.5)); g.add(box(.16, 3.0, 15.0, lw, W, 1.5, -7.5)); g.add(box(W + .16, 3.0, .16, lw, W / 2, 1.5, -15.0));
  g.add(box(.16, H, ZF - ZB, wall, .0, H / 2, (ZF + ZB) / 2)); g.add(box(.16, H, ZF - ZB, wall, WX, H / 2, (ZF + ZB) / 2));
  wallWithOpenings(g, wall, "x", ZB, 0, WX, H, [[2.1, 2.84, 2.32, 0], [3.1, 5.8, H, 0]], 0, .16);                       // dinding belakang: jendela kamar; teras dapur terbuka ke kolam
  wallWithOpenings(g, wall, "x", ZF, 0, WX, H, [[1.6, 2.9, 2.3, .9], [4.7, 5.6, 2.15, 0]], 0, .16);                // dinding depan: jendela ruang makan + pintu utama
  wallWithOpenings(g, wall, "x", ZM, 0, WX, H, [[2.1, 2.9, 2.1], [3.07, 4.95, H]], 0, .14);                          // pintu kamar tidur + dapur terbuka
  g.add(box(.14, H, -ZM + ZB - 0.0, wall, 3.0, H / 2, (ZM + ZB) / 2));                                              // dinding kamar tidur / dapur
  g.add(box(.14, H, 1.25, wall, 1.8, H / 2, -8.42));                // kamar mandi: dinding timur & selatan (dengan pintu)
  wallWithOpenings(g, wall, "x", -7.78, 0, 1.8, H, [[1.12, 1.76, 2.1]], 0, .12);
  living(g); bedroom(g); bathroom(g); kitchen(g); carportGarden(g); pool(g);
  const ext = buildArnica(); ext.position.set(EXT_X, 0, 0); g.add(ext);                                    // model tampak luar Arnica yang asli, dipakai untuk tombol Tampak Depan
  const up = new THREE.Group(); up.name = "upper"; g.add(up); floor2(up); const fx = new THREE.Group(); fx.name = "upper"; g.add(fx); frontFacade(fx);
  g.add(box(.23, .27, 3.0, wall, .1, H + .125, -6.35)); g.add(box(1.0, .27, .14, wall, .58, H + .125, -5.0));             // sambungan dinding ruang tangga antar lantai
  const fk = K.mat(0x17161a, .45); [[2.12, 2.12], [2.88, 2.12]].forEach(([x]) => g.add(box(.05, 2.12, .17, fk, x, 1.06, ZM))); g.add(box(.81, .05, .17, fk, 2.5, 2.1, ZM));   // kusen kamar lt.1
  g.add(new THREE.HemisphereLight(0xffecd2, 0xa88a64, .95));
  const sun = new THREE.DirectionalLight(0xffdca6, .6); sun.position.set(-3, 16, -1); sun.target.position.set(3, 0, -7.5); sun.name = "sun"; g.add(sun, sun.target);
  return g;
}

export const ROOMS = [
    { walk: false, key: "carport", label: "Tampak Depan",  floor: 1, pos: [EXT_X - 10, 3.2, 40], look: [EXT_X, 5.5, 0], fov: 34, hide: [], photos: [] },
  { key: "tamu", mark: [4.7, -6.9],    label: "Ruang Tamu",    floor: 1, pos: [1.25, 1.4, -7.15], look: [5.9, 1.3, -7.3], fov: 72, photos: ["tamu1", "tamu2"] },
  { key: "makan", mark: [2.1, -6.2],   label: "Makan & Tangga", floor: 1, pos: [3.75, 1.4, -6.0], look: [.6, 1.35, -6.55], fov: 72, photos: ["makan1", "makan2"] },
  { key: "dapur", mark: [4.4, -10.1],   label: "Dapur",         floor: 1, pos: [3.45, 1.4, -9.95], look: [5.9, 1.35, -9.98], fov: 78, photos: ["dapur"] },
  { key: "tidur", mark: [1.7, -10.4],   label: "Kamar / Kerja", floor: 1, pos: [2.78, 1.45, -10.0], look: [.1, 1.15, -10.3], fov: 72, photos: ["kamar-lt1"] },
  { key: "mandi", mark: [0.9, -8.4],   label: "Kamar Mandi",   floor: 1, pos: [1.3, 1.55, -7.95], look: [.85, 1.05, -9.0], fov: 86, photos: ["mandi1"] },
  { key: "kolam", mark: [3, -13.2],   label: "Kolam Renang",  floor: 1, pos: [4.5, 1.6, -10.75], look: [2.7, -.2, -14.2], fov: 80, photos: ["kolam"] },
  { walk: false, key: "atas",    label: "Denah Lt. 1",   floor: 1, pos: [3.0, 17.5, -7.5], look: [3.0, 0, -7.51],   fov: 50, hide: ["ceil", "upper"], photos: [] },
  { key: "santai", mark: [2, -7.4],  label: "Ruang Kerja (Lt.2)", floor: 2, pos: [2.78, Y2 + 1.45, -6.75], look: [.2, Y2 + 1.1, -6.75], fov: 72, photos: ["santai1", "santai2"] },
  { key: "tidur1", mark: [4.3, -9.1],  label: "Kamar Belakang (Lt.2)", floor: 2, pos: [3.12, Y2 + 1.5, -9.0], look: [5.9, Y2 + 1.15, -9.25], fov: 76, photos: ["kamar1"] },
  { key: "tidur2", mark: [4.3, -6],  label: "Kamar Utama Depan (Lt.2)", floor: 2, pos: [3.1, Y2 + 1.45, -5.75], look: [5.9, Y2 + 1.15, -6.15], fov: 78, photos: ["kamar2a", "kamar2b"] },
  { key: "mandi2", mark: [1.9, -5],  label: "Kamar Mandi (Lt.2)", floor: 2, pos: [2.55, Y2 + 1.6, -5.6], look: [1.3, Y2 + .8, -4.5], fov: 100, photos: ["mandi2", "mandi2b"] },
  { key: "balkon", mark: [4.4, -3.75],  label: "Balkon",        floor: 2, pos: [4.4, Y2 + 1.55, -3.95], look: [4.4, Y2 + .1, .5], fov: 85, photos: [] },
  { walk: false, key: "atas2",   label: "Denah Lt. 2",   floor: 2, pos: [3.0, 17.5, -7.5], look: [3.0, 0, -7.51],   fov: 50, hide: ["ceil2"], photos: [] },
];
const WALK = { speed: 1.7, maket: { x: [-.12, W + .12], z: [-15.12, 0], target: [3, 2.2, -7.5], radius: 8.2, split: Y2 - .02, cut: Y2 + HU + .02 }, stairs: { up: "santai", down: "makan" }, floors: { 1: { eye: 1.55, x: [.25, WX - .25], z: [-11.7, ZF - .25], pass: [[1.14, 1.74, -8.25, -7.35]],
  zones: [["kolam", [0, 6, -15, ZB]], ["tidur", [0, 3, ZB, ZM]], ["dapur", [3, 6, ZB, ZM]], ["mandi", [0, 1.8, ZM, -7.78]], ["tamu", [1.8, 6, ZM, -7.78]], ["tamu", [3.2, 6, -7.78, 0]], ["makan", [0, 3.2, -7.78, 0]]] }, 2: { eye: Y2 + 1.55, x: [.25, WX - .25], z: [-10.25, -3.45], pass: [[3.5, 5.4, -5.0, -3.6]], holes: [[0, 1.06, STZ1, -5.0]],
  zones: [["balkon", [0, 6, -4.3, 0]], ["tidur1", [2.95, 6, -11, -7.74]], ["tidur2", [2.95, 6, -7.74, -4.3]], ["mandi2", [1, 2.95, -5.8, -4.3]], ["santai", [0, 2.95, -11, -4.3]]] } } };
export function mountInterior(el, onRoom) { return mountWith(el, onRoom, build, ROOMS, { bg: 0xcfe2f0, walk: WALK, rich: true }); }
