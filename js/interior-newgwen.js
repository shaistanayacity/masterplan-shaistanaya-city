// Interior 3D New Gwen (denah & perabot dari foto unit contoh F5-08). Satuan meter, lantai y=0, bagian depan z=0, ke belakang z negatif.
// Lebar 5,4 m, panjang 8,4 m (~45 m2). Ruang tamu+makan di depan dengan plafon dobel tinggi; di belakang: kamar anak, lorong, kamar utama,
// kamar mandi (ujung lorong), dapur, dan area servis.
import { fotoSiap } from "./mobil-foto.js";
import { pad } from "./stik.js";
import { pasangTV, layarTV } from "./tv.js";
import { gerakan } from "./flamingo.js";
import { pasangRenang } from "./renang.js";
import * as THREE from "./vendor/three.module.js";
import { canvasTex } from "./house3d.js";
import { onSuasana, lampuAdegan, nightSky, senjaSky } from "./suasana.js";

const W = 5.4, D = 9.0, HL = 4.8, HB = 2.8, ZB = -4.4;           // lebar, panjang, tinggi ruang tamu, tinggi belakang, batas depan/belakang
export const M = (c, r = .8, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });
export const emi = (c, k = 1) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: .6 });
export const rnd = (() => { let s = 99; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
export const rep = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
export function box(w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; }
export function cyl(rt, rb, h, mat, x, y, z, seg = 16) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); return m; }
export function sph(r, mat, x, y, z) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat); m.position.set(x, y, z); return m; }
export function plane(w, h, mat, x, y, z, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; return m; }

// ---------- tekstur ----------
const floorTex = () => rep(canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#e4d4b6"; c.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${200 + rnd() * 30},${180 + rnd() * 30},${150 + rnd() * 30},.12)`; c.fillRect(rnd() * w, rnd() * h, 30, 2); } c.strokeStyle = "#cdbfa5"; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }), W / .8, D / .8);
export const wallTex = (a = "#d9dadb") => canvasTex(64, 64, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { c.fillStyle = "rgba(0,0,0,.006)"; c.fillRect(rnd() * w, rnd() * h, 6, 6); } });
const bathTile = (rx, ry) => rep(canvasTex(128, 256, (c, w, h) => { c.fillStyle = "#efe6d0"; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(150,130,100,${.06 + rnd() * .08})`; c.fillRect(rnd() * w, rnd() * h, 1, 18 + rnd() * 30); } c.strokeStyle = "#d4c8ae"; c.lineWidth = 4; c.strokeRect(0, 0, w, h); }), rx, ry);
export const marbleTex = () => canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#e9e9ee"; c.fillRect(0, 0, w, h); c.strokeStyle = "#7a7e90"; for (let i = 0; i < 14; i++) { c.lineWidth = .8 + rnd() * 2.2; c.beginPath(); let x = rnd() * w, y = 0; c.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (rnd() - .5) * 60; y += h / 8; c.lineTo(x, y); } c.stroke(); } });
const rugTex = () => canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#e4e0da"; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 40; const gr = c.createRadialGradient(x, y, 0, x, y, r); const dark = rnd() < .45; gr.addColorStop(0, dark ? "rgba(28,26,30,.8)" : "rgba(150,148,150,.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(30,28,32,${.1 + rnd() * .25})`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 10, 1 + rnd() * 2); } c.fillStyle = "rgba(240,236,230,.35)"; for (let i = 0; i < 30; i++) c.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 30, 3); });
const truckTex = () => canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#f7f1df"; c.fillRect(0, 0, w, h); const cols = ["#d63a2f", "#2f6fd6", "#f2b01c", "#222"]; for (let i = 0; i < 26; i++) { c.fillStyle = cols[i % 4]; const x = rnd() * w, y = rnd() * h; c.fillRect(x, y, 22, 12); c.fillStyle = "#222"; c.beginPath(); c.arc(x + 4, y + 13, 4, 0, 7); c.arc(x + 18, y + 13, 4, 0, 7); c.fill(); } });
export const duvetTex = () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#f4f2ee"; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(150,150,150,${.05 + rnd() * .09})`; c.fillRect(rnd() * w, rnd() * h, 22, 1.4); } });
export const woodDoor = () => canvasTex(128, 256, (c, w, h) => { c.fillStyle = "#8a5a36"; c.fillRect(0, 0, w, h); c.strokeStyle = "#2a1a10"; c.lineWidth = 3; for (let y = 0; y < h; y += 42) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let i = 0; i < 90; i++) { c.fillStyle = "rgba(60,30,10,.18)"; c.fillRect(rnd() * w, rnd() * h, 1, 12); } });

// ---------- komponen ----------
export function curtain(g, x, y, z, w, h, ry = 0) {                                    // tirai voil putih berlipat
  const grp = new THREE.Group(); const m = M(0xf6f6f6, 1, { transparent: true, opacity: .8, side: THREE.DoubleSide });
  for (let i = 0; i < Math.round(w / .12); i++) grp.add(plane(.1, h, m, -w / 2 + i * .12 + .06, 0, ((i % 2) - .5) * .05));
  grp.add(cyl(.018, .018, w + .2, M(0x2a2420), 0, h / 2 + .06, 0.03)).children[grp.children.length - 1].rotation.z = Math.PI / 2;
  grp.position.set(x, y + h / 2, z); grp.rotation.y = ry; g.add(grp);
}
export function windowDaylight(g, w, h, x, y, z, ry, frame = 0x1d1e22, grid = [2, 3]) {  // jendela berbingkai gelap dengan cahaya terang di luar
  const grp = new THREE.Group();
  grp.add(plane(w, h, emi(0xf4f9ff, 1.3), 0, 0, -.02)); grp.add(plane(w, h, emi(0xf4f9ff, 1.3), 0, 0, -.02, Math.PI));
  grp.add(box(w + .12, .06, .08, M(frame), 0, h / 2, 0)); grp.add(box(w + .12, .06, .08, M(frame), 0, -h / 2, 0)); grp.add(box(.06, h, .08, M(frame), -w / 2, 0, 0)); grp.add(box(.06, h, .08, M(frame), w / 2, 0, 0));
  for (let i = 1; i < grid[0]; i++) grp.add(box(.03, h, .05, M(frame), -w / 2 + w * i / grid[0], 0, 0));
  for (let j = 1; j < grid[1]; j++) grp.add(box(w, .03, .05, M(frame), 0, -h / 2 + h * j / grid[1], 0));
  grp.position.set(x, y + h / 2, z); grp.rotation.y = ry; g.add(grp);
}
export function doorFrame(g, x, z, axis, w = .9, h = 2.1, leafAngle = 0, leaf = 0x2b2430) {  // axis 'x' = dinding sejajar sumbu x (bukaan di arah z)
  const grp = new THREE.Group(); const fm = M(0x16171a, .6);
  grp.add(box(.07, h, .2, fm, -w / 2, h / 2, 0)); grp.add(box(.07, h, .2, fm, w / 2, h / 2, 0)); grp.add(box(w + .14, .07, .2, fm, 0, h, 0));
  if (leafAngle) { const l = new THREE.Group(); l.add(box(w - .02, h - .02, .04, M(leaf, .5), (w - .02) / 2, h / 2, 0)); l.add(box(.12, .03, .05, M(0xb9bcc2, .3, { metalness: .8 }), w - .15, 1.0, .05)); l.position.set(-w / 2, 0, 0); l.rotation.y = leafAngle; grp.add(l); }
  grp.position.set(x, 0, z); if (axis === "z") grp.rotation.y = Math.PI / 2; g.add(grp);
}
export function wallWithOpenings(g, mat, axis, fixed, from, to, h, openings, y0 = 0, thick = .12) {  // dinding dengan bukaan [[a,b,tinggiAtas,tinggiBawah]]
  const lo = Math.min(from, to), hi = Math.max(from, to);
  const ops = openings.map(([a, b, top, bot = 0]) => [Math.min(a, b), Math.max(a, b), top, bot]).sort((p, q) => p[0] - q[0]); let cur = lo;
  const put = (a, b, y1, y2) => { const len = b - a, c = (a + b) / 2, hh = y2 - y1; if (len < .01 || hh < .01) return; g.add(axis === "x" ? box(len + .004, hh + .004, thick, mat, c, y1 + hh / 2, fixed) : box(thick, hh + .004, len + .004, mat, fixed, y1 + hh / 2, c)); };
  ops.forEach(([a, b, top, bot]) => { put(cur, a, y0, h); if (top < h) put(a, b, top, h); if (bot > y0) put(a, b, y0, bot); cur = b; });
  put(cur, hi, y0, h);
}
export function downlight(g, x, y, z, k = 1) { const d = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .02, 16), emi(0xfff1c8, 2)); d.position.set(x, y - .01, z); g.add(d); }
export function plant(g, x, z, h = 1.0, col = 0x3f7a35, pot = 0xc9a24a) { const p = new THREE.Group(); p.add(cyl(.12, .09, .22, M(pot, .3, { metalness: .6 }), 0, .11, 0)); for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(.05, h * .7, 5), M(col, 1)); const a = i * .7; l.position.set(Math.cos(a) * .07, .22 + h * .35, Math.sin(a) * .07); l.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); p.add(l); } p.position.set(x, 0, z); g.add(p); }
export function orchid(g, x, y, z) { g.add(cyl(.05, .04, .1, M(0xffffff), x, y + .05, z)); for (let i = 0; i < 4; i++) g.add(sph(.045, M(i % 2 ? 0xf2f2f2 : 0xe9e4ee), x + (i - 1.5) * .05, y + .2 + (i % 2) * .08, z)); g.add(cyl(.006, .006, .22, M(0x3f7a35), x, y + .16, z)); }
export function framedArt(g, w, h, x, y, z, ry, kind = "flower") {
  const t = canvasTex(128, 128 * h / w, (c, ww, hh) => { c.fillStyle = kind === "tree" ? "#d8cfc2" : "#cfd0cc"; c.fillRect(0, 0, ww, hh); if (kind === "flower") { c.fillStyle = "#f4f1ea"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(ww * (.3 + i * .12), hh * (.45 + (i % 2) * .1), 12 + i * 3, 0, 7); c.fill(); } c.strokeStyle = "#6b6a58"; c.lineWidth = 2; c.beginPath(); c.moveTo(ww * .4, hh * .5); c.lineTo(ww * .35, hh * .95); c.stroke(); } else { c.strokeStyle = "#4a3e36"; c.lineWidth = 3; c.beginPath(); c.moveTo(ww * .5, hh); c.quadraticCurveTo(ww * .4, hh * .5, ww * .7, hh * .1); c.stroke(); c.fillStyle = "#f6efe8"; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(ww * (.4 + rnd() * .4), hh * (.1 + rnd() * .5), 4, 0, 7); c.fill(); } } });
  const grp = new THREE.Group(); grp.add(box(w + .06, h + .06, .03, M(0xb89455, .4, { metalness: .5 }), 0, 0, 0)); grp.add(plane(w, h, new THREE.MeshStandardMaterial({ map: t, roughness: .9 }), 0, 0, .02));
  grp.position.set(x, y, z); grp.rotation.y = ry; g.add(grp);
}
export function ac(g, x, y, z, ry) { const grp = new THREE.Group(); grp.add(box(.9, .27, .2, M(0xf6f6f6, .4), 0, 0, 0)); grp.add(box(.84, .05, .21, M(0xe6e6e8, .4), 0, -.08, .01)); grp.add(box(.1, .015, .21, emi(0x7fb4ff, .8), .32, .06, .01)); grp.position.set(x, y, z); grp.rotation.y = ry; g.add(grp); }
export function skirting(g, len, x, z, ry, h = .09) { const b = box(len, h, .02, M(0xb9a98c, .7), 0, h / 2, 0); const gp = new THREE.Group(); gp.add(b); gp.position.set(x, 0, z); gp.rotation.y = ry; g.add(gp); }

// ---------- ruang tamu & makan ----------
function livingDining(g, mats) {
  const wall = mats.wall, white = M(0xf6f6f7, .35), blk = M(0x15161a, .35, { metalness: .1 });
  // dinding depan z=0 (pintu kayu + jendela sempit + jendela tinggi berkisi)
  wallWithOpenings(g, wall, "x", 0, 0, W, HL, [[.6, 1.45, 2.15], [4.75, 5.2, 2.2, .35], [1.7, 4.7, 4.5, 3.4]], 0, .16);
  g.add(box(3.0, .02, .02, M(0x000), 3.2, 3.4, -.01));
  doorFrame(g, 1.025, -.03, "x", .85, 2.15); const dm = new THREE.MeshStandardMaterial({ map: woodDoor(), roughness: .6 }); const door = plane(.8, 2.1, dm, 1.025, 1.075, -.04, Math.PI); g.add(door);
  g.add(box(.05, .2, .03, M(0x222), .7, 1.0, -.07));
  windowDaylight(g, .45, 1.8, 4.975, .4, -.04, Math.PI, 0x1d1e22, [1, 4]); curtain(g, 4.975, .3, -.12, .75, 2.1);
  // jendela tinggi berkisi: area terang + lamel putih bergaris
  const lw = 3.0, lh = 1.1, lx = 3.2, ly = 3.95; g.add(plane(lw, lh, emi(0xf4f9ff, 1.4), lx, ly, -.04, Math.PI));
  for (let i = 0; i < 26; i++) g.add(box(.045, lh, .03, M(i % 3 ? 0x2a2b30 : 0xf0f0f2, .5), lx - lw / 2 + .06 + i * (lw - .1) / 25, ly, -.01));
  g.add(box(lw + .16, .07, .1, blk, lx, ly + lh / 2, -.03)); g.add(box(lw + .16, .07, .1, blk, lx, ly - lh / 2, -.03)); g.add(box(.07, lh, .1, blk, lx - lw / 2, ly, -.03)); g.add(box(.07, lh, .1, blk, lx + lw / 2, ly, -.03));
  framedArt(g, .62, 1.1, 2.2, 1.7, -.12, Math.PI, "tree"); plant(g, 5.1, -.4, 1.1, 0x4f8a3a);
  // lampu lantai (belakang pintu) dan sofa
  const fl = (x, z) => { const l = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.1; const leg = cyl(.012, .012, 1.5, M(0xc9c9cc, .3, { metalness: .8 }), Math.cos(a) * .14, .75, Math.sin(a) * .14); leg.rotation.set(Math.sin(a) * .1, 0, -Math.cos(a) * .1); l.add(leg); } const sh = new THREE.Mesh(new THREE.CylinderGeometry(.18, .26, .34, 20, 1, true), M(0xfff4dc, .9, { emissive: 0xffd89a, emissiveIntensity: .75, side: THREE.DoubleSide })); sh.position.y = 1.55; l.add(sh); l.position.set(x, 0, z); g.add(l); const pl = new THREE.PointLight(0xffd9a0, .5, 4, 2); pl.position.set(x, 1.5, z); g.add(pl); };
  fl(4.65, -.5);
  // dinding kanan x=W (sofa) & koridor
  wallWithOpenings(g, wall, "z", W, 0, ZB, HL, [[-.9, -.0 - .01, 0]].slice(0, 0), 0, .16);
  // dinding kiri x=0: TV unit + jendela prancis (makan)
  wallWithOpenings(g, mats.wain, "z", 0, 0, ZB, HL, [[-2.95, -4.2, 2.55, 0.0]], 0, .16);
  windowDaylight(g, 1.1, 2.4, .06, 0, -3.57, Math.PI / 2, 0x1d1e22, [2, 6]); curtain(g, .1, 0, -3.57, 1.6, 2.55, Math.PI / 2);
  // wainscot putih berbingkai di sepanjang dinding kiri bawah
  const wainMat = M(0xfbfbfb, .25);
  for (let z = -2.9; z > -4.3; z -= 1.0) { g.add(box(.03, 1.0, .9, wainMat, .09, 1.0, z - .45)); g.add(box(.02, .9, .8, M(0xeaeaea, .3), .115, 1.0, z - .45)); }
  g.add(box(.05, .06, ZB * -1, wainMat, .1, 1.55, ZB / 2));
  // TV unit (dinding kiri, di dekat depan)
  const tv = new THREE.Group(); tv.position.set(.05, 0, -.3);
  tv.add(box(.45, .85, 2.7, blk, .22, .43, -1.35));                                          // kabinet bawah hitam
  for (let i = 0; i < 4; i++) tv.add(box(.02, .72, .6, M(0x23242a, .4), .46, .43, -.3 - i * .66));
  tv.add(box(.6, .06, 2.74, white, .3, .88, -1.35)); tv.add(box(.12, 2.2, 2.74, white, .06, 2.0, -1.35)); tv.add(box(.22, .1, 2.74, white, .12, 3.2, -1.35));
  tv.add(box(.04, 2.0, 2.4, M(0xededf0, .5), .13, 2.05, -1.35)); tv.add(box(.05, .055, 2.2, emi(0xffc15a, 2.5), .45, .92, -1.35)); const tvl = new THREE.PointLight(0xffc880, .4, 3, 2); tvl.position.set(.7, 1.0, -1.35); tv.add(tvl);
  const scr = box(.06, .72, 1.3, M(0x0b0c10, .15, { metalness: .5 }), .2, 1.65, -1.2); layarTV(scr, 1.3, .72, .03, "x"); tv.add(scr);
  tv.add(box(.12, .06, .12, M(0x333), .12, 1.65, -1.2));
  g.add(tv);
  // rak lengkung (niche) di samping TV
  const ni = new THREE.Group(); ni.position.set(.08, 0, -3.0); ni.add(box(.38, 2.25, .75, white, .19, 1.13, 0)); ni.add(box(.34, 1.95, .6, M(0xdedee3, .5), .2, 1.15, 0));
  for (let i = 0; i < 4; i++) ni.add(box(.34, .03, .58, white, .21, .5 + i * .45, 0)); ni.add(box(.02, 1.9, .03, emi(0xffc15a, 2.2), .38, 1.15, .28));
  const arc = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .36, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), white); arc.position.set(.19, 2.3, 0); ni.add(arc); g.add(ni);
  orchid(g, .35, .88, -2.7); [0, 1, 2].forEach((i) => g.add(box(.2, .28, .03, M(i === 1 ? 0xe9e9e9 : 0x222, .5), .3, 1.02 + i * .0, -.7 - i * .17)));
  // sofa abu terang (menghadap TV)
  const sofa = new THREE.Group(); sofa.position.set(4.45, 0, -1.65); sofa.rotation.y = -Math.PI / 2;
  const fab = M(0xcdc8c0, 1); sofa.add(box(1.85, .26, .88, fab, 0, .36, 0)); for (let i = 0; i < 6; i++) { const bt = sph(.018, M(0xa9a49c, .6), -.7 + i * .28, .86, -.23); sofa.add(bt); } sofa.add(box(1.85, .5, .2, fab, 0, .78, -.34)); [-1, 1].forEach((s) => { sofa.add(box(.15, .45, .86, fab, s * .94, .6, 0)); });
  for (let i = 0; i < 2; i++) sofa.add(box(.85, .16, .68, M(0xe3e0dc, 1), -.44 + i * .88, .55, .04));
  [-.7, .7].forEach((x, i) => { const cu = box(.38, .38, .12, M(i ? 0x8f9296 : 0xb9b6b6, 1), x, .8, -.1); cu.rotation.z = (i ? 1 : -1) * .15; sofa.add(cu); }); [[-.88, -.35], [.88, -.35], [-.88, .35], [.88, .35]].forEach(([x, z]) => sofa.add(cyl(.025, .02, .3, M(0xd9602a, .5), x, .15, z, 8)));
  g.add(sofa);
  // karpet & meja kopi bulat gelap
  const rug = plane(2.5, 1.9, new THREE.MeshStandardMaterial({ map: rugTex(), roughness: 1 }), 2.4, .012, -1.7); rug.rotation.x = -Math.PI / 2; rug.rotation.z = .1; g.add(rug);
  const ct = new THREE.Group(); ct.position.set(2.7, 0, -1.65); ct.add(new THREE.Mesh(new THREE.CylinderGeometry(.52, .5, .05, 32), M(0x2c1f19, .45))); ct.children[0].position.y = .43; ct.add(cyl(.12, .2, .42, M(0x2c1f19, .5), 0, .21, 0)); orchid(ct, 0, .46, 0); g.add(ct);
  [[5.05, -2.7], [4.7, -3.3]].forEach(([x, z], k) => { g.add(cyl(.12, .09, .22, M(0xc9a24a, .3, { metalness: .7 }), x, .52, z)); [[-.1, -.1], [.1, -.1], [.1, .1], [-.1, .1]].forEach(([a2, b2]) => g.add(cyl(.01, .01, .45, M(0x16161a, .5), x + a2, .22, z + b2, 6))); for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(.04, .8 + rnd() * .3, 5), M(0x4f8a3a, 1)); const a3 = i * .9; l.position.set(x + Math.cos(a3) * .07, 1.0, z + Math.sin(a3) * .07); l.rotation.set(Math.sin(a3) * .25, 0, -Math.cos(a3) * .25); g.add(l); } for (let i = 0; i < 6; i++) g.add(sph(.06, M(0xfdfdfb, .6), x + (rnd() - .5) * .22, 1.3 + rnd() * .4, z + (rnd() - .5) * .22)); });
  // set makan: meja hitam, 4 kursi abu, vas bunga, lampu lantai kiri
  const dn = new THREE.Group(); dn.position.set(1.45, 0, -3.5); dn.rotation.y = Math.PI / 2;
  dn.add(box(1.6, .05, .85, new THREE.MeshStandardMaterial({ map: marbleTex(), roughness: .2 }), 0, .75, 0)); dn.add(box(1.62, .02, .87, M(0x15161a, .4), 0, .725, 0)); [[-.7, -.35], [.7, -.35], [-.7, .35], [.7, .35]].forEach(([x, z]) => dn.add(box(.05, .74, .05, M(0x151211, .5), x, .37, z)));
  dn.add(box(1.6, .006, .3, M(0xd9d4c8, 1), 0, .78, 0));
  [-.6, .6].forEach((x) => [-1, 1].forEach((s) => { const ch = new THREE.Group(); ch.add(box(.44, .06, .44, M(0x50586a, 1), 0, .46, 0)); ch.add(box(.44, .55, .06, M(0x50586a, 1), 0, .74, -.2 * s)); [[-.19, -.19], [.19, -.19], [.19, .19], [.19, -.19]].forEach(([a, b]) => ch.add(box(.04, .46, .04, M(0x15161a, .5), a, .23, b))); ch.position.set(x, 0, s * .6); ch.rotation.y = s > 0 ? Math.PI : 0; dn.add(ch); }));
  [[-.6, -.2], [.6, -.2], [-.6, .2], [.6, .2]].forEach(([x, z]) => { dn.add(cyl(.12, .12, .01, M(0x2a2b30, .5), x, .79, z)); dn.add(cyl(.09, .05, .06, M(0xa6aaa8, .6), x, .83, z)); dn.add(cyl(.025, .025, .13, M(0xdfe8ee, .1, { transparent: true, opacity: .6 }), x + .2, .86, z - .1)); });
  dn.add(cyl(.05, .07, .3, M(0xd6cfc4, .4), 0, .93, 0)); for (let i = 0; i < 7; i++) { dn.add(sph(.04, M(0xf8f8f6, .7), (rnd() - .5) * .24, 1.15 + rnd() * .15, (rnd() - .5) * .24)); }
  g.add(dn); fl(.35, -2.3);
  // pendant ring emas dengan 3 bola
  const pend = new THREE.Group(); pend.position.set(2.6, 3.7, -1.8); const ring = new THREE.Mesh(new THREE.TorusGeometry(.32, .012, 8, 36), M(0xc9a24a, .3, { metalness: .8 })); ring.rotation.x = Math.PI / 2; pend.add(ring); pend.add(cyl(.006, .006, 1.1, M(0xc9a24a, .3, { metalness: .8 }), 0, .55, 0));
  [0, 2.1, 4.2].forEach((a) => pend.add(sph(.09, emi(0xfff2cf, 2), Math.cos(a) * .32, -.02 - (a > 3 ? .1 : 0), Math.sin(a) * .32))); const pl = new THREE.PointLight(0xffe5b0, .8, 7, 2); pl.position.y = -.2; pend.add(pl); g.add(pend);
  [[1.2, -.9], [2.6, -.9], [4.0, -.9], [1.2, -2.6], [2.6, -2.6], [4.0, -2.6], [1.2, -3.9], [2.6, -3.9], [4.0, -3.9]].forEach(([x, z]) => downlight(g, x, HL, z));
  // dinding kanan (x=W) + dinding ruang belakang
  g.add(box(.16, HL, -ZB - .0, wall, W, HL / 2, ZB / 2 - 0));
  framedArt(g, .8, 1.0, W - .1, 1.75, -3.5, -Math.PI / 2, "flower"); skirting(g, ZB * -1, W - .09, ZB / 2, -Math.PI / 2); skirting(g, W, W / 2, -.09, 0);
  ac(g, W - .15, 3.0, -2.2, -Math.PI / 2);
}

// ---------- kamar anak (ranjang tingkat) ----------
function kidsRoom(g, mats) {
  const x0 = 0, x1 = 2.4, z0 = ZB, z1 = -6.4, grey = M(0x7a7c82, .5), white = M(0xf2f2f4, .4);
  const bunk = new THREE.Group(); bunk.position.set(.12, 0, z1);                                        // z lokal 0 = dinding belakang, + = ke dalam kamar
  bunk.add(box(2.0, .3, .9, grey, 1.0, .2, .45));                                                       // dasar laci (melengkung di depan)
  [[0, -.08], [1, 0], [2, -.08]].forEach(([i, dz]) => { const dr = box(.62, .34, .03, grey, .38 + i * .62, .26, 1.0 + (i === 1 ? .06 : 0)); dr.rotation.y = (i - 1) * .16; bunk.add(dr); bunk.add(box(.16, .025, .03, M(0x111, .5), .38 + i * .62, .32, 1.04 + (i === 1 ? .06 : 0))); });
  const kb = new THREE.MeshStandardMaterial({ map: truckTex(), roughness: 1 }); bunk.add(box(1.95, .16, .92, kb, 1.0, .6, .5));              // kasur bawah bermotif truk
  bunk.add(box(1.95, .16, .92, M(0xf6f6f4, 1), 1.0, 1.55, .5)); bunk.add(box(2.0, .05, .98, grey, 1.0, 1.3, .5)); bunk.add(box(2.0, .1, .98, M(0xdadada, .5), 1.0, 1.3, .5));
  for (let i = 0; i < 11; i++) bunk.add(box(.04, .52, .04, grey, .1 + i * .18, 1.85, .98)); bunk.add(box(2.0, .05, .05, grey, 1.0, 2.1, .98));
  bunk.add(box(2.0, .9, .05, M(0x8a8174, .6), 1.0, .85, .04)); bunk.add(box(2.0, .04, .02, emi(0xffd89a, 1.0), 1.0, 1.2, .96)); bunk.add(box(.05, 1.9, .98, grey, 2.0, .95, .5));
  [[.45, .8], [1.2, .8], [1.8, .8]].forEach(([fx, fw]) => { bunk.add(box(.02, .7, .02, white, fx - fw / 2 * .45, .85, .07)); bunk.add(box(.02, .7, .02, white, fx + fw / 2 * .45, .85, .07)); });  // bingkai putih di panel coklat
  for (let i = 0; i < 3; i++) { bunk.add(box(.5, .3, .9, white, -.3 + i * .09, .15 + i * .3, .5)); bunk.add(box(.16, .025, .03, M(0x111, .5), -.3 + i * .09, .22 + i * .3, .96)); }
  g.add(bunk);
  // rak sudut bermarmer
  const sh = new THREE.Group(); sh.position.set(2.1, 0, z1 + .55);
  sh.add(box(.3, 2.2, .55, grey, 0, 1.1, 0)); sh.add(plane(.28, 1.6, new THREE.MeshStandardMaterial({ map: marbleTex(), roughness: .3 }), .02, 1.3, -.265, 0)); for (let i = 0; i < 5; i++) sh.add(box(.3, .03, .5, M(0x8a8174, .5), 0, .5 + i * .35, 0)); orchid(sh, 0, 2.2, -.1); sh.add(sph(.1, M(0xf2f2f2, .5), 0, 1.1, -.1)); sh.add(box(.18, .22, .02, M(0xe8e6e0, .5), 0, 1.45, .1)); plant(sh, 0, .0, .3, 0x4f8a3a, 0x8a5a2a); sh.children[sh.children.length - 1].position.set(0, 1.5, .0); g.add(sh);
  // jendela + tirai + AC + lampu
  windowDaylight(g, .8, 1.5, .08, .55, -5.5, Math.PI / 2, 0x16171a, [2, 3]); curtain(g, .1, .5, -5.5, 1.2, 2.2, Math.PI / 2);
  ac(g, 1.2, 2.45, z0 - .08 - .0 + .0, 0); downlight(g, 1.3, HB, -5.9); downlight(g, 1.3, HB, -6.5);
  framedArt(g, .5, .65, 2.35, 1.7, -5.2, -Math.PI / 2, "flower");
}

// ---------- kamar utama ----------
function masterRoom(g) {
  const x0 = 3.4, x1 = W, z0 = ZB, z1 = -7.4;
  // kasur 150 putih + sprei abu, kepala beludru scalloped, bantal abu
  const bed = new THREE.Group(); bed.position.set(4.62, 0, z1 + .02);
  bed.add(box(1.55, .3, 2.05, M(0xe8e4dc, 1), 0, .2, 1.05)); bed.add(box(1.5, .22, 1.95, new THREE.MeshStandardMaterial({ map: duvetTex(), roughness: 1 }), 0, .46, 1.1)); bed.add(box(1.52, .02, .55, M(0x8a8c90, 1), 0, .58, 1.2));
  bed.add(box(1.7, .9, .12, M(0xcfc5ad, 1), 0, .6, .02)); for (let i = 0; i < 5; i++) { const sc = cyl(.18, .18, .14, M(0xcfc5ad, 1), -.68 + i * .34, 1.06, .03, 20); sc.rotation.x = Math.PI / 2; bed.add(sc); }
  [[-.4, .45], [.4, .45]].forEach(([x, z], i) => { bed.add(box(.55, .26, .12, M(0xf5f5f3, 1), x, .75, z - .3)); }); [[-.4, .7], [.4, .7]].forEach(([x, z]) => { const cu = box(.42, .38, .1, M(0x5c5e62, 1), x, .74, z - .15); cu.rotation.x = -.2; bed.add(cu); });
  g.add(bed); g.add(box(1.8, 1.4, .05, white(), 4.62, 1.6, z1 + .05));                          // panel dinding berbingkai putih
  for (let i = 0; i < 2; i++) g.add(box(1.0 - i * .1, 1.0 - i * .1, .02, M(0xfbfbfb, .3), 4.62, 1.65, z1 + .09 + i * .01));
  // meja rias putih + cermin lengkung emas
  const v = new THREE.Group(); v.position.set(3.65, 0, z1 + .22); v.add(box(.4, .75, .4, M(0xf0f0f2, .4), 0, .38, 0)); v.add(box(.4, .04, .44, M(0xdcdce0, .3), 0, .76, 0)); const mir = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .03, 24, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), M(0xd8dde2, .05, { metalness: .9 })); mir.position.set(-.18, 1.6, 0); v.add(mir); v.add(box(.03, .85, .5, M(0xd8dde2, .05, { metalness: .9 }), -.18, 1.2, 0)); v.add(cyl(.1, .1, .2, M(0x44474c, 1), .2, .1, .5)); v.add(cyl(.02, .02, .5, M(0x111, .4), .1, 1.0, -.1)); g.add(v);
  // lemari dinding (rak terbuka + gantungan baju + kabinet hitam)
  const wd = new THREE.Group(); wd.position.set(x0 + .27, 0, -5.3);                           // lokal +x = ke dalam kamar, z = lebar 1,3 m
  const wh = M(0xfafafa, .3), bk = M(0x14151a, .3);
  wd.add(box(.03, 2.1, 1.34, wh, -.235, 1.05, 0)); wd.add(box(.5, .04, 1.34, wh, 0, 2.1, 0));                         // panel belakang + atap
  [-.66, 0, .66].forEach((z) => wd.add(box(.5, 2.1, .03, wh, 0, 1.05, z)));                                              // sisi + sekat tengah
  wd.add(box(.46, .86, 1.28, bk, .02, .45, 0)); wd.add(box(.5, .03, 1.34, wh, 0, .9, 0));                               // kabinet hitam di bawah
  for (let i = 0; i < 4; i++) wd.add(box(.46, .03, .62, wh, 0, 1.2 + i * .28, -.33));                                   // rak terbuka (kiri)
  wd.add(box(.46, .03, .62, wh, 0, 1.78, .33));                                                                          // rak atas (kanan)
  { const rodW = cyl(.012, .012, .62, M(0xcfcfd2, .3, { metalness: .8 }), 0, 1.72, .33); rodW.rotation.x = Math.PI / 2; wd.add(rodW); }
  [0xe9d98a, 0xf1f1ee, 0x2a2a2e, 0xdcd8c8, 0xece5c9].forEach((c, i) => wd.add(box(.04, .55, .22, M(c, 1), 0, 1.4, .08 + i * .12)));                                 // baju tergantung
  [0, 1, 2].forEach((i) => wd.add(box(.3, .06, .4, M(0xf3f1ec, 1), 0, 1.25 + i * .28, -.33)));                          // handuk terlipat
  [[.12, 1.5, 0x2a2a2e], [.08, 1.78, 0xc8b99a]].forEach(([d, y, c]) => wd.add(box(.2, .26, .22, M(c, 1), 0, y + .1, -.36)));                                       // kotak & buku
  g.add(wd);
  windowDaylight(g, .6, 1.5, x1 - .06, .55, -6.3, -Math.PI / 2, 0x16171a, [1, 3]); curtain(g, x1 - .1, .5, -6.3, 1.0, 2.2, -Math.PI / 2);
  ac(g, 4.4, 2.45, z0 - .08, 0); framedArt(g, .55, .75, x1 - .05, 1.55, -5.1, -Math.PI / 2, "flower"); downlight(g, 4.6, HB, -5.9); downlight(g, 4.6, HB, -6.6);
}
const white = () => M(0xfbfbfb, .3);

// ---------- kamar mandi ----------
function bathroom(g) {
  const bx0 = 2.4, bx1 = 3.4, bz0 = -7.4, bz1 = -D; const tl = new THREE.MeshStandardMaterial({ map: bathTile(1.4, 2), roughness: .25 });
  [[bx0, bz0, "z", bz1 - bz0], [bx1, bz0, "z", bz1 - bz0]].forEach(([x, , , len]) => g.add(box(.05, HB, Math.abs(len), tl, x + (x === bx0 ? .03 : -.03), HB / 2, (bz0 + bz1) / 2)));
  g.add(box(bx1 - bx0, HB, .05, tl, (bx0 + bx1) / 2, HB / 2, bz1 + .03));
  // closet duduk
  const wc = new THREE.Group(); wc.position.set(bx1 - .32, 0, bz1 + .5); wc.add(cyl(.2, .14, .4, M(0xf8f8f8, .15), 0, .2, 0)); const seat = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .04, 20), M(0xf4f4f4, .15)); seat.position.set(0, .42, .1); seat.scale.z = 1.25; wc.add(seat); wc.add(box(.36, .4, .16, M(0xf8f8f8, .15), 0, .55, -.2)); wc.add(cyl(.03, .03, .01, M(0xcfd2d6, .2, { metalness: .7 }), 0, .76, -.2)); g.add(wc);
  // shower: selang + hand-shower + kran krom + gantungan hitam + lubang air
  g.add(cyl(.012, .012, .75, M(0xcfd2d6, .2, { metalness: .9 }), bx0 + .06, 1.3, bz1 + .45)); g.add(cyl(.06, .05, .03, M(0xd6d9de, .2, { metalness: .9 }), bx0 + .07, 1.95, bz1 + .45)); g.add(box(.1, .06, .06, M(0xcfd2d6, .2, { metalness: .9 }), bx0 + .06, 1.05, bz1 + .45));
  [.4, .7].forEach((dz) => g.add(sph(.025, M(0x111, .3), bx0 + .05, 1.6, bz1 + dz))); g.add(cyl(.07, .07, .01, M(0xb9bcc2, .3, { metalness: .8 }), (bx0 + bx1) / 2, .005, bz1 + .5));
  // ceruk (niche) dengan tanaman + botol + pot hitam
  g.add(box(.5, .12, .02, M(0xdcd0b8, .3), (bx0 + bx1) / 2, 1.2, bz1 + .06)); g.add(cyl(.03, .03, .08, M(0x1a1a1c), (bx0 + bx1) / 2 - .1, 1.26, bz1 + .08)); g.add(cyl(.03, .03, .08, M(0x1a1a1c), (bx0 + bx1) / 2, 1.26, bz1 + .08)); g.add(sph(.03, M(0x4f8a3a, 1), (bx0 + bx1) / 2 + .15, 1.26, bz1 + .08));
  g.add(box(.62, .12, .03, M(0xcfc4a8, .4), (bx0 + bx1) / 2, 1.35, bz1 + .05)); g.add(box(.1, .14, .02, M(0x16161a, .5), (bx0 + bx1) / 2 + .12, 1.4, bz1 + .06));
  // kipas, lampu, pintu berlouver hitam
  g.add(box(.2, .02, .2, M(0xe6e6e8, .5), (bx0 + bx1) / 2 + .2, HB - .01, -8.0)); downlight(g, (bx0 + bx1) / 2, HB, -8.2); const bl = new THREE.PointLight(0xfff0c8, .7, 3, 2); bl.position.set((bx0 + bx1) / 2, 2.3, -8.1); g.add(bl);
  doorFrame(g, 2.9, bz0, "x", .78, 2.05, 0); doorFrame(g, 2.4, -6.9, "z", .8, 2.1, -1.5);
  const lv = new THREE.Group(); lv.position.set(2.51, 0, bz0 + .02); lv.add(box(.78, 2.05, .04, M(0x15161a, .5), 0, 1.03, 0)); for (let i = 0; i < 12; i++) lv.add(box(.74, .05, .05, M(0x23242a, .4), 0, .15 + i * .165, .03)); lv.rotation.y = -1.52; g.add(lv);
  // pelapis lantai mandi
  const fl = plane(bx1 - bx0, Math.abs(bz1 - bz0), M(0xe4dfd2, .2), (bx0 + bx1) / 2, .006, (bz0 + bz1) / 2); fl.rotation.x = -Math.PI / 2; g.add(fl);
}

// ---------- dapur & servis ----------
function kitchen(g) {
  const kx0 = 0, kx1 = 2.4, kz0 = -6.4, kz1 = -D; const tile = rep(canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#4b4f55"; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(${40 + rnd() * 50},${44 + rnd() * 50},${48 + rnd() * 50},.5)`; c.fillRect(rnd() * w, rnd() * h, 5, 5); } c.strokeStyle = "#2a2d31"; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }), 3, 2);
  const fl = plane(kx1 - kx0, kz0 - kz1, new THREE.MeshStandardMaterial({ map: tile, roughness: .55 }), (kx0 + kx1) / 2, .007, (kz0 + kz1) / 2); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const set = new THREE.Group(); set.position.set(1.3, 0, kz1 + .3);
  set.add(box(1.5, .75, .56, M(0x14151a, .35), 0, .38, 0)); [-.37, .37].forEach((x) => { set.add(box(.7, .6, .02, M(0x1c1d22, .4), x, .4, .29)); set.add(box(.52, .44, .02, M(0x14151a, .4), x, .4, .3)); });
  set.add(box(1.54, .05, .6, M(0xfafafa, .25), 0, .78, 0)); set.add(box(1.5, .75, .03, M(0xf2f2f4, .3), 0, 1.2, -.28));
  set.add(box(.7, .02, .45, M(0xc9ccd0, .25, { metalness: .8 }), .45, .795, 0)); set.add(cyl(.015, .015, .28, M(0xd6d9de, .2, { metalness: .9 }), .45, .94, -.2)); set.add(box(.6, .02, .5, M(0x111, .3), -.35, .8, 0)); [-.5, -.22].forEach((x) => set.add(cyl(.07, .07, .015, M(0x2a2a2e, .4), x, .82, -.02))); set.add(cyl(.12, .12, .06, M(0xe8e0d0, .6), -.35, .85, .02)); set.add(box(.04, .22, .04, M(0x15161a), -.65, .9, -.15));
  set.add(box(.8, .72, .3, M(0xfafafa, .3), -.2, 1.58, -.12)); set.add(box(.02, .6, .02, M(0xe6e6e8), -.2, 1.58, .04)); set.add(box(.8, .72, .02, M(0xededf0, .5), -.2, 1.58, .04)); set.add(box(.22, .28, .02, M(0xd9e8d0, .8), .42, 1.5, -.1));
  g.add(set);
  const botanic = (w, h, y, z, tint) => { const t = canvasTex(128, Math.round(128 * h / w), (c, ww, hh) => { c.fillStyle = "#e6ebd6"; c.fillRect(0, 0, ww, hh); c.fillStyle = tint; for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(ww * (.3 + rnd() * .4), hh * (.2 + rnd() * .6), 7 + rnd() * 9, 14 + rnd() * 16, rnd() * 2 - 1, 0, 7); c.fill(); } c.fillStyle = "#3a4a2a"; c.fillRect(ww * .1, hh * .88, ww * .8, 3); });
    const fr = new THREE.Group(); fr.position.set(.12, y, z); fr.rotation.y = Math.PI / 2; fr.add(box(w + .04, h + .04, .03, M(0xf4f4f2, .5), 0, 0, 0)); fr.add(plane(w, h, new THREE.MeshStandardMaterial({ map: t, roughness: .9 }), 0, 0, .02)); g.add(fr); };
  botanic(.5, .7, 1.75, -7.3, "#6f8f5a"); botanic(.4, .55, 1.65, -7.9, "#7f9b66"); botanic(.4, .5, 1.35, -8.55, "#5d7f4d"); const sk = box(.9, .05, 1.3, emi(0xf4f9ff, 1.2), 1.2, HB + .55, -8.3); g.add(sk); const kl = new THREE.PointLight(0xfff4d8, .9, 4, 2); kl.position.set(1.2, 2.4, -7.6); g.add(kl);
  // area servis (belakang kanan) tertutup + pintu
  
}

// ---------- rangkaian ----------
export function build() {
  const g = new THREE.Group();
  const wall = new THREE.MeshStandardMaterial({ map: wallTex("#d3d7d4"), roughness: .95 });
  const wallLite = new THREE.MeshStandardMaterial({ map: wallTex("#dde1de"), roughness: .95 });
  const mats = { wall: wallLite, wain: wallLite };
  const floor = plane(W, D, new THREE.MeshStandardMaterial({ map: floorTex(), roughness: .1, metalness: .04 }), W / 2, 0, -D / 2); floor.rotation.x = -Math.PI / 2; g.add(floor);
  // plafon: depan tinggi (dobel tinggi) + belakang rendah
  const c1 = plane(W, -ZB, M(0xf3f3f4, 1), W / 2, HL, ZB / 2); c1.rotation.x = Math.PI / 2; c1.name = 'ceil'; g.add(c1);
  const c2 = plane(W, D + ZB, M(0xf3f3f4, 1), W / 2, HB, (ZB - D) / 2); c2.rotation.x = Math.PI / 2; c2.name = 'ceil'; g.add(c2);
  // dinding luar (kiri, kanan, belakang) dan dinding pemisah ruang belakang
  g.add(box(.16, HB, D + ZB, wallLite, 0, HB / 2, (ZB - D) / 2)); g.add(box(.16, HB, D + ZB, wallLite, W, HB / 2, (ZB - D) / 2)); g.add(box(W, HB, .16, wallLite, W / 2, HB / 2, -D));
  // dinding atas pemisah depan-belakang (tinggi penuh, terbuka di lorong): z=ZB
  wallWithOpenings(g, wallLite, "x", ZB, 0, W, HL, [[2.4, 3.4, HB + .3]].filter((o) => o[2] > 0.5), 0, .16);
  // partisi ruang belakang
  wallWithOpenings(g, wallLite, "z", 2.4, ZB, -7.4, HB, [[-5.55, -4.7, 2.1], [-7.3, -6.5, 2.1]], 0, .12);   // sisi kiri lorong: pintu kamar anak & dapur
  wallWithOpenings(g, wallLite, "z", 3.4, ZB, -7.4, HB, [[-6.9, -6.1, 2.1]], 0, .12);                // sisi kanan lorong: pintu kamar utama
  wallWithOpenings(g, wallLite, "x", -6.4, 0, 2.4, HB, [], 0, .12);                                      // pemisah kamar anak / dapur
  wallWithOpenings(g, wallLite, "x", -7.4, 2.4, 3.4, HB, [[2.51, 3.29, 2.05]], 0, .12);                  // pintu kamar mandi
  wallWithOpenings(g, wallLite, "x", -7.4, 3.4, W, HB, [], 0, .12);                                      // pemisah kamar utama / servis
  doorFrame(g, 2.4, -5.125, "z", .85, 2.1, -1.5); doorFrame(g, 3.4, -6.5, "z", .85, 2.1, 1.5);
  livingDining(g, mats); kidsRoom(g, mats); masterRoom(g); bathroom(g); kitchen(g);
  // cahaya
  g.add(new THREE.AmbientLight(0xffffff, .85)); g.add(new THREE.HemisphereLight(0xf4f8ff, 0xd9c9a8, .75));
  const sun = new THREE.DirectionalLight(0xfff3dd, .7); sun.position.set(3, 6, 4); g.add(sun);
  const cor = new THREE.PointLight(0xfff0d0, .7, 4, 2); cor.position.set(3, 2.4, -6.2); g.add(cor);
  return g;
}

export const ROOMS = [
  { key: "tamu",  label: "Ruang Tamu",   pos: [1.0, 1.55, -.55],  look: [4.4, .85, -2.3],  fov: 80,  photos: ["tamu", "tamu2"] },
  { key: "makan", label: "Ruang Makan",  pos: [3.7, 1.5, -1.0],   look: [1.0, .9, -3.7],   fov: 80,  photos: ["makan", "tamu2"] },
  { key: "anak",  label: "Kamar Anak",   pos: [2.25, 1.55, -4.5], look: [1.0, 1.1, -6.3], fov: 105, photos: ["anak", "anak2"] },
  { key: "utama", label: "Kamar Utama",  pos: [5.05, 1.55, -4.55], look: [4.0, .85, -7.1], fov: 100,  photos: ["utama", "utama2", "utama3"] },
  { key: "mandi", label: "Kamar Mandi",  pos: [2.9, 1.55, -7.62], look: [2.9, 1.0, -8.9],  fov: 100, photos: ["mandi", "mandi2", "mandi3"] },
  { key: "dapur", label: "Dapur",        pos: [2.0, 1.5, -6.7],   look: [.8, .9, -8.5],    fov: 100, photos: ["dapur"] },
];

// ---------- penampil: geser untuk melihat sekeliling, roda/cubit untuk zoom, tombol pindah ruangan ----------
export function mountInterior(el, onRoom) { return mountWith(el, onRoom, build, ROOMS); }
// Gabungkan mesh statis bermaterial sama supaya ringan di HP. Mesh asli disimpan (tanpa digambar) untuk cek tabrakan.
function optimize(root) {
  root.updateMatrixWorld(true); const solids = [], buckets = new Map(), gone = [];
  const sig = (m) => m.type + [m.color && m.color.getHex(), m.roughness, m.metalness, m.emissive && m.emissive.getHex(), m.emissiveIntensity, m.side, m.map && m.map.uuid, m.emissiveMap && m.emissiveMap.uuid].join();
  root.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || o.userData.hidup) return; let up = false; for (let q = o; q; q = q.parent) { if (q.name === "upper") up = true; if (q.userData.tipis) o.userData.tipis = true; }
    const named = o.name === "ceil" || o.name === "ceil2" ? o.name : ""; if (!named && !o.material.transparent && o.matrixWorld.elements[12] < 100) solids.push(o); if (o.material.transparent || o.name === "layarTV") return;               // layar TV berdiri sendiri supaya bisa memutar video (js/tv.js)
    const k = [sig(o.material), up, named, !!o.userData.cast].join("|"); if (!buckets.has(k)) buckets.set(k, { m: o.material, up, named, cast: !!o.userData.cast, list: [] }); buckets.get(k).list.push(o); gone.push(o); });
  const U = new THREE.Group(); U.name = "upper";
  buckets.forEach((b) => { let n = 0; const gs = b.list.map((o) => { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld); if (o.matrixWorld.determinant() < 0) { const p = g.attributes; ["position", "normal", "uv"].forEach((a) => { const t = p[a], s = t.itemSize; for (let i = 0; i < t.count; i += 3) for (let c = 0; c < s; c++) { const x = t.array[(i + 1) * s + c]; t.array[(i + 1) * s + c] = t.array[(i + 2) * s + c]; t.array[(i + 2) * s + c] = x; } }); } n += g.attributes.position.count; return g; });
    const G = new THREE.BufferGeometry(); [["position", 3], ["normal", 3], ["uv", 2]].forEach(([a, s]) => { const arr = new Float32Array(n * s); let off = 0; gs.forEach((g) => { if (g.attributes[a]) arr.set(g.attributes[a].array, off); off += g.attributes.position.count * s; }); G.setAttribute(a, new THREE.BufferAttribute(arr, s)); });
    const q = new THREE.Mesh(G, b.m); q.name = b.named; q.castShadow = b.cast; q.receiveShadow = true; q.userData = { floor: b.up ? 2 : 1, cast: b.cast }; (b.up ? U : root).add(q); });
  gone.forEach((o) => o.removeFromParent()); root.add(U); return solids;
}
export function mountWith(el, onRoom, buildFn, rooms, opts = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(opts.bg || 0xe9eaec); const built = buildFn(); scene.add(built); el.__scene = scene;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); let mutu = Math.min(devicePixelRatio || 1, matchMedia("(pointer: coarse)").matches ? 1.6 : 2); renderer.setPixelRatio(mutu);
  el.appendChild(renderer.domElement); renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:none;cursor:grab";
  const cam = new THREE.PerspectiveCamera(72, 1, .05, 220); let solids = null, casters = [];
  if (opts.rich) {                                                                         // tampilan hangat ala render: tone mapping, pantulan lingkungan, bayangan perabot
    solids = optimize(built); fotoSiap().then(() => { renderer.shadowMap.needsUpdate = true; }); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
    const es = new THREE.Scene(), rm = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 6), new THREE.MeshBasicMaterial({ color: 0xb9b2a6, side: THREE.BackSide })); es.add(rm); [[0, 1.45, 0, 2, .05, 2, 0xffffff, 6], [2.95, 0, 0, .05, 2, 3, 0xfffaf0, 5], [-2.95, .3, 1, .05, .6, 2, 0xffd9a0, 3]].forEach(([x, y, z, w, h, d, c, k]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); es.add(m); });
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, .04).texture; scene.environmentIntensity = .42; pm.dispose();
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    const sun = scene.getObjectByName("sun"); if (sun) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, { left: -8.5, right: 8.5, top: 8.5, bottom: -8.5, near: 1, far: 30 }); }
    scene.traverse((o) => { if (o.userData.cast && o.userData.floor) casters.push(o); });
  }
  let castKey = ""; const castFor = (k) => { if (!opts.rich || k === castKey) return; castKey = k; casters.forEach((o) => { o.castShadow = k === "all" || o.userData.floor === k; }); renderer.shadowMap.needsUpdate = true; };
  let yaw = 0, pitch = 0, fov = 72, tw = null;
  const walk = opts.walk || null;                                                          // mode jalan: joystick + tombol tangga (meniru video referensi)
  let curRoom = rooms[0], curFloor = 1, walkOn = false; const mv = { x: 0, y: 0 }, keys = new Set();
  const ui = {};
  // ---------- mode maket: rumah utuh diputar dari luar, atap terangkat, lantai dipotong dengan bidang potong ----------
  const mk = walk && walk.maket ? { on: false, mode: "utuh", az: .65, el: .5, zoom: 1, spin: true, lift: 0, top: 30, low: -5, badges: [] } : null;
  const FAR = 1e4, planes = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]].map((n) => new THREE.Plane(new THREE.Vector3(...n), FAR));
  if (mk) renderer.clippingPlanes = planes;
  const dayBg = scene.background; let skyBg = dayBg, mkBg = new THREE.Color(0xe6dfcf), nightBg = null, senjaBg = null, roof = null;
  const lampu = lampuAdegan(scene, { hemi: [.3, 0xcfd3ea], sun: [.04, 0x9db4ff], point: [2.1, 0xffd9a0] });
  const offSuasana = onSuasana((n, m) => { const s = m === "senja"; lampu(n, m); if (n && !nightBg) nightBg = nightSky(false); if (s && !senjaBg) senjaBg = senjaSky(); skyBg = n ? nightBg : s ? senjaBg : dayBg; mkBg = new THREE.Color(n ? 0x20263a : 0xe6dfcf); scene.background = mk && mk.on ? mkBg : skyBg; scene.environmentIntensity = opts.rich ? (n ? .2 : .42) : 1; if (opts.rich) renderer.toneMappingExposure = n ? 1.12 : 1.02; });
  const roofs = () => { if (!roof) { roof = []; scene.traverse((o) => { if (o.name === "ceil2") roof.push([o, o.position.y]); }); } return roof; };
  function leaveMaket() {
    if (!mk || !mk.on) return; mk.on = false; el.classList.remove("hv-maket"); planes.forEach((q) => { q.constant = FAR; }); scene.background = skyBg;
    roofs().forEach(([o, y]) => { o.position.y = y; }); mk.badges.forEach((b) => { b.style.display = "none"; }); ui.modes.style.display = "none";
    const t = walk.maket.target; [yaw, pitch] = orient(t, cam.position.toArray()); fov = cam.fov;
  }
  function maket(mode) {
    if (!mk) return; renang.batal(); const first = !mk.on; mk.on = true; mk.mode = mode || (first ? "utuh" : mk.mode); tw = null; walkOn = false; keys.clear(); scene.background = mkBg;
    if (first) { mk.lift = 0; mk.top = 30; mk.low = -.3; mk.elGoal = .5; el.classList.add("hv-maket"); mk.zoom = 1; mk.spin = true; scene.traverse((o) => { if (o.name === "ceil" || o.name === "ceil2" || o.name === "upper") o.visible = true; }); }
    if (mode) { mk.elGoal = mk.mode === "utuh" ? .5 : .95; if (first) mk.el = .5; }
    castFor(mk.mode === "bawah" || walk.single ? 1 : 2);
    ui.modes.style.display = ""; [...ui.modes.children].forEach((b) => b.classList.toggle("is-on", b.dataset.m === mk.mode)); syncUi(); if (first && onRoom) onRoom({ key: "maket", floor: 1, photos: [] });
  }
  function stepMaket(dt) {
    const c = walk.maket, [gl, gt, gb] = { utuh: [0, 30, -.3], tanpa: [1, c.cut, -.3], atas: [1, c.cut, c.split], bawah: [1, c.split - .3, -.3] }[mk.mode], k = 1 - Math.exp(-dt * 4.5);
    mk.lift += (gl - mk.lift) * k; mk.low += (gb - mk.low) * k; if (mk.elGoal != null) { mk.el += (mk.elGoal - mk.el) * k; }
    if (gt === 30) mk.top = 30; else if (mk.lift > .96) mk.top = mk.top > c.cut ? c.cut : mk.top + (gt - mk.top) * k;      // potong dinding setelah atap terangkat
    roofs().forEach(([o, y]) => { o.position.y = y + mk.lift * 9; o.visible = mk.lift < .97; });
    planes[0].constant = -c.x[0]; planes[1].constant = c.x[1]; planes[2].constant = -c.z[0]; planes[3].constant = c.z[1]; planes[4].constant = -mk.low; planes[5].constant = mk.top;
    if (mk.spin) mk.az += dt * .16;
    const t = c.target, F = 30, half = Math.tan(F * Math.PI / 360), dist = c.radius / (half * Math.min(1, cam.aspect)) * mk.zoom;
    cam.position.set(t[0] + Math.sin(mk.az) * Math.cos(mk.el) * dist, t[1] + Math.sin(mk.el) * dist, t[2] + Math.cos(mk.az) * Math.cos(mk.el) * dist);
    cam.fov = F; cam.updateProjectionMatrix(); cam.lookAt(t[0], t[1], t[2]); cam.updateMatrixWorld();
    const show = mk.mode === "bawah" || (walk.single && mk.mode !== "utuh") ? 1 : mk.mode === "utuh" ? 0 : 2, v = new THREE.Vector3(), w = el.clientWidth, h = el.clientHeight;
    mk.badges.forEach((b) => { const q = b.__r, on = q.floor === show && mk.lift > .6; b.style.display = on ? "" : "none"; if (!on) return; const m = q.mark || [q.pos[0], q.pos[2]];
      v.set(m[0], (q.floor === 2 ? c.split : 0) + 1.2, m[1]).project(cam); b.style.transform = `translate(-50%,-50%) translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`; });
  }
  const orient = (look, pos) => { const d = new THREE.Vector3(...look).sub(new THREE.Vector3(...pos)); return [Math.atan2(d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))]; };
  const apply = () => { cam.rotation.order = "YXZ"; cam.rotation.set(pitch, -yaw, 0); cam.fov = fov; cam.updateProjectionMatrix(); };
  const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  function goTo(key, instant, view) {                                                      // view = sudut pandang khusus (mis. saat baru naik tangga)
    naik = null; renang.batal(); if (key === "maket") return maket(); leaveMaket();
    const r0 = rooms.find((q) => q.key === key) || rooms[0], r = view ? { ...r0, ...view } : r0; const hide = r.hide || (r.top ? ['ceil'] : []); scene.traverse((o) => { if (o.name === 'ceil' || o.name === 'ceil2' || o.name === 'upper') o.visible = !hide.includes(o.name); }); const [ty, tp] = orient(r.look, r.pos);
    const from = { p: cam.position.clone(), y: yaw, pi: pitch }, to = { p: new THREE.Vector3(...r.pos), y: yaw + angDiff(yaw, ty), pi: tp };
    const f1 = r.fov || 72; if (instant) { cam.position.copy(to.p); yaw = ty; pitch = tp; fov = f1; apply(); } else tw = { from, to, t: 0, f0: fov, f1 };
    castFor(r.floor || 1); moved = false; curRoom = r; curFloor = r.floor || 1; walkOn = !!walk && r.walk !== false; if (walk) syncUi();
    if (onRoom) onRoom(r);
  }
  let drag = null;
  const pd = (e) => { drag = { x: e.clientX, y: e.clientY }; renderer.domElement.style.cursor = "grabbing"; renderer.domElement.setPointerCapture(e.pointerId); };
  const pm = (e) => { if (!drag) return;
    if (mk && mk.on) { mk.az -= (e.clientX - drag.x) * .007; mk.el = Math.max(.12, Math.min(1.45, mk.el + (e.clientY - drag.y) * .006)); mk.spin = false; mk.elGoal = null; drag = { x: e.clientX, y: e.clientY }; return; }
    const k = fov / 80 * .0045; yaw += (e.clientX - drag.x) * k; pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - drag.y) * k)); drag = { x: e.clientX, y: e.clientY }; tahan = .9; tw = null; apply(); if (walk) syncUi(); };
  const pu = () => { drag = null; renderer.domElement.style.cursor = "grab"; };
  renderer.domElement.addEventListener("pointerdown", pd); renderer.domElement.addEventListener("pointermove", pm); renderer.domElement.addEventListener("pointerup", pu); renderer.domElement.addEventListener("pointercancel", pu);
  renderer.domElement.addEventListener("wheel", (e) => { e.preventDefault(); if (mk && mk.on) { mk.zoom = Math.max(.4, Math.min(1.8, mk.zoom * Math.exp(e.deltaY * .001))); return; } fov = Math.max(40, Math.min(105, fov + e.deltaY * .04)); apply(); }, { passive: false });
  // cubit dua jari = zoom (jalan maupun maket)
  if (walk) { const pts = new Map(); let pd0 = 0; const gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }, c = renderer.domElement;
    c.addEventListener("pointerdown", (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { pd0 = gap(); drag = null; } });
    c.addEventListener("pointermove", (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size !== 2) return; drag = null; const g = gap(), q = pd0 / (g || 1); pd0 = g; if (mk && mk.on) mk.zoom = Math.max(.4, Math.min(1.8, mk.zoom * q)); else { fov = Math.max(40, Math.min(105, fov * q)); apply(); } });
    ["pointerup", "pointercancel"].forEach((n) => c.addEventListener(n, (e) => pts.delete(e.pointerId))); }
  const resize = () => { const w = el.clientWidth || 1, h = el.clientHeight || 1; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  // ---------- mode jalan ----------
  const ray = new THREE.Raycaster();
  const collect = () => { solids = []; scene.traverse((o) => { if (o.isMesh && o.name !== "ceil" && o.name !== "ceil2" && o.position.x < 100) solids.push(o); }); };
  // Halangan dicek hanya ke ARAH gerak, jadi titik awal yang mepet perabot tidak pernah membuat pengunjung terjebak.
  const vo = new THREE.Vector3();
  const inBox = (b, x, z) => x >= b[0] && x <= b[1] && z >= b[2] && z <= b[3];
  // ---------- peta jalan: garis dinding dan perabot di ketinggian badan dihitung sekali per lantai, lalu setiap langkah tinggal membaca jarak ke benda terdekat ----------
  // (sebelumnya setiap langkah menembakkan sinar ke semua benda: berat di HP dan mudah tersangkut di kusen pintu)
  const KOTAK = .04, JAUH = .32, BADAN = .15, peta = {};
  function petaLantai(k) {
    if (peta[k]) return peta[k]; if (!solids) collect(); const f = walk.floors[k], x0 = f.x[0] - .7, z0 = f.z[0] - .7, w = Math.ceil((f.x[1] - f.x[0] + 1.4) / KOTAK), h = Math.ceil((f.z[1] - f.z[0] + 1.4) / KOTAK), D = new Float32Array(w * h).fill(JAUH), tanda = new Uint8Array(w * h), T = [f.eye - 1.2, f.eye - .98, f.eye - .75], bx = new THREE.Box3(), v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], lewat = f.pass || [];
    const titik = (x, z) => { const a = Math.floor((x - x0) / KOTAK), b = Math.floor((z - z0) / KOTAK); if (a >= 0 && b >= 0 && a < w && b < h && !lewat.some((q) => inBox(q, x, z))) tanda[b * w + a] = 1; };
    solids.forEach((o) => {
      const g = o.geometry, P = g.attributes.position; if (!P || o.userData.tipis) return; if (!g.boundingBox) g.computeBoundingBox(); bx.copy(g.boundingBox).applyMatrix4(o.matrixWorld); if (bx.max.y < T[0] || bx.min.y > T[2] || bx.max.x < x0 || bx.min.x > x0 + w * KOTAK || bx.max.z < z0 || bx.min.z > z0 + h * KOTAK) return;
      const I = g.index, n = I ? I.count : P.count; for (let i = 0; i < n; i += 3) {
        for (let q = 0; q < 3; q++) v[q].fromBufferAttribute(P, I ? I.getX(i + q) : i + q).applyMatrix4(o.matrixWorld);
        for (const y of T) { const e = []; for (let q = 0; q < 3; q++) { const a = v[q], b = v[(q + 1) % 3]; if ((a.y > y) !== (b.y > y)) { const t = (y - a.y) / (b.y - a.y); e.push(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t); } } if (e.length !== 4) continue; const m = Math.max(1, Math.ceil(Math.hypot(e[2] - e[0], e[3] - e[1]) / (KOTAK * .6))); if (m > 2000) continue; for (let t = 0; t <= m; t++) titik(e[0] + (e[2] - e[0]) * t / m, e[1] + (e[3] - e[1]) * t / m); }
      } });
    const r = Math.ceil(JAUH / KOTAK); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (tanda[b * w + a]) for (let q = Math.max(0, b - r); q <= Math.min(h - 1, b + r); q++) for (let c = Math.max(0, a - r); c <= Math.min(w - 1, a + r); c++) { const d = Math.hypot(c - a, q - b) * KOTAK, i = q * w + c; if (d < D[i]) D[i] = d; }
    return (peta[k] = { x0, z0, w, h, D });
  }
  const jarakBenda = (x, z) => { const { x0, z0, w, h, D } = petaLantai(curFloor), u = Math.min(w - 1.001, Math.max(0, (x - x0) / KOTAK - .5)), t = Math.min(h - 1.001, Math.max(0, (z - z0) / KOTAK - .5)), a = u | 0, b = t | 0, p = u - a, q = t - b, i = b * w + a; return (D[i] * (1 - p) + D[i + 1] * p) * (1 - q) + (D[i + w] * (1 - p) + D[i + w + 1] * p) * q; };
  const diBatas = (x, z, nx, nz) => { const f = walk.floors[curFloor]; if ((nx < f.x[0] && nx < x) || (nx > f.x[1] && nx > x) || (nz < f.z[0] && nz < z) || (nz > f.z[1] && nz > z)) return false; return !(f.holes || []).some((b) => inBox(b, nx, nz) && !inBox(b, x, z)); };      // tidak keluar rumah dan tidak melayang di atas lubang tangga
  const can = (x, z, dx, dz) => { const nx = x + dx, nz = z + dz; if (!diBatas(x, z, nx, nz)) return false; const d = jarakBenda(nx, nz); return d >= BADAN - .005 || d > jarakBenda(x, z) + 1e-4; };                          // kalau terlanjur terhimpit, boleh bergerak menjauh
  // mendekati pintu sempit: arah jalan ditarik ke tengah pintu, jadi tidak perlu membidik pas
  const kePintu = (dx, dz) => {
    const l = Math.hypot(dx, dz), c = cam.position; if (!l) return [dx, dz];
    for (const b of walk.floors[curFloor].pass || []) {
      const lx = b[1] - b[0], lz = b[3] - b[2], tegak = lx <= lz, lebar = tegak ? lx : lz, dalam = (tegak ? lz : lx) / 2; if (lebar > 1.05) continue; const mx = (b[0] + b[1]) / 2, mz = (b[2] + b[3]) / 2, n = tegak ? c.z - mz : c.x - mx, s = tegak ? c.x - mx : c.z - mz, v = tegak ? dz : dx, h = tegak ? dx : dz;
      if (Math.abs(n) > dalam + .75 || Math.abs(s) > .95 || Math.abs(v) < l * .3 || (Math.abs(n) > dalam && Math.sign(v) === Math.sign(n))) continue; const k = Math.max(-l * .85, Math.min(l * .85, h * .15 - s * .16)), m = Math.sign(v) * Math.sqrt(Math.max(l * l - k * k, l * l * .2)); return tegak ? [k, m] : [m, k];
    } return [dx, dz];
  };
  const slide = (dx, dz) => {
    [dx, dz] = kePintu(dx, dz);
    const c = cam.position, x = c.x, z = c.z, e = .03; let nx = x + dx, nz = z + dz;
    for (let i = 0; i < 4; i++) { const d = jarakBenda(nx, nz); if (d >= BADAN) break; let gx = jarakBenda(nx + e, nz) - jarakBenda(nx - e, nz), gz = jarakBenda(nx, nz + e) - jarakBenda(nx, nz - e); const l = Math.hypot(gx, gz); if (l < 1e-5) break; gx /= l; gz /= l; nx += gx * (BADAN - d); nz += gz * (BADAN - d); }
    const l = Math.hypot(nx - x, nz - z), mk = Math.hypot(dx, dz) * 1.6 + .004; if (l > mk) { nx = x + (nx - x) * mk / l; nz = z + (nz - z) * mk / l; }                                                              // tergeser mulus di sepanjang dinding dan kusen
    const boleh = (a, b) => (a !== x || b !== z) && can(x, z, a - x, b - z); if (boleh(nx, nz)) { c.x = nx; c.z = nz; } else if (boleh(nx, z)) c.x = nx; else if (boleh(x, nz)) c.z = nz; else if (boleh(x + dx, z)) c.x = x + dx; else if (boleh(x, z + dz)) c.z = z + dz;
  };
  // ---------- tangga: menaiki anak tangga sungguhan mengikuti garis walk.stairs.path [[x, z], ...] dari kaki sampai ujung atas ----------
  let tg = null, naik = null, tahan = 0;                                                    // tg = garis tangga, naik = {s, d arah, auto} saat berada di tangga
  function garis() {
    if (tg || !walk || !walk.stairs || !walk.stairs.path) return tg; if (!solids) collect(); const P = walk.stairs.path, top = walk.floors[2].eye - walk.floors[1].eye, q = [], down = new THREE.Vector3(0, -1, 0), far = ray.far; let y = 0;
    for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(l / .06)); for (let k = i > 1 ? 1 : 0; k <= n; k++) q.push([a + (c - a) * k / n, b + (d - b) * k / n]); }
    ray.far = 4; const h = q.map(([x, z]) => { ray.set(vo.set(x, y + 1.2, z), down); const t = ray.intersectObjects(solids, false).map((r) => r.point.y).filter((v) => v < y + .42 && v > y - .1); if (t.length) y = Math.max(y, t[0]); return Math.min(y, top); }); ray.far = far; const m = h.length, w = 6;
    let s = 0; tg = q.map(([x, z], i) => { if (i) s += Math.hypot(x - q[i - 1][0], z - q[i - 1][1]); let t = 0, c = 0; for (let k = -w; k <= w; k++) { t += k + i < 0 ? 0 : k + i >= m ? top : h[k + i]; c++; } return { s, x, z, y: t / c }; }); return tg;
  }
  const titik = (s) => { let i = 1; while (i < tg.length - 1 && tg[i].s < s) i++; const a = tg[i - 1], b = tg[i], k = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s || 1))); return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k]; };
  const arahTg = (s, d) => { const L = tg[tg.length - 1].s, a = titik(Math.max(0, Math.min(L, s - .12 * d))), b = titik(Math.max(0, Math.min(L, s + .5 * d))); return Math.atan2(b[0] - a[0], -(b[2] - a[2])); };
  function mulaiTangga(d) { if (!garis()) return false; const L = tg[tg.length - 1].s; naik = { s: d > 0 ? 0 : L, d, auto: 0, lama: curFloor }; return true; }
  function tombolTangga() {                                                                 // tombol: berjalan ke tangga, lalu naik atau turun sendiri
    if (renang.on) return; if (naik) { naik.d *= -1; naik.auto = 1; return; } const d = curFloor === 1 ? 1 : -1; if (!garis()) return curFloor === 1 ? goTo(walk.stairs.up, false, walk.stairs.upView) : goTo(walk.stairs.down);
    const L = tg[tg.length - 1].s, p = titik(d > 0 ? 0 : L); tw = { from: { p: cam.position.clone(), y: yaw, pi: pitch }, to: { p: new THREE.Vector3(p[0], walk.floors[curFloor].eye, p[2]), y: yaw + angDiff(yaw, arahTg(d > 0 ? 0 : L, d)), pi: d > 0 ? .12 : -.3 }, t: 0, f0: fov, f1: Math.max(fov, 74), usai: () => { if (mulaiTangga(d)) naik.auto = 1; } };
  }
  function stepTangga(dt, iy) {
    const L = tg[tg.length - 1].s, n = naik; tahan = Math.max(0, tahan - dt); if (Math.abs(iy) > .05) n.auto = 0; let v = n.auto ? 1 : iy; const t = arahTg(n.s, n.d);
    if (!n.auto && v > 0 && Math.cos(angDiff(yaw, t)) < -.35) { n.d *= -1; return; }
    if (Math.abs(v) > .05) { n.s += n.d * v * 1.25 * dt; if (!drag && !tahan && v > 0) { yaw += angDiff(yaw, t) * Math.min(1, dt * 3.4); if (n.auto) pitch += ((n.d > 0 ? .1 : -.32) - pitch) * Math.min(1, dt * 2); } }
    const s = Math.max(0, Math.min(L, n.s)), p = titik(s); cam.position.set(p[0], p[1] + walk.floors[1].eye, p[2]); apply(); moved = true; const f = p[1] > (walk.floors[2].eye - walk.floors[1].eye) * .55 ? 2 : 1; if (f !== curFloor) { curFloor = f; castFor(f); }
    if (n.s <= 0 || n.s >= L) { curFloor = n.s <= 0 ? 1 : 2; castFor(curFloor); cam.position.y = walk.floors[curFloor].eye; const sendiri = n.auto; naik = null; const uv = curFloor === 2 && walk.stairs.upView; if (sendiri) return curFloor === 2 ? goTo(walk.stairs.up, false, uv) : goTo(walk.stairs.down); const r = nearestRoom(); if (r) { curRoom = r; if (onRoom) onRoom(r); } if (uv && !drag) { const c = cam.position.clone(), [ty] = orient(uv.look, uv.pos); tw = { from: { p: c, y: yaw, pi: pitch }, to: { p: c.clone(), y: yaw + angDiff(yaw, ty), pi: -.08 }, t: .3, f0: fov, f1: fov }; } } syncUi();
  }
  function masukTangga(dx, dz) {                                                            // berjalan ke kaki (atau ujung atas) tangga langsung menaikinya
    if (!garis()) return false; const c = cam.position, l = Math.hypot(dx, dz) || 1, L = tg[tg.length - 1].s, d = curFloor === 1 ? 1 : -1, p = titik(d > 0 ? 0 : L), a = arahTg(d > 0 ? 0 : L, d); if (Math.hypot(p[0] - c.x, p[2] - c.z) > .6 || (dx * Math.sin(a) - dz * Math.cos(a)) / l < .45) return false; return mulaiTangga(d);
  }
  function stepWalk(dt) {
    let ix = mv.x + pad.lx, iy = mv.y + pad.ly; if (keys.has("KeyW") || keys.has("ArrowUp")) iy += 1; if (keys.has("KeyS") || keys.has("ArrowDown")) iy -= 1; if (keys.has("KeyD")) ix += 1; if (keys.has("KeyA")) ix -= 1;
    if (naik) return stepTangga(dt, iy); if (Math.abs(mv.x) > .12 && !drag) { yaw += mv.x * dt * 1.35; ix -= mv.x * .6; apply(); }                // konsol ke samping = sambil menoleh, jadi cukup satu jempol
    const len = Math.hypot(ix, iy); if (len < .05) return; if (len > 1) { ix /= len; iy /= len; }
    const sp = (walk.speed || 1.6) * dt, fx = Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = Math.sin(yaw);
    const dx = (fx * iy + rx * ix) * sp, dz = (fz * iy + rz * ix) * sp;
    if (walk.stairs && walk.stairs.path && masukTangga(dx, dz)) return; slide(dx, dz);
    cam.position.y = walk.floors[curFloor].eye; moved = true; syncUi();
  }
  let moved = false;                                                                       // sebelum berjalan, label = ruang yang dipilih
  function nearestRoom() { if (!moved) return curRoom; const z = (walk.floors[curFloor].zones || []).find(([, b]) => inBox(b, cam.position.x, cam.position.z)); if (z) return rooms.find((r) => r.key === z[0]); let best = null, bd = 1e9; rooms.forEach((r) => { if (r.walk === false || (r.floor || 1) !== curFloor) return; const d = Math.hypot((r.mark ? r.mark[0] : r.pos[0]) - cam.position.x, (r.mark ? r.mark[1] : r.pos[2]) - cam.position.z); if (d < bd) { bd = d; best = r; } }); return best; }
  function buildUi() {
    const mk$ = (cls, parent = el) => { const d = document.createElement("div"); d.className = cls; parent.appendChild(d); return d; };
    ui.label = mk$("hv-roomlabel");
    ui.joy = mk$("hv-joy"); ui.knob = mk$("hv-joy__knob", ui.joy); ui.joy.insertAdjacentHTML("afterbegin", '<span class="hv-joy__cap">Jalan</span>');
    ui.stairs = document.createElement("button"); ui.stairs.type = "button"; ui.stairs.className = "hv-stairs"; el.appendChild(ui.stairs);
    ui.stairs.addEventListener("click", tombolTangga);
    ui.modes = mk$("hv-modes"); ui.modes.style.display = "none";
    [["utuh", "Utuh"], ["tanpa", "Tanpa atap"], ["atas", "Lantai atas"], ["bawah", "Lantai bawah"]].slice(0, walk.single ? 2 : 4).forEach(([m, t]) => { const b = document.createElement("button"); b.type = "button"; b.dataset.m = m; b.textContent = t; b.addEventListener("click", () => maket(m)); ui.modes.appendChild(b); });
    if (mk) rooms.filter((q) => q.walk !== false).forEach((q, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "hv-badge"; b.textContent = i + 1; b.title = q.label; b.setAttribute("aria-label", q.label); b.style.display = "none"; b.__r = q; b.addEventListener("click", () => goTo(q.key)); el.appendChild(b); mk.badges.push(b); });
    const jp = (e) => { const r = ui.joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, m = r.width / 2 - 14; let x = (e.clientX - cx) / m, y = (e.clientY - cy) / m; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } mv.x = x; mv.y = -y; ui.knob.style.transform = `translate(${x * m}px,${y * m}px)`; };
    ui.joy.addEventListener("pointerdown", (e) => { e.stopPropagation(); ui.joy.setPointerCapture(e.pointerId); tw = null; jp(e); ui.joy.dataset.on = "1"; });
    ui.joy.addEventListener("pointermove", (e) => { if (ui.joy.dataset.on) jp(e); });
    const jend = () => { delete ui.joy.dataset.on; mv.x = mv.y = 0; ui.knob.style.transform = ""; };
    ui.joy.addEventListener("pointerup", jend); ui.joy.addEventListener("pointercancel", jend);
    ui.kd = (e) => { if (/^(KeyW|KeyA|KeyS|KeyD|ArrowUp|ArrowDown)$/.test(e.code)) { if (!walkOn || /INPUT|TEXTAREA/.test(e.target.tagName || "")) return; keys.add(e.code); tw = null; e.preventDefault(); } }; ui.ku = (e) => keys.delete(e.code);
    window.addEventListener("keydown", ui.kd); window.addEventListener("keyup", ui.ku);
  }
  let lastRoom = "";
  function syncUi() {
    if (!ui.label) return; const on = walkOn; ["label", "joy", "stairs"].forEach((k) => { ui[k].style.display = on && !(k === "stairs" && renang.on) ? "" : "none"; }); renang.tombol(); ui.joy.firstChild.textContent = renang.on ? "Renang" : "Jalan"; if (!on) return; if (walk.single) ui.stairs.style.display = "none";
    const nr = nearestRoom(); if (nr && nr.key !== lastRoom) { lastRoom = nr.key; window.dispatchEvent(new CustomEvent("sc:room", { detail: { label: nr.label } })); } ui.label.textContent = nr ? nr.label.replace(/\s*\(Lt\.\d\)/, "") : "";
    ui.stairs.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" style="vertical-align:-3px;margin-right:7px" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + (curFloor === 1 ? "M12 19V5M6 11l6-6 6 6" : "M12 5v14M6 13l6 6 6-6") + '"/></svg>' + (curFloor === 1 ? "Lantai atas" : "Lantai bawah");
  }
  const kayuh = () => { let x = mv.x + pad.lx, y = mv.y + pad.ly; if (keys.has("KeyW") || keys.has("ArrowUp")) y += 1; if (keys.has("KeyS") || keys.has("ArrowDown")) y -= 1; if (keys.has("KeyD")) x += 1; if (keys.has("KeyA")) x -= 1; return [x, y]; };
  const renang = pasangRenang({ el, scene, cam, K: walk && walk.renang, mata: () => walk.floors[1].eye, boleh: () => walkOn && curFloor === 1 && !tw && !(mk && mk.on), arah: () => [yaw, pitch], setArah: (y, p) => { yaw = y; pitch = p; apply(); }, masukan: kayuh, ubah: () => { moved = true; mv.x = mv.y = 0; syncUi(); } });
  if (walk) buildUi();
  // ---------- keluar lewat pintu depan: lencana di daun pintu + ajakan saat dekat, pasangan tombol "Masuk" di tur ----------
  const keluar = (() => {
    let o = null; scene.traverse((q) => { if (q.name === "pintuKeluar") o = q; }); if (!walk || !o) return { step() {}, ketuk: () => false, masuk: () => null, dispose() {} };
    const c = document.createElement("canvas"); c.width = c.height = 128; { const q = c.getContext("2d"); q.fillStyle = "#17181a"; q.beginPath(); q.arc(64, 64, 62, 0, 7); q.fill(); q.fillStyle = "#fff"; q.beginPath(); q.arc(64, 64, 55, 0, 7); q.fill(); q.strokeStyle = "#17181a"; q.lineWidth = 7; q.lineCap = q.lineJoin = "round"; q.beginPath(); q.moveTo(66, 34); q.lineTo(36, 34); q.lineTo(36, 94); q.lineTo(66, 94); q.moveTo(56, 64); q.lineTo(96, 64); q.moveTo(81, 49); q.lineTo(96, 64); q.lineTo(81, 79); q.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.CircleGeometry(.15, 36), new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, toneMapped: false })); m.userData.hidup = true; m.rotation.y = Math.PI; o.add(m); o.updateWorldMatrix(true, true);
    const p = o.getWorldPosition(new THREE.Vector3()), v = new THREE.Vector3(), b = document.createElement("button"); b.type = "button"; b.className = "kw-near hv-keluar"; b.hidden = true; b.innerHTML = "<i></i><span>Pintu depan</span><b>Keluar</b>"; el.appendChild(b);
    const pergi = () => el.dispatchEvent(new CustomEvent("keluar")), aktif = () => walkOn && curFloor === 1 && !tw && !(mk && mk.on) && !renang.on, kd = (e) => { if (e.code === "KeyE" && !e.repeat && !b.hidden && !el.closest("[hidden]") && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName || "")) { e.stopImmediatePropagation(); pergi(); } }; b.addEventListener("click", pergi); addEventListener("keydown", kd, true);
    return {
      /** Sudut pandang orang yang baru melewati pintu depan: selangkah di dalam pintu, menghadap bagian rumah yang paling terbuka di depannya. */
      masuk() {
        if (!solids) collect(); const nx = new THREE.Vector3(0, 0, -1).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())), f = walk.floors[1], a0 = Math.atan2(nx.x, nx.z), asal = new THREE.Vector3(), arah = new THREE.Vector3(), jarak = (x, z, a, y) => { ray.near = 0; ray.far = 9; ray.set(asal.set(x, y, z), arah.set(Math.sin(a), 0, Math.cos(a))); const h = ray.intersectObjects(solids, false)[0]; return h ? h.distance : 9; };
        let x = p.x + nx.x * .7, z = p.z + nx.z * .7, t = -1; for (const d of [.45, .6, .75, .95]) for (const g of [0, .2, -.2, .4, -.4]) { const X = p.x + nx.x * d + nx.z * g, Z = p.z + nx.z * d - nx.x * g; let c = 9; for (let i = 0; i < 12; i++) c = Math.min(c, jarak(X, Z, i * Math.PI / 6, f.eye - .75), jarak(X, Z, i * Math.PI / 6, f.eye - .1)); c = Math.min(c, .34) - d * .02 - Math.abs(g) * .03; if (c > t) { t = c; x = X; z = Z; } }
        let b = a0, bs = -1; for (let i = -6; i <= 6; i++) { let s = 0; for (let j = -3; j <= 3; j++) s += Math.min(7, jarak(x, z, a0 + (i * 9 + j * 9) * Math.PI / 180, f.eye - .15)); s = s / 7 * (1 - Math.abs(i) * .035); if (s > bs) { bs = s; b = a0 + i * 9 * Math.PI / 180; } }
        return { pos: [x, f.eye, z], look: [x + Math.sin(b) * 3, f.eye - .22, z + Math.cos(b) * 3], fov: 76 };
      },
      step() { m.visible = walkOn && !(mk && mk.on); const d = Math.hypot(cam.position.x - p.x, cam.position.z - p.z); let on = aktif() && d < 3; if (on && d > .9) { cam.getWorldDirection(v); on = (v.x * (p.x - cam.position.x) + v.z * (p.z - cam.position.z)) / d > .35; } if (b.hidden === on) { b.hidden = !on; el.classList.toggle("dekat-pintu", on); } },
      ketuk(x, y) { if (!aktif()) return false; const r = renderer.domElement.getBoundingClientRect(); ray.near = 0; ray.far = 9; ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), cam); const h = ray.intersectObjects([m, ...(solids || [])], false)[0]; const kena = h && h.object === m; if (kena) pergi(); return !!kena; },
      dispose() { removeEventListener("keydown", kd, true); el.classList.remove("dekat-pintu"); b.remove(); t.dispose(); } };
  })();
  const tv = pasangTV({ el, scene, cam, renderer, aktif: () => !(mk && mk.on) && !renang.on, benda: () => solids || scene.children }); let turun = null; renderer.domElement.addEventListener("pointerdown", (e) => { turun = [e.clientX, e.clientY, e.timeStamp]; }); renderer.domElement.addEventListener("pointerup", (e) => { if (turun && Math.hypot(e.clientX - turun[0], e.clientY - turun[1]) < 7 && e.timeStamp - turun[2] < 600 && !keluar.ketuk(e.clientX, e.clientY)) tv.ketuk(e.clientX, e.clientY); turun = null; });
  // peta jalan dan garis tangga disiapkan sesudah gambar pertama, supaya langkah pertama tidak tersendat
  const siapkan = walk ? [1, 2].filter((k) => walk.floors[k]).map((k, i) => setTimeout(() => petaLantai(k), 500 + i * 500)).concat(setTimeout(() => garis(), 1500)) : [];
  // HP tersendat: ketajaman gambar diturunkan bertahap
  let tMutu = 0, nMutu = 0, kali = 0; const jagaMutu = (raw) => { if (raw > 400) return; tMutu += raw; nMutu++; if (tMutu < 1600) return; const r = tMutu / nMutu; tMutu = nMutu = 0; if (r > 30 && kali < 4 && mutu > .8) { kali++; mutu = Math.max(.8, mutu * .82); renderer.setPixelRatio(mutu); resize(); } };
  const gerak = gerakan(scene); let raf = 0, last = performance.now();
  const loop = (t) => { raf = requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); jagaMutu(t - last); last = t;
    if (tw) { tw.t = Math.min(1, tw.t + dt / 1.1); const e = tw.t < .5 ? 2 * tw.t * tw.t : 1 - Math.pow(-2 * tw.t + 2, 2) / 2; cam.position.lerpVectors(tw.from.p, tw.to.p, e); yaw = tw.from.y + (tw.to.y - tw.from.y) * e; pitch = tw.from.pi + (tw.to.pi - tw.from.pi) * e; fov = tw.f0 + (tw.f1 - tw.f0) * e; apply(); if (tw.t >= 1) { const f = tw.usai; tw = null; if (f) f(); } if (walk) syncUi(); }
    if (pad.rx || pad.ry || pad.gas || pad.rem) { if (mk && mk.on) { if (pad.rx || pad.ry) { mk.az -= pad.rx * dt * 1.8; mk.el = Math.max(.12, Math.min(1.45, mk.el + pad.ry * dt)); mk.spin = false; mk.elGoal = null; } mk.zoom = Math.max(.4, Math.min(1.8, mk.zoom * Math.exp((pad.rem - pad.gas) * dt))); } else { tw = null; yaw += pad.rx * dt * 2.1; pitch = Math.max(-1.2, Math.min(1.2, pitch - pad.ry * dt * 1.4)); fov = Math.max(40, Math.min(105, fov + (pad.rem - pad.gas) * dt * 40)); tahan = .9; apply(); if (walk) syncUi(); } } else if (tw && !tw.usai && walkOn && (pad.lx || pad.ly)) tw = null;
    if (mk && mk.on) stepMaket(dt);
    if (walk && walkOn && !tw && !renang.step(dt)) stepWalk(dt);
    gerak(t / 1000); tv.step(); keluar.step(); renderer.render(scene, cam); };
  if (mk) maket("utuh"); else goTo(rooms[0].key, true); loop(last);
  /** Masuk rumah seperti orang datang: berdiri di pintu depan, menghadap ke dalam. */
  const masuk = (halus) => { const v = keluar.masuk(); goTo(rooms.find((r) => r.walk !== false).key, !halus, v || undefined); };
  return { goTo, masuk, tangga: { garis, tombol: tombolTangga, naik: () => naik, set: (x, z, f, y) => { cam.position.set(x, walk.floors[f].eye, z); curFloor = f; yaw = y; tw = null; naik = null; }, maju: (v) => { mv.y = v; } }, maket: mk ? maket : null, can, tv, renang, state: () => ({ x: cam.position.x, y: cam.position.y, z: cam.position.z, yaw, floor: curFloor, room: curRoom.key }), dispose() { siapkan.forEach(clearTimeout); keluar.dispose(); tv.dispose(); renang.dispose(); offSuasana(); cancelAnimationFrame(raf); window.removeEventListener("keydown", ui.kd); window.removeEventListener("keyup", ui.ku); ro.disconnect(); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); }); renderer.dispose(); renderer.domElement.remove(); } };
}
