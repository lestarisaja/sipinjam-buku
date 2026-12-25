"""
Konfigurasi back-end (prinsip Twelve-Factor: III. Config).

Semua nilai yang berbeda antar-lingkungan (development / production) TIDAK ditulis
langsung di kode, tetapi dibaca dari environment variable. Saat development,
environment variable diisi lewat file .env (dibaca oleh python-dotenv).
File .env tidak ikut di-commit; yang di-commit hanya .env.example sebagai contoh.
"""
import os

from dotenv import load_dotenv

# Baca file .env (jika ada) ke environment variable. Variabel yang sudah diset
# di sistem/server (misalnya di EC2 atau platform cloud) tidak akan ditimpa.
load_dotenv()


def _bool(value, default=False):
    if value is None:
        return default
    return str(value).strip().lower() in ("1", "true", "yes", "on")


class Config:
    """Nilai dasar yang dipakai semua lingkungan."""
    APP_ENV = os.getenv("APP_ENV", "development")
    HOST = os.getenv("HOST", "127.0.0.1")
    PORT = int(os.getenv("PORT", "5000"))
    DEBUG = _bool(os.getenv("DEBUG"), default=False)
    # Asal (origin) front-end yang boleh memanggil API, dipisah koma. "*" = semua.
    CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "*").split(",") if o.strip()]
    # Aturan bisnis yang bisa diubah tanpa mengubah kode
    LAMA_PINJAM_DEFAULT = int(os.getenv("LAMA_PINJAM_DEFAULT", "7"))
    MAKS_LAMA_PINJAM = int(os.getenv("MAKS_LAMA_PINJAM", "14"))


class DevelopmentConfig(Config):
    """Dipakai di laptop masing-masing anggota (APP_ENV=development)."""
    DEBUG = _bool(os.getenv("DEBUG"), default=True)


class ProductionConfig(Config):
    """Dipakai di server (APP_ENV=production): debug selalu mati, host terbuka."""
    DEBUG = False
    HOST = os.getenv("HOST", "0.0.0.0")


def get_config():
    env = os.getenv("APP_ENV", "development").lower()
    return ProductionConfig if env == "production" else DevelopmentConfig
