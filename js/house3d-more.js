// Model 3D tambahan: BIANCA (gable), GWEN/ANGELINE/DARLENE (atap slate), RUKO, dan varian HOOK (unit pojok).
// Semua proporsi diukur dari foto render di assets/renders/. Satuan tekstur: 1 = lebar satu rumah.
import * as THREE from "./vendor/three.module.js";
import { canvasTex, drawMirrored, litMat, box } from "./house3d.js";

export const mk = (c, r = 1, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });

// ---------- lingkungan bersama ----------
export function car(x, z, col, len = 4.6, hh = 1.35, rotY = 0) {
  const c = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: col, metalness: .55, roughness: .28 });
  const sp = new THREE.Shape();
  [[0, .32], [0, .72], [.35, .8], [.95, .88], [1.55, hh], [len - 1.5, hh], [len - .75, .88], [len - .2, .82], [len, .72], [len, .32]].forEach(([a2, b2], i) => i ? sp.lineTo(a2, b2) : sp.moveTo(a2, b2));
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(sp, { depth: 1.7, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 2 }), paint);
  body.position.set(-len / 2, 0, -.85); c.add(body);
  const gs = new THREE.Shape();
  [[1.6, .92], [1.68, hh - .05], [len - 1.68, hh - .05], [len - 1.05, .92]].forEach(([a2, b2], i) => i ? gs.lineTo(a2, b2) : gs.moveTo(a2, b2));
  const glass = new THREE.MeshStandardMaterial({ color: 0x131a24, metalness: .7, roughness: .12 });
  const gl = new THREE.Mesh(new THREE.ExtrudeGeometry(gs, { depth: 1.76, bevelEnabled: false }), glass); gl.position.set(-len / 2, 0, -.88); c.add(gl);
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(.1, hh - .95, 1.8), paint); pillar.position.set(0, (hh + .92) / 2 - .02, 0); c.add(pillar);
  const tire = new THREE.MeshStandardMaterial({ color: 0x0e0e0f, roughness: .9 }), rimM = new THREE.MeshStandardMaterial({ color: 0xc7cbd2, metalness: .8, roughness: .3 });
  [[.95, .86], [len - .95, .86], [.95, -.86], [len - .95, -.86]].forEach(([a2, b2]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .26, 20), tire); w.rotation.x = Math.PI / 2; w.position.set(a2 - len / 2, .34, b2); c.add(w);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .28, 12), rimM); r.rotation.x = Math.PI / 2; r.position.set(a2 - len / 2, .34, b2); c.add(r);
  });
  const lampW = new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff0c0, emissiveIntensity: .8 }), lampR = new THREE.MeshStandardMaterial({ color: 0xc0202a, emissive: 0xc01820, emissiveIntensity: .7 });
  [-.6, .6].forEach((zz) => { const hl = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, .4), lampW); hl.position.set(-len / 2 - .06, .66, zz); c.add(hl); const tl = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, .4), lampR); tl.position.set(len / 2 + .06, .68, zz); c.add(tl); });
  const trim = new THREE.MeshStandardMaterial({ color: 0x1b1b1e, roughness: .6 });
  const gr = new THREE.Mesh(new THREE.BoxGeometry(.06, .16, .9), trim); gr.position.set(-len / 2 - .08, .55, 0); c.add(gr);
  const bump = new THREE.Mesh(new THREE.BoxGeometry(.12, .16, 1.7), trim); bump.position.set(len / 2 + .08, .4, 0); c.add(bump);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(.04, .14, .4), new THREE.MeshStandardMaterial({ color: 0xf2f2f2 })); plate.position.set(-len / 2 - .09, .38, 0); c.add(plate);
  [-.95, .95].forEach((zz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.2, .12, .1), paint); m.position.set(-len / 2 + 1.55, 1.0, zz); c.add(m); });
  c.traverse((o) => { o.castShadow = true; });
  c.position.set(x, 0, z); c.rotation.y = rotY; return c;
}
export function person(x, z, shirt, h = 1.75, pants = 0x2a2d3a, o = {}) {
  const p = new THREE.Group(), skin = o.skin || 0xd9a98a, k = h / 1.75;
  const M2 = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: .85 });
  const legL = h * .48, sw = o.sit ? 0 : (o.walk ? .28 : .06);
  [-1, 1].forEach((sd) => {
    const lg = new THREE.Group(); lg.position.set(0, legL, sd * .09 * k);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.07 * k, .06 * k, legL, 8), M2(o.skirt ? skin : pants)); leg.position.y = -legL / 2; lg.add(leg);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(.2 * k, .06 * k, .09 * k), M2(o.shoe || 0x222226)); shoe.position.set(.05 * k, -legL + .02, 0); lg.add(shoe);
    if (o.sit) { lg.rotation.z = -Math.PI / 2 + .2; lg.position.y = legL * .52; } else lg.rotation.z = sd * sw;
    p.add(lg);
  });
  const tor = new THREE.Mesh(new THREE.CylinderGeometry(.17 * k, .14 * k, h * .33, 10), M2(shirt)); tor.position.y = h * (o.sit ? .54 : .65); p.add(tor);
  if (o.skirt) { const sk = new THREE.Mesh(new THREE.CylinderGeometry(.14 * k, .24 * k, legL * .8, 12), M2(o.skirt)); sk.position.y = legL * .75; p.add(sk); }
  [-1, 1].forEach((sd) => {
    const ar = new THREE.Group(); ar.position.set(0, h * (o.sit ? .66 : .78), sd * .2 * k);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.045 * k, .04 * k, h * .3, 8), M2(o.sleeve || shirt)); arm.position.y = -h * .15; ar.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.045 * k, 8, 6), M2(skin)); hand.position.y = -h * .31; ar.add(hand);
    ar.rotation.z = -sd * (o.walk ? .1 : 0) + (o.armUp && sd === 1 ? 2.6 : 0); ar.rotation.x = sd * .12;
    p.add(ar);
  });
  const hd = new THREE.Mesh(new THREE.SphereGeometry(.11 * k, 12, 10), M2(skin)); hd.position.y = h * (o.sit ? .8 : .92); p.add(hd);
  const hr = new THREE.Mesh(new THREE.SphereGeometry(.118 * k, 12, 8, 0, Math.PI * 2, 0, Math.PI * .55), M2(o.hair === undefined ? 0x2a2420 : o.hair)); hr.position.y = hd.position.y + .01; hr.rotation.x = -.25; p.add(hr);
  if (o.hijab) { const hj = new THREE.Mesh(new THREE.SphereGeometry(.125 * k, 12, 10), M2(o.hijab)); hj.position.y = hd.position.y; hj.scale.y = 1.15; p.add(hj); }
  p.traverse((q) => { q.castShadow = true; });
  p.position.set(x, o.sit ? -h * .18 : 0, z); p.rotation.y = o.rot || 0; return p;
}
export function bush(g, x, z, col, r) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mk(col)); b.position.set(x, r * .8, z); b.castShadow = true; g.add(b); }
export function palm(g, x, z, h = 2.6) {
  const t = new THREE.Group(), tr = new THREE.Mesh(new THREE.CylinderGeometry(.04, .06, h, 6), mk(0x6b5a3a)); tr.position.y = h / 2; t.add(tr);
  for (let k = 0; k < 7; k++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(1, 6, 4), mk(k % 2 ? 0x4f9a3a : 0x3f8a3a));
    f.scale.set(.75, .03, .17); const a = k * (Math.PI * 2 / 7);
    f.position.set(Math.cos(a) * .6, h + .02 - .12, Math.sin(a) * .6); f.rotation.y = -a; f.rotation.z = -.35; t.add(f);
  }
  t.traverse((o) => { o.castShadow = true; }); t.position.set(x, 0, z); g.add(t);
}
export function tree(g, x, z, h = 7, sc = 1) {
  const t = new THREE.Group();
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.07, .12, h, 8), mk(0x5b4636)); tr.position.y = h / 2; t.add(tr);
  for (let k = 0; k < 16; k++) {
    const f = new THREE.Mesh(new THREE.IcosahedronGeometry(.45 + (k % 3) * .12, 1), mk(k % 2 ? 0x8cc15a : 0x6fa747));
    const a = k * 2.4; f.position.set(Math.cos(a) * (.5 + (k % 5) * .35), h * .5 + k * .2, Math.sin(a) * .8); f.scale.y = .6; f.castShadow = true; t.add(f);
  }
  t.position.set(x, 0, z); t.scale.setScalar(sc); g.add(t);
}
// ---------- parkiran: paving blok, petak parkir bergaris, mobil nose-in, kerb granit, taman depan pintu, PJU ----------
export function motor(x, z, col = 0xc0262d, rotY = 0) {
  const m = new THREE.Group(), dark = mk(0x17181b, .6), paint = mk(col, .35, { metalness: .4 });
  [-.5, .5].forEach((a) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .12, 16), dark); w.rotation.x = Math.PI / 2; w.position.set(a, .27, 0); m.add(w); });
  m.add(box(.9, .22, .3, paint, 0, .55, 0, false)); m.add(box(.5, .08, .26, dark, -.05, .76, 0, false));
  m.add(box(.35, .5, .32, paint, .46, .7, 0, false)); m.add(box(.06, .06, .6, dark, .52, 1.0, 0, false));
  m.add(box(.5, .2, .28, paint, -.55, .62, 0, false));
  m.traverse((o) => { o.castShadow = true; }); m.position.set(x, 0, z); m.rotation.y = rotY; return m;
}
export function parking(g, o) {
  const { x0, x1, bays = [], doors = [], roadZ = 9.5, driveEnd = 6.3 } = o;
  const w = x1 - x0, cx = (x0 + x1) / 2;
  const pave = canvasTex(256, 256, (c, ww, hh) => {                                  // paving blok 20x10 cm, susunan bata, nada abu kebiruan
    const tones = ["#a3a6ad", "#9a9da5", "#abaeb5", "#9396a0"];
    for (let r = 0; r < 16; r++) for (let k = 0; k < 8; k++) {
      const xx = (k * 32 + (r % 2) * 16) % ww; c.fillStyle = tones[(r * 3 + k * 5 + (r % 3)) % 4]; c.fillRect(xx, r * 16, 31, 15);
      if (xx + 31 > ww) c.fillRect(xx - ww, r * 16, 31, 15);
    }
  });
  pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(Math.max(4, (w + 8) / 2), driveEnd / 2);
  const drive = new THREE.Mesh(new THREE.BoxGeometry(w + 8, .06, driveEnd), new THREE.MeshStandardMaterial({ map: pave, roughness: .92 }));
  drive.position.set(cx, .03, driveEnd / 2); drive.receiveShadow = true; g.add(drive);
  const kerbM = mk(0xc4c4c0, .85), kerbD = mk(0x8b8d92, .9);
  for (let k = 0; k < Math.floor((w + 8) / 1.0); k++) g.add(box(.94, .2, .3, k % 2 ? kerbM : mk(0xb9b9b6, .85), x0 - 4 + .5 + k, .1, driveEnd + .15, false));   // kerb granit per segmen
  g.add(box(w + 8, .05, .22, kerbD, cx, .04, driveEnd - .25, false));                  // talang air / saluran tepi
  g.add(box(w + 8, .04, .5, mk(0x6a6d74, .95), cx, .035, driveEnd - .62, false));      // jalur paving gelap penegas tepi
  const lineM = mk(0xeeeeea, .9);
  for (let k = 0; k < Math.floor((w + 8) / 6.5); k++) g.add(box(2.4, .02, .14, lineM, x0 - 4 + 2 + k * 6.5, .06, roadZ, false));   // marka jalan putus-putus
  bays.forEach((b) => {
    const bx = b.x;
    if (b.car) { const cl = b.car[1] || 4.6; g.add(car(bx, 3.35, b.car[0], cl, b.car[2] || 1.4, Math.PI / 2)); }       // mobil parkir di carport, tepat di depan rumah (seperti foto render)
  });
  const stone = mk(0xd2d2cd, .85), grass = mk(0x6fa845, 1);
  const tile = canvasTex(128, 128, (c, ww, hh) => { c.fillStyle = "#d3d5d9"; c.fillRect(0, 0, ww, hh); c.strokeStyle = "#aeb1b7"; c.lineWidth = 3; c.strokeRect(0, 0, ww, hh); c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(6, 6, 54, 54); });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(5, 3);
  doors.forEach((d0, i) => {                                                          // taman depan pintu seperti render: hamparan rumput rata sampai kerb, semak berbunga & palem di dekat pintu, pohon ramping
    const d = typeof d0 === "number" ? { x: d0 } : d0, dx = d.x, gw = d.w || 4.4, gz0 = 1.45, gz1 = d.depth || (driveEnd - .1);
    if (d.garden) { d.garden(g, dx, gw, gz0, gz1); return; }                           // taman khusus tipe (Arnica)
    g.add(box(gw, .08, gz1 - gz0, grass, dx, .07, (gz0 + gz1) / 2, false));          // rumput rata, tanpa bibir batu
    g.add(box(gw + .6, .02, gz0 + .05, new THREE.MeshStandardMaterial({ map: tile, roughness: .45 }), dx, .075, (gz0 + .05) / 2, false));   // teras keramik di depan pintu
    g.add(box(gw + .6, .3, .18, mk(0xe4e4e0, .8), dx, .15, gz0 + .05, false));                                                             // bibir beton putih bak tanaman, tepat di belakang taman

    const pink = [0xd77bb0, 0xb04aa8, 0xeaa7cf, 0xf0d4e6];
    palm(g, dx - gw * .32, gz0 + .55, 2.6); palm(g, dx - gw * .12, gz0 + .4, 3.1); if (gw > 3.2) palm(g, dx + gw * .28, gz0 + .5, 2.3);
    const n = Math.max(4, Math.round(gw / .6));
    for (let k = 0; k < n; k++) {                                                        // semak berbunga (pink/ungu) bergerombol di belakang
      const bx = dx - gw / 2 + .4 + k * ((gw - .8) / (n - 1)), bz = gz0 + 1.0 + (k % 3) * .35;
      bush(g, bx, bz, pink[(k + i) % 4], .36 + (k % 2) * .1);
      bush(g, bx + .15, bz + .6, k % 2 ? 0x3f8a3a : 0x5aa042, .26 + (k % 3) * .05);
    }
    for (let k = 0; k < n + 1; k++) bush(g, dx - gw / 2 + .3 + k * ((gw - .6) / n), gz0 + 2.15 + (k % 2) * .2, 0x4f9a3a, .2);   // tanaman penutup tanah
    bush(g, dx + gw * .1, gz0 + .6, 0x3a8a3a, .55);                                       // tanaman berdaun lebar
    g.add(box(.9, .45, .45, mk(0xd8d8d4, .85), dx + gw * .12, .28, gz0 + 1.7, false));   // bangku/blok beton putih di antara semak
    if (d.split) {                                                                        // dinding pembatas tinggi antar pintu A|B, abu tua, setinggi kanopi (seperti render)
      const sh = d.splitH || 3.1, sd2 = d.splitD || 1.0;
      g.add(box(.34, sh, sd2, mk(0x6d7078, .7), dx, sh / 2, sd2 / 2, true));
    }
    if (d.tree !== false) tree(g, dx - (d.treeSide || 1) * gw * .25, gz1 - 1.5, 4.6, .55);   // pohon ramping di hamparan rumput
  });
  const lampXs = o.lamps || [x0 - 1.5, x1 + 1.5];
  for (const lx of lampXs) {                                                           // lampu jalan (PJU) di kedua ujung deret, tidak menutupi fasad
    const pole = mk(0x2b2d33, .5);
    g.add(box(.12, 4.6, .12, pole, lx, 2.3, driveEnd + .55, true));
    g.add(box(.9, .1, .16, pole, lx - .4, 4.62, driveEnd + .55, false));
    g.add(box(.5, .12, .24, new THREE.MeshStandardMaterial({ color: 0xfff3cf, emissive: 0xffe9a8, emissiveIntensity: .8 }), lx - .75, 4.55, driveEnd + .55, false));
  }
}

export function environment(g, o) {
  const { x0, x1, cars = [], people = [], bg = 0x2f5a35, roadZ = 9.5, lawn = null, flowers = true } = o;
  const w = x1 - x0, cx = (x0 + x1) / 2;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), mk(0x6b8f4a)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  const pave = canvasTex(256, 256, (c, ww, hh) => {
    c.fillStyle = "#9c9da1"; c.fillRect(0, 0, ww, hh); c.strokeStyle = "#85868b"; c.lineWidth = 2;
    for (let y = 0; y < hh; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(ww, y); c.stroke(); for (let x = (y / 32 % 2) * 32; x < ww; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke(); } }
  });
  pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(Math.max(4, w / 3), 2);
  g.add(box(w + 8, .05, 7, mk(0x55575c, .95), cx, .02, roadZ, false));
  if (o.bays) parking(g, { x0, x1, bays: o.bays, doors: o.doors || [], roadZ, lamps: o.lamps });
  else {
    const drive = new THREE.Mesh(new THREE.BoxGeometry(w + 8, .06, 6), new THREE.MeshStandardMaterial({ map: pave, roughness: .9 }));
    drive.position.set(cx, .03, 3.3); drive.receiveShadow = true; g.add(drive);
    g.add(box(w + 8, .2, .3, mk(0xb9b9b6), cx, .1, roadZ - 3.1, false));
  }
  if (lawn) g.add(box(lawn.w, .08, lawn.d, mk(0x7fb04a), lawn.x, .05, lawn.z, false));
  cars.forEach(([x, z, col, len, hh, rot]) => g.add(car(x, z, col, len, hh, rot)));
  people.forEach(([x, z, c, h, p]) => g.add(person(x, z, c, h, p)));
  if (flowers) {
    for (let k = 0; k < 12; k++) bush(g, x0 + 1 + k * (w / 11), 13.2 + (k % 3), 0xd9472b, .42 + (k % 4) * .1);
    for (let k = 0; k < 6; k++) bush(g, x0 - 1 + k * 2.2, 12.6, 0xe6c93a, .4);
  }
  for (let k = 0; bg !== null && k < 16; k++) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(7 + (k % 4) * 1.5, 1), mk(k % 3 ? bg : 0x3d6e3c));
    b.position.set(cx - 48 + k * 6.4, 8 + (k % 3) * 2, -26 - (k % 2) * 5); g.add(b);
  }
}
export const planks = (c, w, h, y0, y1, a = "#54463d", b1 = "#4b3e36", b2 = "#5d4e44", step = 14) => {
  c.fillStyle = a; c.fillRect(0, y0, w, y1 - y0);
  for (let y = y0, i = 0; y < y1; y += step, i++) { c.fillStyle = i % 2 ? b1 : b2; c.fillRect(0, y, w, step - 1); }
};

// =====================================================================================
//  GABLE 2 LANTAI (BIANCA): tiap rumah punya balkon sendiri; A dan B (cermin) dipisah dinding dalam.
// =====================================================================================
const BP = { W: 5, G: .73, H1: 1.16, RISE: .5, D: 12 };
BP.T = BP.H1 + BP.RISE;

function biancaUpper(mirror, glow) {
  const { H1, T } = BP, cw = 640, ch = Math.round(cw * T);
  const X = (u) => u * cw, Y = (v) => (1 - v / T) * ch;
  const poly = (c, pts) => { c.beginPath(); pts.forEach(([u, v], i) => i ? c.lineTo(X(u), Y(v)) : c.moveTo(X(u), Y(v))); c.closePath(); };
  const inner = [[.04, H1 - .05], [.5, T - .09], [.96, H1 - .05], [.96, .04], [.04, .04]];
  return canvasTex(cw, ch, (c) => {
    drawMirrored(c, cw, mirror);
    c.fillStyle = glow ? "#000" : "#575a62"; c.fillRect(0, 0, cw, ch);
    if (glow) {
      const gr = c.createLinearGradient(0, Y(.73), 0, Y(.16)); gr.addColorStop(0, "#ffe3ab"); gr.addColorStop(1, "#f0b25f");
      c.fillStyle = gr; c.fillRect(X(.55), Y(.73), X(.91) - X(.55), Y(.16) - Y(.73));
      c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(X(.58), Y(.66), X(.08), Y(.5) - Y(.66)); c.fillRect(X(.78), Y(.62), X(.09), Y(.46) - Y(.62));
      c.fillStyle = "#1c1d22"; [.55, .73, .91].forEach((u) => c.fillRect(X(u) - 3, Y(.73), 6, Y(.16) - Y(.73)));
      return;
    }
    c.save(); poly(c, inner); c.clip();
    const wg = c.createLinearGradient(0, 0, 0, ch); wg.addColorStop(0, "#f2f4fc"); wg.addColorStop(1, "#d6dbef");
    c.fillStyle = wg; c.fillRect(0, 0, cw, ch);
    c.strokeStyle = "#a8aec6"; c.lineWidth = 2;
    const ln = (a, b, d, e) => { c.beginPath(); c.moveTo(X(a), Y(b)); c.lineTo(X(d), Y(e)); c.stroke(); };
    ln(.37, .92, .37, T); ln(.04, .92, .37, .92); ln(.04, .38, .52, .38); ln(.3, .38, .3, .79); ln(.04, 1.1, .37, 1.1);
    c.beginPath(); c.rect(X(.52), 0, X(.44), Y(.79)); c.clip();
    for (let u = .52; u < .96; u += .013) { c.fillStyle = (Math.round(u / .013) % 2) ? "#463a34" : "#5e4f47"; c.fillRect(X(u), 0, X(.013), Y(.79)); }
    c.restore();
    c.fillStyle = "#23262c"; c.fillRect(X(.545), Y(.745), X(.92) - X(.545), Y(.15) - Y(.745));
  });
}
function biancaGround(mirror, glow) {
  const { G } = BP, cw = 640, ch = Math.round(cw * G);
  const X = (u) => u * cw, Y = (v) => (1 - v / G) * ch;
  return canvasTex(cw, ch, (c) => {
    drawMirrored(c, cw, mirror);
    c.fillStyle = glow ? "#000" : "#54463d"; c.fillRect(0, 0, cw, ch);
    if (!glow) {
      for (let v = 0; v < G; v += .034) { c.fillStyle = Math.round(v / .034) % 2 ? "#4b3e36" : "#5d4e44"; c.fillRect(0, Y(v + .034), cw, Y(v) - Y(v + .034) - 1); }
      c.fillStyle = "#6e7077"; c.fillRect(0, Y(.03), cw, Y(0) - Y(.03));
      c.fillStyle = "#16181d"; c.fillRect(X(.53) - 4, Y(.62) - 4, X(.27) + 8, Y(.13) - Y(.62) + 8);
      c.fillStyle = "#a8744a"; c.fillRect(X(.86), Y(.6), X(.14), Y(.06) - Y(.6));
      c.fillStyle = "#cfd2dc"; c.fillRect(X(.02), Y(.58), X(.27), Y(.48) - Y(.58));
    } else {
      const gr = c.createLinearGradient(0, Y(.62), 0, Y(.13)); gr.addColorStop(0, "#ffe0a2"); gr.addColorStop(1, "#eeb766");
      c.fillStyle = gr; c.fillRect(X(.53), Y(.62), X(.27), Y(.13) - Y(.62));
      c.fillStyle = "#ffe9b8"; c.fillRect(X(.03), Y(.57), X(.25), Y(.49) - Y(.57));
      c.fillStyle = "#ff9a4a"; c.globalAlpha = .5; c.fillRect(X(.86), Y(.6), X(.14), Y(.06) - Y(.6)); c.globalAlpha = 1;
    }
  });
}
function recessMat(rw, rh, niche) {
  const cw = 160, ch = Math.round(cw * rh / rw);
  const X = (u) => (u / rw) * cw, Y = (v) => (1 - v / rh) * ch;
  const t = (glow) => canvasTex(cw, ch, (c) => {
    c.fillStyle = glow ? "#000" : "#6c6f78"; c.fillRect(0, 0, cw, ch);
    if (!glow) planks(c, cw, ch, Y(BP.G), ch, "#54463d", "#4b3e36", "#5d4e44", 12), c.fillRect(0, 0, 0, 0);
    if (!glow) { c.fillStyle = "#6c6f78"; c.fillRect(0, 0, cw, Y(BP.G)); c.fillStyle = "#2a2c33"; c.fillRect(X(.08) - 3, Y(BP.G + .95), X(.06) + 6, Y(BP.G + .45) - Y(BP.G + .95) + 6); }
    else { c.fillStyle = "#ffd89a"; c.fillRect(X(.08), Y(BP.G + .95), X(.06), Y(BP.G + .45) - Y(BP.G + .95)); }
  });
  return litMat([t(false), t(true)]);
}

function buildBianca(opts = {}) {
  const { W, G, H1, RISE, D, T } = BP;
  const g = new THREE.Group();
  const gh = G * W, h1 = H1 * W, rise = RISE * W, topH = T * W;
  const sideMat = mk(0xcfd3e0, .85), greyMat = mk(0x4f525a, .7), greyTop = mk(0x62656e, .7), railMat = mk(0x1f2126, .5);
  const roofTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#313a4b"; c.fillRect(0, 0, w, h); c.strokeStyle = "#252c3a"; c.lineWidth = 2; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
  roofTex.wrapS = roofTex.wrapT = THREE.RepeatWrapping; roofTex.repeat.set(5, 4);
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, roughness: .55 });
  const shape = new THREE.Shape();
  [[0, 0], [W, 0], [W, h1], [W / 2, topH], [0, h1]].forEach(([x, y], i) => i ? shape.lineTo(x, y) : shape.moveTo(x, y));
  const prismGeo = new THREE.ExtrudeGeometry(shape, { depth: D, bevelEnabled: false });
  const frontGeo = new THREE.ShapeGeometry(shape);
  { const p = frontGeo.attributes.position, uv = frontGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W, p.getY(i) / topH); }
  const grGeo = new THREE.PlaneGeometry(W, gh);
  const slopeLen = Math.hypot(W / 2, rise) + .25;
  const upA = litMat([biancaUpper(false, false), biancaUpper(false, true)]), upB = litMat([biancaUpper(true, false), biancaUpper(true, true)]);
  const grA = litMat([biancaGround(false, false), biancaGround(false, true)]), grB = litMat([biancaGround(true, false), biancaGround(true, true)]);
  const recH = (G + .95) * W, rw = .3 * W;
  const recMat = recessMat(.3, G + .95);

  function unit(x0, mirror) {
    const u = new THREE.Group(); u.position.x = x0;
    u.add(box(W, gh, D, sideMat, W / 2, gh / 2, -D / 2));
    const fg = new THREE.Mesh(grGeo, mirror ? grB : grA); fg.position.set(W / 2, gh / 2, .02); u.add(fg);
    const prism = new THREE.Mesh(prismGeo, sideMat); prism.position.set(0, gh, -D); prism.castShadow = true; u.add(prism);
    const fr = new THREE.Mesh(frontGeo, mirror ? upB : upA); fr.position.set(0, gh, .02); u.add(fr);
    const bx = mirror ? W * .25 : W * .75, bw = W * .5;
    u.add(box(bw, .16 * W, 1.3, greyMat, bx, gh + .08 * W, .65));                        // slab balkon
    u.add(box(bw + .1, .06 * W, .7, greyMat, bx, gh + .76 * W, .35));                    // kanopi kaca
    const n = 14, rl = bw - .3;
    for (let k = 0; k <= n; k++) u.add(box(.035, .24 * W, .035, railMat, bx - rl / 2 + k * rl / n, gh + .28 * W, 1.2, false));
    u.add(box(rl, .06, .06, railMat, bx, gh + .4 * W, 1.2, false));
    const dx = mirror ? W * .07 : W * .93;
    u.add(box(W * .3, .12, .9, greyTop, dx, gh * .85, .45));                              // kanopi pintu
    [-1, 1].forEach((s) => {
      const r = box(slopeLen, .16, D + .4, roofMat, W / 2 + s * (W / 4), gh + h1 + rise / 2 + .1, -D / 2 + .15);
      r.rotation.z = -s * Math.atan2(rise, W / 2); u.add(r);
    });
    return u;
  }
  function spacer(x0, pilaster) {
    const s = new THREE.Group(); s.position.x = x0;
    const pw = .12 * W, ph = (G + H1 + .03) * W;
    const pil = mk(0xd9dce8, .8), pg = mk(0x8b8e98);
    s.add(box(pw, ph, D + .5, [pg, pg, pil, pg, pil, pg], pw / 2, ph / 2, -D / 2 + .5));
    s.add(box(rw, recH, D, sideMat, pw + rw / 2, recH / 2, -D / 2 - .2));
    const rf = new THREE.Mesh(new THREE.PlaneGeometry(rw, recH), recMat); rf.position.set(pw + rw / 2, recH / 2, -.19); s.add(rf);
    return s;
  }
  const sp = .42 * W;
  const row = new THREE.Group();
  let x = 0;
  const seq = opts.hook ? [false, true, false] : [false, true, false, true];
  const bayXs = [], doorXs = [];
  seq.forEach((m) => {                                              // mobil di depan bagian jendela/dinding kayu, taman di depan bagian pintu (seperti foto render)
    row.add(spacer(x, true)); row.add(unit(x + sp, m));
    const ux = x + sp;
    bayXs.push(ux + (m ? .73 : .27) * W);
    doorXs.push({ x: ux + (m ? .25 : .75) * W, w: .5 * W - .2, treeSide: 0 });
    x += sp + W;
  });
  const endP = spacer(x, true); endP.children.length = 1; row.add(endP);
  let total = x + .12 * W;
  if (opts.hook) addCornerWing(row, { x: x + .12 * W, W, gh, h1, D, sideMat, roofMat, upper: true });
  if (opts.hook) total += 5;
  row.position.x = -total / 2; g.add(row);
  const gx = -total / 2;
  const pal = [[0xc9ced6, 4.6, 1.4], [0xb9bec7, 4.9, 1.3], [0x16181d, 4.6, 1.45], [0xf2f3f5, 4.5, 1.4]];
  environment(g, {
    x0: gx, x1: gx + total,
    bays: bayXs.map((bx, i) => ({ x: gx + bx, car: pal[i % pal.length] })),
    doors: doorXs.map((d) => ({ ...d, x: gx + d.x })),
    people: [[gx + doorXs[1].x + .5, 3.4, 0xefe7d8, 1.65, 0xefe7d8], [gx + doorXs[1].x + 1.3, 3.3, 0x4b5a78]],
  });
  g.add(motor(gx + (bayXs[2] + doorXs[2].x) / 2, 2.1, 0x2c5fb0, .4));
  return g;
}

// Sayap samping unit pojok (hook): ruang lantai bawah berpanel kayu + volume atas, taman samping.
export function addCornerWing(row, o) {
  const { x, W, gh, h1, D, sideMat, roofMat } = o;
  const wing = new THREE.Group(); wing.position.x = x;
  const ww = 4.6, wd = D * .62;
  const woodTex = canvasTex(256, 256, (c, w, h) => planks(c, w, h, 0, h, "#6d5240", "#5e4535", "#7a5d48", 20));
  woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(2, 1.2);
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: .85 });
  wing.add(box(ww, gh, wd, woodMat, ww / 2, gh / 2, -wd / 2));
  wing.add(box(ww + .2, .14, wd + .2, mk(0x62656e), ww / 2, gh + .07, -wd / 2));
  wing.add(box(1.8, 2.0, .08, mk(0x1d1f25), ww * .6, gh * .5, .04, false));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), new THREE.MeshBasicMaterial({ color: 0xffd896 })); win.position.set(ww * .6, gh * .5, .09); wing.add(win);
  if (o.upper) {                                                  // bay gable sempit di lantai atas dengan jendela
    const bw = 3.0, br = bw / 2, bd = 5;
    const sh = new THREE.Shape(); [[0, 0], [bw, 0], [bw, h1], [bw / 2, h1 + br], [0, h1]].forEach(([a, b], i) => i ? sh.lineTo(a, b) : sh.moveTo(a, b));
    const bay = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: bd, bevelEnabled: false }), sideMat);
    bay.position.set(ww - bw - .1, gh + .14, -bd + .2); bay.castShadow = true; wing.add(bay);
    const fr = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: 0xdfe3f2, roughness: .8 }));
    fr.position.set(ww - bw - .1, gh + .14, .22); wing.add(fr);
    wing.add(box(1.5, 2.6, .08, mk(0x23262c), ww - bw / 2 - .1, gh + 2.0, .25, false));
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.4), new THREE.MeshBasicMaterial({ color: 0xffd896 })); gl.position.set(ww - bw / 2 - .1, gh + 2.0, .3); wing.add(gl);
    wing.add(box(bw * .45, h1 * .55, .06, mk(0x54463f), ww - bw / 2 - .1, gh + h1 * .8 + .14, .26, false));
    [-1, 1].forEach((s2) => {
      const ang = Math.atan2(br, bw / 2), len = Math.hypot(bw / 2, br) + .2;
      const r = box(len, .14, bd + .3, roofMat, ww - bw / 2 - .1 + s2 * (bw / 4), gh + .14 + h1 + br / 2 + .06, -bd / 2 + .3);
      r.rotation.z = -s2 * ang; wing.add(r);
    });
  }
  row.add(wing);
}

// =====================================================================================
//  ATAP SLATE (GWEN / NEW GWEN / DARLENE / ANGELINE): atap miring ke depan, sirip putih,
//  jendela atas di bawah kanopi, porch putih berlengkung berpasangan.
// =====================================================================================
const SW = 6, SD = 12;
// Proporsi per tipe (satuan = lebar rumah), diukur dari foto render masing-masing:
// G = lantai bawah, U = pita jendela atas, R = tinggi atap dari tepi bawah sampai bubungan.
const SPARAMS = { gwen: { G: .75, U: .39, R: .53 }, angeline: { G: .75, U: .40, R: .59 }, darlene: { G: .70, U: .34, R: .555 }, newgwen: { G: .70, U: .34, R: .555 } };

// ---- konfigurasi fasad per tipe (u = fraksi lebar rumah A, v = satuan W; diukur dari foto render) ----
const UPPER = {
  gwen:     { frame: [.15, .88], parts: [["slat", .18, .45], ["glass", .46, .84, 3, 1]] },
  angeline: { frame: [.15, .96], parts: [["slat", .17, .31], ["glass", .32, .79, 4, 3], ["slat", .81, .95]] },
  darlene:  { frame: [.12, .90], parts: [["louv", .14, .27, .010, .012], ["louv", .27, .76, .014, .0065], ["louv", .76, .89, .010, .012]] },
  newgwen:  { frame: [.12, .90], parts: [["louv", .14, .89, .0105, .0075]] },
};
const GWIN = {   // jendela lantai bawah: lis luar, daun-daun, rentang v (dari tanah)
  gwen:     { out: [.10, .52], leaves: [[.13, .28, "pane"], [.33, .48, "tall"]], mull: [.28, .33], v: [.106, .60] },
  angeline: { out: [.29, .51], leaves: [[.33, .405, "tall"], [.415, .48, "tall"]], mull: [.405, .415], v: [.083, .60] },
  darlene:  { out: [.06, .58], leaves: [[.08, .23, "grid"], [.27, .56, "tall"]], mull: [.23, .27], v: [.10, .54] },
  newgwen:  { out: [.10, .50], leaves: [[.13, .29, "tall"], [.31, .47, "tall"]], mull: [.29, .31], v: [.12, .56] },
};
const WOOD = {   // papan kayu lantai bawah: tinggi papan (W), warna dua selang-seling, lis
  gwen:     { step: .07,  a: "#7b5a42", b: "#6b4d38" },
  angeline: { step: .072, a: "#6f5442", b: "#5d463a" },
  darlene:  { step: .066, a: "#7a5640", b: "#69493a" },
  newgwen:  { step: .066, a: "#8c6c50", b: "#7a5c43" },
};
const PORCH = {  // rim lengkung, garis panel di muka porch, gagang pintu
  gwen:     { rim: "#82858c", rimW: .014, seams: false, handle: false },
  angeline: { rim: "#9a9da5", rimW: .014, seams: true,  handle: false },
  darlene:  { rim: "#6b6e75", rimW: .010, seams: true,  handle: true },
  newgwen:  { rim: "#51545c", rimW: .030, seams: false, handle: true },
};

function slateUpper(style, mirror, glow) {
  const SU = SPARAMS[style].U, cfg = UPPER[style];
  const cw = 768, ch = Math.round(cw * SU);
  const X = (u) => u * cw, Y = (v) => (1 - v / SU) * ch;
  return canvasTex(cw, ch, (c) => {
    drawMirrored(c, cw, mirror);
    c.fillStyle = glow ? "#000" : "#e8e9f0"; c.fillRect(0, 0, cw, ch);
    const v0 = .02, v1 = SU - .08, [f0, f1] = cfg.frame;
    const warmBG = cfg.parts.some((p) => p[0] === "louv");
    if (!glow) { c.fillStyle = "#4b4e57"; c.fillRect(X(f0), Y(v1 + .03), X(f1 - f0), Y(v0 - .01) - Y(v1 + .03)); }
    const warm = (u0, u1) => { const gr = c.createLinearGradient(0, Y(v1), 0, Y(v0)); gr.addColorStop(0, "#ffe9b8"); gr.addColorStop(1, "#f2b968"); c.fillStyle = gr; c.fillRect(X(u0), Y(v1), X(u1 - u0), Y(v0) - Y(v1)); };
    if (!glow) { c.fillStyle = "#b9bccb"; c.fillRect(X(f0) - 4, Y(v0 - .01), X(f1 - f0) + 8, 7); }          // ambang jendela
    cfg.parts.forEach(([t, u0, u1, a, b]) => {
      if (t === "glass") {
        warm(u0, u1);
        if (glow) {                                                                                     // lampu gantung
          c.fillStyle = "rgba(170,100,40,.55)"; const mx = (u0 + u1) / 2;
          c.fillRect(X(mx) - 1.5, Y(v1), 3, Y(v1 - .06) - Y(v1));
          for (let k = -2; k <= 2; k++) c.fillRect(X(mx + k * .028) - 5, Y(v1 - .1 - Math.abs(k) * .008), 10, Y(v1 - .14) - Y(v1 - .1) + 4);
        }
        c.strokeStyle = glow ? "#1c1d22" : "#26282e"; c.lineWidth = 4;
        for (let i = 0; i <= a; i++) { const u = u0 + (u1 - u0) * i / a; c.beginPath(); c.moveTo(X(u), Y(v1)); c.lineTo(X(u), Y(v0)); c.stroke(); }
        for (let i = 0; i <= b; i++) { const v = v0 + (v1 - v0) * i / b; c.beginPath(); c.moveTo(X(u0), Y(v)); c.lineTo(X(u1), Y(v)); c.stroke(); }
      } else if (t === "slat") {                                                                         // kisi-kisi abu (tanpa cahaya di baliknya)
        if (!glow) {
          c.fillStyle = "#4b4e57"; c.fillRect(X(u0), Y(v1), X(u1 - u0), Y(v0) - Y(v1));
          for (let u = u0 + .006; u < u1 - .008; u += .026) { c.fillStyle = "#858892"; c.fillRect(X(u), Y(v1), X(.014), Y(v0) - Y(v1)); }
        }
      } else {                                                                                           // kisi tipis dengan cahaya hangat di sela
        if (glow) warm(u0, u1);
        for (let u = u0; u < u1; u += a) { c.fillStyle = glow ? "#2a1f12" : "#3a3d45"; c.fillRect(X(u), Y(v1), X(b), Y(v0) - Y(v1)); }
        if (glow) { c.fillStyle = "rgba(60,35,10,.55)"; c.fillRect(X(u0), Y(v1), X(u1 - u0), Y(v1 - .035) - Y(v1)); }   // bayangan atas
      }
    });
    void warmBG;
  });
}
function slateGround(style, mirror, glow) {
  const SG = SPARAMS[style].G, wd = WOOD[style], gw = GWIN[style];
  const cw = 768, ch = Math.round(cw * SG);
  const X = (u) => u * cw, Y = (v) => (1 - v / SG) * ch;
  return canvasTex(cw, ch, (c) => {
    drawMirrored(c, cw, mirror);
    c.fillStyle = glow ? "#000" : wd.b; c.fillRect(0, 0, cw, ch);
    const [v0, v1] = gw.v;
    if (!glow) {
      for (let v = 0, i = 0; v < SG; v += wd.step, i++) { c.fillStyle = i % 2 ? wd.b : wd.a; c.fillRect(0, Y(v + wd.step), cw, Y(v) - Y(v + wd.step) - 1.5); }
      c.fillStyle = "#6e7077"; c.fillRect(0, Y(.03), cw, Y(0) - Y(.03));
      const [o0, o1] = gw.out;                                                                           // lis luar abu tua
      c.fillStyle = "#5c5f67"; c.fillRect(X(o0), Y(v1 + .03), X(o1 - o0), Y(v0 - .02) - Y(v1 + .03));
      c.fillStyle = "#c9ccd6"; c.fillRect(X(gw.mull[0]), Y(v1 + .01), X(gw.mull[1] - gw.mull[0]), Y(v0 - .005) - Y(v1 + .01));   // tiang tengah muda
    }
    gw.leaves.forEach(([u0, u1, kind]) => {
      if (!glow) { c.fillStyle = "#16181d"; c.fillRect(X(u0), Y(v1), X(u1 - u0), Y(v0) - Y(v1)); }
      const fx = .008, ix0 = u0 + fx, ix1 = u1 - fx, iv1 = v1 - .014, iv0 = v0 + .014;
      if (glow) {
        const gr = c.createLinearGradient(0, Y(iv1), 0, Y(iv0)); gr.addColorStop(0, "#ffe6b0"); gr.addColorStop(1, "#e9a95a");
        c.fillStyle = gr; c.fillRect(X(ix0), Y(iv1), X(ix1 - ix0), Y(iv0) - Y(iv1));
        c.fillStyle = "rgba(190,120,50,.4)"; c.fillRect(X(ix0), Y(iv1), X(.012), Y(iv0) - Y(iv1)); c.fillRect(X(ix1 - .012), Y(iv1), X(.012), Y(iv0) - Y(iv1));
        if (kind === "grid") { c.strokeStyle = "#1c1d22"; c.lineWidth = 3; for (let i = 1; i < 3; i++) { const u = ix0 + (ix1 - ix0) * i / 3; c.beginPath(); c.moveTo(X(u), Y(iv1)); c.lineTo(X(u), Y(iv0)); c.stroke(); }
          for (let i = 1; i < 6; i++) { const v = iv0 + (iv1 - iv0) * i / 6; c.beginPath(); c.moveTo(X(ix0), Y(v)); c.lineTo(X(ix1), Y(v)); c.stroke(); } }
      }
    });
  });
}

function porchMat(style) {                                  // satu blok putih untuk dua porch bersebelahan (A + B)
  const SG = SPARAMS[style].G, cfgP = PORCH[style], wd = WOOD[style];
  const pw = .84, ph = SG * .95, cw = 640, ch = Math.round(cw * ph / pw);
  const X = (u) => u * cw, Y = (v) => (1 - v / ph) * ch;
  const arch = (c, u0, u1, v0, v1) => { const r = (u1 - u0) / 2 * cw, cx = X((u0 + u1) / 2), top = Y(v1) + r; c.beginPath(); c.moveTo(X(u0), Y(v0)); c.lineTo(X(u0), top); c.arc(cx, top, r, Math.PI, 0); c.lineTo(X(u1), Y(v0)); c.closePath(); };
  const t = (glow) => canvasTex(cw, ch, (c) => {
    c.fillStyle = glow ? "#000" : "#e9eaf1"; c.fillRect(0, 0, cw, ch);
    if (!glow && cfgP.seams) {                              // garis panel di muka porch (tidak melintang di tengah)
      c.strokeStyle = "#c2c5d2"; c.lineWidth = 2;
      [[.0, .07], [.775, .84]].forEach(([a0, a1]) => { for (let v = .08; v < ph - .02; v += .105) { c.beginPath(); c.moveTo(X(a0), Y(v)); c.lineTo(X(a1), Y(v)); c.stroke(); } });
    }
    [[.07, .35], [.49, .77]].forEach(([a0, a1]) => {
      const rw = cfgP.rimW;
      if (!glow) { arch(c, a0 - rw, a1 + rw, .02, .555 + rw); c.fillStyle = cfgP.rim; c.fill(); }
      const gr = c.createLinearGradient(0, Y(.55), 0, Y(.02)); gr.addColorStop(0, "#ffe2b0"); gr.addColorStop(1, "#d99a5a");
      arch(c, a0, a1, .02, .55); c.fillStyle = glow ? "#e8b878" : gr; c.fill();
      // daun pintu kayu: papan mendatar, di sisi kiri lengkung
      const d0 = a0 + .035, d1 = a0 + .165;
      c.save(); c.beginPath(); c.rect(X(d0), Y(.48), X(d1 - d0), Y(.02) - Y(.48)); c.clip();
      c.fillStyle = glow ? "#2c1a0e" : wd.a; c.fillRect(0, 0, cw, ch);
      c.strokeStyle = glow ? "#1a0f08" : wd.b; c.lineWidth = 2;
      for (let v = .05; v < .48; v += .055) { c.beginPath(); c.moveTo(X(d0), Y(v)); c.lineTo(X(d1), Y(v)); c.stroke(); }
      c.restore();
      if (!glow && cfgP.handle) { c.fillStyle = "#c9ccd2"; c.fillRect(X(d1) - 9, Y(.27), 4, 22); }
    });
  });
  return litMat([t(false), t(true)]);
}

function buildSlate(style, opts = {}) {
  const g = new THREE.Group();
  const { G: SG, U: SU, R: SR } = SPARAMS[style];
  const W = SW, D = SD, gh = SG * W, uh = SU * W, rise = SR * W;
  const yEave = gh + uh, yRidge = yEave + rise, sRidge = 4.4, backDrop = 3.2;
  const white = mk(0xe9eaf1, .8), slateTex = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = "#5a6376"; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 24) { c.fillStyle = "#454d5e"; c.fillRect(0, y, w, 2); for (let x = (y / 24 % 2) * 16; x < w; x += 32) { c.fillRect(x, y, 2, 24); } }
  });
  slateTex.wrapS = slateTex.wrapT = THREE.RepeatWrapping; slateTex.repeat.set(4, 3);
  const slate = new THREE.MeshStandardMaterial({ map: slateTex, roughness: .55 });
  const upA = litMat([slateUpper(style, false, false), slateUpper(style, false, true)]), upB = litMat([slateUpper(style, true, false), slateUpper(style, true, true)]);
  const grA = litMat([slateGround(style, false, false), slateGround(style, false, true)]), grB = litMat([slateGround(style, true, false), slateGround(style, true, true)]);
  const front = new THREE.PlaneGeometry(W, uh), grGeo = new THREE.PlaneGeometry(W, gh);
  const slopeLen = Math.hypot(sRidge + .4, rise);
  const slopeAng = Math.atan2(rise, sRidge + .4);

  // profil sirip/dinding pembatas (sisi): depan -> belakang mengikuti kemiringan atap
  const prof = new THREE.Shape();
  [[-.4, 0], [D, 0], [D, yEave - backDrop + .35], [sRidge, yRidge + .3], [-.4, yEave + .3]].forEach(([s, y], i) => i ? prof.lineTo(s, y) : prof.moveTo(s, y));
  const finGeo = new THREE.ExtrudeGeometry(prof, { depth: .3, bevelEnabled: false }); finGeo.rotateY(Math.PI / 2);
  const wallGeo = new THREE.ExtrudeGeometry(prof, { depth: .08, bevelEnabled: false }); wallGeo.rotateY(Math.PI / 2);

  function unit(x0, mirror) {
    const u = new THREE.Group(); u.position.x = x0;
    u.add(box(W, gh, D, white, W / 2, gh / 2, -D / 2));
    const fg = new THREE.Mesh(grGeo, mirror ? grB : grA); fg.position.set(W / 2, gh / 2, .02); u.add(fg);
    u.add(box(W, uh, D, white, W / 2, gh + uh / 2, -D / 2));
    const fu = new THREE.Mesh(front, mirror ? upB : upA); fu.position.set(W / 2, gh + uh / 2, .02); u.add(fu);
    // porch putih menjorok + atap datar: satu blok untuk pasangan A+B (dibuat di unit A)
    if (!mirror) {
      u.add(box(W * .84, gh * .95, 1.3, white, W, gh * .475, .65));
      const pf = new THREE.Mesh(new THREE.PlaneGeometry(W * .84, gh * .95), porchMat(style)); pf.position.set(W, gh * .475, 1.32); u.add(pf);
      u.add(box(W * .86, .14, 1.45, mk(0x62656e), W, gh * .97, .72));
    }
    // atap miring depan (slate) + belakang
    const rf = box(slopeLen, .16, W - .1, slate, 0, 0, 0);
    rf.geometry = new THREE.BoxGeometry(W - .1, .16, slopeLen);
    rf.rotation.x = slopeAng; rf.position.set(W / 2, yEave + rise / 2 + .08, -(sRidge - .4) / 2 + .0);
    u.add(rf);
    const bl = Math.hypot(D - sRidge, backDrop);
    const rb = box(W - .1, .16, bl, slate, W / 2, yRidge - backDrop / 2 + .08, -(sRidge + D) / 2);
    rb.rotation.x = -Math.atan2(backDrop, D - sRidge); u.add(rb);
    // lis fascia di tepi atap
    u.add(box(W - .1, .22, .12, white, W / 2, yEave + .08, .42, false));
    return u;
  }
  // Bagian sempit (carport) di sela pasangan rumah: atap turun panjang sampai ke atas dinding lantai bawah,
  // tanpa jendela, bubungan jauh lebih rendah dari pasangan A+B (diukur dari foto: sekitar 0,14 W).
  const SB = .45 * W;
  const yBE = (SG + .04) * W, yBR = (SG + SU + SR - .14) * W, sRb = 3.6, backDropB = 2.6;
  const profB = new THREE.Shape();
  [[-.4, 0], [D, 0], [D, yBE - backDropB + .35], [sRb, yBR + .3], [-.4, yBE + .3]].forEach(([s2, y], i) => i ? profB.lineTo(s2, y) : profB.moveTo(s2, y));
  const finB = new THREE.ExtrudeGeometry(profB, { depth: .3, bevelEnabled: false }); finB.rotateY(Math.PI / 2);
  const woodTexB = canvasTex(256, 256, (c, w, h) => planks(c, w, h, 0, h, WOOD[style].a, WOOD[style].b, WOOD[style].a, Math.round(WOOD[style].step * 256 / 1.4)));
  woodTexB.wrapS = woodTexB.wrapT = THREE.RepeatWrapping; woodTexB.repeat.set(1, 1.6);
  const woodB = new THREE.MeshStandardMaterial({ map: woodTexB, roughness: .85 });
  function bay(x0) {
    const u = new THREE.Group(); u.position.x = x0;
    u.add(box(SB, yBE, D, white, SB / 2, yBE / 2, -D / 2));
    const wf = new THREE.Mesh(new THREE.PlaneGeometry(SB, gh), woodB); wf.position.set(SB / 2, gh / 2, .02); u.add(wf);
    const run = sRb + .4, rise2 = yBR - yBE, len = Math.hypot(run, rise2);
    const rf = box(SB - .1, .16, len, slate, SB / 2, yBE + rise2 / 2 + .08, -(sRb - .4) / 2);
    rf.rotation.x = Math.atan2(rise2, run); u.add(rf);
    const bl = Math.hypot(D - sRb, backDropB);
    const rb = box(SB - .1, .16, bl, slate, SB / 2, yBR - backDropB / 2 + .08, -(sRb + D) / 2);
    rb.rotation.x = -Math.atan2(backDropB, D - sRb); u.add(rb);
    u.add(box(SB - .1, .22, .12, white, SB / 2, yBE + .08, .42, false));
    return u;
  }
  const row = new THREE.Group();
  const endBay = !!opts.hook && style === "newgwen";   // New Gwen Hook: ujung kanan = bagian sempit + sirip, sama seperti ujung kiri
  const seq = opts.hook ? (endBay ? ["S", "A", "B", "S", "A", "B", "S"] : ["S", "A", "B", "S", "A"]) : ["S", "A", "B", "S", "A", "B", "S"];
  let xc = 0;
  const bayXs = [], doorXs = [];
  const addFin = (x, geo = finGeo) => { const f = new THREE.Mesh(geo, white); f.position.set(x - .15, 0, 0); f.castShadow = true; row.add(f); };
  seq.forEach((t, i) => {
    if (t === "S") { if (i === 0) addFin(0, finB); if (i === seq.length - 1) addFin(xc + SB, finB); row.add(bay(xc)); if (!(endBay && i === seq.length - 1)) bayXs.push(xc + SB / 2); xc += SB; }
    else {
      if (t === "A") doorXs.push({ x: xc + W, w: W * .84 + .4 });
      row.add(unit(xc, t === "B"));
      if (t === "A") addFin(xc); else addFin(xc);               // sirip di sisi kiri tiap rumah
      xc += W;
      if (t === "B" || (t === "A" && seq[i + 1] === "S")) addFin(xc);                                  // sirip kanan B (batas dengan bagian sempit / ujung)
    }
  });
  const xEnd = xc;
  const EX = endBay ? SB : 3.8;
  if (opts.hook && !endBay) addFin(xEnd, wallGeo);
  let total = xEnd;
  if (opts.hook) {
    // unit pojok melebar: dinding kayu lantai bawah + dinding putih polos di atas, atap slate menerus,
    // dinding samping putih besar mengikuti kemiringan atap
    const woodTex = canvasTex(256, 256, (c, w, h) => planks(c, w, h, 0, h, WOOD[style].a, WOOD[style].b, WOOD[style].a, Math.round(WOOD[style].step * 256 / 1.4)));
    woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(2, 1.2);
    const wood = new THREE.MeshStandardMaterial({ map: woodTex, roughness: .85 });
    const x0 = endBay ? xEnd - SB : xEnd, cxx = x0 + EX / 2;
    if (!endBay) {
    row.add(box(EX, yEave, D, white, cxx, yEave / 2, -D / 2));
    const wf = new THREE.Mesh(new THREE.PlaneGeometry(EX, gh), wood); wf.position.set(cxx, gh / 2, .02); row.add(wf);
    row.add(box(EX, .12, 1.0, mk(0x62656e), cxx, gh * .97, .5));
    row.add(box(1.3, 2.3, .08, mk(0x1d1f25), x0 + EX * .66, gh * .5, .06, false));
    const wg = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.05), new THREE.MeshBasicMaterial({ color: 0xffd896 })); wg.position.set(x0 + EX * .66, gh * .5, .11); row.add(wg);
    const rfH = box(EX, .16, slopeLen, slate, 0, 0, 0);
    rfH.geometry = new THREE.BoxGeometry(EX, .16, slopeLen); rfH.rotation.x = slopeAng; rfH.position.set(cxx, yEave + rise / 2 + .08, -(sRidge - .4) / 2); row.add(rfH);
    const bl2 = Math.hypot(D - sRidge, backDrop);
    const rbH = box(EX, .16, bl2, slate, cxx, yRidge - backDrop / 2 + .08, -(sRidge + D) / 2); rbH.rotation.x = -Math.atan2(backDrop, D - sRidge); row.add(rbH);
    row.add(box(EX, .22, .12, white, cxx, yEave + .08, .42, false));
    const sideWall = new THREE.Mesh(finGeo, white); sideWall.position.set(x0 + EX - .15, 0, 0); sideWall.castShadow = true; row.add(sideWall);
    if (style === "angeline") {                                    // jendela samping lantai atas (kotak berbingkai gelap)
      row.add(box(.12, 1.9, 3.2, mk(0x3b3e46), x0 + EX + .02, gh + uh * .75, -3.2, false));
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5), new THREE.MeshBasicMaterial({ color: 0xffd896 })); sw.rotation.y = Math.PI / 2; sw.position.set(x0 + EX + .09, gh + uh * .75, -3.2); row.add(sw);
    }
    }
    if (style === "newgwen") {                                       // teras kayu sudut: kanopi polikarbonat melengkung, 2 kursi + meja, kerikil, bibir taman putih melengkung
      const cw = EX + .6, cz = 2.9, frameM = mk(0x15171b, .5);
      const deck = box(cw - .4, .08, 3.0, new THREE.MeshStandardMaterial({ color: 0x9b6d49, roughness: .8 }), x0 + EX / 2, .1, cz, false); row.add(deck);
      row.add(box(cw, .06, 1.3, mk(0x8d9194, 1), x0 + EX / 2, .09, cz + 2.2, false));
      const chair = (cx2, cz2, ry) => { const c = new THREE.Group(); c.add(box(.5, .06, .5, mk(0x6b3f27, .8), 0, .5, 0, false)); [[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]].forEach(([a, b]) => c.add(box(.04, .5, .04, frameM, a, .25, b, false))); c.add(box(.5, .5, .05, frameM, 0, .78, -.24, false)); c.position.set(cx2, .14, cz2); c.rotation.y = ry; row.add(c); };
      chair(x0 + EX / 2 - .7, cz - .2, .3); chair(x0 + EX / 2 + .7, cz - .2, -.3);
      const tb = new THREE.Mesh(new THREE.CylinderGeometry(.28, .22, .5, 16), frameM); tb.position.set(x0 + EX / 2, .39, cz - .1); row.add(tb);
      // taman sudut: rumput dengan bibir putih, semak berbunga, pohon kecil (seperti foto)
      const gx0 = x0 - .8, gx1 = x0 + EX + 5.5, gz0 = .4, gz1 = 5.6, gcx = (gx0 + gx1) / 2;
      row.add(box(gx1 - gx0, .08, gz1 - gz0, mk(0x6fa845), gcx, .06, (gz0 + gz1) / 2, false));
      const lip = mk(0xf4f4f5, .8);
      row.add(box(gx1 - gx0, .3, .22, lip, gcx, .18, gz1, false)); row.add(box(.22, .3, gz1 - gz0, lip, gx1, .18, (gz0 + gz1) / 2, false)); row.add(box(.22, .3, gz1 - gz0, lip, gx0, .18, (gz0 + gz1) / 2, false));
      row.add(box(cw - .2, .02, 1.0, mk(0x8d9194, 1), x0 + EX / 2, .1, cz + 1.9, false));
      const flo = [0xe86fa3, 0xf4f1ea, 0xe0572b, 0xf0b6d0];
      for (let k = 0; k < 9; k++) { bush(row, gx0 + .7 + k * ((gx1 - gx0 - 1.4) / 8), gz1 - .7 - (k % 2) * .5, k % 3 === 1 ? 0x3f8a3a : 0x5a9a42, .38 + (k % 3) * .08); bush(row, gx0 + 1.1 + k * ((gx1 - gx0 - 2) / 8), gz1 - .75 - (k % 2) * .5, flo[k % 4], .2); }
      for (let k = 0; k < 5; k++) bush(row, gx1 - .7 - (k % 2) * .4, gz0 + .5 + k * .95, k % 2 ? 0x3f8a3a : 0x5a9a42, .42);
      bush(row, gx0 + .6, gz0 + .9, 0x4f8f3d, .5); bush(row, gx0 + .7, gz0 + 1.8, flo[2], .3);
      tree(row, gx1 - 1.6, gz0 + 1.2, 4);
      // taman di sisi kiri (depan porch unit pojok): hamparan rumput dengan bibir putih + semak, menyambung ke taman sudut
      const lx0 = x0 - 6.2, lx1 = gx0, lz0 = 2.0, lz1 = gz1, lcx = (lx0 + lx1) / 2;
      row.add(box(lx1 - lx0, .08, lz1 - lz0, mk(0x6fa845), lcx, .06, (lz0 + lz1) / 2, false));
      row.add(box(lx1 - lx0, .3, .22, lip, lcx, .18, lz1, false)); row.add(box(.22, .3, lz1 - lz0, lip, lx0, .18, (lz0 + lz1) / 2, false));
      for (let k = 0; k < 6; k++) { bush(row, lx0 + .7 + k * ((lx1 - lx0 - 1.4) / 5), lz1 - .7 - (k % 2) * .4, k % 3 === 1 ? 0x3f8a3a : 0x5a9a42, .36 + (k % 3) * .07); bush(row, lx0 + 1.1 + k * ((lx1 - lx0 - 2) / 5), lz1 - .75 - (k % 2) * .4, flo[(k + 1) % 4], .19); }
      bush(row, lx0 + 1.0, lz0 + .8, 0x4f8f3d, .45); bush(row, lx0 + 2.2, lz0 + .7, flo[0], .26);
    }
    if (!endBay) total += EX;
  }
  row.position.x = -total / 2; g.add(row);
  const gx = -total / 2;
  const palette = [[0xf2f3f5, 4.7, 1.5], [0x16181d, 4.6, 1.5], [0xb8bcc4, 4.5, 1.4], [0x6d1f26, 4.5, 1.45], [0x2d4a6e, 4.6, 1.45]];
  const bays = bayXs.map((bx, i) => ({ x: gx + bx, car: palette[i % palette.length] }));
  environment(g, {
    x0: gx, x1: gx + total, bays, doors: doorXs.map((d) => ({ ...d, x: gx + d.x })),
    people: [[gx + (doorXs[0] ? doorXs[0].x : 9) - 1.2, 2.5, 0xd8c7b0, 1.7, 0xd8c7b0], [gx + (doorXs[0] ? doorXs[0].x : 9) - .4, 2.4, 0xe3dccf]],
  });
  if (doorXs.length) g.add(motor(gx + doorXs[0].x + 2.6, 2.0, 0xc0262d, -.5));
  return g;
}

// =====================================================================================
//  RUKO: 2 unit berjejer, rangka putih, kaca tinggi, kisi-kisi atas, papan nama.
// =====================================================================================
function buildRuko() {
  const g = new THREE.Group();
  const UW = 5.2, D = 15, hG = 3.7, hU = 5.5, hL = .9;
  const sign = (text, col, mirror) => canvasTex(512, 128, (c, w, h) => {
    c.fillStyle = "#5a5148"; c.fillRect(0, 0, w, h);
    c.fillStyle = col; c.font = "bold 70px 'Helvetica Neue', Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.shadowColor = col; c.shadowBlur = 14; c.fillText(text, w / 2, h / 2 + 4);
  });
  const glassTex = (shop) => canvasTex(512, 640, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#f7c3a0"); gr.addColorStop(1, "#e89c7e");
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 10; i++) c.fillRect(30 + (i * 53) % 400, 40 + (i * 97) % 520, 90, 10);
    c.strokeStyle = "#2f3036"; c.lineWidth = 7;
    c.strokeRect(3, 3, w - 6, h - 6); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
    [.3, .68].forEach((f) => { c.beginPath(); c.moveTo(0, h * f); c.lineTo(w, h * f); c.stroke(); });
  });
  const shopTex = canvasTex(512, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#ffe2b0"); gr.addColorStop(1, "#f5b46a");
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = "#c97a4a"; for (let i = 0; i < 7; i++) c.fillRect(20 + i * 70, 40 + (i % 2) * 60, 50, 90);
    c.strokeStyle = "#2f3036"; c.lineWidth = 6; c.strokeRect(2, 2, w - 4, h - 4);
    [.33, .66].forEach((f) => { c.beginPath(); c.moveTo(w * f, 0); c.lineTo(w * f, h); c.stroke(); });
  });
  const louver = canvasTex(256, 64, (c, w, h) => { c.fillStyle = "#e8e6e2"; c.fillRect(0, 0, w, h); c.fillStyle = "#a9a39b"; for (let x = 0; x < w; x += 8) c.fillRect(x, 6, 4, h - 12); });
  const white = mk(0xf2f2f4, .7), grey = mk(0x6d6a68, .8);
  const glow = (tex) => new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .55, roughness: .3 });
  const total = 2 * UW;
  g.add(box(total, hG + hU + hL, D, white, 0, (hG + hU + hL) / 2, -D / 2));
  [[-UW / 2, "DIGICAM", "#42d4ff"], [UW / 2, "BOOKstore", "#c6f432"]].forEach(([x, name, col]) => {
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(UW, 1), new THREE.MeshStandardMaterial({ map: sign(name, col), emissive: 0xffffff, emissiveMap: sign(name, col), emissiveIntensity: .5 }));
    sg.position.set(x, hG - .5, .03); g.add(sg);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(UW - .7, hG - 1.05), glow(shopTex)); sh.position.set(x, (hG - 1) / 2 + .1, .03); g.add(sh);
    const up = new THREE.Mesh(new THREE.PlaneGeometry(UW - .5, hU - .4), glow(glassTex())); up.position.set(x, hG + hU / 2, .06); g.add(up);
    const lv = new THREE.Mesh(new THREE.PlaneGeometry(UW - .5, hL - .1), new THREE.MeshStandardMaterial({ map: louver, roughness: .8 })); lv.position.set(x, hG + hU + hL / 2 - .02, .05); g.add(lv);
  });
  g.add(box(.35, hU + hL, .5, white, 0, hG + (hU + hL) / 2, .1));                    // kolom tengah
  g.add(box(total + .3, .3, .6, white, 0, hG + hU + hL - .05, .2));                  // balok atas
  g.add(box(total + .3, .25, .6, white, 0, hG - .02, .25));                           // balok antar lantai
  g.add(box(.3, hG + hU + hL, D + .1, grey, total / 2 + .15, (hG + hU + hL) / 2, -D / 2));
  g.position.x = 0;
  const gx = -total / 2 - 6;
  environment(g, {
    x0: gx, x1: total / 2 + 8, bg: 0x40703f, flowers: false,
    cars: [[-6.5, 5.6, 0xd9d4cf, 4.9, 1.6, .3], [-.5, 6.2, 0x9aa0a8, 4.5, 1.5, .2], [6.5, 5.8, 0xf0f0f2, 4.8, 1.55, -.3]],
    people: [[-9.7, 5.5, 0x23314f, 1.65, 0x23314f], [-8.9, 5.6, 0x2b2c33, 1.8], [-2.8, 4.6, 0x1f2430, 1.65, 0xdadada], [3.2, 4.4, 0x39313b, 1.75], [9.4, 5.2, 0xd9d9de, 1.7], [11.3, 6.6, 0xeeeeee, 1.7, 0x23252b]],
    roadZ: 11,
  });
  tree(g, -11, 4, 9); tree(g, -9.3, 2, 11);
  const cy = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 12), mk(0x2f5a35)); cy.position.set(total / 2 + 3, 4.5, 1); g.add(cy);
  g.add(box(14, 2.4, .3, mk(0xe6c6b8, .9), -total / 2 - 8, 1.2, 1.6));                // pagar peach di kiri
  return g;
}

export const EXTRA_MODELS = {
  bianca:         { build: () => buildBianca(), target: [0, 5.5, 0], pos: [-8, 3, 36] },
  "bianca-hook":  { build: () => buildBianca({ hook: true }), target: [3, 5, 0], pos: [28, 4, 36] },
  gwen:           { build: () => buildSlate("gwen"), target: [0, 4.5, 0], pos: [-8, 3, 46] },
  "gwen-hook":    { build: () => buildSlate("gwen", { hook: true }), target: [3, 4.5, 0], pos: [26, 4, 34] },
  angeline:       { build: () => buildSlate("angeline"), target: [0, 4.5, 0], pos: [-8, 3, 46] },
  "angeline-hook": { build: () => buildSlate("angeline", { hook: true }), target: [3, 4.5, 0], pos: [26, 4, 34] },
  darlene:        { build: () => buildSlate("darlene"), target: [0, 4.5, 0], pos: [-8, 3, 46] },
  newgwen:        { build: () => buildSlate("newgwen"), target: [0, 4.5, 0], pos: [-8, 3, 46] },
  "newgwen-hook": { build: () => buildSlate("newgwen", { hook: true }), target: [3, 4.5, 0], pos: [26, 4, 34] },
  "darlene-hook": { build: () => buildSlate("darlene", { hook: true }), target: [3, 4.5, 0], pos: [26, 4, 34] },
  ruko:           { build: () => buildRuko(), target: [0, 5, 0], pos: [-6, 3.5, 36] },
};
