import os
import random
import numpy as np
import pandas as pd
import xgboost as xgb
import tensorflow as tf
import joblib
import json

from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_squared_error, mean_absolute_error, mean_absolute_percentage_error
from sklearn.model_selection import TimeSeriesSplit, RandomizedSearchCV

from tensorflow.keras.models import Sequential  # type: ignore
from tensorflow.keras.layers import LSTM, Dense, Dropout  # type: ignore
from tensorflow.keras.callbacks import EarlyStopping  # type: ignore
from tensorflow.keras.optimizers import Adam  # type: ignore

from utils.preprocessing import clean_bitcoin_data
from utils.windowing import create_sequences

# ============================================================
# KONFIGURASI AWAL & PARAMETER LAMPIRAN SISTEM SEBELUMNYA
# ============================================================
RANDOM_SEED = 42
os.environ['PYTHONHASHSEED'] = str(RANDOM_SEED)
random.seed(RANDOM_SEED)
np.random.seed(RANDOM_SEED)
tf.random.set_seed(RANDOM_SEED)

WINDOW_SIZE = 30
MODELS_DIR = 'models'
DATA_TRAIN_PATH = 'data/Data Training 2020 - 2025.csv'
DATA_TEST_PATH = 'data/Data Testing 2026.csv'
BEST_PARAMS_JSON_PATH = os.path.join(MODELS_DIR, 'best_params.json')

os.makedirs(MODELS_DIR, exist_ok=True)

# Hyperparameter Model LSTM (Sesuai Tabel Spesifikasi Sistem Sebelumnya)
LSTM_BASELINE_CONFIG = {
    'units': 50,               # Jumlah Unit LSTM: 50, 50 (2 Layer)
    'dropout': 0.2,            # Dropout: 0.2
    'dense_units': 25,         # Dense Layer: 25 neuron
    'output_units': 1,         # Output Layer: 1 neuron
    'learning_rate': 0.001,    # Optimizer: Adam
    'loss': 'mean_squared_error',
    'batch_size': 32,          # Batch Size: 32
    'max_epochs': 30,          # Maksimum Epoch: 30
    'validation_split': 0.1,   # Validation Split: 10%
    'patience': 3,             # Early Stopping Patience: 3 (Monitor: val_loss)
    'restore_best_weights': True
}

# Hyperparameter & Ruang Pencarian Model XGBoost (Lampiran 6 & Lampiran 7)
XGB_BASELINE_CONFIG = {
    'random_state': 42,
    'cv_splits': 3,            # Cross Validation: 3-Fold
    'n_iter': 5,               # Iterasi Pencarian: 5 (RandomizedSearchCV)
    'scoring': 'neg_mean_absolute_error', # Scoring: Negative Mean Absolute Error
    'n_jobs': 1                # Parallel Processing: n_jobs = 1
}

XGB_PARAM_GRID = {
    'n_estimators': [100, 200, 300],
    'learning_rate': [0.01, 0.05, 0.10],
    'max_depth': [3, 5, 7],
    'subsample': [0.7, 0.8, 1.0],
    'colsample_bytree': [0.7, 0.8, 1.0]
}

# Parameter Hasil Eksperimen Step-by-Step (Digunakan apabila best_params.json tersedia atau mode tuned)
BEST_PARAMS = {
    1: {
        "xgb": {'n_estimators': 300, 'learning_rate': 0.1, 'max_depth': 3, 'subsample': 0.8, 'colsample_bytree': 0.8},
        "lstm": {'units': 50, 'dropout': 0.2, 'learning_rate': 0.001, 'batch_size': 32, 'best_epoch': 30}
    },
    3: {
        "xgb": {'n_estimators': 100, 'learning_rate': 0.05, 'max_depth': 3, 'subsample': 0.8, 'colsample_bytree': 0.8},
        "lstm": {'units': 50, 'dropout': 0.2, 'learning_rate': 0.001, 'batch_size': 32, 'best_epoch': 30}
    },
    7: {
        "xgb": {'n_estimators': 100, 'learning_rate': 0.1, 'max_depth': 3, 'subsample': 0.8, 'colsample_bytree': 0.8},
        "lstm": {'units': 50, 'dropout': 0.2, 'learning_rate': 0.001, 'batch_size': 32, 'best_epoch': 30}
    }
}

def load_active_best_params():
    if os.path.exists(BEST_PARAMS_JSON_PATH):
        try:
            with open(BEST_PARAMS_JSON_PATH, 'r') as f:
                raw = json.load(f)
                return {int(k): v for k, v in raw.items()}
        except Exception:
            pass
    return BEST_PARAMS

# ============================================================
# FUNGSI UTILITAS
# ============================================================
def build_lstm_model(params_lstm=None):
    cfg = params_lstm if params_lstm else LSTM_BASELINE_CONFIG
    units = cfg.get('units', 50)
    dropout = cfg.get('dropout', 0.2)
    lr = cfg.get('learning_rate', 0.001)
    model = Sequential([
        LSTM(units, return_sequences=True, input_shape=(WINDOW_SIZE, 2)),
        Dropout(dropout),
        LSTM(units, return_sequences=False),
        Dropout(dropout),
        Dense(25),
        Dense(1)
    ])
    model.compile(optimizer=Adam(learning_rate=lr), loss='mean_squared_error')
    return model

def fit_xgb_with_lampiran_config(X_train_xgb, y_train, custom_params=None):
    """
    Melatih XGBoost. Jika custom_params diberikan (hasil eksperimen step-by-step), gunakan langsung.
    Jika tidak, jalankan RandomizedSearchCV (3-Fold, n_iter=5, neg_mean_absolute_error, n_jobs=1) sesuai Lampiran 6 & 7.
    """
    if custom_params:
        model = xgb.XGBRegressor(random_state=RANDOM_SEED, n_jobs=1, **custom_params)
        model.fit(X_train_xgb, y_train)
        return model

    base_xgb = xgb.XGBRegressor(random_state=RANDOM_SEED, n_jobs=XGB_BASELINE_CONFIG['n_jobs'])
    tscv = TimeSeriesSplit(n_splits=XGB_BASELINE_CONFIG['cv_splits'])
    search = RandomizedSearchCV(
        estimator=base_xgb,
        param_distributions=XGB_PARAM_GRID,
        n_iter=XGB_BASELINE_CONFIG['n_iter'],
        scoring=XGB_BASELINE_CONFIG['scoring'],
        cv=tscv,
        random_state=RANDOM_SEED,
        n_jobs=XGB_BASELINE_CONFIG['n_jobs']
    )
    search.fit(X_train_xgb, y_train)
    return search.best_estimator_

def inverse_close(scaler, values):
    values = np.asarray(values)
    dummy = np.zeros((len(values), 2))
    dummy[:, 1] = values
    return scaler.inverse_transform(dummy)[:, 1]

def calculate_metrics(y_actual, y_pred):
    rmse = float(np.sqrt(mean_squared_error(y_actual, y_pred)))
    mae = float(mean_absolute_error(y_actual, y_pred))
    mape = float(mean_absolute_percentage_error(y_actual, y_pred) * 100)
    return {
        "RMSE": rmse,
        "MAE": mae,
        "MAPE": mape,
        "evaluasi_detail": {
            "actual": y_actual.tolist(),
            "predicted": y_pred.tolist()
        }
    }

# ============================================================
# TRAINING FINAL
# ============================================================
def train_models():
    print("=" * 70)
    print("🚀 FINAL TRAINING MODEL (XGBoost, LSTM, Hybrid)")
    print("=" * 70)

    if not os.path.exists(DATA_TRAIN_PATH) or not os.path.exists(DATA_TEST_PATH):
        print(f"❌ Error: File dataset tidak ditemukan. Pastikan ada '{DATA_TRAIN_PATH}' dan '{DATA_TEST_PATH}'")
        return

    print("\n📊 Membaca dan membersihkan dataset...")
    df_train, df_bersih_train, kolom_tanggal, kolom_close = clean_bitcoin_data(DATA_TRAIN_PATH)
    df_test, df_bersih_test, _, _ = clean_bitcoin_data(DATA_TEST_PATH)

    train_data_raw = df_bersih_train.values
    test_data_raw = df_bersih_test.values
    total_data = len(train_data_raw) + len(test_data_raw)

    print(f"\n📅 PEMBAGIAN DATA FINAL")
    print("-" * 50)
    print(f"Training Final : 2020 - 2025 ({len(train_data_raw)} baris)")
    print(f"Testing Final  : 2026 ({len(test_data_raw)} baris)")
    print(f"Total Data     : {total_data} baris")
    print("-" * 50)

    if len(train_data_raw) == 0 or len(test_data_raw) == 0:
        print("❌ Error: Terdapat dataset kosong.")
        return

    print("\n⚖️ Melakukan scaling berdasarkan data 2020-2025...")
    scaler = MinMaxScaler(feature_range=(0, 1))
    scaler.fit(train_data_raw)
    joblib.dump(scaler, os.path.join(MODELS_DIR, 'scaler.pkl'))
    
    scaled_train = scaler.transform(train_data_raw)

    eval_xgb, eval_lstm, eval_hybrid, info_data_dict = {}, {}, {}, {}

    active_best_params = load_active_best_params()
    has_tuned_params = os.path.exists(BEST_PARAMS_JSON_PATH)

    # ========================================================
    # LOOP HORIZON
    # ========================================================
    for horizon in [1, 3, 7]:
        print(f"\n{'=' * 70}")
        print(f"⏳ HORIZON {horizon} HARI")
        print("=" * 70)

        params_xgb = active_best_params[horizon]['xgb'] if has_tuned_params else None
        params_lstm = active_best_params[horizon]['lstm'] if has_tuned_params else LSTM_BASELINE_CONFIG

        # Windowing Data
        print("🔹 Membentuk sequence training & testing...")
        X_train, y_train = create_sequences(scaled_train, WINDOW_SIZE, horizon, target_col_index=1)

        past_data_needed = train_data_raw[-(WINDOW_SIZE + horizon - 1):]
        test_data_combined = np.vstack((past_data_needed, test_data_raw))
        scaled_test = scaler.transform(test_data_combined)

        X_test, y_test = create_sequences(scaled_test, WINDOW_SIZE, horizon, target_col_index=1)

        if horizon == 1:
            info_data_dict = {
                "periode_training": "2020-2025",
                "periode_testing": "2026",
                "total_baris": total_data,
                "data_training_mentah": len(train_data_raw),
                "data_testing_mentah": len(test_data_raw),
                "sekuens_training": len(X_train),
                "sekuens_testing": len(X_test),
                "window_size": WINDOW_SIZE,
                "horizon": [1, 3, 7]
            }

        y_test_asli = inverse_close(scaler, y_test)

        # ----------------------------------------------------
        # 1. XGBOOST
        # ----------------------------------------------------
        print(f"\n🌲 Training XGBoost horizon {horizon}...")
        X_train_xgb = X_train.reshape(X_train.shape[0], -1)
        X_test_xgb = X_test.reshape(X_test.shape[0], -1)

        best_xgb = fit_xgb_with_lampiran_config(X_train_xgb, y_train, custom_params=params_xgb)
        best_xgb.save_model(os.path.join(MODELS_DIR, f'xgb_model_h{horizon}.json'))

        y_pred_xgb_scaled = best_xgb.predict(X_test_xgb)
        y_pred_xgb_asli = inverse_close(scaler, y_pred_xgb_scaled)

        eval_xgb[str(horizon)] = calculate_metrics(y_test_asli, y_pred_xgb_asli)
        print(f"   RMSE : {eval_xgb[str(horizon)]['RMSE']:,.2f}")
        print(f"   MAE  : {eval_xgb[str(horizon)]['MAE']:,.2f}")
        print(f"   MAPE : {eval_xgb[str(horizon)]['MAPE']:.4f}%")

        # ----------------------------------------------------
        # 2. LSTM
        # ----------------------------------------------------
        print(f"\n🧠 Training LSTM horizon {horizon}...")
        tf.keras.backend.clear_session()
        tf.random.set_seed(RANDOM_SEED)

        model_lstm = build_lstm_model(params_lstm)
        if has_tuned_params and 'best_epoch' in params_lstm:
            model_lstm.fit(X_train, y_train, batch_size=params_lstm['batch_size'], epochs=params_lstm['best_epoch'], verbose=0)
        else:
            es = EarlyStopping(
                monitor='val_loss',
                patience=LSTM_BASELINE_CONFIG['patience'],
                restore_best_weights=LSTM_BASELINE_CONFIG['restore_best_weights']
            )
            model_lstm.fit(
                X_train, y_train,
                batch_size=LSTM_BASELINE_CONFIG['batch_size'],
                epochs=LSTM_BASELINE_CONFIG['max_epochs'],
                validation_split=LSTM_BASELINE_CONFIG['validation_split'],
                callbacks=[es],
                verbose=0
            )
        model_lstm.save(os.path.join(MODELS_DIR, f'lstm_model_h{horizon}.keras'))

        y_pred_lstm_scaled = model_lstm.predict(X_test, verbose=0).flatten()
        y_pred_lstm_asli = inverse_close(scaler, y_pred_lstm_scaled)

        eval_lstm[str(horizon)] = calculate_metrics(y_test_asli, y_pred_lstm_asli)
        print(f"   RMSE : {eval_lstm[str(horizon)]['RMSE']:,.2f}")
        print(f"   MAE  : {eval_lstm[str(horizon)]['MAE']:,.2f}")
        print(f"   MAPE : {eval_lstm[str(horizon)]['MAPE']:.4f}%")

        # ----------------------------------------------------
        # 3. HYBRID (OOF Residual Correction)
        # ----------------------------------------------------
        print(f"\n🤖 Training HYBRID (OOF Residual Correction) horizon {horizon}...")
        n_splits = XGB_BASELINE_CONFIG['cv_splits']
        tscv = TimeSeriesSplit(n_splits=n_splits)
        oof_predictions = np.zeros(len(y_train))

        for fold, (train_index, val_index) in enumerate(tscv.split(X_train), start=1):
            print(f"   🔄 OOF Fold {fold}/{n_splits}")
            X_fold_train, X_fold_val = X_train[train_index], X_train[val_index]
            y_fold_train = y_train[train_index]

            tf.keras.backend.clear_session()
            tf.random.set_seed(RANDOM_SEED)

            fold_lstm = build_lstm_model(params_lstm)
            if has_tuned_params and 'best_epoch' in params_lstm:
                fold_lstm.fit(X_fold_train, y_fold_train, batch_size=params_lstm['batch_size'], epochs=params_lstm['best_epoch'], verbose=0)
            else:
                es_fold = EarlyStopping(
                    monitor='val_loss',
                    patience=LSTM_BASELINE_CONFIG['patience'],
                    restore_best_weights=LSTM_BASELINE_CONFIG['restore_best_weights']
                )
                fold_lstm.fit(
                    X_fold_train, y_fold_train,
                    batch_size=LSTM_BASELINE_CONFIG['batch_size'],
                    epochs=LSTM_BASELINE_CONFIG['max_epochs'],
                    validation_split=LSTM_BASELINE_CONFIG['validation_split'],
                    callbacks=[es_fold],
                    verbose=0
                )
            oof_predictions[val_index] = fold_lstm.predict(X_fold_val, verbose=0).flatten()

        # Handle fold pertama
        first_split = next(tscv.split(X_train))
        train_idx_awal = first_split[0]
        oof_predictions[train_idx_awal] = model_lstm.predict(X_train[train_idx_awal], verbose=0).flatten()

        # Meta-Learner XGBoost
        residual_train_oof = y_train - oof_predictions
        best_hybrid = fit_xgb_with_lampiran_config(X_train_xgb, residual_train_oof, custom_params=params_xgb)
        best_hybrid.save_model(os.path.join(MODELS_DIR, f'hybrid_model_h{horizon}.json'))

        # Prediksi Hybrid
        prediksi_residual_test = best_hybrid.predict(X_test_xgb)
        y_pred_hybrid_scaled = y_pred_lstm_scaled + prediksi_residual_test
        y_pred_hybrid_asli = inverse_close(scaler, y_pred_hybrid_scaled)

        eval_hybrid[str(horizon)] = calculate_metrics(y_test_asli, y_pred_hybrid_asli)
        print(f"   RMSE : {eval_hybrid[str(horizon)]['RMSE']:,.2f}")
        print(f"   MAE  : {eval_hybrid[str(horizon)]['MAE']:,.2f}")
        print(f"   MAPE : {eval_hybrid[str(horizon)]['MAPE']:.4f}%")

    # ========================================================
    # PENYIMPANAN EVALUASI
    # ========================================================
    print("\n💾 Menyimpan hasil evaluasi...")
    
    with open(os.path.join(MODELS_DIR, 'metrics_xgboost.json'), 'w') as f:
        json.dump({"evaluasi": eval_xgb, "info_data": info_data_dict}, f, indent=4)
        
    with open(os.path.join(MODELS_DIR, 'metrics_lstm.json'), 'w') as f:
        json.dump({"evaluasi": eval_lstm, "info_data": info_data_dict}, f, indent=4)
        
    with open(os.path.join(MODELS_DIR, 'metrics_hybrid.json'), 'w') as f:
        json.dump({"evaluasi": eval_hybrid, "info_data": info_data_dict}, f, indent=4)

    print(f"\n{'=' * 70}")
    print("✅ SEMUA MODEL FINAL BERHASIL DILATIH!")
    print("   XGBoost : 2020-2025 → Test 2026")
    print("   LSTM    : 2020-2025 → Test 2026")
    print("   Hybrid  : 2020-2025 → Test 2026")
    print("   Scaler  : Fit hanya pada 2020-2025")
    print("=" * 70)

if __name__ == '__main__':
    train_models()