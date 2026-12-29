// Pop-up WhatsApp: tombol mengambang + kartu chat. Semua klik lewat satu fungsi waTrack() supaya nanti mudah dipasang
// tracking (GA4 / GTM dataLayer / Meta Pixel / TikTok / endpoint sendiri). Sekarang event dikirim ke yang tersedia saja.
(function () {
  "use strict";
  var CFG = {
    number: "6282330034200",                       // +62 823-3003-4200 (format wa.me: tanpa + / spasi / strip)
    title: "Shaistanaya City",
    greeting: "Halo! 👋 Ada yang bisa kami bantu? Tanya soal unit, harga, atau jadwal survei di sini.",
    message: "Halo, saya tertarik dengan Shaistanaya City. Mohon info lebih lanjut.",
    unitMessage: "Halo, saya tertarik dengan unit {unit} di Shaistanaya City. Mohon info lebih lanjut.",
    autoOpenMs: 8000,                              // kartu terbuka otomatis sekali per sesi; 0 = mati
    retryMs: 5000                                  // jeda buka-otomatis setelah kartu unit / tampilan 3D ditutup
  };

  // ---- TRACKING (titik pasang) ----
  // name: wa_popup_open | wa_popup_close | wa_click ; params: { source, unit, url }
  function waTrack(name, params) {
    params = params || {};
    try { if (typeof window.waOnTrack === "function") window.waOnTrack(name, params); } catch (e) {}
    try { if (Array.isArray(window.dataLayer)) window.dataLayer.push(Object.assign({ event: name }, params)); } catch (e) {}
    try { if (typeof window.gtag === "function") window.gtag("event", name, params); } catch (e) {}
    try { if (typeof window.fbq === "function" && name === "wa_click") window.fbq("track", "Contact", params); } catch (e) {}
  }
  window.waTrack = waTrack;

  function currentUnit() {                         // kode unit yang sedang dibuka di popup unit (jika ada)
    var pop = document.getElementById("unit-popup"), code = document.getElementById("up-code");
    if (pop && !pop.hidden && code) { var t = (code.textContent || "").trim(); if (t && t !== "—") return t; }
    return "";
  }
  function buildUrl(unit) {
    var text = unit ? CFG.unitMessage.replace("{unit}", unit) : CFG.message;
    return "https://wa.me/" + CFG.number + "?text=" + encodeURIComponent(text);
  }

  var root = document.createElement("div");
  root.className = "wa";
  root.innerHTML =
    '<div class="wa__card" id="wa-card" hidden role="dialog" aria-label="Chat WhatsApp">' +
      '<div class="wa__head"><div class="wa__avatar" aria-hidden="true">' + icon() + '</div>' +
        '<div class="wa__who"><strong>' + CFG.title + '</strong></div>' +
        '<button type="button" class="wa__x" id="wa-x" aria-label="Tutup">&times;</button></div>' +
      '<div class="wa__body"><div class="wa__bubble">' + CFG.greeting + '</div></div>' +
      '<a class="wa__cta" id="wa-cta" target="_blank" rel="noopener noreferrer" href="' + buildUrl("") + '">' + icon() + '<span>Chat via WhatsApp</span></a>' +
    '</div>' +
    '<button type="button" class="wa__fab" id="wa-fab" aria-label="Chat WhatsApp" aria-expanded="false">' + icon() + '<span class="wa__dot" id="wa-dot"></span></button>';
  document.body.appendChild(root);

  var card = root.querySelector("#wa-card"), fab = root.querySelector("#wa-fab"), cta = root.querySelector("#wa-cta"), dot = root.querySelector("#wa-dot");

  function open(source) {
    cta.href = buildUrl(currentUnit());
    card.hidden = false; fab.setAttribute("aria-expanded", "true"); dot.hidden = true;
    waTrack("wa_popup_open", { source: source || "fab", unit: currentUnit() });
  }
  function close(source) {
    if (card.hidden) return;
    card.hidden = true; fab.setAttribute("aria-expanded", "false");
    waTrack("wa_popup_close", { source: source || "button" });
  }
  fab.addEventListener("click", function () { pending = false; card.hidden ? open("fab") : close("fab"); });
  root.querySelector("#wa-x").addEventListener("click", function () { close("x"); });
  cta.addEventListener("click", function () {
    var unit = currentUnit(); cta.href = buildUrl(unit);
    waTrack("wa_click", { source: "popup", unit: unit, url: cta.href });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close("esc"); });

  // Kartu tidak boleh menutupi kartu unit / tampilan 3D: saat salah satunya terbuka, kartu menutup sendiri dan
  // buka-otomatis ditunda sampai pengunjung kembali ke peta selama retryMs. Tombol bulat tetap bisa diketuk kapan saja.
  var watched = ["unit-popup", "house-view"].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  function busy() { return watched.some(function (el) { return !el.hidden; }); }
  var timer = 0, pending = false;
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(function () {
    if (!pending || busy()) return;                // masih sibuk: dijadwalkan lagi saat kartu unit / 3D ditutup
    pending = false; if (card.hidden) open("auto");
    try { sessionStorage.setItem("wa_seen", "1"); } catch (e) {}
  }, ms); }
  var wasBusy = busy();
  var mo = new MutationObserver(function () {
    var b = busy(); if (b === wasBusy) return; wasBusy = b;
    if (b) { clearTimeout(timer); close("unit_open"); } else if (pending) schedule(CFG.retryMs);
  });
  watched.forEach(function (el) { mo.observe(el, { attributes: true, attributeFilter: ["hidden"] }); });
  if (CFG.autoOpenMs) {
    var seen = false; try { seen = sessionStorage.getItem("wa_seen") === "1"; } catch (e) {}
    if (!seen) { pending = true; schedule(CFG.autoOpenMs); }
  }

  function icon() {
    return '<svg viewBox="0 0 32 32" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M16.04 3C9.4 3 4 8.4 4 15.03c0 2.12.55 4.19 1.6 6.01L4 29l8.14-1.56a12 12 0 0 0 3.9.65h.01C22.68 28.09 28 22.69 28 16.06 28 9.4 22.68 3 16.04 3zm0 22.04h-.01a10 10 0 0 1-5.1-1.4l-.37-.22-4.83.93.96-4.7-.24-.38a9.96 9.96 0 0 1-1.53-5.24c0-5.5 4.5-9.97 10.03-9.97 5.52 0 10.02 4.47 10.02 9.98 0 5.5-4.5 9.99-10.03 9.99zm5.5-7.47c-.3-.15-1.78-.88-2.06-.98-.27-.1-.47-.15-.67.15-.2.3-.77.98-.95 1.18-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.6.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.5.7.3 1.26.48 1.7.62.72.23 1.37.2 1.88.12.57-.08 1.78-.73 2.03-1.43.25-.7.25-1.3.17-1.43-.07-.12-.27-.2-.57-.35z"/></svg>';
  }
})();
