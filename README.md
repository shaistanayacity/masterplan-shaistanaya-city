# Master Plan Interaktif — Shaistanaya City

Halaman statis (HTML/CSS/JS, tanpa build step) yang menampilkan master plan
Shaistanaya City dengan overlay per-unit yang bisa diklik — gayanya mengikuti
contoh "Java Residence Sukodono" yang diberikan: setiap unit berwarna sesuai
tipe rumah, unit yang **sudah terjual** diberi label kecil **"SOLD"**, unit
**rumah contoh/hold** diberi label **"RC"**, dan klik pada sebuah unit
membuka kartu popup berisi kode unit, cluster, tipe, LB/LT, alamat, harga,
dan status. Ada juga panel ringkasan (Unit Ready / Sold / Hold + persentase)
per cluster, sama seperti panel "JRS5 Tahap 001/002" pada contoh.

Buka `index.html` langsung di browser, atau jalankan server statis apa saja,
misalnya:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Struktur

```
index.html        Markup halaman
css/style.css      Tampilan (popup, panel ringkasan, legenda, overlay unit)
js/data.js         Dataset unit (auto-generated, lihat bagian "Sumber data")
js/app.js          Render overlay + interaksi popup, dari data.js
assets/masterplan.jpg  Gambar master plan (dari SC_MASTERPLAN.pdf)
```

Posisi setiap blok unit (`js/data.js`, field `box`) dihitung otomatis dengan
mendeteksi warna blok pada gambar master plan asli (image-color detection +
bounding box), lalu setiap blok dipotong rata sejumlah unit di dalamnya. Jadi
posisi overlay sudah cukup presisi menempel ke gambar, tapi **bukan hasil
digitasi manual per-persil** — kalau ada blok yang terasa sedikit geser,
cukup ubah angka `box.left/top/width/height` (persen dari gambar) di
`js/data.js` atau sesuaikan window deteksi warna.

Pengecualian: baris **Ruko (Blok A)** ada di jalan yang miring/diagonal,
jadi tidak bisa dipotong rata sebagai satu persegi panjang tanpa jadi tidak
presisi. Untuk blok itu, semua unitnya (14 di baris diagonal utama + 2 di
kavling KANAN gerbang + 2 di kavling KIRI gerbang ROW 19 = **18 unit**)
masing-masing dideteksi sebagai kotak sendiri-sendiri (per-unit, bukan
per-blok) lewat `make_single_unit_block()` di `scripts/generate_data.py`,
jadi setiap unit menempel pas mengikuti kemiringan/posisi aslinya di
gambar. Nomornya dari kanan ke kiri: **A1, A2** (kavling kanan gerbang,
"01"/"02" di gambar sumber) → **A3, A5** (kavling kiri gerbang, "03"/"05"
di gambar sumber — A4 sengaja dilewati) → **A6..A21** (baris diagonal
utama, A13/A14 juga dilewati).

Ke-14 unit baris diagonal utama itu juga bukan cuma kotak lurus biasa —
posisinya dideteksi sebagai *rotated rectangle* (`cv2.minAreaRect` atas
tiap gumpalan warna unit, lihat `RUKO_MAIN_POLYGONS_LTR` di
`scripts/generate_data.py`) lalu digambar dengan CSS `clip-path: polygon(...)`
supaya warna & label SOLD-nya benar-benar mengikuti bentuk jajar genjang
persil yang miring, bukan kotak lurus yang jadi tumpang tindih dengan
tetangganya. Kalau mau menambah blok lain yang juga miring, field `clipPath`
di `js/data.js` (dihasilkan lewat parameter `polygon_px` di
`make_single_unit_block()`) bisa dipakai ulang.

## Cakupan data

Hanya blok yang **ada harga resminya di pricelist** yang dibuat interaktif
per-unit, yaitu:

- **Cluster Sierra**: E1, E3, E7, E8 (tipe Bianca & Arnica)
- **Cluster Montana**: F1, F2, F3, F5, F6, F7, F8, F9, F10, F11, F12, F15, F16
  (tipe Gwen, New Gwen, Darlene, Angeline)
- **Ruko (Blok A)**: 18 unit ruko (14 di baris diagonal utama + 4 di
  kavling pojok kanan gerbang ROW 19) — semua **SOLD** (tidak ada data
  harga, jadi popup-nya cuma tampilkan status).
- **Tahap 1 (Sold Out)**: B1, B2, C1, C2, D1, D2 — dua kolom kavling
  abu-abu di sisi timur site (tidak berwarna di legenda PDF, tidak ada di
  pricelist). Ini tahap penjualan lama yang **sudah terjual semua**, jadi
  seluruh unitnya ditandai SOLD tanpa harga (lihat `TYPES.TAHAP1` di
  `scripts/generate_data.py`). Jumlah unit per kolom (B2=8, C2=26, D2=16,
  B1=5, C1=27, D1=16) sesuai angka yang diberikan pemilik data, bukan hasil
  deteksi otomatis.

E7 sekarang juga interaktif, tapi **bukan** blok yang sudah habis terjual:
cuma unit 05 yang RC (rumah contoh) dan unit 06 yang SOLD — sisanya masih
putih/kosong di gambar sumber (belum dijual/belum diputuskan). Unit
"Belum Dijual" ini (status HOLD, label "Belum Dijual") dirender **tanpa
overlay/nomor/popup sama sekali** — persis seperti area kosong lain di
gambar (E2, dst.), bukan ditandai warna seperti unit RC. Tipe dan
harganya belum ada di pricelist manapun, jadi kalaupun ada popup (unit
05/06) hanya menampilkan nama generik "ARNICA (E7)" tanpa harga. E8 juga
punya 1 unit "belum dijual" dengan perlakuan sama (unit 01), sisanya
campuran TERSEDIA/SOLD seperti biasa.

Blok abu-abu lain yang belum ada di pricelist maupun belum dikonfirmasi
statusnya (E5, E6, E9, E10, E11) sengaja **tidak** dibuat per-unit karena
tidak ada data tipe/harga/status untuk unit-unit itu — blok-blok itu tetap
tampil apa adanya di gambar master plan (tanpa overlay), supaya tidak
menampilkan harga/status yang dikarang.

## Sumber & status unit

Sumber data:
- **Tata letak blok & jumlah persil per blok**: dibaca dari `SC_MASTERPLAN.pdf`,
  dan dari deteksi warna blok pada gambarnya (lihat bagian "Posisi blok" di atas).
- **Tipe, LB/LT, harga jual**: dari `Pricelist_Semua_Tipe_Shaistanaya_City.docx`
  (periode September 2026, harga sebelum diskon).
- **Status TERSEDIA/SOLD/HOLD per unit**: sumber terakhir & paling otoritatif
  adalah `unit_stock.pdf` (tabel "Blok / Tipe / Ready / Nomor Unit Ready",
  per 1 September 2026) — setiap unit yang nomornya tercantum di kolom
  "Nomor Unit Ready" = **TERSEDIA**, yang ditandai `/RC` = **HOLD** (rumah
  contoh), sisanya = **SOLD**. Blok yang tidak ada di tabel itu (E1, B1/B2)
  memakai status dari revisi tertulis sebelumnya (1 September 2026) atau,
  kalau juga tidak disebut di situ, pola pricelist lama (lihat di bawah).
  Setiap blok yang datanya berasal dari `unit_stock.pdf` ditandai komentar
  `# unit_stock.pdf (1 Sep 2026): ...` persis di atas definisinya di
  `scripts/generate_data.py`, supaya mudah dilacak balik ke sumbernya.

**Tidak ada blok yang punya unit nomor 04** (penomoran loncat dari 03
langsung ke 05) — dikonfirmasi pemilik data. Blok-blok yang terbukti
mengikuti pola ini dari pembacaan gambar + `unit_stock.pdf` (E7, E8, F1,
F3, F5, F6, F7, F8, F9, F10, F11, F12, F15, F16) dibuat dengan
`skip_four=True` di `make_block()`, yang menghasilkan nomor unit
01,02,03,05,06,... (bukan 01,02,03,04,05,...) — jadi jumlah unit
riilnya **satu lebih sedikit** dari yang kelihatan di gambar kalau cuma
menghitung nomor tertinggi (mis. baris yang nomornya sampai "08" itu
isinya cuma 7 unit, bukan 8). E1, E3, F2, Ruko, dan Tahap 1 **belum**
diubah ke `skip_four=True` karena belum ada bukti/konfirmasi eksplisit
untuk blok-blok itu — kalau ternyata sama, tinggal tambahkan
`skip_four=True` dan sesuaikan `count`-nya (kurangi 1) di panggilan
`make_block()` masing-masing.

Kalau ada blok yang **belum pernah direvisi** (tidak disebut di atas) dan
statusnya masih terasa tidak pas, kemungkinan itu peninggalan dugaan lama
saya — sebelum revisi tertulis di atas ada, status unit disimpulkan dari
pola pricelist (rentang penuh = mayoritas masih tersedia, nomor acak/tidak
disebut = mayoritas sudah terjual). Field yang relevan per unit di
`js/data.js`: `no`, `status` (`"TERSEDIA" | "SOLD" | "HOLD"`), `price`,
`lb`, `lt`, `type`.

Harga yang ditampilkan hanya **satu angka "Harga Jual"** (sesuai dokumen
sumber) — bukan tiga skema Cash/Inhouse/KPR seperti contoh Java Residence,
karena pricelist Shaistanaya City tidak memuat rincian per skema pembayaran
itu. Untuk tipe ARNICA (E1/E8), dua pilihan desain (Garden/Pool) pada
persil yang sama masing-masing dibuatkan unit kode berbeda secara implisit
lewat field `type` di popup — silakan sesuaikan kalau tim ingin tampilan
"pilih Garden atau Pool" dalam satu popup.

## Perubahan tampilan lain (2 Sep 2026)

- Baris **"Unit Hold"** di panel ringkasan (kanan atas) dihapus atas
  permintaan — panel sekarang cuma menampilkan Ready/Sold. Angka hold tetap
  ada di data (`js/data.js`), cuma tidak ditampilkan di panel itu.
- Tombol **"Tentang data ini"** di header dihapus.
- Legenda (`Keterangan`, panel kiri bawah) sekarang punya 4 baris terpisah:
  Terjual (merah), Rumah Contoh (kuning/amber), **Hold / Belum Dijual
  (putih, baru)**, dan Tersedia (hijau) — sebelumnya "Rumah Contoh" dan
  "Hold" digabung jadi satu baris kuning.
- Legenda/keterangan bawaan yang tercetak di gambar master plan asli
  (kotak "LEGENDA" + "KETERANGAN" di area rumput kiri atas) sudah
  dihapus dari `assets/masterplan.jpg` (ditambal dengan warna rumput di
  sekitarnya, lihat catatan di bagian "Posisi blok") supaya tidak dobel
  dengan legenda yang di-render halaman ini.
- F11 dan F12 masing-masing dapat **1 unit tambahan** (unit 09, di ujung
  kiri dekat LAPANGAN) yang sebelumnya kepotong dari kotak blok — sekarang
  8 unit per blok, bukan 7.

## Perbaikan LB/LT per unit (21 Sep 2026)

Sebelumnya banyak blok memakai satu angka LT (luas tanah) yang sama untuk
semua unit di blok itu, padahal unit di **ujung/pojok baris (hook)**
punya LT lebih besar dan berbeda-beda dibanding unit di tengah. Angka LT
di bawah ini diambil langsung dari tiap persil di gambar master plan
sumber (`tools_masterplan.pdf`/`tools_masterplan_1.pdf`), bukan digeneralisir per tipe:

- **ANGELINE** (F6/F7/F8): unit tengah LT **90** (sebelumnya salah pakai
  133). Ujung kanan tiap blok (unit 01) LT **133,1** (tipe `ANGELINE_HOOK`).
  Ujung kiri beda-beda per blok: F6 unit 08 = **140,6**, F7 unit 10 =
  **79,9**, F8 unit 10 = **77** — masing-masing dapat entri TYPES sendiri
  (`ANGELINE_HOOK_F6/F7/F8`).
- **F8 ternyata 9 unit**, bukan 8 — ada unit "10" di ujung kiri yang
  sebelumnya belum dihitung (sama seperti kasus F11/F12 sebelumnya).
- **GWEN** (F9/F10/F11/F12/F15/F16): unit tengah tetap LT 72. Ujung kanan
  (unit 01) di semua blok itu LT **106,1** (`GWEN_HOOK`). Ujung kiri hanya
  hook di F9/F10 (unit 08, LT **112,1**, tipe baru `GWEN_HOOK8`) dan F15/F16
  (unit 08, LT 106,1 juga) — F11/F12 unit 09 di ujung kiri (sebelah
  LAPANGAN) BUKAN hook, tetap LT 72 biasa.
- **RUKO**: LT dibenarkan jadi **60** (lebar x panjang persil, sebelumnya
  salah pakai 12 yang sebenarnya cuma salah satu sisi kotaknya). Luas
  bangunan (LB) ruko bertingkat belum ada datanya, jadi dikosongkan
  (popup cuma menampilkan LT, bukan angka LB yang dikarang).
- **E7**: dua unit yang datanya diketahui (05 Show Unit, 06 SOLD)
  sekarang tercatat LT 90 (ukuran standar), sisanya tetap tanpa data.
- **E8** unit 01 (HOLD/belum dijual, jadi tidak pernah muncul di popup)
  tetap dibenarkan datanya jadi LT 133,1 untuk konsistensi.
- Popup sekarang bisa menampilkan **LT saja** (tanpa LB) kalau cuma LT
  yang diketahui, bukan disembunyikan total — lihat `upType` di `js/app.js`.

Untuk beberapa varian hook yang baru dipecah (mis. `GWEN_HOOK8`, tiga
`ANGELINE_HOOK_F6/F7/F8`) belum ada harga resmi tersendiri di pricelist,
jadi sementara memakai harga dari tipe "Hook" resmi terdekat di keluarga
yang sama (bukan angka karangan baru) — perlu dikonfirmasi ulang kalau
ada pricelist yang lebih detail per persil.

## Show Unit (dulu "Rumah Contoh"/RC)

Label unit contoh yang bisa dilihat langsung sekarang disebut **"Show
Unit"** di semua tempat (badge status di popup, legenda, dan label kecil
di peta) — sebelumnya "Rumah Contoh"/"RC". Cuma soal penyebutan, tidak
mengubah status data (`HOLD` + `statusLabel` tetap sama).

## Foto render tampak depan unit

Popup bisa menampilkan foto render tampak depan di bagian atas kartu, kalau
tipe unit itu punya foto. Ini opsional per **tipe rumah**, bukan per unit
fisik — semua unit dengan tipe yang sama (termasuk varian hook, yang cuma
beda ukuran tanah, bukan beda desain) otomatis pakai foto yang sama, jadi
tidak perlu ratusan foto terpisah. Sejauh ini baru **ANGELINE** yang punya
foto (`assets/renders/angeline.jpg` untuk unit reguler,
`assets/renders/angeline-hook.jpg` untuk semua varian hook-nya).

Untuk menambah foto tipe lain: taruh file gambarnya di `assets/renders/`
(disarankan sudah di-crop/dikompres ke lebar ~900px, JPG quality ~80 —
cukup untuk ditampilkan di kartu popup selebar ~320px, dan ukurannya kecil,
~100-150KB per foto), lalu tambahkan field `render="assets/renders/nama.jpg"`
di entri `TYPES` yang sesuai di `scripts/generate_data.py`, lalu jalankan
ulang generator-nya. Tipe tanpa field `render` (default) popup-nya tetap
tampil seperti biasa tanpa foto.

## Tampilan 3D rumah (tautan ke aplikasi lain)

Popup unit punya tombol **"Lihat Tampilan 3D"** yang membuka overlay layar penuh
(peta digelapkan + blur). Isinya diatur per **tipe** di `js/models.js`
(`window.HOUSE_VIEWS`), tanpa perlu generate ulang data:

- `url` berisi link embed dari aplikasi lain (Sketchfab, Spline, Matterport,
  Kuula, dll.) -> dibuka di iframe.
- `url` berakhiran `.glb`/`.gltf` (file di `assets/models/` atau URL https) ->
  ditampilkan dengan `<model-viewer>` (bisa diputar/zoom).
- `url: "builtin:<nama>"` (arnica, arnica-hook, bianca, bianca-hook, gwen, gwen-hook, darlene, darlene-hook, angeline, angeline-hook, ruko) -> model 3D buatan sendiri (`js/house3d.js`, Three.js lokal di `js/vendor/`), bisa diputar & di-zoom. Perlu dibuka lewat server (bukan file://); kalau gagal, jatuh ke foto render.
- `url: null` -> sementara menampilkan foto render tipe itu (melayang).

Kunci memakai awalan nama tipe, jadi `"ANGELINE"` juga berlaku untuk varian Hook.

## Interior 3D (New Gwen)

(Perbaikan: kamera tiap ruangan sekarang benar-benar berada di dalam ruangannya; lemari kamar utama yang sebelumnya tergeletak karena terputar dibangun ulang sebagai rak terbuka berdiri.)

(Disamakan lagi dengan video house tour New Gwen: lantai beige mengkilap, sofa abu muda, karpet abstrak hitam-putih, meja makan marmer putih
dengan kursi abu-biru, tanaman berbunga di pot emas, dapur dengan lukisan botanikal.)

Untuk tipe yang punya interior (`window.HOUSE_INTERIORS` di `js/models.js`, sekarang hanya **ARNICA** (interior New Gwen dinonaktifkan sementara)),
overlay 3D punya dua tab: **Tampak Luar** dan **Interior**. Interior (`js/interior-newgwen.js`) adalah ruangan 3D yang bisa
dilihat sekeliling dengan menggeser, dengan tombol pindah ruangan (Ruang Tamu, Makan, Kamar Anak, Kamar Utama, Kamar Mandi,
Dapur) dan foto asli unit contoh F5-08 per ruangan (`assets/interior/new-gwen/`, dibuka besar saat diketuk).

Denah dan perabot dibuat dari 14 foto unit contoh; ukuran ruang (5,4 x 9,0 m) adalah perkiraan. Untuk menambah interior tipe
lain: buat modul baru dengan pola yang sama, lalu daftarkan di `HOUSE_INTERIORS`.

### Interior ARNICA (denah opsi Pool + foto unit contoh)

Kamar mandi lantai 1 dan 2 serta ruang santai lantai 2 disamakan dengan video house tour (frame videonya jadi foto di pojok kanan atas):
ubin bata putih berlantai gelap, aksesori hitam, cermin bulat, pemanas air Modena, meja konsol walnut sepanjang pagar tangga.

Tombol **Tampak Depan** di Interior memakai model tampak luar Arnica yang sama persis (`buildArnica` di `js/house3d.js`), jadi fasad
nya identik dengan tab Tampak Luar.

Foto asli unit contoh ada di `assets/interior/` tetapi **tidak ditampilkan** di overlay (permintaan); yang tampil di pojok kanan atas hanya
denah lantai Arnica. Untuk menampilkannya lagi, kembalikan baris `r.photos` di `onRoom` pada `js/app.js`. Model disamakan dengan foto: lemari walnut berlaci putih, dinding lamel krem, kepala ranjang kain abu,
kolam bermozaik biru dengan tangga stainless dan dek kayu, serta dapur berlemari walnut dengan backsplash marmer. Ruang tamu dan
makan juga mengikuti foto: sofa hijau-abu, meja makan bundar hitam, lemari di bawah tangga (dispenser + microwave), dinding TV kayu
terang dengan lamel walnut, rak marmer berlampu, dan lampu gantung cincin emas; kamar lantai 1 berkasur single berkepala biru tua.

`js/interior-arnica-pool.js` dibuat dari denah lantai 1 yang diberikan pemilik data (`assets/interior/arnica-pool/denah.jpg`):
carport + taman, ruang tamu & makan dengan tangga, kamar mandi, kamar tidur, dapur terbuka dengan teras kayu, dan **kolam renang
di belakang yang tanpa atap**. Tombol **Tampak Atas** membuka atap sehingga seluruh denah dan kolam terlihat. Lantai 2 (denah `assets/interior/arnica-pool/denah-lt2.jpg`)
sudah ada: ruang santai di samping tangga, dua kamar tidur dengan lemari, kamar mandi, balkon di depan, dan atap slate
di atas kamar belakang lantai 1; tombol **Denah Lt. 1 / Lt. 2** membuka atap tiap lantai. Berlaku untuk semua unit ARNICA non-Hook; saat ini unit di peta bertipe Garden, jadi
interior ini adalah denah opsi Pool untuk persil yang sama. Varian Hook belum punya denah, jadi tidak menampilkan tab Interior.

## Mengedit data

`js/data.js` adalah file yang di-generate. Untuk mengubah data (status unit,
harga, jumlah unit per blok, dll.), cara paling rapi adalah mengedit ulang
generator-nya lalu menjalankannya kembali — atau langsung edit `js/data.js`
untuk perubahan kecil (aman, karena file ini murni data, dibaca oleh
`js/app.js`).
