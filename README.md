# Sistem Peminjaman Buku Perpustakaan

Aplikasi web sederhana untuk mengelola data **Anggota**, **Buku**, dan **Peminjaman** di perpustakaan kampus.
Dibuat oleh **Kelompok 7** (Kelas BS1IF-48-PJJ-02) untuk mata kuliah CAK3EAB3 Komputasi Awan dan Terdistribusi, Telkom University.

## Link

| | |
|---|---|
| Aplikasi (Vercel) | https://sipinjam-buku.vercel.app |
| Halaman profil anggota | https://sipinjam-buku.vercel.app/tim |
| Repository GitHub | https://github.com/lestarisaja/sipinjam-buku |

Akun demo: **admin@perpus.ac.id / admin123** (Admin) dan **budi@mail.com / budi123** (Anggota).

- **Front-end**: HTML, CSS, JavaScript (tanpa framework)
- **Back-end**: REST API dengan Python Flask
- **Komunikasi**: HTTP (JSON) antara front-end dan back-end
- **Data**: disimpan sebagai JSON/dict di back-end (tanpa database, sesuai ketentuan tugas)

## Twelve-Factor App (Tugas 13)

Kode ini menerapkan tiga prinsip dari Twelve-Factor App:

| Prinsip | Penerapan |
|---|---|
| **I. Codebase** | Satu repository Git untuk front-end, back-end, dan script. Repo yang sama di-deploy ke banyak lingkungan (lokal, Vercel, EC2). `.gitignore` memastikan hanya kode sumber yang di-commit. |
| **II. Dependencies** | Back-end: semua library ditulis di `backend/requirements.txt` dengan versi dikunci (`Flask==3.1.3`, `python-dotenv==1.2.3`) dan diinstal di virtual environment (`venv`). Front-end: `frontend/package.json` (Node ≥ 18, tanpa library pihak ketiga). |
| **III. Config** | Nilai yang berbeda tiap lingkungan dibaca dari environment variable. Contohnya ada di `backend/.env.example` dan `frontend/.env.example`. File `.env` asli tidak di-commit. Back-end membacanya lewat `config.py` (python-dotenv), front-end lewat `npm run config`, yang membuat `js/env.js`. |

## Struktur Folder

```
sipinjam-buku/
├── .gitignore              # file yang tidak boleh masuk repo (venv, .env, dll.)
├── backend/
│   ├── app.py              # REST API (Flask)
│   ├── config.py           # konfigurasi dari environment variable (dev/prod)
│   ├── data.py             # data awal (JSON/dict hardcoded)
│   ├── requirements.txt    # dependencies dengan versi terkunci
│   └── .env.example        # contoh konfigurasi back-end
├── frontend/
│   ├── package.json        # script npm (config, dev, build)
│   ├── .env.example        # contoh konfigurasi front-end
│   ├── scripts/
│   │   ├── build-config.js # .env / env var -> js/env.js
│   │   └── dev-server.js   # server lokal untuk development
│   ├── index.html, register.html, dashboard.html, buku.html,
│   │   anggota.html, peminjaman.html, katalog.html, riwayat.html, tim.html
│   ├── vercel.json
│   ├── css/style.css
│   └── js/
│       ├── env.js          # dibuat otomatis oleh npm run config
│       ├── config.js       # membaca window.ENV (API_BASE, APP_ENV)
│       ├── mock-api.js     # mode demo saat API_BASE kosong
│       └── app.js          # fungsi umum (request HTTP, navbar, dll.)
└── scripts/
    ├── setup_ec2.sh
    └── monitor_server.sh
```

## Menjalankan di Komputer Lokal (Development)

**1. Back-end (Python 3.10+)**

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env              # Windows: copy .env.example .env
python app.py                     # -> http://127.0.0.1:5000/api
```

**2. Front-end (Node.js 18+)**, di terminal lain:

```bash
cd frontend
cp .env.example .env              # API_BASE=http://127.0.0.1:5000/api
npm run dev                       # -> http://localhost:8080
```

Jika `API_BASE` dikosongkan, front-end berjalan dalam mode demo tanpa back-end.

## Deploy Front-end ke Vercel (Tugas 12)

Yang di-deploy ke Vercel adalah folder **frontend/**. Karena back-end tidak ikut di-deploy,
`API_BASE` dibiarkan kosong (`js/env.js` default), sehingga semua request dijawab oleh `js/mock-api.js`
(mode demo, data JSON yang sama dengan `backend/data.py`, disimpan di localStorage browser).
Jika back-end sudah online, tambahkan Environment Variable `API_BASE` di Vercel dan isi Build Command dengan `npm run build`.

1. Push repository ini ke GitHub (repo kelompok: `lestarisaja/sipinjam-buku`).
2. Login ke https://vercel.com (pakai akun GitHub, paket **Hobby/free**), lalu klik **Add New → Project**.
3. Pilih repository ini, lalu atur:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Other`
   - **Build Command**: dikosongkan, **Output Directory**: `.`
4. Klik **Deploy**. Setelah selesai, aplikasi bisa dibuka di https://sipinjam-buku.vercel.app.
5. Setiap `git push` ke branch `main` otomatis membuat deployment Production baru.

Halaman profil anggota kelompok: https://sipinjam-buku.vercel.app/tim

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
