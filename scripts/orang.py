"""Membentuk orang 3D dari gambar referensi pemilik: siluet depan dan samping dijadikan volume, lalu foto depan, samping, dan belakang ditempelkan.
Pakai: python3 -I scripts/orang.py <folder potongan PNG transparan {nama}_{d|s|b}.png> <folder hasil>
Butuh numpy, scipy, scikit-image, fast-simplification, pillow."""
import sys, json, base64, numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage import measure
import fast_simplification as fs
SRC, OUT = sys.argv[1], sys.argv[2]
# h tinggi (m), selang = tinggi selangkangan, leher = batas kepala, lengan = jarak lengan dari sumbu badan (semua bagian dari tinggi)
ORANG = {"jas": dict(h=1.78, selang=.44, leher=.845, lengan=0), "hijau": dict(h=1.76, selang=.46, leher=.86, lengan=.115),
         "putih": dict(h=1.64, selang=.42, leher=.84, lengan=.118), "muda": dict(h=1.52, selang=.41, leher=.73, lengan=.1)}
N = 150
def buka(k, v):
    try: im = Image.open(f"{SRC}/{k}_{v}.png")
    except FileNotFoundError: return None
    a = np.asarray(im).astype(float); m = nd.binary_opening(a[..., 3] > 128, np.ones((7, 7))); lb, n = nd.label(m); m = lb == 1 + np.argmax(nd.sum(m, lb, range(1, n + 1)))
    m = nd.binary_fill_holes(m) & (a[..., 3] > 60) if v == "s" else m
    ys, xs = np.where(m); s = slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1); return a[s][..., :3], m[s]
def ratakan(c, m, sel):                                                                        # kedua telapak kaki dibuat menapak di tinggi yang sama
    H, W = m.shape; y0 = int(H * (1 - sel)); xc = np.where(m[y0 - 3])[0].mean(); xc = int(xc); c, m = c.copy(), m.copy()
    for s in (slice(0, xc), slice(xc, W)):
        b = np.where(m[y0:, s].any(1))[0].max() + 1; q = np.clip((np.arange(H - y0) * b / (H - y0)).astype(int) + y0, 0, H - 1); c[y0:, s] = c[q][:, s]; m[y0:, s] = m[q][:, s]
    return c, m, xc / W
def luber(c, m, t=160):                                                                               # warna tepi dilebarkan supaya latar tidak ikut tertempel
    e = nd.binary_erosion(m, iterations=max(2, m.shape[0] // t)); i = nd.distance_transform_edt(~e, return_distances=False, return_indices=True); return c[i[0], i[1]]
def netral(c):                                                                                 # "muda": buang pantulan lampu biru dan merah dari gambar aslinya
    c = c.copy(); r, g, b = c[..., 0], c[..., 1], c[..., 2]; l = c.mean(-1); biru = (b > r + 6) & (l > 45); c[biru] = np.minimum(l[biru] * 1.12, 232)[:, None] * [1, .985, .97]; merah = (r > 150) & (g < r * .62) & (np.arange(len(c))[:, None] > len(c) * .35); c[merah] = [228, 176, 158]; return c
def tepi(c, m):                                                                                # "muda": sorot lampu di tepi rambut diganti warna rambut
    c = c.copy(); H, W = m.shape; yy = np.arange(H)[:, None] / H; d = nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]
    s = (yy < .24) & (d < H * .035) & (c.mean(-1) > 88); s = nd.binary_dilation(s, iterations=4) & (yy < .25); c[s] = (92, 56, 52); return c
def rambut(c, m):                                                                              # "putih": wajah pada foto samping ditutup warna rambut, karena rambutnya jatuh di kedua sisi wajah
    c = c.copy(); H = len(c); r, g, b = c[..., 0], c[..., 1], c[..., 2]; yy, xx = np.mgrid[:H, :c.shape[1]]; muka = (yy < H * .235) & (c.mean(-1) > 78); muka = nd.binary_dilation(muka, iterations=5) & (yy < H * .25)
    i = nd.distance_transform_edt(muka, return_distances=False, return_indices=True, sampling=(1, .25)); c[muka] = c[i[0], i[1]][muka]; c[muka] = c[muka] * .5 + np.array([52, 38, 34]) * .5; return c
def ruas(r): d = np.diff(np.r_[0, r.astype(int), 0]); return [(a, b) for a, b in zip(np.where(d > 0)[0], np.where(d < 0)[0]) if b - a > 1]
hasil = {}
side0 = buka("hijau", "s")
for k, p in ORANG.items():
    c, m = buka(k, "d"); c = netral(c) if k == "muda" else c; c = tepi(c, m) if k == "muda" else c; c, m, xk = ratakan(c, m, p["selang"]); H, W = m.shape; dy = p["h"] / N; lebar = W / H * p["h"]
    kep = m[:int(H * .06)]; xs = np.where(m[int(H * (1 - p["leher"]) / 2)])[0]; xo = (xs.min() + xs.max()) / 2 / H * p["h"] if k != "jas" else W * xk / H * p["h"]
    sd = buka(k, "s"); sm = (sd or side0)[1]; Hs, Ws = sm.shape; bl = buka(k, "b"); et = 110
    if k == "putih": sd = (rambut(*sd), sd[1])
    if k == "muda": bl = (netral(bl[0]), bl[1])
    # profil samping per baris: depan dan belakang (m), sumbu z=0 di tengah badan
    zf, zb = np.zeros(N), np.zeros(N)
    for i in range(N):
        r = np.where(sm[min(Hs - 1, int((i + .5) / N * Hs))])[0]; zf[i], zb[i] = r.min() / Hs * p["h"], (r.max() + 1) / Hs * p["h"]
    z0 = np.median((zf + zb)[int(N * .2):int(N * .5)]) / 2; zf, zb = z0 - zf, z0 - zb
    if k == "muda":
        for i in range(N):
            y = 1 - (i + .5) / N; w = [b - a for a, b in ruas(m[int((i + .5) / N * H)])]; w = max(w) / H * p["h"] / 2
            d = w * .92 if y > p["leher"] else min(.115, w * .8) if y > p["selang"] else w * 1.05; zf[i], zb[i] = d, -d
            if y < .06: zf[i], zb[i] = .135, -.075
    zf, zb = nd.gaussian_filter1d(zf, 1), nd.gaussian_filter1d(zb, 1); z1 = max(zf.max(), -zb.min()) + 5 * dy
    X = np.arange(-4 * dy, lebar + 4 * dy, dy); Z = np.arange(-z1, z1, dy); F = np.full((N + 8, len(X), len(Z)), -5 * dy); ZZ = Z[None, :]
    belah = np.full(N, xk * W)                                                                  # garis di antara dua kaki, per baris
    for i in range(N):
        y = 1 - (i + .5) / N; r = [t for t in ruas(m[int((i + .5) / N * H)]) if t[1] - t[0] > .03 * H]
        if y < p["selang"]:
            cel = [(a[1] + b[0]) / 2 for a, b in zip(r, r[1:]) if abs((a[1] + b[0]) / 2 - xk * W) < .14 * W and a[1] - a[0] > .055 * H and b[1] - b[0] > .055 * H]; belah[i] = min(cel, key=lambda q: abs(q - xk * W)) if cel else belah[i - 1]
    belah = nd.gaussian_filter1d(nd.median_filter(belah, 7), 2)
    for i in range(N):
        y = 1 - (i + .5) / N; sg = ruas(nd.binary_closing(m[int((i + .5) / N * H)], np.ones(3)))
        if y < p["selang"]:                                                                    # kaki yang bersinggungan dipisahkan di sumbu badan
            q = int(belah[i]); g = max(1, int((.013 if y > .09 else .018) * H)); sg = [t for a, b in sg for t in ([(a, q - g), (q + g, b)] if a < q - g and b > q + g else [(a, min(b, q - g) if a < q - g else b)] if (a + b) / 2 < q else [(max(a, q + g), b)]) if t[1] - t[0] > 1]
        big = max(b - a for a, b in sg)
        for a, b in sg:
            hw = (b - a) / 2 / H * p["h"]; xc = (a + b) / 2 / H * p["h"]; f, k0 = zf[i], zb[i]; hd, zc = (f - k0) / 2, (f + k0) / 2
            kaki = y < p["selang"]; tangan = not kaki and b - a < big * .6 or kaki and y > .3 and b - a < .055 * H
            if tangan: hd = min(hd, hw * 1.15); zc *= .6
            elif kaki and y > .085: hd = min(hd, hw * 1.2)
            e = 2.2 if y > p["leher"] else 2.5; R = (np.abs((X[:, None] - xc) / hw) ** e + np.abs((ZZ - zc) / hd) ** e) ** (1 / e); j = N + 3 - i
            F[j] = np.maximum(F[j], np.maximum((1 - R) * min(hw, hd), -5 * dy))
    F = nd.gaussian_filter(F, .85); v, t, _, _ = measure.marching_cubes(F, 0); v, t = fs.simplify(v.astype("f4"), t.astype("i4"), target_reduction=max(0, 1 - 5200 / len(t)))
    P = np.c_[X[0] + v[:, 1] * dy, (v[:, 0] - 4 + .5) * dy, Z[0] + v[:, 2] * dy]
    a, b, d = P[t[:, 0]], P[t[:, 1]], P[t[:, 2]]; n = np.cross(b - a, d - a); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12
    ct = (a + b + d) / 3
    if ((n * (ct - P.mean(0)))[:, 0].mean()) < 0: t = t[:, ::-1]; n = -n
    # tekstur: panel depan | samping | belakang
    T, pw = 768, [int(768 * W / H), int(768 * (Ws / Hs)) if sd else 0, int(768 * (bl[1].shape[1] / bl[1].shape[0])) if bl else int(768 * W / H)]
    kecil = lambda q, w: Image.fromarray(q.clip(0, 255).astype("uint8")).resize((w, T), Image.LANCZOS)
    im = Image.new("RGB", (sum(pw), T)); dp = luber(c, m, et); im.paste(kecil(dp, pw[0]), (0, 0))
    if sd: im.paste(kecil(luber(*sd), pw[1]), (pw[0], 0))
    if bl: im.paste(kecil(luber(*bl, et), pw[2]), (pw[0] + pw[1], 0))
    else:                                                                                      # punggung "jas": rambut dan jas polos, celana dari foto depan
        q = dp[:, ::-1].copy(); yy = np.arange(H) / H; g = np.random.default_rng(3).normal(0, 1, (H, W)); g = nd.gaussian_filter(g, 2.2) * 2.2 * 5
        xx = np.linspace(-1, 1, W)[None, :]; sh = 1.06 - .22 * xx ** 2; isi = lambda s, w: q.__setitem__(s, (np.array(w)[None, None] * (sh + 0 * g)[s][..., None] + g[s][..., None]))
        isi(slice(0, int(H * .125)), (30, 25, 23)); isi(slice(int(H * .125), int(H * .165)), (140, 82, 50)); isi(slice(int(H * .165), int(H * .53)), (27, 35, 62))
        y0, y1 = int(H * .47), int(H * .6); L = q[y0:y1, :int(W * .2)], q[y0:y1, int(W * .82):]; o = dp[:, ::-1]; q[y0:y1, :int(W * .2)] = o[y0:y1, :int(W * .2)]; q[y0:y1, int(W * .8):] = o[y0:y1, int(W * .8):]
        im.paste(kecil(q, pw[2]), (pw[0] + pw[1], 0))
    TW = sum(pw); im.save(f"{OUT}/{k}.webp", quality=84, method=6)
    ku = np.stack([n[:, 2], np.abs(n[:, 0]) - .12 if sd else np.full(len(n), -9.), -n[:, 2]], 1)
    if sd:                                                                                      # foto samping hanya untuk sisi luar badan, bukan perut dan bagian dalam kaki
        ax, yy = ct[:, 0] - xo, ct[:, 1] / p["h"]; dalam = (yy < p["selang"]) & (np.sign(n[:, 0]) != np.sign(ct[:, 0] - np.interp(-yy, -(1 - (np.arange(N) + .5) / N), belah) / H * p["h"])); perut = (yy < p["leher"] - .06) & (yy > p["selang"] - .08) & (np.abs(ax) < .1 * p["h"]); paha = (yy > (.09 if k == "putih" else p["selang"] - .12)) & (yy < p["selang"] + .02) & (np.abs(ax) < .118 * p["h"]); ku[dalam | perut | paha, 1] = -9
        if k == "putih": ku[(yy > .76) & (ct[:, 2] > .02), 1] -= .35; ku[(yy > .6) & (yy < .81) & (np.abs(ax) > .07 * p["h"]), 1] = -9
    else: s0 = np.clip((ct[:, 2] - (.035 if k == "jas" else .005)) * 40, -1, 1) * np.abs(n[:, 0]) * 1.2; ku[:, 0] += s0; ku[:, 2] -= s0
    # haluskan pilihan sisi antar segitiga bertetangga supaya sambungan foto tidak bergerigi
    vk = np.zeros((len(P), 3)); cn = np.zeros(len(P))
    for r in range(3): np.add.at(vk, t[:, r], ku); np.add.at(cn, t[:, r], 1)
    ku = (vk / cn[:, None])[t].mean(1); s = ku.argmax(1)
    pos, uv, idx, peta = [], [], [], {}
    for q, w in zip(t, s):
        for i in q:
            kk = (int(i), int(w))
            if kk not in peta:
                x, y, z = P[i]; peta[kk] = len(pos); pos.append((x - xo, y, z))
                u = [x / lebar * pw[0], pw[0] + (z0 - z) / (Ws / Hs * p["h"]) * pw[1], pw[0] + pw[1] + (1 - x / lebar) * pw[2]][w]; lo = [0, pw[0], pw[0] + pw[1]][w]; uv.append((np.clip(u, lo + 1, lo + pw[w] - 1) / TW, np.clip(y / p["h"], 0, 1)))
            idx.append(peta[kk])
    b6 = lambda a: base64.b64encode(np.asarray(a).round().astype("<u2").tobytes()).decode()
    hasil[k] = dict(h=p["h"], pinggul=p["selang"] * p["h"] * 1.08, bahu=(p["leher"] - .05) * p["h"], lengan=p["lengan"] * p["h"], xk=[round(float(np.interp(-j / 24 * p["selang"], -(1 - (np.arange(N) + .5) / N), belah)) / H * p["h"] - xo, 4) for j in range(25)], sel=round(p["selang"] * p["h"], 4), p=b6((np.array(pos) + 2) * 12000), u=b6(np.array(uv) * 65535), i=b6(idx))
    print(k, len(idx) // 3, "segitiga", len(pos), "titik", im.size)
json.dump(hasil, open(f"{OUT}/orang.json", "w"), separators=(",", ":"))
