import os
import random
import threading
import numpy as np
import pandas as pd
import xgboost as xgb
import tensorflow as tf
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS

from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_squared_error, mean_absolute_error, mean_absolute_percentage_error
from sklearn.model_selection import TimeSeriesSplit, RandomizedSearchCV

from tensorflow.keras.models import load_model, Sequential  # type: ignore
from tensorflow.keras.layers import LSTM, Dense, Dropout  # type: ignore
from tensorflow.keras.callbacks import EarlyStopping  # type: ignore
from tensorflow.keras.optimizers import Adam  # type: ignore

from utils.preprocessing import clean_bitcoin_data
from utils.windowing import create_sequences
import experiment_tune

# ============================================================
# KONFIGURASI AWAL & HYPERPARAMETER LAMPIRAN SISTEM SEBELUMNYA
# ============================================================
RANDOM_SEED = 42
os.environ["PYTHONHASHSEED"] = str(RANDOM_SEED)
random.seed(RANDOM_SEED)
np.random.seed(RANDOM_SEED)
tf.random.set_seed(RANDOM_SEED)

app = Flask(__name__)
CORS(app)
app.config["UPLOAD_FOLDER"] = "uploads"
os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

WINDOW_SIZE = 30
MODELS_DIR = "models"
os.makedirs(MODELS_DIR, exist_ok=True)

# Konfigurasi Hyperparameter Model LSTM & XGBoost (Sesuai Lampiran 6 & 7)
LSTM_SPEC = {
    "architecture": "Sequential",
    "layers": 2,
    "units": [50, 50],
    "dropout": 0.2,
    "dense_units": 25,
    "output_units": 1,
    "optimizer": "Adam",
    "learning_rate": 0.001,
    "loss": "mean_squared_error",
    "batch_size": 32,
    "max_epochs": 30,
    "validation_split": 0.1,
    "early_stopping": True,
    "monitor": "val_loss",
    "patience": 3,
    "restore_best_weights": True,
    "window_size": 30,
    "horizons": [1, 3, 7],
    "random_seed": 42
}

XGB_SPEC = {
    "model": "XGBRegressor",
    "random_state": 42,
    "optimization": "RandomizedSearchCV",
    "cv": 3,
    "n_iter": 5,
    "scoring": "neg_mean_absolute_error",
    "n_jobs": 1,
    "search_space": {
        "n_estimators": [100, 200, 300],
        "learning_rate": [0.01, 0.05, 0.10],
        "max_depth": [3, 5, 7],
        "subsample": [0.7, 0.8, 1.0],
        "colsample_bytree": [0.7, 0.8, 1.0]
    }
}

# ============================================================
# FUNGSI UTILITAS
# ============================================================
def inverse_close(scaler, values):
    values = np.asarray(values)
    dummy = np.zeros((len(values), 2))
    dummy[:, 1] = values
    return scaler.inverse_transform(dummy)[:, 1]

class CompatDense(Dense):
    """Kompatibilitas lintas versi Keras 3 (mengabaikan quantization_config dari Keras versi lebih baru)."""
    def __init__(self, *args, **kwargs):
        kwargs.pop("quantization_config", None)
        super().__init__(*args, **kwargs)

def load_keras_model_compat(model_path):
    return load_model(model_path, custom_objects={"Dense": CompatDense})

def calculate_metrics(y_actual, y_pred):
    rmse = float(np.sqrt(mean_squared_error(y_actual, y_pred)))
    mae = float(mean_absolute_error(y_actual, y_pred))
    mape = float(mean_absolute_percentage_error(y_actual, y_pred) * 100)
    return {
        "RMSE": rmse, "MAE": mae, "MAPE": mape,
        "evaluasi_detail": {"actual": y_actual.tolist(), "predicted": y_pred.tolist()}
    }

def build_baseline_lstm():
    model = Sequential([
        LSTM(50, return_sequences=True, input_shape=(WINDOW_SIZE, 2)),
        Dropout(0.2),
        LSTM(50, return_sequences=False),
        Dropout(0.2),
        Dense(25),
        Dense(1)
    ])
    model.compile(optimizer=Adam(learning_rate=0.001), loss='mean_squared_error')
    return model

def train_baseline_xgb(X_train_xgb, y_train):
    base_xgb = xgb.XGBRegressor(random_state=RANDOM_SEED, n_jobs=1)
    tscv = TimeSeriesSplit(n_splits=XGB_SPEC["cv"])
    search = RandomizedSearchCV(
        estimator=base_xgb,
        param_distributions=XGB_SPEC["search_space"],
        n_iter=XGB_SPEC["n_iter"],
        scoring=XGB_SPEC["scoring"],
        cv=tscv,
        random_state=RANDOM_SEED,
        n_jobs=XGB_SPEC["n_jobs"]
    )
    search.fit(X_train_xgb, y_train)
    return search.best_estimator_

# ============================================================
# API ENDPOINT: EKSPERIMEN STEP-BY-STEP (START, STATUS, EXPORT)
# ============================================================
@app.route("/api/experiment/start", methods=["POST"])
def start_experiment_api():
    if experiment_tune.EXPERIMENT_STATE["is_running"]:
        return jsonify({
            "status": "already_running",
            "message": "Eksperimen sedang berjalan.",
            "state": experiment_tune.EXPERIMENT_STATE
        })

    train_path = experiment_tune.DATA_TRAIN_PATH
    force_restart = str(request.form.get("force_restart", "")).lower() == "true"
    resume = not force_restart

    is_resuming = bool(
        resume
        and experiment_tune.EXPERIMENT_STATE.get("status") != "completed"
        and (len(experiment_tune.log_xgb) > 0 or len(experiment_tune.log_lstm) > 0)
    )

    thread = threading.Thread(
        target=experiment_tune.run_full_experiment,
        kwargs={"train_path": train_path, "resume": resume},
        daemon=True
    )
    thread.start()

    state_snapshot = dict(experiment_tune.EXPERIMENT_STATE)
    state_snapshot["is_running"] = True
    state_snapshot["status"] = "running"

    return jsonify({
        "status": "resumed" if is_resuming else "started",
        "message": (
            "Melanjutkan eksperimen dari checkpoint terakhir!"
            if is_resuming
            else "Eksperimen pencarian Best Parameter & Training dimulai!"
        ),
        "state": state_snapshot
    })

@app.route("/api/experiment/status", methods=["GET"])
def status_experiment_api():
    return jsonify({
        "status": "success",
        "state": experiment_tune.EXPERIMENT_STATE,
        "specs": {
            "lstm": LSTM_SPEC,
            "xgboost": XGB_SPEC
        }
    })

@app.route("/api/experiment/export", methods=["GET"])
def export_experiment_excel_api():
    if os.path.exists(experiment_tune.EXCEL_PATH):
        return send_file(
            os.path.abspath(experiment_tune.EXCEL_PATH),
            as_attachment=True,
            download_name="Eksperimen_Parameter_Log.xlsx"
        )
    return jsonify({"status": "error", "message": "File Excel hasil eksperimen belum tersedia."}), 404

# ============================================================
# API ENDPOINT (LOAD & PREDICT - HANYA UPLOAD DATA TESTING)
# ============================================================
@app.route("/api/predict", methods=["POST"])
def predict_api():
    if "dataset_test" not in request.files:
        return jsonify({"status": "error", "message": "File dataset_test (Data Testing CSV) wajib diupload!"}), 400

    file_test = request.files["dataset_test"]
    file_train = request.files.get("dataset_train")
    algo = request.form.get("algorithm")
    allowed_algorithms = ["xgboost", "lstm", "hybrid"]

    if algo not in allowed_algorithms:
        return jsonify({"status": "error", "message": "Algorithm harus 'xgboost', 'lstm', atau 'hybrid'."}), 400

    try:
        # Simpan File Testing Sementara
        filepath_test = os.path.join(app.config["UPLOAD_FOLDER"], "test_" + file_test.filename)
        file_test.save(filepath_test)

        # Gunakan Data Training yang diupload (jika ada), atau gunakan Data Training 2020-2025 yang sudah ada di server
        if file_train and file_train.filename:
            filepath_train = os.path.join(app.config["UPLOAD_FOLDER"], "train_" + file_train.filename)
            file_train.save(filepath_train)
        else:
            filepath_train = experiment_tune.DATA_TRAIN_PATH
            if not os.path.exists(filepath_train):
                return jsonify({"status": "error", "message": f"Data training referensi '{filepath_train}' tidak ditemukan di server."}), 400

        # Cleaning & Data Raw
        df_train, df_train_bersih, _, _ = clean_bitcoin_data(filepath_train)
        df_test, df_test_bersih, kolom_tanggal, kolom_close = clean_bitcoin_data(filepath_test)
        
        train_data_raw = df_train_bersih.values
        test_data_raw = df_test_bersih.values

        # Gunakan scaler yang sudah tersimpan di folder models/ (atau fit dari data training 2020-2025)
        scaler_path = os.path.join(MODELS_DIR, "scaler.pkl")
        if os.path.exists(scaler_path) and not (file_train and file_train.filename):
            import joblib
            scaler = joblib.load(scaler_path)
            scaled_train = scaler.transform(train_data_raw)
        else:
            scaler = MinMaxScaler(feature_range=(0, 1))
            scaled_train = scaler.fit_transform(train_data_raw)

        hasil_prediksi, evaluasi_model, info_data = {}, {}, {}
        future_dates, future_prices = [], []
        last_test_date = df_test[kolom_tanggal].iloc[-1]
        col_close_idx = 1

        for horizon in [1, 3, 7]:
            print(f"\n{'=' * 60}\nPROSES HORIZON H+{horizon} - Algorithm: {algo}\n{'=' * 60}")

            # Windowing Train & Test
            X_train, y_train = create_sequences(scaled_train, WINDOW_SIZE, horizon, target_col_index=col_close_idx)
            
            past_data_needed = train_data_raw[-(WINDOW_SIZE + horizon - 1):]
            test_data_combined = np.vstack([past_data_needed, test_data_raw])
            scaled_test = scaler.transform(test_data_combined)
            
            X_test, y_test = create_sequences(scaled_test, WINDOW_SIZE, horizon, target_col_index=col_close_idx)

            if horizon == 1:
                info_data = {
                    "total_baris": len(train_data_raw) + len(test_data_raw),
                    "data_training_mentah": len(train_data_raw), "data_testing_mentah": len(test_data_raw),
                    "sekuens_training": len(X_train), "sekuens_testing": len(X_test),
                    "window_size": WINDOW_SIZE, "horizon": [1, 3, 7], "random_seed": RANDOM_SEED
                }

            # Input Forecasting Future
            input_prediksi_raw = test_data_raw[-WINDOW_SIZE:]
            input_prediksi = scaler.transform(input_prediksi_raw)
            
            X_test_xgb = X_test.reshape(X_test.shape[0], -1)
            input_2d = input_prediksi.reshape(1, -1)
            input_3d = input_prediksi.reshape(1, WINDOW_SIZE, 2)

            y_pred_test_scaled, prediksi_scaled = None, None

            # --- PREDIKSI XGBOOST ---
            if algo == "xgboost":
                print(f"[H+{horizon}] Memuat model XGBoost dan memprediksi...")
                model_path = os.path.join(MODELS_DIR, f'xgb_model_h{horizon}.json')
                
                if os.path.exists(model_path):
                    model = xgb.XGBRegressor()
                    model.load_model(model_path)
                else:
                    X_train_xgb = X_train.reshape(X_train.shape[0], -1)
                    model = train_baseline_xgb(X_train_xgb, y_train)
                    model.save_model(model_path)
                
                y_pred_test_scaled = model.predict(X_test_xgb)
                prediksi_scaled = float(model.predict(input_2d)[0])

            # --- PREDIKSI LSTM ---
            elif algo == "lstm":
                print(f"[H+{horizon}] Memuat model LSTM dan memprediksi...")
                model_path = os.path.join(MODELS_DIR, f'lstm_model_h{horizon}.keras')
                
                if os.path.exists(model_path):
                    model = load_keras_model_compat(model_path)
                else:
                    tf.keras.backend.clear_session()
                    tf.random.set_seed(RANDOM_SEED)
                    model = build_baseline_lstm()
                    es = EarlyStopping(
                        monitor=LSTM_SPEC["monitor"],
                        patience=LSTM_SPEC["patience"],
                        restore_best_weights=LSTM_SPEC["restore_best_weights"]
                    )
                    model.fit(
                        X_train, y_train,
                        batch_size=LSTM_SPEC["batch_size"],
                        epochs=LSTM_SPEC["max_epochs"],
                        validation_split=LSTM_SPEC["validation_split"],
                        callbacks=[es],
                        verbose=0
                    )
                    model.save(model_path)
                
                y_pred_test_scaled = model.predict(X_test, verbose=0).flatten()
                prediksi_scaled = float(model.predict(input_3d, verbose=0)[0][0])

            # --- PREDIKSI HYBRID ---
            elif algo == "hybrid":
                print(f"[H+{horizon}] Memuat model Hybrid (LSTM + XGBoost) dan memprediksi...")
                
                path_lstm = os.path.join(MODELS_DIR, f'lstm_model_h{horizon}.keras')
                path_hybrid_xgb = os.path.join(MODELS_DIR, f'hybrid_model_h{horizon}.json')

                if os.path.exists(path_lstm):
                    model_lstm = load_keras_model_compat(path_lstm)
                else:
                    tf.keras.backend.clear_session()
                    tf.random.set_seed(RANDOM_SEED)
                    model_lstm = build_baseline_lstm()
                    es = EarlyStopping(
                        monitor=LSTM_SPEC["monitor"],
                        patience=LSTM_SPEC["patience"],
                        restore_best_weights=LSTM_SPEC["restore_best_weights"]
                    )
                    model_lstm.fit(
                        X_train, y_train,
                        batch_size=LSTM_SPEC["batch_size"],
                        epochs=LSTM_SPEC["max_epochs"],
                        validation_split=LSTM_SPEC["validation_split"],
                        callbacks=[es],
                        verbose=0
                    )
                    model_lstm.save(path_lstm)

                if os.path.exists(path_hybrid_xgb):
                    model_hybrid = xgb.XGBRegressor()
                    model_hybrid.load_model(path_hybrid_xgb)
                else:
                    X_train_xgb = X_train.reshape(X_train.shape[0], -1)
                    pred_train_lstm = model_lstm.predict(X_train, verbose=0).flatten()
                    residual_train = y_train - pred_train_lstm
                    model_hybrid = train_baseline_xgb(X_train_xgb, residual_train)
                    model_hybrid.save_model(path_hybrid_xgb)

                # Base LSTM Prediction
                y_pred_lstm_test = model_lstm.predict(X_test, verbose=0).flatten()
                prediksi_lstm_future = float(model_lstm.predict(input_3d, verbose=0)[0][0])
                
                # XGBoost Residual Prediction
                prediksi_residual_test = model_hybrid.predict(X_test_xgb)
                prediksi_residual_future = float(model_hybrid.predict(input_2d)[0])

                # Kombinasi Hybrid
                y_pred_test_scaled = y_pred_lstm_test + prediksi_residual_test
                prediksi_scaled = prediksi_lstm_future + prediksi_residual_future

            if y_pred_test_scaled is None or prediksi_scaled is None:
                raise ValueError("Prediksi model tidak berhasil dibuat.")

            # Evaluasi Denormalisasi
            y_test_asli = inverse_close(scaler, y_test)
            y_pred_test_asli = inverse_close(scaler, y_pred_test_scaled)
            evaluasi_model[str(horizon)] = calculate_metrics(y_test_asli, y_pred_test_asli)

            # Prediksi Future (Besoknya)
            dummy_future = np.zeros((1, 2))
            dummy_future[0, col_close_idx] = prediksi_scaled
            prediksi_asli = float(scaler.inverse_transform(dummy_future)[0, col_close_idx])
            
            hasil_prediksi[str(horizon)] = prediksi_asli
            future_dates.append((last_test_date + pd.Timedelta(days=horizon)).strftime("%d %b %Y"))
            future_prices.append(prediksi_asli)

            print(f"[HASIL H+{horizon}] RMSE: Rp {evaluasi_model[str(horizon)]['RMSE']:,.2f} | Future: Rp {prediksi_asli:,.2f}")

        # Response JSON preparation
        df_terakhir = df_test.tail(WINDOW_SIZE)
        history_dates = df_terakhir[kolom_tanggal].dt.strftime("%d %b %Y").tolist()
        history_prices = df_terakhir[kolom_close].tolist()

        return jsonify({
            "status": "success", "hasil_prediksi": hasil_prediksi, "evaluasi": evaluasi_model, "info_data": info_data,
            "grafik": {"history_dates": history_dates, "history_prices": history_prices, "future_dates": future_dates, "future_prices": future_prices}
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False, use_reloader=False, threaded=True)