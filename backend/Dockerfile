# Menggunakan sistem operasi Linux mini dengan Python 3.13 (selaras dengan lingkungan lokal terbaru)
FROM python:3.13-slim

# Menghindari pesan error atau interupsi saat instalasi
ENV PYTHONUNBUFFERED=1
ENV TF_CPP_MIN_LOG_LEVEL=2
ENV KERAS_HOME=/tmp/.keras
ENV TZ=Asia/Jakarta

# Menginstal dependensi sistem minimal (libgomp1 untuk XGBoost & tzdata untuk zona waktu WIB)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    tzdata \
    && rm -rf /var/lib/apt/lists/*

# Membuat direktori kerja di dalam kontainer Docker
WORKDIR /app

# Menyalin daftar library (requirements) terlebih dahulu
COPY requirements.txt /app/

# Upgrade pip & menginstal semua library versi terbaru
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Menyalin seluruh file backend v2 (api.py, train.py, utils, data, dll) ke dalam Docker
COPY . /app/

# Membuka port 5000 agar web Flask bisa diakses dari browser
EXPOSE 5000

# Menjalankan API sebagai proses utama saat container dinyalakan
CMD ["python", "api.py"]