// Dukungan stik game (PlayStation, Xbox, Nintendo, dan stik USB/Bluetooth lain yang dikenali peramban). Stik kiri/kanan dan pelatuk dibaca langsung oleh
// js/kawasan-view.js, js/interior-newgwen.js, dan js/house3d.js lewat objek `pad`; tombol di sini menekan tombol layar yang sudah ada, dan menu dijelajahi dengan D-pad.
export const pad = { ada: false, lx: 0, ly: 0, rx: 0, ry: 0, gas: 0, rem: 0, lari: false, henti: false };
const nol = () => Object.assign(pad, { lx: 0, ly: 0, rx: 0, ry: 0, gas: 0, rem: 0, lari: false, henti: false });
const $ = (q, r = document) => r.querySelector(q), body = document.body, tampak = (e) => { if (!e || e.hidden || !e.getClientRects().length) return false; const s = getComputedStyle(e); return s.visibility !== "hidden" && +s.opacity > .05 && s.pointerEvents !== "none"; };
const klik = (e) => { if (tampak(e) && !e.disabled) { e.click(); return true; } return false; }, sumbu = (v) => { const a = Math.abs(v || 0); return a < .16 ? 0 : Math.sign(v) * Math.pow((a - .16) / .84, 1.5); };
const NAMA = { ps: ["✕", "○", "□", "△"], xbox: ["A", "B", "X", "Y"], nintendo: ["B", "A", "Y", "X"] };
const merek = (id) => /054c|sony|playstation|dualsense|dualshock/i.test(id) ? "ps" : /057e|nintendo|joy-con|pro controller/i.test(id) ? "nintendo" : /^wireless controller/i.test(id) ? "ps" : "xbox";
export const tombol = () => NAMA[pad.merek || "xbox"];

// ---------- layar yang sedang aktif ----------
function layar() {
  const lead = $("#lead"); if (tampak(lead)) return { k: "menu", r: lead, utama: $("input", lead), tutup: () => klik($(".lead__later", lead)) || klik($(".lead__x", lead)) };
  const foto = $("#hv-lightbox"); if (tampak(foto)) return { k: "menu", r: foto, tutup: () => foto.click(), utama: foto };
  const rumah = $("#house-view"), tur = $("#kawasan");
  if (!rumah.hidden) { const sh = $(".hv-sheet.is-open", rumah); if (sh) return { k: "menu", r: sh, tutup: () => klik($("[data-x]", sh)) || klik($(".hv-bar button:last-child", rumah)) }; const j = $("#hv-body .hv-joy"); return { k: j && j.style.display !== "none" ? "dalam" : "putar", r: rumah, tutup: () => klik($("#hv-close")) }; }
  if (!tur.hidden) {
    const h = $(".kw-help", tur); if (h) return { k: "menu", r: h, utama: $("button", h) }; if ($(".kw-load", tur)) return { k: "tunggu", r: tur, tutup: () => klik($("#kw-close")) }; const sh = $(".hv-sheet.is-open", tur); if (sh) return { k: "menu", r: tur, utama: $(".hv-sheet__row", sh), saring: (e) => sh.contains(e) || !!e.closest(".house-view__bar"), tutup: () => klik($("[data-x]", sh)) };
    const b = $("#kw-body"); return { k: b.classList.contains("main-basket") ? "main" : "tur", r: tur, b };
  }
  const cari = $("#cari"); if (!cari.hidden) return { k: "menu", r: cari, utama: $("#cari-blok button"), tutup: () => klik($("#cari-tutup")) }; const pu = $("#unit-popup"); if (!pu.hidden) return { k: "menu", r: pu, utama: tampak($("#up-view3d")) ? $("#up-view3d") : null, tutup: () => klik($("#unit-popup-close")) };
  const pl = $("#pilihan"); if (!pl.hidden) return { k: "menu", r: pl, utama: $("#pilih-tur") }; return { k: "menu", r: body, utama: $("#cari-buka"), peta: true };
}
// ---------- sorotan menu ----------
let fokus = null; const lepas = () => { if (fokus) fokus.classList.remove("stik-fokus"); fokus = null; }, sorot = (e) => { lepas(); if (!e) return; fokus = e; e.classList.add("stik-fokus"); e.focus({ preventScroll: true }); e.scrollIntoView({ block: "nearest", inline: "nearest" }); };
const calon = (L) => [...L.r.querySelectorAll("button, a[href], input, select")].filter((e) => !e.disabled && tampak(e) && (!L.saring || L.saring(e)));
function geser(L, dx, dy) {
  const C = calon(L); if (!C.length) return; if (!fokus || !C.includes(fokus)) return sorot(C.includes(L.utama) ? L.utama : C[0]); const a = fokus.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let b = null, bd = 1e9;
  C.forEach((e) => { if (e === fokus) return; const r = e.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, maju = x * dx + y * dy, samping = Math.abs(x * dy) + Math.abs(y * dx); if (maju < 4) return; const d = maju + samping * 2.2; if (d < bd) { bd = d; b = e; } }); if (b) sorot(b);
}
// ---------- pesan singkat saat stik tersambung / terputus ----------
let pesan = null; const kabar = (t) => { if (!pesan) { pesan = document.createElement("div"); pesan.className = "stik-pesan"; pesan.setAttribute("role", "status"); body.appendChild(pesan); } pesan.textContent = t; pesan.classList.add("is-on"); clearTimeout(kabar.t); kabar.t = setTimeout(() => pesan.classList.remove("is-on"), 2400); };
const pakai = (v) => { if (body.classList.contains("stik") === v) return; body.classList.toggle("stik", v); if (!v) lepas(); window.dispatchEvent(new CustomEvent("sc:stik")); };
["pointerdown", "keydown"].forEach((n) => addEventListener(n, (e) => { if (e.isTrusted) pakai(false); }, true));

const spasi = (n) => window.dispatchEvent(new KeyboardEvent(n, { code: "Space", key: " " }));
let dulu = [], raf = 0, ulang = 0, arah = "", tahan = false, lk = "", idx = -1;
function baca() { const G = navigator.getGamepads ? [...navigator.getGamepads()].filter((g) => g && g.connected && g.buttons.length >= 4) : []; return G.find((g) => g.buttons.some((b) => b.pressed)) || G.find((g) => g.index === idx) || G.find((g) => g.mapping === "standard") || G[0] || null; }
function lepasLempar() { if (tahan) { tahan = false; spasi("keyup"); } }
function langkah(t) {
  raf = requestAnimationFrame(langkah); const g = baca(); if (!g) { putus(); return; } if (g.index !== idx || !pad.merek) { idx = g.index; pad.merek = merek(g.id); const n = NAMA[pad.merek]; body.style.setProperty("--stik-a", `"${n[0]}"`); body.style.setProperty("--stik-b", `"${n[1]}"`); }
  const p = g.buttons.map((b) => b.pressed || b.value > .5), tekan = (i) => p[i] && !dulu[i], ax = g.axes, dx = (p[15] ? 1 : 0) - (p[14] ? 1 : 0), dy = (p[12] ? 1 : 0) - (p[13] ? 1 : 0), lx = sumbu(ax[0]), ly = -sumbu(ax[1]), rx = sumbu(ax[2]), ry = sumbu(ax[3]), gas = g.buttons[7] ? g.buttons[7].value : 0, rem = g.buttons[6] ? g.buttons[6].value : 0;
  if (p.some((v, i) => v && !dulu[i]) || Math.hypot(lx, ly) > .2 || Math.hypot(rx, ry) > .2) pakai(true);
  const L = layar(), baru = L.k + (L.r.id || L.r.className) !== lk; lk = L.k + (L.r.id || L.r.className); if (baru) { lepas(); if (L.k !== "main") lepasLempar(); } nol();
  if (body.classList.contains("stik")) {
    const menu = L.k === "menu", D = menu || L.k === "putar";
    if (menu && (baru || !fokus || !tampak(fokus)) && !L.peta) { const C = calon(L); sorot(C.includes(L.utama) ? L.utama : C[0]); }
    if (D) { const x = dx || (menu && Math.abs(lx) > .45 && Math.abs(lx) > Math.abs(ly) ? Math.sign(lx) : 0), y = x ? 0 : dy || (menu && Math.abs(ly) > .45 ? Math.sign(ly) : 0), a = x + "," + y; if (a === "0,0") arah = ""; else if (a !== arah || t > ulang) { ulang = t + (a !== arah ? 380 : 130); arah = a; geser(L, x, -y); } }
    if (menu) {
      if (tekan(0)) { if (fokus && tampak(fokus)) { const e = fokus; e.click(); } else if (L.utama) klik(L.utama) || L.utama.click(); } if (tekan(1) && L.tutup) L.tutup();
      const s = L.r.classList.contains("hv-sheet") ? L.r : $(".hv-sheet.is-open", L.r) || $(".cari__in, .kw-help__in", L.r); if (Math.abs(ry) > .05) (s || document.scrollingElement).scrollBy(0, ry * 18); if (L.peta && tekan(9)) klik($("#kw-open"));
    } else if (L.k === "tunggu") { if (tekan(1)) L.tutup(); } else {
      Object.assign(pad, { rx, ry, gas, rem, lari: !!(p[5] || p[10]) }); if (L.k !== "putar") { pad.lx = Math.max(-1, Math.min(1, lx + dx)); pad.ly = Math.max(-1, Math.min(1, ly + dy)); } else { pad.rx = Math.max(-1, Math.min(1, rx + lx)); pad.ry = Math.max(-1, Math.min(1, ry - ly)); }
      const bar = (i) => klik($(`.hv-bar button:nth-child(${i})`, L.r)); if (L.k !== "main" && tekan(3)) klik($("[data-suasana]", L.r));
      if (L.k === "tur") {
        const kartu = $(".kw-card", L.b), ada = tampak(kartu); if (tekan(0)) { if (!klik($(".kw-tap button", L.b))) if (ada) klik($(".kw-card__row .is-main", kartu)) || klik($(".kw-card__row button", kartu)); else klik($(".kw-near", L.b)); }
        if (tekan(1) && ada) klik($(".kw-card__x", kartu)); else pad.henti = !!p[1] && !ada; const m = L.b.dataset.mode; if (tekan(2)) bar(m === "motor" ? 2 : 1); if (tekan(4)) bar(m === "atas" ? 1 : 3); if (tekan(9)) bar(4);
      } else if (L.k === "main") {
        const T = p[0] || gas > .5; if (T && !tahan) { tahan = true; spasi("keydown"); } else if (!T) lepasLempar(); pad.gas = pad.rem = 0; if (tekan(1)) { lepasLempar(); klik([...L.b.querySelectorAll(".bk-keluar")].find(tampak)); }
        const A = [...L.b.querySelectorAll(".al-pilih button")].filter(tampak), i = A.findIndex((e) => e.classList.contains("is-on")); if (A.length && (tekan(4) || tekan(5))) A[(i + (tekan(5) ? 1 : -1) + A.length) % A.length].click();
      } else if (L.k === "dalam") { if (tekan(0)) klik($(".hv-stairs", L.r)); if (tekan(1)) L.tutup(); if (tekan(2)) bar(1); if (tekan(9)) bar(3); }
      else { if (tekan(0)) { if (fokus && tampak(fokus)) fokus.click(); else if (!bar(2)) klik($('#hv-tabs [data-mode="dalam"]')); } if (tekan(1)) L.tutup(); if (tekan(9)) bar(3); }
    }
  }
  dulu = p;
}
function putus() { cancelAnimationFrame(raf); raf = 0; if (!pad.ada) return; pad.ada = false; pad.merek = ""; idx = -1; nol(); lepasLempar(); dulu = []; pakai(false); kabar("Stik terputus"); }
function sambung() { if (raf || !baca()) return; pad.ada = true; dulu = []; kabar("Stik terhubung"); raf = requestAnimationFrame(langkah); }
addEventListener("gamepadconnected", sambung); addEventListener("gamepaddisconnected", () => { if (!baca()) putus(); }); setInterval(() => { if (!raf) sambung(); }, 1500); sambung();
