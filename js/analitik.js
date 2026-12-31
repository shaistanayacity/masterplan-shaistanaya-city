// Google Analytics (G-QZNTF12FC9) untuk tur: memakai tag Google yang sama dengan website utama (dipasang di sana oleh plugin Site Kit), jadi datanya masuk ke laporan yang sama. Tag itu juga terhubung ke Google Ads AW-16766002194, seperti di website utama.
// Kejadian: page_view (otomatis), tur_mulai, masterplan_buka, unit_lihat, rumah_datangi, rumah_masuk, ditambah wa_form_open, wa_form_close, wa_lead_submit, wa_click dari js/whatsapp.js.
// Nama dan nomor WhatsApp pengunjung tidak pernah dikirim.
(function () {
  "use strict";
  var TAG = "GT-KDZRGLGB", RESMI = ["shaistanayacity.com", "www.shaistanayacity.com", "masterplanshaistanayacity.vercel.app"];
  if (RESMI.indexOf(location.hostname) < 0) return;                                          // preview dan uji coba tidak ikut dihitung
  window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  var gtag = window.gtag;
  // sama dengan website utama: pengunjung Eropa tidak dilacak dengan cookie tanpa izin
  gtag("consent", "default", { ad_personalization: "denied", ad_storage: "denied", ad_user_data: "denied", analytics_storage: "denied", region: ["AT", "BE", "BG", "CH", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GB", "GR", "HR", "HU", "IE", "IS", "IT", "LI", "LT", "LU", "LV", "MT", "NL", "NO", "PL", "PT", "RO", "SE", "SI", "SK"] });
  gtag("js", new Date()); gtag("set", "linker", { domains: ["shaistanayacity.com", "masterplanshaistanayacity.vercel.app"] }); gtag("config", TAG);
  var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + TAG; document.head.appendChild(s);

  var kirim = function (nama, isi) { try { gtag("event", nama, isi || {}); } catch (e) { /* tidak boleh mengganggu tur */ } }, teks = function (id) { var e = document.getElementById(id); return e ? e.textContent.trim() : ""; }, sudah = {};
  var klik = { "pilih-tur": "tur_mulai", "kw-open": "tur_mulai", "pilih-peta": "masterplan_buka" };
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button"); if (!b) return;
    if (klik[b.id]) kirim(klik[b.id]); else if (b.id === "up-datangi") kirim("rumah_datangi", { unit: teks("up-code"), tipe: teks("up-type").split(" · ")[0] });
  }, true);
  window.addEventListener("sc:unit", function (e) { var d = e.detail || {}; kirim("unit_lihat", { unit: d.code, tipe: d.type, cluster: d.cluster }); });
  window.addEventListener("sc:room", function () { var u = teks("hv-code"); if (!u || sudah[u]) return; sudah[u] = 1; kirim("rumah_masuk", { unit: u, tipe: teks("hv-type") }); });          // sekali per rumah
})();
