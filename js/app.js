(function () {
  "use strict";

  const data = MASTERPLAN_DATA;
  const overlay = document.getElementById("mp-overlay");
  const stageInner = document.getElementById("stage-inner");
  const zoomTarget = document.getElementById("zoom-target");
  const zoomInBtn = document.getElementById("zoom-in");
  const zoomOutBtn = document.getElementById("zoom-out");
  const zoomResetBtn = document.getElementById("zoom-reset");
  const legendTypesEl = document.getElementById("legend-types");
  const legendPanel = document.getElementById("legend-panel");
  const btnLegend = document.getElementById("btn-legend");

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
  stageInner.style.aspectRatio = IMG_W + " / " + IMG_H;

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

  // Shared gradient/shadow defs for the SOLD stamp (added once, referenced by every
  // SOLD tag via url(#...)) -- see createSoldTag() for why this replaced an <image>
  // pointing at assets/sold-tag.svg.
  function ensureSoldDefs() {
    if (overlay.querySelector("#soldFill")) return;
    const defs = svgEl("defs");
    const grad = svgEl("linearGradient", { id: "soldFill", x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
    grad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#ee3a35" }));
    grad.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#c8171c" }));
    defs.appendChild(grad);
    const filter = svgEl("filter", { id: "soldShadow", x: "-30%", y: "-30%", width: "160%", height: "160%" });
    filter.appendChild(svgEl("feDropShadow", {
      dx: "4", dy: "6", stdDeviation: "6", "flood-color": "#000000", "flood-opacity": "0.35",
    }));
    defs.appendChild(filter);
    overlay.appendChild(defs);
  }

  // The SOLD stamp (tilted red badge, white "SOLD" text) as real inline SVG shapes,
  // mirroring assets/sold-tag.svg's own markup (viewBox 0 0 400 242) instead of
  // loading it via <image href="...">. An <image> referencing an external SVG gets
  // rasterized once by the browser at its initial displayed size, so it looked crisp
  // at rest but went blurry once zoomed in via our CSS transform -- native shapes in
  // the same SVG document stay vector and redraw sharp at any zoom.
  function createSoldTag(cx, cy, tagW, tagH) {
    const scale = Math.min(tagW / 400, tagH / 242);
    const ox = (cx - tagW / 2) + (tagW - 400 * scale) / 2;
    const oy = (cy - tagH / 2) + (tagH - 242 * scale) / 2;
    const g = svgEl("g", {
      class: "mp-unit__tag mp-unit__tag--img",
      transform: `translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${scale.toFixed(4)})`,
    });
    const shadowG = svgEl("g", { filter: "url(#soldShadow)" });
    const tiltG = svgEl("g", { transform: "rotate(-12 200 121)" });
    tiltG.appendChild(svgEl("rect", {
      x: "35", y: "71", width: "330", height: "100", rx: "18",
      fill: "url(#soldFill)", stroke: "#ffffff", "stroke-width": "6",
    }));
    const text = svgEl("text", {
      x: "200", y: "141", "text-anchor": "middle",
      "font-family": "Arial, Helvetica, sans-serif", "font-weight": "800",
      "font-size": "66", fill: "#ffffff", "letter-spacing": "2",
    });
    text.textContent = "SOLD";
    tiltG.appendChild(text);
    shadowG.appendChild(tiltG);
    g.appendChild(shadowG);
    return g;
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

  const upView3d = document.getElementById("up-view3d");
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
    jalan: hvIcon('<circle cx="13" cy="4.6" r="1.7"/><path d="M12.500 8.500 9 11l-.8 3M12.500 8.500l1 5.500 3 6M12.500 8.500l2.500 3 2.700.8M13 14l-2 3-3 3.500"/>'),
    atas: hvIcon('<path d="M4 7l5-2.500 6 2.500 5-2.500V17l-5 2.500-6-2.500-5 2.500Z"/><path d="M9 4.500V17M15 7v12.500"/>'),
    tutup: hvIcon('<path d="M6 6l12 12M18 6 6 18"/>'),
  };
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
      refreshSheet = buildSheet;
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
      const ic = unit.facility ? null : findInterior(unit.type);
      hvTabs.hidden = !ic; hvTabs.querySelectorAll(".hv-tab").forEach((x) => x.classList.toggle("is-on", x.dataset.mode === "luar"));
    }
    if (disposeHouse) { disposeHouse(); disposeHouse = null; }
    const cfg = findHouseView(unit.type);
    const url = cfg && cfg.url;
    hvCode.textContent = code;
    hvType.textContent = unit.facility ? "Fasilitas umum" : unit.type;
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

  upView3d.addEventListener("click", () => openHouseView());

  // ---------- Jelajahi Kawasan: semua unit dalam satu dunia 3D (js/kawasan-view.js) ----------
  const kwView = document.getElementById("kawasan"), kwBody = document.getElementById("kw-body"), kwPlace = document.getElementById("kw-place");
  let kawasan = null, kwAbort = null, kwSeq = 0;
  function closeKawasan() { kwSeq++; if (kwAbort) kwAbort(); kwAbort = null; if (kawasan) kawasan.dispose(); kawasan = null; kwBody.innerHTML = ""; kwView.hidden = true; }
  function openKawasan() {
    if (!kwView.hidden) return; closePopup(); const seq = ++kwSeq; kwView.hidden = false; kwBody.innerHTML = ""; kwPlace.textContent = "Shaistanaya City";
    const el = (tag, cls, parent) => { const d = document.createElement(tag); d.className = cls; parent.appendChild(d); return d; };
    const card = el("div", "kw-card", kwBody); card.hidden = true;
    const showCard = (hit) => {
      card.hidden = !hit; if (!hit) return; card.innerHTML = "";
      const u = hit.unit && hit.unit.unit, b = hit.unit && hit.unit.block, view = u ? { code: `SC-${b.id}-${u.no}`, unit: u } : { code: hit.facility.name, unit: { type: hit.facility.name, render: hit.facility.render, facility: true } };
      const unreleased = u && u.status === "HOLD" && u.statusLabel === "BELUM DIJUAL";
      const x = el("button", "kw-card__x", card); x.type = "button"; x.setAttribute("aria-label", "Tutup"); x.innerHTML = HV_ICONS.tutup; x.addEventListener("click", () => { card.hidden = true; });
      el("div", "kw-card__code", card).textContent = u && u.title ? `${u.title} - ${b.id}-${u.no}` : view.code;
      if (u) el("div", "kw-card__type", card).textContent = [u.title ? "" : u.type, u.lb && u.lt ? `LB ${fmtLT(u.lb)}/LT ${fmtLT(u.lt)} m²` : "", u.status === "SOLD" ? "Terjual" : u.status === "HOLD" ? (unreleased ? "Belum dijual" : "Show unit") : "Tersedia"].filter(Boolean).join(" · ");
      const row = el("div", "kw-card__row", card), btn = (t, main, fn) => { const q = el("button", main ? "is-main" : "", row); q.type = "button"; q.textContent = t; q.addEventListener("click", fn); };
      if (u && kawasan.mode() === "atas") btn("Jalan ke sini", false, () => { card.hidden = true; kawasan.goUnit(hit.unit.code); });
      if (!unreleased) btn("Lihat Tampilan 3D", true, () => { currentUnitView = view; kawasan.pause(); openHouseView(); });
      if (u && !u.title && !unreleased) window.dispatchEvent(new CustomEvent("sc:unit", { detail: { code: view.code, type: u.type, cluster: CLUSTER_LABEL[b.cluster] || b.cluster } }));   // dicatat js/whatsapp.js, sama seperti popup unit
    };
    let bar = null; const mark = () => { if (!bar || !kawasan) return; const open = sheet.classList.contains("is-open"), m = kawasan.mode(); bar.children[0].classList.toggle("is-on", !open && m === "jalan"); bar.children[1].classList.toggle("is-on", !open && m === "atas"); bar.children[2].classList.toggle("is-on", open); };
    const sheet = el("div", "hv-sheet", kwBody), hint = el("div", "hv-hint", kwBody);
    const tips = () => { hint.textContent = kawasan.mode() === "atas" ? "Geser untuk memindah peta · cubit/scroll untuk zoom · ketuk rumah" : "Geser untuk menoleh · ketuk rumah untuk melihat unitnya"; hint.classList.remove("is-gone"); clearTimeout(tips.t); tips.t = setTimeout(() => hint.classList.add("is-gone"), 6000); };
    import("./kawasan-view.js").then((m) => seq === kwSeq && m.mountKawasan(kwBody, data, { onAbort: (f) => { kwAbort = f; }, onPick: showCard, onPlace: (t) => { kwPlace.textContent = t; }, onMode: () => { card.hidden = true; mark(); if (kawasan) tips(); } })).then((v) => {
      if (!v) return; if (seq !== kwSeq) { v.dispose(); return; } kawasan = v; kwAbort = null;
      bar = el("div", "hv-bar", kwBody); const add = (t, icon, fn) => { const b = el("button", "", bar); b.type = "button"; b.innerHTML = HV_ICONS[icon] + "<span></span>"; b.lastChild.textContent = t; b.addEventListener("click", fn); };
      add("Jalan kaki", "jalan", () => { sheet.classList.remove("is-open"); v.setMode("jalan"); mark(); }); add("Lihat dari atas", "atas", () => { sheet.classList.remove("is-open"); v.setMode("atas"); mark(); }); add("Daftar tempat", "daftar", () => { card.hidden = true; sheet.classList.toggle("is-open"); mark(); });
      sheet.innerHTML = '<div class="hv-sheet__head"><span>Mau ke mana?</span><button type="button" data-x="1" aria-label="Tutup">' + HV_ICONS.tutup + "</button></div>"; let grp = "";
      v.places.forEach((p, i) => { if (p.group !== grp) { grp = p.group; el("div", "hv-sheet__grp", sheet).textContent = grp; } const b = el("button", "hv-sheet__row", sheet); b.type = "button"; b.dataset.i = i; b.innerHTML = "<b></b><span></span>"; b.firstChild.textContent = p.group === "BLOK RUMAH" ? p.label.replace("Blok ", "").replace("Ruko", "A") : i + 1; b.lastChild.textContent = p.label + (p.sub ? " · " + p.sub : ""); });
      sheet.addEventListener("click", (e) => { const b = e.target.closest(".hv-sheet__row"); if (!b && !e.target.closest("[data-x]")) return; sheet.classList.remove("is-open"); if (b) v.goPlace(+b.dataset.i); mark(); });
      mark(); tips();
    }).catch((e) => { if (seq !== kwSeq) return; console.error(e); kwBody.innerHTML = '<div class="kw-load">Kawasan 3D gagal dimuat. Coba muat ulang halaman.</div>'; });
  }
  document.getElementById("kw-open").addEventListener("click", openKawasan);
  document.getElementById("kw-close").addEventListener("click", closeKawasan);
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

  function hexToRgba(hex, alpha) {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // ---------- Render unit overlays (real SVG shapes, sharp at any zoom) ----------
  function renderBlocks() {
    ensureSoldDefs();
    data.blocks.forEach((block) => {
      const box = pxBox(block.box);
      const units = block.units.slice().sort((a, b) => a.cell - b.cell);
      const n = units.length;

      units.forEach((unit, i) => {
        // A unit's own clipPath (per-unit -- e.g. E3, a tilted row split into tilted
        // sub-quads) takes priority; a single-unit block's clipPath (e.g. Ruko, one
        // polygon = one block = one unit) is the fallback for blocks that set it at
        // the block level instead. Either way its true shape is a polygon, not a
        // slice of the bounding box.
        const clipPath = unit.clipPath || block.clipPath;

        // Divide the block's box into `n` equal cells along its main axis -- same
        // split the old flexbox layout did, just computed in viewBox px now.
        let cellBox = null;
        if (!clipPath) {
          if (block.orientation === "col") {
            const h = box.height / n;
            cellBox = { left: box.left, top: box.top + i * h, width: box.width, height: h };
          } else {
            const w = box.width / n;
            cellBox = { left: box.left + i * w, top: box.top, width: w, height: box.height };
          }
        }
        const bb = cellBox || box;

        const isUnreleased = unit.status === "HOLD" && unit.statusLabel === "BELUM DIJUAL";
        const statusClass =
          unit.status === "SOLD" ? "mp-unit--sold" :
          isUnreleased ? "mp-unit--unreleased" :
          unit.status === "HOLD" ? "mp-unit--hold" : "mp-unit--tersedia";

        const g = svgEl("g", { class: "mp-unit " + statusClass });
        const titleEl = svgEl("title");
        titleEl.textContent = `${block.id}-${unit.no} · ${unit.title || unit.type} · ${unit.status}`;
        g.appendChild(titleEl);

        let cell;
        if (clipPath) {
          cell = svgEl("polygon", {
            class: "mp-unit__cell",
            points: clipPathToPoints(clipPath, box),
          });
        } else {
          cell = svgEl("rect", {
            class: "mp-unit__cell",
            x: bb.left.toFixed(2), y: bb.top.toFixed(2),
            width: bb.width.toFixed(2), height: bb.height.toFixed(2),
          });
        }
        // Fill with the unit's own type color (matching the legend) instead of a
        // flat status tint, so the site plan reads by type/cluster like the
        // reference master plan -- status is shown via the small SOLD/Show Unit
        // tag on top, not by recoloring the whole cell. Skipped for "tahap1" --
        // those are plain land kavling with no house type/legend color to show,
        // so tinting them grey didn't convey anything and just looked like an
        // arbitrary mark on the still-available units (e.g. B1 01-03). Left plain
        // white instead, matching the untouched/hold look.
        if (!isUnreleased && unit.color && block.cluster !== "tahap1") {
          cell.style.fill = hexToRgba(unit.color, 0.62);
        }
        g.appendChild(cell);

        // Where labels sit/tilt: a polygon cell (e.g. the tilted Ruko row, or E3's own
        // per-unit sub-quads) gets its rotation computed straight from its own true
        // shape (getLabelTransform), so its number/SOLD/SU labels read parallel to the
        // lot's long side instead of sitting axis-aligned against a slanted cell. A
        // plain rectangular cell has no polygon to derive an angle from, so it falls
        // back to the block's own manually-measured block.tagRotate -- 0 for every
        // block that doesn't set it, so nothing there changes.
        let labelCx, labelCy, labelAngle, labelW, labelH;
        if (clipPath) {
          const t = getLabelTransform(clipPathToAbsPoints(clipPath, box));
          labelCx = t.cx; labelCy = t.cy; labelAngle = t.angle;
          labelW = t.width; labelH = t.height;
        } else {
          labelCx = bb.left + bb.width / 2;
          labelCy = bb.top + bb.height / 2;
          labelAngle = block.tagRotate || 0;
          labelW = bb.width; labelH = bb.height;
        }
        const rotateAttr = labelAngle
          ? `rotate(${labelAngle.toFixed(2)} ${labelCx.toFixed(2)} ${labelCy.toFixed(2)})`
          : null;

        // Tahap 1 kavling already print their own lot number on the base image, so
        // our overlay number is redundant -- and per owner feedback, the
        // still-available ones (e.g. B1 01-03) should look as blank as an
        // unreleased cell instead of drawing attention with a duplicate number.
        if (!isUnreleased && block.cluster !== "tahap1") {
          const noText = svgEl("text", {
            class: "mp-unit__no",
            x: labelCx.toFixed(2), y: labelCy.toFixed(2),
          });
          if (rotateAttr) noText.setAttribute("transform", rotateAttr);
          noText.textContent = unit.no;
          g.appendChild(noText);
        }

        if (unit.status === "SOLD" || (unit.status === "HOLD" && !isUnreleased)) {
          if (unit.status === "SOLD") {
            // Native vector stamp (bold, crisp at any zoom) instead of rendered text
            // or an <image> reference -- badge sized at 80%x60% of the cell, not
            // filling it, so the cell's own type color still shows around it (same
            // as the reference master plan's small "terjual" sticker on a colored lot).
            const tagW = labelW * 0.8, tagH = labelH * 0.6;
            const soldTag = createSoldTag(labelCx, labelCy, tagW, tagH);
            if (rotateAttr) {
              // Prepended (not appended) -- it must be the outermost transform, applied
              // in the same absolute cell-center coordinates as labelCx/labelCy, not
              // inside the already-scaled/translated local space createSoldTag() set up.
              soldTag.setAttribute("transform", rotateAttr + " " + soldTag.getAttribute("transform"));
            }
            g.appendChild(soldTag);
          } else {
            // Hold/"Show Unit" units keep the short text label since there's no
            // equivalent stamp asset.
            const tagW = labelW * 0.62, tagH = labelH * 0.26;
            const tagG = svgEl("g", { class: "mp-unit__tag" });
            tagG.appendChild(svgEl("rect", {
              class: "mp-unit__tag-bg",
              x: (labelCx - tagW / 2).toFixed(2), y: (labelCy - tagH / 2).toFixed(2),
              width: tagW.toFixed(2), height: tagH.toFixed(2), rx: (2 * VB).toFixed(2),
            }));
            const tagText = svgEl("text", {
              class: "mp-unit__tag-text",
              x: labelCx.toFixed(2), y: labelCy.toFixed(2),
            });
            tagText.textContent = "SU";
            tagG.appendChild(tagText);
            if (rotateAttr) tagG.setAttribute("transform", rotateAttr);
            g.appendChild(tagG);
          }
        }

        if (!isUnreleased) {
          g.style.cursor = "pointer";
          g.addEventListener("click", () => openPopup(block, unit));
        } else {
          g.style.cursor = "default";
        }
        overlay.appendChild(g);
      });
    });
  }

  // ---------- Facility markers (mosque, etc.) ----------
  function renderFacilities() {
    (data.facilities || []).forEach((fac) => {
      const box = pxBox(fac.box);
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
      zoomTarget.style.width = (baseW * scale) + "px";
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

    // Establish explicit sizing up front (identical to the natural 100%-width layout
    // at scale 1) so the very first zoom doesn't jump between implicit and explicit sizing.
    applyTransform();
  }

  function openFacilityPopup(fac) {
    currentUnitView = { code: fac.name, unit: { type: fac.name, render: fac.render, facility: true } };
    upView3d.hidden = !(findHouseView(fac.name) || {}).url;
    upCode.textContent = fac.name;
    upCluster.hidden = true;
    upStatus.hidden = true;

    if (fac.render) {
      upRender.src = fac.render;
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
    upView3d.hidden = !(unit.render || (findHouseView(unit.type) || {}).url);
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
      if (!houseView.hidden) closeHouseView(); else if (!kwView.hidden) closeKawasan(); else closePopup();
    }
  });

  // ---------- Legend ----------
  function renderLegend() {
    legendTypesEl.innerHTML = "";
    data.legend.forEach((item) => {
      const row = document.createElement("div");
      row.className = "legend-row";
      row.innerHTML = `<span class="swatch" style="background:${item.color}"></span>${item.label}`;
      legendTypesEl.appendChild(row);
    });
  }

  btnLegend.addEventListener("click", () => {
    legendPanel.classList.toggle("is-hidden");
  });

  // On narrow screens the legend is a large inline block (not a floating panel), so start
  // it collapsed -- the "Legenda" button still opens it the same way as on desktop.
  if (window.matchMedia("(max-width: 860px)").matches) {
    legendPanel.classList.add("is-hidden");
  }

  renderBlocks();
  renderFacilities();
  renderLegend();
  initPanZoom();
})();
