// Fasad depan Arnica sebagai geometri 3D penuh, mengikuti foto unit terbangun + render resmi: lantai atas menjorok, bingkai abu tebal berbentuk
// rumah, panel putih bernat, bilah kayu vertikal, kanopi + kaca geser hitam, balkon, papan kayu mendatar, jendela berbingkai, pintu + kanopi, kolom tengah.
// Dipakai "Tampak Luar" (house3d.js) dan maket interior (interior-arnica-pool.js). Satuan meter; rumah A: jendela di kiri, pintu di kanan; mirror = rumah B.
import * as THREE from "./vendor/three.module.js";

const rnd = (() => { let s = 777; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function tex(w, h, draw, wrap = true) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const std = (o) => new THREE.MeshStandardMaterial({ roughness: .8, ...o });
let cache = null;
function mats() {
  if (cache) return cache;
  const grain = (c, x, y, w, h, vert) => { for (let i = 0; i < 26; i++) { c.fillStyle = rnd() < .6 ? `rgba(52,30,14,${.05 + rnd() * .14})` : `rgba(224,176,120,${.04 + rnd() * .1})`; if (vert) c.fillRect(x + rnd() * w, y + rnd() * h * .6, 1 + rnd(), h * (.2 + rnd() * .5)); else c.fillRect(x + rnd() * w * .7, y + rnd() * h, w * (.1 + rnd() * .4), 1 + rnd()); } };
  cache = {
    // 1 satuan tekstur = 1,36 m; 8 papan setinggi 17 cm
    plank: std({ roughness: .7, map: tex(1024, 512, (c, w, h) => { const b = h / 8, cs = ["#80644a", "#7b6047", "#85694e", "#7d6249"]; for (let r = 0; r < 8; r++) { let x = -rnd() * 300; while (x < w) { const l = 1100 + rnd() * 700; c.fillStyle = cs[Math.floor(rnd() * 4)]; c.fillRect(x, r * b, l, b); grain(c, x, r * b, l, b, false); c.fillStyle = "rgba(30,16,8,.3)"; c.fillRect(x + l - 2, r * b, 2, b); x += l; } c.fillStyle = "rgba(28,15,8,.8)"; c.fillRect(0, r * b, w, 4); c.fillStyle = "rgba(235,190,140,.25)"; c.fillRect(0, r * b + 4, w, 2); } }) }),
    slat: std({ roughness: .7, map: tex(256, 512, (c, w, h) => { c.fillStyle = "#a3825f"; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) grain(c, i * w / 8, 0, w / 8, h, true); }) }),
    slatBack: std({ color: 0x57432f }),
    white: std({ color: 0xe9ebef, roughness: .85 }), joint: std({ color: 0x8d9096 }), grey: std({ color: 0x62635c, roughness: .75 }), greyL: std({ color: 0x8b8c86, roughness: .75 }), soffit: std({ color: 0xc9c9c4 }),
    black: std({ color: 0x141518, roughness: .4, metalness: .4 }), door: std({ roughness: .55, map: tex(256, 512, (c, w, h) => { c.fillStyle = "#8f6540"; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) grain(c, i * w / 6, 0, w / 6, h, true); }) }),
    conc: std({ color: 0xcfcdc6, roughness: .9 }), side: std({ color: 0xc6cad2, roughness: .85 }), lamp: std({ color: 0x000000, emissive: 0xffdfa8, emissiveIntensity: 3 }),
    glass: (() => { const mk = (glow) => tex(1024, 768, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); if (glow) { g.addColorStop(0, "#b98a4c"); g.addColorStop(.5, "#8a6030"); g.addColorStop(1, "#4a3018"); } else { g.addColorStop(0, "#c9b48e"); g.addColorStop(1, "#8d7250"); } c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (!glow) { c.fillStyle = "rgba(70,45,25,.6)"; c.fillRect(w * .4, h * .3, w * .16, h * .7); c.fillStyle = "rgba(240,232,214,.85)"; c.fillRect(w * .6, h * .32, w * .07, h * .22); } else { c.fillStyle = "#fff0cc"; [[.45, .1], [.55, .1], [.65, .1]].forEach(([x, y]) => { c.beginPath(); c.arc(x * w, y * h, 9, 0, 7); c.fill(); }); }
      [[0, .33], [.7, 1]].forEach(([a, b]) => { for (let x = a * w; x < b * w; x += 3) { const s = .5 + .5 * Math.sin(x * .16 + Math.sin(x * .031) * 2); const v = glow ? [96 + 66 * s, 78 + 56 * s, 52 + 40 * s] : [214 + 38 * s, 212 + 38 * s, 204 + 38 * s]; c.fillStyle = `rgb(${v.map(Math.round)})`; c.fillRect(x, 0, 3.5, h); } }); }, false); return new THREE.MeshPhysicalMaterial({ map: mk(false), emissive: 0xffffff, emissiveMap: mk(true), emissiveIntensity: .75, roughness: .25, clearcoat: .6, clearcoatRoughness: .06 }); })(),
  };
  return cache;
}

// Penampung segitiga: digabung jadi satu mesh per material, dan dipotong di ketinggian split (agar bagian atap bisa terangkat terpisah).
class Bag {
  constructor(split) { this.split = split; this.b = new Map(); }
  tri(m, a, b, c, uv) { const hi = this.split != null && (a[1] + b[1] + c[1]) / 3 > this.split, k = m.uuid + hi; if (!this.b.has(k)) this.b.set(k, { m, hi, p: [], u: [] }); const q = this.b.get(k); [a, b, c].forEach((v, i) => { q.p.push(...v); q.u.push(...uv[i]); }); }
  // prisma: poligon cembung (xy, berlawanan jarum jam) ditebalkan z0..z1
  poly(m, pts, z0, z1, uvw) {
    if (this.split != null) { const ys = pts.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys); if (lo < this.split - .001 && hi > this.split + .001) { const cut = (keepLow) => { const o = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], ip = keepLow ? p[1] <= this.split : p[1] >= this.split, iq = keepLow ? q[1] <= this.split : q[1] >= this.split; if (ip) o.push(p); if (ip !== iq) { const t = (this.split - p[1]) / (q[1] - p[1]); o.push([p[0] + (q[0] - p[0]) * t, this.split]); } }); return o; }; this.poly(m, cut(true), z0, z1, uvw); this.poly(m, cut(false), z0, z1, uvw); return; } }
    let ar = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; ar += p[0] * q[1] - q[0] * p[1]; }); if (Math.abs(ar) < 1e-5) return; if (ar < 0) pts = pts.slice().reverse();
    const S = .735, U = uvw || ((x, y, z) => [(x + z) * S, y * S]);
    for (let i = 1; i < pts.length - 1; i++) { const t = [pts[0], pts[i], pts[i + 1]]; const f = t.map((p) => [p[0], p[1], z1]), k = [t[0], t[2], t[1]].map((p) => [p[0], p[1], z0]); this.tri(m, ...f, f.map((v) => U(...v))); this.tri(m, ...k, k.map((v) => U(...v))); }
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], a = [p[0], p[1], z0], b = [q[0], q[1], z0], c = [q[0], q[1], z1], d = [p[0], p[1], z1]; this.tri(m, a, c, d, [a, c, d].map((v) => U(...v))); this.tri(m, a, b, c, [a, b, c].map((v) => U(...v))); });
  }
  box(m, x0, x1, y0, y1, z0, z1, uvw) { if (x1 - x0 < .001 || y1 - y0 < .001) return; this.poly(m, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, uvw); }
  flush(g) { this.b.forEach((q) => { const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(q.p, 3)); e.setAttribute("uv", new THREE.Float32BufferAttribute(q.u, 2)); e.computeVertexNormals(); const h = new THREE.Mesh(e, q.m); h.castShadow = h.receiveShadow = true; if (q.hi) h.name = "ceil2"; g.add(h); }); }
}

/** Fasad satu rumah pada x 0..W. o: W, gh (tinggi lantai bawah), fl (lantai balkon), gt (atas kaca), eave, apex, zG/zU (muka lantai bawah/atas), win, door, gl (awal kaca), mirror, solo, split */
export function arnicaUnit(o) {
  const g = new THREE.Group(), M = mats(), B = new Bag(o.split), { W, gh, fl, gt, eave, apex, zG, zU } = o, s = gh / 3;
  // cermin dikerjakan di koordinat supaya arah permukaan tetap benar
  const X = o.mirror ? (x) => W - x : (x) => x; const bx = (m, x0, x1, y0, y1, z0, z1, u) => { const a = X(x0), b = X(x1); B.box(m, Math.min(a, b), Math.max(a, b), y0, y1, z0, z1, u); }, py = (m, pts, z0, z1, u) => B.poly(m, pts.map(([x, y]) => [X(x), y]), z0, z1, u);
  const roofY = (x) => apex - Math.abs(x - W / 2) * (apex - eave) / (W / 2), [wx0, wx1] = o.win, [dx0, dx1] = o.door, wy0 = o.winY ? o.winY[0] : .28 * s, wy1 = o.winY ? o.winY[1] : 2.4 * s, gx = o.gl, zp = zG + .07, dz0 = dx0 - .32;
  const glassAt = (x0, x1, y0, y1, z) => bx(M.glass, x0, x1, y0, y1, z - .02, z + .014, (x, y) => { const t = (X(x) - x0) / (x1 - x0); return [t, (y - y0) / (y1 - y0)]; });
  // ---- lantai bawah: papan kayu mendatar + jendela tinggi berbingkai abu ----
  bx(M.plank, 0, wx0, 0, gh, zG, zp); bx(M.plank, wx1, dz0, 0, gh, zG, zp); bx(M.plank, wx0, wx1, 0, wy0, zG, zp); bx(M.plank, wx0, wx1, wy1, gh, zG, zp); bx(M.greyL, 0, dz0, 0, .09, zG, zp + .03);
  const f = .13, fz = zp + .16; bx(M.grey, wx0 - f, wx0, wy0 - f, wy1 + f, zG, fz); bx(M.grey, wx1, wx1 + f, wy0 - f, wy1 + f, zG, fz); bx(M.grey, wx0, wx1, wy1, wy1 + f, zG, fz); bx(M.grey, wx0, wx1, wy0 - f, wy0, zG, fz);
  const pane = (x0, x1, y0, y1, z, n, clear) => { if (!clear) glassAt(x0, x1, y0, y1, z); const k = .055; bx(M.black, x0, x1, y1 - k, y1, z, z + .05); bx(M.black, x0, x1, y0, y0 + k, z, z + .05); for (let i = 0; i <= n; i++) { const c = x0 + (x1 - x0) * i / n, a = Math.max(x0, c - k * (i && i < n ? .8 : 0) - (i === n ? k : 0)); bx(M.black, a, Math.min(x1, c + k * (i && i < n ? .8 : i ? 0 : 1)), y0, y1, z, z + .06); } };
  pane(wx0, wx1, wy0, wy1, zG + .06, 2);
  // ---- ceruk pintu: dinding putih, pintu kayu, kanopi tipis, undakan, kolom abu di batas rumah ----
  const dh = 2.2 * s, cw = .2; bx(M.white, dz0, dx0, 0, gh, zG, zG + .05); bx(M.white, dx1, W - cw, 0, gh, zG, zG + .05); bx(M.white, dx0, dx1, dh, gh, zG, zG + .05); bx(M.door, dx0, dx1, .12, dh, zG - .01, zG + .03, (x, y) => [x / 1.0, y / 2.2]); bx(M.white, dz0, dz0 + .1, 0, dh + .3, zG, zp + .12);
  [[dx0 - .06, dx0], [dx1, dx1 + .06]].forEach(([a, b]) => bx(M.grey, a, b, .12, dh + .06, zG, zG + .08)); bx(M.grey, dx0, dx1, dh, dh + .06, zG, zG + .08); bx(M.black, dx0 + .07, dx0 + .1, .95 * s, 1.35 * s, zG + .03, zG + .08);
  bx(M.greyL, dz0 - .12, W, dh + .3, dh + .4, zG, zG + 1.15); bx(M.white, dz0 - .1, W, dh + .29, dh + .3, zG + .02, zG + 1.13); bx(M.lamp, (dx0 + dx1) / 2 - .06, (dx0 + dx1) / 2 + .06, dh + .28, dh + .29, zG + .5, zG + .62);
  bx(M.conc, dz0, W, 0, .12, zG, zG + 1.15); bx(M.grey, W - cw, W, 0, gh, zG - .02, Math.max(zU + .5, zG + 1.0));
  // ---- lantai atas menjorok: badan bawah (plafon teras), panel putih bernat ----
  bx(M.soffit, 0, W, gh - .03, gh, zG, zU); const e = .0, zf = zU + .03, slope = (a, b) => (a < W / 2 && b > W / 2 ? [[a, roofY(a)], [W / 2, apex], [b, roofY(b)]] : [[a, roofY(a)], [b, roofY(b)]]);
  const panel = (m, a, b, y0, z0, z1, u) => py(m, [[a, y0], [b, y0], ...slope(a, b).reverse()], z0, z1, u);
  panel(M.white, e, gx, gh, zU, zf); bx(M.white, gx, W, gh, fl, zU, zf); const u1 = eave - gh, J = .018, zj = zf + .004, jx = gx * .5;
  bx(M.joint, jx - J / 2, jx + J / 2, gh + u1 * .8, roofY(jx), zf, zj); bx(M.joint, 0, jx, gh + u1 * .8, gh + u1 * .8 + J, zf, zj); bx(M.joint, jx, gx, gh + u1 * .55, gh + u1 * .55 + J, zf, zj); bx(M.joint, jx * 1.02, jx * 1.02 + J, gh + u1 * .24, gh + u1 * .8, zf, zj); bx(M.joint, 0, gx, gh + u1 * .24, gh + u1 * .24 + J, zf, zj); bx(M.joint, gx * .27, gx * .27 + J, gh, gh + u1 * .24, zf, zj); bx(M.joint, gx * .74, gx * .74 + J, gh + u1 * .55, roofY(gx * .74), zf, zj);
  // ---- bilah kayu vertikal di pelana ----
  const ct = gt + .26 * s; panel(M.slatBack, gx, W, ct - .05, zU, zf); const n = Math.round((W - .1 - gx) / .1), dw = (W - .1 - gx) / n; for (let i = 0; i < n; i++) { const a = gx + (i + .12) * dw, b = gx + (i + .88) * dw, r = rnd(); panel(M.slat, a, b, ct - .05, zf, zf + .045, (x, y) => [x * 1.1 + r, y * .28 + r]); }
  // ---- kaca geser 4 panel, kanopi, balkon + pagar ----
  pane(gx, W - .1, fl, gt, zU + .0, 4, o.clear); bx(M.white, gx, W - .1, gt, ct, zU, zf);
  const cx0 = gx - .16, cz = zU + .85; py(M.grey, [[cx0, gt + .04], [W, gt + .04], [W, ct], [cx0, ct]], zU, cz); bx(M.soffit, cx0 + .06, W, gt + .03, gt + .045, zU, cz - .06); [.3, .75].forEach((t) => { const c = gx + (W - gx) * t; bx(M.lamp, c - .05, c + .05, gt + .02, gt + .032, zU + .4, zU + .5); });
  const bz = zU + 1.08, by = o.lip == null ? fl + .08 : fl + o.lip, y0 = gh - .16 * s; bx(M.grey, cx0, W, y0, Math.min(by, fl), zU, bz); if (by > fl) { bx(M.grey, cx0, W, fl, by, bz - .12, bz); bx(M.grey, cx0, cx0 + .12, fl, by, zU, bz - .12); }
  const rt = by + .98; const bar = .018, m = Math.round((W - cx0) / .115); for (let i = 0; i <= m; i++) { const c = Math.min(W - bar, cx0 + .05 + i * (W - cx0 - .05) / m); bx(M.black, c - bar / 2, c + bar / 2, by, rt, bz - .07, bz - .07 + bar); } for (let i = 1; i < 9; i++) { const z = zU + i * (bz - .07 - zU) / 9; bx(M.black, cx0 + .05, cx0 + .05 + bar, by, rt, z, z + bar); if (o.solo) bx(M.black, W - .05, W - .05 + bar, by, rt, z, z + bar); }
  bx(M.black, cx0 + .03, W, rt, rt + .04, bz - .09, bz - .04); bx(M.black, cx0 + .03, cx0 + .08, rt, rt + .04, zU, bz - .05); bx(M.black, cx0 + .04, W, by + .07, by + .095, bz - .075, bz - .05); if (o.solo) bx(M.black, W - .06, W - .01, rt, rt + .04, zU, bz - .05);
  // ---- bingkai abu tebal berbentuk rumah ----
  const t = .17, zr = zU + .2, k = t * Math.hypot(apex - eave, W / 2) / (W / 2); bx(M.grey, 0, t, gh, roofY(t) - .02, zU, zr); bx(M.grey, W - t * (o.solo ? 1 : .62), W, gh, roofY(W - t * .62) - .02, zU, zr); bx(M.grey, 0, cx0, gh - .02, gh + t * .85, zU, zr);
  py(M.grey, [[0, eave - k], [W / 2, apex - k], [W / 2, apex], [0, eave]], zU, zr + .02); py(M.grey, [[W / 2, apex - k], [W, eave - k], [W, eave], [W / 2, apex]], zU, zr + .02);
  B.flush(g); return g;
}

/** Celah antar pasangan rumah: pilaster putih tinggi + dinding ceruk abu muda dengan jendela hitam sempit. */
export function arnicaRecess(o) {
  const g = new THREE.Group(), M = mats(), B = new Bag(), { pw, rw, gh, h, zG, zU, D } = o, z = zU - .75;
  B.box(M.white, 0, pw, 0, h, -D, zU + .55); if (rw) { B.box(M.side, pw, pw + rw, gh, h - .35, -D, z); B.box(M.plank, pw, pw + rw, 0, gh, -D, Math.min(zG, z)); const c = pw + rw * .55, a = gh + 1.5, b = gh + 4.2, w = .24;
    B.box(M.black, c - w - .05, c + w + .05, a - .05, b + .05, z, z + .05); B.box(M.glass, c - w, c + w, a, b, z + .04, z + .06, (x, y) => [.36 + (x - c + w) / (2 * w) * .25, (y - a) / (b - a)]); }
  B.flush(g); return g;
}

/** Pohon peneduh ramping berdaun lebat (daun = instanced, satu draw call). */
export function leafTree(g, x, z, h = 5, r = 1.3, col = 0x6fa03c, n = 700, leaf = .1) {
  const t = new THREE.Group(), bark = std({ color: 0x75624e, roughness: 1 }), rod = (a, b, r0, r1) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 7), bark); m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); m.castShadow = true; t.add(m); };
  rod([0, 0, 0], [.05, h * .55, 0], .06 * h / 5, .04 * h / 5); rod([.05, h * .55, 0], [0, h * .93, .05], .04 * h / 5, .012); const tips = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, y = h * (.45 + i * .05), l = r * (.95 - i * .06), e = [Math.cos(a) * l, y + h * .13, Math.sin(a) * l]; rod([.04, y, 0], e, .02 * h / 5, .006); tips.push(e); } tips.push([0, h * .95, 0]);
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.5, .45, 0, 1); s.quadraticCurveTo(-.5, .45, 0, 0); const im = new THREE.InstancedMesh(new THREE.ShapeGeometry(s, 3), std({ color: 0xffffff, side: THREE.DoubleSide, roughness: .75 }), n), o = new THREE.Object3D(), c = new THREE.Color(), b = new THREE.Color(col);
  for (let i = 0; i < n; i++) { const p = tips[i % tips.length], q = r * .62, k = Math.cbrt(rnd()), a = rnd() * 6.28, v = Math.acos(rnd() * 2 - 1); o.position.set(p[0] + Math.sin(v) * Math.cos(a) * q * k, p[1] + Math.cos(v) * q * .7 * k, p[2] + Math.sin(v) * Math.sin(a) * q * k); o.rotation.set(rnd() * 3, rnd() * 6.28, rnd() * 3); const z2 = r * leaf * (1 + rnd() * .8); o.scale.set(z2, z2 * 1.3, z2); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.copy(b).multiplyScalar(.65 + rnd() * .65)); }
  im.castShadow = true; t.add(im); t.position.set(x, 0, z); g.add(t); return t;
}
/** Semak rimbun + bunga kecil. */
export function shrub(g, x, z, r = .4, col = 0x4c7a34, flower = 0, n = 150) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.45, .5, 0, 1); s.quadraticCurveTo(-.45, .5, 0, 0); const im = new THREE.InstancedMesh(new THREE.ShapeGeometry(s, 3), std({ color: 0xffffff, side: THREE.DoubleSide }), n), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const a = rnd() * 6.28, v = Math.acos(rnd()), k = .55 + rnd() * .45, fw = flower && i % 5 === 0; o.position.set(Math.sin(v) * Math.cos(a) * r * k, Math.cos(v) * r * 1.1 * k + .03, Math.sin(v) * Math.sin(a) * r * k); o.rotation.set(rnd() * 1.6 - .8, a, rnd() * 1.6 - .8); const z2 = r * (fw ? .22 : .34 + rnd() * .22); o.scale.set(z2, z2, z2); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(fw ? flower : col).multiplyScalar(.7 + rnd() * .6)); }
  im.castShadow = true; im.position.set(x, .04, z); g.add(im);
}
