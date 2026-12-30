// Permainan basket di tur 3D: pengunjung berdiri di lapangan, menahan tombol Lempar untuk mengisi tenaga, lalu melepasnya. Bola memakai gravitasi sungguhan,
// memantul di papan, ring, lantai, dan dinding. Dipakai js/kawasan-view.js. asal = titik tengah lapangan di dunia [x, y, z].
import * as THREE from "./vendor/three.module.js";
import { RING, BATAS } from "./lapangan.js";
const RB = .118, GRAV = 9.8, SUDUT = 63 * Math.PI / 180;
export function mountBasket({ el, scene, cam, asal, sentuh, selesai }) {
  const tex = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const q = c.getContext("2d"); q.fillStyle = "#cf6a26"; q.fillRect(0, 0, 512, 256); for (let i = 0; i < 5200; i++) { q.fillStyle = i % 2 ? "rgba(255,190,130,.16)" : "rgba(70,25,5,.16)"; q.fillRect(Math.random() * 512, Math.random() * 256, 2, 2); } q.strokeStyle = "#2a1a12"; q.lineWidth = 6; q.beginPath(); q.moveTo(0, 128); q.lineTo(512, 128); [0, 256].forEach((x) => { q.moveTo(x + 3, 0); q.lineTo(x + 3, 256); }); q.stroke(); [128, 384].forEach((x) => { q.beginPath(); q.ellipse(x, 128, 62, 118, 0, 0, 7); q.stroke(); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const bola = new THREE.Mesh(new THREE.SphereGeometry(RB, 28, 20), new THREE.MeshStandardMaterial({ map: tex, roughness: .75 })), bayang = new THREE.Mesh(new THREE.CircleGeometry(RB * 1.15, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .32, depthWrite: false })); bola.visible = bayang.visible = false; bola.castShadow = false; scene.add(bola, bayang);
  const ui = document.createElement("div"); ui.className = "bk"; ui.hidden = true; ui.innerHTML = '<div class="bk-skor" role="status"><span>Masuk <b>0</b></span><span>Lemparan <b>0</b></span><span>Beruntun <b>0</b></span></div><button type="button" class="bk-keluar">Selesai main</button><div class="bk-pesan" role="status"></div><div class="bk-lempar"><div class="bk-daya"><i></i><u></u></div><button type="button" class="bk-tombol">Lempar</button></div>'; el.appendChild(ui);
  const [sM, sL, sB] = ui.querySelectorAll(".bk-skor b"), pesan = ui.querySelector(".bk-pesan"), btn = ui.querySelector(".bk-tombol"), zona = ui.querySelector(".bk-daya i"), jarum = ui.querySelector(".bk-daya u");
  const pos = new THREE.Vector3(), vel = new THREE.Vector3(), prev = new THREE.Vector3(), v3 = new THREE.Vector3(), put = new THREE.Vector3(), R0 = new THREE.Vector3(asal[0] + RING.x, asal[1] + RING.y, asal[2] + RING.z), bz = asal[2] + RING.papan.z;
  const s = { on: false, st: "pegang", isi: 0, t: 0, masuk: 0, n: 0, runtun: 0, gol: false, kena: false, info: "" };
  const kata = (t, k = "") => { pesan.textContent = t; pesan.className = "bk-pesan is-on " + k; clearTimeout(kata.t); kata.t = setTimeout(() => pesan.classList.remove("is-on"), k ? 1500 : 5200); }, skor = () => { sM.textContent = s.masuk; sL.textContent = s.n; sB.textContent = s.runtun; };
  const tangan = () => { cam.updateMatrixWorld(); return v3.set(cam.aspect < 1 ? .06 : s.st === "isi" ? .12 : .3, s.st === "isi" ? -.2 : -.46, -.95).applyMatrix4(cam.matrixWorld); };
  const jarak = () => Math.hypot(R0.x - cam.position.x, R0.z - cam.position.z), pas = () => Math.min(.78, .3 + jarak() * .055);                      // letak zona hijau pada takaran tenaga: makin jauh makin tinggi
  const kuat = (p) => { const d = Math.max(.6, Math.hypot(R0.x - p.x, R0.z - p.z)), h = R0.y - p.y, c = Math.cos(SUDUT), t = Math.tan(SUDUT); return Math.sqrt(GRAV * d * d / (2 * c * c * Math.max(.05, d * t - h))); };
  const daya = () => { const k = s.isi % 2; return k > 1 ? 2 - k : k; };
  function tekan() { if (!s.on || s.st !== "pegang") return; s.st = "isi"; s.isi = 0; btn.classList.add("is-on"); }
  function lepas() {
    if (s.st !== "isi") return; btn.classList.remove("is-on"); const p = tangan().clone(), g = daya(), e = g - pas(); let a = Math.atan2(cam.matrixWorld.elements[8], cam.matrixWorld.elements[10]) + Math.PI, tuju = Math.atan2(R0.x - p.x, R0.z - p.z), da = Math.atan2(Math.sin(a - tuju), Math.cos(a - tuju)); const lurus = Math.abs(da);
    if (lurus < .16) da *= .06; else if (lurus < .4) da *= .55; const ee = Math.abs(e) < .09 ? 0 : (Math.abs(e) - .09) * Math.sign(e), v = kuat(p) * (1 + ee * .55), c = Math.cos(SUDUT); a = tuju + da; vel.set(Math.sin(a) * c * v, Math.sin(SUDUT) * v, Math.cos(a) * c * v); pos.copy(p); s.st = "terbang"; s.t = 0; s.gol = s.kena = false; s.n++; s.info = lurus > .2 ? "Arahkan ke ring" : e < -.09 ? "Kurang kuat" : e > .09 ? "Terlalu kuat" : "Hampir"; skor();
  }
  function langkah(dt) {
    prev.copy(pos); vel.y -= GRAV * dt; pos.addScaledVector(vel, dt); const P = RING.papan;
    if (Math.abs(pos.x - R0.x) < P.w / 2 + .05 && pos.y > asal[1] + P.y0 - .05 && pos.y < asal[1] + P.y1 + .05 && pos.z - RB < bz && prev.z - RB >= bz - .02) { pos.z = bz + RB; vel.z = Math.abs(vel.z) * .52; vel.x *= .85; s.kena = true; }
    const hx = pos.x - R0.x, hz = pos.z - R0.z, h = Math.hypot(hx, hz) || 1e-6; v3.set(R0.x + hx / h * RING.r, R0.y, R0.z + hz / h * RING.r); put.copy(pos).sub(v3); const d = put.length(), m = RB + .008; if (d < m && !s.gol) { put.multiplyScalar(1 / (d || 1e-6)); pos.copy(v3).addScaledVector(put, m); const vn = vel.dot(put); if (vn < 0) vel.addScaledVector(put, -vn * 1.5); s.kena = true; }
    if (!s.gol && prev.y >= R0.y && pos.y < R0.y && h < RING.r - .02 && vel.y < 0) { s.gol = true; s.masuk++; s.runtun++; skor(); kata(s.runtun > 2 ? s.runtun + " kali beruntun!" : s.kena ? "Masuk!" : "Masuk bersih!", "is-ya"); vel.x *= .25; vel.z *= .25; vel.y *= .55; }
    if (pos.y < asal[1] + RB && vel.y < 0) { pos.y = asal[1] + RB; vel.y *= -.7; vel.x *= .8; vel.z *= .8; if (!s.gol && !s.jatuh) { s.jatuh = true; s.runtun = 0; skor(); kata(s.info, "is-tidak"); } if (s.t < 90) s.t = Math.max(s.t, 90); }
    const X = 2.05; if (Math.abs(pos.x - asal[0]) > X) { pos.x = asal[0] + Math.sign(pos.x - asal[0]) * X; vel.x *= -.6; } if (pos.z < asal[2] - 6.3) { pos.z = asal[2] - 6.3; vel.z = Math.abs(vel.z) * .5; } if (pos.z > asal[2] + 6.6) { pos.z = asal[2] + 6.6; vel.z = -Math.abs(vel.z) * .5; }
  }
  btn.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); btn.setPointerCapture(e.pointerId); tekan(); }); ["pointerup", "pointercancel"].forEach((n) => btn.addEventListener(n, lepas)); btn.addEventListener("contextmenu", (e) => e.preventDefault()); ui.querySelector(".bk-keluar").addEventListener("click", () => selesai());
  const kd = (e) => { if (s.on && e.code === "Space" && !e.repeat) { e.preventDefault(); tekan(); } }, ku = (e) => { if (s.on && e.code === "Space") lepas(); }; addEventListener("keydown", kd); addEventListener("keyup", ku);
  return {
    get on() { return s.on; }, state: () => ({ ...s, daya: daya(), pas: pas() }), tekan, lepas,
    mulai() { Object.assign(s, { on: true, st: "pegang", masuk: 0, n: 0, runtun: 0, jatuh: false }); skor(); ui.hidden = false; el.classList.add("main-basket"); bola.visible = bayang.visible = true; kata(sentuh ? "Tahan Lempar, lepas saat jarum di area hijau" : "Tahan Spasi atau tombol Lempar, lepas saat jarum di area hijau"); },
    berhenti() { s.on = false; s.st = "pegang"; btn.classList.remove("is-on"); ui.hidden = true; el.classList.remove("main-basket"); bola.visible = bayang.visible = false; },
    batasi(p) { p.x = Math.max(asal[0] - BATAS.x, Math.min(asal[0] + BATAS.x, p.x)); p.z = Math.max(asal[2] + BATAS.z0, Math.min(asal[2] + BATAS.z1, p.z)); },
    step(dt) {
      if (s.st === "isi") s.isi += dt * .75; if (s.st === "terbang") { const n = Math.max(1, Math.ceil(dt * 200)); for (let i = 0; i < n; i++) langkah(dt / n); bola.rotation.x -= dt * 7; s.t += dt; if ((s.t >= 90 && s.t > 91.1) || (s.t < 90 && s.t > 5)) { s.st = "pegang"; s.jatuh = false; } } if (s.st !== "terbang") { const p = tangan(); pos.lerp(p, s.baru === s.n ? 1 : 1); s.baru = s.n; bola.rotation.set(.3, cam.rotation.y, 0); }
      bola.position.copy(pos); bayang.position.set(pos.x, asal[1] + .012, pos.z); const k = Math.max(.35, 1 - (pos.y - asal[1]) * .2); bayang.scale.setScalar(k); bayang.material.opacity = .34 * k;
      const z = pas(); zona.style.bottom = (z - .09) * 100 + "%"; jarum.style.bottom = (s.st === "isi" ? daya() : 0) * 100 + "%";
    },
    dispose() { clearTimeout(kata.t); removeEventListener("keydown", kd); removeEventListener("keyup", ku); ui.remove(); scene.remove(bola, bayang); }
  };
}
