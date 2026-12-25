"""
Back-end REST API - Sistem Peminjaman Buku Perpustakaan
Kelompok 7 - CAK3EAB3 Komputasi Awan dan Terdistribusi

Front-end berkomunikasi dengan back-end melalui protokol HTTP (REST API, format JSON).

Cara menjalankan (lihat README):
    python -m venv venv && source venv/bin/activate   (Windows: venv\\Scripts\\activate)
    pip install -r requirements.txt
    cp .env.example .env
    python app.py
Host, port, mode debug, dan CORS diambil dari environment variable (config.py).
"""
from datetime import date, timedelta

from flask import Flask, jsonify, request

import data
from config import get_config

app = Flask(__name__)
app.config.from_object(get_config())


# ---------------------------------------------------------------------------
# CORS sederhana: front-end dan back-end berjalan di port/host yang berbeda
# ---------------------------------------------------------------------------
@app.after_request
def add_cors_headers(resp):
    allowed = app.config["CORS_ORIGINS"]
    origin = request.headers.get("Origin")
    if "*" in allowed:
        resp.headers["Access-Control-Allow-Origin"] = "*"
    elif origin in allowed:
        resp.headers["Access-Control-Allow-Origin"] = origin
        resp.headers["Vary"] = "Origin"
    resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
    resp.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    return resp


@app.route("/api/<path:_any>", methods=["OPTIONS"])
def preflight(_any):
    return "", 204


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------
def next_id(items):
    return max((x["id"] for x in items), default=0) + 1


def find(items, item_id):
    return next((x for x in items if x["id"] == item_id), None)


def error(message, code=400):
    return jsonify({"error": message}), code


def public_anggota(a):
    """Data anggota tanpa password."""
    return {k: v for k, v in a.items() if k != "password"}


def detail_peminjaman(p):
    """Gabungkan data dari 3 entitas: Peminjaman + Anggota + Buku."""
    a = find(data.anggota, p["id_anggota"])
    b = find(data.buku, p["id_buku"])
    status = p["status"]
    if status == "dipinjam" and p["tanggal_kembali"] < date.today().isoformat():
        status = "terlambat"
    return {**p,
            "status_tampil": status,
            "nama_anggota": a["nama"] if a else "-",
            "nim": a["nim"] if a else "-",
            "judul_buku": b["judul"] if b else "-"}


# ---------------------------------------------------------------------------
# Health check & autentikasi
# ---------------------------------------------------------------------------
@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "perpustakaan-backend", "env": app.config["APP_ENV"]})


@app.post("/api/login")
def login():
    body = request.get_json(silent=True) or {}
    user, pw = str(body.get("username", "")).strip(), str(body.get("password", ""))
    for p in data.petugas:
        if user == p["email"] and pw == p["password"]:
            return jsonify({"id": p["id"], "nama": p["nama"], "role": "admin"})
    for a in data.anggota:
        if user in (a["email"], a["nim"]) and pw == a["password"]:
            return jsonify({"id": a["id"], "nama": a["nama"], "nim": a["nim"], "role": "anggota"})
    return error("Email/NIM atau password salah", 401)


@app.post("/api/register")
def register():
    body = request.get_json(silent=True) or {}
    required = ["nama", "nim", "email", "password"]
    if any(not str(body.get(k, "")).strip() for k in required):
        return error("Semua field wajib diisi")
    if any(a["nim"] == body["nim"] or a["email"] == body["email"] for a in data.anggota):
        return error("NIM atau email sudah terdaftar", 409)
    baru = {"id": next_id(data.anggota), **{k: str(body[k]).strip() for k in required}}
    data.anggota.append(baru)
    return jsonify(public_anggota(baru)), 201


# ---------------------------------------------------------------------------
# CRUD Buku
# ---------------------------------------------------------------------------
@app.get("/api/buku")
def list_buku():
    q = request.args.get("q", "").lower()
    hasil = [b for b in data.buku if q in b["judul"].lower() or q in b["penulis"].lower() or q in b["kategori"].lower()]
    return jsonify(hasil)


@app.get("/api/buku/<int:bid>")
def get_buku(bid):
    b = find(data.buku, bid)
    return jsonify(b) if b else error("Buku tidak ditemukan", 404)


@app.post("/api/buku")
def create_buku():
    body = request.get_json(silent=True) or {}
    if not body.get("judul") or not body.get("penulis"):
        return error("Judul dan penulis wajib diisi")
    baru = {"id": next_id(data.buku), "judul": body["judul"], "penulis": body["penulis"],
            "kategori": body.get("kategori", "Umum"), "stok": int(body.get("stok", 0))}
    data.buku.append(baru)
    return jsonify(baru), 201


@app.put("/api/buku/<int:bid>")
def update_buku(bid):
    b = find(data.buku, bid)
    if not b:
        return error("Buku tidak ditemukan", 404)
    body = request.get_json(silent=True) or {}
    for k in ("judul", "penulis", "kategori"):
        if k in body:
            b[k] = body[k]
    if "stok" in body:
        b["stok"] = int(body["stok"])
    return jsonify(b)


@app.delete("/api/buku/<int:bid>")
def delete_buku(bid):
    b = find(data.buku, bid)
    if not b:
        return error("Buku tidak ditemukan", 404)
    if any(p["id_buku"] == bid and p["status"] == "dipinjam" for p in data.peminjaman):
        return error("Buku masih dipinjam, tidak bisa dihapus", 409)
    data.buku.remove(b)
    return jsonify({"message": "Buku dihapus"})


# ---------------------------------------------------------------------------
# CRUD Anggota
# ---------------------------------------------------------------------------
@app.get("/api/anggota")
def list_anggota():
    q = request.args.get("q", "").lower()
    return jsonify([public_anggota(a) for a in data.anggota if q in a["nama"].lower() or q in a["nim"]])


@app.get("/api/anggota/<int:aid>")
def get_anggota(aid):
    a = find(data.anggota, aid)
    return jsonify(public_anggota(a)) if a else error("Anggota tidak ditemukan", 404)


@app.post("/api/anggota")
def create_anggota():
    body = request.get_json(silent=True) or {}
    if not body.get("nama") or not body.get("nim"):
        return error("Nama dan NIM wajib diisi")
    baru = {"id": next_id(data.anggota), "nama": body["nama"], "nim": body["nim"],
            "email": body.get("email", ""), "password": body.get("password", body["nim"])}
    data.anggota.append(baru)
    return jsonify(public_anggota(baru)), 201


@app.put("/api/anggota/<int:aid>")
def update_anggota(aid):
    a = find(data.anggota, aid)
    if not a:
        return error("Anggota tidak ditemukan", 404)
    body = request.get_json(silent=True) or {}
    for k in ("nama", "nim", "email"):
        if k in body:
            a[k] = body[k]
    return jsonify(public_anggota(a))


@app.delete("/api/anggota/<int:aid>")
def delete_anggota(aid):
    a = find(data.anggota, aid)
    if not a:
        return error("Anggota tidak ditemukan", 404)
    data.anggota.remove(a)
    return jsonify({"message": "Anggota dihapus"})


@app.get("/api/anggota/<int:aid>/riwayat")
def riwayat_anggota(aid):
    """Fitur Riwayat Peminjaman Anggota (Anggota + Peminjaman + Buku)."""
    if not find(data.anggota, aid):
        return error("Anggota tidak ditemukan", 404)
    hasil = [detail_peminjaman(p) for p in data.peminjaman if p["id_anggota"] == aid]
    return jsonify(sorted(hasil, key=lambda x: x["tanggal_pinjam"], reverse=True))


# ---------------------------------------------------------------------------
# Peminjaman (melibatkan 3 entitas)
# ---------------------------------------------------------------------------
@app.get("/api/peminjaman")
def list_peminjaman():
    hasil = [detail_peminjaman(p) for p in data.peminjaman]
    return jsonify(sorted(hasil, key=lambda x: x["tanggal_pinjam"], reverse=True))


@app.post("/api/peminjaman")
def pinjam_buku():
    """Fitur Pinjam Buku: cek stok -> catat transaksi -> kurangi stok."""
    body = request.get_json(silent=True) or {}
    a = find(data.anggota, int(body.get("id_anggota", 0)))
    b = find(data.buku, int(body.get("id_buku", 0)))
    if not a or not b:
        return error("Anggota atau buku tidak ditemukan", 404)
    if b["stok"] <= 0:
        return error("Stok buku habis", 409)
    lama = int(body.get("lama_hari", app.config["LAMA_PINJAM_DEFAULT"]))
    if not 1 <= lama <= app.config["MAKS_LAMA_PINJAM"]:
        return error(f"Lama pinjam harus 1-{app.config['MAKS_LAMA_PINJAM']} hari")
    hari_ini = date.today()
    baru = {"id": next_id(data.peminjaman), "id_anggota": a["id"], "id_buku": b["id"],
            "tanggal_pinjam": hari_ini.isoformat(),
            "tanggal_kembali": (hari_ini + timedelta(days=lama)).isoformat(),
            "status": "dipinjam"}
    data.peminjaman.append(baru)
    b["stok"] -= 1
    return jsonify(detail_peminjaman(baru)), 201


@app.put("/api/peminjaman/<int:pid>/kembali")
def kembalikan_buku(pid):
    """Fitur Kembalikan Buku: ubah status -> tambah stok."""
    p = find(data.peminjaman, pid)
    if not p:
        return error("Data peminjaman tidak ditemukan", 404)
    if p["status"] == "dikembalikan":
        return error("Buku sudah dikembalikan", 409)
    p["status"] = "dikembalikan"
    b = find(data.buku, p["id_buku"])
    if b:
        b["stok"] += 1
    return jsonify(detail_peminjaman(p))


@app.put("/api/peminjaman/<int:pid>")
def update_peminjaman(pid):
    p = find(data.peminjaman, pid)
    if not p:
        return error("Data peminjaman tidak ditemukan", 404)
    body = request.get_json(silent=True) or {}
    if "tanggal_kembali" in body:
        p["tanggal_kembali"] = body["tanggal_kembali"]
    return jsonify(detail_peminjaman(p))


@app.delete("/api/peminjaman/<int:pid>")
def delete_peminjaman(pid):
    p = find(data.peminjaman, pid)
    if not p:
        return error("Data peminjaman tidak ditemukan", 404)
    if p["status"] == "dipinjam":
        b = find(data.buku, p["id_buku"])
        if b:
            b["stok"] += 1
    data.peminjaman.remove(p)
    return jsonify({"message": "Data peminjaman dihapus"})


# ---------------------------------------------------------------------------
# Ringkasan untuk Dashboard
# ---------------------------------------------------------------------------
@app.get("/api/dashboard")
def dashboard():
    detail = [detail_peminjaman(p) for p in data.peminjaman]
    return jsonify({
        "total_buku": sum(b["stok"] for b in data.buku) + sum(1 for p in data.peminjaman if p["status"] == "dipinjam"),
        "judul_buku": len(data.buku),
        "total_anggota": len(data.anggota),
        "sedang_dipinjam": sum(1 for p in detail if p["status"] == "dipinjam"),
        "terlambat": sum(1 for p in detail if p["status_tampil"] == "terlambat"),
        "stok_habis": [b for b in data.buku if b["stok"] <= 1],
        "terbaru": sorted(detail, key=lambda x: x["tanggal_pinjam"], reverse=True)[:5],
    })


if __name__ == "__main__":
    cfg = app.config
    print(f"[{cfg['APP_ENV']}] API berjalan di http://{cfg['HOST']}:{cfg['PORT']}/api (debug={cfg['DEBUG']})")
    app.run(host=cfg["HOST"], port=cfg["PORT"], debug=cfg["DEBUG"])
