// Alat yang bisa dimainkan di tur 3D. Playground: ayunan, jungkat-jungkit, jaring panjat. Outdoor gym: ayun kaki, putar pinggang, angkat beban duduk.
// Pengunjung melihat dari mata pemain; bagian alat yang bergerak (js/kawasan.js, alat.gym / alat.play) digerakkan di sini. Semua titik memakai koordinat model js/fasum.js.
import * as THREE from "./vendor/three.module.js";
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function mountAlat({ el, cam, alat, arah, selesai }) {
  const ui = document.createElement("div"); ui.className = "bk al"; ui.hidden = true; ui.innerHTML = '<div class="bk-skor" role="status"></div><button type="button" class="bk-keluar" aria-label="Selesai main">&times;</button><div class="bk-pesan" role="status"></div><div class="al-pilih" role="group" aria-label="Pilih alat"></div><div class="bk-lempar"><button type="button" class="bk-tombol"></button></div>'; el.appendChild(ui);
  const skor = ui.querySelector(".bk-skor"), pesan = ui.querySelector(".bk-pesan"), btn = ui.querySelector(".bk-tombol"), pilih = ui.querySelector(".al-pilih"), p = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), q0 = new THREE.Euler();
  let on = false, tempat = "", kini = null, T = null, tekan = false, tk = 0; const awal = new Map(); Object.values(alat).forEach((t) => Object.values(t.bagian).forEach((o) => awal.set(o, [o.position.clone(), o.rotation.clone()])));
  const kata = (t) => { pesan.textContent = t; pesan.className = "bk-pesan is-on"; clearTimeout(tk); tk = setTimeout(() => pesan.classList.remove("is-on"), 2200); };
  const papan = (v) => { if (papan.s !== v) { papan.s = v; skor.innerHTML = "<b></b>"; skor.firstChild.textContent = v; } };
  const mata = (o, x, y, z) => { o.updateWorldMatrix(true, false); return p.set(x, y, z).applyMatrix4(o.matrixWorld); };                              // titik mata pada koordinat bagian alat
  const hadap = (o, x, y, z, dx, dz) => { o.updateWorldMatrix(true, false); a.set(x, y, z).applyMatrix4(o.matrixWorld); b.set(x + dx, y, z + dz).applyMatrix4(o.matrixWorld).sub(a); return Math.atan2(b.x, -b.z); };
  const bg = (n) => alat[tempat].bagian[n], gel = Math.sin;
  // ---------- setiap alat: masuk() menyiapkan, step(dt) menggerakkan dan mengisi p (mata) + miring, tekan/lepas = tombol besar ----------
  const DAFTAR = {
    play: [
      { nama: "Ayunan", tombol: "Ayun", petunjuk: "Ketuk saat berbalik",
        masuk: () => ({ th: .12, w: 0, n: 0, maks: 0, puncak: .12, yaw: hadap(bg("ayun1").parent, 0, 1, .45, -1, 0) }),
        tekan: (s) => { const pas = Math.abs(s.th) > s.puncak * .62 || s.puncak < .16, arahW = -Math.sign(s.th || 1); const A = Math.min(.72, s.puncak + (pas ? .1 : .015)), k = 9.8 / 2.18; s.w = arahW * Math.sqrt(Math.max(.01, 2 * k * (Math.cos(s.th) - Math.cos(Math.max(A, Math.abs(s.th) + .001))))); s.puncak = A; },
        step: (s, dt) => { const L = 2.18; for (let i = 0; i < 4; i++) { s.w += (-9.8 / L * gel(s.th) - .07 * s.w) * dt / 4; const e = s.w * s.w / 2 + 9.8 / L * (1 - Math.cos(s.th)), m = 9.8 / L * (1 - Math.cos(.72)); if (e > m) s.w *= Math.sqrt(Math.max(0, (m - 9.8 / L * (1 - Math.cos(s.th))) / (s.w * s.w / 2 || 1))); s.th += s.w * dt / 4; }
          const E = s.w * s.w / 2 + 9.8 / L * (1 - Math.cos(s.th)); s.puncak = Math.acos(clamp(1 - E * L / 9.8, -1, 1)); if (s.w * (s.lw || s.w) < 0) s.n += .5; s.lw = s.w; const o = bg("ayun1"); o.rotation.z = s.th; bg("ayun0").rotation.z = gel(performance.now() / 900) * .05; const t = Math.round(L * (1 - Math.cos(s.puncak)) * 90); s.maks = Math.max(s.maks, t); mata(o, .02, -2.18 + .74, 0); s.angguk = s.th * .55; papan(t + " cm"); } },
      { nama: "Jungkat-jungkit", tombol: "Dorong", petunjuk: "Ketuk saat di bawah",
        masuk: () => ({ f: -.2, w: 0, n: 0, tunggu: 0, yaw: hadap(bg("jungkit0"), 1.95, 0, 0, -1, 0) }),
        tekan: (s) => { if (s.f < -.12) { s.w = 1.05; s.n++; } },
        step: (s, dt) => { s.w += (s.f > 0 ? .55 : -.55) * dt * 1.6; s.f += s.w * dt; if (s.f < -.2) { s.f = -.2; s.w = Math.abs(s.w) > .3 ? -s.w * .18 : 0; } if (s.f > .2) { s.f = .2; s.w = 0; s.tunggu += dt; if (s.tunggu > .45) { s.tunggu = 0; s.w = -1.05; } } const o = bg("jungkit0"); o.rotation.z = s.f; bg("jungkit1").rotation.z = -.12 + gel(performance.now() / 1400) * .015; mata(o, 1.95, .86, 0); s.angguk = s.f * -.5; papan(s.n); } },
      { nama: "Jaring panjat", tombol: "Panjat", petunjuk: "Ketuk berulang",
        masuk: () => ({ y: 1.55, goal: 1.55, k: 0, turun: false, n: 0, yaw: hadap(alat.play.dalam, -2.0, 1, -2.6, -Math.sin(1.25), -Math.cos(1.25)) }),
        tekan: (s) => { if (s.turun) { s.goal = 1.55; s.turun = false; btn.textContent = "Panjat"; return; } s.goal = Math.min(4.35, s.goal + .28); s.k++; if (s.goal >= 4.34) { s.turun = true; s.n++; btn.textContent = "Turun"; } },
        step: (s, dt) => { s.y += clamp(s.goal - s.y, -1.6 * dt, 1.1 * dt); const g = Math.abs(s.goal - s.y) > .01 ? 1 : 0; s.g = (s.g || 0) + (g - (s.g || 0)) * Math.min(1, dt * 6); mata(alat.play.dalam, -2.0 + Math.sin(1.25) * .62, s.y, -2.6 + Math.cos(1.25) * .62); s.miring = gel(performance.now() / 170) * .035 * s.g; papan(Math.max(0, (s.y - 1.55) * .9).toFixed(1).replace(".", ",") + " m"); } },
    ],
    gym: [
      { nama: "Ayun kaki", tombol: "Kayuh", petunjuk: "Tahan", lihat: -.5,
        masuk: () => ({ f: 0, v: 0, yaw: hadap(bg("pedal0-1").parent, 0, 1, 0, 1, 0) }), tekan() {},
        step: (s, dt) => { s.v += ((tekan ? 6.4 : 0) - s.v) * Math.min(1, dt * (tekan ? .8 : 1.4)); s.f += s.v * dt; [-1, 1].forEach((k) => { const f = s.f + (k > 0 ? 0 : Math.PI), o = bg("pedal0" + k), t = bg("tuas0" + k), [m] = awal.get(o); o.position.set(m.x + Math.cos(f) * .17, m.y + gel(f) * .09 + .05, m.z); t.rotation.z = Math.cos(f) * .24; }); mata(bg("pedal0-1").parent, -.78, 2.0 + Math.abs(gel(s.f)) * .035, 0); s.miring = gel(s.f) * .012; papan(Math.floor(s.f / Math.PI)); } },
      { nama: "Putar pinggang", tombol: "Putar", petunjuk: "Ketuk berulang", lihat: -.3,
        masuk: () => ({ f: 0, goal: 0, d: 1, n: 0, yaw: hadap(bg("piring0").parent, .62, 1, 0, -1, 0) }),
        tekan: (s) => { s.goal = s.d * .75; s.d *= -1; s.n++; },
        step: (s, dt) => { s.f += (s.goal - s.f) * Math.min(1, dt * 4.2); if (Math.abs(s.goal - s.f) < .04) s.goal *= 1 - Math.min(1, dt * .8); const o = bg("piring0"); o.rotation.y = s.f; mata(o.parent, .72, 1.78, 0); s.toleh = -s.f * .8; s.miring = s.f * .04; papan(s.n); } },
      { nama: "Angkat beban", tombol: "Angkat", petunjuk: "Tahan, lalu lepas", lihat: -.42,
        masuk: () => ({ f: 0, n: 0, penuh: false, yaw: hadap(bg("kursi").parent, .5, 1, 0, 1, 0) }), tekan() {},
        step: (s, dt) => { s.f = clamp(s.f + (tekan ? 1.15 : -1.0) * dt, 0, 1); if (s.f > .98 && !s.penuh) s.penuh = true; if (s.f < .05 && s.penuh) { s.penuh = false; s.n++; } const e = s.f * s.f * (3 - 2 * s.f), k = bg("kursi"), [m] = awal.get(k); k.position.y = m.y + e * .26; bg("lengan").rotation.z = -e * .2; mata(bg("kursi").parent, .02, 1.62 + e * .26, 0); papan(s.n); } },
    ],
  };
  const pulih = () => Object.values(alat[tempat].bagian).forEach((o) => { const [m, r] = awal.get(o); o.position.copy(m); o.rotation.copy(r); });
  function ganti(i) { pulih(); T = DAFTAR[tempat][i]; kini = T.masuk(); tekan = false; btn.textContent = T.tombol; [...pilih.children].forEach((x, k) => { x.classList.toggle("is-on", k === i); x.setAttribute("aria-pressed", k === i); }); arah(kini.yaw, T.lihat || -.06); if (!T.tahu) { T.tahu = true; kata(T.petunjuk); } }
  const down = () => { if (!on || tekan) return; tekan = true; btn.classList.add("is-on"); T.tekan(kini); }, up = () => { tekan = false; btn.classList.remove("is-on"); };
  btn.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); btn.setPointerCapture(e.pointerId); down(); }); ["pointerup", "pointercancel"].forEach((n) => btn.addEventListener(n, up)); btn.addEventListener("contextmenu", (e) => e.preventDefault()); ui.querySelector(".bk-keluar").addEventListener("click", () => selesai());
  const kd = (e) => { if (on && e.code === "Space") { e.preventDefault(); if (!e.repeat) down(); } }, ku = (e) => { if (on && e.code === "Space") up(); }, bl = () => up(); addEventListener("keydown", kd); addEventListener("keyup", ku); addEventListener("blur", bl);
  return {
    get on() { return on; }, state: () => ({ tempat, alat: T && T.nama, ...kini, skor: skor.textContent }), pilih: (i) => ganti(i), down, up,
    mulai(t) { tempat = t; on = true; ui.hidden = false; el.classList.add("main-basket", "main-alat"); pilih.innerHTML = ""; DAFTAR[t].forEach((x, i) => { const k = document.createElement("button"); k.type = "button"; k.textContent = x.nama; k.addEventListener("click", () => ganti(i)); pilih.appendChild(k); }); ganti(0); },
    berhenti() { if (!on) return; on = false; pulih(); up(); ui.hidden = true; el.classList.remove("main-basket", "main-alat"); },
    /** Tempat berdiri setelah selesai: di depan area bermain, menghadap ke dalam. */
    keluar() { const g = alat[tempat].dalam, d = hadap(g, 0, 0, 2, 0, -1); mata(g, 0, 0, 2.6); return { pos: [p.x, p.z], yaw: d }; },
    step(dt, yaw, pitch) { T.step(kini, dt); cam.position.copy(p); q0.set(pitch + (kini.angguk || 0), -yaw + (kini.toleh || 0), kini.miring || 0, "YXZ"); cam.quaternion.setFromEuler(q0); },
    dispose() { clearTimeout(tk); removeEventListener("keydown", kd); removeEventListener("keyup", ku); removeEventListener("blur", bl); ui.remove(); },
  };
}
