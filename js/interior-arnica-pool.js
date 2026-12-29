// Interior 3D ARNICA POOL, mengikuti denah lantai 1 (assets/interior/arnica-pool/denah.jpg). Kavling 6 x 15 m, depan (jalan) di z=0, ke belakang z negatif.
// Urutan dari depan: carport + taman, ruang tamu & makan (tangga di kiri), kamar mandi tamu, kamar tidur, dapur terbuka + teras kayu, lalu
// kolam renang di belakang yang TANPA ATAP (terbuka ke langit). Lantai 2 tidak dimodelkan; tangga naik menembus plafon.
import * as THREE from "./vendor/three.module.js";
import { canvasTex } from "./house3d.js";
import { car } from "./house3d-more.js";
import { buildArnica } from "./house3d.js";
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
const brickTile = (rx, ry) => rep(canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#cfd1d3"; c.fillRect(0, 0, w, h); for (let y = 0, i = 0; y < h; y += 16, i++) for (let x = (i % 2) * 32 - 32; x < w; x += 64) { const g2 = c.createLinearGradient(x, y, x, y + 14); g2.addColorStop(0, "#ffffff"); g2.addColorStop(1, "#eceeef"); c.fillStyle = g2; c.fillRect(x + 1, y + 1, 62, 14); c.fillStyle = "rgba(255,255,255,.9)"; c.fillRect(x + 2, y + 1, 60, 2); } }), rx, ry);
const blackM = () => M(0x16171a, .4);
const woodM = (c = 0xc98e5e) => M(c, .6);
const glowM = (c, k = 1) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: .6 });
const cushion = (c = 0xf0dcc0) => M(c, 1);

// ---------- bagian dalam ----------
function living(g) {
  // ---- foto unit contoh: sofa 2 dudukan hijau-abu, karpet abu bergaris, meja samping bundar hitam, dinding TV kayu terang + walnut ----
  const rx = 4.45, rz = -7.5;
  const rugG = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#8b8d90"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { c.fillStyle = (x / 6) % 3 ? "#9a9c9f" : "#74767a"; c.fillRect(x, 0, 3, h); } });
  const rug = plane(2.2, 2.5, new THREE.MeshStandardMaterial({ map: rugG, roughness: 1 }), rx, .014, rz); rug.rotation.x = -Math.PI / 2; g.add(rug);
  const fabricT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#6b7568"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${70 + rnd() * 60},${80 + rnd() * 60},${70 + rnd() * 55},.55)`; c.fillRect(rnd() * w, rnd() * h, 2, 2); } });
  const fab = new THREE.MeshStandardMaterial({ map: fabricT, roughness: 1 });
  const sofa = new THREE.Group(); sofa.position.set(3.55, 0, rz); sofa.rotation.y = Math.PI / 2;                        // lokal +z = menghadap TV (+x dunia)
  sofa.add(box(1.95, .3, .86, fab, 0, .38, 0)); sofa.add(box(1.95, .55, .22, fab, 0, .82, -.33)); [-1, 1].forEach((d) => sofa.add(box(.16, .55, .86, fab, d * .9, .62, 0)));
  [-.46, .46].forEach((x) => { sofa.add(box(.88, .16, .66, fab, x, .54, .06)); const bk = box(.88, .46, .14, fab, x, .86, -.22); bk.rotation.x = -.18; sofa.add(bk); });
  [[-.88, -.3], [.88, -.3], [-.88, .3], [.88, .3]].forEach(([x, z]) => sofa.add(cyl(.02, .02, .22, M(0x16161a, .5), x, .11, z, 8)));
  g.add(sofa);
  const st2 = new THREE.Group(); st2.position.set(3.55, 0, rz - 1.35); st2.add(new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .04, 28), M(0x16161a, .4))); st2.children[0].position.y = .5; st2.add(cyl(.03, .03, .5, M(0x16161a, .4), 0, .25, 0)); st2.add(cyl(.2, .2, .03, M(0x16161a, .4), 0, .02, 0, 20)); st2.add(box(.2, .05, .26, M(0xe9d9cf, 1), 0, .54, 0)); g.add(st2);
  // dinding TV: kabinet walnut melayang di bawah, panel kayu terang di tengah, lamel walnut di atas, TV tipis
  const [tx, tz] = px(755, 998);
  g.add(box(.42, .62, 3.0, walnutM(1, 1), WX - .26, .46, rz - .05)); for (let i = 1; i < 5; i++) g.add(box(.02, .55, .02, M(0x2a1c12, .6), WX - .05, .46, rz - 1.55 + i * .62));
  const oak = canvasTex(64, 64, (c, w, h) => { c.fillStyle = "#cba878"; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = "rgba(150,110,70,.2)"; c.fillRect(rnd() * w, rnd() * h, 1, 14); } });
  g.add(box(.08, 1.25, 3.0, matTex(oak, .55), WX - .04, 1.55, rz - .05)); [-.75, .75].forEach((d) => g.add(box(.09, 1.25, .02, M(0x2a2a2e, .5), WX - .04, 1.55, rz - .05 + d * 1.0)));
  g.add(box(.05, .05, 3.0, glowM(0xffc880, 1.6), WX - .26, .8, rz - .05, false));
  g.add(box(.18, 1.0, 3.0, matTex(woodTex(), .6), WX - .09, 2.55, rz - .05)); for (let i = 0; i < 24; i++) g.add(box(.06, 1.0, .05, M(i % 2 ? 0x5a4130 : 0x4a3326, .7), WX - .14, 2.55, rz - 1.45 + i * .125));
  g.add(box(.06, .68, 1.3, M(0x070809, .15, { metalness: .4 }), WX - .12, 1.65, rz - .05));
  // rak marmer berlampu di samping TV (arah pintu)
  const mt = new THREE.MeshStandardMaterial({ map: marbleSplash(), roughness: .3, emissive: 0xffb060, emissiveIntensity: .35, emissiveMap: marbleSplash() });
  const shl = new THREE.Group(); shl.position.set(WX - .22, 0, rz + 1.78); shl.add(box(.2, 2.3, .7, M(0x4a3326, .6), 0, 1.15, 0)); shl.add(plane(.64, 2.2, mt, -.1, 1.15, 0, -Math.PI / 2)); for (let i = 0; i < 5; i++) { shl.add(box(.28, .03, .64, M(0x4a3326, .6), -.06, .15 + i * .5, 0)); shl.add(box(.02, .03, .62, glowM(0xffc15a, 2), -.2, .17 + i * .5, 0)); }
  [[1.6, 0xe9e2cf], [1.1, 0x6a8aa0], [.6, 0xd9a85a]].forEach(([y, c], i) => shl.add(box(.14, .22, .08, M(c, .8), -.08, y + .13, -.1 + i * .08))); g.add(shl);
  // meja makan bundar hitam + 4 kursi melengkung (walnut + dudukan abu)
  const [dx, dz] = px(346, 1111);
  const dn = new THREE.Group(); dn.position.set(dx, 0, dz);
  dn.add(cyl(.62, .62, .05, M(0x16161a, .35), 0, .74, 0, 36)); dn.add(cyl(.09, .26, .72, M(0x16161a, .4), 0, .36, 0, 16)); dn.add(cyl(.3, .3, .04, M(0x16161a, .4), 0, .02, 0, 20));
  dn.add(box(.9, .005, .26, M(0xb8a88a, 1), 0, .77, .0)); [-.3, .3].forEach((x) => [-.3, .3].forEach((z) => { dn.add(cyl(.12, .12, .01, M(0xf0ece4, .5), x, .775, z)); dn.add(cyl(.09, .05, .06, M(0xd6c6a8, .6), x, .81, z)); }));
  dn.add(cyl(.05, .07, .3, M(0xf2f1ee, .4), 0, .93, 0)); for (let i = 0; i < 8; i++) dn.add(sph(.045, M(0xfdfdfb, .7), (rnd() - .5) * .24, 1.12 + rnd() * .16, (rnd() - .5) * .24));
  const bsk = new THREE.Mesh(new THREE.TorusGeometry(.12, .012, 6, 14), M(0x16161a, .4)); bsk.rotation.x = Math.PI / 2; bsk.position.set(.25, .83, -.2); dn.add(bsk); [0xd9382a, 0xe8741a, 0x3a1f2a].forEach((c, i) => dn.add(sph(.06, M(c, .5), .2 + i * .06, .87, -.2 + (i % 2) * .05)));
  [0, 1.57, 3.14, 4.71].forEach((a) => { const ch = new THREE.Group(); ch.add(box(.44, .04, .44, M(0xa9acb0, 1), 0, .46, 0)); const bk = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .3, 14, 1, true, -.9, 1.8), M(0x4a3326, .5, { side: THREE.DoubleSide })); bk.position.set(0, .78, -.1); ch.add(bk); [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]].forEach(([p, q]) => ch.add(cyl(.012, .012, .46, M(0x16161a, .4), p, .23, q, 6))); ch.position.set(Math.sin(a) * .78, 0, Math.cos(a) * .78); ch.rotation.y = a + Math.PI; dn.add(ch); });
  g.add(dn);
  // tangga lurus naik ke belakang (kiri), wastafel & mesin cuci di bawahnya
  const st = new THREE.Group(); const n = 16, run = 2.35 / n, rise = (H + .25) / n; for (let i = 0; i < n; i++) st.add(box(.95, .06, run + .02, M(0xf4f4f2, .6), .62, (i + 1) * rise - .03, ZF - .25 - i * run - run / 2)); for (let i = 0; i < n; i++) st.add(box(.95, rise, .02, M(0xd8d8d6, .6), .62, (i + .5) * rise, ZF - .25 - i * run));
  st.add(box(.04, .9, 2.4, M(0x2a2a2e, .4), .1, 1.9, ZF - 1.5).clone()); const rail = box(.04, .06, 2.4, M(0x2a2a2e, .4), 1.1, 1.0, ZF - 1.5); rail.rotation.x = Math.atan2(-H * .9, 2.35) * 0; g.add(rail); g.add(st);
  // lemari di bawah tangga (walnut) dengan LED: dispenser, microwave, rak; pintu berlouver hitam di sebelahnya
  const [wx, wz] = px(180, 1150);
  const cab = new THREE.Group(); cab.position.set(1.08, 0, -6.35);
  cab.add(box(.06, 1.95, 2.2, walnutM(1, 1), -.02, .98, 0)); cab.add(box(.4, .05, 2.2, M(0x4a3326, .6), -.2, .6, 0)); cab.add(box(.4, .05, 1.0, M(0x4a3326, .6), -.2, 1.45, .6)); cab.add(box(.03, .04, 1.0, glowM(0xffc15a, 2), -.02, 1.43, .6));
  cab.add(box(.32, 1.05, .34, M(0x16171a, .35), -.2, .55 + .02, -.6)); cab.add(box(.34, .1, .12, M(0x8a8d92, .3), -.04, .95, -.6)); cab.add(box(.3, .3, .5, M(0x16171a, .3), -.2, .78, .5)); cab.add(box(.02, .22, .34, M(0x0a0b0d, .15), -.04, .78, .45));
  cab.add(box(.18, .16, .26, M(0xe9d9a8, .5), -.2, 1.55, .35)); cab.add(box(.14, .3, .14, M(0xd9b07a, .6), -.2, 1.65, .75)); g.add(cab);
  const lvr = new THREE.Group(); lvr.position.set(1.44, 0, -7.82); lvr.add(box(.64, 2.05, .04, M(0x15161a, .5), 0, 1.03, 0)); for (let i = 0; i < 14; i++) lvr.add(box(.6, .05, .06, M(0x23242a, .4), 0, .12 + i * .145, .035)); g.add(lvr);                       // pintu kamar mandi berlouver hitam (tertutup)
  plant(g, 1.05, -5.3, 1.9, 0x4f9a3a, 0x16161a);
  // tanaman bambu + lukisan + lampu gantung cincin emas
  const bam = (x, z) => { for (let i = 0; i < 6; i++) { const h = 1.7 + rnd() * .5; const cn = cyl(.016, .018, h, M(0xc9a64a, .6), x + (i - 2.5) * .035, h / 2 + .2, z + (i % 2) * .04, 6); g.add(cn); for (let k = 0; k < 5; k++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(.04, .35, 4), M(0x4f9a3a, 1)); lf.position.set(x + (i - 2.5) * .035 + (k % 2 ? .1 : -.1), .7 + h * .55 + k * .1, z + (k % 3) * .05); lf.rotation.z = (k % 2 ? -1 : 1) * 1.0; g.add(lf); } } g.add(cyl(.14, .1, .25, M(0x16161a, .5), x, .12, z)); };
  bam(5.3, -4.8); bam(.9, -5.0);
  framedArt(g, .55, .85, WX - .08, 1.6, -5.4, -Math.PI / 2, "flower");
  const pend = new THREE.Group(); pend.position.set(3.3, 2.55, -7.4); [[.56, .0, .0], [.42, .5, .3], [.32, -.4, .6]].forEach(([r, tx2, tz2], i) => { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .025, 8, 48), new THREE.MeshStandardMaterial({ color: 0xd9b878, emissive: 0xffd98a, emissiveIntensity: .75, roughness: .4 })); ring.rotation.set(Math.PI / 2 + tx2, tz2, 0); ring.position.y = -i * .06; pend.add(ring); });
  pend.add(cyl(.004, .004, .6, M(0xdddddd), .15, .3, 0)); pend.add(cyl(.004, .004, .6, M(0xdddddd), -.15, .3, .1)); pend.add(cyl(.08, .08, .03, M(0xd9b56a, .3, { metalness: .8 }), 0, .62, 0)); const pl = new THREE.PointLight(0xffe5b0, 1.0, 8, 2); pl.position.y = -.2; pend.add(pl); g.add(pend);
  [[1.9, -6.0], [3.4, -6.0], [4.8, -6.0], [1.9, -8.0], [3.4, -8.0], [4.8, -8.0]].forEach(([x, z]) => downlight(g, x, H, z));
}
function bedroom(g) {                                                                                       // foto: kasur single kepala biru tua, rangka walnut, meja kerja abu + walnut, kursi krem
  const bz = px(0, 578)[1];
  const bd = new THREE.Group(); bd.position.set(0, 0, bz);
  bd.add(box(.1, .62, 1.0, new THREE.MeshStandardMaterial({ color: 0x2a3446, roughness: 1 }), .25, .72, 0));
  bd.add(box(1.9, .34, 1.0, walnutM(1, 1), 1.25, .27, 0)); bd.add(box(1.86, .22, .96, new THREE.MeshStandardMaterial({ map: duvetGrey(), roughness: 1 }), 1.24, .5, 0));
  bd.add(box(.45, .14, .62, M(0xf6f6f4, 1), .55, .66, 0)); bd.add(box(.3, .02, .96, M(0x9a9c9e, 1), 1.3, .62, 0)); g.add(bd);
  const dsk = new THREE.Group(); dsk.position.set(.8, 0, bz + 1.04);
  dsk.add(box(.6, .04, .9, walnutM(1, 1), 0, .75, 0)); dsk.add(box(.55, .72, .7, M(0x3c404a, .6), -.0, .37, .0));
  const chair = new THREE.Group(); chair.position.set(.62, 0, .25); chair.add(cyl(.22, .22, .06, M(0xcdb68a, 1), 0, .46, 0, 20)); const cbk = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .32, 18, 1, true, 0, 3.4), M(0xcdb68a, 1, { side: THREE.DoubleSide })); cbk.position.set(0, .66, 0); chair.add(cbk); chair.add(cyl(.02, .02, .46, M(0x16161a, .4), 0, .23, 0, 6)); dsk.add(chair);
  dsk.add(box(.02, .22, .16, M(0x23304a, .8), .0, .87, .1)); g.add(dsk);
  const [tx, tz] = px(364, 575); g.add(box(.4, 2.2, 1.4, walnutM(1, 2), 2.58, 1.1, tz)); g.add(box(.02, 2.1, .02, M(0xf2f2f0, .4), 2.38, 1.1, tz));
  windowDaylight(g, .55, 1.4, 2.55, 1.0, ZB + .08, 0, 0x2a2a2e, [2, 3]); curtain(g, 2.55, .9, ZB + .12, .9, 2.0, 0); ac(g, 1.3, 2.5, ZB + .1, 0);
  downlight(g, 1.3, H, -10.2);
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
function kitchen(g) {
  const kx0 = 3.1, kx1 = 5.85, kz0 = ZM, kz1 = -10.5; const ft = matTex(tileTex("#8c8e92", "#7e8084", "#686a6e", 5, 3), .5);
  const fl = plane(kx1 - kx0, Math.abs(kz0 - kz1), ft, (kx0 + kx1) / 2, .01, (kz0 + kz1) / 2); fl.rotation.x = -Math.PI / 2; g.add(fl);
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

const EXT_X = 300;                                                                         // posisi model tampak luar (jauh dari interior)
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
  bed2(up, 4.6, -5.8, 2.0, 1.65, null, 0, { double: true });
  for (let i = 0; i < 22; i++) up.add(box(.05 + (i % 2) * .03, 2.4, .1, M(i % 2 ? 0xd9cfc6 : 0xcfc2b8, 1), 5.84 - (i % 2) * .02, Y2 + 1.3, -6.65 + i * .09));
  const art = new THREE.Group(); art.position.set(5.8, Y2 + 1.6, -5.8); art.rotation.y = -Math.PI / 2; art.add(box(.55, .7, .03, M(0xc9a35a, .5), 0, 0, 0)); art.add(box(.46, .6, .02, M(0xe4d2a8, 1), 0, 0, .02)); art.add(box(.24, .24, .025, M(0xc98a2a, 1), -.08, -.08, .035)); art.add(box(.14, .2, .025, M(0xa59c92, 1), .12, -.14, .035)); up.add(art);
  const desk = new THREE.Group(); desk.position.set(5.5, Y2, -6.95); desk.add(box(.55, .04, .8, walnutM(1, 1), 0, .75, 0)); desk.add(box(.5, .72, .04, walnutM(1, 1), 0, .38, -.38)); desk.add(box(.5, .72, .04, walnutM(1, 1), 0, .38, .38)); desk.add(cyl(.17, .17, .38, M(0xc9bfae, 1), -.2, .2, 0, 20)); up.add(desk);
  const mir = new THREE.Mesh(new THREE.CircleGeometry(.5, 36), M(0x16171a, .08, { metalness: .95 })); mir.position.set(5.82 - .0, Y2 + 1.45, -7.1); mir.rotation.y = -Math.PI / 2; up.add(mir);
  up.add(box(.4, .45, .5, walnutM(1, 1), 5.62, Y2 + .23, -4.7)); wardrobe2(up, 5.1, -7.42, 1.45, .38, 1);
  // ruang santai (video): meja konsol walnut sepanjang pagar tangga + lemari di ujung, kursi krem berkaki hitam, lukisan di dinding
  const wl = walnutM(1, 1);
  up.add(box(.56, .06, 2.1, wl, 1.38, Y2 + .78, -6.45)); up.add(box(.05, .06, 2.1, blackM(), 1.14, Y2 + .84, -6.45)); up.add(box(.52, .74, .05, wl, 1.38, Y2 + .37, -5.43));
  up.add(box(.5, .74, .75, wl, 1.38, Y2 + .37, -7.42)); up.add(box(.02, .66, .02, M(0x2a1c12, .6), 1.14, Y2 + .37, -7.42)); up.add(box(.02, .66, .02, M(0x2a1c12, .6), 1.14, Y2 + .37, -7.04));
  const ch2 = new THREE.Group(); ch2.position.set(1.95, Y2, -6.4); ch2.rotation.y = Math.PI / 2 + .2; ch2.add(cyl(.23, .23, .06, M(0xcdb68a, 1), 0, .46, 0, 22)); const cb2 = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .34, 20, 1, true, 0, 3.6), M(0xcdb68a, 1, { side: THREE.DoubleSide })); cb2.position.set(0, .68, 0); ch2.add(cb2); [[-.14, -.14], [.14, -.14], [-.14, .14], [.14, .14]].forEach(([x, z]) => ch2.add(cyl(.012, .012, .46, blackM(), x, .23, z, 6))); up.add(ch2);
  framedArt(up, .5, .65, 1.9, Y2 + 1.5, -8.9, 0, "flower");
  // kamar mandi lantai 2 (video): bata putih, lantai gelap, pemanas air Modena, keran hitam, jendela tinggi sempit, cermin bulat
  const yb = Y2 + 2.7;
  wallTile(up, "x", -5.73, 1.07, 2.2, Y2, yb, 1); wallTile(up, "z", 1.07, -5.8, -4.3, Y2, yb, 1); wallTile(up, "z", 2.88, -5.8, -4.3, Y2, yb, -1); wallTile(up, "x", -4.37, 1.07, 2.88, Y2, yb, -1);
  toilet(up, 1.75, Y2, -4.62, Math.PI, 0xf7f7f7);
  const wh = new THREE.Group(); wh.position.set(1.5, Y2 + 2.05, -5.58); wh.add(box(.46, .6, .26, M(0xf6f6f6, .3), 0, 0, 0)); wh.add(box(.18, .34, .02, M(0x1b3350, .3), .1, .04, .14)); wh.add(cyl(.05, .05, .02, M(0xcfd2d6, .3, { metalness: .8 }), -.1, -.1, .14, 12)); wh.add(cyl(.012, .012, .3, M(0xcfd2d6, .3, { metalness: .8 }), -.1, -.45, .0, 6)); wh.add(cyl(.012, .012, .3, M(0xcfd2d6, .3, { metalness: .8 }), .08, -.45, .0, 6)); up.add(wh);
  up.add(box(.06, .1, .22, blackM(), 1.12, Y2 + 1.1, -4.9, false)); up.add(cyl(.012, .012, .12, blackM(), 1.14, Y2 + 1.1, -4.9, 6));                   // keran hitam
  up.add(plane(.28, 1.8, glowM(0xf4f9ff, 1.1), 2.52, Y2 + 1.35, -4.375, Math.PI));                                                                        // jendela tinggi buram
  roundMirror(up, 2.86, Y2 + 1.55, -5.1, -Math.PI / 2, .3); 
  // jendela, tirai, AC, lampu
  windowDaylight(up, .65, 1.1, 3.1 + .32, Y2 + 1.0, -10.5 + .08, 0, 0x2a2c32, [2, 1]); curtain(up, 3.42, Y2 + .9, -10.5 + .12, .95, 1.9, 0);
  windowDaylight(up, 2.5, 2.2, 4.45, Y2, -4.3 - .08, Math.PI, 0x2a2c32, [4, 1]); curtain(up, 4.45, Y2 + .1, -4.3 - .14, 2.5, 2.1, Math.PI);
  ac(up, 3.9, YC - .4, -10.4, 0); ac(up, 3.9, YC - .4, -4.4, Math.PI);
  [[4.4, -9.5], [4.4, -6.2], [1.9, -7.0], [2.0, -5.0]].forEach(([x, z]) => downlight(up, x, YC, z));
  [[4.4, -9.4], [4.4, -6.0], [1.8, -6.8]].forEach(([x, z]) => { const l = new THREE.PointLight(0xfff0d0, .6, 5, 2); l.position.set(x, YC - .4, z); up.add(l); });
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
  cl(WX - .15, ZF - ZB, (WX + .15) / 2, (ZF + ZB) / 2, H);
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
  const ext = buildArnica(); ext.position.set(EXT_X, 0, 0); g.add(ext);                                    // model tampak luar Arnica yang asli, dipakai untuk tombol Tampak Depan
  const up = new THREE.Group(); up.name = "upper"; g.add(up); floor2(up); const fx = new THREE.Group(); fx.name = "upper"; g.add(fx); frontFacade(fx);
  g.add(new THREE.AmbientLight(0xffffff, .95)); g.add(new THREE.HemisphereLight(0xdceaff, 0xcfc6b0, .8));
  const sun = new THREE.DirectionalLight(0xfff3dd, 1.0); sun.position.set(4, 14, 6); g.add(sun);
  [[1.3, -10.3], [4.3, -7.0]].forEach(([x, z]) => { const l = new THREE.PointLight(0xfff0d0, .5, 5, 2); l.position.set(x, 2.5, z); g.add(l); });
  return g;
}

export const ROOMS = [
    { walk: false, key: "carport", label: "Tampak Depan",  floor: 1, pos: [EXT_X - 10, 3.2, 40], look: [EXT_X, 5.5, 0], fov: 34, hide: [], photos: [] },
  { key: "tamu", mark: [4.7, -6.9],    label: "Ruang Tamu",    floor: 1, pos: [1.9, 1.55, -8.8],  look: [5.7, 1.35, -7.3],  fov: 82, photos: ["tamu1", "tamu2"] },
  { key: "makan", mark: [2.1, -6.2],   label: "Makan & Tangga", floor: 1, pos: [4.5, 1.5, -8.6], look: [1.0, 1.0, -6.4],  fov: 85, photos: ["makan1", "makan2"] },
  { key: "dapur", mark: [4.4, -10.1],   label: "Dapur",         floor: 1, pos: [3.6, 1.55, -9.5], look: [5.6, .9, -10.3], fov: 90, photos: ["dapur"] },
  { key: "tidur", mark: [1.7, -10.4],   label: "Kamar Tidur",   floor: 1, pos: [1.75, 1.5, -9.35], look: [.9, .6, -11.1],  fov: 88, photos: ["kamar-lt1"] },
  { key: "mandi", mark: [0.9, -8.4],   label: "Kamar Mandi",   floor: 1, pos: [1.5, 1.5, -7.92], look: [.45, 1.0, -8.95], fov: 105, photos: ["mandi1"] },
  { key: "kolam", mark: [3, -13.2],   label: "Kolam Renang",  floor: 1, pos: [4.3, 1.6, -10.2], look: [2.8, -.4, -14.0],  fov: 90, photos: ["kolam"] },
  { walk: false, key: "atas",    label: "Denah Lt. 1",   floor: 1, pos: [3.0, 17.5, -7.5], look: [3.0, 0, -7.51],   fov: 50, hide: ["ceil", "upper"], photos: [] },
  { key: "santai", mark: [2, -7.4],  label: "Ruang Santai (Lt.2)", floor: 2, pos: [2.3, Y2 + 1.6, -8.65], look: [1.3, Y2 + .5, -6.2], fov: 92, photos: ["santai1", "santai2"] },
  { key: "tidur1", mark: [4.3, -9.1],  label: "Kamar Tidur 1 (Lt.2)", floor: 2, pos: [3.1, Y2 + 1.55, -8.75], look: [5.2, Y2 + .45, -10.6], fov: 100, photos: ["kamar1"] },
  { key: "tidur2", mark: [4.3, -6],  label: "Kamar Tidur 2 (Lt.2)", floor: 2, pos: [3.05, Y2 + 1.6, -4.75], look: [5.4, Y2 + .55, -6.6], fov: 100, photos: ["kamar2a", "kamar2b"] },
  { key: "mandi2", mark: [1.9, -5],  label: "Kamar Mandi (Lt.2)", floor: 2, pos: [2.55, Y2 + 1.6, -5.6], look: [1.3, Y2 + .8, -4.5], fov: 100, photos: ["mandi2", "mandi2b"] },
  { key: "balkon", mark: [4.4, -3.75],  label: "Balkon",        floor: 2, pos: [4.4, Y2 + 1.55, -3.95], look: [4.4, Y2 + .1, .5], fov: 85, photos: [] },
  { walk: false, key: "atas2",   label: "Denah Lt. 2",   floor: 2, pos: [3.0, 17.5, -7.5], look: [3.0, 0, -7.51],   fov: 50, hide: ["ceil2"], photos: [] },
];
const WALK = { speed: 1.7, maket: { x: [-.12, W + .12], z: [-15.12, 0], target: [3, 2.2, -7.5], radius: 8.2, split: Y2 - .02, cut: Y2 + HU + .02 }, stairs: { up: "santai", down: "makan" }, floors: { 1: { eye: 1.55, x: [.25, WX - .25], z: [-11.7, ZF - .25],
  zones: [["kolam", [0, 6, -15, ZB]], ["tidur", [0, 3, ZB, ZM]], ["dapur", [3, 6, ZB, ZM]], ["mandi", [0, 1.8, ZM, -7.78]], ["tamu", [1.8, 6, ZM, -7.78]], ["tamu", [3.2, 6, -7.78, 0]], ["makan", [0, 3.2, -7.78, 0]]] }, 2: { eye: Y2 + 1.55, x: [.25, WX - .25], z: [-10.25, -3.45], pass: [[3.5, 5.4, -5.0, -3.6]],
  zones: [["balkon", [0, 6, -4.3, 0]], ["tidur1", [2.95, 6, -11, -7.74]], ["tidur2", [2.95, 6, -7.74, -4.3]], ["mandi2", [1, 2.95, -5.8, -4.3]], ["santai", [0, 2.95, -11, -4.3]]] } } };
export function mountInterior(el, onRoom) { return mountWith(el, onRoom, build, ROOMS, { bg: 0xbcd8f0, walk: WALK }); }
