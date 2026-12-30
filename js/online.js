// Tur online: semua orang yang membuka tur berada di kawasan yang sama dan saling terlihat. Yang dikirim hanya nomor tamu acak, posisi, dan arah; tidak ada nama, nomor HP, atau data pribadi.
// Hemat kuota: sendirian = tidak mengirim apa pun; makin ramai, makin jarang tiap orang mengirim. Tiap ruang paling banyak MAKS orang, selebihnya masuk ruang berikutnya.
import * as THREE from "./vendor/three.module.js";
import { ONLINE } from "./online-setelan.js";
import { buatKendaraan, iniMobil, KENDARAAN } from "./kemudi.js";
import { ORANG, bentukOrang, bahanOrang } from "./orang.js";
const MAKS = 10, DIAM = 10, HILANG = 26, LANGKAH = [.34, .17, 0, -.17, -.34, -.17, 0, .17], jepit = (v, a, b) => Math.max(a, Math.min(b, v)), beda = (a, b) => { let d = (b - a) % 6.283185; if (d > Math.PI) d -= 6.283185; if (d < -Math.PI) d += 6.283185; return d; };
/** Sambungan siaran; terima(jenis, isi). Menyambung ulang sendiri bila putus. */
function saluran(ruang, terima, siap) {
  let ws = null, ref = 1, tutup = false, coba = 0, jam = 0, denyut = 0, ok = false; const topik = "realtime:tur-" + ruang;
  const kirim = (o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
  function sambung() {
    if (tutup) return; try { ws = new WebSocket(ONLINE.url.replace(/^http/, "ws") + "/realtime/v1/websocket?apikey=" + encodeURIComponent(ONLINE.kunci) + "&vsn=1.0.0"); } catch (e) { return; } const w = ws;
    w.onopen = () => { ref++; kirim({ topic: topik, event: "phx_join", payload: { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, private: false } }, ref: "1", join_ref: "1" }); clearInterval(denyut); denyut = setInterval(() => kirim({ topic: "phoenix", event: "heartbeat", payload: {}, ref: String(++ref) }), 25000); };
    w.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (q) { return; } if (m.topic !== topik) return; if (m.event === "phx_reply" && m.ref === "1") { if (m.payload && m.payload.status === "ok") { ok = true; coba = 0; siap(); } else w.close(); } else if (m.event === "phx_error" || m.event === "phx_close") w.close(); else if (m.event === "broadcast" && m.payload) terima(m.payload.event, m.payload.payload || {}); };
    w.onclose = () => { if (ws !== w) return; ok = false; clearInterval(denyut); if (!tutup && coba < 8) jam = setTimeout(sambung, Math.min(60000, 1500 * 2 ** coba++) * (.7 + Math.random() * .6)); };
  }
  sambung();
  return { siar: (jenis, isi) => { if (ok) kirim({ topic: topik, event: "broadcast", payload: { type: "broadcast", event: jenis, payload: isi }, ref: String(++ref), join_ref: "1" }); return ok; }, tutup: () => { tutup = true; clearTimeout(jam); clearInterval(denyut); if (ws) ws.close(); } };
}
/** saya() -> { x, z, yaw, v, m } dengan m: 0 motor, 1 jalan kaki, 2 tidak terlihat (dari atas, di dalam rumah, atau sambutan). */
export function pasangOnline({ el, scene, cam, env, saya, kabar }) {
  if (!ONLINE.url || !ONLINE.kunci || !window.WebSocket) return null;
  const id = Math.random().toString(36).slice(2, 10), no = 10 + Math.floor(Math.random() * 90), rupa = Math.floor(Math.random() * ORANG.length), teman = new Map(), sentuh = matchMedia("(pointer: coarse)").matches, DEKAT = sentuh ? 5 : 8;
  let ruang = 1, sal = null, tKirim = 0, lalu = null, tDiam = 0, tutup = false, tSembunyi = 0, tPeriksa = 0;
  const pil = document.createElement("button"); pil.type = "button"; pil.className = "kw-online"; pil.hidden = true; pil.innerHTML = "<i></i><span></span><b>Sapa</b>"; pil.setAttribute("aria-label", "Sapa pengunjung lain"); el.appendChild(pil);
  // ---------- rupa pengunjung lain ----------
  const garasi = KENDARAAN.map(() => []);
  const papan = () => { const c = document.createElement("canvas"); c.width = 256; c.height = 72; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); s.renderOrder = 5; return { s, tulis(q, emas) { const x = c.getContext("2d"); x.clearRect(0, 0, 256, 72); x.font = "600 32px 'Hanken Grotesk', system-ui, sans-serif"; const w = Math.min(248, x.measureText(q).width + 44); x.fillStyle = emas ? "#c9a24e" : "rgba(17,18,20,.86)"; x.beginPath(); x.roundRect(128 - w / 2, 8, w, 54, 27); x.fill(); x.fillStyle = emas ? "#111214" : "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(q, 128, 36, 236); t.needsUpdate = true; } }; };
  const motorBaru = (j) => { const g = garasi[j].pop(); if (g) return g; const m = buatKendaraan(KENDARAAN[j]); if (m.lamp) m.root.remove(m.lamp, m.lamp.target); if (env) m.glossy.forEach((q) => { q.envMap = env; q.needsUpdate = true; }); return m; };
  const buat = (i) => { const t = { i, g: new THREE.Group(), motor: null, orang: null, papan: papan(), fase: 0, sapa: 0, x: null }; t.papan.s.position.y = 2.25; t.g.add(t.papan.s); t.g.visible = false; scene.add(t.g); return t; };
  const lepasMotor = (t) => { if (t.motor) { t.g.remove(t.motor.root); garasi[t.j].push(t.motor); t.motor = null; } };
  const buang = (t) => { lepasMotor(t); scene.remove(t.g); t.papan.s.material.map.dispose(); t.papan.s.material.dispose(); teman.delete(t.i); };
  // ---------- jaringan ----------
  const posisi = () => { const s = saya(); return { i: id, n: no, r: rupa, j: Math.max(0, KENDARAAN.indexOf(s.j)), m: s.m, x: +s.x.toFixed(2), z: +s.z.toFixed(2), y: +s.yaw.toFixed(2), v: +s.v.toFixed(1) }; };
  const kirimPosisi = () => { const p = posisi(); if (sal && sal.siar("p", p)) { lalu = p; tKirim = tDiam = 0; } };
  const angka = (v, a, b) => typeof v === "number" && isFinite(v) ? jepit(v, a, b) : null;
  function terima(e, p) {
    if (tutup || typeof p.i !== "string" || !/^[a-z0-9]{4,12}$/.test(p.i) || p.i === id) return;
    if (e === "keluar") { const t = teman.get(p.i); if (t) buang(t); return hitung(); }
    if (e === "sapa") { const t = teman.get(p.i); if (t) { if (t.sapa <= 0) kabar("Tamu " + t.n + " menyapa Anda"); t.sapa = 4; t.papan.tulis("Halo!", true); } return; }
    if (e !== "p" && e !== "masuk") return; const x = angka(p.x, -400, 400), z = angka(p.z, -400, 400), y = angka(p.y, -1e4, 1e4), v = angka(p.v, -3, 12), n = angka(p.n, 0, 999); if (x === null || z === null || y === null || v === null || n === null) return;
    let t = teman.get(p.i); if (!t) { if (teman.size >= 30) return; t = buat(p.i); teman.set(p.i, t); } const m = p.m === 0 || p.m === 1 ? p.m : 2, j = (angka(p.j, 0, KENDARAAN.length - 1) || 0) | 0; if (t.j !== undefined && t.j !== j) lepasMotor(t); t.j = j; t.r = (angka(p.r, 0, ORANG.length - 1) | 0); if (t.n !== (n | 0)) { t.n = n | 0; t.papan.tulis("Tamu " + t.n); }
    if (t.x === null || t.m !== m || Math.hypot(x - t.x, z - t.z) > 25) { t.x = x; t.z = z; t.y = y; } Object.assign(t, { m, tx: x, tz: z, ty: y, v, umur: 0 });
    if (e === "masuk") setTimeout(() => { if (!tutup) kirimPosisi(); }, Math.random() * 900); hitung();
  }
  const hitung = () => { const n = teman.size; pil.hidden = !n; pil.children[1].textContent = (n + 1) + " online"; };
  function masukRuang(k) { ruang = k; if (sal) sal.tutup(); [...teman.values()].forEach(buang); hitung(); sal = saluran(k, terima, () => { sal.siar("masuk", posisi()); lalu = null; tPeriksa = 3; }); }
  const pergi = () => { if (sal) sal.siar("keluar", { i: id }); };
  const latar = () => { if (document.hidden) { tSembunyi = setTimeout(() => { pergi(); if (sal) sal.tutup(); sal = null; [...teman.values()].forEach(buang); hitung(); }, 45000); } else { clearTimeout(tSembunyi); if (!sal && !tutup) masukRuang(ruang); } };
  document.addEventListener("visibilitychange", latar); addEventListener("pagehide", pergi);
  // detak jaringan terpisah dari gambar, supaya tetap jalan saat pengunjung di dalam rumah
  const jam = setInterval(() => {
    if (!sal) return; const dt = .1; if (tPeriksa > 0) { tPeriksa -= dt; if (tPeriksa <= 0 && teman.size >= MAKS && ruang < 9) { pergi(); return masukRuang(ruang + 1); } }
    let ganti = false; teman.forEach((t) => { t.umur += dt; if (t.umur > HILANG) { buang(t); ganti = true; } if (t.sapa > 0 && (t.sapa -= dt) <= 0) t.papan.tulis("Tamu " + t.n); }); if (ganti) hitung(); if (!teman.size) return;
    tKirim += dt; tDiam += dt; const n = teman.size + 1, jeda = Math.max(.34, n * n / 45); if (tKirim < jeda) return; const p = posisi(), q = lalu; if (!q || tDiam > DIAM || p.m !== q.m || p.j !== q.j || (p.m !== 2 && (Math.hypot(p.x - q.x, p.z - q.z) > .08 || Math.abs(beda(q.y, p.y)) > .05 || Math.abs(p.v - q.v) > .3))) kirimPosisi();
  }, 100);
  pil.addEventListener("click", () => { if (pil.dataset.jeda) return; if (sal && sal.siar("sapa", { i: id })) kabar(teman.size > 1 ? "Anda menyapa semua pengunjung" : "Anda menyapa pengunjung lain"); pil.dataset.jeda = 1; pil.classList.add("is-jeda"); setTimeout(() => { delete pil.dataset.jeda; pil.classList.remove("is-jeda"); }, 6000); });
  // ---------- gambar ----------
  const sumbu = new THREE.Vector3();
  function step(dt) {
    if (!teman.size) return; const h = saya(), atas = cam.position.y > 20, L = [...teman.values()].filter((t) => t.x !== null).map((t) => [Math.hypot(t.x - h.x, t.z - h.z), t]).sort((a, b) => a[0] - b[0]);
    L.forEach(([d, t], i) => {
      if (t.umur < 2.6 && Math.abs(t.v) > .1) { t.tx += Math.sin(t.ty) * t.v * dt; t.tz -= Math.cos(t.ty) * t.v * dt; } const k = 1 - Math.exp(-dt * 5), px = t.x, pz = t.z; t.x += (t.tx - t.x) * k; t.z += (t.tz - t.z) * k; t.y += beda(t.y, t.ty) * k; const maju = Math.hypot(t.x - px, t.z - pz) / Math.max(dt, .001);
      const ada = t.m !== 2 && (atas || d < 130); t.g.visible = ada; if (!ada) return; let gx = 0, gz = 0; if (t.oleng) { t.to += dt; const q = t.dor * Math.sin(Math.min(1, t.to / .9) * Math.PI); gx = t.ax * q; gz = t.az * q; t.g.quaternion.setFromAxisAngle(sumbu.set(t.az, 0, -t.ax), t.oleng * Math.exp(-t.to * 2.6) * Math.cos(t.to * 7)); if (t.to > 1.8) { t.oleng = 0; t.g.quaternion.identity(); } } t.g.position.set(t.x + gx, 0, t.z + gz); const jarak = cam.position.distanceTo(t.g.position), rinci = i < DEKAT && jarak < 110, tabrak = !atas && h.m !== 2 && d < .8;
      const s = Math.max(1.5, jarak * .085); t.papan.s.scale.set(s, s * 72 / 256, 1); t.papan.s.visible = !tabrak;
      if (t.m === 0) { if (rinci && !t.motor) { t.motor = motorBaru(t.j); t.g.add(t.motor.root); } if (t.motor) { t.motor.root.visible = rinci && !tabrak; t.motor.root.position.y = .04; t.motor.root.rotation.y = -t.y; if (t.motor.putar) t.motor.putar(maju * dt, jepit(beda(t.y, t.ty) * 1.5, -.5, .5)); else { t.motor.lean.rotation.z = jepit(beda(t.y, t.ty) * -.5, -.3, .3); t.motor.wheels.forEach((w) => { w.rotation.x -= maju * dt / .233; }); } } if (t.orang) t.orang.visible = false; }
      else { lepasMotor(t); if (!t.orang) { t.orang = new THREE.Mesh(undefined, bahanOrang(ORANG[t.r])); t.orang.castShadow = true; t.g.add(t.orang); } t.fase = maju > .4 ? (t.fase + dt * jepit(maju, 1.5, 7) * 2.6) % 8 : 2; const g = bentukOrang(ORANG[t.r], LANGKAH[Math.floor(t.fase)]); if (g && t.orang.geometry !== g) t.orang.geometry = g; t.orang.visible = !!g && !tabrak && jarak < 130; t.orang.rotation.y = Math.PI - t.y; }
    });
  }
  // ---------- tabrakan ----------
  /** Dorongan akibat bersentuhan dengan pengunjung lain: { x, z, nx, nz, t } atau null. Menempel lebih dari 1,4 detik = boleh tembus sampai berjauhan, supaya tidak ada yang bisa menghalangi jalan. */
  function sentuhan(dt, h) {
    let hasil = null; teman.forEach((t) => {
      if (t.x === null || t.m === 2) { t.tempel = 0; t.tembus = false; return; } const M1 = h.m === 0 && iniMobil(h.j), M2 = t.m === 0 && iniMobil(KENDARAAN[t.j]), R = M1 && M2 ? 2.0 : M1 || M2 ? 1.45 : t.m === 0 && h.m === 0 ? 1.15 : t.m === 0 || h.m === 0 ? .95 : .7, uj = (o, a, b, y, m) => { if (!m) return [o.x, o.z]; const c = Math.sin(y), e = -Math.cos(y), k = jepit((a - o.x) * c + (b - o.z) * e, -1.45, 1.45); return [o.x + c * k, o.z + e * k]; }, [hx, hz] = uj(h, t.x, t.z, h.yaw, M1), [ox, oz] = uj(t, hx, hz, t.y, M2), dx = hx - ox, dz = hz - oz, d = Math.hypot(dx, dz);
      if (d > R + .5) { t.tempel = 0; t.tembus = false; t.kena = false; return; } if (d >= R || t.tembus) return; t.tempel = (t.tempel || 0) + dt; if (t.tempel > 1.4 || d < .25) { t.tembus = true; return; }
      const nx = dx / d, nz = dz / d, k = Math.min(R - d, 3.2 * dt); if (!hasil) hasil = { x: 0, z: 0, nx, nz, t }; hasil.x += nx * k; hasil.z += nz * k;
    }); return hasil;
  }
  /** Pengunjung lain tersenggol: di layar kita langsung bergeser dan oleng; di layarnya sendiri ia terdorong oleh sentuhan() miliknya. */
  const senggol = (t, ax, az, laju) => { if (t.kena) return false; t.kena = true; t.sapa = 1.4; t.papan.tulis("Eh!", true); t.ax = ax; t.az = az; t.oleng = Math.min(.34, .13 + laju * .03); t.to = 0; t.dor = .12 + laju * .06; return true; };
  masukRuang(1);
  return { step, sentuhan, senggol, teman, id, ruang: () => ruang, dispose() { tutup = true; pergi(); clearInterval(jam); clearTimeout(tSembunyi); document.removeEventListener("visibilitychange", latar); removeEventListener("pagehide", pergi); [...teman.values()].forEach(buang); if (sal) sal.tutup(); pil.remove(); } };
}
