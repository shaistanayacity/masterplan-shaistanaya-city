// Berenang di kolam rumah (walk.renang pada modul interior): turun dari tepi, berenang dengan joystick, menyelam mengikuti arah pandang, mendorong pelampung flamingo.
// Dipakai js/interior-newgwen.js (mountWith). K = { x: [x0, x1], z: [z0, z1], air, dasar, hadap (arah pandang saat masuk), bangku (batas x saat menyelam), tepi: [x, z] titik turun, luar: [x, z] tempat berdiri lagi }
import * as THREE from "./vendor/three.module.js";
const jepit = (v, a, b) => Math.max(a, Math.min(b, v)), DADA = .19;                             // mata 19 cm di atas air
export function pasangRenang({ el, scene, cam, K, mata, boleh, arah, setArah, masukan, ubah }) {
  const kosong = { on: false, sibuk: () => false, step: () => false, batal() {}, tombol() {}, dispose() {} }; if (!K) return kosong;
  let on = false, selam = false, pindah = null, vx = 0, vy = 0, vz = 0, t = 0, jejak = 0, basah = null, fl = null; scene.traverse((o) => { if (o.name === "flamingo" && o.getWorldPosition(new THREE.Vector3()).x < 100) fl = o; }); const F = { x: 0, z: 0 }, c = cam.position;
  const mk = (cls, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.style.display = "none"; b.addEventListener("click", () => { fn(); b.blur(); }); el.appendChild(b); return b; }, bR = mk("hv-renang", () => (on ? keluar() : masuk())), bS = mk("hv-selam", () => { if (on && !pindah) { selam = !selam; tombol(); } });
  const lapis = document.createElement("div"); lapis.className = "hv-dalamair"; lapis.hidden = true; el.insertBefore(lapis, bR);
  // gelombang lingkar di permukaan saat bergerak
  const gt = (() => { const q = document.createElement("canvas"); q.width = q.height = 128; const x = q.getContext("2d"), g = x.createRadialGradient(64, 64, 30, 64, 64, 63); [[0, 0], [.45, .1], [.7, .85], [.8, .15], [.9, .5], [1, 0]].forEach(([a, o]) => g.addColorStop(a, `rgba(255,255,255,${o})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(q); })(), geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const cincin = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: gt, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.renderOrder = 2; m.position.y = K.air + .008; m.userData.hidup = true; scene.add(m); return m; }), riak = (x, z, s = 1) => { const m = cincin.find((q) => !q.visible); if (m) { m.visible = true; m.position.x = x; m.position.z = z; m.userData.u = 0; m.userData.s = s; } };
  function masuk() { if (on || pindah || !boleh()) return; on = true; selam = false; vx = vy = vz = 0; pindah = { t: 0, d: 2.1, a: c.clone(), k: 1, y: arah() }; tombol(); ubah(); }
  function keluar() { if (!on || pindah) return; selam = false; pindah = { t: 0, d: 1.7, a: c.clone(), k: 0, y: arah() }; tombol(); }
  function batal() { if (!on) return; on = false; pindah = null; selam = false; lapis.hidden = true; tombol(); ubah(); }
  function tombol() { const dk = !on && boleh() && c.z < K.z[1] + 1.9 && c.y < 3; bR.style.display = (on && !pindah) || dk ? "" : "none"; bS.style.display = on && !pindah ? "" : "none"; const a = on ? "Keluar kolam" : "Berenang", b = selam ? "Naik" : "Menyelam"; if (bR.textContent !== a) bR.textContent = a; if (bS.textContent !== b) bS.textContent = b; }
  const lunak = (k) => k * k * (3 - 2 * k), campur = (a, b, k) => a + (b - a) * k;
  function langkah(dt) {
    const p = pindah; p.t = Math.min(1, p.t + dt / p.d); const k = p.t, muka = K.air + DADA, w = lunak(k), g = p.k ? [K.hadap, .02] : [0, -.12]; let d = (g[0] - p.y[0]) % 6.28318; if (d > Math.PI) d -= 6.28318; if (d < -Math.PI) d += 6.28318; setArah(p.y[0] + d * w, campur(p.y[1], g[1], w)); if (p.k) { const e = lunak(Math.min(1, k / .55)); c.x = campur(p.a.x, K.tepi[0], e); c.z = campur(p.a.z, K.tepi[1], e); c.y = k < .5 ? campur(p.a.y, K.air - .5, Math.pow(k / .5, 2.2)) : campur(K.air - .5, muka, lunak((k - .5) / .5)); if (!p.cebur && c.y < K.air + .1) { p.cebur = true; riak(c.x, c.z, 2.4); riak(c.x + .1, c.z, 1.5); } }
    else { c.y = k < .5 ? campur(p.a.y, mata(), lunak(k / .5)) : mata(); const e = lunak(jepit((k - .15) / .85, 0, 1)); c.x = campur(p.a.x, K.luar[0], e); c.z = campur(p.a.z, K.luar[1], e); }
    if (k >= 1) { pindah = null; if (!p.k) { on = false; c.y = mata(); } ubah(); tombol(); }
  }
  function berenang(dt) {
    let [ix, iy] = masukan(); const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } const [yaw, pitch] = arah(), s = Math.sin(yaw), q = Math.cos(yaw), V = selam ? 1.15 : 1.0, kayuh = 1 + .35 * Math.sin(t * 3.4), cp = selam ? Math.cos(pitch) : 1, k = Math.min(1, dt * 2.4), tx = (s * iy * cp + q * ix) * V * kayuh, tz = (-q * iy * cp + s * ix) * V * kayuh; vx += (tx - vx) * k; vz += (tz - vz) * k;
    const kiri = selam ? K.bangku : K.x[0] + .3; c.x = jepit(c.x + vx * dt, Math.min(c.x, kiri), K.x[1] - .3); if (c.x < kiri) c.x = Math.min(kiri, c.x + dt * .8); c.z = jepit(c.z + vz * dt, K.z[0] + .3, K.z[1] - .3); const laju = Math.hypot(vx, vz);
    if (selam) { const ty = Math.sin(pitch) * iy * V; vy += (ty - vy) * k; c.y += vy * dt; if (c.y > K.air - .3 && !(ty > .15)) c.y += (K.air - .55 - c.y) * Math.min(1, dt * 1.6); c.y = Math.max(K.dasar + .28, c.y); if (c.y > K.air - .14 && ty > .15) { selam = false; tombol(); riak(c.x, c.z, 1.5); } }
    else { vy = 0; const m = K.air + DADA + Math.sin(t * 1.7) * .014 + Math.sin(t * 3.4) * .022 * Math.min(1, laju); c.y += (m - c.y) * Math.min(1, dt * 3.2); jejak += dt * (.35 + laju); if (jejak > .62) { jejak = 0; riak(c.x + vx * .15, c.z + vz * .15, .7 + laju * .7); } }
    // pelampung terdorong saat tersentuh
    if (fl) { const dx = fl.position.x - c.x, dz = fl.position.z - c.z, d = Math.hypot(dx, dz) || .01; if (d < 1.0 && c.y > K.air - .45) { const g = (1.0 - d) * 7 * dt; F.x += dx / d * g; F.z += dz / d * g; if (d < .8) { c.x -= dx / d * (.8 - d) * Math.min(1, dt * 7); c.z -= dz / d * (.8 - d) * Math.min(1, dt * 7); } } }
  }
  function step(dt) {
    t += dt; cincin.forEach((m) => { if (!m.visible) return; const u = (m.userData.u += dt / 1.9); if (u >= 1) { m.visible = false; return; } m.scale.setScalar(.35 + u * 2.1 * m.userData.s); m.material.opacity = .34 * Math.pow(1 - u, 1.5); });
    if (fl && (F.x || F.z)) { const P = fl.position, a = .78; P.x += F.x * dt; P.z += F.z * dt; if (P.x < K.x[0] + a || P.x > K.x[1] - a) { F.x *= -.4; P.x = jepit(P.x, K.x[0] + a, K.x[1] - a); } if (P.z < K.z[0] + a || P.z > K.z[1] - a) { F.z *= -.4; P.z = jepit(P.z, K.z[0] + a, K.z[1] - a); } fl.rotation.y += (F.x - F.z) * dt * .5; const g = Math.exp(-dt * .9); F.x *= g; F.z *= g; if (Math.hypot(F.x, F.z) < .004) F.x = F.z = 0; }
    if (!on) { tombol(); return false; } if (pindah) langkah(dt); else berenang(dt); const b = c.y < K.air - .02; if (b !== basah) { basah = b; lapis.hidden = !b; } return true;
  }
  const kd = (e) => { if (e.repeat || el.closest("[hidden]") || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || "")) return; if (e.code === "Space" && on) { e.preventDefault(); if (e.target.blur) e.target.blur(); bS.click(); } else if (e.code === "KeyE" && bR.style.display !== "none") bR.click(); }; addEventListener("keydown", kd);
  return { get on() { return on; }, sibuk: () => !!pindah, step, batal, tombol, masuk, keluar, selam: (v) => { selam = v; tombol(); }, state: () => ({ on, selam, pindah: !!pindah, x: c.x, y: c.y, z: c.z, fl: fl && [fl.position.x, fl.position.z] }), dispose() { removeEventListener("keydown", kd); bR.remove(); bS.remove(); lapis.remove(); } };
}
