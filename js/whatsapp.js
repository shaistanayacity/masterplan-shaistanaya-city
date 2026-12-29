// Pop-up lead WhatsApp, cara main sama dengan virtualsurveyshaistanayacity.vercel.app: tiap everySeconds detik pengunjung menjelajah,
// muncul form nama + nomor. Data disimpan ke Supabase (tabel leads_virtualsurvey, diteruskan otomatis ke CRM) SEBELUM WhatsApp dibuka,
// jadi lead tetap tercatat walau pengunjung tidak menekan kirim. "Nanti saja" menutup, lalu muncul lagi sampai form diisi.
// Tombol bulat WhatsApp membuka form yang sama; kalau sudah pernah mengisi, langsung ke WhatsApp.
(function () {
  "use strict";
  var CFG = {
    number: "6282330034200",                       // +62 823-3003-4200 (format wa.me: tanpa + / spasi / strip)
    brand: "Shaistanaya City",
    everySeconds: 60,                              // jeda pop-up otomatis; 0 = mati (tombol bulat tetap jalan)
    openWhatsApp: true,                            // false = hanya simpan, tanpa membuka WhatsApp
    // publishable key: aman untuk publik (pengunjung hanya bisa MENAMBAH baris, tidak bisa membaca)
    supabase: { url: "https://onulndjicgdopsmtdoei.supabase.co", key: "sb_publishable_o_Z91MJPmAYjb4Kz2lG3VQ_8ssYhGF_", table: "leads_virtualsurvey" }
  };
  var KEY = "sc_lead_v1";
  function read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }

  // ---- TRACKING iklan (GA4 / GTM / Meta Pixel, kalau nanti dipasang) ----
  // name: wa_form_open | wa_form_close | wa_lead_submit | wa_click ; params: { source, unit, saved }. Nama & nomor TIDAK ikut dikirim.
  function waTrack(name, params) {
    params = params || {};
    try { if (typeof window.waOnTrack === "function") window.waOnTrack(name, params); } catch (e) {}
    try { if (Array.isArray(window.dataLayer)) window.dataLayer.push(Object.assign({ event: name }, params)); } catch (e) {}
    try { if (typeof window.gtag === "function") window.gtag("event", name, params); } catch (e) {}
    try { if (typeof window.fbq === "function" && name === "wa_lead_submit") window.fbq("track", "Lead", params); } catch (e) {}
    try { if (typeof window.fbq === "function" && name === "wa_click") window.fbq("track", "Contact", params); } catch (e) {}
  }
  window.waTrack = waTrack;

  // ---- Unit & ruangan yang dilihat (dikirim app.js: sc:unit; penampil interior: sc:room) ----
  function tidy(t) { return String(t || "").replace(/[()]/g, "").replace(/^cluster\s+/i, "").toLowerCase().replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); }).replace(/\bE(\d)\b/i, "E$1").trim(); }
  var seen = [], cur = null;
  window.addEventListener("sc:unit", function (e) {
    var d = e.detail || {}; cur = seen.filter(function (u) { return u.code === d.code; })[0];
    if (!cur) { cur = { code: d.code, type: tidy(d.type), cluster: tidy(d.cluster), rooms: [] }; seen.push(cur); }
  });
  window.addEventListener("sc:room", function (e) {
    var r = String((e.detail || {}).label || "").replace(/\s*\(Lt\.\d\)/, ""); if (cur && r && cur.rooms.indexOf(r) < 0) cur.rooms.push(r);
  });
  function unitText(u) { return u.code + " " + u.type + (u.rooms.length ? ": " + u.rooms.join(", ") : ""); }

  // ---- UI ----
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var root = el("div", "wa"); root.innerHTML = '<button type="button" class="wa__fab" id="wa-fab" aria-label="Chat WhatsApp" aria-haspopup="dialog">' + icon() + '<span class="wa__dot" id="wa-dot"></span></button>';
  document.body.appendChild(root);
  var fab = root.firstChild, dot = root.querySelector("#wa-dot");
  var overlay = el("div", "lead"), card = el("form", "lead__card"); overlay.id = "lead";
  overlay.setAttribute("role", "dialog"); overlay.setAttribute("aria-modal", "true"); overlay.setAttribute("aria-labelledby", "lead-title"); card.noValidate = true;
  var logo = el("img", "lead__logo"); logo.src = "assets/logo-icon.png"; logo.alt = "";
  var xbtn = el("button", "lead__x", "×"); xbtn.type = "button"; xbtn.setAttribute("aria-label", "Tutup");
  var title = el("h2", "lead__title"); title.id = "lead-title";
  var lName = el("label", null, "Nama"), iName = el("input"), lPhone = el("label", null, "Nomor WhatsApp"), iPhone = el("input");
  iName.type = "text"; iName.name = "name"; iName.autocomplete = "name"; iName.placeholder = "Nama lengkap"; iName.maxLength = 60;
  iPhone.type = "tel"; iPhone.name = "phone"; iPhone.autocomplete = "tel"; iPhone.inputMode = "tel"; iPhone.placeholder = "08xx xxxx xxxx"; iPhone.maxLength = 20;
  lName.appendChild(iName); lPhone.appendChild(iPhone);
  var err = el("p", "lead__err"); err.setAttribute("role", "alert");
  var go = el("button", "lead__go", "Hubungi via WhatsApp"); go.type = "submit";
  var later = el("button", "lead__later", "Nanti saja"); later.type = "button";
  [xbtn, logo, el("p", "lead__eyebrow", "Tertarik?"), title, el("p", "lead__lead", "Tinggalkan kontak Anda. Tim kami akan menghubungi lewat WhatsApp dengan info unit dan simulasi."),
    lName, lPhone, err, go, later, el("p", "lead__note", "Dengan mengirim, Anda setuju dihubungi lewat WhatsApp. Data hanya untuk informasi unit.")].forEach(function (n) { card.appendChild(n); });
  overlay.appendChild(card); document.body.appendChild(overlay);
  var thanks = el("p", "lead__thanks"); thanks.setAttribute("role", "status"); document.body.appendChild(thanks);

  // ---- Timer: jalan saat tab aktif & form tertutup. Kartu unit (tombol "Lihat Tampilan 3D") tidak pernah ditutupi pop-up otomatis. ----
  var active = 0, total = 0, isOpen = false, backTo = null, popup = document.getElementById("unit-popup"), house = document.getElementById("house-view");
  function onCard() { return (popup && !popup.hidden && (!house || house.hidden)) || document.body.classList.contains("ada-pilihan") || document.body.classList.contains("tur-jalan"); }        // juga menunggu selama halaman pilihan tampil dan motor berjalan
  setInterval(function () {
    if (isOpen || document.hidden) return;
    total++; if (!CFG.everySeconds || read()) return;
    active++; if (active >= CFG.everySeconds && !onCard()) show("auto");
  }, 1000);

  function show(source) {
    isOpen = true; active = 0; dot.hidden = true; backTo = document.activeElement;
    title.textContent = "Suka dengan "; title.appendChild(el("em", null, (cur && cur.type ? cur.type : CFG.brand) + "?"));
    err.textContent = ""; iName.removeAttribute("aria-invalid"); iPhone.removeAttribute("aria-invalid"); overlay.classList.add("open");
    if (window.matchMedia && matchMedia("(pointer: fine)").matches) setTimeout(function () { if (isOpen) (iName.value ? iPhone : iName).focus(); }, 380);     // di HP keyboard tidak dipaksa muncul
    waTrack("wa_form_open", { source: source, unit: cur ? cur.code : "" });
  }
  function hide(source) {
    if (!isOpen) return; isOpen = false; active = 0; overlay.classList.remove("open"); if (overlay.contains(document.activeElement)) document.activeElement.blur();
    if (backTo && backTo.focus) try { backTo.focus({ preventScroll: true }); } catch (e) {}
    if (source) waTrack("wa_form_close", { source: source, unit: cur ? cur.code : "" });
  }
  [iName, iPhone].forEach(function (i) { i.addEventListener("input", function () { i.removeAttribute("aria-invalid"); err.textContent = ""; }); });
  later.addEventListener("click", function () { hide("later"); }); xbtn.addEventListener("click", function () { hide("x"); });
  document.addEventListener("keydown", function (e) { if (isOpen && e.key === "Escape") { e.stopPropagation(); hide("esc"); } }, true);
  overlay.addEventListener("pointerdown", function (e) { if (e.target === overlay) hide("backdrop"); });
  fab.addEventListener("click", function () { var L = read(); if (L && L.phone) openWa(L.name, L.phone, "fab"); else show("fab"); });

  // ---- Kirim ----
  function normPhone(v) { var d = String(v).replace(/\D/g, ""); if (d.indexOf("0") === 0) d = "62" + d.slice(1); else if (d.indexOf("8") === 0) d = "62" + d; return d; }
  function save(name, phone) {                      // resolve true bila tersimpan
    var S = CFG.supabase; if (!S || !S.url || !S.key) return Promise.resolve(false);
    var body = { name: name, phone: phone, unit: cur ? cur.type.slice(0, 80) || null : null, cluster: cur ? cur.cluster.slice(0, 80) || null : null,
      rooms: ("Dari MASTERPLAN interaktif. " + (seen.length ? "Unit dilihat: " + seen.slice().reverse().map(unitText).join(" | ") : "Belum membuka unit")).slice(0, 900),      // unit terakhir ditulis dulu
      duration_seconds: Math.min(86400, Math.round(total)), wa_opened: !!CFG.openWhatsApp };
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 9000);
    return fetch(S.url + "/rest/v1/" + S.table, { method: "POST", signal: ctl ? ctl.signal : undefined, keepalive: true,
      headers: { "Content-Type": "application/json", apikey: S.key, Authorization: "Bearer " + S.key, Prefer: "return=minimal" }, body: JSON.stringify(body)
    }).then(function (r) { clearTimeout(to); return r.ok; }, function () { clearTimeout(to); return false; });
  }
  function message(name, phone) {
    var last = seen.slice(-8);
    return "Halo Admin " + CFG.brand + ", saya " + name + " (+" + phone + ").\n" +
      (cur ? "Saya sedang melihat masterplan, unit *" + cur.code + "* (" + cur.type + (cur.cluster ? ", cluster " + cur.cluster : "") + ").\n" : "Saya sedang melihat masterplan interaktif.\n") +
      (last.length ? "Unit yang sudah saya lihat:\n" + last.map(function (u) { return "• " + unitText(u); }).join("\n") + "\n" : "") +
      "Lama melihat: ±" + Math.max(1, Math.round(total / 60)) + " menit.\nSaya tertarik, mohon info lebih lanjut. Terima kasih.";
  }
  function openWa(name, phone, source) {
    waTrack("wa_click", { source: source, unit: cur ? cur.code : "" });
    var url = "https://wa.me/" + CFG.number + "?text=" + encodeURIComponent(message(name, phone)), w = window.open(url, "_blank");
    if (w) { try { w.opener = null; } catch (er) {} } else window.location.href = url;                 // pop-up diblokir: buka di tab ini
  }
  card.addEventListener("submit", function (e) {
    e.preventDefault(); if (go.disabled) return;
    var name = iName.value.trim().replace(/\s+/g, " "), phone = normPhone(iPhone.value), bad = null;
    iName.removeAttribute("aria-invalid"); iPhone.removeAttribute("aria-invalid");
    if (name.length < 2) bad = iName; else if (phone.length < 9 || phone.length > 15) bad = iPhone;
    if (bad) { bad.setAttribute("aria-invalid", "true"); bad.focus(); err.textContent = bad === iName ? "Mohon isi nama Anda." : "Nomor WhatsApp belum benar. Contoh: 0812 3456 7890."; return; }
    go.disabled = later.disabled = true; var label = go.textContent; go.textContent = "Menyimpan…";
    save(name, phone).then(function (saved) {
      write({ name: name, phone: phone, saved: saved, at: Date.now() });                                 // sudah mengisi: pop-up otomatis berhenti
      var wa = CFG.openWhatsApp || !saved, first = name.split(" ")[0]; hide(); go.disabled = later.disabled = false; go.textContent = label;
      waTrack("wa_lead_submit", { unit: cur ? cur.code : "", saved: saved });
      thanks.textContent = !saved ? "Data belum tersimpan, jadi WhatsApp kami buka. Tinggal tekan kirim, " + first + "."
        : wa ? "Terima kasih, " + first + "! Data tersimpan. WhatsApp akan terbuka, tinggal tekan kirim." : "Terima kasih, " + first + "! Data tersimpan. Tim kami akan segera menghubungi Anda.";
      thanks.classList.add("show"); setTimeout(function () { thanks.classList.remove("show"); }, 6000);
      if (wa) openWa(name, phone, "form");
    });
  });

  function icon() {
    return '<svg viewBox="0 0 32 32" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M16.04 3C9.4 3 4 8.4 4 15.03c0 2.12.55 4.19 1.6 6.01L4 29l8.14-1.56a12 12 0 0 0 3.9.65h.01C22.68 28.09 28 22.69 28 16.06 28 9.4 22.68 3 16.04 3zm0 22.04h-.01a10 10 0 0 1-5.1-1.4l-.37-.22-4.83.93.96-4.7-.24-.38a9.96 9.96 0 0 1-1.53-5.24c0-5.5 4.5-9.97 10.03-9.97 5.52 0 10.02 4.47 10.02 9.98 0 5.5-4.5 9.99-10.03 9.99zm5.5-7.47c-.3-.15-1.78-.88-2.06-.98-.27-.1-.47-.15-.67.15-.2.3-.77.98-.95 1.18-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.6.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.5.7.3 1.26.48 1.7.62.72.23 1.37.2 1.88.12.57-.08 1.78-.73 2.03-1.43.25-.7.25-1.3.17-1.43-.07-.12-.27-.2-.57-.35z"/></svg>';
  }
})();
