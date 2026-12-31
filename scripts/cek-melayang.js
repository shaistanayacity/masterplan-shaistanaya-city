// Mencari benda melayang di tur 3D: seluruh kawasan dipecah menjadi kotak kecil, lalu dilaporkan setiap gugus yang tidak tersambung ke tanah.
// Pakai: jalankan "python3 -m http.server 8765" di akar repo, lalu: node scripts/cek-melayang.js [ukuran kotak, bawaan 0.22 m]
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), KOTAK = +process.argv[2] || .22;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 480, height: 320 } }); p.setDefaultTimeout(200000);
  await p.route("**/js/online-setelan.js", (r) => r.fulfill({ contentType: "text/javascript", body: 'export const ONLINE = { url: "", kunci: "" };' }));
  await p.route("**/js/kawasan-view.js", (r) => r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(path.join(__dirname, "../js/kawasan-view.js"), "utf8").replace("return { online, ", "return window.K = { dekatkan, lod, world, motor, online, ") }));
  await p.goto("http://localhost:8765/index.html#masjid"); for (let i = 0; i < 400 && !(await p.evaluate(() => !!window.K)); i++) await new Promise((r) => setTimeout(r, 250));
  const hasil = await p.evaluate((S) => {
    K.pause(); K.lod.forEach(([q]) => { q.visible = true; }); K.dekatkan(0, 0, 1e5); K.world.updateMatrixWorld(true); const UB = 40, TEPI = 9, sel = new Map(), nama = [], lewat = { tandaPintu: 1 }; let T = 0;
    const M = K.world.matrixWorld.clone(), W = K.world.matrixWorld.clone(), v = [0, 1, 2].map(() => K.cam.position.clone()), ubin = new Map();
    K.world.traverse((o) => {
      if (!o.isMesh || lewat[o.name]) return; for (let q = o; q; q = q.parent) if (!q.visible) return; const mt = [].concat(o.material)[0]; if (!mt || mt.wireframe || mt.isShaderMaterial || mt.blending === 2 || mt.depthWrite === false || (mt.transparent && !mt.map)) return;
      const g = o.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count, id = nama.push({ n: o.name, w: mt.color ? "#" + mt.color.getHexString() : "", peta: !!mt.map, inst: o.isInstancedMesh ? o.count : 0, tri: n / 3 }) - 1, jml = o.isInstancedMesh ? o.count : 1;
      for (let k = 0; k < jml; k++) { if (o.isInstancedMesh) { o.getMatrixAt(k, M); W.multiplyMatrices(o.matrixWorld, M); } else W.copy(o.matrixWorld);
        for (let t = 0; t < n; t += 3) { for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(P, I ? I.getX(t + j) : t + j).applyMatrix4(W); const [a, c, d] = v; if (Math.max(a.y, c.y, d.y) < .3 || Math.min(a.y, c.y, d.y) > 40) continue; T++;
          const m = Math.max(a.distanceTo(c), c.distanceTo(d), d.distanceTo(a)), q = Math.min(400, Math.ceil(m / (S * .8)) || 1);
          for (let i = 0; i <= q; i++) for (let j = 0; j <= q - i; j++) { const e = i / q, f = j / q, h = 1 - e - f, x = Math.floor((a.x * h + c.x * e + d.x * f) / S), y = Math.floor((a.y * h + c.y * e + d.y * f) / S), z = Math.floor((a.z * h + c.z * e + d.z * f) / S), kk = (x + 4000) * 8388608 + (z + 4000) * 256 + Math.max(0, y); if (!sel.has(kk)) sel.set(kk, id); } } }
    });
    const lihat = new Set(), H = [], dasar = Math.floor(.45 / S), D = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) D.push(x * 8388608 + z * 256 + y);
    for (const k0 of sel.keys()) { if (lihat.has(k0)) continue; lihat.add(k0); const G = [k0]; let tanah = false; for (let i = 0; i < G.length; i++) { const k = G[i]; if ((k & 255) <= dasar) tanah = true; for (const d of D) { const q = k + d; if (sel.has(q) && !lihat.has(q)) { lihat.add(q); G.push(q); } } } if (tanah) continue;
      const B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], asal = {}; G.forEach((k) => { const x = (Math.floor(k / 8388608) - 4000) * S, r = k % 8388608, z = (Math.floor(r / 256) - 4000) * S, y = (r % 256) * S; [x, y, z].forEach((c, i) => { B[i] = Math.min(B[i], c); B[i + 3] = Math.max(B[i + 3], c + S); }); const a = sel.get(k); asal[a] = (asal[a] || 0) + 1; });
      H.push({ sel: G.length, x: +((B[0] + B[3]) / 2).toFixed(1), z: +((B[2] + B[5]) / 2).toFixed(1), y: [+B[1].toFixed(1), +B[4].toFixed(1)], u: [+(B[3] - B[0]).toFixed(1), +(B[5] - B[2]).toFixed(1)], asal: Object.entries(asal).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([i]) => nama[i]) }); }
    return { segitiga: T, kotak: sel.size, H };
  }, KOTAK);
  // gugus yang sama bentuknya (tipe rumah sama) dikelompokkan
  const kel = new Map(); hasil.H.forEach((h) => { const k = h.y.join("-") + "|" + [...h.u].sort().join("x") + "|" + h.asal[0].w + h.asal[0].peta, e = kel.get(k); if (e) e.n++; else kel.set(k, { n: 1, ...h }); });
  console.log("segitiga", hasil.segitiga, "kotak", hasil.kotak, "| gugus melayang", hasil.H.length, "| jenis", kel.size); [...kel.values()].sort((a, b) => b.sel * b.n - a.sel * a.n).forEach((h) => console.log(h.n + "x", "peta", Math.round((h.x + 180) * 4) + "," + Math.round((h.z + 290) * 4), "dunia", h.x, h.z, "tinggi", h.y.join("-"), "ukuran", h.u.join("x"), "sel", h.sel, JSON.stringify(h.asal))); await b.close(); fs.writeFileSync(process.env.HASIL || "/dev/null", JSON.stringify(hasil.H));
})().catch((e) => { console.log("GAGAL", e.message.slice(0, 400)); process.exit(1); });
