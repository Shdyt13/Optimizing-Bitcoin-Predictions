import os
import gc
import sys
import random
import itertools
from datetime import datetime, timezone, timedelta
import numpy as np
import pandas as pd
import xgboost as xgb
import tensorflow as tf
import time
import traceback
import joblib
import json
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_squared_error, mean_absolute_error, mean_absolute_percentage_error
from tensorflow.keras.models import Sequential  # type: ignore
from tensorflow.keras.layers import LSTM, Dense, Dropout  # type: ignore
from tensorflow.keras.callbacks import EarlyStopping  # type: ignore
from tensorflow.keras.optimizers import Adam  # type: ignore

from utils.preprocessing import clean_bitcoin_data
from utils.windowing import create_sequences
from sklearn.model_selection import TimeSeriesSplit

# ==========================================
# 1. KONFIGURASI & REPRODUCIBILITY
# ==========================================
RANDOM_SEED = 42
os.environ['PYTHONHASHSEED'] = str(RANDOM_SEED)
random.seed(RANDOM_SEED)
np.random.seed(RANDOM_SEED)
tf.random.set_seed(RANDOM_SEED)

WINDOW_SIZE = 30
MODELS_DIR = 'models_experiment'
MAIN_MODELS_DIR = 'models'
DATA_TRAIN_PATH = 'data/Data Training 2020 - 2025.csv'
DATA_TEST_PATH = 'data/Data Testing 2026.csv'
EXCEL_PATH = os.path.join(MAIN_MODELS_DIR, 'Eksperimen_Parameter_Log.xlsx')
ROOT_EXCEL_PATH = 'Eksperimen_Parameter_Log.xlsx'
BEST_PARAMS_JSON_PATH = os.path.join(MAIN_MODELS_DIR, 'best_params.json')
EXPERIMENT_STATE_JSON_PATH = os.path.join(MAIN_MODELS_DIR, 'experiment_state.json')
HORIZONS = [1, 3, 7]

# Konfigurasi sesuai Baseline / Lampiran Sistem Sebelumnya
MAX_EPOCHS = 30
PATIENCE = 3

os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(MAIN_MODELS_DIR, exist_ok=True)
for h in HORIZONS:
    os.makedirs(os.path.join(MODELS_DIR, f'h{h}'), exist_ok=True)
    os.makedirs(os.path.join(MAIN_MODELS_DIR, f'h{h}'), exist_ok=True)

# Data Logging Global (untuk CLI & API Realtime State)
log_dataset_info = []
log_lstm = []
log_xgb = []
log_best_params = []

# State Realtime untuk dipantau dari Frontend (Hanya Tuning & Training, Tanpa Testing/Comparison)
EXPERIMENT_STATE = {
    "is_running": False,
    "status": "idle", # idle, running, completed, error
    "phase": "-",
    "current_horizon": None,
    "current_model": "-",
    "current_step": "-",
    "progress_percent": 0,
    "logs": [],
    "dataset_info": [],
    "xgb_experiments": [],
    "lstm_experiments": [],
    "best_parameters": []
}

# Ruang Kandidat SEMUA KOMBINASI (Full Exhaustive Step-by-Step Grid)
# XGBoost: Masing-masing parameter 3 kombinasi angka (3 x 3 x 3 x 3 x 3 = 243 kombinasi penuh per horizon -> 729 trial untuk 3 horizon)
XGB_PARAM_GRID = {
    'n_estimators': [100, 200, 300],
    'learning_rate': [0.01, 0.05, 0.10],
    'max_depth': [3, 5, 7],
    'subsample': [0.7, 0.8, 1.0],
    'colsample_bytree': [0.7, 0.8, 1.0]
}

# LSTM: Semua Kombinasi Penuh (4 x 3 x 3 x 2 = 72 kombinasi penuh per horizon -> 216 trial untuk 3 horizon)
LSTM_PARAM_GRID = {
    'units': [32, 50, 64, 128],
    'dropout': [0.1, 0.2, 0.3],
    'learning_rate': [0.01, 0.001, 0.0005],
    'batch_size': [16, 32]
}

def get_all_ordered_combinations(param_grid):
    """ Menghasilkan 100% SEMUA kombinasi hyperparameter secara berurutan (step-by-step) tanpa diacak """
    keys, values = zip(*param_grid.items())
    return [dict(zip(keys, v)) for v in itertools.product(*values)]

# ==========================================
# FUNGSI UTILITAS
# ==========================================
WIB_TZ = timezone(timedelta(hours=7))

def emit_log(msg):
    print(msg)
    timestamp = datetime.now(WIB_TZ).strftime("%H:%M:%S")
    EXPERIMENT_STATE["logs"].append(f"[{timestamp}] {msg}")

def calculate_metrics(y_true, y_pred):
    rmse = float(np.sqrt(mean_squared_error(y_true, y_pred)))
    mae = float(mean_absolute_error(y_true, y_pred))
    mape = float(mean_absolute_percentage_error(y_true, y_pred) * 100)
    return rmse, mae, mape

def sync_state():
    EXPERIMENT_STATE["dataset_info"] = list(log_dataset_info)
    EXPERIMENT_STATE["xgb_experiments"] = list(log_xgb)
    EXPERIMENT_STATE["lstm_experiments"] = list(log_lstm)
    EXPERIMENT_STATE["best_parameters"] = list(log_best_params)

def save_incremental(write_excel=True):
    """ Menyimpan hasil Tuning & Training ke JSON (setiap step) dan Excel secara inkremental """
    sync_state()
    
    try:
        with open(EXPERIMENT_STATE_JSON_PATH, 'w') as f:
            json.dump(EXPERIMENT_STATE, f, indent=2)
    except Exception as e:
        print(f"Warning save experiment_state.json: {e}")

    if not write_excel:
        return

    for target_excel in [EXCEL_PATH, ROOT_EXCEL_PATH]:
        try:
            with pd.ExcelWriter(target_excel, engine='openpyxl') as writer:
                if log_dataset_info:
                    pd.DataFrame(log_dataset_info).to_excel(writer, sheet_name='Dataset_Info', index=False)
                if log_lstm:
                    pd.DataFrame(log_lstm).to_excel(writer, sheet_name='LSTM_Experiments', index=False)
                if log_xgb:
                    pd.DataFrame(log_xgb).to_excel(writer, sheet_name='XGBoost_Experiments', index=False)
                if log_best_params:
                    pd.DataFrame(log_best_params).to_excel(writer, sheet_name='Best_Parameters', index=False)
        except Exception as e:
            print(f"Warning save_incremental ({target_excel}): {e}")

def load_persisted_experiment_state():
    """ Memuat riwayat hasil tuning & training dari folder models/ saat server dinyalakan kembali """
    global log_dataset_info, log_lstm, log_xgb, log_best_params
    if os.path.exists(EXPERIMENT_STATE_JSON_PATH):
        try:
            with open(EXPERIMENT_STATE_JSON_PATH, 'r') as f:
                saved = json.load(f)
            saved["is_running"] = False
            if saved.get("status") == "running":
                saved["status"] = "paused"
            # Hanya muat state tuning & training (hapus field testing/comparison lama jika ada)
            saved.pop("final_testing", None)
            saved.pop("comparison", None)
            saved.pop("summary_table", None)
            EXPERIMENT_STATE.update(saved)
            log_dataset_info = list(saved.get("dataset_info", []))
            log_xgb = list(saved.get("xgb_experiments", []))
            log_lstm = list(saved.get("lstm_experiments", []))
            log_best_params = list(saved.get("best_parameters", []))
            return True
        except Exception as e:
            print(f"Warning load_persisted_experiment_state: {e}")
    return False

# Muat otomatis jika sudah ada hasil eksperimen sebelumnya di folder models/
load_persisted_experiment_state()

# ==========================================
# TAHAP A: TUNING SEMUA KOMBINASI PARAMETER STEP-BY-STEP (EXHAUSTIVE)
# ==========================================
def run_tuning(train_path=DATA_TRAIN_PATH, resume=False):
    EXPERIMENT_STATE["phase"] = "Tahap A: Full Combination Parameter Tuning (2020-2024 Train, 2025 Val)"
    emit_log("📊 [TAHAP A] Mempersiapkan Data Tuning (2020-2024 Train, 2025 Validation)...")
    df_train_full, df_bersih_train, col_date_train, _ = clean_bitcoin_data(train_path)
    
    df_train_full[col_date_train] = pd.to_datetime(df_train_full[col_date_train])
    
    mask_train = df_train_full[col_date_train].dt.year <= 2024
    mask_val = df_train_full[col_date_train].dt.year == 2025
    
    train_raw = df_bersih_train[mask_train].values
    val_raw = df_bersih_train[mask_val].values
    
    train_dates = df_train_full[mask_train][col_date_train].dt.strftime('%Y-%m-%d').values
    val_dates = df_train_full[mask_val][col_date_train].dt.strftime('%Y-%m-%d').values
    
    all_xgb_combos = get_all_ordered_combinations(XGB_PARAM_GRID)
    all_lstm_combos = get_all_ordered_combinations(LSTM_PARAM_GRID)

    done_xgb = {(int(r["Horizon"]), int(r["Trial"])) for r in log_xgb if r.get("Status") == "Success"} if resume else set()
    done_lstm = {(int(r["Horizon"]), int(r["Trial"])) for r in log_lstm if r.get("Status") == "Success"} if resume else set()

    if not log_dataset_info:
        log_dataset_info.append({
            "Dataset": "Bitcoin 2020-2025 (Full Exhaustive Combination Tuning)",
            "Random_Seed": RANDOM_SEED,
            "Window_Size": WINDOW_SIZE,
            "Training_Start": str(train_dates[0]),
            "Training_End": str(train_dates[-1]),
            "Validation_Start": str(val_dates[0]),
            "Validation_End": str(val_dates[-1]),
            "Training_Samples": len(train_raw),
            "Validation_Samples": len(val_raw),
            "Validation_Method": f"Chronological Split (2020-2024 Train, 2025 Val) - All Combinations (XGB: {len(all_xgb_combos)}/horizon, LSTM: {len(all_lstm_combos)}/horizon)",
            "Primary_Metric": "Validation RMSE",
            "LSTM_Patience": PATIENCE,
            "LSTM_Max_Epochs": MAX_EPOCHS
        })
        save_incremental()
    
    scaler_tune = MinMaxScaler(feature_range=(0, 1))
    scaled_train = scaler_tune.fit_transform(train_raw)

    total_xgb_trials_per_h = len(all_xgb_combos)
    total_lstm_trials_per_h = len(all_lstm_combos)
    total_all_steps = len(HORIZONS) * (total_xgb_trials_per_h + total_lstm_trials_per_h + 3)
    completed_steps = 0

    for horizon in HORIZONS:
        EXPERIMENT_STATE["current_horizon"] = horizon
        emit_log(f"\n🔍 === TUNING SEMUA KOMBINASI HORIZON {horizon} HARI ===")
        
        X_train, y_train = create_sequences(scaled_train, WINDOW_SIZE, horizon)
        
        past_data_needed = train_raw[-(WINDOW_SIZE + horizon - 1):]
        val_combined = np.vstack((past_data_needed, val_raw))
        scaled_val = scaler_tune.transform(val_combined)
        X_val, y_val = create_sequences(scaled_val, WINDOW_SIZE, horizon)
        
        dummy_val = np.zeros((len(y_val), 2))
        dummy_val[:, 1] = y_val
        y_val_aktual = scaler_tune.inverse_transform(dummy_val)[:, 1]

        # --------------------------------------------------
        # 1. TUNING SEMUA KOMBINASI XGBOOST (243 Kombinasi / Horizon)
        # --------------------------------------------------
        EXPERIMENT_STATE["current_model"] = f"XGBoost (H+{horizon})"
        X_train_xgb = X_train.reshape(X_train.shape[0], -1)
        X_val_xgb = X_val.reshape(X_val.shape[0], -1)
        
        best_xgb_rmse = float('inf')
        best_xgb_combo = None
        if resume:
            for r in log_xgb:
                if int(r["Horizon"]) == horizon and r.get("Status") == "Success" and r.get("Val_RMSE") is not None:
                    if float(r["Val_RMSE"]) < best_xgb_rmse:
                        best_xgb_rmse = float(r["Val_RMSE"])
                        best_xgb_combo = {
                            'n_estimators': int(r['N_Estimators']),
                            'learning_rate': float(r['Learning_Rate']),
                            'max_depth': int(r['Max_Depth']),
                            'subsample': float(r['Subsample']),
                            'colsample_bytree': float(r.get('Colsample_Bytree', 0.8))
                        }

        done_xgb_h = sum(1 for h_done, _ in done_xgb if h_done == horizon)
        if resume and done_xgb_h >= total_xgb_trials_per_h:
            completed_steps += total_xgb_trials_per_h
            EXPERIMENT_STATE["progress_percent"] = int((completed_steps / total_all_steps) * 100)
            emit_log(f"⏭️ [RESUME] XGBoost H+{horizon} sudah selesai ({done_xgb_h}/{total_xgb_trials_per_h}), dilewati. Terbaik: Val RMSE Rp {best_xgb_rmse:,.2f}")
        else:
            if resume and done_xgb_h > 0:
                emit_log(f"🔄 [RESUME] Melanjutkan XGBoost H+{horizon} (melewati {done_xgb_h}/{total_xgb_trials_per_h} kombinasi yang sudah tersimpan)...")
            else:
                emit_log(f"🌲 [H+{horizon}] Menguji SEMUA {total_xgb_trials_per_h} Kombinasi Parameter XGBoost secara berurutan...")

            for trial_idx, test_params in enumerate(all_xgb_combos, start=1):
                if (horizon, trial_idx) in done_xgb:
                    completed_steps += 1
                    continue

                step_label = f"Kombinasi {trial_idx}/{total_xgb_trials_per_h}"
                param_summary = f"n_est={test_params['n_estimators']}, lr={test_params['learning_rate']}, depth={test_params['max_depth']}, sub={test_params['subsample']}, col={test_params['colsample_bytree']}"
                EXPERIMENT_STATE["current_step"] = f"XGB {step_label}"

                start_time = time.time()
                status, error_msg = "Success", ""
                rmse = mae = mape = None
                
                try:
                    model_xgb = xgb.XGBRegressor(random_state=RANDOM_SEED, n_jobs=1, **test_params)
                    model_xgb.fit(X_train_xgb, y_train)
                    y_pred_scaled = model_xgb.predict(X_val_xgb)
                    
                    dummy_pred = np.zeros((len(y_pred_scaled), 2))
                    dummy_pred[:, 1] = y_pred_scaled
                    y_pred_asli = scaler_tune.inverse_transform(dummy_pred)[:, 1]
                    rmse, mae, mape = calculate_metrics(y_val_aktual, y_pred_asli)

                    if rmse < best_xgb_rmse:
                        best_xgb_rmse = rmse
                        best_xgb_combo = test_params
                except Exception as e:
                    status, error_msg = "Failed", str(e)
                
                elapsed = round(time.time() - start_time, 2)
                log_xgb.append({
                    "Horizon": horizon,
                    "Trial": trial_idx,
                    "Step": step_label,
                    "Tested_Param": param_summary,
                    "N_Estimators": test_params.get('n_estimators'),
                    "Learning_Rate": test_params.get('learning_rate'),
                    "Max_Depth": test_params.get('max_depth'),
                    "Subsample": test_params.get('subsample'),
                    "Colsample_Bytree": test_params.get('colsample_bytree'),
                    "Val_RMSE": rmse,
                    "Val_MAE": mae,
                    "Val_MAPE": mape,
                    "Training_Time_Sec": elapsed,
                    "Status": status,
                    "Error": error_msg
                })
                completed_steps += 1
                EXPERIMENT_STATE["progress_percent"] = int((completed_steps / total_all_steps) * 100)
                rmse_str = f"Rp {rmse:,.2f}" if rmse is not None else f"FAILED ({error_msg})"
                emit_log(f"   [XGB H+{horizon} | {step_label}] ({param_summary}) ➔ Val RMSE: {rmse_str} ({elapsed}s)")
                save_incremental(write_excel=(trial_idx % 25 == 0 or trial_idx == total_xgb_trials_per_h))

            emit_log(f"   ✅ Terbaik XGBoost H+{horizon}: {best_xgb_combo} (Val RMSE: Rp {best_xgb_rmse:,.2f})")

        # --------------------------------------------------
        # 2. TUNING SEMUA KOMBINASI LSTM (72 Kombinasi / Horizon)
        # --------------------------------------------------
        EXPERIMENT_STATE["current_model"] = f"LSTM (H+{horizon})"
        best_lstm_rmse = float('inf')
        best_lstm_combo = None
        if resume:
            for r in log_lstm:
                if int(r["Horizon"]) == horizon and r.get("Status") == "Success" and r.get("Val_RMSE") is not None:
                    if float(r["Val_RMSE"]) < best_lstm_rmse:
                        best_lstm_rmse = float(r["Val_RMSE"])
                        best_lstm_combo = {
                            'units': int(r['Units']),
                            'dropout': float(r['Dropout']),
                            'learning_rate': float(r['Learning_Rate']),
                            'batch_size': int(r['Batch_Size']),
                            'best_epoch': int(r['Best_Epoch'])
                        }

        done_lstm_h = sum(1 for h_done, _ in done_lstm if h_done == horizon)
        if resume and done_lstm_h >= total_lstm_trials_per_h:
            completed_steps += total_lstm_trials_per_h
            EXPERIMENT_STATE["progress_percent"] = int((completed_steps / total_all_steps) * 100)
            emit_log(f"⏭️ [RESUME] LSTM H+{horizon} sudah selesai ({done_lstm_h}/{total_lstm_trials_per_h}), dilewati. Terbaik: Val RMSE Rp {best_lstm_rmse:,.2f}")
        else:
            if resume and done_lstm_h > 0:
                emit_log(f"🔄 [RESUME] Melanjutkan LSTM H+{horizon} (melewati {done_lstm_h}/{total_lstm_trials_per_h} kombinasi yang sudah tersimpan)...")
            else:
                emit_log(f"🧠 [H+{horizon}] Menguji SEMUA {total_lstm_trials_per_h} Kombinasi Parameter LSTM secara berurutan...")

            for trial_idx, test_params in enumerate(all_lstm_combos, start=1):
                if (horizon, trial_idx) in done_lstm:
                    completed_steps += 1
                    continue

                step_label = f"Kombinasi {trial_idx}/{total_lstm_trials_per_h}"
                param_summary = f"units={test_params['units']}, drop={test_params['dropout']}, lr={test_params['learning_rate']}, batch={test_params['batch_size']}"
                EXPERIMENT_STATE["current_step"] = f"LSTM {step_label}"

                tf.keras.backend.clear_session()
                gc.collect()
                tf.random.set_seed(RANDOM_SEED)
                
                start_time = time.time()
                status, error_msg = "Success", ""
                rmse = mae = mape = best_epoch = None
                
                try:
                    model_lstm = Sequential([
                        LSTM(test_params['units'], return_sequences=True, input_shape=(WINDOW_SIZE, 2)),
                        Dropout(test_params['dropout']),
                        LSTM(test_params['units'], return_sequences=False),
                        Dropout(test_params['dropout']),
                        Dense(25),
                        Dense(1)
                    ])
                    model_lstm.compile(optimizer=Adam(learning_rate=test_params['learning_rate']), loss='mean_squared_error')
                    
                    es = EarlyStopping(monitor='val_loss', patience=PATIENCE, restore_best_weights=True)
                    history = model_lstm.fit(
                        X_train, y_train,
                        batch_size=test_params['batch_size'],
                        epochs=MAX_EPOCHS,
                        validation_data=(X_val, y_val),
                        callbacks=[es],
                        verbose=0
                    )
                    
                    if history.history.get('val_loss'):
                        best_epoch = int(np.argmin(history.history['val_loss']) + 1)
                    else:
                        best_epoch = MAX_EPOCHS
                    
                    y_pred_scaled = model_lstm.predict(X_val, verbose=0).flatten()
                    dummy_pred = np.zeros((len(y_pred_scaled), 2))
                    dummy_pred[:, 1] = y_pred_scaled
                    y_pred_asli = scaler_tune.inverse_transform(dummy_pred)[:, 1]
                    
                    rmse, mae, mape = calculate_metrics(y_val_aktual, y_pred_asli)

                    if rmse < best_lstm_rmse:
                        best_lstm_rmse = rmse
                        best_lstm_combo = {**test_params, 'best_epoch': best_epoch}
                except Exception as e:
                    status, error_msg = "Failed", str(e)
                
                elapsed = round(time.time() - start_time, 2)
                log_lstm.append({
                    "Horizon": horizon,
                    "Trial": trial_idx,
                    "Step": step_label,
                    "Tested_Param": param_summary,
                    "Units": test_params.get('units'),
                    "Dropout": test_params.get('dropout'),
                    "Learning_Rate": test_params.get('learning_rate'),
                    "Batch_Size": test_params.get('batch_size'),
                    "Best_Epoch": best_epoch,
                    "Max_Epochs": MAX_EPOCHS,
                    "Val_RMSE": rmse,
                    "Val_MAE": mae,
                    "Val_MAPE": mape,
                    "Training_Time_Sec": elapsed,
                    "Status": status,
                    "Error": error_msg
                })
                completed_steps += 1
                EXPERIMENT_STATE["progress_percent"] = int((completed_steps / total_all_steps) * 100)
                rmse_str = f"Rp {rmse:,.2f}" if rmse is not None else f"FAILED ({error_msg})"
                emit_log(f"   [LSTM H+{horizon} | {step_label}] ({param_summary}, Epoch {best_epoch}) ➔ Val RMSE: {rmse_str} ({elapsed}s)")
                save_incremental(write_excel=(trial_idx % 10 == 0 or trial_idx == total_lstm_trials_per_h))

            emit_log(f"   ✅ Terbaik LSTM H+{horizon}: {best_lstm_combo} (Val RMSE: Rp {best_lstm_rmse:,.2f})")

# ==========================================
# TAHAP B: RETRAINING PENUH (100% 2020-2025) & SIMPAN MODEL (TANPA TESTING)
# ==========================================
def retrain_final_models(train_path=DATA_TRAIN_PATH):
    log_best_params.clear()
    EXPERIMENT_STATE["phase"] = "Tahap B: Retraining 100% Data Training (2020-2025) & Simpan Model"
    emit_log("\n🚀 [TAHAP B] Memulai Retraining Penuh (2020-2025) menggunakan Best Parameter & Menyimpan Model...")
    df_xgb = pd.DataFrame(log_xgb)
    df_lstm = pd.DataFrame(log_lstm)
    
    _, df_bersih_train, _, _ = clean_bitcoin_data(train_path)
    train_raw = df_bersih_train.values
    
    scaler_final = MinMaxScaler(feature_range=(0, 1))
    scaled_train_full = scaler_final.fit_transform(train_raw)
    joblib.dump(scaler_final, os.path.join(MAIN_MODELS_DIR, 'scaler.pkl'))
    
    saved_best_params_json = {}

    for horizon in HORIZONS:
        EXPERIMENT_STATE["current_horizon"] = horizon
        emit_log(f"\n🎯 --- RETRAINING FINAL MODEL HORIZON {horizon} HARI ---")
        
        best_xgb_row = df_xgb[(df_xgb['Horizon'] == horizon) & (df_xgb['Status'] == 'Success')].sort_values('Val_RMSE').iloc[0]
        best_lstm_row = df_lstm[(df_lstm['Horizon'] == horizon) & (df_lstm['Status'] == 'Success')].sort_values('Val_RMSE').iloc[0]
        
        best_xgb_params = {
            'n_estimators': int(best_xgb_row['N_Estimators']),
            'learning_rate': float(best_xgb_row['Learning_Rate']),
            'max_depth': int(best_xgb_row['Max_Depth']),
            'subsample': float(best_xgb_row['Subsample']),
            'colsample_bytree': float(best_xgb_row.get('Colsample_Bytree', 0.8))
        }
        best_lstm_params = {
            'units': int(best_lstm_row['Units']),
            'dropout': float(best_lstm_row['Dropout']),
            'learning_rate': float(best_lstm_row['Learning_Rate']),
            'batch_size': int(best_lstm_row['Batch_Size']),
            'best_epoch': int(best_lstm_row['Best_Epoch'])
        }
        
        saved_best_params_json[str(horizon)] = {
            "xgb": best_xgb_params,
            "lstm": best_lstm_params
        }

        log_best_params.extend([
            {"Horizon": horizon, "Algorithm": "XGBoost", "Parameters": str(best_xgb_params), "Val_RMSE": best_xgb_row['Val_RMSE']},
            {"Horizon": horizon, "Algorithm": "LSTM", "Parameters": str(best_lstm_params), "Val_RMSE": best_lstm_row['Val_RMSE']}
        ])
        save_incremental()
        
        X_train_full, y_train_full = create_sequences(scaled_train_full, WINDOW_SIZE, horizon)
        
        model_save_dir = os.path.join(MODELS_DIR, f'h{horizon}')
        main_h_dir = os.path.join(MAIN_MODELS_DIR, f'h{horizon}')
        
        # --- 1. RETRAIN & SIMPAN FINAL XGBOOST ---
        EXPERIMENT_STATE["current_model"] = f"Final XGBoost (H+{horizon})"
        EXPERIMENT_STATE["current_step"] = "Retraining 100% Data Training"
        X_train_xgb = X_train_full.reshape(X_train_full.shape[0], -1)
        
        final_xgb = xgb.XGBRegressor(random_state=RANDOM_SEED, n_jobs=1, **best_xgb_params)
        final_xgb.fit(X_train_xgb, y_train_full)
        final_xgb.save_model(os.path.join(model_save_dir, 'best_xgb.json'))
        final_xgb.save_model(os.path.join(main_h_dir, 'best_xgb.json'))
        final_xgb.save_model(os.path.join(MAIN_MODELS_DIR, f'xgb_model_h{horizon}.json'))
        emit_log(f"   🌲 Final XGBoost H+{horizon} berhasil dilatih & disimpan ke models/xgb_model_h{horizon}.json")
        
        # --- 2. RETRAIN & SIMPAN FINAL LSTM ---
        EXPERIMENT_STATE["current_model"] = f"Final LSTM (H+{horizon})"
        tf.keras.backend.clear_session()
        tf.random.set_seed(RANDOM_SEED)
        final_lstm = Sequential([
            LSTM(best_lstm_params['units'], return_sequences=True, input_shape=(WINDOW_SIZE, 2)),
            Dropout(best_lstm_params['dropout']),
            LSTM(best_lstm_params['units'], return_sequences=False),
            Dropout(best_lstm_params['dropout']),
            Dense(25),
            Dense(1)
        ])
        final_lstm.compile(optimizer=Adam(learning_rate=best_lstm_params['learning_rate']), loss='mean_squared_error')
        
        final_lstm.fit(
            X_train_full, y_train_full,
            batch_size=best_lstm_params['batch_size'],
            epochs=best_lstm_params['best_epoch'],
            verbose=0
        )
        final_lstm.save(os.path.join(model_save_dir, 'best_lstm.keras'))
        final_lstm.save(os.path.join(main_h_dir, 'best_lstm.keras'))
        final_lstm.save(os.path.join(MAIN_MODELS_DIR, f'lstm_model_h{horizon}.keras'))
        emit_log(f"   🧠 Final LSTM H+{horizon} berhasil dilatih & disimpan ke models/lstm_model_h{horizon}.keras")
        
        # --- 3. RETRAIN & SIMPAN FINAL HYBRID (Time-Series OOF Residual) ---
        EXPERIMENT_STATE["current_model"] = f"Final Hybrid (H+{horizon})"
        emit_log(f"   🤖 Melatih Stacking HYBRID (OOF Residual) untuk horizon {horizon}...")
        
        n_splits = 3
        tscv = TimeSeriesSplit(n_splits=n_splits)
        oof_predictions = np.zeros(len(y_train_full))
        
        for fold_idx, (train_index, val_index) in enumerate(tscv.split(X_train_full), start=1):
            EXPERIMENT_STATE["current_step"] = f"OOF Residual Fold {fold_idx}/{n_splits}"
            X_fold_train, X_fold_val = X_train_full[train_index], X_train_full[val_index]
            y_fold_train = y_train_full[train_index]
            
            tf.keras.backend.clear_session()
            gc.collect()
            tf.random.set_seed(RANDOM_SEED)
            
            fold_lstm = Sequential([
                LSTM(best_lstm_params['units'], return_sequences=True, input_shape=(WINDOW_SIZE, 2)),
                Dropout(best_lstm_params['dropout']),
                LSTM(best_lstm_params['units'], return_sequences=False),
                Dropout(best_lstm_params['dropout']),
                Dense(25),
                Dense(1)
            ])
            fold_lstm.compile(optimizer=Adam(learning_rate=best_lstm_params['learning_rate']), loss='mean_squared_error')
            
            fold_lstm.fit(
                X_fold_train, y_fold_train,
                batch_size=best_lstm_params['batch_size'],
                epochs=best_lstm_params['best_epoch'],
                verbose=0
            )
            oof_predictions[val_index] = fold_lstm.predict(X_fold_val, verbose=0).flatten()
        
        train_idx_awal = next(tscv.split(X_train_full))[0]
        oof_predictions[train_idx_awal] = final_lstm.predict(X_train_full[train_idx_awal], verbose=0).flatten()
        
        residual_train_oof = y_train_full - oof_predictions

        final_hybrid = xgb.XGBRegressor(random_state=RANDOM_SEED, n_jobs=1, **best_xgb_params)
        final_hybrid.fit(X_train_xgb, residual_train_oof)
        final_hybrid.save_model(os.path.join(model_save_dir, 'hybrid.json'))
        final_hybrid.save_model(os.path.join(main_h_dir, 'hybrid.json'))
        final_hybrid.save_model(os.path.join(MAIN_MODELS_DIR, f'hybrid_model_h{horizon}.json'))
        emit_log(f"   🤖 Final Hybrid H+{horizon} berhasil dilatih & disimpan ke models/hybrid_model_h{horizon}.json")
        save_incremental()

    with open(BEST_PARAMS_JSON_PATH, 'w') as f:
        json.dump(saved_best_params_json, f, indent=4)

def run_full_experiment(train_path=DATA_TRAIN_PATH, resume=True, **_kwargs):
    """ Menjalankan eksperimen tuning & training final dengan dukungan auto-resume checkpoint """
    global log_dataset_info, log_lstm, log_xgb, log_best_params
    if EXPERIMENT_STATE["is_running"]:
        return

    if resume and not log_xgb and not log_lstm:
        load_persisted_experiment_state()

    can_resume = bool(
        resume
        and EXPERIMENT_STATE.get("status") != "completed"
        and (len(log_xgb) > 0 or len(log_lstm) > 0)
    )

    if can_resume:
        EXPERIMENT_STATE.update({
            "is_running": True,
            "status": "running",
            "phase": "Melanjutkan Eksperimen dari Checkpoint Terakhir..."
        })
        emit_log(f"\n🔄 [RESUME] Melanjutkan eksperimen dari checkpoint terakhir (XGB: {len(log_xgb)}, LSTM: {len(log_lstm)})...")
    else:
        log_dataset_info.clear()
        log_lstm.clear()
        log_xgb.clear()
        log_best_params.clear()

        EXPERIMENT_STATE.update({
            "is_running": True,
            "status": "running",
            "phase": "Inisialisasi Eksperimen Tuning & Training",
            "current_horizon": None,
            "current_model": "-",
            "current_step": "-",
            "progress_percent": 0,
            "logs": [],
            "dataset_info": [],
            "xgb_experiments": [],
            "lstm_experiments": [],
            "best_parameters": []
        })

    try:
        run_tuning(train_path=train_path, resume=can_resume)
        retrain_final_models(train_path=train_path)
        EXPERIMENT_STATE["progress_percent"] = 100
        EXPERIMENT_STATE["status"] = "completed"
        EXPERIMENT_STATE["phase"] = "Selesai! Best Parameter & Model Terlatih Tersimpan di models/"
        EXPERIMENT_STATE["current_step"] = "Done"
        emit_log("\n✅✅ PROSES HYPERPARAMETER TUNING & TRAINING MODEL SELESAI DAN TERSIMPAN DI FOLDER models/! ✅✅")
        save_incremental()
    except Exception as e:
        EXPERIMENT_STATE["status"] = "error"
        EXPERIMENT_STATE["phase"] = f"Error: {str(e)}"
        emit_log(f"\n❌ Terjadi Kesalahan Kritis: {str(e)}")
        traceback.print_exc()
        save_incremental()
    finally:
        EXPERIMENT_STATE["is_running"] = False

if __name__ == '__main__':
    force_restart = "--restart" in sys.argv
    run_full_experiment(resume=not force_restart)
