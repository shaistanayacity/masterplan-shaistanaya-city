"""Membentuk orang 3D dari lembar karakter milik pemilik: siluet depan dan samping dijadikan volume; foto depan, samping, dan belakang dipadukan halus di js/orang.js.
Pakai: python3 -I scripts/orang.py <folder potongan PNG transparan {nama}_{d|s|b|q}.png, q = kepala dilihat serong 57 derajat> <folder hasil>
Butuh numpy, scipy, scikit-image, fast-simplification, pillow."""
import sys, json, base64, numpy as np
from multiprocessing import Pool
from PIL import Image
from scipy import ndimage as nd
from skimage import measure
import fast_simplification as fs
SRC, OUT = sys.argv[1], sys.argv[2]
# h tinggi (m), selang = tinggi selangkangan (atau ujung rok), pinggul = poros ayunan kaki, leher = batas kepala, lengan = jarak lengan dari sumbu badan, tangan = tinggi ujung jari, sikat = helai rambut lebih tipis dari ini (piksel) dibuang, bagian = tinggi foto belakang yang tersedia (bagian dari tinggi)
ORANG = {"reza": dict(h=1.80, selang=.46, leher=.855, lengan=.125, tangan=.42), "bela": dict(serong=0, h=1.70, selang=.475, leher=.86, lengan=.1, tangan=.42),
         "maya": dict(serong=0, h=1.66, selang=.455, leher=.845, lengan=.11, tangan=.38), "dimas": dict(h=1.79, selang=.46, leher=.86, lengan=.125, tangan=.42, belakang=.5, turun=.2),
         "eva": dict(serong=0, h=1.74, selang=.255, pinggul=.5, leher=.86, lengan=.1, tangan=.43, langkah=.6),
         "rocky": dict(h=1.42, selang=.37, leher=.715, lengan=.13, tangan=.33), "dara": dict(h=1.22, selang=.3, leher=.625, lengan=.16, tangan=.24, sikat=75, pisah=.36)}
N = 190;
halus = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def ruas(r): d = np.diff(np.r_[0, r.astype(int), 0]); return [(a, b) for a, b in zip(np.where(d > 0)[0], np.where(d < 0)[0]) if b - a > 1]
def buka(k, v):
    a = np.asarray(Image.open(f"{SRC}/{k}_{v}.png")).astype(float); q = ORANG[k].get("sikat", 13); dasar = a[..., 3] > 120; m = nd.binary_opening(dasar, np.ones((13, 13)))
    if q > 13: n = int(len(m) * (1 - ORANG[k]["leher"] + .04)); yy, xx = np.mgrid[-q // 2:q // 2 + 1, -q // 2:q // 2 + 1]; m[:n] = nd.binary_opening(dasar, yy ** 2 + xx ** 2 <= q * q / 4)[:n]
    lb, n = nd.label(m); m = lb == 1 + np.argmax(nd.sum(m, lb, range(1, n + 1))); lb, n = nd.label(~m); luas = nd.sum(~m, lb, range(1, n + 1)) if n else []; tepi = set(np.r_[lb[0], lb[-1], lb[:, 0], lb[:, -1]])
    for i, q in enumerate(luas):                                                               # lubang kecil (mata, kerah) ditutup; celah lengan dibiarkan
        if i + 1 not in tepi and (q < 500 or v == "s"): m |= lb == i + 1
    ys, xs = np.where(m); s = slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1); latar = np.median(np.r_[a[0, :8, :3], a[0, -8:, :3]], 0); w = m & ~((np.abs(a[..., :3] - latar).max(-1) < np.where(np.arange(len(m)) < len(m) * (1 - ORANG[k]["leher"]), 60, 14)[:, None]) & (a[..., 3] < np.where(np.arange(len(m)) < len(m) * (1 - ORANG[k]["leher"]), 250, 150)[:, None]) & (np.arange(len(m))[:, None] < len(m) * .93)); return a[s][..., :3], m[s], w[s]
def ratakan(c, m, warna, sel):                                                                        # kedua telapak kaki dibuat menapak di tinggi yang sama
    H, W = m.shape; y0 = int(H * (1 - sel)); xc = int(np.where(m[y0 - 3])[0].mean()); c, m, warna = c.copy(), m.copy(), warna.copy()
    for s in (slice(0, xc), slice(xc, W)):
        b = np.where(m[y0:, s].any(1))[0].max() + 1; q = np.clip((np.arange(H - y0) * b / (H - y0)).astype(int) + y0, 0, H - 1); c[y0:, s] = c[q][:, s]; m[y0:, s] = m[q][:, s]; warna[y0:, s] = warna[q][:, s]
    return c, m, warna, xc / W
def luber(c, m):                                                                               # warna tepi dilebarkan supaya latar tidak ikut tertempel
    e = nd.binary_erosion(m, iterations=9); i = nd.distance_transform_edt(~e, return_distances=False, return_indices=True); q = c[i[0], i[1]]; b = np.stack([nd.gaussian_filter(q[..., j], 5) for j in range(3)], -1); w = halus(0, 14, nd.distance_transform_edt(~e))[..., None]; return q * (1 - w) + b * w
def selaras(cb, mb, mf):                                                                       # foto belakang ditarik per baris supaya siluetnya sama dengan cermin foto depan
    H, W = mf.shape; hb, wb = mb.shape; q = np.zeros((H, W, 3)); f = mf[:, ::-1]; L = np.zeros((H, 4))
    for y in range(H):
        a = np.where(f[y])[0]; b = np.where(mb[min(hb - 1, y * hb // H)])[0]; L[y] = (a.min(), a.max(), b.min(), b.max())
    L = nd.gaussian_filter1d(nd.median_filter(L, (61, 1)), 26, axis=0)
    for y in range(H):
        a0, a1, b0, b1 = L[y]; x = np.clip(b0 + (np.arange(W) - a0) * (b1 - b0) / max(a1 - a0, 1), 0, wb - 1); i = np.floor(x).astype(int); t = (x - i)[:, None]; r = cb[min(hb - 1, y * hb // H)]; q[y] = r[i] * (1 - t) + r[np.minimum(i + 1, wb - 1)] * t
    return q
def buat(k):
    p = ORANG[k]; h = p["h"]; c, m, wm = buka(k, "d"); c, m, wm, xk = ratakan(c, m, wm, p["selang"]); H, W = m.shape; dy = h / N; lebar = W / H * h; yb = 1 - (np.arange(N) + .5) / N; L = p["leher"]
    kep = np.where(m[int(H * (1 - L) * .55)])[0]; xo = (kep.min() + kep.max()) / 2 / H * h
    cs, sm, ws = buka(k, "s"); Hs, Ws = sm.shape; Lz = Ws / Hs * h; cb, mb, wb = buka(k, "b"); cb = luber(cb, wb)
    if "belakang" in p:                                                                        # foto belakang hanya sampai pinggul: celana memakai cermin foto depan
        n = int(H * p["belakang"]); at = Image.fromarray(cb.clip(0, 255).astype("uint8")).resize((int(cb.shape[1] * n / len(cb)), n), Image.LANCZOS); mt = np.asarray(Image.fromarray(mb).resize(at.size)); dpn = luber(c, wm)[:, ::-1]; cbl = dpn.copy(); atas = selaras(np.asarray(at).astype(float), mt, m[:n]); w = halus(n - 4, n - 40, np.arange(n))[:, None, None]; cbl[:n] = atas * w + dpn[:n] * (1 - w)
    else: cbl = selaras(cb, mb, m)
    # profil samping per baris: depan dan belakang (m); z = 0 di tengah badan
    zf, zb = np.zeros(N), np.zeros(N)
    for i in range(N):
        r = np.where(sm[min(Hs - 1, int((i + .5) / N * Hs))])[0]; zf[i], zb[i] = r.min() / Hs * h, (r.max() + 1) / Hs * h
    z0 = np.median((zf + zb)[int(N * .2):int(N * .5)]) / 2; zf, zb = z0 - zf, z0 - zb
    kpl = yb > L; polos = nd.grey_opening(zf, size=int(N * (.05 if L > .8 else .08))); hid = np.where(kpl & (yb < 1 - (1 - L) * .3), np.clip(zf - polos, 0, .016), 0); hid = nd.gaussian_filter1d(hid, 1.0); zf = np.where(kpl, polos, zf)          # hidung dipisah supaya tidak menjadi tonjolan selebar wajah
    kh = halus(L + .02, L + .06, yb); zh = nd.gaussian_filter1d(zf, 9 if "sikat" in p else 3); zf = zf * (1 - kh) + zh * kh                                                        # dahi dan pipi rata supaya tidak ada bayangan di wajah
    zf, zb = nd.gaussian_filter1d(zf, 1.6), nd.gaussian_filter1d(zb, 1.6); z1 = max(zf.max(), -zb.min()) + 6 * dy
    X = np.arange(-5 * dy, lebar + 5 * dy, dy); Z = np.arange(-z1, z1, dy); F = np.full((N + 10, len(X), len(Z)), -5 * dy); ZZ = Z[None, :]; belah = np.full(N, xk * W)
    for i in range(N):
        y = yb[i]; r = [t for t in ruas(m[int((i + .5) / N * H)]) if t[1] - t[0] > .03 * H]
        if y < p["selang"]:
            cel = [(a[1] + b[0]) / 2 for a, b in zip(r, r[1:]) if abs((a[1] + b[0]) / 2 - xk * W) < .14 * W and a[1] - a[0] > .035 * H and b[1] - b[0] > .035 * H]; belah[i] = min(cel, key=lambda q: abs(q - xk * W)) if cel else belah[i - 1]
    belah = nd.gaussian_filter1d(nd.median_filter(belah, 7), 2)
    # tepi badan tanpa lengan: diketahui di baris yang lengannya terpisah, sisanya diperkirakan, supaya tangan yang menempel tidak menebalkan paha atau dada
    baris = [ruas(m[int((i + .5) / N * H)]) for i in range(N)]; tb = np.full((N, 2), np.nan); bawah = p["tangan"] - .015
    for i in range(N):
        y = yb[i]; r = [t for t in baris[i] if t[1] - t[0] > .012 * H]
        if y < bawah: tb[i] = r[0][0], r[-1][1]
        elif y < L - .1 and len(r) > 1:
            kiri, kanan = r[0], r[-1]; ten = xk * W
            if kiri[1] < ten - .03 * H and kiri[1] - kiri[0] < .085 * H and len(r) > (2 if y < p["selang"] else 1): tb[i, 0] = r[1][0]
            if kanan[0] > ten + .03 * H and kanan[1] - kanan[0] < .085 * H and len(r) > (2 if y < p["selang"] else 1): tb[i, 1] = r[-2][1]
    for s in (0, 1): ok = ~np.isnan(tb[:, s]); tb[:, s] = nd.gaussian_filter1d(np.interp(np.arange(N), np.where(ok)[0], tb[ok, s]), 2)
    for i in range(N):
        y = yb[i]; sg = ruas(nd.binary_closing(m[int((i + .5) / N * H)], np.ones(3)))
        if y < p["selang"]:
            q = int(belah[i]); g = max(1, int(.012 * H)); sg = [t for a, b in sg for t in ([(a, q - g), (q + g, b)] if a < q - g and b > q + g else [(a, min(b, q - g) if a < q - g else b)] if (a + b) / 2 < q else [(max(a, q + g), b)]) if t[1] - t[0] > 1]
        if bawah < y < p.get("pisah", L - .045):
            q = []
            for a, b in sg:
                a0, b0 = tb[i]
                if a < a0 - .014 * H and b > a0 + .02 * H: q.append((a, a0 + .004 * H)); a = a0
                if b > b0 + .014 * H and a < b0 - .02 * H: q.append((b0 - .004 * H, b)); b = b0
                q.append((a, b))
            sg = q
        big = max((b - a for a, b in sg), default=0)
        for a, b in sg:
            if b - a < .008 * H: continue
            hw = (b - a) / 2 / H * h; xc = (a + b) / 2 / H * h; f, k0 = zf[i], zb[i]; hd, zc = (f - k0) / 2, (f + k0) / 2; kaki = y < p["selang"]
            tangan = y < L and (not kaki and b - a < big * .6 or kaki and (a + b) / 2 < tb[i, 0] or kaki and (a + b) / 2 > tb[i, 1])
            if tangan: t = halus(L - .14, L - .03, y) * .75; hd = min(hd, hw * 1.15) * (1 - t) + hd * t; zc *= .6 + .4 * t
            elif kaki and y > .085: hd = min(hd, hw * 1.25)
            e = 2.15 if y > L else 2.4; R = (np.abs((X[:, None] - xc) / hw) ** e + np.abs((ZZ - zc) / hd) ** e) ** (1 / e); j = N + 4 - i; F[j] = np.maximum(F[j], np.maximum((1 - R) * min(hw, hd), -5 * dy))
    F = nd.gaussian_filter(F, (1.7, 1.15, 1.15)); v, t, _, _ = measure.marching_cubes(F, 0); v, t = fs.simplify(v.astype("f4"), t.astype("i4"), target_reduction=max(0, 1 - 6000 / len(t)))
    P = np.c_[X[0] + v[:, 1] * dy, (v[:, 0] - 5 + .5) * dy, Z[0] + v[:, 2] * dy]
    def normal(P, t):
        a, b, d = P[t[:, 0]], P[t[:, 1]], P[t[:, 2]]; n = np.cross(b - a, d - a); q = np.zeros_like(P)
        for r in range(3): np.add.at(q, t[:, r], n)
        return q / (np.linalg.norm(q, axis=1)[:, None] + 1e-12)
    a, b, d = P[t[:, 0]], P[t[:, 1]], P[t[:, 2]]; t = t[:, ::-1] if np.einsum("ij,ij->i", a, np.cross(b, d)).sum() < 0 else t; n = normal(P, t)
    yy, bar = P[:, 1] / h, lambda q: np.interp(-P[:, 1] / h, -yb, q); ax = P[:, 0] - xo; muka = halus(.2, .7, n[:, 2]); P[:, 2] += bar(hid) * np.exp(-(ax / (.0075 * h if L > .8 else .014 * h)) ** 2 / 2) * muka
    # bobot foto per titik: depan, samping, belakang. Wajah selalu dari foto depan supaya mata tidak tampil dua kali.
    tg, dalamnya = bar((zf + zb) / 2), bar((zf - zb) / 2); maju = (P[:, 2] - tg) / dalamnya; kepala = halus(L - .02, L + .01, yy); s = np.abs(n[:, 0]) - .1 - .17 * kepala - (0 if p.get("serong", 1) else kepala * 2 * halus(.12, .36, maju))
    SR = 1.0; q = np.where(P[:, 0] < xo, 1, -1); arah = q * -n[:, 0] * np.sin(SR) + n[:, 2] * np.cos(SR); Xq = q * ax * np.cos(SR) + P[:, 2] * np.sin(SR)                    # sudut serong: pelipis dan pipi
    cq = np.asarray(Image.open(f"{SRC}/{k}_q.png")).astype(float); mq = nd.binary_opening(cq[..., 3] > 120, np.ones((9, 9))); lb, nn = nd.label(mq); mq = lb == 1 + np.argmax(nd.sum(mq, lb, range(1, nn + 1))); yq = np.where(mq.any(1))[0].min(); nq = int((1 - L + .03) * 1500); cq, mq = cq[yq:yq + nq, :, :3], mq[yq:yq + nq]
    Lq = np.zeros((nq, 4)); q0, q1 = Xq.min() - .02, Xq.max() + .02; atas = yy > L - .06
    for i in range(nq):
        b = np.where(mq[i])[0]; d = atas & (np.abs(1 - yy - (i + .5) / 1500) < .012) & (arah > -.15); Lq[i] = (Xq[d].min(), Xq[d].max(), b.min(), b.max()) if d.sum() > 3 and len(b) else np.nan
    for j in range(4): ok = ~np.isnan(Lq[:, j]); Lq[:, j] = np.interp(np.arange(nq), np.where(ok)[0], Lq[ok, j])
    Lq = nd.gaussian_filter1d(nd.median_filter(Lq, (41, 1)), 16, axis=0); Wq = int((q1 - q0) / h * 1500); eq = luber(cq, mq); hq = np.zeros((nq, Wq, 3))
    for i in range(nq): x = Lq[i, 2] + (q0 + (np.arange(Wq) + .5) / Wq * (q1 - q0) - Lq[i, 0]) * (Lq[i, 3] - Lq[i, 2]) / (Lq[i, 1] - Lq[i, 0]); hq[i] = np.stack([np.interp(x, np.arange(eq.shape[1]), eq[i, :, j]) for j in range(3)], 1)
    kaki = halus(p["selang"] + .02, p["selang"] - .02, yy); keluar = np.sign(n[:, 0]) * np.sign(P[:, 0] - bar(belah) / H * h); luar = halus(.055 * h, .085 * h, np.abs(ax)); s -= 2 * (1 - kepala) * ((1 - kaki) * (1 - luar) + kaki * (keluar < 0))
    s -= 2 * halus(p["tangan"] - .03, p["tangan"] + .0, yy) * halus(L - .01, L - .05, yy)                                      # lengan dan badan hanya dari foto depan dan belakang supaya baju tidak menempel di tangan
    lk = np.array([max((xs := np.where(m[int((i + .5) / N * H)])[0]).max() / H * h - xo, xo - xs.min() / H * h) for i in range(N)]); luarmata = halus(.6, .72, np.abs(ax) / bar(lk)) if p.get("serong", 1) else np.zeros(len(P))        # foto serong tidak menyentuh mata
    B = np.stack([n[:, 2] + .06 * (1 - kepala), s, -n[:, 2] - .05 * kepala, arah - .16 - 2 * (1 - kepala) - 2 * (1 - luarmata)], 1); w = np.exp((B - B.max(1)[:, None]) * (11 + 7 * kepala)[:, None]); w /= w.sum(1)[:, None]
    # tekstur: baris atas = kepala (diperbesar), baris bawah = badan; masing-masing depan | samping | belakang
    T, g = 1024, 6; Sh = min(1500, 380 / (1 - L)) if L > .8 else 1150; m0 = .012; Sb = (T - 4 * g - (1 - L + m0) * Sh) / (L + m0); foto = [(luber(c, wm), W / H), (luber(cs, ws), Ws / Hs), (cbl, W / H)]; rect = []; pot = []
    for bag, S, a0, a1 in ((0, Sh, L - m0, 1), (1, Sb, 0, L + m0)):
        x = g; yt = g if bag == 0 else T - g - round((a1 - a0) * S)
        for q, asp in foto + ([(hq, (q1 - q0) / h)] if bag == 0 else []):
            nh = len(q); r = q[int((1 - a1) * nh):int(np.ceil((1 - a0) * nh))] if q is not hq else q[:int((1 - a0) * 1500)]; w0, h0 = max(8, round(asp * S)), round((a1 - a0) * S); r = Image.fromarray(r.clip(0, 255).astype("uint8")).resize((w0, h0), Image.LANCZOS); pot.append((r, x, yt)); rect.append((x, yt, w0, h0, a0, a1)); x += w0 + 2 * g
    TW = max(x + r.size[0] + g for r, x, _ in pot); im = np.zeros((T, TW, 3), np.uint8); ada = np.zeros((T, TW), bool)
    for r, x, y in pot: im[y:y + r.size[1], x:x + r.size[0]] = np.asarray(r); ada[y:y + r.size[1], x:x + r.size[0]] = True
    i = nd.distance_transform_edt(~ada, return_distances=False, return_indices=True); Image.fromarray(im[i[0], i[1]]).save(f"{OUT}/{k}.webp", quality=88, method=6)
    R = [[x / TW, w0 / TW, 1 - (yt + h0) / T - a0 / (a1 - a0) * h0 / T, h0 / (a1 - a0) / T] for x, yt, w0, h0, a0, a1 in rect]                    # u = R0 + a*R1, v = R2 + tinggi*R3
    b6 = lambda a, ty="<u2": base64.b64encode(np.asarray(a).round().astype(ty).tobytes()).decode(); P[:, 0] -= xo
    print(k, len(t), "segitiga", len(P), "titik", TW, T, flush=True)
    return k, dict(h=h, leher=L, pinggul=p.get("pinggul", p["selang"] * 1.08) * h, bahu=(L - .05) * h, lengan=p["lengan"] * h, turun=p.get("turun", 0), langkah=p.get("langkah", 1), xk=[round(float(np.interp(-j / 24 * p["selang"], -yb, belah)) / H * h - xo, 4) for j in range(25)], sel=round(p["selang"] * h, 4),
        xo=round(xo, 5), lebar=round(lebar, 5), q0=round(q0, 5), lq=round(q1 - q0, 5), z0=round(z0, 5), lz=round(Lz, 5), R=[[round(q, 6) for q in r] for r in R], p=b6((P + 2) * 12000), b=b6(w * 255, "u1"), i=b6(t))
if __name__ == "__main__":
    with Pool(4) as q: hasil = dict(q.map(buat, list(ORANG), chunksize=1))
    json.dump({k: hasil[k] for k in ORANG}, open(f"{OUT}/orang.json", "w"), separators=(",", ":"))
