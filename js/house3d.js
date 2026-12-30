// Model 3D prosedural (Three.js, dimuat lokal dari js/vendor). Dipanggil dari app.js lewat
// url "builtin:<nama>" di js/models.js. Setiap model = fungsi yang mengembalikan THREE.Group.
import { pad } from "./stik.js";
import * as THREE from "./vendor/three.module.js";
import { onSuasana, lampuAdegan, nightSky, senjaSky } from "./suasana.js";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { EXTRA_MODELS, environment, motor } from "./house3d-more.js";
import { FASUM_MODELS } from "./fasum.js";
import { arnicaUnit, arnicaRecess, arnicaBack, arnicaCorner, leafTree, shrub } from "./arnica-facade.js";
import { gerakan } from "./flamingo.js";
import { buildBianca } from "./bianca.js";
import { buildNewGwen, cornerGarden } from "./newgwen.js";
import { MONTANA_MODELS } from "./montana.js";
import { T1_MODELS } from "./tahap1.js";
import { buildRuko } from "./ruko.js";

export function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---------- ARNICA: dibuat mengikuti render resmi (proporsi diukur dari foto) ----------
// Satuan gambar: 1 = lebar satu rumah (W = 6 m). Pola deretan di foto: [pilaster][dinding dalam][A][B]
// dan diulang; B = cermin A, A+B berbagi balkon, kaca, dan kanopi satu bentang.
const W = 6, G = .6, H1 = .91, RISE = .5, T = H1 + RISE;     // G: tinggi lantai bawah, H1: tinggi dinding atas
const D = 7.2;                                                  // dalam lantai atas; bagian belakang (kamar menjorok, dapur, kolam/taman) ada di arnicaBack

export function drawMirrored(c, w, mirror) { if (mirror) { c.translate(w, 0); c.scale(-1, 1); } }

export function litMat(pair) {
  return new THREE.MeshStandardMaterial({ map: pair[0], emissive: 0xffffff, emissiveMap: pair[1], emissiveIntensity: .9, roughness: .85 });
}
export function box(w, h, d, mat, x, y, z, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; return m;
}

export function buildArnica(opts = {}) {
  const g = new THREE.Group();
  const gh = G * W, h1 = H1 * W, rise = RISE * W, topH = T * W;       // meter
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xf7f3e8, roughness: .9 });
  const roofTex = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = "#313a4b"; c.fillRect(0, 0, w, h); c.strokeStyle = "#252c3a"; c.lineWidth = 2;
    for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  });
  roofTex.wrapS = roofTex.wrapT = THREE.RepeatWrapping; roofTex.repeat.set(5, 4);
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, roughness: .55 });

  const shape = new THREE.Shape();
  [[0, 3.3], [W, 3.3], [W, h1], [W / 2, topH], [0, h1]].forEach(([x, y], i) => i ? shape.lineTo(x, y) : shape.moveTo(x, y));
  const prismGeo = new THREE.ExtrudeGeometry(shape, { depth: D, bevelEnabled: false });
  const slopeLen = Math.hypot(W / 2, rise) + .25;

  const ZG = -.75;                                                                   // muka lantai bawah mundur: lantai atas menjorok 75 cm
  function unit(x0, mirror, solo) {
    const u = new THREE.Group(); u.position.x = x0;
    const prism = new THREE.Mesh(prismGeo, sideMat); prism.position.set(0, gh, -D); prism.castShadow = prism.receiveShadow = true; u.add(prism);
    u.add(arnicaUnit({ W, gh, fl: gh + .5, gt: gh + 3.05, eave: gh + h1, apex: gh + topH, zG: ZG, zU: 0, win: [.8, 2.2], door: [4.25, 5.2], gl: 2.62, mirror, solo }));
    [-1, 1].forEach((s) => {
      const r = box(slopeLen, .14, D + .1, roofMat, W / 2 + s * (W / 4), gh + h1 + rise / 2 + .06, -D / 2 - .02);
      r.rotation.z = -s * Math.atan2(rise, W / 2); u.add(r);
    });
    return u;
  }
const yard = (x, mirror, kind) => { const y = arnicaBack({ W, D, gh, fl: gh + .5, h1, zG: ZG, zK: -5.2, zB: -8.4, zE: -11.8, mirror, kind }); y.position.x = x; return y; };
  if (opts.house) { g.add(unit(0, false, !!opts.hook), yard(0, false, opts.kind || "garden")); if (opts.hook) g.add(arnicaCorner({ W, gh, h1, D, zG: ZG })); return g; }      // satu rumah saja, untuk js/kawasan.js
  function pair(x0, kind) { const p = new THREE.Group(); p.position.x = x0; p.add(unit(0, false), unit(W, true), yard(0, false, kind), yard(W, true, kind)); return p; }
  const spacer = (x0, end) => { const q = arnicaRecess({ pw: .12 * W, rw: end ? 0 : .3 * W, gh, h: gh + h1 + .2, zG: ZG, zU: 0, D }); q.position.x = x0; return q; };   // pilaster putih + dinding ceruk berjendela sempit
  const spW = .42 * W, blockW = spW + 2 * W;
  const hook = !!opts.hook;
  let total = hook ? blockW + spW + W : 2 * blockW + .12 * W;
  const row = new THREE.Group();
  for (let k = 0; k < (hook ? 1 : 2); k++) {
    row.add(spacer(k * blockW));
    row.add(pair(k * blockW + spW, k ? "garden" : "pool"));                            // pasangan kiri: kolam renang, pasangan kanan: taman
  }
  if (hook) { row.add(spacer(blockW)); row.add(unit(blockW + spW, false, true), yard(blockW + spW, false, "garden")); }
  if (!hook) row.add(spacer(2 * blockW, true));                        // pilaster penutup kanan
  if (hook) { const c = arnicaCorner({ W, gh, h1, D, zG: ZG }); c.position.x = blockW + spW; row.add(c); }                  // unit sudut: jendela samping menghadap taman
  row.position.x = -total / 2;
  g.add(row);

  // lingkungan
  const mk = (c, r = 1) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const gx = -total / 2;
  const arPal = [[0x181a20, 4.6, 1.45], [0xd9b13f, 3.9, 1.3], [0xc9ced6, 4.6, 1.4], [0x1c1e22, 4.8, 1.5]];
  // taman depan seperti foto: rumput berbibir beton putih dibelah jalan setapak, semak berbunga di kaki kolom, pohon ramping dekat jalan
  const garden = (gg, dx, gw, z0, z1) => {
    const conc = mk(0xd6d5cf, .9), lawn = mk(0x6d9a42), a = .55, two = gw > 3.6, wd = two ? (gw - .7) / 2 : gw - .9;
    (two ? [-1, 1] : [0]).forEach((s) => { const cx = dx + s * (wd / 2 + .35), len = z1 - a - .05, cz = a + len / 2; gg.add(box(wd, .2, len, conc, cx, .1, cz, false)); gg.add(box(wd - .24, .06, len - .24, lawn, cx, .2, cz, false));
      const fl = [0xd96aa0, 0xf1efe8, 0xc9487a, 0xe9a13a]; for (let i = 0; i < 5; i++) shrub(gg, cx - wd / 2 + .35 + i * (wd - .7) / 4, a + .45 + (i % 2) * .4, .3 + (i % 3) * .08, i % 2 ? 0x4c7a34 : 0x5f8f3a, i % 2 ? fl[(i + (s > 0 ? 1 : 0)) % 4] : 0); shrub(gg, cx - (s || 1) * (wd / 2 - .4), a + .4, .55, 0x3f6b30); });
    leafTree(gg, dx + (two ? .35 + wd * .72 : 0), z1 - .9, 4.7, 1.0, 0x86b244);
  };
  const bayXs = [], doorXs = [];                                                     // mobil di depan jendela/dinding kayu, taman di depan pasangan pintu
  for (let k = 0; k < (hook ? 1 : 2); k++) {
    const px = gx + k * blockW + spW;
    bayXs.push(px + .25 * W, px + 1.75 * W);
    doorXs.push({ x: px + W, w: .8 * W, garden });
  }
  if (hook) { const ux = gx + blockW + spW; bayXs.push(ux + .27 * W); doorXs.push({ x: ux + .75 * W, w: .5 * W - .2, garden }); }
  environment(g, { x0: gx, x1: gx + total, doors: doorXs, bays: bayXs.map((bx, i) => ({ x: bx, car: arPal[i % arPal.length] })), flowers: false, bg: null });
  g.add(motor(bayXs[1] - 1.3, 2.1, 0xc0262d, .35));
  // orang
  const person = (x, z, shirt, h = 1.75, pants = 0x2a2d3a) => {
    const p = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.13, .11, h * .5, 8), mk(pants)); leg.position.y = h * .25; p.add(leg);
    const tor = new THREE.Mesh(new THREE.CylinderGeometry(.19, .16, h * .32, 10), mk(shirt)); tor.position.y = h * .66; p.add(tor);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 10), mk(0xd9a98a)); hd.position.y = h * .9; p.add(hd);
    p.traverse((o) => { o.castShadow = true; }); p.position.set(x, 0, z); return p;
  };
  g.add(person(gx + 17.4, 2.7, 0x8c93a8), person(gx + 18.2, 2.5, 0x9a9aa6, 1.65, 0x4a5568),
        person(gx + 8.5, 2.5, 0xf1f1f1), person(gx + 9.7, 2.7, 0xd96b8c, 1.2, 0x555b6e));

  if (hook) cornerGarden(g, gx + total, -11.8); else leafTree(g, gx + total + 2.2, 3.4, 6.5, 1.8, 0x7aa83e, 700);
  const back = new THREE.Group(); back.name = "latar"; g.add(back);
  for (let k = 0; k < 13; k++) leafTree(back, -42 + k * 7 + (k % 2) * 1.5, -22 - (k % 3) * 4, 13 + (k % 4) * 2, 5.8, k % 3 ? 0x456f2f : 0x54803a, 2400, .085);      // pepohonan latar
  return g;
}

const MODELS = () => ({ arnica: { build: buildArnica, target: [0, 5.5, 0], pos: [-10, 3.2, 40], rich: true },
  "arnica-hook": { build: () => buildArnica({ hook: true }), target: [3, 5, 0], pos: [26, 4, 36], rich: true }, ...EXTRA_MODELS, ...MONTANA_MODELS, ...T1_MODELS, ...FASUM_MODELS,
  ruko: { build: () => buildRuko(), target: [0, 4.4, 0], pos: [-4.5, 2.2, 23], rich: true },
  newgwen: { build: () => buildNewGwen(), target: [0, 3.2, 0], pos: [-9, 3, 29], rich: true }, "newgwen-hook": { build: () => buildNewGwen({ hook: true }), target: [7.5, 3.0, 0], pos: [23, 3, 23], rich: true },
  bianca: { build: () => buildBianca(), target: [0, 4.6, 0], pos: [-15, 3.4, 33], rich: true }, "bianca-deluxe": { build: () => buildBianca({ deluxe: true }), target: [0, 4.6, 0], pos: [-15, 3.4, 33], rich: true }, "bianca-hook": { build: () => buildBianca({ hook: true, deluxe: true }), target: [-3, 4.4, 0], pos: [-26, 3.6, 28], rich: true } });      // fungsi: modul saling impor, jadi dibaca saat dipakai

export function has(name) { return !!MODELS()[name]; }

export function mount(el, name) {
  const def = MODELS()[name];
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(def.sky || 0x9bbbd8);
  if (def.rich) scene.background = canvasTex(16, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#4f8fd0"); q.addColorStop(.55, "#a9cdea"); q.addColorStop(.8, "#f3e6d3"); c.fillStyle = q; c.fillRect(0, 0, w, h); });   // langit sore
  scene.add(new THREE.HemisphereLight(0xeaf3ff, def.rich ? 0xa09882 : 0x8aa070, 1.6));
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.4);
  sun.position.set(22, 30, 36); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 30, bottom: -30, near: 1, far: 120 });
  scene.add(sun);
  scene.add(def.build());

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  if (def.rich) { const bl = new THREE.DirectionalLight(0xfff3e2, 2.1); bl.position.set(-12, 22, -30); scene.add(bl); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; sun.shadow.bias = -.0005; sun.shadow.normalBias = .04; Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 18, bottom: -16 }); }
  // malam: cahaya bulan + tiga lampu teras hangat di depan bangunan
  const dayBg = scene.background, expo = renderer.toneMappingExposure, lampu = lampuAdegan(scene, { hemi: [.3, 0x9fb2e0], sun: [.16, 0x9db4ff], point: [1.6, 0xffcf8c] }), teras = [-8, 0, 8].map((x) => { const l = new THREE.PointLight(0xffcf8c, 26, 15, 2); l.position.set(x, 3.4, 4.6); l.visible = false; scene.add(l); return l; }); let nightBg = null, senjaBg = null;
  const offSuasana = onSuasana((n, m) => { const s = m === "senja"; lampu(n, m); teras.forEach((l) => { l.visible = n || s; if (s) l.intensity = 13; }); sun.position.set(...(s ? [-34, 17, 34] : [22, 30, 36])); renderer.shadowMap.needsUpdate = true; if (n && !nightBg) nightBg = nightSky(false); if (s && !senjaBg) senjaBg = senjaSky(); scene.background = n ? nightBg : s ? senjaBg : dayBg; renderer.toneMappingExposure = n ? 1.25 : expo; });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:none";

  const camera = new THREE.PerspectiveCamera(34, 1, .1, 300);
  const t = new THREE.Vector3(...def.target);
  camera.position.set(...def.pos);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(t);
  controls.enableDamping = true;
  controls.autoRotate = false;
  controls.maxPolarAngle = Math.PI / 2 - .03;
  controls.minDistance = 8; controls.maxDistance = 130;
  controls.addEventListener("start", () => { controls.autoRotate = false; });

  const resize = () => {
    const w = el.clientWidth || 1, h = el.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; if (def.wide) camera.fov = Math.min(82, 2 * Math.atan(Math.tan(17 * Math.PI / 180) * Math.max(1, def.wide / camera.aspect)) * 180 / Math.PI);      // layar tegak (HP): sudut dilebarkan supaya fasum tidak terpotong
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  let raf = 0; const latar = scene.getObjectByName("latar");
  const sf = new THREE.Spherical(), of = new THREE.Vector3();
  const gerak = gerakan(scene), loop = () => { raf = requestAnimationFrame(loop); gerak(performance.now() / 1000); if (pad.rx || pad.ry || pad.gas || pad.rem) { sf.setFromVector3(of.copy(camera.position).sub(controls.target)); sf.theta -= pad.rx * .03; sf.phi = Math.max(.15, Math.min(controls.maxPolarAngle, sf.phi - pad.ry * .02)); sf.radius = Math.max(controls.minDistance, Math.min(controls.maxDistance, sf.radius * Math.exp((pad.rem - pad.gas) * .02))); camera.position.setFromSpherical(sf).add(controls.target); } controls.update(); if (latar) latar.visible = camera.position.z > -9;   // pohon latar disembunyikan saat dilihat dari belakang
    renderer.render(scene, camera); };
  loop();

  return function dispose() {
    offSuasana();
    cancelAnimationFrame(raf); ro.disconnect(); controls.dispose();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
    });
    renderer.dispose(); renderer.domElement.remove();
  };
}
