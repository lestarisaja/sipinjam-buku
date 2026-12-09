// =====================================================
// Mock API (mode demo untuk deploy front-end di Vercel)
// -----------------------------------------------------
// Pada Tugas 12 yang di-deploy ke Vercel hanya front-end.
// Supaya halaman tetap bisa dicoba, request ke back-end
// "ditangkap" oleh file ini dan dijawab memakai data JSON
// yang sama dengan backend/data.py (disimpan di localStorage).
// Jika back-end Flask sudah online, isi API_BASE di config.js
// dan mock ini otomatis tidak dipakai.
// =====================================================

const MOCK_KEY = "perpus_mock_v1";

function tglOffset(hari) {
  const d = new Date(); d.setDate(d.getDate() + hari);
  return d.toISOString().slice(0, 10);
}

function mockSeed() {
  return {
    petugas: [{ id: 1, nama: "Admin Perpustakaan", email: "admin@perpus.ac.id", password: "admin123", role: "admin" }],
    anggota: [
      { id: 1, nama: "Budi Santoso", nim: "103042580001", email: "budi@mail.com", password: "budi123" },
      { id: 2, nama: "Siti Aminah", nim: "103042580002", email: "siti@mail.com", password: "siti123" },
      { id: 3, nama: "Rina Putri", nim: "103042580004", email: "rina@mail.com", password: "rina123" },
      { id: 4, nama: "Andi Pratama", nim: "103042580005", email: "andi@mail.com", password: "andi123" },
    ],
    buku: [
      { id: 1, judul: "Cloud Computing: Concepts, Technology & Architecture", penulis: "Thomas Erl", kategori: "Komputasi Awan", stok: 3 },
      { id: 2, judul: "Distributed Systems", penulis: "Maarten van Steen", kategori: "Sistem Terdistribusi", stok: 2 },
      { id: 3, judul: "Basis Data", penulis: "Fathansyah", kategori: "Basis Data", stok: 0 },
      { id: 4, judul: "Pemrograman Python untuk Pemula", penulis: "Jubilee Enterprise", kategori: "Pemrograman", stok: 5 },
      { id: 5, judul: "Jaringan Komputer", penulis: "Andrew S. Tanenbaum", kategori: "Jaringan", stok: 1 },
      { id: 6, judul: "Kecerdasan Buatan", penulis: "Suyanto", kategori: "Kecerdasan Artifisial", stok: 4 },
    ],
    peminjaman: [
      { id: 1, id_anggota: 1, id_buku: 1, tanggal_pinjam: tglOffset(-3), tanggal_kembali: tglOffset(4), status: "dipinjam" },
      { id: 2, id_anggota: 3, id_buku: 2, tanggal_pinjam: tglOffset(-9), tanggal_kembali: tglOffset(-2), status: "dipinjam" },
      { id: 3, id_anggota: 2, id_buku: 3, tanggal_pinjam: tglOffset(-14), tanggal_kembali: tglOffset(-7), status: "dikembalikan" },
      { id: 4, id_anggota: 4, id_buku: 4, tanggal_pinjam: tglOffset(-1), tanggal_kembali: tglOffset(6), status: "dipinjam" },
      { id: 5, id_anggota: 1, id_buku: 6, tanggal_pinjam: tglOffset(-25), tanggal_kembali: tglOffset(-18), status: "dikembalikan" },
    ],
  };
}

function mockLoad() {
  try { const s = localStorage.getItem(MOCK_KEY); if (s) return JSON.parse(s); } catch (e) {}
  const db = mockSeed(); mockSave(db); return db;
}
function mockSave(db) { try { localStorage.setItem(MOCK_KEY, JSON.stringify(db)); } catch (e) {} }

function mockError(msg) { throw new Error(msg); }
const nextId = items => items.reduce((m, x) => Math.max(m, x.id), 0) + 1;
const findBy = (items, id) => items.find(x => x.id === Number(id));
const tanpaPassword = a => { const { password, ...rest } = a; return rest; };

function detailPinjam(db, p) {
  const a = findBy(db.anggota, p.id_anggota), b = findBy(db.buku, p.id_buku);
  let status = p.status;
  if (status === "dipinjam" && p.tanggal_kembali < tglOffset(0)) status = "terlambat";
  return { ...p, status_tampil: status, nama_anggota: a ? a.nama : "-", nim: a ? a.nim : "-", judul_buku: b ? b.judul : "-" };
}

async function mockApi(path, options = {}) {
  const db = mockLoad();
  const method = (options.method || "GET").toUpperCase();
  const body = options.body || {};
  const [route, query] = path.split("?");
  const q = decodeURIComponent((new URLSearchParams(query || "")).get("q") || "").toLowerCase();
  const seg = route.split("/").filter(Boolean);          // contoh: ["buku","3"]
  const urut = rows => rows.sort((x, y) => y.tanggal_pinjam.localeCompare(x.tanggal_pinjam));
  let hasil;

  if (seg[0] === "health") hasil = { status: "ok", service: "mock-api (Vercel demo)" };

  else if (seg[0] === "login") {
    const u = String(body.username || "").trim(), pw = String(body.password || "");
    const p = db.petugas.find(x => x.email === u && x.password === pw);
    if (p) hasil = { id: p.id, nama: p.nama, role: "admin" };
    else {
      const a = db.anggota.find(x => (x.email === u || x.nim === u) && x.password === pw);
      if (!a) mockError("Email/NIM atau password salah");
      hasil = { id: a.id, nama: a.nama, nim: a.nim, role: "anggota" };
    }
  }

  else if (seg[0] === "register") {
    if (["nama", "nim", "email", "password"].some(k => !String(body[k] || "").trim())) mockError("Semua field wajib diisi");
    if (db.anggota.some(a => a.nim === body.nim || a.email === body.email)) mockError("NIM atau email sudah terdaftar");
    const baru = { id: nextId(db.anggota), nama: body.nama, nim: body.nim, email: body.email, password: body.password };
    db.anggota.push(baru); hasil = tanpaPassword(baru);
  }

  else if (seg[0] === "buku") {
    if (!seg[1] && method === "GET")
      hasil = db.buku.filter(b => [b.judul, b.penulis, b.kategori].some(v => v.toLowerCase().includes(q)));
    else if (!seg[1] && method === "POST") {
      if (!body.judul || !body.penulis) mockError("Judul dan penulis wajib diisi");
      hasil = { id: nextId(db.buku), judul: body.judul, penulis: body.penulis, kategori: body.kategori || "Umum", stok: Number(body.stok || 0) };
      db.buku.push(hasil);
    } else {
      const b = findBy(db.buku, seg[1]); if (!b) mockError("Buku tidak ditemukan");
      if (method === "GET") hasil = b;
      else if (method === "PUT") { ["judul", "penulis", "kategori"].forEach(k => { if (k in body) b[k] = body[k]; }); if ("stok" in body) b.stok = Number(body.stok); hasil = b; }
      else if (method === "DELETE") {
        if (db.peminjaman.some(p => p.id_buku === b.id && p.status === "dipinjam")) mockError("Buku masih dipinjam, tidak bisa dihapus");
        db.buku = db.buku.filter(x => x.id !== b.id); hasil = { message: "Buku dihapus" };
      }
    }
  }

  else if (seg[0] === "anggota") {
    if (!seg[1] && method === "GET")
      hasil = db.anggota.filter(a => a.nama.toLowerCase().includes(q) || a.nim.includes(q)).map(tanpaPassword);
    else if (!seg[1] && method === "POST") {
      if (!body.nama || !body.nim) mockError("Nama dan NIM wajib diisi");
      const baru = { id: nextId(db.anggota), nama: body.nama, nim: body.nim, email: body.email || "", password: body.nim };
      db.anggota.push(baru); hasil = tanpaPassword(baru);
    } else {
      const a = findBy(db.anggota, seg[1]); if (!a) mockError("Anggota tidak ditemukan");
      if (seg[2] === "riwayat") hasil = urut(db.peminjaman.filter(p => p.id_anggota === a.id).map(p => detailPinjam(db, p)));
      else if (method === "GET") hasil = tanpaPassword(a);
      else if (method === "PUT") { ["nama", "nim", "email"].forEach(k => { if (k in body) a[k] = body[k]; }); hasil = tanpaPassword(a); }
      else if (method === "DELETE") { db.anggota = db.anggota.filter(x => x.id !== a.id); hasil = { message: "Anggota dihapus" }; }
    }
  }

  else if (seg[0] === "peminjaman") {
    if (!seg[1] && method === "GET") hasil = urut(db.peminjaman.map(p => detailPinjam(db, p)));
    else if (!seg[1] && method === "POST") {
      const a = findBy(db.anggota, body.id_anggota), b = findBy(db.buku, body.id_buku);
      if (!a || !b) mockError("Anggota atau buku tidak ditemukan");
      if (b.stok <= 0) mockError("Stok buku habis");
      const baru = { id: nextId(db.peminjaman), id_anggota: a.id, id_buku: b.id, tanggal_pinjam: tglOffset(0),
                     tanggal_kembali: tglOffset(Number(body.lama_hari || 7)), status: "dipinjam" };
      db.peminjaman.push(baru); b.stok -= 1; hasil = detailPinjam(db, baru);
    } else {
      const p = findBy(db.peminjaman, seg[1]); if (!p) mockError("Data peminjaman tidak ditemukan");
      if (seg[2] === "kembali") {
        if (p.status === "dikembalikan") mockError("Buku sudah dikembalikan");
        p.status = "dikembalikan"; const b = findBy(db.buku, p.id_buku); if (b) b.stok += 1; hasil = detailPinjam(db, p);
      } else if (method === "PUT") { if (body.tanggal_kembali) p.tanggal_kembali = body.tanggal_kembali; hasil = detailPinjam(db, p); }
      else if (method === "DELETE") {
        if (p.status === "dipinjam") { const b = findBy(db.buku, p.id_buku); if (b) b.stok += 1; }
        db.peminjaman = db.peminjaman.filter(x => x.id !== p.id); hasil = { message: "Data peminjaman dihapus" };
      }
    }
  }

  else if (seg[0] === "dashboard") {
    const det = db.peminjaman.map(p => detailPinjam(db, p));
    hasil = {
      total_buku: db.buku.reduce((s, b) => s + b.stok, 0) + db.peminjaman.filter(p => p.status === "dipinjam").length,
      total_anggota: db.anggota.length,
      sedang_dipinjam: det.filter(p => p.status === "dipinjam").length,
      terlambat: det.filter(p => p.status_tampil === "terlambat").length,
      stok_habis: db.buku.filter(b => b.stok <= 1),
      terbaru: urut(det).slice(0, 5),
    };
  }

  if (hasil === undefined) mockError("Endpoint tidak ditemukan");
  mockSave(db);
  return JSON.parse(JSON.stringify(hasil));
}
