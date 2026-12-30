// Kendaraan yang bisa dikendarai pengunjung: motor (js/kendaraan.js) dan mobil (js/mobil.js) dengan antarmuka yang sama. Hadap depan = -z.
import * as THREE from "./vendor/three.module.js";
import { buildMotor } from "./kendaraan.js";
import { mobil } from "./mobil.js";
export const KENDARAAN = ["vespa", "nmax", "mpv", "sedan", "ev", "suv"];                     // urutan = kode yang dikirim ke pengunjung lain (js/online.js); jangan diubah
export const SKALA = { mpv: .88, sedan: .97, ev: .94, suv: .92 };                               // sama dengan mobil yang parkir di carport (js/kawasan.js)
export const iniMobil = (j) => j in SKALA;
/** { root, lean, steer, wheels, tail, lamp, rider, glossy, putar(jarak, setir) }. Mobil: putar() memutar roda dan membelokkan roda depan. */
export function buatKendaraan(jenis) {
  if (!iniMobil(jenis)) return Object.assign(buildMotor(jenis), { jenis });
  const root = new THREE.Group(), lean = new THREE.Group(), g = mobil(jenis), roda = new Map(), glossy = []; g.rotation.y = -Math.PI / 2; g.scale.setScalar(SKALA[jenis]); root.add(lean); lean.add(g);
  g.children.slice().forEach((m) => {                                                         // ban dan pelek dipasang pada poros supaya bisa berputar
    if (!/Cylinder|Circle/.test(m.geometry.type)) { if (m.material.map && !glossy.includes(m.material)) glossy.push(m.material); return; }
    const k = m.position.x.toFixed(1) + (m.position.z < 0 ? "a" : "b"); if (!roda.has(k)) { const poros = new THREE.Group(), putar = new THREE.Group(); poros.position.set(m.position.x, m.position.y, m.position.z < 0 ? -.72 : .72); poros.add(putar); g.add(poros); roda.set(k, { poros, putar, depan: m.position.x < 0, R: m.position.y * SKALA[jenis] }); }
    const r = roda.get(k); m.position.sub(r.poros.position); r.putar.add(m);
  });
  return { jenis, root, lean, steer: new THREE.Group(), wheels: [], tail: { emissiveIntensity: 0 }, lamp: null, rider: new THREE.Group(), glossy, putar(jarak, setir) { roda.forEach((r) => { r.putar.rotation.z += jarak / r.R; if (r.depan) r.poros.rotation.y = -setir * .9; }); } };
}
