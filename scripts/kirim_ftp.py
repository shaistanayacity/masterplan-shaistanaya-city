"""Kirim situs tur ke hosting lewat FTPS: python3 scripts/kirim_ftp.py
Variabel: FTP_HOST (boleh host:port), FTP_USER, FTP_PASS. Akun FTP harus dibatasi ke folder tur saja.
Hanya file yang berubah yang dikirim (daftar sidik ada di .daftar.json di hosting). Tiap file diunggah dengan nama sementara, dicek ukurannya, baru menggantikan
yang lama. File di hosting tidak pernah dihapus, dan pengiriman batal bila foldernya berisi WordPress."""
import ftplib, hashlib, io, json, os, pathlib, ssl, sys, time

AKAR = pathlib.Path(__file__).resolve().parent.parent


class FTPS(ftplib.FTP_TLS):
    """Sebagian server mewajibkan sesi TLS yang sama untuk jalur data."""
    def ntransfercmd(self, cmd, rest=None):
        conn, size = ftplib.FTP.ntransfercmd(self, cmd, rest)
        if self._prot_p:
            conn = self.context.wrap_socket(conn, server_hostname=self.host, session=self.sock.session)
        return conn, size


def sambung():
    host, _, port = os.environ["FTP_HOST"].strip().removeprefix("ftp://").rstrip("/").partition(":")
    f = FTPS(context=ssl.create_default_context(cafile=os.environ.get("FTP_CA") or None), timeout=40)
    f.connect(host, int(port or 21)); f.login(os.environ["FTP_USER"].strip(), os.environ["FTP_PASS"]); f.prot_p(); f.voidcmd("TYPE I")
    return f


def berkas():
    urut = [p for d in ("assets", "js", "css") for p in sorted((AKAR / d).rglob("*")) if p.is_file()]
    L = [(p.relative_to(AKAR).as_posix(), p.read_bytes()) for p in urut]
    return L + [(".htaccess", (AKAR / "wordpress/tur.htaccess").read_bytes()), ("index.html", (AKAR / "index.html").read_bytes())]      # halaman utama paling akhir


def simpan(f, nama, isi):
    sementara = nama + ".baru"
    f.storbinary("STOR " + sementara, io.BytesIO(isi)); f.voidcmd("TYPE I")
    if f.size(sementara) != len(isi):
        raise OSError(f"{nama} terpotong saat dikirim")
    f.rename(sementara, nama)


def main():
    f = sambung(); isi = {n.rstrip("/").rsplit("/", 1)[-1].lower() for n in f.nlst()}
    if isi & {"wp-admin", "wp-content", "wp-includes", "wp-config.php", "public_html"}:
        sys.exit("BATAL: folder tujuan berisi WordPress atau public_html. Batasi akun FTP ke folder tur.")
    lama = {}
    b = io.BytesIO()
    try: f.retrbinary("RETR .daftar.json", b.write); lama = json.loads(b.getvalue())
    except (ftplib.error_perm, ValueError): pass                                              # kiriman pertama
    semua = berkas(); sidik = {n: hashlib.sha256(d).hexdigest() for n, d in semua}; kirim = [(n, d) for n, d in semua if lama.get(n) != sidik[n]]; ada = set()
    for nama, data in kirim:
        for coba in range(4):
            try:
                induk = nama.split("/")[:-1]
                for i in range(1, len(induk) + 1):
                    d = "/".join(induk[:i])
                    if d not in ada:
                        try: f.mkd(d)
                        except ftplib.error_perm: pass
                        ada.add(d)
                simpan(f, nama, data); break
            except (OSError, EOFError, ftplib.Error) as e:
                if coba == 3: sys.exit(f"GAGAL mengirim {nama}: {e}")
                time.sleep(3 * (coba + 1))
                try: f.close()
                finally: f = sambung()
    simpan(f, ".daftar.json", json.dumps(sidik).encode()); simpan(f, "versi.txt", os.environ.get("GITHUB_SHA", "lokal").encode()); f.quit()
    print(f"Terkirim {len(kirim)} dari {len(semua)} file; sisanya tidak berubah.")


if __name__ == "__main__":
    main()
