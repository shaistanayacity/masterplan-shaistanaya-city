(function () {
  "use strict";

  const data = MASTERPLAN_DATA;
  const overlay = document.getElementById("mp-overlay");
  const stageInner = document.getElementById("stage-inner");
  const zoomTarget = document.getElementById("zoom-target");
  const zoomInBtn = document.getElementById("zoom-in");
  const zoomOutBtn = document.getElementById("zoom-out");
  const zoomResetBtn = document.getElementById("zoom-reset");

  const SVG_NS = "http://www.w3.org/2000/svg";
  const IMG_W = data.imageSize.width;
  const IMG_H = data.imageSize.height;
  // Legacy CSS px sizes from the old percentage-based HTML overlay (rendered at up
  // to 1100px container width) converted into fixed viewBox units, so text/strokes
  // keep the same relative size they always had -- just vector-sharp now.
  const VB = IMG_W / 1100;

  // .stage__inner never had an explicit height -- it simply grew to fit its content
  // (the image), which was harmless while zoom was a paint-only CSS transform. Now
  // that pan/zoom resizes .zoom-target's real box (see initPanZoom), .stage__inner
  // MUST have a size of its own, independent of that child, or it would grow right
  // along with it every time we zoom in -- a runaway feedback loop, since each
  // zoom step would read back its own already-enlarged height as the "base" size
  // for the next one. Pinning the aspect ratio keeps it a true fixed viewport.
  // Peta hanya menampilkan bagian kawasannya (tepi kosong masterplan dipotong) supaya kavling lebih besar. Semua koordinat tetap koordinat masterplan asli.
  const KV = IMG_W / 1414, CROP = { x: 340 * KV, y: 330 * KV, w: 780 * KV, h: 1645 * KV };      // KV: piksel masterplan.jpg -> satuan viewBox
  stageInner.style.aspectRatio = CROP.w + " / " + CROP.h;
  overlay.setAttribute("viewBox", [CROP.x, CROP.y, CROP.w, CROP.h].map((v) => v.toFixed(2)).join(" "));

  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const k in attrs) el.setAttribute(k, attrs[k]);
    }
    return el;
  }

  function pxBox(box) {
    return {
      left: (box.left / 100) * IMG_W,
      top: (box.top / 100) * IMG_H,
      width: (box.width / 100) * IMG_W,
      height: (box.height / 100) * IMG_H,
    };
  }

  // clipPath points are stored as % of the block/facility's own box (not the whole
  // image) -- re-expressed here as absolute viewBox pixel coordinates.
  function clipPathToAbsPoints(clipPath, box) {
    return clipPath.map(([px, py]) => [
      box.left + (px / 100) * box.width,
      box.top + (py / 100) * box.height,
    ]);
  }

  function clipPathToPoints(clipPath, box) {
    return clipPathToAbsPoints(clipPath, box)
      .map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2))
      .join(" ");
  }

  // Where a label (unit number, SOLD stamp, "SU" badge) should sit and how it should
  // tilt, derived straight from a cell's own true shape instead of a hardcoded angle:
  //  - cx/cy: the polygon's centroid (exact for these lots, since cv2.minAreaRect
  //    always produces a parallelogram, whose vertex average IS its centroid).
  //  - angle: whichever pair of parallel edges reads closest to horizontal -- the
  //    direction text in a left-to-right row of lots should follow. NOT simply the
  //    polygon's longer side: a narrow-frontage, deep lot (e.g. Ruko, ~5m wide x 12m
  //    deep) has its LONGER edge running front-to-back, perpendicular to the row, so
  //    picking "longest" there would orient labels sideways. Flipped 180 deg when it
  //    would otherwise print upside down.
  //  - width/height: the chosen edge's length ("along the row") and its neighbor's
  //    ("into the lot") -- the polygon's own rotated-frame size, smaller than its
  //    axis-aligned bounding box, so labels sized off these stay inside the tilted
  //    shape instead of the larger box.
  function getLabelTransform(points) {
    let sx = 0, sy = 0;
    points.forEach(([x, y]) => { sx += x; sy += y; });
    const cx = sx / points.length, cy = sy / points.length;

    const edges = points.map((p, i) => {
      const q = points[(i + 1) % points.length];
      const dx = q[0] - p[0], dy = q[1] - p[1];
      let angle = Math.atan2(dy, dx) * 180 / Math.PI;
      if (angle > 90) angle -= 180;
      else if (angle < -90) angle += 180;
      return { len: Math.hypot(dx, dy), angle };
    });
    let best = 0;
    edges.forEach((e, i) => { if (Math.abs(e.angle) < Math.abs(edges[best].angle)) best = i; });

    return {
      cx, cy,
      angle: edges[best].angle,
      width: edges[best].len,
      height: edges[(best + 1) % edges.length].len,
    };
  }

  const popup = document.getElementById("unit-popup");
  const popupBackdrop = document.getElementById("unit-popup-backdrop");
  const popupClose = document.getElementById("unit-popup-close");
  const upCode = document.getElementById("up-code");
  const upCluster = document.getElementById("up-cluster");
  const upStatus = document.getElementById("up-status");
  const upType = document.getElementById("up-type");
  const upAddr = document.getElementById("up-addr");
  const upRender = document.getElementById("up-render");

  const upView3d = document.getElementById("up-view3d"), upDatangi = document.getElementById("up-datangi");
  const houseView = document.getElementById("house-view");
  const hvBody = document.getElementById("hv-body");
  const hvCode = document.getElementById("hv-code");
  const hvType = document.getElementById("hv-type");
  let currentUnitView = null;
  let disposeHouse = null;

  function findHouseView(typeName) {
    const views = window.HOUSE_VIEWS || {};
    const t = String(typeName || "").toUpperCase();
    let best = null;
    Object.keys(views).forEach((k) => {
      if (t.startsWith(k.toUpperCase()) && (!best || k.length > best.length)) best = k;
    });
    return best ? views[best] : null;
  }

  let modelViewerLoaded = false;
  function loadModelViewer() {
    if (modelViewerLoaded) return;
    modelViewerLoaded = true;
    const sc = document.createElement("script");
    sc.type = "module";
    sc.src = "https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js";
    document.head.appendChild(sc);
  }

  const hvTabs = document.getElementById("hv-tabs");
  const hvLightbox = document.getElementById("hv-lightbox");
  hvLightbox.addEventListener("click", () => { hvLightbox.hidden = true; });
  function findInterior(typeName) {
    const v = window.HOUSE_INTERIORS || {}; const t = String(typeName || "").toUpperCase(); let best = null;
    Object.keys(v).forEach((k) => { if (t.startsWith(k.toUpperCase()) && (!best || k.length > best.length)) best = k; });
    return best ? v[best] : null;
  }
  // ikon garis tipis (hitam putih) untuk tombol interior
  const hvIcon = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const HV_ICONS = {
    maket: hvIcon('<path d="M3.5 10.5 12 4l8.5 6.5V19a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1Z"/><path d="M9.5 20v-5h5v5"/>'),
    masuk: hvIcon('<path d="M6 20V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15M3.5 20h17"/><circle cx="14.6" cy="12.4" r=".6"/>'),
    daftar: hvIcon('<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>'),
    lihat: hvIcon('<path d="M2.5 12S6 5.5 12 5.5 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="2.8"/>'),
    mobil: hvIcon('<path d="M4 16.500v-4l1.800-5a2 2 0 0 1 1.900-1.300h8.600a2 2 0 0 1 1.900 1.300l1.800 5v4M3.500 12.500h17M4 16.500h16"/><circle cx="7.500" cy="16.500" r="2"/><circle cx="16.500" cy="16.500" r="2"/>'),
    motor: hvIcon('<circle cx="5.500" cy="16.500" r="3"/><circle cx="18.500" cy="16.500" r="3"/><path d="M8.500 16.500h4.500c0-3 1.500-4.500 3.500-5L14.500 6H12M5.500 13.500c2-2.500 5-2.500 7-.5M4 11h5.500"/>'),
    siang: hvIcon('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>'),
    malam: hvIcon('<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10Z"/>'),
    senja: hvIcon('<path d="M7.500 16a4.500 4.500 0 0 1 9 0M3 16h2M19 16h2M12 6.500v2M5.300 9.300l1.400 1.400M18.700 9.300l-1.400 1.400M5 19.500h14"/>'),
    musik: hvIcon('<path d="M9 17.500V6l10-2v11.500"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/>'),
    bisu: hvIcon('<path d="M9 17.500V9M9 6l10-2v11.500M4 4l16 16"/><circle cx="6.500" cy="17.500" r="2.500"/>'),
    jalan: hvIcon('<circle cx="13" cy="4.6" r="1.7"/><path d="M12.500 8.500 9 11l-.8 3M12.500 8.500l1 5.500 3 6M12.500 8.500l2.500 3 2.700.8M13 14l-2 3-3 3.500"/>'),
    atas: hvIcon('<path d="M4 7l5-2.500 6 2.500 5-2.500V17l-5 2.500-6-2.500-5 2.500Z"/><path d="M9 4.500V17M15 7v12.500"/>'),
    tutup: hvIcon('<path d="M6 6l12 12M18 6 6 18"/>'),
  };
  let hvLangsung = false;                                                            // masuk lewat tanda pintu di tur: langsung berdiri di dalam, tanpa maket dulu
  let hvSeq = 0;                                                                     // cegah viewer lama ikut termuat kalau tab diketuk cepat
  function showInterior(cfg) {
    const seq = ++hvSeq;
    if (disposeHouse) { disposeHouse(); disposeHouse = null; }
    hvBody.innerHTML = "";
    import("./interior-" + (cfg.module || "newgwen") + ".js").then((m) => {
      if (houseView.hidden || seq !== hvSeq) return;
      const rooms = document.createElement("div"); rooms.className = "hv-rooms";
      const photos = document.createElement("div"); photos.className = "hv-photos";
      const hint = document.createElement("div"); hint.className = "hv-hint"; hint.textContent = "Geser untuk melihat sekeliling · scroll/cubit untuk zoom";
      let viewer = null;
      let refreshSheet = null;
      const onRoom = (r) => {
        if (refreshSheet) refreshSheet(r.key);
        rooms.querySelectorAll(".hv-room").forEach((b) => b.classList.toggle("is-on", b.dataset.key === r.key));
        photos.innerHTML = "";
        const addImg = (src, alt) => { const im = document.createElement("img"); im.src = src; im.alt = alt; im.loading = "lazy"; im.addEventListener("click", () => { document.getElementById("hv-lightbox-img").src = im.src; hvLightbox.hidden = false; }); photos.appendChild(im); };
        // foto unit contoh sengaja tidak ditampilkan (permintaan); file foto tetap ada di assets/interior/ dan datanya di room.photos.
        const planSrc = cfg.plans ? cfg.plans[r.floor || 1] : cfg.plan; if (planSrc) { const cap2 = document.createElement("div"); cap2.className = "hv-photos__cap"; cap2.textContent = "Denah lantai " + (r.floor || 1) + " (ketuk untuk perbesar)"; photos.appendChild(cap2); addImg(planSrc, "Denah"); }
      };
      viewer = m.mountInterior(hvBody, onRoom);
      m.ROOMS.forEach((r) => { const b = document.createElement("button"); b.type = "button"; b.className = "hv-room"; b.dataset.key = r.key; b.textContent = r.label; b.addEventListener("click", () => viewer.goTo(r.key)); rooms.appendChild(b); });
      hvBody.appendChild(rooms); hvBody.appendChild(photos); hvBody.appendChild(hint);
      onRoom(m.ROOMS[0]); rooms.querySelector(".hv-room").classList.add("is-on");
      disposeHouse = viewer.dispose;
      if (!viewer.maket) return;
      // Daftar ruang ala video referensi: tombol "Pilih ruang" membuka lembar daftar ruang bernomor (chip lama disembunyikan).
      rooms.classList.add("hv-rooms--sheet"); hvBody.classList.add("hv-has-walk");
      hint.textContent = "Geser untuk memutar · cubit/scroll untuk zoom";
      const bar = document.createElement("div"); bar.className = "hv-bar"; hvBody.appendChild(bar);
      const barBtn = (label, icon, fn) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = HV_ICONS[icon] + "<span></span>"; b.lastChild.textContent = label; b.title = label; b.setAttribute("aria-label", label); b.addEventListener("click", fn); bar.appendChild(b); return b; };
      let curKey = "maket";
      const markBar = () => { const open = sheet.classList.contains("is-open"); pick.classList.toggle("is-on", open); bMaket.classList.toggle("is-on", !open && curKey === "maket"); bMasuk.classList.toggle("is-on", !open && curKey !== "maket"); };
      const bMaket = barBtn("Lihat maket", "maket", () => viewer.goTo("maket"));
      const bMasuk = barBtn(cfg.enterLabel || "Masuk ke rumah", "masuk", () => viewer.goTo(walkable[0].key));
      const pick = barBtn("Daftar ruang", "daftar", () => { sheet.classList.toggle("is-open"); markBar(); });
      const sheet = document.createElement("div"); sheet.className = "hv-sheet"; hvBody.appendChild(sheet);
      const walkable = m.ROOMS.filter((r) => r.walk !== false);
      const buildSheet = (activeKey) => {
        curKey = activeKey; markBar();
        sheet.innerHTML = '<div class="hv-sheet__head"><span>Pilih ruang</span><button type="button" data-x="1" aria-label="Tutup">' + HV_ICONS.tutup + "</button></div>";
        let n = 0;
        [1, 2].forEach((fl) => {
          const list = walkable.filter((r) => (r.floor || 1) === fl); if (!list.length) return;
          const g = document.createElement("div"); g.className = "hv-sheet__grp"; g.textContent = !walkable.some((r) => r.floor === 2) ? "RUANG" : fl === 1 ? "LANTAI BAWAH" : "LANTAI ATAS"; sheet.appendChild(g);
          list.forEach((r) => { n += 1; const b = document.createElement("button"); b.type = "button"; b.className = "hv-sheet__row" + (r.key === activeKey ? " is-on" : ""); b.dataset.key = r.key; b.innerHTML = "<b>" + n + "</b><span></span>"; b.lastChild.textContent = r.label.replace(/\s*\(Lt\.\d\)/, ""); sheet.appendChild(b); });
        });
        const ex = document.createElement("div"); ex.className = "hv-sheet__grp"; ex.textContent = "TAMPILAN LAIN"; sheet.appendChild(ex);
        m.ROOMS.filter((r) => r.walk === false).forEach((r) => { const b = document.createElement("button"); b.type = "button"; b.className = "hv-sheet__row" + (r.key === activeKey ? " is-on" : ""); b.dataset.key = r.key; b.innerHTML = "<b>" + HV_ICONS.lihat + "</b><span></span>"; b.lastChild.textContent = r.label; sheet.appendChild(b); });
      };
      buildSheet("maket");
      sheet.addEventListener("click", (e) => { if (e.target.closest("[data-x]")) { sheet.classList.remove("is-open"); markBar(); return; } const b = e.target.closest(".hv-sheet__row"); if (!b) return; viewer.goTo(b.dataset.key); sheet.classList.remove("is-open"); markBar(); });
      refreshSheet = buildSheet; if (hvLangsung) { hvLangsung = false; viewer.goTo(walkable[0].key, true); }
      disposeHouse = viewer.dispose;
    }).catch(() => { hvBody.textContent = "Interior 3D gagal dimuat."; });
  }
  hvTabs.addEventListener("click", (e) => {
    const b = e.target.closest(".hv-tab"); if (!b || !currentUnitView) return;
    hvTabs.querySelectorAll(".hv-tab").forEach((x) => x.classList.toggle("is-on", x === b));
    if (b.dataset.mode === "dalam") showInterior(findInterior(currentUnitView.unit.type)); else openHouseView(true);
  });

  function openHouseView(keepTabs) {
    if (!currentUnitView) return;
    const seq = ++hvSeq;
    const { code, unit } = currentUnitView;
    if (keepTabs !== true) {
      const ic = findInterior(unit.type);
      hvTabs.hidden = !ic || !!unit.facility; hvTabs.querySelectorAll(".hv-tab").forEach((x) => x.classList.toggle("is-on", x.dataset.mode === "luar"));
    }
    if (disposeHouse) { disposeHouse(); disposeHouse = null; }
    const cfg = findHouseView(unit.type);
    const url = cfg && cfg.url;
    hvCode.textContent = code;
    { const ic = findInterior(unit.type); hvType.textContent = unit.facility ? "Fasilitas umum" : unit.type + (ic && ic.contoh ? " · contoh ruang " + ic.contoh : ""); }
    hvBody.innerHTML = "";
    if (url && url.indexOf("builtin:") === 0) {
      const showPhoto = () => {
        hvBody.innerHTML = "";
        if (unit.render) {
          const img = document.createElement("img");
          img.className = "house-view__photo"; img.src = unit.render; img.alt = unit.type;
          hvBody.appendChild(img);
        }
      };
      import("./house3d.js").then((m) => {
        if (houseView.hidden || seq !== hvSeq) return;
        disposeHouse = m.mount(hvBody, url.slice(8));
        const note = document.createElement("div");
        note.className = "house-view__note";
        note.textContent = "Geser untuk memutar · cubit/scroll untuk zoom";
        hvBody.appendChild(note);
      }).catch(showPhoto);
    } else if (url && /\.(glb|gltf)(\?|#|$)/i.test(url)) {
      loadModelViewer();
      const mv = document.createElement("model-viewer");
      mv.setAttribute("src", url);
      mv.setAttribute("camera-controls", "");
      mv.setAttribute("auto-rotate", "");
      mv.setAttribute("shadow-intensity", "1");
      mv.setAttribute("alt", "Model 3D " + unit.type);
      hvBody.appendChild(mv);
    } else if (url) {
      const f = document.createElement("iframe");
      f.src = url;
      f.title = "Tampilan 3D " + unit.type;
      f.allow = "fullscreen; xr-spatial-tracking; accelerometer; gyroscope; autoplay";
      f.allowFullscreen = true;
      hvBody.appendChild(f);
    } else if (unit.render) {
      const img = document.createElement("img");
      img.className = "house-view__photo";
      img.src = unit.render;
      img.alt = unit.type;
      hvBody.appendChild(img);
      const note = document.createElement("div");
      note.className = "house-view__note";
      note.textContent = "Model 3D belum tersedia — menampilkan foto render.";
      hvBody.appendChild(note);
    } else {
      hvBody.textContent = "Tampilan 3D belum tersedia untuk tipe ini.";
    }
    houseView.hidden = false;
  }

  function closeHouseView() {
    houseView.hidden = true;
    if (disposeHouse) { disposeHouse(); disposeHouse = null; }
    hvBody.innerHTML = ""; // hentikan iframe/model
    if (kawasan) kawasan.resume();
  }

  // keluar lewat pintu depan: kembali ke tur, berdiri di depan rumah itu (atau ke masterplan kalau dibuka dari sana)
  hvBody.addEventListener("keluar", () => { const v = currentUnitView; closeHouseView(); if (kawasan && v && !v.unit.facility) kawasan.langsung(v.code, true); });
  upView3d.addEventListener("click", () => openHouseView());

  let stik = null; import("./stik.js").then((m) => { stik = m; }).catch(() => {});                                   // stik game: js/stik.js
  // ---------- Suasana senja / malam / siang (js/suasana.js): satu tombol untuk tur, tampak luar, dan interior; tulisannya = suasana berikutnya ----------
  let suasana = null, kini = "senja"; const URUT = { senja: "malam", malam: "siang", siang: "senja" }, sunBtns = document.querySelectorAll("[data-suasana]");
  const markSun = () => sunBtns.forEach((b) => { const k = URUT[kini]; b.innerHTML = HV_ICONS[k] + "<span></span>"; b.lastChild.textContent = k[0].toUpperCase() + k.slice(1); b.setAttribute("aria-label", "Ganti ke suasana " + k); }); markSun();
  sunBtns.forEach((b) => b.addEventListener("click", () => { kini = URUT[kini]; markSun(); (suasana = suasana || import("./suasana.js")).then((m) => m.setSuasana(kini)); }));
  // ---------- Musik lembut selama tur (js/musik.js) ----------
  let musik = null; const musikBtn = document.getElementById("kw-musik"), markMusik = (v) => { musikBtn.innerHTML = HV_ICONS[v ? "musik" : "bisu"]; musikBtn.setAttribute("aria-pressed", v); musikBtn.setAttribute("aria-label", v ? "Matikan musik" : "Nyalakan musik"); musikBtn.title = v ? "Matikan musik" : "Nyalakan musik"; }; markMusik(true);
  import("./musik.js").then((m) => { musik = m; markMusik(m.aktif()); }).catch(() => { musikBtn.hidden = true; }); musikBtn.addEventListener("click", () => { if (musik) markMusik(musik.saklar()); });

  // ---------- Tur 3D: naik motor, jalan kaki, lihat dari atas (js/kawasan-view.js) ----------
  const kwView = document.getElementById("kawasan"), kwBody = document.getElementById("kw-body"), kwPlace = document.getElementById("kw-place"), pilihan = document.getElementById("pilihan");
  let kawasan = null, kwAbort = null, kwSeq = 0;
  const bukaPilihan = () => { pilihan.hidden = false; document.body.classList.add("ada-pilihan"); }, tutupPilihan = () => { pilihan.hidden = true; document.body.classList.remove("ada-pilihan"); };
  // Bilah Safari iPhone mengambil warna latar halaman dan kadang tidak memperbaruinya, jadi latar <html> selalu gelap netral (css/gaya.css); latar <body> hanya terang di masterplan.
  { const latar = () => { document.body.classList.toggle("layar-gelap", !houseView.hidden || !kwView.hidden || !pilihan.hidden); if (!pilihan.hidden) scrollTo(0, 0); }, m = new MutationObserver(latar); [pilihan, kwView, houseView].forEach((e) => m.observe(e, { attributes: true, attributeFilter: ["hidden"] })); latar(); }
  function closeKawasan() { kwSeq++; if (kwAbort) kwAbort(); kwAbort = null; if (kawasan) kawasan.dispose(); kawasan = null; kwBody.innerHTML = ""; kwBody.classList.remove("is-film", "main-basket"); kwView.hidden = true; if (musik) musik.henti(); if (tujuan) { tujuan = null; alamat(""); } }
  // Tautan per unit, mis. .../#F5-08: langsung berdiri di depan rumah itu. Alamatnya juga berubah saat unit didatangi, jadi bisa disalin dan dikirim.
  const namaUnit = (k) => `${k.block.id}-${k.unit.no}`, unitDariTautan = () => { let h = ""; try { h = decodeURIComponent(location.hash.slice(1)).toUpperCase().replace(/^SC-/, ""); } catch (e) { return null; } return h ? kavling.find((k) => namaUnit(k).toUpperCase() === h) || null : null; }, alamat = (h) => { try { history.replaceState(null, "", location.pathname + location.search + h); } catch (e) { /* tidak apa-apa */ } };
  let tujuan = null;
  function datangi(k, sorot) { tujuan = k; if (sorot) { overlay.querySelectorAll(".mp-unit.is-pilih").forEach((q) => q.classList.remove("is-pilih")); k.cell.parentNode.classList.add("is-pilih"); peta.ke(k.cell); } alamat("#" + namaUnit(k)); openKawasan("SC-" + namaUnit(k)); }
  const namaFasum = (f) => f.id.toLowerCase().replace(/_/g, "-"), fotoFasum = (f) => "assets/fasum/" + namaFasum(f) + ".webp?v=2", fasumDariTautan = () => { const h = location.hash.slice(1).toLowerCase(); return (data.facilities || []).find((f) => namaFasum(f) === h) || null; };
  function datangiFasum(f) { tujuan = { fasum: f }; alamat("#" + namaFasum(f)); openKawasan(f.id); }
  upDatangi.addEventListener("click", () => { const v = currentUnitView; if (!v) return; if (v.unit.facility) { const f = data.facilities.find((q) => q.name === v.code); if (f) datangiFasum(f); return; } const k = kavling.find((q) => q.unit === v.unit); if (k) datangi(k); });
  function openKawasan(ke) {
    const tuju = typeof ke === "string" ? ke : "";
    if (!kwView.hidden) return; closePopup(); tutupPilihan(); if (musik) musik.mulai(); const seq = ++kwSeq, sentuh = matchMedia("(pointer: coarse)").matches; kwView.hidden = false; kwBody.innerHTML = ""; kwPlace.textContent = "Shaistanaya City";
    const el = (tag, cls, parent, text) => { const d = document.createElement(tag); d.className = cls; if (tag === "button") d.type = "button"; if (text) d.textContent = text; parent.appendChild(d); return d; };
    const card = el("div", "kw-card", kwBody), toast = el("div", "kw-toast", kwBody); card.hidden = true; toast.setAttribute("role", "status");
    const lihat3d = (view, dalam) => { currentUnitView = view; kawasan.pause(); openHouseView(); if (dalam) hvTabs.querySelector('[data-mode="dalam"]').click(); };
    const isi = (judul, sub, teks) => { card.hidden = false; card.innerHTML = ""; const x = el("button", "kw-card__x", card); x.setAttribute("aria-label", "Tutup"); x.innerHTML = HV_ICONS.tutup; x.addEventListener("click", tutup); el("div", "kw-card__code", card, judul); if (sub) el("div", "kw-card__type", card, sub); if (teks) el("p", "kw-card__p", card, teks); const row = el("div", "kw-card__row", card); return (t, main, fn) => el("button", main ? "is-main" : "", row, t).addEventListener("click", fn); };
    const tutup = () => { card.hidden = true; if (kawasan) kawasan.tutupInfo(); };
    const showUnit = (hu) => {
      const u = hu.unit, b = hu.block, belum = statusOf(u) === "belum", view = { code: `SC-${b.id}-${u.no}`, unit: u }, rk = hu.kind === "ruko";
      const btn = isi(u.title ? `${u.title} - ${b.id}-${u.no}` : view.code, [u.title ? "" : u.type, u.lb && u.lt ? `LB ${fmtLT(u.lb)}/LT ${fmtLT(u.lt)} m²` : u.lt ? `LT ${fmtLT(u.lt)} m²` : "", STATUS[statusOf(u)][0].replace(" (SOLD)", "")].filter(Boolean).join(" · "));
      if (kawasan.mode() === "atas") btn("Ke sini", false, () => { if (kawasan.goUnit(hu.code)) card.hidden = true; });
      if (!belum) btn("Lihat luar", false, () => lihat3d(view)); if (findInterior(u.type)) btn(rk ? "Masuk ke ruko" : "Masuk ke rumah", true, () => { hvLangsung = true; lihat3d(view, true); });
      if (!u.title && !belum) window.dispatchEvent(new CustomEvent("sc:unit", { detail: { code: view.code, type: u.type, cluster: CLUSTER_LABEL[b.cluster] || b.cluster } }));   // dicatat js/whatsapp.js, sama seperti popup unit
    };
    const showFac = (f) => { const btn = isi(f.name.replace(" Shaistanaya City", ""), "Fasilitas kawasan"); if (kawasan.mode() === "atas") btn("Datangi tempat ini", true, () => { if (kawasan.locked() && f.id !== "GERBANG_UTAMA") return say("Tap kartu akses di gerbang dulu, ya. Setelah portal terbuka, semua tempat bisa dikunjungi."); kawasan.langsungFasum(f.id); card.hidden = true; }); };
    const onPick = (hit) => { if (!hit) return tutup(); if (hit.unit) showUnit(hit.unit); else { const q = kawasan.info.find((z) => z.facility === hit.facility); if (q) onInfo(q); else showFac(hit.facility); } };
    const masuk = (p) => { card.hidden = true; hvLangsung = true; if (p.masjid) { const f = data.facilities.find((x) => /Masjid/.test(x.name)); return lihat3d({ code: f.name.replace(" Shaistanaya City", ""), unit: { type: f.name, render: f.render, facility: true } }, true); } lihat3d({ code: p.u.code, unit: p.u.unit }, true); };
    const onInfo = (q) => { if (!q) { card.hidden = true; return; } if (q.tipe) return showUnit(q.tipe); const btn = isi(q.t, q.s, q.d); if (q.main && kawasan.mode() !== "atas") btn("Main", true, () => { if (q.main === "basket" ? kawasan.mainBasket() : kawasan.mainAlat(q.main)) card.hidden = true; }); if (q.id === "masjid" && kawasan.mode() !== "atas") btn("Masuk masjid", true, () => masuk({ masjid: true })); if (q.facility && kawasan.mode() === "atas") btn("Datangi tempat ini", true, () => { if (kawasan.locked() && q.facility.id !== "GERBANG_UTAMA") return say("Tap kartu akses di gerbang dulu, ya. Setelah portal terbuka, semua tempat bisa dikunjungi."); kawasan.langsungFasum(q.facility.id); card.hidden = true; }); };
    const say = (t) => { toast.textContent = t; toast.classList.add("is-on"); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove("is-on"), 3600); };
    const sheet = el("div", "hv-sheet hv-sheet--foto", kwBody); let bar = null;
    const mark = () => { if (!bar || !kawasan) return; const open = sheet.classList.contains("is-open"), m = kawasan.mode(); ["", "jalan", "atas"].forEach((k, i) => bar.children[i].classList.toggle("is-on", !open && m === k)); { const k = kawasan.kendara(), t = m === "motor" ? (k === "motor" ? "mobil" : "motor") : k, b = bar.children[0]; if (b.dataset.k !== t) { b.dataset.k = t; b.innerHTML = HV_ICONS[t] + "<span></span>"; b.lastChild.textContent = t === "mobil" ? "Mobil" : "Motor"; b.setAttribute("aria-label", m === "motor" ? "Ganti ke " + t : "Naik " + t); } } bar.children[3].classList.toggle("is-on", open); };
    const bantuan = () => { const h = el("div", "kw-help", kwBody), c = el("div", "kw-help__in", h); el("h3", "", c, "Cara berkeliling"); const l = el("dl", "", c); const isiCara = () => { l.innerHTML = ""; const st = document.body.classList.contains("stik"), [A, B, X, Y] = stik ? stik.tombol() : ["A", "B", "X", "Y"]; (st ? [["Stik kiri", "Belok dan berjalan"], ["Stik kanan", "Melihat sekeliling"], ["R2 / L2", "Gas dan rem"], [A, "Masuk, tap kartu, dan main"], [B, "Tutup atau kembali"], [X, "Ganti motor / jalan kaki"], [Y, "Ganti suasana"], ["Start", "Pilih tempat"]] : sentuh ? [["Konsol", "Dorong untuk jalan dan belok"], ["Tarik ke bawah", "Rem, lalu mundur"], ["Geser layar", "Melihat sekeliling"], ["Tanda pintu", "Ketuk untuk masuk ke rumah"], ["Titik putih", "Ketuk untuk info fasilitas"]] : [["W A S D / panah", "Gas, rem, dan belok"], ["Spasi", "Berhenti"], ["Geser mouse", "Melihat sekeliling"], ["Tanda pintu", "Klik atau tekan E untuk masuk rumah"], ["E", "Tap kartu, masuk, dan buka info"]]).forEach(([a, b]) => { el("dt", "", l, a); el("dd", "", l, b); }); }; isiCara(); window.addEventListener("sc:stik", isiCara); el("p", "", c, "Jalan pelan ke portal, lalu tap kartu akses untuk masuk."); const at = el("button", "kw-help__atur", c, "Atur stik"); at.hidden = !(stik && stik.pad.ada); at.addEventListener("click", () => stik.aturStik()); window.addEventListener("sc:stik", () => { at.hidden = !(stik && stik.pad.ada); }); const go = el("button", "", c, "Mulai jalan"); go.addEventListener("click", () => { window.removeEventListener("sc:stik", isiCara); h.remove(); kawasan.resume(); }); if (!sentuh) go.focus(); };
    import("./kawasan-view.js").then((m) => seq === kwSeq && m.mountKawasan(kwBody, data, { tuju, onAbort: (f) => { kwAbort = f; }, onPick, onInfo, onMasuk: masuk, onPlace: (t) => { kwPlace.textContent = t; }, onLock: (t) => say(t || "Tap kartu akses di gerbang dulu, ya. Setelah portal terbuka, semua tempat bisa dikunjungi."), onMode: () => { card.hidden = true; mark(); } })).then((v) => {
      if (!v) return; if (seq !== kwSeq) { v.dispose(); return; } kawasan = v; kwAbort = null;
      bar = el("div", "hv-bar", kwBody); const add = (t, icon, fn) => { const b = el("button", "", bar); b.innerHTML = HV_ICONS[icon] + "<span></span>"; b.lastChild.textContent = t; b.addEventListener("click", () => { fn(); mark(); b.blur(); }); }, ke = (m) => () => { sheet.classList.remove("is-open"); v.setMode(m); };
      add("Motor", "motor", () => { sheet.classList.remove("is-open"); if (v.mode() === "motor") v.tukar(); else v.setMode("motor"); }); add("Jalan kaki", "jalan", ke("jalan")); add("Dari atas", "atas", ke("atas")); add("Tempat", "daftar", () => { card.hidden = true; sheet.classList.toggle("is-open"); });
      sheet.innerHTML = '<div class="hv-sheet__head"><span>Mau ke mana?</span><button type="button" data-x="1" aria-label="Tutup">' + HV_ICONS.tutup + "</button></div>"; let grp = "", kisi = null;
      // gambar tiap tempat diambil dari turnya sendiri: scripts/fasum-foto.js <folder> tempat
      v.places.forEach((p, i) => { if (p.group !== grp) { grp = p.group; el("div", "hv-sheet__grp", sheet, grp); kisi = el("div", "hv-sheet__kisi", sheet); } const b = el("button", "hv-sheet__row", kisi); b.dataset.i = i; b.innerHTML = '<img alt="" width="320" height="213" loading="lazy" decoding="async"><span></span>'; b.firstChild.src = "assets/tempat/" + p.label.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".webp"; b.lastChild.textContent = p.label; if (p.sub) el("small", "", b.lastChild, p.sub); });
      sheet.addEventListener("click", (e) => { const b = e.target.closest(".hv-sheet__row"); if (!b && !e.target.closest("[data-x]")) return; sheet.classList.remove("is-open"); if (b) v.goPlace(+b.dataset.i); mark(); });
      if (tuju) { mark(); const k = tujuan; if (k && k.fasum) { if (k.fasum.id === "GERBANG_UTAMA") { v.pause(); bantuan(); } else say("Anda di " + k.fasum.name.replace(" Shaistanaya City", "") + "."); } else if (k) say(namaUnit(k) + " ada di depan Anda." + (statusOf(k.unit) === "belum" ? " Unit ini belum dijual." : "") + " Tekan Masuk untuk melihat ke dalam."); return; }
      mark(); v.kedatangan(() => { if (kawasan !== v) return; v.pause(); bantuan(); });
    }).catch((e) => { if (seq !== kwSeq) return; console.error(e); kwBody.innerHTML = '<div class="kw-load"><p>Tur 3D gagal dimuat. Coba muat ulang halaman.</p></div>'; });
  }
  document.getElementById("kw-open").addEventListener("click", openKawasan); document.getElementById("pilih-tur").addEventListener("click", openKawasan); document.getElementById("pilih-peta").addEventListener("click", tutupPilihan); document.body.classList.add("ada-pilihan");
  if (location.hash === "#masterplan") tutupPilihan(); else if (location.hash === "#tur") setTimeout(openKawasan); else if (/^#(sc-)?[a-f](\d|-)/i.test(location.hash)) { tutupPilihan(); setTimeout(() => { const k = unitDariTautan(); if (k) datangi(k, true); else bukaPilihan(); }); } else if (location.hash.length > 1) { tutupPilihan(); setTimeout(() => { const f = fasumDariTautan(); if (f) datangiFasum(f); else bukaPilihan(); }); }
  addEventListener("hashchange", () => { const k = unitDariTautan(), f = !k && fasumDariTautan(); if (!k && !f) return; if (f) { if (!houseView.hidden) closeHouseView(); if (!kwView.hidden) closeKawasan(); return datangiFasum(f); } if (!houseView.hidden) closeHouseView(); if (!kwView.hidden) { if (kawasan && kawasan.langsung("SC-" + namaUnit(k))) { tujuan = k; return; } closeKawasan(); } datangi(k, true); });                      // tautan langsung tanpa halaman pilihan
  document.getElementById("kw-back").addEventListener("click", closeKawasan); document.getElementById("kw-close").addEventListener("click", () => { closeKawasan(); bukaPilihan(); });
  document.getElementById("hv-close").addEventListener("click", closeHouseView);

  const CLUSTER_LABEL = {
    montana: "Cluster Montana",
    sierra: "Cluster Sierra",
    ruko: "Ruko (Sold Out)",
    tahap1: "Tahap 1 (Sold Out)",
  };

  function fmtLT(v) {
    return (typeof v === "number" && v % 1 !== 0) ? v.toFixed(1).replace(".", ",") : v;
  }

  // ---------- Kavling ----------
  // Tampilan: "status" (warna = tipe rumah, label = status) atau "asli" (rumahnya saja; kavling tetap bisa diketuk). Lihat setWarna().
  const STATUS = { tersedia: ["Tersedia"], sold: ["Terjual (SOLD)"], show: ["Show unit"], belum: ["Belum dijual"] };
  // Tipe rumah = warna kavling. Nada kalem dalam rona yang sama dengan masterplan cetak (Bianca kuning, Darlene merah, Gwen merah muda, dan seterusnya).
  const WARNA = { ARNICA: "#b8906f", BIANCA: "#dfc262", DARLENE: "#b4564c", ANGELINE: "#7ea277", GWEN: "#c98a9f", "NEW GWEN": "#d6884a", RUKO: "#7f86ad", TANAKA: "#cfc0a8", NAYAKA: "#8aa5a0", KANAYA: "#8babc4", JENAYA: "#a798b8" };
  const tipeOf = (u) => u.type.toUpperCase().replace(/\s*\(.*\)/, "").split(" ").slice(0, /^NEW/i.test(u.type) ? 2 : 1).join(" "), warnaOf = (u) => WARNA[tipeOf(u)] || u.color || "#c2beb8", namaTipe = (t) => t.toLowerCase().replace(/(^|\s)\w/g, (c) => c.toUpperCase());
  const kavling = []; let peta = null;
  const statusOf = (u) => u.status === "SOLD" ? "sold" : u.status === "HOLD" ? (u.statusLabel === "BELUM DIJUAL" ? "belum" : "show") : "tersedia";
  const txt = (parent, cls, x, y, t, size, rot) => { const q = svgEl("text", { class: cls, x: x.toFixed(2), y: y.toFixed(2), "font-size": size.toFixed(2) }); if (rot) q.setAttribute("transform", `rotate(${rot.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)})`); q.textContent = t; parent.appendChild(q); return q; };
  const chip = (parent, cls, cx, cy, w, h, t, size) => { const g = svgEl("g", { class: "mp-chip " + cls }); g.appendChild(svgEl("rect", { x: (cx - w / 2).toFixed(2), y: (cy - h / 2).toFixed(2), width: w.toFixed(2), height: h.toFixed(2), rx: (h * .28).toFixed(2) })); txt(g, "mp-chip__t", cx, cy, t, size); parent.appendChild(g); return g; };

  /** Lahan yang belum dibuka: garis kavling + nomor samar, sesuai cetakan masterplan (js/lahan.js). */
  function renderLahan() {
    const L = svgEl("g", { class: "mp-lahan" }), poly = (p) => L.appendChild(svgEl("polygon", { points: p.map(([x, y]) => (x * KV).toFixed(2) + "," + (y * KV).toFixed(2)).join(" ") }));
    (window.MASTERPLAN_LAHAN || []).forEach((b) => {
      const cells = b.poly || (b.v ? b.y.slice(1).map((y, i) => [[b.x[0], b.y[i]], [b.x[1], b.y[i]], [b.x[1], y], [b.x[0], y]]) : b.x.slice(1).map((x, i) => [[b.x[i], b.y[0]], [x, b.y[0]], [x, b.y[1]], [b.x[i], b.y[1]]]));
      cells.forEach((p, i) => { poly(p); const cx = p.reduce((a, q) => a + q[0], 0) / 4 * KV, cy = p.reduce((a, q) => a + q[1], 0) / 4 * KV; txt(L, "mp-lahan__no", cx, cy, b.no[i], 21); });
    });
    overlay.appendChild(L);
  }

  function renderBlocks() {
    data.blocks.forEach((block) => {
      const box = pxBox(block.box), units = block.units.slice().sort((a, b) => a.cell - b.cell), n = units.length;
      units.forEach((unit, i) => {
        // clipPath per unit (blok miring) atau per blok (ruko); selain itu kotak blok dibagi rata n sel.
        const clip = unit.clipPath || block.clipPath, st = statusOf(unit), g = svgEl("g", { class: "mp-unit mp-unit--" + st, tabindex: "-1" }); let cx, cy, ang = 0, w, h, cell;
        if (clip) { const p = clipPathToAbsPoints(clip, box), t = getLabelTransform(p); cell = svgEl("polygon", { points: p.map((q) => q.map((v) => v.toFixed(2)).join(",")).join(" ") }); cx = t.cx; cy = t.cy; ang = t.angle; w = t.width; h = t.height; }
        else { const col = block.orientation === "col"; w = col ? box.width : box.width / n; h = col ? box.height / n : box.height; const x = box.left + (col ? 0 : i * w), y = box.top + (col ? i * h : 0); cell = svgEl("rect", { x: x.toFixed(2), y: y.toFixed(2), width: w.toFixed(2), height: h.toFixed(2) }); cx = x + w / 2; cy = y + h / 2; ang = block.tagRotate || 0; }
        cell.setAttribute("class", "mp-unit__cell"); cell.style.setProperty("--tipe", warnaOf(unit)); g.dataset.t = tipeOf(unit); const ti = svgEl("title"); ti.textContent = `${block.id}-${unit.no} · ${unit.title || unit.type} · ${STATUS[st][0]}`; g.append(ti, cell);
        const lab = svgEl("g", { class: "mp-unit__lab" }); if (ang) lab.setAttribute("transform", `rotate(${ang.toFixed(2)} ${cx.toFixed(2)} ${cy.toFixed(2)})`); g.appendChild(lab);
        // nomor kavling + label status: ditumpuk untuk kavling tegak, berdampingan untuk kavling mendatar
        const wide = w > h, m = Math.min(w, h), fs = Math.min(22, m * .5), tag = { sold: "SOLD", show: "SHOW", belum: "BELUM" }[st] || "", cw = Math.min(wide ? w * .43 : w * .9, 42), ch = cw * .4;
        if (!tag) txt(lab, "mp-unit__no", cx, cy, unit.no, fs * 1.08); else if (wide) { txt(lab, "mp-unit__no", cx - w * .28, cy, unit.no, fs); chip(lab, "mp-chip--" + st, cx + w * .2, cy, cw, ch, tag, ch * (st === "belum" ? .56 : .72)); } else { txt(lab, "mp-unit__no", cx, cy - h * .17, unit.no, fs); chip(lab, "mp-chip--" + st, cx, cy + h * .14, cw, ch, tag, ch * (st === "belum" ? .56 : .72)); }
        const pilih = () => { overlay.querySelectorAll(".mp-unit.is-pilih").forEach((q) => q.classList.remove("is-pilih")); g.classList.add("is-pilih"); openPopup(block, unit); };
        // di HP kavling hanya ~10 px: ketukan pertama memperbesar peta di titik itu, kavling dibuka setelah cukup besar untuk jari
        g.addEventListener("click", (e) => { const q = cell.getBoundingClientRect(); if (Math.min(q.width, q.height) < 24 && matchMedia("(pointer: coarse)").matches) return; e.stopPropagation(); pilih(); });
        kavling.push({ block, unit, st, pilih, cell });
        overlay.appendChild(g);
      });
    });
  }

  /** Nama blok, lebar jalan, dan nama fasilitas di atas peta (posisi mengikuti masterplan cetak). */
  function renderNama() {
    const L = svgEl("g", { class: "mp-nama" }), K = (v) => v * KV;
    txt(L, "mp-jalan mp-jalan--raya", K(640), K(408), "JL. RAYA SIDODADI", 32, -7.07);
    [...(window.MASTERPLAN_ROW || []).map((q) => [...q.label, q.m, q.rot || 0]), [616, 935, "9", 0], [616, 1082, "8,5", 0], [619, 1215, "8,5", 0], [619, 1361, "9", 0], [616, 1523, "9", 0], [620, 1793, "8,5", 0], [620, 1927, "8,5", 0], [742, 1657, "9", -90], [742, 1791, "9", -90], [732, 700, "9", -90], [737, 1010, "9", -90], [496, 700, "8", -90], [498, 1012, "8", -90], [503, 1288, "8", -90], [511, 1857, "8", -90], [675, 627, "6,75", 0], [776, 586, "8", -7]].forEach(([x, y, m, r]) => txt(L, "mp-jalan", K(x), K(y), "ROW " + m, 17, r));
    const pil = (x, y, t, off) => chip(L, "mp-blok" + (off ? " mp-blok--off" : ""), K(x), K(y), 12 + t.length * 13, 26, t, 19), off = ["E2", "E5", "E6", "E9", "E10", "E11"], done = new Set(), bawah = { B1: 1, B2: 1, F1: 1 };
    data.blocks.forEach((b) => { if (/^A-/.test(b.id) || b.id === "E3" || b.id === "E1" || done.has(b.id)) return; const q = { l: b.box.left * 14.14, t: b.box.top * 20, w: b.box.width * 14.14, h: b.box.height * 20 }; done.add(b.id); if (b.orientation === "col") pil(q.l + q.w / 2, bawah[b.id] ? q.t + q.h + 9 : q.t - 9, b.id); else pil(q.l + q.w + 15, q.t + q.h / 2, b.id); });
    pil(650, 597, "E3"); pil(780, 751, "E1"); pil(660, 462, "RUKO A"); (window.MASTERPLAN_LAHAN || []).forEach((b) => { if (!off.includes(b.id)) return; b.id === "E11" ? pil(724, 1107, b.id, 1) : b.v ? pil((b.x[0] + b.x[1]) / 2, b.y[0] - 9, b.id, 1) : pil(b.x[b.x.length - 1] + 16, (b.y[0] + b.y[1]) / 2, b.id, 1); });
    [[890, 468, "GERBANG UTAMA"], [810, 771, "GATE SIERRA"], [818, 1474, "GATE MONTANA"], [757, 1150, "MASJID AN-NUR"], [946, 765, "GYM & BBQ"], [946, 1481, "PLAYGROUND"], [503, 1724, "LAPANGAN", -90]].forEach(([x, y, t, r]) => txt(L, "mp-fas", K(x), K(y), t, 14, r)); overlay.appendChild(L);
  }

  // ---------- Cari kavling: pilih blok, lalu nomornya ----------
  const cari = document.getElementById("cari"), cariBlok = document.getElementById("cari-blok"), cariNo = document.getElementById("cari-no");
  function isiCari(id) {
    const ids = [...new Set(kavling.map((k) => /^A-/.test(k.block.id) ? "Ruko" : k.block.id))].sort((a, b) => (a === "Ruko") - (b === "Ruko") || a.localeCompare(b, "id", { numeric: true })); id = id || ids[0];
    cariBlok.innerHTML = ""; ids.forEach((t) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.classList.toggle("is-on", t === id); b.setAttribute("aria-pressed", t === id); b.addEventListener("click", () => isiCari(t)); cariBlok.appendChild(b); });
    document.getElementById("cari-tipe").textContent = "Tipe " + [...new Set(kavling.filter((k) => (/^A-/.test(k.block.id) ? "Ruko" : k.block.id) === id).map((k) => namaTipe(tipeOf(k.unit))))].join(" dan ");
    cariNo.innerHTML = ""; kavling.filter((k) => (/^A-/.test(k.block.id) ? "Ruko" : k.block.id) === id).sort((a, b) => a.unit.no.localeCompare(b.unit.no)).forEach((k) => { const b = document.createElement("button"); b.type = "button"; b.className = "st-" + k.st; b.innerHTML = "<b></b><small></small>"; b.firstChild.textContent = k.unit.no; b.lastChild.textContent = { sold: "SOLD", show: "Show unit", belum: "Belum dijual", tersedia: "Tersedia" }[k.st]; b.addEventListener("click", () => { cari.hidden = true; peta.ke(k.cell); k.pilih(); }); cariNo.appendChild(b); });
  }
  document.getElementById("cari-buka").addEventListener("click", () => { isiCari((cariBlok.querySelector(".is-on") || {}).textContent); cari.hidden = false; }); cari.addEventListener("click", (e) => { if (e.target === cari || e.target.closest("#cari-tutup")) cari.hidden = true; });

  // ---------- Pilihan warna peta ----------
  // Keterangan warna tipe di atas peta: ketuk satu tipe untuk menyorot kavlingnya saja
  const tipeEl = document.getElementById("tipe"), tipeInfo = document.getElementById("tipe-info"); let sorotTipe = "";
  function renderTipe() {
    const m = new Map(), wadah = document.getElementById("tipe-warna"); kavling.forEach(({ block, unit, st }) => { const k = tipeOf(unit); if (!m.has(k)) m.set(k, { n: 0, b: new Set() }); const q = m.get(k); if (st === "tersedia") q.n++; q.b.add(/^A-/.test(block.id) ? "A" : block.id); });
    Object.keys(WARNA).filter((k) => m.has(k)).forEach((k) => { const q = m.get(k), blok = [...q.b].sort((x, y) => x.localeCompare(y, "id", { numeric: true })).join(", "), b = document.createElement("button"); b.type = "button"; b.innerHTML = "<i></i><span></span><small></small>"; b.children[0].style.background = WARNA[k]; b.children[1].textContent = namaTipe(k); b.children[2].textContent = blok; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => { sorotTipe = sorotTipe === k ? "" : k; wadah.classList.toggle("ada", !!sorotTipe); [...wadah.children].forEach((e) => { const on = e === b && !!sorotTipe; e.classList.toggle("is-on", on); e.setAttribute("aria-pressed", on); }); tipeInfo.textContent = sorotTipe ? `${namaTipe(k)} ada di blok ${blok}. ${q.n ? q.n + " unit masih tersedia." : "Semua unit yang dijual sudah terjual."}` : ""; overlay.querySelectorAll(".mp-unit").forEach((g) => g.classList.toggle("is-redup", !!sorotTipe && g.dataset.t !== sorotTipe)); if (sorotTipe) stageInner.scrollIntoView({ behavior: "smooth", block: "start" }); }); wadah.appendChild(b); });
  }
  const mpImg = document.getElementById("mp-image"), modeEl = document.getElementById("mp-mode");
  // Dasar peta dua ukuran: ringan saat utuh, tajam (masterplan-3d-hd.webp) baru diunduh ketika diperbesar.
  let hd = false, hdMinta = false; const gantiDasar = () => { const src = hd ? "assets/masterplan-3d-hd.webp" : "assets/masterplan-3d.webp"; if (mpImg.getAttribute("src") !== src) mpImg.src = src; };
  function mintaHd(skala) { if (hdMinta || skala * stageInner.clientWidth * Math.min(3, devicePixelRatio || 1) < 1900 || (navigator.connection && navigator.connection.saveData)) return; hdMinta = true; const q = new Image(); q.onload = () => { hd = true; gantiDasar(); }; q.onerror = () => { hdMinta = false; }; q.src = "assets/masterplan-3d-hd.webp"; }
  function setWarna(m) { overlay.dataset.w = m; zoomTarget.dataset.w = m; tipeEl.hidden = m === "asli"; gantiDasar(); modeEl.querySelectorAll("button").forEach((b) => { b.classList.toggle("is-on", b.dataset.w === m); b.setAttribute("aria-pressed", b.dataset.w === m); }); }
  modeEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setWarna(b.dataset.w); });

  // ---------- Facility markers (mosque, etc.) ----------
  function renderFacilities() {
    (data.facilities || []).forEach((fac) => {
      const box = pxBox(fac.box);
      if (/Gerbang Utama/.test(fac.name)) box.height = 484 * KV - box.top;               // dari tulisan nama sampai gerbang
      let el;
      if (fac.clipPath) {
        el = svgEl("polygon", { class: "mp-facility", points: clipPathToPoints(fac.clipPath, box) });
      } else {
        el = svgEl("rect", {
          class: "mp-facility",
          x: box.left.toFixed(2), y: box.top.toFixed(2),
          width: box.width.toFixed(2), height: box.height.toFixed(2),
        });
      }
      const titleEl = svgEl("title");
      titleEl.textContent = fac.name;
      el.appendChild(titleEl);
      el.addEventListener("click", () => openFacilityPopup(fac));
      overlay.appendChild(el);
    });
  }

  // ---------- Pan & zoom ----------
  // Zoom is applied by literally resizing .zoom-target (its width/height in real CSS
  // px, = the viewport's natural size * scale) rather than a CSS `transform: scale()`.
  // A transform-based scale was tried first and looked fine at rest, but on mobile
  // Chromium/WebKit the browser rasterizes a transform-scaled layer into a cached
  // bitmap sized for the scale at the time it was promoted, and doesn't always
  // re-rasterize it at the new (sharper) resolution until something else forces a
  // repaint -- which is exactly why the SOLD stamps stayed blurry after a zoom
  // gesture until the user tapped one. Resizing the actual box instead makes the
  // browser lay out and paint the SVG's vector shapes at their true target
  // resolution every time, no repaint-trigger workaround needed. Only position
  // (translate) still goes through the transform, which is cheap and never blurs.
  // .stage__inner clips the oversized content (overflow:hidden) at its own fixed
  // layout size (unaffected by a child growing past it), acting as the viewport.
  function initPanZoom() {
    const MIN_SCALE = 1;
    const MAX_SCALE = 6;
    let scale = 1, tx = 0, ty = 0;

    function applyTransform() {
      const baseW = stageInner.clientWidth, baseH = stageInner.clientHeight;
      mintaHd(scale); zoomTarget.style.width = (baseW * scale) + "px";
      zoomTarget.style.height = (baseH * scale) + "px";
      zoomTarget.style.transform = `translate(${tx}px, ${ty}px)`;
      // At rest (1x) a one-finger drag should scroll the page like normal, since
      // there's nothing to pan yet -- switch to "none" only once zoomed in, so a
      // drag then moves the map instead of the page scrolling underneath it.
      stageInner.style.touchAction = scale > MIN_SCALE ? "none" : "pan-y";
    }

    function clamp() {
      const vw = stageInner.clientWidth, vh = stageInner.clientHeight;
      const cw = vw * scale, ch = vh * scale;
      const minTx = Math.min(0, vw - cw);
      const minTy = Math.min(0, vh - ch);
      tx = Math.min(0, Math.max(tx, minTx));
      ty = Math.min(0, Math.max(ty, minTy));
    }

    function zoomAt(clientX, clientY, factor) {
      const rect = stageInner.getBoundingClientRect();
      const px = clientX - rect.left, py = clientY - rect.top;
      const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale * factor));
      if (newScale === scale) return;
      const contentX = (px - tx) / scale;
      const contentY = (py - ty) / scale;
      scale = newScale;
      tx = px - contentX * scale;
      ty = py - contentY * scale;
      clamp();
      applyTransform();
    }

    zoomInBtn.addEventListener("click", () => {
      const r = stageInner.getBoundingClientRect();
      zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.4);
    });
    zoomOutBtn.addEventListener("click", () => {
      const r = stageInner.getBoundingClientRect();
      zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1 / 1.4);
    });
    zoomResetBtn.addEventListener("click", () => {
      scale = 1; tx = 0; ty = 0;
      applyTransform();
    });

    // Plain wheel scrolls the PAGE like normal -- only Ctrl/Cmd+wheel (also how
    // browsers report trackpad pinch-zoom) zooms the map. Previously every wheel
    // tick over the map was captured for zoom, so hovering the map (which covers
    // most of the page) made it impossible to scroll the page with the mouse wheel.
    stageInner.addEventListener("wheel", (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const factor = Math.pow(1.0015, -e.deltaY);
      zoomAt(e.clientX, e.clientY, factor);
    }, { passive: false });

    // Unified mouse + touch pan/pinch via Pointer Events, with click-vs-drag
    // disambiguation so a real drag doesn't also fire a unit's click/popup.
    //
    // Pointer capture is deliberately NOT taken on pointerdown -- calling
    // setPointerCapture() immediately makes Chromium retarget the eventual
    // pointerup/click to the capturing element (stageInner) instead of whatever
    // was actually under the cursor, which silently broke every unit/button click.
    // Instead we only capture once real movement is detected (past CLICK_SLOP),
    // i.e. once we're sure it's a drag, not a tap -- a plain click never captures,
    // so it reaches its real target normally; a real drag captures and the
    // resulting click harmlessly lands on stageInner itself instead.
    const CLICK_SLOP = 4;
    const pointers = new Map();
    let panStart = null;
    let pinchStart = null;
    let dragOccurred = false;

    function tryCapture(id) {
      try { stageInner.setPointerCapture(id); } catch (err) { /* pointer already gone -- ignore */ }
    }

    stageInner.addEventListener("pointerdown", (e) => {
      // Reset before the zoom-controls early-return below -- otherwise a real drag
      // gesture's dragOccurred=true would leak into the very next tap on a zoom
      // button and get silently swallowed by the click-suppression listener further
      // down, since that tap's own pointerdown never reaches the line that clears it.
      dragOccurred = false;
      if (e.target.closest(".zoom-controls")) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        panStart = { x: e.clientX, y: e.clientY, tx, ty, pointerId: e.pointerId, captured: false };
        pinchStart = null;
      } else if (pointers.size === 2) {
        // Two fingers down is already unambiguous -- capture both immediately.
        panStart = null;
        dragOccurred = true;
        pointers.forEach((_, id) => tryCapture(id));
        stageInner.classList.add("is-panning");
        const pts = Array.from(pointers.values());
        pinchStart = {
          dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
          scale, tx, ty,
          midX: (pts[0].x + pts[1].x) / 2,
          midY: (pts[0].y + pts[1].y) / 2,
        };
      }
    });

    stageInner.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 1 && panStart) {
        const dx = e.clientX - panStart.x, dy = e.clientY - panStart.y;
        if (!panStart.captured && Math.hypot(dx, dy) > CLICK_SLOP) {
          panStart.captured = true;
          dragOccurred = true;
          tryCapture(panStart.pointerId);
          stageInner.classList.add("is-panning");
        }
        if (panStart.captured && scale > MIN_SCALE) {
          tx = panStart.tx + dx;
          ty = panStart.ty + dy;
          clamp();
          applyTransform();
        }
      } else if (pointers.size === 2 && pinchStart) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, pinchStart.scale * (dist / pinchStart.dist)));
        const rect = stageInner.getBoundingClientRect();
        const px = pinchStart.midX - rect.left, py = pinchStart.midY - rect.top;
        const contentX = (px - pinchStart.tx) / pinchStart.scale;
        const contentY = (py - pinchStart.ty) / pinchStart.scale;
        scale = newScale;
        tx = px - contentX * scale;
        ty = py - contentY * scale;
        clamp();
        applyTransform();
      }
    });

    function endPointer(e) {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinchStart = null;
      if (pointers.size === 0) {
        panStart = null;
        stageInner.classList.remove("is-panning");
      } else if (pointers.size === 1) {
        const [id] = pointers.keys();
        const [remaining] = pointers.values();
        panStart = { x: remaining.x, y: remaining.y, tx, ty, pointerId: id, captured: true };
      }
    }
    stageInner.addEventListener("pointerup", endPointer);
    stageInner.addEventListener("pointercancel", endPointer);
    stageInner.addEventListener("pointerleave", (e) => {
      if (pointers.has(e.pointerId)) endPointer(e);
    });

    // Backup for browsers that don't retarget the compatibility click event the
    // way Chromium does: if the gesture that just ended was a real drag/pinch,
    // swallow the click before it reaches a unit/facility's own click listener.
    stageInner.addEventListener("click", (e) => {
      if (dragOccurred) {
        e.stopPropagation();
        e.preventDefault();
      }
    }, true);

    // Ketuk peta di HP saat masih kecil: perbesar halus ke titik yang diketuk. Dipakai juga oleh "Cari kavling".
    function zoomKe(x, y, target) { const a = scale, t0 = performance.now(), f = (t) => { const k = Math.min(1, (t - t0) / 240), e = 1 - Math.pow(1 - k, 3); zoomAt(x, y, (a + (target - a) * e) / scale); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
    stageInner.addEventListener("click", (e) => { if (dragOccurred || e.target.closest(".zoom-controls") || scale > 2.4 || !matchMedia("(pointer: coarse)").matches) return; zoomKe(e.clientX, e.clientY, 3.4); });
    peta = { ke(cell) { scale = 1; tx = ty = 0; applyTransform(); const q = cell.getBoundingClientRect(), v = stageInner.getBoundingClientRect(), t = matchMedia("(max-width: 860px)").matches ? 3.4 : 1.8; scale = t; tx = v.width / 2 - (q.x + q.width / 2 - v.x) * t; ty = Math.min(v.height, innerHeight - 120) / 2 - (q.y + q.height / 2 - v.y) * t; clamp(); applyTransform(); stageInner.scrollIntoView({ block: "start" }); scrollBy(0, -140); } };

    // Establish explicit sizing up front (identical to the natural 100%-width layout
    // at scale 1) so the very first zoom doesn't jump between implicit and explicit sizing.
    applyTransform();
  }

  function openFacilityPopup(fac) {
    currentUnitView = { code: fac.name, unit: { type: fac.name, render: fac.render, facility: true } };
    upView3d.hidden = true; upDatangi.hidden = false; upDatangi.textContent = "Datangi tempat ini";
    upCode.textContent = fac.name;
    upCluster.hidden = true;
    upStatus.hidden = true;

    if (fac.render) {
      upRender.src = fotoFasum(fac);                                                    // tangkapan dari tur 3D (scripts/fasum-foto.js), supaya sama dengan yang didatangi
      upRender.alt = fac.name;
      upRender.hidden = false;
      upRender.classList.add("unit-popup__render--facility");
    } else {
      upRender.hidden = true;
      upRender.removeAttribute("src");
    }

    upType.hidden = true;
    upAddr.hidden = true;

    popup.hidden = false;
    popupBackdrop.hidden = false;
  }

  // ---------- Popup ----------
  function openPopup(block, unit) {
    const code = `SC-${block.id}-${unit.no}`;
    upCode.textContent = unit.title ? `${unit.title} - ${block.id}-${unit.no}` : code;
    currentUnitView = { code, unit };
    upDatangi.hidden = false; upDatangi.textContent = /^A-/.test(block.id) ? "Datangi ruko ini" : "Datangi rumah ini";
    upView3d.hidden = statusOf(unit) === "belum" || !(unit.render || (findHouseView(unit.type) || {}).url);
    upStatus.hidden = false;
    upAddr.hidden = false;
    upCluster.hidden = false;
    upType.hidden = false;

    if (unit.render) {
      upRender.src = unit.render;
      upRender.alt = unit.type;
      upRender.hidden = false;
      upRender.classList.remove("unit-popup__render--facility");
    } else {
      upRender.hidden = true;
      upRender.removeAttribute("src");
    }
    upCluster.textContent = CLUSTER_LABEL[block.cluster] || block.cluster;
    upCluster.hidden = !!unit.title;

    upStatus.textContent =
      unit.status === "SOLD" ? "SOLD" :
      unit.status === "HOLD" ? (unit.statusLabel || "HOLD") : "TERSEDIA";
    upStatus.className = "status-badge " + (
      unit.status === "SOLD" ? "status-badge--sold" :
      unit.status === "HOLD" ? "status-badge--hold" : "status-badge--tersedia"
    );

    const typeName = unit.title ? "" : unit.type;
    upType.textContent = (unit.lb && unit.lt)
      ? `${typeName} · LB ${fmtLT(unit.lb)}/LT ${fmtLT(unit.lt)} m²`
      : unit.lt
      ? (typeName ? `${typeName} · ` : "") + `LT ${fmtLT(unit.lt)} m²`
      : typeName;
    upAddr.textContent = `${block.street || ("Blok " + block.id)} No. ${unit.no} — Shaistanaya City`;
    if (!unit.title) window.dispatchEvent(new CustomEvent("sc:unit", { detail: { code, type: unit.type, cluster: upCluster.textContent } }));   // dicatat js/whatsapp.js

    popup.hidden = false;
    popupBackdrop.hidden = false;
  }

  function closePopup() {
    popup.hidden = true;
    popupBackdrop.hidden = true;
  }

  popupClose.addEventListener("click", closePopup);
  popupBackdrop.addEventListener("click", closePopup);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!cari.hidden) cari.hidden = true; else if (!houseView.hidden) closeHouseView(); else if (!kwView.hidden) closeKawasan(); else closePopup();
    }
  });

  renderLahan();
  renderFacilities();
  renderBlocks();
  renderNama();
  renderTipe();
  setWarna("status");
  initPanZoom();
})();
