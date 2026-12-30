// Interior 3D BIANCA, kavling 6 x 12 m, dua versi: GARDEN (55/72) dan DELUXE (65/72, deluxe=true: + kamar 3 x 3,5 m di lantai 1, ruang kerja di atas belakang).
// Denah & ukuran dari pemilik data; gaya perabot dari dokumen desain Studio LBA (Bianca).
// Lantai 1: ruang tamu + makan, tangga di kiri dengan rak di bawahnya, kamar mandi, dapur terbuka di belakang, taman.
// Lantai 2: hall, kamar utama depan (balkon), kamar belakang (dua ranjang), kamar mandi. Koordinat sama dengan js/bianca.js.
import * as THREE from "./vendor/three.module.js";
import * as K from "./interior-kit.js";
import { mats, Bag, arnicaUnit, leafTree, shrub } from "./arnica-facade.js";
import { biancaFront, biancaTop, biancaKitchen, biancaGarden, buildBianca, BH as H, BY2 as Y2, BYC as YC, ZF, ZU, ZR, ZB, ZBB, ZE } from "./bianca.js";
import { car, motor } from "./house3d-more.js";
import { mountWith, M, sph, box, plane, wallWithOpenings, ac } from "./interior-newgwen.js";

const HU = YC - Y2, E = 5.92, W0 = .08, ZM = -7.25, EXT_X = 300, IV = () => K.mat(0xfff8e8, .95), Q = Math.PI / 2;
const NS = 16, RI = Y2 / NS, blk = () => K.mat(0x1b1715, .4, { metalness: .5 });

// lampu gantung pita kertas melingkar (PDF hal. Living Room)
function swirl(g, x, y, z) {
  const n = 90, P = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, a = t * Math.PI * 3.3, r = .1 + .27 * t, w = .05 + .12 * Math.sin(Math.min(1, t * 1.15) * Math.PI), h = .05 - .16 * t + .06 * Math.sin(a * .5); P.push(Math.cos(a) * (r - w * .5), h + w * .35, Math.sin(a) * (r - w * .5), Math.cos(a) * (r + w * .6), h - w * .15, Math.sin(a) * (r + w * .6)); if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); ge.setIndex(I); ge.computeVertexNormals();
  const m = new THREE.Mesh(ge, K.mat(0xfff6e4, .9, { side: THREE.DoubleSide, emissive: 0xffe6bd, emissiveIntensity: 1.1 })); m.position.set(x, y, z); g.add(m); K.rod(g, [x, y, z], [x, H, z], .004, blk()); K.cy(g, .05, .05, .02, blk(), x, H - .01, z, 16);
}
const openShelf = (g, x, y, z, ry, w, h, d, ys) => {                                              // rak oak berlampu
  const q = K.grp(g, x, y, z, ry), m = K.oak(), led = K.glow(0xffd29a, 3); K.bx(q, w, h, .02, K.walnut(), 0, h / 2, -d / 2 + .01); [-1, 1].forEach((s) => K.bx(q, .03, h, d, m, s * (w / 2 - .015), h / 2, 0));
  ys.forEach((b, i) => { K.bx(q, w - .04, .03, d - .01, m, 0, b, 0, { h: true }); if (i) K.bx(q, w - .1, .01, .012, led, 0, b - .022, -d / 2 + .05, { cast: false }); }); return q;
};

function living(g, deluxe) {
  const oak = K.oak(), wal = K.walnut(), dk = K.dkwal(), led = K.glow(0xffc98c, 3), hd = { h: true };
  // ---- dinding TV: ceruk panel oak berbingkai walnut, lampu di atas, meja laci menggantung, rak berlampu di sebelah pintu ----
  const z0 = -8.4, z1 = -6.3, L = z1 - z0, w = K.grp(g, E, 0, (z0 + z1) / 2, -Q);
  K.bx(w, L, 2.4, .04, oak, 0, 1.2, .02); [-.28, .1, .3].forEach((t) => K.bx(w, .008, 1.9, .004, dk, t * L, 1.45, .042)); [-1, 1].forEach((s) => K.bx(w, .04, 2.44, .36, wal, s * (L / 2 - .02), 1.22, .18)); K.bx(w, L, .04, .36, wal, 0, 2.42, .18, hd); K.bx(w, L - .1, .014, .014, led, 0, 2.385, .08, { cast: false });
  [-.6, 0, .6].forEach((x) => K.wash(w, x, 2.38, .046, 0, .8, 1.2)); K.bx(w, L - .08, .035, .42, oak, 0, .56, .21, hd); K.bx(w, L - .1, .24, .4, oak, 0, .425, .2, hd); for (let i = 1; i < 4; i++) K.bx(w, .006, .24, .004, dk, -L / 2 + i * L / 4, .425, .402);
  K.tv(w, -.05, 1.38, .08, 0, 1.18); K.vase(w, -L / 2 + .28, .578, .22, .24, 0xe9e0cf); K.leaves(w, -L / 2 + .28, .8, .22, .5, 0x5d6b4a, 10); K.books(w, -L / 2 + .55, .578, .22, 3); K.books(w, L / 2 - .45, .578, .22, 3); K.deskLamp(w, L / 2 - .3, .6, .2, Math.PI);
  const sh = openShelf(g, E - .15, 0, z1 + .33, -Q, .6, 2.44, .3, [.1, .55, .95, 1.35, 1.8]); K.vase(sh, 0, 1.815, 0, .22, 0x8a8478); K.twigs(sh, 0, 2.0, 0, .36, 0xc8a050, 9, .012); K.books(sh, -.24, 1.365, 0, 6, 0, true); K.vase(sh, -.12, .965, 0, .14, 0x3a3330); K.vase(sh, .14, .965, 0, .18, 0x1c1614); K.frame(sh, .02, .565, -.02, .24, .26, 0); K.books(sh, 0, .115, 0, 4);
  // ---- sofa, meja bundar, karpet, lampu pita ----
  const cz = -7.3; K.rug(g, 4.55, 0, cz, 1.9, 2.2); K.sofa(g, 3.95, 0, cz, Q, 1.6, 0xa8a196); K.coffee(g, 4.85, .012, cz + .1); swirl(g, 4.2, 2.45, -6.9); const pl = new THREE.PointLight(0xffe4b8, 4, 7, 2); pl.position.set(4.2, 2.2, -6.9); g.add(pl);
  // ---- meja makan bundar oak + 4 kursi ----
  const dx = 2.3, dz = -6.1; K.dinTable(g, dx, 0, dz, .37); [.78, 2.36, 3.93, 5.5].forEach((a) => K.dinChair(g, dx + Math.sin(a) * .5, 0, dz + Math.cos(a) * .5, a + Math.PI).scale.set(.84, .96, .84));
  // ---- pintu utama, pintu kaca depan bertirai, jendela pita, lukisan ----
  K.doorLeaf(g, 5.11, 0, ZF - .03, .84, 2.12, 0); K.pintuKeluar(g, 5.11, ZF - .06); K.sheer(g, 3.38, .02, ZF - .17, .5, H - .06, Math.PI); K.sheer(g, 4.3, .02, ZF - .17, .3, H - .06, Math.PI); K.sheer(g, 3.02, .02, ZF - .16, .2, H - .06, Math.PI, { solid: 0xdccab0 }); K.sheer(g, 4.52, .02, ZF - .16, .16, H - .06, Math.PI, { solid: 0xdccab0 });
  K.glassWin(g, 1.65, 1.85, ZF, 1.0, .5, Math.PI, 1); K.clearGlass(g, 3.775, 1.25, ZF + .02, 1.35, 2.3); if (!deluxe) { K.art(g, "land", .7, .95, 2.45, 1.55, ZB + .1, 0); K.wash(g, 2.45, 2.85, ZB + .09, 0, 1.2, 1.6); } else K.art(g, "land", .62, .85, 2.62, 1.5, ZF - .13, Math.PI);
  // ---- pintu kaca ke dapur + jendela belakang ----
  K.glassWin(g, 3.525, 0, ZB, .84, 2.34, 0, 1, false); K.sheer(g, 3.98, .02, ZB + .14, .3, H - .06); K.sheer(g, 3.12, .02, ZB + .14, .12, H - .06, 0, { solid: 0xdccab0 });
  [[2.35, -6.3], [2.4, -7.8], [3.6, -5.6], [5.1, -5.6], [5.2, -7.9], [3.9, -8.1]].forEach(([x, z]) => K.spot(g, x, H, z));
}
function stairs(g) {
  // bordes di sudut depan, 8 anak lurus ke belakang, 2 di atas kamar mandi, belok 3, lalu 2 turun arah ke hall
  const ter = K.terrazzo(), wh = K.mat(0xf6efe2, .85), wal = K.walnut(), oak = K.oak(), dk = K.dkwal(), x0 = W0, x1 = 1.0, zs = -5.6, run = (zs - ZM) / 8, b = blk(), led = K.glow(0xffc98c, 3);
  K.bx(g, x1 - x0, RI, zs * -1 + ZF - .08, ter, (x0 + x1) / 2, RI / 2, (ZF - .08 + zs) / 2); K.bx(g, .3, RI * .5, .5, ter, 1.15, RI * .25, -5.34);
  const saw = new THREE.Shape(); saw.moveTo(-zs, 0); for (let i = 0; i < 8; i++) { const y = RI * (2 + i); saw.lineTo(-zs + i * run, y - .018); saw.lineTo(-zs + (i + 1) * run, y - .018); K.bx(g, x1 - x0, .02, run + .015, ter, (x0 + x1) / 2, y - .008, zs - (i + .5) * run); } saw.lineTo(-ZM, RI * 7.4); saw.lineTo(-zs, 0);
  const sm = new THREE.Mesh(new THREE.ExtrudeGeometry(saw, { depth: x1 - x0, bevelEnabled: false }), wh); sm.rotation.y = Q; sm.position.x = x0; g.add(sm);
  const slab = (a, c, z0, z1, n) => { K.bx(g, c - a, .17, z0 - z1, wh, (a + c) / 2, RI * n - .1, (z0 + z1) / 2); K.bx(g, c - a, .02, z0 - z1 + .01, ter, (a + c) / 2, RI * n - .008, (z0 + z1) / 2); };
  slab(x0, x1, ZM, ZM - .2, 10); slab(x0, x1, ZM - .2, ZM - .4, 11); slab(x0, x1, ZM - .4, -8.0, 12); slab(x0, x1, -8.0, -8.42, 13); slab(x1, 1.45, -7.75, -8.42, 14); slab(1.45, 1.9, -7.75, -8.42, 14); slab(x1, 1.9, ZM - .02, -7.75, 15);
  // panel kayu tinggi di dinding tangga (sampai lantai 2), pagar besi
  K.bx(g, .03, YC, 2.2, oak, x0 + .015, YC / 2, -6.2); [-5.65, -6.2, -6.75].forEach((z) => K.bx(g, .004, YC, .01, dk, x0 + .032, YC / 2, z)); K.wash(g, x0 + .036, YC - .1, -6.2, Q, 1.6, 2.2);
  const yAt = (z) => RI + (zs - z) / (zs - ZM) * RI * 8; for (let i = 0; i < 13; i++) { const z = zs - .04 - i * (zs - ZM - .1) / 12; K.rod(g, [x1 - .02, yAt(z), z], [x1 - .02, yAt(z) + .92, z], .008, b); } K.rod(g, [x1 - .02, yAt(zs) + .92, zs], [x1 - .02, yAt(ZM) + .92, ZM], .016, b);
  // rak di bawah tangga: ceruk miring berisi buku, bola kayu, lampu kecil
  const bk = new THREE.Shape(); [[6.18, 0], [7.23, 0], [7.23, 1.4], [6.18, .46]].forEach(([a, c], i) => i ? bk.lineTo(a, c) : bk.moveTo(a, c)); const bq = new THREE.Mesh(new THREE.ExtrudeGeometry(bk, { depth: .02, bevelEnabled: false }), wal); bq.rotation.y = Q; bq.position.x = .62; g.add(bq); const tri = new THREE.Shape(); [[5.62, 0], [6.18, 0], [6.18, .5], [5.62, .02]].forEach(([a, c], i) => i ? tri.lineTo(a, c) : tri.moveTo(a, c)); const tm = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: .03, bevelEnabled: false }), oak); tm.rotation.y = Q; tm.position.x = x1 - .03; g.add(tm);
  [[.03, 6.18, 7.24], [.5, 6.24, 7.24], [.95, 6.72, 7.24]].forEach(([y, a, c]) => K.bx(g, .36, .03, c - a, oak, .82, y, -(a + c) / 2, { h: true })); [[6.19, .5], [6.72, .95], [7.23, 1.38]].forEach(([z, h]) => K.bx(g, .36, h, .03, oak, .82, h / 2, -z)); K.bx(g, .012, .012, .46, led, .66, .93, -6.97, { cast: false });
  K.books(g, .82, .045, -6.5, 6, Q, true); K.books(g, .82, .045, -7.05, 7, Q, true); g.add(sph(.075, K.mat(0xe2d3ba, .7), .82, .59, -6.55)); g.add(sph(.05, K.glow(0xffd9a0, 2), .82, .57, -6.9)); K.books(g, .82, .515, -7.1, 3); K.vase(g, .82, .965, -7.05, .16, 0x3a3330); K.vase(g, .82, .965, -6.86, .11, 0xcfc4b4);
  K.doorLeaf(g, 1.4, 0, ZM, .62, 2.06, 0); K.art(g, "gold", .62, .85, 1.955, 1.4, -7.9, Q); K.wash(g, 1.95, 2.8, -7.9, Q, 1.1, 1.5);
}
export function bath(par, x0, x1, z0, z1, y, h, face, flip, open) {                                                    // kamar mandi: keramik terang, lantai abu, kloset, wastafel, cermin bulat
  const g = new THREE.Group(); par.add(g); if (flip) { g.rotation.y = Math.PI; g.position.set(x0 + x1, 0, z0 + z1); }                  // flip: perlengkapan di dinding seberang
  const t = open ? K.tilePlain(0xb9ab95, 0x9f927d) : K.tile(0xe6e0d4, 0xc3baa8), dark = open ? K.tilePlain(0xac9f8a, 0x94876f) : K.tile(0x6d6a65, 0x55524e), wp = (w, hh, x, yy, z, ry) => { const p = K.pl(g, w, hh, t, x, yy, z, ry), u = p.geometry.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * w / .3, u.getY(i) * hh / .3); };
  K.floorPl(g, x0, x1, z0, z1, y + .012, dark, .3); wp(x1 - x0, h, (x0 + x1) / 2, y + h / 2, z0 + .006, 0); wp(z1 - z0, h, x0 + .006, y + h / 2, (z0 + z1) / 2, Q); if (!open) wp(z1 - z0, h, x1 - .006, y + h / 2, (z0 + z1) / 2, -Q);
  const po = K.mat(0xf7f6f2, .2), b = blk(), sx = face > 0 ? x0 + .38 : x1 - .38, zc = z0 + .42; K.bx(g, .36, .36, .17, po, sx, y + .58, z0 + .1); K.cy(g, .19, .14, .4, po, sx, y + .2, zc, 24).scale.z = 1.2; K.cy(g, .2, .2, .035, po, sx, y + .42, zc, 24).scale.z = 1.25;
  if (open) { const cr = K.mat(0xd2d4d5, .2, { metalness: .9 }), sx2 = x0 + .03, sz = z0 + .98; K.rod(g, [sx2, y + 1.0, sz], [sx2, y + 2.05, sz], .008, cr); K.rod(g, [sx2, y + 2.05, sz], [sx2 + .12, y + 2.1, sz], .008, cr); K.cy(g, .055, .05, .025, cr, sx2 + .13, y + 2.08, sz, 20, { rz: -.5 }); K.bx(g, .06, .05, .14, cr, sx2 + .01, y + 1.0, sz); K.bx(g, .5, .2, .01, K.tile(0x9d907c, 0x8a7d69), sx + .5, y + 1.1, z0 + .012); K.bx(g, .5, .012, .05, po, sx + .5, y + 1.0, z0 + .03); K.vase(g, sx + .38, y + 1.006, z0 + .035, .07, 0x3a3a3a); K.vase(g, sx + .56, y + 1.006, z0 + .035, .06, 0xe9e1d3); K.spot(g, (x0 + x1) / 2, y + h, (z0 + z1) / 2); K.wash(g, (x0 + x1) / 2, y + h - .05, z0 + .012, 0, 1.4, 1.8); return; }
  const vx = face > 0 ? x1 - .32 : x0 + .32; K.bx(g, .46, .1, .36, po, vx, y + .84, z0 + .2); K.bx(g, .46, .3, .34, K.oak(), vx, y + .63, z0 + .19); K.rod(g, [vx, y + .89, z0 + .06], [vx, y + 1.05, z0 + .06], .01, b); K.rod(g, [vx, y + 1.05, z0 + .06], [vx, y + 1.05, z0 + .17], .01, b); K.mirror(g, new THREE.CircleGeometry(.24, 32), vx, y + 1.5, z0 + .016, 0); const ring = new THREE.Mesh(new THREE.TorusGeometry(.24, .012, 8, 36), b); ring.position.set(vx, y + 1.5, z0 + .018); g.add(ring);
  K.spot(g, (x0 + x1) / 2, y + h, (z0 + z1) / 2);
}
// ranjang besar + meja rias + cermin bulat + lemari terbuka + lampu rotan (PDF hal. Bedroom 1st floor). Lokal: dinding kepala ranjang di x=0 (+x), lemari di sisi -z
function mainBed(par, X, Yb, Z, ry, ch, wz) {
  const u = K.grp(par, X, Yb, Z, ry), wal = K.walnut(), oak = K.oak(), dk = K.dkwal(), b = blk(), cr = K.mat(0xe4d8c4, .6), vz = -1.03; K.bed(u, -1.02, 0, 0, -Q, 1.4, 1.95, { throw: 0x7a6450 }); K.bx(u, .04, 1.05, 2.1, oak, -.02, .53, -.27);
  [-.62, .62].forEach((o) => { K.bx(u, .03, .07, .18, cr, -.05, 1.3, o); K.cy(u, .02, .03, .09, cr, -.1, 1.24, o + .05, 14); K.cy(u, .026, .026, .008, K.glow(0xffe0ae, 4), -.1, 1.19, o + .05, 12); }); K.wash(u, -.006, ch - .1, 0, -Q, 1.8, 1.7);
  K.bx(u, .4, .13, .52, dk, -.22, .74, vz); for (let i = 0; i < 12; i++) K.bx(u, .012, .13, .02, wal, -.425, .74, vz - .24 + i * .043); K.mirror(u, new THREE.CircleGeometry(.29, 40), -.045, 1.28, vz, -Q); const rg = new THREE.Mesh(new THREE.TorusGeometry(.29, .012, 8, 40), oak); rg.position.set(-.043, 1.28, vz); rg.rotation.y = Q; u.add(rg);
  K.vase(u, -.2, .81, vz - .19, .13, 0xe9e1d3); K.twigs(u, -.2, .92, vz - .19, .3, 0x9a9a4a, 7, .01); K.pouf(u, -.62, 0, vz, 0x4d6a63); K.wardrobe(u, -.97, 0, -wz, 0, 1.7, 2.45, .48, oak);
  const rt = K.mat(0xb07a45, .8, { side: THREE.DoubleSide }); K.lathe(u, [[.03, .1], [.1, .08], [.24, .02], [.26, 0]], rt, -.5, 1.95, vz, 28); K.cy(u, .035, .035, .06, K.glow(0xffdca8, 3), -.5, 1.95, vz, 14); K.rod(u, [-.5, 2.04, vz], [-.5, ch, vz], .004, b); K.rug(u, -1.82, .004, -.1, 1.7, 1.9);
}
// dua ranjang tunggal, panel oak + lamel kain, meja kecil di tengah (PDF hal. Bedroom 2nd floor, front)
function twin(par, X, Yb, c, L, ch) {
  const u = K.grp(par, 0, Yb, 0), oak = K.oak(), fb = K.fabric(0xb9ab95, 0x5d4c38, .3), o = Math.min(.74, L / 2 - .46); K.slats(u, X, 0, c, -Q, L, 2.2, 20, fb, .03, fb, .14); K.bx(u, .04, ch - 2.2, L, oak, X - .02, 2.2 + (ch - 2.2) / 2, c, { h: true }); [-.55, .55].forEach((q) => K.wash(u, X - .045, 2.2, c + q, -Q, 1.1, 1.3));
  [-1, 1].forEach((s) => K.bed(u, X - 1.04, 0, c + s * o, -Q, .84, 1.92, { head: 0x5f6f6a, throw: 0xb8a68c })); K.bx(u, .4, .04, o * 2 - .94, oak, X - .24, .46, c, { h: true }); K.books(u, X - .24, .48, c + .08, 2); K.vase(u, X - .24, .48, c - .12, .17, 0x1c1614);
}
// ruang kerja: rak marmer berlampu selebar dinding, meja panjang, kursi krem, meja samping bundar, lampu lantai, lukisan (PDF hal. Office)
let litM = null;
function office(par, X, Yb, c, L, ch) {
  const u = K.grp(par, X, Yb, c, -Q), oak = K.oak(), dk = K.dkwal(), wal = K.walnut(), led = K.glow(0xffd29a, 3.2), d = .3, h = 2.34, hz = { h: true };       // lokal: +z ke ruangan, +x = kanan saat menghadap rak... (selatan)
  if (!litM) { litM = K.marble().clone(); litM.emissive = new THREE.Color(0xffbe70); litM.emissiveMap = litM.map; litM.emissiveIntensity = .7; }
  K.art(par, "dark", 1.05, 1.0, X - 1.75, Yb + 1.68, c + L / 2 - .022, Math.PI); K.wash(par, X - 1.75, Yb + ch - .08, c + L / 2 - .012, Math.PI, 1.6, 1.5);
  K.bx(u, L, h, .02, litM, 0, h / 2, .012, { s: .9 }); K.bx(u, L, ch - h, .06, oak, 0, h + (ch - h) / 2, .03, hz); [-.42, 0, .42].forEach((t) => K.wash(u, t * L * .7, ch - .04, .064, 0, .7, .5));
  const vs = [-L / 2 + .015, -L * .2, L * .1, L * .2, L / 2 - .015], ys = [.1, .5, .98, 1.12, 1.52, 1.92]; vs.forEach((x) => K.bx(u, .028, h + .1, d, oak, x, (h + .1) / 2, d / 2)); ys.forEach((y) => { K.bx(u, L, .026, d, oak, 0, y, d / 2, hz); for (let i = 0; i < 4; i++) K.bx(u, vs[i + 1] - vs[i] - .06, .01, .012, led, (vs[i] + vs[i + 1]) / 2, y - .02, .05, { cast: false }); });
  const z = d / 2, m = (i) => (vs[i] + vs[i + 1]) / 2; K.vase(u, m(1) - .1, 1.934, z, .16, 0xb9ac98); K.twigs(u, m(1) - .1, 2.07, z, .26, 0xd8c9a0, 9, .01); K.frame(u, m(3) + .08, 1.534, z - .03, .26, .2, 0); K.vase(u, m(3) - .16, 1.534, z, .12, 0x5a3a26); K.vase(u, m(0), 1.2, z, .16, 0xa07850); K.books(u, m(0), 1.133, z, 2); K.books(u, m(1) + .05, 1.133, z, 6, 0, true); K.leaves(u, m(1) - .15, .52, z, .4, 0x5d6b3a, 9); K.vase(u, m(3), .513, z, .2, 0xcfc4b4); K.twigs(u, m(3), .68, z, .34, 0xa86a34, 10, .012);
  // meja + kursi
  const t = K.grp(u, 0, 0, 1.42); K.contact(t, 0, 0, 0, 1.7, .6); K.bx(t, 1.75, .04, .62, wal, 0, .75, 0, hz); K.bx(t, .34, .73, .5, dk, -.52, .365, 0); K.bx(t, .05, .73, .5, wal, .6, .365, 0); K.deskLamp(t, -.45, .77, -.08, 0); K.bx(t, .2, .008, .26, K.mat(0xf4eee0, .9), -.02, .785, .02, { rz: .08 }); K.bx(t, .2, .008, .26, K.mat(0xf4eee0, .9), .17, .785, .02, { rz: -.08 });
  K.armChair(u, .1, 0, .82, 0, 0xe9dfcc); K.contact(u, -.98, 0, 1.55, .4, .4); K.cy(u, .22, .22, .03, K.mat(0xeee6d8, .4), -.94, .5, 1.6, 36); K.bx(u, .2, .48, .05, dk, -.94, .24, 1.6); K.floorLamp(u, L / 2 - .16, 0, .52, Math.PI * .95);
}
function upstairs(up, deluxe) {
  const wall = IV(), wal = K.walnut(), oak = K.oak(), dk = K.dkwal(), b = blk(), fl = (x0, x1, z0, z1) => { up.add(box(x1 - x0, .25, z1 - z0, wall, (x0 + x1) / 2, H + .125, (z0 + z1) / 2)); K.floorPl(up, x0, x1, z0, z1, Y2 + .004, K.tile()); };
  fl(1.0, 3.0, ZM, -4.3); fl(1.9, 3.0, ZB + .06, ZM); fl(3.0, 6, ZBB, ZR); fl(3.0, 4.9, ZR, ZU + .02);
  const wo = (ax, f, a, c, ops, t = .14) => wallWithOpenings(up, wall, ax, f, a, c, YC, ops, Y2, t), d = 2.12;
  up.add(box(.16, HU + .25, ZF - ZB, wall, 0, Y2 + HU / 2 - .125, (ZB + ZF) / 2)); up.add(box(.16, HU, ZR - ZBB, wall, 6, Y2 + HU / 2, (ZBB + ZR) / 2)); up.add(box(.16, .25, ZF - ZB, wall, 6, H + .125, (ZB + ZF) / 2));
  wo("x", ZF - .06, 0, 1.1, [[.34, .76, Y2 + 2.75, Y2 + .75]], .1); up.add(box(1.1, .25, .1, wall, .55, H + .125, ZF - .06)); up.add(box(1.92, .25, .14, wall, .96, H + .125, ZB)); wo("x", ZB, 0, 3.07, [[2.0, 2.7, Y2 + 2.2, Y2 + .95]]); wo("x", ZBB, 3, 6, [[3.25, 3.95, Y2 + 2.2, Y2 + .95]]);
  wo("z", 3.0, ZBB, ZU, [[-8.15, -7.4, Y2 + d], [-7.15, -6.4, Y2 + d]], .12); up.add(box(2.95, HU, .12, wall, 4.5, Y2 + HU / 2, ZM)); wo("x", ZR, 4.9, 6, [], .12); up.add(box(.1, HU, .3, wall, 4.88, Y2 + HU / 2, -4.4)); wo("x", ZU - .06, 1.1, 4.9, [[3.1, 4.78, Y2 + 2.27]], .1);
  wo("z", 1.06, -5.75, ZU, [], .12); wo("x", -5.75, 1.0, 3.0, [[2.15, 2.85, Y2 + d]], .12);
  const dc = (x, z, w, ax) => { const q = K.grp(up, x, Y2, z, ax ? Q : 0); [-1, 1].forEach((s) => K.bx(q, .05, d, .16, b, s * (w / 2 - .025), d / 2, 0)); K.bx(q, w, .05, .16, b, 0, d - .025, 0); }; dc(3.0, -7.775, .75, 1); dc(3.0, -6.775, .75, 1); dc(2.5, -5.75, .7, 0);
  // pagar tangga di hall
  const rail = (a, c) => { const n = Math.round(Math.hypot(c[0] - a[0], c[1] - a[1]) / .1); for (let i = 0; i <= n; i++) { const x = a[0] + (c[0] - a[0]) * i / n, z = a[1] + (c[1] - a[1]) * i / n; K.rod(up, [x, Y2, z], [x, Y2 + .95, z], .007, b); } K.rod(up, [a[0], Y2 + .95, a[1]], [c[0], Y2 + .95, c[1]], .014, b); }; rail([1.03, -5.84], [1.03, ZM + .02]); rail([1.93, ZM - .02], [1.93, ZB + .1]);
  K.glassWin(up, 2.35, Y2 + .95, ZB, .7, 1.25, 0, 1); K.glassWin(up, .55, Y2 + .75, ZF - .06, .42, 2.0, Math.PI, 1); K.vase(up, 2.75, Y2, -8.25, .34, 0x3a3330); K.leaves(up, 2.75, Y2 + .3, -8.25, .9, 0x47583a, 12); K.bx(up, .9, .04, .26, oak, 1.6, Y2 + .82, -5.96, { h: true }); K.vase(up, 1.4, Y2 + .84, -5.96, .2, 0xe4dac9); K.twigs(up, 1.4, Y2 + 1.0, -5.96, .4, 0xb8602a, 8, .014); K.books(up, 1.8, Y2 + .84, -5.96, 3); K.art(up, "dark", .7, .7, 1.6, Y2 + 1.6, -5.835, Math.PI); K.wash(up, 1.6, YC - .1, -5.83, Math.PI, 1.2, 1.3);
  // ---- kamar depan & belakang. Deluxe mengikuti PDF: depan dua ranjang, belakang ruang kerja. Garden mengikuti denah: depan ranjang besar, belakang dua ranjang ----
  const c2 = (ZBB + ZM) / 2, L2 = ZM - ZBB - .13; if (deluxe) { twin(up, E, Y2, (ZM - .06 + ZR - .06) / 2 + .06, ZR - ZM - .13, HU); office(up, E, Y2, c2, L2, HU); } else { mainBed(up, E, Y2, -5.33, 0, HU, 1.62); twin(up, E, Y2, c2, L2, HU); }
  K.clearGlass(up, 3.94, Y2 + 1.13, ZU - .02, 1.7, 2.25); K.sheer(up, 3.3, Y2 + .01, ZU - .2, .4, HU - .05, Math.PI); K.sheer(up, 4.66, Y2 + .01, ZU - .2, .34, HU - .05, Math.PI); K.sheer(up, 3.13, Y2 + .01, ZU - .17, .16, HU - .05, Math.PI, { solid: 0xcdbb9f });
  K.glassWin(up, 3.6, Y2 + .95, ZBB, .7, 1.25, 0, 1); K.sheer(up, 3.6, Y2 + .05, ZBB + .14, .9, HU - .1); K.sheer(up, 4.1, Y2 + .05, ZBB + .13, .16, HU - .1, 0, { solid: 0xcdbb9f });
  ac(up, 3.13, YC - .28, -8.9, Q); ac(up, 3.13, YC - .28, -5.6, Q); bath(up, 1.12, 2.94, -5.69 + .0, ZU - .11, Y2, HU, 1, true);
  [[4.2, -8.5], [4.2, -5.5], [2.4, -7.6], [2.0, -6.5]].forEach(([x, z]) => K.spot(up, x, YC, z)); [[4.0, -8.5], [4.1, -5.6], [2.2, -6.8]].forEach(([x, z]) => { const l = new THREE.PointLight(0xffe4b8, 3, 6, 2); l.position.set(x, YC - .45, z); up.add(l); });
  const cl = (x0, x1, z0, z1) => { const p = plane(x1 - x0, z1 - z0, M(0xf6f6f4, 1), (x0 + x1) / 2, YC, (z0 + z1) / 2); p.rotation.x = Q; p.name = "ceil2"; up.add(p); }; cl(0, 6, ZB, ZF); cl(1.1, 6, ZF, ZR); cl(1.1, 4.9, ZR, ZU); cl(3, 6, ZBB, ZB);
  [[2.93, -7.1 - .9, -Q, 1.2, .6], [W0 + .036, -7.9, Q, 1.0], [2.0, ZB + .078, 0, 1.9], [4.4, ZM - .066, Math.PI, 2.7], [4.4, ZBB + .078, 0, 2.7], [3.066, -5.3, Q, 1.9], [5.4, ZR - .066, Math.PI, 1.0]].forEach(([x, z, r, w, h]) => K.cove(up, x, YC - .01, z, r, w, h || 1.3));
}
// kamar tidur lantai 1 (Deluxe): x 0..3, z -8.5..-12, di sisi kiri taman belakang
function groundBedroom(g, fx) {
  const wall = IV(), b = blk(), x1 = 3.0; g.add(box(.16, H, ZB - ZE, wall, 0, H / 2, (ZB + ZE) / 2)); g.add(box(3.08, H, .14, wall, 1.5, H / 2, ZE + .03)); wallWithOpenings(g, wall, "z", x1, ZE, ZB, H, [[-11.5, -10.1, 2.35, 0]], 0, .14);
  K.floorPl(g, W0, x1, ZE, ZB, .006, K.tile()); const c = plane(2.95, 3.5, M(0xf6f6f4, 1), 1.5, H, (ZB + ZE) / 2); c.rotation.x = Q; c.name = "ceil"; g.add(c); fx.add(box(3.2, .14, 3.62, K.mat(0x54575f, .8), 1.52, H + .08, (ZB + ZE) / 2)); fx.add(box(3.24, .1, .1, wall, 1.52, H + .02, ZE - .02));
  const q = K.grp(g, 2.425, 0, ZB); [-1, 1].forEach((s) => K.bx(q, .05, 2.12, .17, b, s * .375, 1.06, 0)); K.bx(q, .8, .05, .17, b, 0, 2.1, 0);
  mainBed(g, W0, 0, -10.72, Math.PI, H, 1.88); K.glassWin(g, x1, 0, -10.8, 1.38, 2.33, -Q, 2, false); K.sheer(g, x1 - .16, .02, -11.38, .34, H - .06, Q); K.sheer(g, x1 - .16, .02, -10.2, .26, H - .06, Q); K.sheer(g, x1 - .14, .02, -11.6, .16, H - .06, Q, { solid: 0xcdbb9f });
  [[1.2, -10.7], [2.3, -9.3]].forEach(([x, z]) => K.spot(g, x, H, z)); const l = new THREE.PointLight(0xffe4b8, 2.4, 5, 2); l.position.set(1.7, 2.5, -10.2); g.add(l); [[W0 + .006, -10.3, Q, 3.2], [1.5, ZE + .108, 0, 2.7], [1.0, ZB - .078, Math.PI, 1.7]].forEach(([x, z, r, w]) => K.cove(g, x, H - .01, z, r, w));
}
export function build(deluxe = false) {
  const g = new THREE.Group(), wall = IV(), m = mats();
  const gr = M(0x7da653, 1), gp = (w, d, x, z) => { const p = plane(w, d, gr, x, -.004, z); p.rotation.x = -Q; g.add(p); }; gp(40, 13, 3, -5.6); gp(60, 26, 3, 19.6); const st = plane(40, 6, K.tile(0x9b9c9f, 0x86888c), 3, -.002, 3.6); st.rotation.x = -Q; { const u = st.geometry.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * 40, u.getY(i) * 6); } g.add(st);
  K.floorPl(g, W0, E, ZB, ZF, .006, K.tile());
  const cl = (x0, x1, z0, z1) => { const p = plane(x1 - x0, z1 - z0, M(0xf6f6f4, 1), (x0 + x1) / 2, H, (z0 + z1) / 2); p.rotation.x = Q; p.name = "ceil"; g.add(p); }; cl(1.0, E, ZM, ZF); cl(1.92, E, ZB, ZM); cl(3, 6, ZBB, ZB);
  // dinding lantai 1
  g.add(box(.16, H, ZF - ZB, wall, 0, H / 2, (ZB + ZF) / 2)); g.add(box(.16, H, ZF - ZB, wall, 6, H / 2, (ZB + ZF) / 2)); wallWithOpenings(g, wall, "x", ZF - .05, 0, 6, H, [[1.15, 2.15, 2.35, 1.85], [3.1, 4.45, 2.4, 0], [4.68, 5.54, 2.15, 0]], 0, .1); wallWithOpenings(g, wall, "x", ZB, 0, 6, H, deluxe ? [[2.05, 2.8, 2.12, 0], [3.1, 3.95, 2.36, 0]] : [[3.1, 3.95, 2.36, 0]], 0, .14);
  g.add(box(.14, H, ZM - ZB, wall, 1.88, H / 2, (ZM + ZB) / 2)); wallWithOpenings(g, wall, "x", ZM, 1.0, 1.9, H, [[1.09, 1.71, 2.06]], 0, .1); g.add(box(.94, 1.78, .1, wall, .53, .89, ZM - .05));   // kamar mandi
  living(g, deluxe); stairs(g); bath(g, W0, 1.8, ZB + .075, ZM - .06, 0, 1.84, 1); const bc = plane(1.72, 1.1, M(0xf6f6f4, 1), .94, 1.85, (ZB + ZM) / 2); bc.rotation.x = Q; bc.visible = false; g.add(bc);
  // dapur belakang + taman + carport
  const B = new Bag(), bx = (mt, a, b, y0, y1, z0, z1, u) => B.box(mt, a, b, y0, y1, Math.min(z0, z1) - .072, Math.max(z0, z1) - .072, u); biancaKitchen(bx, B, .02); B.box(K.tile(0xa39e94, 0x85817a), 3, 6, 0, .02, ZBB, ZB, (x, y, z) => [x * 1.6, z * 1.6]);
  B.box(K.tile(0xb3b1ac, 0x96948f), 0, 4.5, 0, .012, ZF, 0, (x, y, z) => [x, z]); B.box(m.conc, 4.5, 6, .012, .03, ZF, -4); B.box(m.white, 0, .1, 0, .24, ZF, 0); B.box(m.white, 5.9, 6, 0, .24, ZF, 0); [0, 1, 2].forEach((i) => B.box(m.conc, 3.2 + (i % 2) * .25, 3.85 + (i % 2) * .25, 0, .03, ZBB - .75 - i * .62, ZBB - .35 - i * .62)); B.flush(g);
  const wm = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .02, 32), K.mat(0x1a1b1e, .15, { metalness: .5 })); wm.rotation.x = Q; wm.position.set(5.055, .46, ZB - .632); g.add(wm); const wr = new THREE.Mesh(new THREE.TorusGeometry(.18, .018, 8, 32), K.mat(0xd8d4cc, .25, { metalness: .8 })); wr.position.copy(wm.position); g.add(wr); K.bx(g, .5, .08, .01, K.mat(0x2a2b2e, .3), 5.055, .78, ZB - .63); K.vase(g, 4.35, 1.48, ZB - .2, .14, 0xcfd2c8, "cyl"); K.leaves(g, 4.35, 1.58, ZB - .2, .26, 0x6d7a3a, 6);
  biancaGarden(g, undefined, deluxe); (deluxe ? [6] : [0, 6]).forEach((x) => { g.add(box(.14, 2.4, ZB - ZE, wall, x, 1.2, (ZB + ZE) / 2)); }); g.add(deluxe ? box(3.0, 2.0, .12, wall, 4.57, 1.0, ZE) : box(6.14, 2.0, .12, wall, 3, 1.0, ZE)); K.spot(g, 4.6, H, -9.1); const kl = new THREE.PointLight(0xffe4b8, 2, 5, 2); kl.position.set(4.4, 2.5, -9.4); g.add(kl);
  g.add(car(1.5, -2.5, 0xe9e6de, 4.3, 1.42, Q)); g.add(motor(3.55, -2.6, 0xc23a3a, .15)); [[5.0, -3.4], [5.5, -3.0], [5.0, -.6], [5.55, -.8]].forEach(([x, z], i) => shrub(g, x, z, .3 + (i % 2) * .06, i % 2 ? 0x4c7a34 : 0x5f8f3a, i % 2 ? 0xd96aa0 : 0xf1efe8)); leafTree(g, 5.25, -1.9, 3.6, .85, 0x86b244, 420);
  // seberang jalan (terlihat dari balkon) — ilustrasi
  for (let i = 0; i < 4; i++) { const q = new THREE.Group(); q.position.set(-9 + (i + 1) * 6, 0, 8.6); q.rotation.y = Math.PI; g.add(q); q.add(biancaFront({ pil: [1, 0] }), biancaTop()); [[0, 6, 0, H, ZB, ZF], [0, 1.1, H, YC, ZB, ZF], [1.1, 4.9, H, YC, ZB, ZU], [4.9, 6, H, YC, ZB, ZR]].forEach(([a, b, y0, y1, z0, z1]) => q.add(box(b - a, y1 - y0, z1 - z0, wall, (a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2))); q.traverse((o) => { if (o.name === "ceil2") o.name = ""; }); }
  const ext = buildBianca({ deluxe }); ext.position.set(EXT_X, 0, 0); g.add(ext); ext.traverse((o) => { if (o.name === "ceil2") o.name = ""; });
  const up = new THREE.Group(); up.name = "upper"; g.add(up); upstairs(up, deluxe); const fx = new THREE.Group(); fx.name = "upper"; g.add(fx); fx.add(biancaFront({ clear: true, split: YC + .01, pil: [0, 0] }), biancaTop()); if (deluxe) groundBedroom(g, fx);
  [[5.0, ZF - .102, Math.PI, 1.7], [2.55, ZF - .102, Math.PI, 1.0], [E - .004, -5.55, -Q, .8], [1.953, -7.9, Q, 1.1], [4.4, ZB - .072, Math.PI, 2.8]].forEach(([x, z, r, w]) => K.cove(g, x, H - .01, z, r, w));
  g.add(new THREE.HemisphereLight(0xfff6e8, 0xd6c8b2, .92)); const sun = new THREE.DirectionalLight(0xfff0d8, .6); sun.position.set(-3, 16, 1); sun.target.position.set(3, 0, -6); sun.name = "sun"; g.add(sun, sun.target); return g;
}
const y = (v) => Y2 + v;
const roomsFor = (deluxe) => [
  { walk: false, key: "carport", label: "Tampak Depan", floor: 1, pos: [EXT_X - 15, 3.4, 33], look: [EXT_X, 4.6, 0], fov: 34, hide: [], photos: [] },
  { key: "tamu", mark: [4.6, -7.2], label: "Ruang Tamu", floor: 1, pos: [2.0, 1.4, -6.95], look: [5.9, 1.25, -7.1], fov: 74, photos: [] },
  { key: "makan", mark: [2.35, -6.35], label: "Makan & Tangga", floor: 1, pos: [3.55, 1.45, -5.75], look: [.6, 1.3, -6.45], fov: 74, photos: [] },
  { key: "mandi", mark: [.95, -7.9], label: "Kamar Mandi", floor: 1, pos: [1.5, 1.5, -7.42], look: [.75, .85, -8.4], fov: 90, photos: [] },
  { key: "dapur", mark: [4.5, -9.1], label: "Dapur", floor: 1, pos: [4.35, 1.45, -10.9], look: [4.7, 1.2, -8.5], fov: 66, photos: [] },
  ...(deluxe ? [{ key: "tidurbawah", mark: [1.4, -10.3], label: "Kamar Tidur Lt. 1", floor: 1, pos: [2.72, 1.5, -9.95], look: [.1, 1.1, -10.2], fov: 78, photos: [] }] : []),
  { key: "taman", mark: deluxe ? [4.5, -10.9] : [2.6, -10.9], label: "Taman Belakang", floor: 1, pos: deluxe ? [5.4, 1.6, -9.9] : [4.0, 1.6, -9.3], look: deluxe ? [3.8, .4, -11.8] : [1.8, .5, -11.8], fov: 78, photos: [] },
  { walk: false, key: "atas", label: "Denah Lt. 1", floor: 1, pos: [3, 15, -6.2], look: [3, 0, -6.21], fov: 50, hide: ["ceil", "upper"], photos: [] },
  { key: "hall", mark: [2.2, -6.9], label: "Hall (Lt.2)", floor: 2, pos: [2.5, y(1.55), -7.95], look: [1.8, y(1.0), -5.8], fov: 80, photos: [] },
  { key: "tidur1", mark: [4.3, -8.5], label: deluxe ? "Ruang Kerja (Lt.2)" : "Kamar Belakang (Lt.2)", floor: 2, pos: [3.24, y(1.5), -8.46], look: [5.9, y(1.1), -8.53], fov: 82, photos: [] },
  { key: "tidur2", mark: [4.3, -5.7], label: deluxe ? "Kamar Depan (Lt.2)" : "Kamar Utama Depan (Lt.2)", floor: 2, pos: [3.2, y(1.5), deluxe ? -5.8 : -5.35], look: [5.9, y(1.05), deluxe ? -5.85 : -5.95], fov: 80, photos: [] },
  { key: "mandi2", mark: [2.0, -5.0], label: "Kamar Mandi (Lt.2)", floor: 2, pos: [2.45, y(1.6), -5.45], look: [1.75, y(.85), -4.4], fov: 90, photos: [] },
  { key: "balkon", mark: [3.9, -3.9], label: "Balkon", floor: 2, pos: [3.9, y(1.55), -4.05], look: [3.9, y(.3), 1], fov: 82, photos: [] },
  { walk: false, key: "atas2", label: "Denah Lt. 2", floor: 2, pos: [3, 17, -6.2], look: [3, 0, -6.21], fov: 50, hide: ["ceil2"], photos: [] },
];
const walkFor = (deluxe) => ({ speed: 1.7, maket: { x: [-.15, 6.15], z: [-12.1, 0], target: [3, 2.9, -6.1], radius: 8.0, split: Y2 - .02, cut: YC + .02 }, stairs: { path: [[1.75, -5.35], [.75, -5.35], [.54, -5.7], [.54, -8.0], [.75, -8.15], [1.35, -8.1], [1.5, -7.6], [2.3, -7.5]], up: "hall", down: "makan", upView: { pos: [2.35, y(1.55), -7.9], look: [2.6, y(.9), -5.9], fov: 84 } }, floors: {
  1: { eye: 1.55, x: [.25, 5.75], z: [-11.7, -5.25], pass: [[1.1, 1.7, -7.75, -6.8], [3.2, 3.85, -9.0, -8.0], ...(deluxe ? [[2.15, 2.7, -9.0, -8.0], [2.6, 3.5, -11.3, -10.2]] : [])], zones: [[deluxe ? "tidurbawah" : "taman", [0, 3, -13, ZB]], ["taman", [3, 6, -13, ZBB]], ["dapur", [3, 6, ZBB, ZB]], ["mandi", [0, 1.85, ZB, ZM]], ["tamu", [3.3, 6, ZB, 0]], ["tamu", [1.9, 6, ZB, -7.2]], ["makan", [0, 3.3, -7.25, 0]]] },
  2: { eye: Y2 + 1.55, x: [.25, 5.75], z: [-9.5, -3.7], pass: [[3.3, 4.6, -4.7, -3.6]], holes: [[0, 1.08, ZM, -3], [0, 1.98, ZB, ZM], [0, 3.0, -4.3, -3], [4.86, 6, -4.5, -3]], zones: [["balkon", [0, 6, -4.25, 0]], ["tidur1", [3, 6, -10, ZM]], ["tidur2", [3, 6, ZM, -4]], ["mandi2", [1.06, 3, -5.75, -4]], ["hall", [0, 3, -9, -4]]] } } });
export const biancaInterior = (deluxe) => { const rooms = roomsFor(deluxe); return { ROOMS: rooms, mountInterior: (el, onRoom) => mountWith(el, onRoom, () => build(deluxe), rooms, { bg: 0xcfe2f0, walk: walkFor(deluxe), rich: true }) }; };
const garden = biancaInterior(false); export const ROOMS = garden.ROOMS, mountInterior = garden.mountInterior;
