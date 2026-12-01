# Working Paper & Dokumentasi Teknis Penelitian
## Studi Komparatif Model LSTM, XGBoost, dan Hybrid Model untuk Peramalan Harga Bitcoin

| Atribut Penelitian | Keterangan |
| :--- | :--- |
| **Judul Tugas Akhir** | Studi Komparatif Model LSTM, XGBoost, dan Hybrid Model untuk Peramalan Harga Bitcoin |
| **Penulis** | **Sapar Hidayat. S** (NIM. `2201020003`) |
| **Komisi Pembimbing** | Novrizal Fattah Fahmitra, M.Kom. (Ketua) • Tekad Matulatan, S.Kom., M.Info., Tech. (Anggota) |
| **Institusi** | Program Studi Teknik Informatika, Fakultas Teknik dan Teknologi Kemaritiman, Universitas Maritim Raja Ali Haji (UMRAH) |
| **Tahun** | 2026 |
| **Proporsi & Metodologi** | Pembagian Data Kronologis **90:10%** (`2.192` Data Latih : `244` Data Uji) • **Exhaustive Grid Search Hyperparameter Tuning** (`945` Kombinasi) |
| **Rujukan Laporan** | `docs/Laporan/LAPORAN_AKHIR_PUBLIKASI_REVISI2.docx` |

> **Pernyataan Keterkaitan Laporan & Artefak Implementasi:**  
> Dokumen *Working Paper* ini merupakan dokumentasi teknis resmi yang menjelaskan seluruh tahapan implementasi perangkat lunak, proses pencarian parameter terbaik (*Exhaustive Grid Search Hyperparameter Tuning*), pelatihan model final, dan hasil pengujian *out-of-sample* pada proporsi data **90:10%** yang menjadi rujukan langsung dalam penyusunan Laporan Tugas Akhir (Skema Publikasi). Seluruh metrik evaluasi (**RMSE, MAE, MAPE**), konfigurasi *best parameters*, serta hasil proyeksi harga yang tertulis di dalam laporan dihasilkan secara deterministik dan dapat direproduksi dari repositori ini.

---

## 1. Ringkasan Eksekutif Penelitian

Penelitian ini merancang, mengoptimasi, dan mengevaluasi secara komparatif tiga pendekatan pemodelan deret waktu untuk peramalan harga harian Bitcoin terhadap Rupiah (**BTC/IDR**):
1. **Long Short-Term Memory (LSTM)** — *Deep Learning* berbasis memori sekuensial (2-Layer Sequential LSTM).
2. **eXtreme Gradient Boosting (XGBoost)** — *Ensemble Learning* berbasis *Gradient Boosted Decision Trees*.
3. **Hybrid LSTM–XGBoost** — Arsitektur *Stacking* dengan LSTM sebagai *base-learner* dan XGBoost sebagai *meta-learner* melalui skema **3-Fold Out-of-Fold (OOF) Stacking** menggunakan kombinasi parameter terbaik masing-masing model.

Seluruh model menerapkan strategi **Direct Multi-Step (DMS) Forecasting** (model dilatih dan dioptimasi secara independen untuk setiap horizon **H+1**, **H+3**, dan **H+7**) dengan panjang jendela (*sliding window*) **30 hari** guna mencegah akumulasi galat (*error propagation*) yang umum terjadi pada peramalan rekursif [13]. Seluruh eksperimen pencarian parameter terbaik dilakukan pada partisi validasi internal data latih, kemudian model terbaik diuji secara *out-of-sample* pada proporsi **90:10%**.

---

## 2. Alur & Tahapan Implementasi Penelitian

```text
[1. Data Historis BTC/IDR (2020–2026)] ──► [2. Chronological Split 90:10% & Preprocessing]
                                                      │
          ┌───────────────────────────────────────────┴───────────────────────────────────┐
          ▼                                                                               ▼
[3. Exhaustive Grid Search Tuning]                                          [Data Uji Out-of-Sample (10%)]
   • Sub-Train (2020–2024: 1.827 baris)                                      • 1 Jan – 1 Sep 2026 (244 baris)
   • Validation (2025: 365 baris)                                            • Tidak disentuh saat tuning/training
   • 216 Trial LSTM + 729 Trial XGBoost                                                   │
   • Seleksi Best Parameters (Min Val RMSE)                                               │
          │                                                                               │
          ▼                                                                               │
[4. Final Refit (100% Data Latih 2020–2025: 2.192 baris)]                                 │
   • Latih ulang model dengan Best Parameters                                             │
   • Simpan ke backend/models/ (.keras, .json, .pkl)                                      │
          │                                                                               │
          └───────────────────────────────────────────┬───────────────────────────────────┘
                                                      ▼
                                   [5. Evaluasi Out-of-Sample & DSS Web (v60)]
                                      • Metrik: RMSE, MAE, MAPE (244 sekuens uji)
                                      • Blind Forecasting (2, 4, 8 September 2026)
                                      • Visualisasi Interaktif & Export Excel (.xlsx)
```

### Tahap 1: Pengumpulan & Partisi Data Kronologis 90:10% (Anti *Data Leakage*)
Data historis harian Bitcoin (BTC/IDR) diperoleh dari **CoinMarketCap** (periode **1 Januari 2020 – 1 September 2026**) dan disimpan di direktori `backend/data/`. Untuk menjaga kausalitas waktu dan mencegah kebocoran data (*data leakage*) [25], dataset dipisahkan secara kronologis tanpa pengacakan (*chronological split*) dengan proporsi **90:10%**:

| Partisi Dataset | File Sumber (`backend/data/`) | Rentang Periode | Jumlah Baris | Peran dalam Penelitian |
| :--- | :--- | :--- | :---: | :--- |
| **Data Training (90%)** | `Data Training 2020 - 2025.csv` | 1 Jan 2020 – 31 Des 2025 | **2.192** | Dipartisi internal menjadi *Sub-Train* (`2020–2024`: 1.827 baris) & *Validation* (`2025`: 365 baris) untuk *Grid Search*, lalu 100% digunakan untuk *Final Refit*. |
| **Data Testing (10%)** | `10% Data Testing.csv` | 1 Jan 2026 – 1 Sep 2026 | **244** | Evaluasi *out-of-sample* murni pada horizon `H+1`, `H+3`, dan `H+7`. |

### Tahap 2: Prapemrosesan Data, Normalisasi & *Sliding Window*
Implementasi berada pada modul `backend/utils/preprocessing.py` dan `backend/utils/windowing.py`:
1. **Data Cleaning**: Menghapus simbol mata uang (`Rp `) dan pemisah ribuan (`,`), mengurutkan tanggal secara kronologis, serta menangani nilai kosong dengan metode *forward-fill* (`ffill().dropna()`).
2. **Min-Max Scaling**: Normalisasi fitur ke rentang $[0, 1]$ menggunakan `MinMaxScaler`. Parameter skala (`min`, `max`) di-*fit* **hanya pada Data Training** dan disimpan ke `backend/models/scaler.pkl` (`n_samples_seen_ = 2.192`) sebelum ditransformasikan ke Data Testing.
3. **Sliding Window & Konteks Ekor**: Membentuk pasangan sekuens $(X, y)$ dengan `WINDOW_SIZE = 30` (menghasilkan `2.162` sekuens latih pada horizon 1 hari). Pada data uji, sistem menyertakan ekor data latih sepanjang $w + h - 1$ baris (30 baris untuk `H+1`, 32 baris untuk `H+3`, dan 36 baris untuk `H+7`) agar seluruh 244 baris data uji menghasilkan tepat **244 sekuens uji** pada setiap horizon secara presisi.

### Tahap 3: *Exhaustive Grid Search Hyperparameter Tuning* (945 Kombinasi)
Implementasi berada pada `backend/experiment_tune.py` dengan determinisme penuh (`random_state=42`, `tf.config.experimental.enable_op_determinism()`, `n_jobs=1`). Seluruh kombinasi kandidat diuji pada **Validation Set tahun 2025** untuk memilih konfigurasi dengan **Validation RMSE terendah** [23]:

* **Ruang Kandidat LSTM** ($4 \times 3 \times 3 \times 2 = \mathbf{72}$ kombinasi / horizon, total **216 trial**):
  * `units`: `[32, 50, 64, 128]` • `dropout`: `[0.1, 0.2, 0.3]` • `learning_rate`: `[0.01, 0.001, 0.0005]` • `batch_size`: `[16, 32]`
  * *Fixed*: 2-Layer Sequential LSTM + Dense(25) + Dense(1), Adam Optimizer, MSE Loss, `EarlyStopping(monitor='val_loss', patience=3, max_epochs=30, restore_best_weights=True)`.
* **Ruang Kandidat XGBoost** ($3^5 = \mathbf{243}$ kombinasi / horizon, total **729 trial**):
  * `n_estimators`: `[100, 200, 300]` • `learning_rate`: `[0.01, 0.05, 0.10]` • `max_depth`: `[3, 5, 7]` • `subsample`: `[0.7, 0.8, 1.0]` • `colsample_bytree`: `[0.7, 0.8, 1.0]`

#### Parameter Terbaik Terpilih (`backend/models/best_params.json`)

| Horizon | Model | Trial Pemenang | Konfigurasi *Best Parameters* Terpilih | Validation RMSE (2025) |
| :---: | :--- | :---: | :--- | :---: |
| **H+1** | **LSTM** | `#37 / 72` | `units=64`, `dropout=0.1`, `lr=0.01`, `batch_size=16`, `best_epoch=9` | Rp 46.827.796,99 |
| **H+1** | **XGBoost** | `#142 / 243` | `n_estimators=200`, `lr=0.10`, `max_depth=3`, `subsample=1.0`, `colsample=0.7` | Rp 173.545.031,15 |
| **H+3** | **LSTM** | `#55 / 72` | `units=128`, `dropout=0.1`, `lr=0.01`, `batch_size=16`, `best_epoch=16` | Rp 59.544.988,62 |
| **H+3** | **XGBoost** | `#34 / 243` | `n_estimators=100`, `lr=0.05`, `max_depth=3`, `subsample=1.0`, `colsample=0.7` | Rp 207.151.712,80 |
| **H+7** | **LSTM** | `#57 / 72` | `units=128`, `dropout=0.1`, `lr=0.001`, `batch_size=16`, `best_epoch=23` | Rp 84.474.419,79 |
| **H+7** | **XGBoost** | `#57 / 243` | `n_estimators=100`, `lr=0.10`, `max_depth=3`, `subsample=0.7`, `colsample=1.0` | Rp 217.568.949,21 |

### Tahap 4: *Final Refit* & Penyimpanan Artefak Model (`backend/models/`)
Menggunakan *Best Parameters* di atas, ketiga arsitektur dilatih ulang pada **100% Data Training (2020–2025: 2.192 baris)** dan disimpan ke direktori `backend/models/`:
* **LSTM**: `lstm_model_h1.keras`, `lstm_model_h3.keras`, `lstm_model_h7.keras`
* **XGBoost**: `xgb_model_h1.json`, `xgb_model_h3.json`, `xgb_model_h7.json`
* **Hybrid (3-Fold Out-of-Fold Stacking)**: `hybrid_model_h1.json`, `hybrid_model_h3.json`, `hybrid_model_h7.json` (dilatih menggunakan `31 fitur`: 30 *lag* historis + 1 fitur prediksi OOF LSTM)
* **Metadata & Log**: `scaler.pkl`, `best_params.json`, `experiment_state.json` (seluruh 945 riwayat trial).

---

## 3. Hasil Pengujian *Out-of-Sample* (Proporsi Data 90:10% — 244 Data Uji)

Seluruh evaluasi dijalankan menggunakan file `backend/data/10% Data Testing.csv` (`1 Januari – 1 September 2026`, `244` sekuens uji kontinu), dengan bukti ekspor tersimpan pada `docs/Comparison/AfterParam/Hasil_Testing_Komparasi_10% Data Testing.xlsx`.

### A. Tabel Komparasi Metrik Evaluasi (RMSE, MAE, MAPE)

| Horizon | Metrik | LSTM *(Best)* | XGBoost | Hybrid (LSTM + XGBoost) |
| :---: | :--- | :---: | :---: | :---: |
| **1 Hari (`H+1`)** | **RMSE (Rp)** | **44.730.365,05** | 62.748.967,06 | 50.250.571,55 |
| | **MAE (Rp)** | **32.263.099,48** | 42.928.294,20 | 37.877.818,00 |
| | **MAPE (%)** | **2,56%** | 3,56% | 3,10% |
| **3 Hari (`H+3`)** | **RMSE (Rp)** | **71.206.837,08** | 89.906.575,63 | 109.236.675,04 |
| | **MAE (Rp)** | **53.965.213,69** | 69.732.579,81 | 97.575.802,12 |
| | **MAPE (%)** | **4,37%** | 5,79% | 8,02% |
| **7 Hari (`H+7`)** | **RMSE (Rp)** | **87.137.262,93** | 112.748.751,59 | 150.883.593,56 |
| | **MAE (Rp)** | **61.880.806,06** | 83.721.957,74 | 116.882.022,98 |
| | **MAPE (%)** | **4,92%** | 6,79% | 9,29% |

### B. Proyeksi Harga Masa Depan (*Blind Forecasting* dari 1 September 2026)

| Tanggal Proyeksi | Horizon | LSTM (IDR) | XGBoost (IDR) | Hybrid (IDR) |
| :--- | :---: | :---: | :---: | :---: |
| **2 September 2026** | **H+1** | Rp 1.362.325.987 | Rp 1.391.356.185 | Rp 1.398.677.003 |
| **4 September 2026** | **H+3** | Rp 1.415.569.130 | Rp 1.399.034.787 | Rp 1.453.655.251 |
| **8 September 2026** | **H+7** | Rp 1.371.439.609 | Rp 1.393.031.109 | Rp 1.531.068.418 |

### C. Temuan Utama Penelitian
1. **Keunggulan Mutlak Model LSTM Pasca-Tuning**: Model **LSTM** hasil *Exhaustive Grid Search* meraih akurasi terbaik secara konsisten pada seluruh horizon pengujian (`H+1`: **2,56%**, `H+3`: **4,37%**, `H+7`: **4,92%**, dengan rata-rata MAPE **3,95%**) dan mampu mempertahankan kesalahan di bawah ambang 5% hingga 7 hari ke depan.
2. **Kompetitivitas Hybrid pada Horizon Jangka Pendek (`H+1`)**: Model **Hybrid LSTM–XGBoost** mencatatkan MAPE **3,10%** (RMSE Rp 50,25 Juta) pada horizon 1 hari, melampaui performa **XGBoost tunggal** (MAPE **3,56%**, RMSE Rp 62,75 Juta).
3. **Analisis *Over-Adjustment* pada Horizon Menengah (`H+3` & `H+7`)**: Karena model LSTM 128 neuron hasil *grid search* telah menangkap pola temporal secara optimal, penambahan lapisan *meta-learner* XGBoost pada horizon 3 dan 7 hari justru memicu *over-adjustment* terhadap derau acak data uji (MAPE **8,02%** dan **9,29%**).

---

## 4. Implementasi Sistem Web (*Decision Support System*)

Aplikasi dibangun menggunakan arsitektur terpisah (*decoupled architecture*) dengan **Flask REST API** (`backend/api.py`) dan **React + Vite Dashboard Style v60** (`frontend/src/App.jsx`):
* **Unggahan Tunggal Data Testing CSV**: Langsung mengevaluasi model terlatih di `backend/models/` tanpa perlu melatih ulang.
* **5 Menu Navigasi Utama**: `LSTM Prediction`, `XGBoost Prediction`, `Hybrid Prediction`, `Model Comparison`, dan `Step-by-Step Tuning` (menampilkan seluruh 945 kombinasi trial secara transparan beserta penanda *Best Parameter*).
* **Desain Enterprise v60 & Dark/Light Mode**: Mendukung pergantian tema secara instan, grafik interaktif **Chart.js**, serta ekspor hasil pengujian dan log tuning ke format **Excel (`.xlsx`)**.

---

## 5. Struktur Direktori Repositori

```text
btc_predictor_eksperimen/
├── backend/
│   ├── data/                          # Dataset CSV (Data Training 2020-2025.csv & 10% Data Testing.csv)
│   ├── models/                        # Artefak model terlatih (.keras, .json), scaler.pkl, best_params.json, experiment_state.json
│   ├── utils/
│   │   ├── preprocessing.py           # Pembersihan mata uang & pengurutan kronologis
│   │   └── windowing.py               # Sliding Window Direct Multi-Step Forecasting
│   ├── api.py                         # Flask REST API (/api/predict, /api/experiment/start, /status)
│   ├── experiment_tune.py             # Pipeline Exhaustive Grid Search (945 trial) & Final Refit
│   ├── train.py                       # Evaluasi out-of-sample & inferensi model tersimpan
│   ├── Dockerfile                     # Konfigurasi container backend (Python 3.10-slim)
│   └── requirements.txt               # Dependensi Python (TF 2.16.1, XGBoost 2.0.3, Scikit-Learn 1.4.1)
├── frontend/
│   ├── src/
│   │   └── App.jsx                    # Dashboard React v60 (Dark/Light Mode, Chart.js, SheetJS)
│   └── package.json                   # Dependensi Frontend (React 19, Vite 7, Chart.js, Lucide)
├── docs/
│   ├── Comparison/                    # File Excel hasil evaluasi pengujian
│   ├── Laporan/
│   │   └── LAPORAN_AKHIR_PUBLIKASI_REVISI2.docx  # Laporan Tugas Akhir (Proporsi 90:10% & Best Parameters, IEEE)
│   └── References/                    # Referensi ilmiah PDF & Markdown (IEEE [1]-[33])
└── README.md                          # Working Paper & Dokumentasi Teknis Penelitian
```

---

## 6. Panduan Menjalankan & Reproduksibilitas Sistem

### A. Menjalankan Backend (Lokal Python atau Docker)
> **Catatan Reproduksibilitas:** Menggunakan artefak model yang sudah tersimpan di `backend/models/` menjamin hasil evaluasi (**RMSE, MAE, MAPE**) dan proyeksi harga **100% identik** baik dijalankan di sistem lokal maupun di dalam container Docker.

```bash
# Opsi 1: Menjalankan langsung via Python (Lokal)
cd backend
python api.py

# Opsi 2: Menjalankan via Docker
cd backend
docker build -t btc-ai .
docker run -p 5000:5000 -v "${PWD}:/app" btc-ai
```
Backend REST API akan aktif di `http://localhost:5000`.

### B. Menjalankan Frontend (React + Vite Dashboard)
```bash
cd frontend
npm install
npm run dev
```
Dashboard interaktif dapat diakses melalui browser pada `http://localhost:5173`.

---

## 7. Referensi Utama (Format IEEE)

Seluruh dokumen referensi lengkap tersedia pada direktori `docs/References/`. Rujukan utama yang mendasari metodologi dan implementasi sistem ini meliputi:

* `[10]` S. Hochreiter and J. Schmidhuber, “Long Short-Term Memory,” *Neural Comput.*, vol. 9, no. 8, pp. 1735–1780, Nov. 1997, doi: 10.1162/neco.1997.9.8.1735.
* `[12]` I. M. Anwas, F. Fahrianto, I. M. Shofi, and A. Y. Pratama, “Performance Comparison of LSTM, XGBoost, and Residual-Correction Hybrid LSTM–XGBoost Models for Bitcoin Price Forecasting,” *MATRIK: Jurnal Manajemen, Teknik Informatika dan Rekayasa Komputer*, vol. 25, no. 2, pp. 251–262, Mar. 2026, doi: 10.30812/matrik.v25i2.5983.
* `[13]` T. M. Łapiński and K. Ziółkowski, “Ensembled Direct Multi-Step forecasting methodology with comparison on macroeconomic and financial data,” Oct. 2025, [Online]. Available: http://arxiv.org/abs/2509.13945
* `[23]` A. Géron, *Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow: Concepts, Tools, and Techniques to Build Intelligent Systems*. O’Reilly Media, Inc., 2019.
* `[25]` V. Cerqueira, L. Torgo, and I. Mozetič, “Evaluating time series forecasting models: an empirical study on performance estimation methods,” *Mach. Learn.*, vol. 109, no. 11, pp. 1997–2028, Nov. 2020, doi: 10.1007/s10994-020-05910-7.
* `[31]` Z. Zhang, C. Jiang, and M. Lu, “Fusion of Sentiment and Market Signals for Bitcoin Forecasting: A SentiStack Network Based on a Stacking LSTM Architecture,” *Big Data and Cognitive Computing*, vol. 9, no. 6, Jun. 2025, doi: 10.3390/bdcc9060161.
* `[32]` S. O. Arık, N. C. Yoder, and T. Pfister, “Self-Adaptive Forecasting for Improved Deep Learning on Non-Stationary Time-Series,” Feb. 2022, [Online]. Available: http://arxiv.org/abs/2202.02403
* `[33]` E. Boadi, “Bitcoin Price Forecasting Based on Hybrid Variational Mode Decomposition and Long Short Term Memory Network,” Oct. 2025, [Online]. Available: http://arxiv.org/abs/2510.15900
