// Interior 3D ARNICA POOL, mengikuti denah lantai 1 (assets/interior/arnica-pool/denah.jpg). Kavling 6 x 15 m, depan (jalan) di z=0, ke belakang z negatif.
// Urutan dari depan: carport + taman, ruang tamu & makan (tangga di kiri), kamar mandi tamu, kamar tidur, dapur terbuka + teras kayu, lalu
// kolam renang di belakang yang TANPA ATAP (terbuka ke langit). Lantai 2 tidak dimodelkan; tangga naik menembus plafon.
import * as THREE from "./vendor/three.module.js";
import { canvasTex } from "./house3d.js";
import { car } from "./house3d-more.js";
import { mountWith, M, emi, rnd, rep, box, cyl, sph, plane, curtain, windowDaylight, doorFrame, wallWithOpenings, downlight, plant, orchid, framedArt, ac, marbleTex, duvetTex } from "./interior-newgwen.js";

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
const woodM = (c = 0xc98e5e) => M(c, .6);
const cushion = (c = 0xf0dcc0) => M(c, 1);

// ---------- bagian dalam ----------
function living(g) {
  // karpet + meja kopi kayu + vas bunga
  const rugX = 4.3 / 1.0, rx = (572 + 688) / 2 / 133.7, rz = px(0, (960 + 1112) / 2)[1];
  const rug = plane(.86, 1.14, matTex(rugTex(), 1), rx, .012, rz); rug.rotation.x = -Math.PI / 2; g.add(rug);
  g.add(box(.55, .38, .7, woodM(0xd9a06c), rx, .2, rz)); g.add(box(.5, .02, .6, M(0xf0e2cc, 1), rx, .4, rz));
  for (let i = 0; i < 6; i++) g.add(sph(.05, M([0xe86a8a, 0xf0a8c0, 0xffffff][i % 3], .8), rx + (i - 2.5) * .04, .5 + (i % 2) * .05, rz + (i % 3 - 1) * .04));
  // sofa kayu 3 dudukan (kiri meja), sofa 2 dudukan (depan), kursi tunggal (belakang)
  const sofa = (x, z, len, ry) => { const s = new THREE.Group(); s.add(box(len, .28, .78, woodM(0xd9a06c), 0, .26, 0)); s.add(box(len, .5, .14, woodM(0xd9a06c), 0, .62, -.32)); [-1, 1].forEach((d) => s.add(box(.12, .42, .78, woodM(0xd9a06c), d * (len / 2 - .06), .5, 0)));
    for (let i = 0; i < Math.round(len / .6); i++) { s.add(box(.55, .14, .62, cushion(), -len / 2 + .35 + i * .6, .47, .04)); s.add(box(.5, .34, .1, cushion(0xe9d2b0), -len / 2 + .35 + i * .6, .72, -.22)); }
    s.position.set(x, 0, z); s.rotation.y = ry; g.add(s); };
  const [s1x, s1z] = px((478 + 550) / 2, (945 + 1125) / 2); sofa(s1x, s1z, 1.3, Math.PI / 2);                 // menghadap ke kanan (ke arah TV/meja)
  const [s2x, s2z] = px((577 + 685) / 2, (872 + 940) / 2); sofa(s2x, s2z, .8, Math.PI);
  const [s3x, s3z] = px((590 + 660) / 2, (1140 + 1210) / 2); sofa(s3x, s3z, .55, 0);
  // lemari TV kayu memanjang di dinding kanan
  const [tx, tz] = px(755, (812 + 1185) / 2); g.add(box(.42, .7, 2.8, matTex(woodTex(), .6), WX - .26, .36, tz)); g.add(box(.04, .06, 1.2, M(0x2a2a2e, .5), WX - .5, .55, tz));
  const tvm = box(.05, .7, 1.2, M(0x0b0c10, .15, { metalness: .5 }), WX - .12, 1.5, tz); g.add(tvm);
  // meja makan kayu + 4 kursi bantalan merah muda
  const [dx, dz] = px((272 + 420) / 2, (1068 + 1155) / 2); g.add(box(1.1, .05, .65, matTex(woodTex(), .5), dx, .75, dz)); [[-.5, -.28], [.5, -.28], [-.5, .28], [.5, .28]].forEach(([a, b]) => g.add(box(.05, .74, .05, woodM(0xb97a4a), dx + a, .37, dz + b)));
  [[-.28, -1], [.28, -1], [-.28, 1], [.28, 1]].forEach(([a, sgn]) => { const c = new THREE.Group(); c.add(box(.42, .05, .42, M(0xe9b4c4, 1), 0, .46, 0)); c.add(box(.42, .5, .05, woodM(0xb97a4a), 0, .72, sgn * .2)); [[-.18, -.18], [.18, -.18], [.18, .18], [-.18, .18]].forEach(([p, q]) => c.add(box(.04, .46, .04, woodM(0xb97a4a), p, .23, q))); c.position.set(dx + a, 0, dz + sgn * .62); g.add(c); });
  for (let i = 0; i < 6; i++) g.add(sph(.05, M([0xe86a8a, 0xf0a8c0, 0xffffff][i % 3], .8), dx - .35 + (i % 3) * .05, .88 + (i % 2) * .06, dz + (i % 2 - .5) * .1)); g.add(cyl(.05, .06, .14, M(0xdde4e6, .3), dx - .35, .84, dz));
  // tangga lurus naik ke belakang (kiri), wastafel & mesin cuci di bawahnya
  const st = new THREE.Group(); const n = 16, run = 2.35 / n, rise = (H + .25) / n; for (let i = 0; i < n; i++) st.add(box(.95, .06, run + .02, woodM(0xe8c9a0), .62, (i + 1) * rise - .03, ZF - .25 - i * run - run / 2)); for (let i = 0; i < n; i++) st.add(box(.95, rise, .02, M(0xd8d8d6, .6), .62, (i + .5) * rise, ZF - .25 - i * run));
  st.add(box(.04, .9, 2.4, M(0x2a2a2e, .4), .1, 1.9, ZF - 1.5).clone()); const rail = box(.04, .06, 2.4, M(0x2a2a2e, .4), 1.1, 1.0, ZF - 1.5); rail.rotation.x = Math.atan2(-H * .9, 2.35) * 0; g.add(rail); g.add(st);
  const [wx, wz] = px(180, 1150); g.add(box(.6, .85, .55, M(0xf4f6fa, .3), wx + .05, .43, wz + .22)); g.add(cyl(.2, .16, .12, M(0xf0f0f0, .3), wx - .1, .95, wz - .5)); g.add(box(.5, .08, .4, M(0xe4e4e6, .4), wx - .1, .86, wz - .5)); g.add(cyl(.015, .015, .25, M(0xcfd2d6, .2, { metalness: .9 }), wx - .1, 1.05, wz - .6));
  // tanaman + lukisan + lampu gantung
  plant(g, 4.2, ZF - .5, 1.1, 0x4f8a3a); framedArt(g, .8, 1.0, 3.2, 1.6, ZM + .08, 0, "flower");
  const pend = new THREE.Group(); pend.position.set(2.6, 2.55, -6.4); pend.add(cyl(.006, .006, .45, M(0x333), 0, .22, 0)); pend.add(new THREE.Mesh(new THREE.CylinderGeometry(.08, .3, .26, 20, 1, true), M(0xf6efe0, .8, { emissive: 0xffe6b0, emissiveIntensity: .8, side: THREE.DoubleSide }))); const pl = new THREE.PointLight(0xffe5b0, .8, 7, 2); pl.position.y = -.2; pend.add(pl); g.add(pend);
  [[1.9, -6.0], [3.4, -6.0], [4.8, -6.0], [1.9, -8.0], [3.4, -8.0], [4.8, -8.0]].forEach(([x, z]) => downlight(g, x, H, z));
}
function bedroom(g) {
  const [bx] = px(175, 0), bz = px(0, 578)[1];                                                                // kasur: kepala di kiri (dinding), memanjang ke kanan
  g.add(box(.32, 1.0, 1.7, woodM(0xd9a06c), .35, .6, bz)); g.add(box(1.95, .3, 1.55, M(0xe9e6df, 1), 1.38, .2, bz)); g.add(box(1.9, .2, 1.5, new THREE.MeshStandardMaterial({ map: duvetTex(), roughness: 1 }), 1.38, .45, bz));
  g.add(box(1.0, .02, 1.5, M(0xb8b9bd, 1), 1.9, .57, bz)); [-.45, .45].forEach((d) => g.add(box(.3, .45, .55, M(0xf6f4ee, 1), .75, .62, bz + d)));
  const [sx, sz] = px(52, 700); g.add(box(.42, .45, .42, woodM(0xd9a06c), sx + .15, .23, sz)); const [wx, wz] = px(120, 760); g.add(box(1.4, .75, .4, woodM(0xd9a06c), wx + .5, .38, wz + .0)); g.add(box(1.3, .03, .36, M(0xf0e2cc, 1), wx + .5, .77, wz));
  const [tx, tz] = px(364, 575); g.add(box(.4, 2.2, 1.4, woodM(0xd9a06c), 2.58, 1.1, tz)); g.add(box(.02, 2.1, .02, M(0x2a2a2e, .4), 2.38, 1.1, tz));            // lemari tinggi
  windowDaylight(g, .55, 1.4, 2.55, 1.0, ZB + .08, 0, 0x2a2a2e, [2, 3]); curtain(g, 2.55, .9, ZB + .12, .9, 2.0, 0); ac(g, 1.3, 2.5, ZB + .1, 0);
  g.add(sph(.12, M(0xe9b4c4, 1), 1.6, .68, bz)); orchid(g, sx + .15, .45, sz); downlight(g, 1.3, H, -10.2);
}
function bathroom(g) {
  const bx0 = .16, bx1 = 1.8, bz0 = -9.05, bz1 = -7.78; const tl = matTex(tileTex("#a9acb0", "#9a9da1", "#8a8d91", 6, 3), .35);
  const fl = plane(bx1 - bx0, bz0 - bz1, tl, (bx0 + bx1) / 2, .01, (bz0 + bz1) / 2); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const wc = new THREE.Group(); wc.position.set(.55, 0, -8.7); wc.add(cyl(.2, .14, .4, M(0xf8f8f8, .15), 0, .2, 0)); const st = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .04, 20), M(0xf4f4f4, .15)); st.position.set(0, .42, .12); st.scale.z = 1.25; wc.add(st); wc.add(box(.38, .45, .18, M(0xf8f8f8, .15), 0, .6, -.2)); g.add(wc);
  g.add(box(.5, .08, .4, M(0xf0f0f2, .2), 1.4, .85, -8.9)); g.add(cyl(.015, .015, .2, M(0xcfd2d6, .2, { metalness: .9 }), 1.4, .98, -9.0)); g.add(box(.46, .5, .02, M(0xdfe6ea, .05, { metalness: .8 }), 1.4, 1.4, -9.03)); downlight(g, 1.0, 2.6, -8.4);
}
function kitchen(g) {
  const kx0 = 3.1, kx1 = 5.85, kz0 = ZM, kz1 = -10.5; const ft = matTex(tileTex("#8c8e92", "#7e8084", "#686a6e", 5, 3), .5);
  const fl = plane(kx1 - kx0, kz0 - kz1, ft, (kx0 + kx1) / 2, .01, (kz0 + kz1) / 2); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const [cx, cz] = px(740, 690);
  const kg = new THREE.Group(); kg.position.set(WX - .35, 0, cz); kg.rotation.y = -Math.PI / 2;                        // lokal +z = menghadap ke barat; lokal +x = ke selatan
  const wal = walnutM(2, 1), white = M(0xf4f5f6, .25), steel = M(0xcfd2d6, .2, { metalness: .9 });
  kg.add(box(1.5, .84, .6, wal, 0, .42, 0)); [-.37, .37].forEach((x) => { kg.add(box(.72, .78, .02, walnutM(1, 1), x, .43, .31)); kg.add(box(.02, .78, .03, M(0x2a1c12, .6), x + (x < 0 ? .36 : -.36), .43, .32)); });
  kg.add(box(1.52, .05, .62, white, 0, .865, 0)); kg.add(box(1.5, .75, .02, new THREE.MeshStandardMaterial({ map: marbleSplash(), roughness: .3 }), 0, 1.0 + .55 * 0 + .38, -.29));
  kg.add(box(.5, .015, .4, steel, -.42, .895, .02)); kg.add(cyl(.015, .015, .3, M(0x16161a, .4), -.42, 1.04, -.22)); const sp = box(.16, .02, .05, M(0x16161a, .4), -.42, 1.19, -.12); kg.add(sp);   // keran hitam melengkung
  kg.add(box(.5, .015, .4, M(0x16161a, .3), .4, .895, .02)); [-.1, .1].forEach((d) => kg.add(cyl(.05, .05, .02, M(0x3a3a3e, .4), .4 + d, .91, .05))); kg.add(cyl(.12, .12, .13, M(0xf4f2ec, .3), .42, .98, .05)); kg.add(box(.05, .03, .03, M(0xc9a24a, .4, { metalness: .8 }), .32, 1.04, .05)); kg.add(box(.05, .03, .03, M(0xc9a24a, .4, { metalness: .8 }), .52, 1.04, .05));
  kg.add(box(.72, .12, .42, M(0x16161a, .3), .42, 1.62, -.07)); kg.add(box(.6, .02, .3, M(0x2a2a2e, .5), .42, 1.55, -.07));                                    // cerobong hitam
  kg.add(box(1.52, .02, .22, wal, 0, 1.34, -.19)); [-.2, .1, .3].forEach((x, i) => kg.add(cyl(.05, .05, .1, M([0xc98f6a, 0xe9e2d4, 0xd9a893][i], .6), x - .15 + i * .05, 1.4, -.19)));    // rak dengan toples
  kg.add(box(1.52, .6, .34, wal, 0, 2.0, -.13)); for (let i = 1; i < 4; i++) kg.add(box(.02, .58, .02, M(0x2a1c12, .6), -.76 + i * .38, 2.0, .045));                                    // lemari atas
  g.add(kg); plant(g, WX - .6, cz - .95, 1.4, 0x3f9a3a, 0x1a1a1e);
  // teras kayu di belakang dapur (di dalam dinding rumah)
  const dk = plane(kx1 - kx0, kz1 - (-11.8), matTex(deckTiles(9, 3), .6), (kx0 + kx1) / 2, .012, (kz1 - 11.8) / 2); dk.rotation.x = -Math.PI / 2; g.add(dk);
  g.add(box(.6, .45, .6, woodM(0xb97a4a), 4.8, .225, -11.05)); plant(g, 3.5, -11.1, 1.1, 0x4f8a3a); downlight(g, 4.4, H, -9.8); downlight(g, 4.4, H, -11.0);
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
  [[5.55, -12.15], [5.2, -12.0]].forEach(([x, z]) => plant(g, x, z, 2.0, 0x3f8a3a, 0x16161a)); plant(g, .5, -12.2, 1.2, 0x4f8a3a, 0x16161a);
}

const Y2 = H + .25, HU = 2.8, YC = Y2 + HU;                                                // lantai 2: permukaan lantai, tinggi dinding, plafon
const stripeTex = (a, b, c) => canvasTex(128, 128, (cx, w, h) => { for (let y = 0; y < h; y += 16) { cx.fillStyle = (y / 16) % 2 ? a : b; cx.fillRect(0, y, w, 15); cx.fillStyle = c; cx.fillRect(0, y + 7, w, 2); } });
const duvetGrey = () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#f5f4f2"; c.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(150,150,150,${.04 + rnd() * .08})`; c.fillRect(rnd() * w, rnd() * h, 24, 1.4); } c.fillStyle = "#9a9c9e"; c.fillRect(0, 100, w, 8); });
const linenGrey = () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = "#a9aaa8"; c.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(${130 + rnd() * 50},${130 + rnd() * 50},${128 + rnd() * 50},.5)`; c.fillRect(rnd() * w, rnd() * h, 3, 1); } });
const geoPillow = () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = "#f2efe8"; c.fillRect(0, 0, w, h); const cols = ["#2f3440", "#9a9ea8", "#e0b88a", "#c9ccd2"]; for (let i = 0; i < 12; i++) { c.fillStyle = cols[i % 4]; c.beginPath(); const x = (i % 4) * 16, y = Math.floor(i / 4) * 21; c.moveTo(x, y); c.lineTo(x + 16, y); c.lineTo(x + 8, y + 21); c.closePath(); c.fill(); } });
function bed2(up, cx, cz, len, wid, tex, ts, opt = {}) {                                // tempat tidur membujur ke arah x, kepala di sisi timur (+x)
  const b = new THREE.Group(); b.position.set(cx, Y2, cz);
  b.add(box(len, .3, wid, walnutM(1, 1), 0, .15, 0)); b.add(box(len - .15, .2, wid - .1, new THREE.MeshStandardMaterial({ map: duvetGrey(), roughness: 1 }), -.05, .4, 0));
  b.add(box(.14, .95, wid + .08, matTex(linenGrey(), 1), len / 2 + .02, .6, 0));                      // kepala ranjang kain abu
  const pill = (z, sz) => b.add(box(.3, .45, sz, M(0xf6f5f3, 1), len / 2 - .2, .7, z));
  if (opt.double) { pill(-wid * .27, .6); pill(wid * .27, .6); [-wid * .3, wid * .3].forEach((z) => { const q = box(.1, .4, .4, new THREE.MeshStandardMaterial({ map: geoPillow(), roughness: 1 }), len / 2 - .45, .72, z); q.rotation.y = .1; b.add(q); }); const fl = cyl(.17, .17, .1, M(0xf8f8f8, 1), len / 2 - .55, .72, 0, 8); fl.rotation.z = Math.PI / 2; b.add(fl); }
  else { pill(0, .55); }
  up.add(b);
}
function wardrobe2(up, x, z, w, d, face) {                                              // lemari walnut: kiri baju gantung + laci putih, kanan rak terbuka
  const g = new THREE.Group(); g.position.set(x, Y2, z); g.rotation.y = face > 0 ? 0 : Math.PI;
  const wal = walnutM(1, 2), HW = 2.35;
  const frontT = canvasTex(512, 640, (c, ww, hh) => {
    c.fillStyle = "#3d291d"; c.fillRect(0, 0, ww, hh);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${10 + rnd() * 30},${6 + rnd() * 18},${4 + rnd() * 10},.3)`; c.fillRect(rnd() * ww, rnd() * hh, 1.5, 12 + rnd() * 40); }
    c.fillStyle = "#2a1c12"; c.fillRect(ww * .66 - 3, 0, 6, hh); c.fillRect(0, hh * .28, ww * .66, 6); c.fillRect(0, hh * .72, ww * .66, 8);
    c.fillStyle = "#c4c0b8"; c.fillRect(24, hh * .36, ww * .62, 5);                                              // batang gantung
    const cl = ["#1d2230", "#2b2f3a", "#6b4630", "#8a8d95", "#d9b48a"]; cl.forEach((col, i) => { c.fillStyle = col; c.fillRect(46 + i * 64, hh * .38, 52, hh * .26); });
    c.fillStyle = "#f2f2f0"; c.fillRect(ww * .67 + 10, hh * .2, ww * .3, 18); c.fillRect(ww * .67 + 10, hh * .47, ww * .3, 18); c.fillRect(ww * .67 + 10, hh * .7, ww * .3, 18);   // rak + lipatan
    c.fillStyle = "#e9e9e6"; c.fillRect(ww * .67 + 24, hh * .12, ww * .2, 12); c.fillStyle = "#15151a"; c.fillRect(ww * .72, hh * .62, 40, 22);
    c.fillStyle = "#f6f6f4"; for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) c.fillRect(8 + q * (ww * .33) + (q ? 4 : 0), hh * .74 + r * (hh * .085), ww * .31, hh * .075);      // laci putih
  });
  g.add(box(w, HW, d, wal, 0, HW / 2, 0)); const fp = plane(w, HW, new THREE.MeshStandardMaterial({ map: frontT, roughness: .6 }), 0, HW / 2, d / 2 + .004); g.add(fp);
  up.add(g);
}
function floor2(up) {
  const wall = M(0xefefec, .95), white = M(0xf4f4f2, .9), ftile = matTex(tileTex("#ecebe6", "#e2e1dc", "#c9c8c2", 14, 14), .22), gtile = matTex(tileTex("#8c8e92", "#7e8084", "#686a6e", 5, 3), .4);
  const slab = (x0, x1, z0, z1, mat = ftile) => { const w = x1 - x0, d = z1 - z0; up.add(box(w, .25, d, M(0xe8e8e4, .9), (x0 + x1) / 2, H + .125, (z0 + z1) / 2)); const t = plane(w, d, mat, (x0 + x1) / 2, Y2 + .004, (z0 + z1) / 2); t.rotation.x = -Math.PI / 2; up.add(t); };
  slab(2.95, 5.9, -10.5, -4.3); slab(1.0, 2.95, -9.0, -4.3); slab(.15, 1.0, -8.95, -7.54);
  slab(1.0, 2.9, -5.8, -4.3, matTex(tileTex("#a9acb0", "#9a9da1", "#8a8d91", 6, 3), .35));                                  // lantai kamar mandi
  slab(2.9, 5.98, -4.3, -3.74, gtile); up.add(box(3.08, .06, .06, M(0x1a1a1e, .4), 4.44, Y2 + 1.0, -3.74)); for (let i = 0; i <= 15; i++) up.add(box(.04, .95, .04, M(0xcfd2d6, .2, { metalness: .8 }), 2.92 + i * (3.04 / 15), Y2 + .5, -3.76));    // balkon
  // dinding
  const dop = (a, b) => [a, b, Y2 + 2.1, 0];
  wallWithOpenings(up, wall, "z", 2.95, -10.5, -4.3, YC, [dop(-8.89, -7.85), dop(-7.66, -6.8)], Y2, .14);                      // dinding barat kamar (pintu A & B)
  wallWithOpenings(up, wall, "x", -10.5, 2.95, 5.9, YC, [[3.1, 3.74, Y2 + 2.1, Y2 + 1.0]], Y2, .14);                            // utara kamar A (jendela)
  up.add(box(.14, HU, 6.2, wall, 5.9, Y2 + HU / 2, -7.4));                                                                       // timur
  wallWithOpenings(up, wall, "x", -4.3, 1.0, 5.9, YC, [[3.33, 3.96, Y2 + 2.0, Y2 + .9], [4.94, 5.57, Y2 + 2.0, Y2 + .9]], Y2, .16);   // depan kamar B + kamar mandi (jendela ke balkon)
  up.add(box(2.95, HU, .12, wall, 4.425, Y2 + HU / 2, -7.74));                                                                   // partisi kamar A / B
  wallWithOpenings(up, wall, "x", -9.0, .15, 2.95, YC, [], Y2, .14);                                                             // ujung ruang santai / tangga
  up.add(box(.14, HU, 1.5, wall, .15, Y2 + HU / 2, -8.2)); up.add(box(.14, HU, 4.1, wall, .15, Y2 + HU / 2, -6.0).clone());
  wallWithOpenings(up, wall, "x", -5.0, .15, 1.0, YC, [[.4, .75, Y2 + 2.0, Y2 + 1.1]], Y2, .14); up.add(box(.12, HU, 1.5, wall, 1.0, Y2 + HU / 2, -5.05));                 // depan tangga + dinding barat kamar mandi
  wallWithOpenings(up, wall, "x", -5.8, 1.0, 2.9, YC, [[2.2, 2.85, Y2 + 2.05, 0]], Y2, .12);                                    // utara kamar mandi + pintu
  // pagar tangga (sisi ruang santai)
  up.add(box(.05, .06, 2.45, M(0x2a2a2e, .4), 1.0, Y2 + 1.0, -6.3)); for (let i = 0; i < 12; i++) up.add(box(.03, .95, .03, M(0xcfd2d6, .2, { metalness: .8 }), 1.0, Y2 + .5, -5.2 - i * .2));
  // kamar A (utara): kasur single kepala abu, panel krem + dua rak buku, lemari walnut, meja kecil
  bed2(up, 4.75, -9.6, 2.0, 1.0, null, 0, {}); up.add(box(.3, .45, .5, walnutM(1, 1), 5.62, Y2 + .23, -8.8));
  up.add(box(.06, 1.6, 1.9, M(0xdcd2c8, 1), 5.84, Y2 + 1.4, -9.6)); [1.25, 1.65].forEach((y) => up.add(box(.22, .03, 1.0, walnutM(1, 1), 5.74, Y2 + y, -10.15)));
  [[1.38, 0xe86a4a], [1.78, 0xe9e2cf]].forEach(([y, c], i) => up.add(box(.04, .22, .16, M(c, .8), 5.74, Y2 + y, -10.4 + i * .2)));
  wardrobe2(up, 5.1, -8.05, 1.45, .38, -1);
  // kamar B (selatan): kasur ganda, dinding lamel krem di kepala ranjang, lukisan, meja + bangku bundar, cermin bulat
  bed2(up, 4.75, -5.8, 2.2, 1.65, null, 0, { double: true });
  for (let i = 0; i < 22; i++) up.add(box(.05 + (i % 2) * .03, 2.4, .1, M(i % 2 ? 0xd9cfc6 : 0xcfc2b8, 1), 5.84 - (i % 2) * .02, Y2 + 1.3, -6.65 + i * .09));
  const art = new THREE.Group(); art.position.set(5.8, Y2 + 1.6, -5.8); art.rotation.y = -Math.PI / 2; art.add(box(.55, .7, .03, M(0xc9a35a, .5), 0, 0, 0)); art.add(box(.46, .6, .02, M(0xe4d2a8, 1), 0, 0, .02)); art.add(box(.24, .24, .025, M(0xc98a2a, 1), -.08, -.08, .035)); art.add(box(.14, .2, .025, M(0xa59c92, 1), .12, -.14, .035)); up.add(art);
  const desk = new THREE.Group(); desk.position.set(5.5, Y2, -6.95); desk.add(box(.55, .04, .8, walnutM(1, 1), 0, .75, 0)); desk.add(box(.5, .72, .04, walnutM(1, 1), 0, .38, -.38)); desk.add(box(.5, .72, .04, walnutM(1, 1), 0, .38, .38)); desk.add(cyl(.17, .17, .38, M(0xc9bfae, 1), -.2, .2, 0, 20)); up.add(desk);
  const mir = new THREE.Mesh(new THREE.CircleGeometry(.5, 36), M(0x16171a, .08, { metalness: .95 })); mir.position.set(5.82 - .0, Y2 + 1.45, -7.1); mir.rotation.y = -Math.PI / 2; up.add(mir);
  up.add(box(.4, .45, .5, walnutM(1, 1), 5.62, Y2 + .23, -4.7)); wardrobe2(up, 5.1, -7.42, 1.45, .38, 1);
  // ruang santai: dua kursi putih + meja bulat kayu di sisi tangga
  [-7.45, -5.5].forEach((z) => { const c = new THREE.Group(); c.add(box(.6, .3, .6, M(0xf6f6f6, 1), 0, .3, 0)); c.add(box(.12, .55, .6, M(0xf6f6f6, 1), -.3, .6, 0)); c.add(box(.6, .18, .12, M(0xf0f0f0, 1), 0, .4, -.3)); c.add(box(.6, .18, .12, M(0xf0f0f0, 1), 0, .4, .3)); c.position.set(1.45, Y2, z); c.rotation.y = Math.PI; up.add(c); });
  const rt = cyl(.3, .3, .06, matTex(woodTex(), .5), 1.42, Y2 + .52, -6.5, 24); up.add(rt); up.add(cyl(.04, .04, .5, woodM(0xb97a4a), 1.42, Y2 + .26, -6.5, 10));
  // kamar mandi lantai 2
  const wc = new THREE.Group(); wc.position.set(1.65, Y2, -4.6); wc.add(cyl(.2, .14, .4, M(0xf2ead8, .15), 0, .2, 0)); const sT = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .04, 20), M(0xf2ead8, .15)); sT.position.set(0, .42, .12); sT.scale.z = 1.25; wc.add(sT); wc.add(box(.4, .45, .18, M(0xf2ead8, .15), 0, .6, -.2)); wc.rotation.y = Math.PI; up.add(wc);
  up.add(box(.5, .08, .4, M(0xf0f0f2, .2), 2.4, Y2 + .85, -4.5)); up.add(cyl(.015, .015, .2, M(0xcfd2d6, .2, { metalness: .9 }), 2.4, Y2 + .98, -4.42));
  // jendela, tirai, AC, lampu
  windowDaylight(up, .65, 1.1, 3.1 + .32, Y2 + 1.0, -10.5 + .08, 0, 0x2a2c32, [2, 1]); curtain(up, 3.42, Y2 + .9, -10.5 + .12, .95, 1.9, 0);
  windowDaylight(up, .63, 1.1, 3.645, Y2 + .9, -4.3 - .08, Math.PI, 0x2a2c32, [2, 1]); windowDaylight(up, .63, 1.1, 5.255, Y2 + .9, -4.3 - .08, Math.PI, 0x2a2c32, [2, 1]);
  curtain(up, 3.645, Y2 + .8, -4.3 - .12, .95, 1.9, Math.PI); curtain(up, 5.255, Y2 + .8, -4.3 - .12, .95, 1.9, Math.PI);
  ac(up, 3.9, YC - .4, -10.4, 0); ac(up, 3.9, YC - .4, -4.4, Math.PI);
  [[4.4, -9.5], [4.4, -6.2], [1.9, -7.0], [2.0, -5.0]].forEach(([x, z]) => downlight(up, x, YC, z));
  [[4.4, -9.4], [4.4, -6.0], [1.8, -6.8]].forEach(([x, z]) => { const l = new THREE.PointLight(0xfff0d0, .6, 5, 2); l.position.set(x, YC - .4, z); up.add(l); });
  // plafon lantai 2 + atap pelana (disembunyikan pada tampak atas lantai 2)
  const c2 = plane(5.75, 6.2, M(0xf6f6f4, 1), 3.025, YC, -7.4); c2.rotation.x = Math.PI / 2; c2.name = "ceil2"; up.add(c2);
  const roofM = new THREE.MeshStandardMaterial({ map: rep(canvasTex(128, 128, (cx, w, h) => { cx.fillStyle = "#4f5768"; cx.fillRect(0, 0, w, h); cx.fillStyle = "#3b4252"; for (let y = 0; y < h; y += 12) cx.fillRect(0, y, w, 2); }), 4, 4), roughness: .6 });
  [-1, 1].forEach((sd) => { const len = Math.hypot(2.95, 1.6) + .3, r = box(len, .16, 7.0, roofM, 3.025 + sd * 1.5, YC + .8, -7.4); r.rotation.z = -sd * Math.atan2(1.6, 2.95); r.name = "ceil2"; up.add(r); });
  const gz = [-10.5, -4.2]; gz.forEach((z) => { const sh = new THREE.Shape(); [[-2.95, 0], [2.95, 0], [0, 1.6]].forEach(([a, b], i) => i ? sh.lineTo(a, b) : sh.moveTo(a, b)); const gm = new THREE.Mesh(new THREE.ShapeGeometry(sh), wall); gm.position.set(3.025, YC, z + (z > -5 ? .02 : -.02)); gm.rotation.y = z > -5 ? 0 : Math.PI; gm.name = "ceil2"; up.add(gm); });
  // atap slate di atas kamar tidur lantai 1 (terlihat dari lantai 2)
  const sr = box(3.4, .16, 2.85, new THREE.MeshStandardMaterial({ map: rep(canvasTex(128, 128, (cx, w, h) => { cx.fillStyle = "#4a4d55"; cx.fillRect(0, 0, w, h); cx.fillStyle = "#383b42"; for (let y = 0; y < h; y += 16) { cx.fillRect(0, y, w, 2); for (let x = (y / 16 % 2) * 16; x < w; x += 32) cx.fillRect(x, y, 2, 16); } }), 5, 4), roughness: .6 }), 1.7, H + .1, -10.4); up.add(sr);
}

export function build() {
  const g = new THREE.Group();
  const wall = M(0xefefec, .95), side = M(0xd9d9d6, .95);
  // tanah
  const gm = matTex(grassTex(16, 16), 1), gy = -.002;                                    // tanah berlubang di area kolam
  const gpiece = (w, d, x, z) => { const m = plane(w, d, gm, x, gy, z); m.rotation.x = -Math.PI / 2; g.add(m); };
  gpiece(40, 12.85, 3, -21.075); gpiece(40, 12.4, 3, -5.6); gpiece(17.36, 2.85, -8.32, -13.225); gpiece(17.35, 2.85, 14.325, -13.225);
  const st = plane(40, 6, matTex(tileTex("#9a9ca0", "#8c8e92", "#7a7c80", 40, 4), .9), 3, -.001, 3.6); st.rotation.x = -Math.PI / 2; g.add(st);
  // lantai rumah: ruang tamu & makan (ubin putih), kamar tidur (ubin putih)
  const ftile = matTex(tileTex("#ecebe6", "#e2e1dc", "#c9c8c2", 14, 14), .22);
  const hf = plane(WX - .15, ZF - ZB, ftile, (WX + .15) / 2, .006, (ZF + ZB) / 2); hf.rotation.x = -Math.PI / 2; g.add(hf);
  // plafon (disembunyikan pada "Tampak Atas")
  const cl = (w, d, x, z, y) => { const c = plane(w, d, M(0xf6f6f4, 1), x, y, z); c.rotation.x = Math.PI / 2; c.name = "ceil"; g.add(c); };
  cl(WX - .15, ZF - ZB, (WX + .15) / 2, (ZF + ZB) / 2, H); cl(4.3, -ZF, 2.3, ZF / 2, H);
  // dinding kiri/kanan kavling, belakang rumah, depan rumah, partisi
  const lw = M(0xf6f6f8, .95); g.add(box(.16, 3.0, 15.0, lw, -.0, 1.5, -7.5)); g.add(box(.16, 3.0, 15.0, lw, W, 1.5, -7.5)); g.add(box(W + .16, 3.0, .16, lw, W / 2, 1.5, -15.0));
  g.add(box(.16, H, ZF - ZB, wall, .0, H / 2, (ZF + ZB) / 2)); g.add(box(.16, H, ZF - ZB, wall, WX, H / 2, (ZF + ZB) / 2));
  wallWithOpenings(g, wall, "x", ZB, 0, WX, H, [[2.28, 2.85, 2.35, 1.0], [3.1, 5.8, H, 0]], 0, .16);                       // dinding belakang: jendela kamar; teras dapur terbuka ke kolam
  wallWithOpenings(g, wall, "x", ZF, 0, WX, H, [[1.6, 2.9, 2.3, .9], [4.7, 5.6, 2.15, 0]], 0, .16);                // dinding depan: jendela ruang makan + pintu utama
  windowDaylight(g, 1.3, 1.4, 2.25, .9, ZF + .08, 0, 0x2a2c32, [2, 2]); curtain(g, 2.25, .85, ZF - .08, 1.5, 2.0, 0);
  const door = plane(.8, 2.1, M(0x7a4a2a, .6), 5.15, 1.05, ZF - .04, Math.PI); g.add(door); doorFrame(g, 5.15, ZF, "x", .9, 2.15, 0, 0x2a2c32);
  wallWithOpenings(g, wall, "x", ZM, 0, WX, H, [[2.1, 2.9, 2.1], [3.07, 4.95, H]], 0, .14);                          // pintu kamar tidur + dapur terbuka
  doorFrame(g, 2.5, ZM, "x", .8, 2.1, 0, 0x6a4a36);
  g.add(box(.14, H, -ZM + ZB - 0.0, wall, 3.0, H / 2, (ZM + ZB) / 2));                                              // dinding kamar tidur / dapur
  g.add(box(.14, H, 1.25, wall, 1.8, H / 2, -8.42)); g.add(box(1.8, H, .12, wall, .98, H / 2, -7.78));                // kamar mandi: dinding timur & selatan (dengan pintu)
  wallWithOpenings(g, wall, "x", -7.78, 0, 1.8, H, [[1.12, 1.76, 2.1]], 0, .12); doorFrame(g, 1.44, -7.78, "x", .64, 2.1, 0, 0x6a4a36);
  living(g); bedroom(g); bathroom(g); kitchen(g); carportGarden(g); pool(g);
  const up = new THREE.Group(); up.name = "upper"; g.add(up); floor2(up);
  g.add(new THREE.AmbientLight(0xffffff, .95)); g.add(new THREE.HemisphereLight(0xdceaff, 0xcfc6b0, .8));
  const sun = new THREE.DirectionalLight(0xfff3dd, 1.0); sun.position.set(4, 14, 6); g.add(sun);
  [[1.3, -10.3], [4.3, -7.0]].forEach(([x, z]) => { const l = new THREE.PointLight(0xfff0d0, .5, 5, 2); l.position.set(x, 2.5, z); g.add(l); });
  return g;
}

export const ROOMS = [
  { key: "carport", label: "Carport",       floor: 1, pos: [3.0, 1.7, 5.6],   look: [3.0, 2.6, -4.9],  fov: 70, hide: [], photos: [] },
  { key: "tamu",    label: "Ruang Tamu",    floor: 1, pos: [2.2, 1.6, -5.3],  look: [5.4, 1.0, -8.0],  fov: 85, photos: [] },
  { key: "makan",   label: "Makan & Tangga", floor: 1, pos: [4.6, 1.6, -8.5], look: [1.0, 1.2, -6.0],  fov: 85, photos: [] },
  { key: "dapur",   label: "Dapur",         floor: 1, pos: [3.6, 1.55, -9.5], look: [5.6, .9, -10.3], fov: 90, photos: ["dapur"] },
  { key: "tidur",   label: "Kamar Tidur",   floor: 1, pos: [1.5, 1.55, -9.2], look: [1.2, .55, -11.3],  fov: 100, photos: [] },
  { key: "mandi",   label: "Kamar Mandi",   floor: 1, pos: [1.4, 1.5, -7.2],  look: [.9, 1.0, -8.8],   fov: 95, photos: [] },
  { key: "kolam",   label: "Kolam Renang",  floor: 1, pos: [4.3, 1.6, -10.2], look: [2.8, -.4, -14.0],  fov: 90, photos: ["kolam"] },
  { key: "atas",    label: "Denah Lt. 1",   floor: 1, pos: [3.0, 17.5, -7.5], look: [3.0, 0, -7.51],   fov: 50, hide: ["ceil", "upper"], photos: [] },
  { key: "santai",  label: "Ruang Santai (Lt.2)", floor: 2, pos: [2.3, Y2 + 1.6, -8.65], look: [1.3, Y2 + .5, -6.2], fov: 92, photos: [] },
  { key: "tidur1",  label: "Kamar Tidur 1 (Lt.2)", floor: 2, pos: [3.1, Y2 + 1.55, -8.75], look: [5.2, Y2 + .45, -10.6], fov: 100, photos: ["kamar1"] },
  { key: "tidur2",  label: "Kamar Tidur 2 (Lt.2)", floor: 2, pos: [3.05, Y2 + 1.6, -4.75], look: [5.4, Y2 + .55, -6.6], fov: 100, photos: ["kamar2a", "kamar2b"] },
  { key: "mandi2",  label: "Kamar Mandi (Lt.2)", floor: 2, pos: [2.5, Y2 + 1.5, -5.4], look: [1.5, Y2 + .6, -4.5], fov: 100, photos: [] },
  { key: "balkon",  label: "Balkon",        floor: 2, pos: [4.4, Y2 + 1.55, -3.95], look: [4.4, Y2 + .1, .5], fov: 85, photos: [] },
  { key: "atas2",   label: "Denah Lt. 2",   floor: 2, pos: [3.0, 17.5, -7.5], look: [3.0, 0, -7.51],   fov: 50, hide: ["ceil2"], photos: [] },
];
export function mountInterior(el, onRoom) { return mountWith(el, onRoom, build, ROOMS, { bg: 0xbcd8f0 }); }
