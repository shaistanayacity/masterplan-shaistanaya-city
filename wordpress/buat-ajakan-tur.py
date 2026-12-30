"""Membuat template Elementor (kontainer) ajakan tur 3D untuk homepage WordPress: python3 wordpress/buat-ajakan-tur.py [alamat situs tur]
Hasil: wordpress/elementor-ajakan-tur.json (impor lewat Templates > Import) dan wordpress/ajakan-tur.html (cadangan: tempel ke satu widget HTML)."""
import json, sys, pathlib
SITUS = (sys.argv[1] if len(sys.argv) > 1 else "https://masterplanshaistanayacity.vercel.app/").rstrip("/") + "/"
ATAS = [("boulevard", "Boulevard saat senja"), ("ruang-tamu", "Ruang tamu Arnica"), ("masterplan", "Masterplan dari atas"), ("vespa", "Keliling naik motor"), ("arnica", "Rumah tipe Arnica"), ("ruang-makan", "Ruang makan New Gwen")]
BAWAH = [("kolam", "Kolam renang Arnica"), ("new-gwen", "Rumah tipe New Gwen"), ("papan-nama", "Papan nama malam hari"), ("kamar", "Kamar tidur Bianca"), ("dari-atas", "Kawasan dari atas"), ("masjid", "Masjid An-Nur")]
JUDUL = 'Jelajahi <span style="color:#a9a9a9">sebelum</span> datang'
TEKS = '<p><strong style="color:#a8842c">Shaistanaya City</strong> kini bisa dikeliling dari HP. Naik motor menyusuri kawasan, masuk ke rumahnya, lalu cek kavling yang masih tersedia.</p>'
kartu = lambda L, h: "".join(f'<img src="{SITUS}assets/promo/{f}.webp" alt="{"" if h else a}" width="400" height="400" loading="lazy" decoding="async">' for f, a in L)
baris = lambda L, k: f'<div class="scj-baris scj-{k}"><div class="scj-jalur">{kartu(L, 0)}</div><div class="scj-jalur" aria-hidden="true">{kartu(L, 1)}</div><div class="scj-jalur" aria-hidden="true">{kartu(L, 1)}</div></div>'
VISUAL = f'''<style>
.scj{{--k:clamp(112px,12vw,168px);--g:14px;position:relative;width:100%;overflow:hidden;padding:12px 0}}
.scj-latar{{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:var(--g);-webkit-mask-image:linear-gradient(90deg,transparent,#000 16%,#000 84%,transparent);mask-image:linear-gradient(90deg,transparent,#000 16%,#000 84%,transparent)}}
.scj-baris{{display:flex;width:max-content}}
.scj-jalur{{display:flex;flex:none;gap:var(--g);padding-right:var(--g);animation:scj-geser 46s linear infinite}}
.scj-b .scj-jalur{{animation-direction:reverse}}
.scj .scj-jalur img{{display:block;width:var(--k);height:var(--k);max-width:none;border-radius:10px;object-fit:cover}}
@keyframes scj-geser{{to{{transform:translateX(-100%)}}}}
.scj-hp{{position:relative;z-index:1;display:block;width:min(244px,62vw);margin:0 auto;padding:8px;border-radius:42px;background:#17181a;box-shadow:0 0 0 1.5px #55565a,0 0 80px 46px var(--scj-latar,#f7f7f7),0 26px 50px 4px rgba(0,0,0,.28)}}
.scj-hp video,.scj-hp img{{display:block;width:100%;height:auto;aspect-ratio:390/844;border-radius:34px;object-fit:cover;background:#17181a}}
.scj-hp:focus-visible{{outline:3px solid #a8842c;outline-offset:4px}}
@media (prefers-reduced-motion:reduce){{.scj-jalur{{animation:none}}}}
</style>
<div class="scj"><div class="scj-latar">{baris(ATAS, "a")}{baris(BAWAH, "b")}</div>
<a class="scj-hp" href="{SITUS}#tur" aria-label="Mulai tur 3D Shaistanaya City"><video muted loop playsinline preload="none" poster="{SITUS}assets/promo/tur.webp" data-video="{SITUS}assets/promo/tur.mp4" width="390" height="844"></video></a></div>
<script>(function(){{document.querySelectorAll('.scj-hp video:not([data-siap])').forEach(function(v){{v.dataset.siap=1;v.muted=true;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;var putar=function(){{if(!v.src)v.src=v.dataset.video;var p=v.play();if(p)p.catch(function(){{}})}};if(!('IntersectionObserver' in window))return putar();new IntersectionObserver(function(e){{e[0].isIntersecting?putar():v.pause()}},{{rootMargin:'200px'}}).observe(v)}})}})();</script>'''
px = lambda n: {"unit": "px", "size": n, "sizes": []}
sisi = lambda a, b=None: {"unit": "px", "top": str(a), "right": str(a if b is None else b), "bottom": str(a), "left": str(a if b is None else b), "isLinked": b is None}
celah = lambda n: {"unit": "px", "size": n, "column": str(n), "row": str(n), "isLinked": True}
no = iter(range(1, 99)); id_ = lambda: f"5c3d{next(no):03x}"
W = lambda t, s: {"id": id_(), "elType": "widget", "widgetType": t, "isInner": False, "settings": s, "elements": []}
def K(s, e, dalam=False): return {"id": id_(), "elType": "container", "isInner": dalam, "settings": s, "elements": e}
huruf = lambda f, n, m, w, **k: {"typography_typography": "custom", "typography_font_family": f, "typography_font_size": px(n), "typography_font_size_mobile": px(m), "typography_font_weight": str(w), **k}
def tombol(teks, url, emas):
    s = {"text": teks, "link": {"url": url, "is_external": "", "nofollow": "", "custom_attributes": ""}, "align": "center", **huruf("Lato", 18, 16, 600, typography_text_transform="uppercase"), "button_text_color": "#080808", "hover_color": "#080808", "border_radius": sisi(4), "text_padding": sisi(14, 24), "border_border": "solid", "border_width": sisi(1), "border_color": "#C9A648" if emas else "#080808"}
    s.update({"background_background": "gradient", "background_color": "#C5A24C", "background_color_b": "#E6D28C", "background_gradient_angle": {"unit": "deg", "size": 90, "sizes": []}} if emas else {"background_background": "classic", "background_color": "#FFFFFF"})
    return W("button", s)
isi = K({"content_width": "full", "flex_direction": "column", "flex_align_items": "center", "flex_gap": celah(26), "padding": {**sisi(72, 0), "isLinked": False}, "padding_mobile": {**sisi(56, 0), "isLinked": False}, "background_background": "classic", "background_color": "#F7F7F7", "overflow": "hidden", "_title": "Ajakan tur 3D"}, [
    W("heading", {"title": JUDUL, "header_size": "h2", "align": "center", "title_color": "#080808", **huruf("Optima LT Pro", 48, 30, 600, typography_text_transform="uppercase"), "_padding": {**sisi(0, 20), "isLinked": False}}),
    W("html", {"html": VISUAL, "_element_width": "", "_css_classes": ""}),
    W("text-editor", {"editor": TEKS, "align": "center", "text_color": "#333333", **huruf("Lato", 18, 16, 400), "_element_width": "initial", "_element_custom_width": px(620), "_padding": {**sisi(0, 20), "isLinked": False}}),
    K({"content_width": "full", "flex_direction": "row", "flex_wrap": "wrap", "flex_justify_content": "center", "flex_gap": celah(14), "padding": {**sisi(0, 20), "isLinked": False}}, [tombol("Mulai tur 3D", SITUS + "#tur", True), tombol("Lihat masterplan", SITUS + "#masterplan", False)], True)])
D = pathlib.Path(__file__).parent
(D / "elementor-ajakan-tur.json").write_text(json.dumps({"content": [isi], "page_settings": [], "version": "0.4", "title": "Ajakan tur 3D Shaistanaya City", "type": "container"}, ensure_ascii=False))
(D / "ajakan-tur.html").write_text(f'''<section class="scj-bagian"><style>.scj-bagian{{display:flex;flex-direction:column;align-items:center;gap:26px;padding:clamp(56px,7vw,72px) 0;overflow:hidden;background:#f7f7f7;text-align:center}}.scj-bagian h2{{margin:0;padding:0 20px;color:#080808;font:600 clamp(30px,4vw,48px)/1.2 "Optima LT Pro",sans-serif;text-transform:uppercase}}.scj-teks{{max-width:620px;padding:0 20px;color:#333;font:400 clamp(16px,1.5vw,18px)/1.6 Lato,sans-serif}}.scj-teks p{{margin:0}}.scj-tombol{{display:flex;flex-wrap:wrap;justify-content:center;gap:14px;padding:0 20px}}.scj-tombol a{{padding:14px 24px;border:1px solid #080808;border-radius:4px;color:#080808;background:#fff;font:600 clamp(16px,1.5vw,18px)/1.2 Lato,sans-serif;text-transform:uppercase;text-decoration:none}}.scj-tombol a:first-child{{border-color:#c9a648;background:linear-gradient(90deg,#c5a24c,#e6d28c)}}</style>
<h2>{JUDUL}</h2>{VISUAL}<div class="scj-teks">{TEKS}</div><div class="scj-tombol"><a href="{SITUS}#tur">Mulai tur 3D</a><a href="{SITUS}#masterplan">Lihat masterplan</a></div></section>
''')
print("selesai", SITUS)
