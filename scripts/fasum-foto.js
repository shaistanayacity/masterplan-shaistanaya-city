// Mengambil gambar fasilitas langsung dari tur 3D untuk kartu di masterplan (assets/fasum/<id>.webp), supaya selalu sama dengan turnya.
// Pakai: jalankan "python3 -m http.server 8765" di akar repo, lalu: node scripts/fasum-foto.js <folder hasil png> ; ubah ke webp dengan ffmpeg.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
// [x, y] = posisi peta, h = tinggi kamera (m), l = arah pandang [x, y, tinggi]
const SUDUT = {
  masjid: { p: [738, 1238], h: 2.8, l: [749, 1150, 3.6], fov: 58 }, lapangan: { p: [503.8, 1754], h: 2.8, l: [504, 1722, 1.2], fov: 62 },
  gym: { p: [900, 786], h: 2.2, l: [934, 764, 1.5], fov: 60 }, playground: { p: [900, 1462], h: 2.2, l: [934, 1483, 1.5], fov: 60 },
  "gerbang-sierra": { p: [878, 757], h: 2.6, l: [822, 782, 3.0], fov: 62 }, "gerbang-montana": { p: [890, 1448], h: 2.8, l: [822, 1478, 3.2], fov: 62 }, "gerbang-utama": { p: [930, 382], h: 3.6, l: [896, 470, 3.0], fov: 60 },
};
(async () => {
  const out = process.argv[2] || "."; const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 570 } }); fs.mkdirSync(out, { recursive: true });
  await p.route("**/js/online-setelan.js", (r) => r.fulfill({ contentType: "text/javascript", body: 'export const ONLINE = { url: "", kunci: "" };' }));
  await p.route("**/js/kawasan-view.js", (r) => r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(path.join(__dirname, "../js/kawasan-view.js"), "utf8").replace("return { online, places", "return window.K = { langit: (x, z) => { film.on = true; film.x = x; film.z = z; dekatkan(x, z, 60); shadow(true); lod.forEach(([q]) => { q.visible = true; }); }, online, places") }));
  await p.goto("http://localhost:8765/index.html#tur"); for (let i = 0; i < 300 && !(await p.evaluate(() => !!window.K)); i++) await new Promise((r) => setTimeout(r, 250));
  const hasil = await p.evaluate(async (S) => {
    K.pause(); const c = K.cam, R = K.renderer, o = {}; K.scene.traverse((q) => { if (q.name === "tandaPintu") q.visible = false; }); R.setPixelRatio(1); R.setSize(1920, 1140, false); c.aspect = 960 / 570;
    for (const [k, s] of Object.entries(S)) { const P = ([x, y]) => [x / 4 - 180, y / 4 - 290], a = P(s.p), l = P(s.l); K.langit(l[0], l[1]); c.rotation.order = "YXZ"; c.position.set(a[0], s.h, a[1]); c.fov = s.fov; c.updateProjectionMatrix(); c.lookAt(l[0], s.l[2], l[1]); R.render(K.scene, c); o[k] = R.domElement.toDataURL("image/png"); } return o;
  }, SUDUT);
  for (const [k, d] of Object.entries(hasil)) fs.writeFileSync(path.join(out, k + ".png"), Buffer.from(d.split(",")[1], "base64")); await b.close();
})().catch((e) => { console.log(e.message); process.exit(1); });
