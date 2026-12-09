"""
Data awal aplikasi Sistem Peminjaman Buku Perpustakaan.

Sesuai ketentuan mata kuliah, aplikasi tidak memakai database.
Semua data disimpan (hardcoded) dalam bentuk list of dict / JSON di memori.
Entitas: Anggota, Buku, Peminjaman (+ akun petugas untuk login admin).
"""
from datetime import date, timedelta


def tgl(offset_hari):
    """Tanggal relatif dari hari ini (supaya data contoh selalu terlihat realistis)."""
    return (date.today() + timedelta(days=offset_hari)).isoformat()


petugas = [
    {"id": 1, "nama": "Admin Perpustakaan", "email": "admin@perpus.ac.id", "password": "admin123", "role": "admin"},
]

anggota = [
    {"id": 1, "nama": "Budi Santoso", "nim": "103042580001", "email": "budi@mail.com", "password": "budi123"},
    {"id": 2, "nama": "Siti Aminah", "nim": "103042580002", "email": "siti@mail.com", "password": "siti123"},
    {"id": 3, "nama": "Rina Putri", "nim": "103042580004", "email": "rina@mail.com", "password": "rina123"},
    {"id": 4, "nama": "Andi Pratama", "nim": "103042580005", "email": "andi@mail.com", "password": "andi123"},
]

buku = [
    {"id": 1, "judul": "Cloud Computing: Concepts, Technology & Architecture", "penulis": "Thomas Erl", "kategori": "Komputasi Awan", "stok": 3},
    {"id": 2, "judul": "Distributed Systems", "penulis": "Maarten van Steen", "kategori": "Sistem Terdistribusi", "stok": 2},
    {"id": 3, "judul": "Basis Data", "penulis": "Fathansyah", "kategori": "Basis Data", "stok": 0},
    {"id": 4, "judul": "Pemrograman Python untuk Pemula", "penulis": "Jubilee Enterprise", "kategori": "Pemrograman", "stok": 5},
    {"id": 5, "judul": "Jaringan Komputer", "penulis": "Andrew S. Tanenbaum", "kategori": "Jaringan", "stok": 1},
    {"id": 6, "judul": "Kecerdasan Buatan", "penulis": "Suyanto", "kategori": "Kecerdasan Artifisial", "stok": 4},
]

peminjaman = [
    {"id": 1, "id_anggota": 1, "id_buku": 1, "tanggal_pinjam": tgl(-3), "tanggal_kembali": tgl(4), "status": "dipinjam"},
    {"id": 2, "id_anggota": 3, "id_buku": 2, "tanggal_pinjam": tgl(-9), "tanggal_kembali": tgl(-2), "status": "dipinjam"},
    {"id": 3, "id_anggota": 2, "id_buku": 3, "tanggal_pinjam": tgl(-14), "tanggal_kembali": tgl(-7), "status": "dikembalikan"},
    {"id": 4, "id_anggota": 4, "id_buku": 4, "tanggal_pinjam": tgl(-1), "tanggal_kembali": tgl(6), "status": "dipinjam"},
    {"id": 5, "id_anggota": 1, "id_buku": 6, "tanggal_pinjam": tgl(-25), "tanggal_kembali": tgl(-18), "status": "dikembalikan"},
]
