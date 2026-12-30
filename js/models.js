// Tautan tampilan 3D rumah per TIPE. Edit file ini saja -- tidak perlu generate ulang data.
//
// Kunci = nama tipe (huruf besar). Unit memakai kunci terpanjang yang cocok dengan awal
// nama tipenya, jadi "ANGELINE" juga berlaku untuk "ANGELINE (Hook)", kecuali ada kunci
// yang lebih spesifik seperti "ANGELINE (HOOK)".
//
// Isi `url` dengan salah satu:
//   - Link embed dari aplikasi lain (dibuka di iframe): Sketchfab, Spline, Matterport,
//     Kuula, 3DVista, Google Drive preview, dsb. Pakai URL "embed"-nya, bukan URL halaman.
//       Sketchfab : https://sketchfab.com/models/<ID>/embed
//       Spline    : https://my.spline.design/<nama>/   (Share > Public URL)
//       Matterport: https://my.matterport.com/show/?m=<ID>
//   - File model langsung berakhiran .glb / .gltf (di-host di repo ini, mis.
//     "assets/models/angeline.glb", atau URL https), ditampilkan dengan <model-viewer>.
//   - "builtin:<nama>" -> model 3D buatan sendiri di js/house3d.js (sekarang: builtin:arnica).
// Kosongkan (null) kalau belum ada: overlay otomatis menampilkan foto render tipe itu.
window.HOUSE_VIEWS = {
  "ANGELINE":              { url: "builtin:angeline" },
  "ANGELINE (HOOK)":       { url: "builtin:angeline-hook" },
  "GWEN":                  { url: "builtin:gwen" },
  "GWEN (HOOK)":           { url: "builtin:gwen-hook" },
  "NEW GWEN":              { url: "builtin:newgwen" },
  "NEW GWEN (HOOK)":       { url: "builtin:newgwen-hook" },
  "DARLENE":               { url: "builtin:darlene" },
  "BIANCA":                { url: "builtin:bianca" },
  "BIANCA DELUXE":         { url: "builtin:bianca-deluxe" },
  "BIANCA DELUXE (HOOK)":  { url: "builtin:bianca-hook" },
  "ARNICA":                { url: "builtin:arnica" },
  "ARNICA GARDEN (HOOK)":  { url: "builtin:arnica-hook" },
  "ARNICA POOL (HOOK)":    { url: "builtin:arnica-hook" },
  "ARNICA (E8)":           { url: "builtin:arnica-hook" },
  // Tahap 1: B1 Tanaka, B2 Nayaka, C2 & D2 Kanaya, C1 & D1 Jenaya (js/tahap1.js)
  "TANAKA":                { url: "builtin:tanaka" },
  "NAYAKA":                { url: "builtin:nayaka" },
  "KANAYA":                { url: "builtin:kanaya" },
  "JENAYA":                { url: "builtin:jenaya" },
  "RUKO":                  { url: "builtin:ruko" },
  // Fasilitas umum (dicocokkan dengan awal nama fasilitas di data)
  "MASJID AN-NUR":         { url: "builtin:masjid" },
  "BASKETBALL COURT":      { url: "builtin:basket" },
  "OUTDOOR GYM":           { url: "builtin:gym" },
  "KIDS PLAYGROUND":       { url: "builtin:play" },
  "GATE CLUSTER SIERRA":   { url: "builtin:sierra" },
  "GATE CLUSTER MONTANA":  { url: "builtin:montana" },
  "GERBANG UTAMA":         { url: "builtin:entrance" },
};

// Interior 3D per tipe (tab "Interior" di overlay). `photos` = folder foto asli unit contoh untuk galeri per ruangan.
// js/interior-newgwen.js = mesin penampil (maket, mode jalan) yang dipakai semua interior; ruang New Gwen ada di js/interior-gwen.js.
window.HOUSE_INTERIORS = {
  // ARNICA: denah lantai 1 opsi POOL dari pemilik data (kolam di belakang tanpa atap).
  // BIANCA GARDEN (55/72): denah pemilik data 6 x 12 m. BIANCA DELUXE (65/72): ruang sesuai PDF Studio LBA; letak kamar lantai 1 masih perkiraan (denah resmi Deluxe belum ada).
  // NEW GWEN (42/72, 1 lantai): denah pemilik data; gaya ruang mengikuti dokumen desain Studio LBA. Hook = jendela & taman samping, dapur di dalam.
  // RUKO (5 x 12 m, 2 lantai): denah pemilik data; isi toko & kantor hanya contoh penataan.
  // MASJID AN-NUR: mengikuti video kondisi asli dari pemilik; ukuran ruang perkiraan (denah belum ada).
  "MASJID AN-NUR": { module: "masjid", enterLabel: "Masuk ke masjid" },
  "RUKO": { module: "ruko", enterLabel: "Masuk ke ruko", plans: { 1: "assets/interior/ruko/denah.jpg", 2: "assets/interior/ruko/denah-lt2.jpg" } },
  // GWEN (38/72), ANGELINE (45/90 + mezzanine), DARLENE (45/91 + mezzanine): denah pemilik data, gaya ruang dari foto unit contoh Gwen (js/interior-montana.js).
  "GWEN": { module: "mt-gwen", plans: { 1: "assets/interior/gwen/denah.jpg" } },
  "GWEN (HOOK)": { module: "mt-gwen-hook", plans: { 1: "assets/interior/gwen/denah-hook.jpg" } },
  "ANGELINE": { module: "mt-angeline", plans: { 1: "assets/interior/angeline/denah.jpg", 2: "assets/interior/angeline/denah-lt2.jpg" } },
  "ANGELINE (HOOK)": { module: "mt-angeline-hook", plans: { 1: "assets/interior/angeline/denah.jpg", 2: "assets/interior/angeline/denah-lt2.jpg" } },
  "DARLENE": { module: "mt-darlene", plans: { 1: "assets/interior/darlene/denah.jpg", 2: "assets/interior/darlene/denah-lt2.jpg" } },
  // TAHAP 1: denah dari brosur. Kanaya & Jenaya mengikuti foto show unit; Tanaka & Nayaka belum ada foto interior, gayanya disamakan.
  "KANAYA": { module: "kanaya", plans: { 1: "assets/interior/kanaya/denah.jpg" } },
  "JENAYA": { module: "jenaya", plans: { 1: "assets/interior/jenaya/denah.jpg" } },
  "TANAKA": { module: "tanaka", plans: { 1: "assets/interior/tanaka/denah.jpg", 2: "assets/interior/tanaka/denah-lt2.jpg" } },
  "NAYAKA": { module: "nayaka", plans: { 1: "assets/interior/nayaka/denah.jpg", 2: "assets/interior/nayaka/denah-lt2.jpg" } },
  "NEW GWEN": { module: "gwen", plans: { 1: "assets/interior/new-gwen/denah.jpg" } },
  "NEW GWEN (HOOK)": { module: "gwen-hook", plans: { 1: "assets/interior/new-gwen/denah-hook.jpg" } },
  "BIANCA DELUXE": { module: "bianca-deluxe" },
  // Unit sudut (Hook) dan ARNICA E8 belum ada denahnya: memakai ruang tipe standarnya, diberi keterangan "contoh ruang".
  "BIANCA DELUXE (HOOK)": { module: "bianca-deluxe", contoh: "Bianca Deluxe" },
  "BIANCA GARDEN": { module: "bianca", plans: { 1: "assets/interior/bianca/denah.jpg", 2: "assets/interior/bianca/denah-lt2.jpg" } },
  "ARNICA": { module: "arnica-pool", photos: "assets/interior/arnica-pool/", plans: { 1: "assets/interior/arnica-pool/denah.jpg", 2: "assets/interior/arnica-pool/denah-lt2.jpg" }, source: "Foto unit contoh Arnica Pool" },
  "ARNICA GARDEN (HOOK)": { module: "arnica-pool", contoh: "Arnica" },
  "ARNICA POOL (HOOK)": { module: "arnica-pool", contoh: "Arnica" },
  "ARNICA (E8)": { module: "arnica-pool", contoh: "Arnica" },
};
