# Sistem Peminjaman Buku Perpustakaan

Aplikasi web sederhana untuk mengelola data **Anggota**, **Buku**, dan **Peminjaman** di perpustakaan kampus.
Dibuat oleh **Kelompok 7** untuk mata kuliah CAK3EAB3 Komputasi Awan dan Terdistribusi, Telkom University.

- **Front-end**: HTML, CSS, JavaScript (tanpa framework)
- **Back-end**: REST API dengan Python Flask
- **Komunikasi**: HTTP (JSON) antara front-end dan back-end
- **Data**: disimpan sebagai JSON/dict di back-end (tanpa database, sesuai ketentuan tugas)

## Struktur Folder

```
perpustakaan-app/
├── backend/
│   ├── app.py              # REST API (Flask)
│   ├── data.py             # data awal (JSON/dict hardcoded)
│   └── requirements.txt
├── frontend/
│   ├── index.html          # Login
│   ├── register.html       # Daftar anggota
│   ├── dashboard.html      # Dashboard admin
│   ├── buku.html           # Kelola buku (CRUD)
│   ├── anggota.html        # Kelola anggota (CRUD)
│   ├── peminjaman.html     # Pinjam & kembalikan buku
│   ├── katalog.html        # Katalog buku (anggota)
│   ├── riwayat.html        # Riwayat peminjaman (anggota)
│   ├── tim.html            # Profil anggota kelompok (Tugas 12)
│   ├── vercel.json         # konfigurasi Vercel
│   ├── css/style.css
│   └── js/
│       ├── config.js       # alamat back-end (API_BASE)
│       ├── mock-api.js     # mode demo saat hanya front-end yang di-deploy
│       └── app.js          # fungsi umum (fetch HTTP, navbar, dll.)
└── scripts/
    ├── setup_ec2.sh        # setup otomatis di EC2 Amazon Linux
    └── monitor_server.sh   # script bash monitoring server
```

## Menjalankan di Komputer Lokal

```bash
# 1. Back-end (port 5000)
cd backend
pip install -r requirements.txt
python3 app.py

# 2. Front-end (port 8080) - di terminal lain
cd frontend
python3 -m http.server 8080
```

Buka `http://localhost:8080` di browser.

**Akun demo**

| Role | Username | Password |
|---|---|---|
| Admin/Petugas | admin@perpus.ac.id | admin123 |
| Anggota | budi@mail.com atau 103042580001 | budi123 |

## Deploy Front-end ke Vercel (Tugas 12)

Untuk Tugas 12, yang di-deploy ke Vercel adalah folder **frontend/**. Karena back-end tidak ikut di-deploy,
`js/config.js` memakai `API_BASE = null` sehingga semua request dijawab oleh `js/mock-api.js` (mode demo,
data JSON yang sama dengan `backend/data.py`, disimpan di localStorage browser).

1. Push repository ini ke GitHub.
2. Login ke https://vercel.com (pakai akun GitHub, paket **Hobby/free**), lalu klik **Add New → Project**.
3. Pilih repository ini, lalu atur:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Other`
   - **Build Command**: dikosongkan, **Output Directory**: `.`
4. Klik **Deploy**. Setelah selesai, aplikasi bisa dibuka di `https://<nama-project>.vercel.app`.
5. Setiap `git push` ke branch `main` otomatis membuat deployment Production baru.

Halaman profil anggota kelompok: `https://<nama-project>.vercel.app/tim`

## Menjalankan di AWS EC2 (Amazon Linux 2023)

1. Buat instance EC2, buka port **22** (SSH), **80** (HTTP), dan **5000** (API) di Security Group.
2. SSH ke instance, lalu jalankan:

```bash
curl -O https://raw.githubusercontent.com/<username>/<nama-repo>/main/scripts/setup_ec2.sh
chmod +x setup_ec2.sh
sudo ./setup_ec2.sh https://github.com/<username>/<nama-repo>.git
```

3. Buka `http://<Public-IP-EC2>` di browser.
4. Cek kondisi server dengan `./scripts/monitor_server.sh`.

## Daftar Endpoint API

| Method | Endpoint | Keterangan | Entitas |
|---|---|---|---|
| GET | `/api/health` | Cek status back-end | - |
| POST | `/api/login` | Login admin/anggota | Anggota |
| POST | `/api/register` | Daftar anggota baru | Anggota |
| GET/POST | `/api/buku` | Lihat (bisa `?q=`) / tambah buku | Buku |
| GET/PUT/DELETE | `/api/buku/<id>` | Detail / ubah / hapus buku | Buku |
| GET/POST | `/api/anggota` | Lihat / tambah anggota | Anggota |
| GET/PUT/DELETE | `/api/anggota/<id>` | Detail / ubah / hapus anggota | Anggota |
| GET | `/api/anggota/<id>/riwayat` | Riwayat peminjaman anggota | Anggota, Peminjaman, Buku |
| GET | `/api/peminjaman` | Daftar peminjaman | Peminjaman, Anggota, Buku |
| POST | `/api/peminjaman` | Pinjam buku (cek stok, stok berkurang) | Peminjaman, Anggota, Buku |
| PUT | `/api/peminjaman/<id>/kembali` | Kembalikan buku (stok bertambah) | Peminjaman, Buku |
| PUT/DELETE | `/api/peminjaman/<id>` | Ubah jatuh tempo / hapus transaksi | Peminjaman |
| GET | `/api/dashboard` | Ringkasan untuk dashboard admin | Semua |

## Progres Fitur

- [x] Login & Register
- [x] CRUD Buku, Anggota, Peminjaman
- [x] Pinjam buku (cek stok otomatis) & kembalikan buku
- [x] Katalog dan riwayat peminjaman untuk anggota
- [ ] Hash password & token login (rencana minggu 12–13)
- [ ] Deploy ke arsitektur multi-AZ (rencana minggu 13)
