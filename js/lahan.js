// Kavling yang tercetak samar di masterplan (belum dibuka, belum ada di data.js). Koordinat piksel masterplan.jpg (1414 x 2000).
// Dipakai peta 2D (app.js) dan kawasan 3D (kawasan.js). x: garis pembagi, y: atas-bawah, no: nomor kiri ke kanan; v = blok tegak.
window.MASTERPLAN_LAHAN = [
  { id: "E5", x: [512, 552, 577, 601, 626, 650, 675, 714], y: [638, 693], no: ["08", "07", "06", "05", "03", "02", "01"], r: "t" },
  { id: "E6", x: [512, 552, 577, 601, 626, 650, 675, 714], y: [693, 757], no: ["08", "07", "06", "05", "03", "02", "01"], r: "b" },
  { id: "E9", x: [516, 560, 585, 609, 634, 658, 683, 720], y: [953, 1015], no: ["08", "07", "06", "05", "03", "02", "01"], r: "t" },
  { id: "E10", x: [516, 560, 585, 609, 634, 658, 683, 720], y: [1015, 1067], no: ["08", "07", "06", "05", "03", "02", "01"], r: "b" },
  { id: "E11", x: [485, 510, 535, 560, 584, 609, 634, 659, 684, 709], y: [1098, 1149], no: ["10", "09", "08", "07", "06", "05", "03", "02", "01"] },
  { id: "F3", x: [485, 510, 535], y: [1149, 1198], no: ["10", "09"] },
  { id: "E2", v: true, x: [753, 815], y: [802, 826.7, 851.5, 876.2, 900.9, 925.6, 950.4, 975.1, 999.8, 1024.5, 1049.3, 1074], no: ["01", "02", "03", "05", "06", "07", "08", "09", "10", "11", "12"] },
  { id: "E3", poly: [[[478, 557], [504, 553.500], [510, 603], [480, 608]], [[504, 553.500], [531, 550], [537, 599], [510, 603]]], no: ["16", "15"] },
  { id: "A", poly: [[[478, 507], [499, 504], [505, 552.500], [478, 556]], [[499, 504], [520, 501.500], [526, 550], [505, 552.500]]], no: ["23", "22"] },
];
/** Lebar jalan (ROW) yang tertulis di masterplan: garis ukur [x0, y0, x1, y1] melintang jalan. */
window.MASTERPLAN_ROW = [
  { m: "19", at: [890, 512], line: [868, 512, 921, 512], label: [891, 500], nama: "Jalan masuk utama" },
  { m: "14", at: [884, 640], line: [864, 640, 921, 640], label: [886, 640], rot: -90, nama: "Boulevard utama" },
  { m: "11", at: [899, 1000], line: [877, 1000, 921, 1000], label: [899, 1144], rot: -90, nama: "Jalan utama blok C1 dan C2" },
  { m: "10", at: [901, 1705], line: [880, 1705, 921, 1705], label: [903, 1709], rot: -90, nama: "Jalan utama blok D1 dan D2" },
  { m: "9", at: [617, 773], line: [600, 757, 600, 793], label: [616, 773], nama: "Jalan antarblok" },
  { m: "9", at: [742, 1330], line: [724, 1330, 757, 1330], label: [740, 1290], rot: -90, nama: "Jalan antarblok" },
  { m: "8,5", at: [620, 1657], line: [600, 1641, 600, 1674], label: [619, 1659], nama: "Jalan antarblok" },
  { m: "8", at: [506, 1590], line: [494, 1590, 524, 1590], label: [509, 1592], rot: -90, nama: "Jalan lingkungan" },
];
