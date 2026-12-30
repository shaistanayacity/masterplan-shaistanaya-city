// Titik info tur kawasan. Teks hanya memuat hal yang tertulis di masterplan, data.js, atau arahan pemilik; jangan menambah spesifikasi yang belum dipastikan.
// p: [x, y] piksel masterplan; h: tinggi pin; r: jarak munculnya ajakan (meter); fac: nama fasilitas di data.js; fx: sorotan 3D.
const SERAGAM = "Sistem satu gerbang";
export function titikInfo(data) {
  const L = [
    { id: "gerbang", t: "Gerbang utama", s: "One Gate System", d: "Seluruh kendaraan keluar masuk lewat satu gerbang. Penghuni menempelkan kartu akses, lalu portal terbuka otomatis.", p: [905, 456], h: 4.4, r: 9, fac: "Gerbang Utama" },
    { id: "satpam", t: "Pos satpam", s: SERAGAM, d: "Petugas keamanan berjaga di samping portal, memeriksa tamu, dan memantau kendaraan yang keluar masuk.", p: [892, 449], h: 2.4, r: 7 },
    ...CCTV.map((c, i) => ({ id: "cctv" + i, t: "CCTV", s: c.nama, d: "Kamera pengawas dipasang di beberapa titik kawasan, termasuk gerbang utama, untuk membantu petugas keamanan memantau lingkungan.", p: c.p, h: 5, r: 9, lihat: 24, fx: "cctv" + i })),
    ...(window.MASTERPLAN_ROW || []).map((q, i) => ({ id: "row" + i, t: "ROW jalan " + q.m + " meter", s: q.nama, d: "Lebar ruang jalan di sini " + q.m + " meter sesuai masterplan, sehingga kendaraan leluasa berpapasan. Garis ukurnya digambar di jalan.", p: q.at, h: 1.5, r: 6, fx: "row" + i })),
    ...[[866, 560], [879, 1100], [882, 1600], [640, 1346], [600, 1231], [755, 1700]].map((p, i) => ({ id: "drain" + i, t: "Drainase tertutup", s: "Di depan setiap rumah", d: "Saluran air di depan rumah ditutup rata dengan trotoar, jadi tepi jalan rapi dan aman dilewati. Bagian yang berpendar adalah jalur salurannya.", p, h: 1.1, r: 5, fx: "drain" })),
    { id: "sierra", t: "Cluster Sierra", s: "Gerbang cluster", d: "Pintu masuk ke blok E: tipe Arnica dan Bianca.", p: [832, 778], h: 3.4, r: 13, fac: "Sierra" },
    { id: "montana", t: "Cluster Montana", s: "Gerbang cluster", d: "Pintu masuk ke blok F: tipe Darlene, Angeline, Gwen, dan New Gwen.", p: [832, 1478], h: 3.4, r: 13, fac: "Montana" },
    { id: "masjid", t: "Masjid An-Nur", s: "Fasilitas umum", d: "Masjid di tengah kawasan. Luas area masjid 298,74 m² sesuai masterplan.", p: [748, 1186], h: 3.2, r: 10, fac: "Masjid" },
    { id: "basket", t: "Lapangan basket", s: "Fasilitas umum", d: "Lapangan olahraga di ujung blok F11 dan F12. Coba lemparan Anda di sini.", main: "basket", p: [504.5, 1742], h: 2.4, r: 15, fac: "Basketball" },
    { id: "gym", t: "Outdoor gym dan barbeque pit", s: "Fasilitas umum", d: "Alat olahraga luar ruang dan area barbeque untuk warga, di tepi boulevard.", p: [919, 765], h: 2.6, r: 8, fac: "Outdoor Gym" },
    { id: "main", t: "Kids playground", s: "Fasilitas umum", d: "Taman bermain anak di tepi jalan utama.", p: [919, 1481], h: 2.6, r: 8, fac: "Kids Playground" },
    { id: "hijau", t: "Jalur hijau", s: "Lingkungan", d: "Boulevard dengan deretan palem di median dan pohon peneduh di sepanjang trotoar.", p: [893.5, 590], h: 2.2, r: 6 },
  ];
  return L.map((q) => ({ ...q, facility: q.fac ? (data.facilities || []).find((f) => f.name.includes(q.fac)) : null }));
}
/** Letak CCTV: ilustrasi titik strategis (letak pastinya belum ada di gambar kerja). arah = putaran (0 = utara, + = ke barat). */
export const CCTV = [
  { p: [916, 486], arah: .2, nama: "Gerbang utama" }, { p: [893.5, 700], arah: Math.PI, nama: "Boulevard utama" }, { p: [874, 742], arah: -.9, nama: "Gerbang Cluster Sierra" },
  { p: [918, 1100], arah: 2.4, nama: "Jalan utama" }, { p: [713, 1218], arah: -2.3, nama: "Area masjid" }, { p: [874, 1498], arah: -.9, nama: "Gerbang Cluster Montana" }, { p: [724, 1660], arah: 2.4, nama: "Blok F" },
];
