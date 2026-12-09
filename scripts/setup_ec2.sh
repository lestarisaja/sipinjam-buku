#!/bin/bash
# =============================================================
# setup_ec2.sh
# Menyiapkan instance EC2 (Amazon Linux 2023) untuk menjalankan
# aplikasi Sistem Peminjaman Buku Perpustakaan:
#   - front-end (HTML/CSS/JS) dilayani oleh Nginx di port 80
#   - back-end (REST API Flask) berjalan di port 5000
#
# Cara pakai (di dalam instance, setelah SSH):
#   chmod +x setup_ec2.sh
#   sudo ./setup_ec2.sh https://github.com/<username>/<nama-repo>.git
# =============================================================
set -e

REPO_URL="$1"
APP_DIR="/opt/perpustakaan-app"

if [ -z "$REPO_URL" ]; then
    echo "Pemakaian: sudo ./setup_ec2.sh <url-repo-github>"
    exit 1
fi

echo "[1/5] Update paket dan install Nginx, Python, Git..."
dnf update -y
dnf install -y nginx python3 python3-pip git

echo "[2/5] Clone kode aplikasi dari GitHub..."
rm -rf "$APP_DIR"
git clone "$REPO_URL" "$APP_DIR"

echo "[3/5] Install dependensi back-end..."
pip3 install -r "$APP_DIR/backend/requirements.txt"

echo "[4/5] Salin front-end ke folder Nginx dan jalankan Nginx..."
cp -r "$APP_DIR/frontend/"* /usr/share/nginx/html/
systemctl enable --now nginx

echo "[5/5] Jalankan back-end sebagai service systemd..."
cat > /etc/systemd/system/perpustakaan-api.service <<EOF
[Unit]
Description=Perpustakaan REST API (Flask)
After=network.target

[Service]
WorkingDirectory=$APP_DIR/backend
ExecStart=/usr/bin/python3 app.py
Restart=always

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now perpustakaan-api

IP=$(curl -s http://checkip.amazonaws.com)
echo "Selesai! Buka aplikasi di: http://$IP"
