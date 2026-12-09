#!/bin/bash
# =============================================================
# monitor_server.sh
# Script bash sederhana untuk memantau kondisi server EC2 dan
# aplikasi Sistem Peminjaman Buku Perpustakaan.
#
# Cara pakai:
#   chmod +x monitor_server.sh
#   ./monitor_server.sh
# Hasil juga disimpan ke file log: ~/logs/monitor.log
# =============================================================

LOG_DIR="$HOME/logs"
LOG_FILE="$LOG_DIR/monitor.log"
API_URL="http://localhost:5000/api/health"
BATAS=80   # batas peringatan pemakaian (persen)

mkdir -p "$LOG_DIR"

garis() { echo "=================================================="; }

{
garis
echo " MONITORING SERVER - PERPUSTAKAAN KAMPUS"
echo " Waktu    : $(date '+%d-%m-%Y %H:%M:%S')"
echo " Hostname : $(hostname)"
echo " OS       : $(grep PRETTY_NAME /etc/os-release | cut -d '"' -f2)"
echo " Uptime   : $(uptime -p)"
garis

# 1. CPU (load average 1 menit) dan jumlah core
LOAD=$(cut -d ' ' -f1 /proc/loadavg)
CORE=$(nproc)
echo "[CPU]    Load average: $LOAD (jumlah core: $CORE)"

# 2. Memori
read -r MEM_TOTAL MEM_USED <<< "$(free -m | awk '/^Mem:/ {print $2, $3}')"
MEM_PERSEN=$(( MEM_USED * 100 / MEM_TOTAL ))
echo "[MEMORI] Terpakai: ${MEM_USED} MB dari ${MEM_TOTAL} MB (${MEM_PERSEN}%)"
if [ "$MEM_PERSEN" -ge "$BATAS" ]; then
    echo "         PERINGATAN: pemakaian memori di atas ${BATAS}%!"
fi

# 3. Disk (root volume / EBS)
DISK_PERSEN=$(df / | awk 'NR==2 {gsub("%", "", $5); print $5}')
DISK_INFO=$(df -h / | awk 'NR==2 {print $3 " dari " $2}')
echo "[DISK]   Terpakai: $DISK_INFO (${DISK_PERSEN}%)"
if [ "$DISK_PERSEN" -ge "$BATAS" ]; then
    echo "         PERINGATAN: kapasitas disk di atas ${BATAS}%!"
fi

# 4. Status layanan front-end (Nginx)
if systemctl is-active --quiet nginx 2>/dev/null; then
    echo "[NGINX]  Front-end : AKTIF"
else
    echo "[NGINX]  Front-end : TIDAK AKTIF"
fi

# 5. Status back-end (REST API Flask) lewat HTTP
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "$API_URL")
if [ "$HTTP_CODE" = "200" ]; then
    echo "[API]    Back-end  : AKTIF (HTTP $HTTP_CODE)"
else
    echo "[API]    Back-end  : TIDAK MERESPONS (HTTP $HTTP_CODE)"
fi
garis
} | tee -a "$LOG_FILE"

echo "Log tersimpan di: $LOG_FILE"
