// Mobil di carport, jalan, dan tampilan rumah: MPV putih, sedan listrik biru muda, SUV cokelat, sedan merah. Bentuk dan fotonya di js/mobil-foto.js. Hadap depan = -x, satuan meter.
import * as THREE from "./vendor/three.module.js";
import { mobilFoto, ADA_FOTO, PANJANG } from "./mobil-foto.js";
export { PANJANG }; export const JENIS = ADA_FOTO;
/** ringan > 1: versi hemat segitiga untuk jarak jauh (js/kawasan.js). */
export const mobil = (jenis, ringan = 0) => mobilFoto(jenis, ringan > 1);
/** Mobil parkir (dipakai model rumah dan ruang dalam): warna lama menentukan jenis, panjang disesuaikan dengan carport. */
export function mobilDi(x, z, col, len = 4.6, rotY = 0) { const c = new THREE.Color(col), r = c.r, b = c.b, hi = Math.max(r, c.g, b), lo = Math.min(r, c.g, b), k = r > b * 3.2 && r > c.g * 2.2 ? "sedan" : len < 4 ? "sedan" : hi < .12 || (r > b * 2 && hi < .5) ? "suv" : b >= r * 1.04 && lo < .8 ? "ev" : "mpv", g = mobil(k); g.scale.setScalar(Math.min(1, Math.max(.86, len / PANJANG[k]))); g.position.set(x, 0, z); g.rotation.y = rotY; return g; }
