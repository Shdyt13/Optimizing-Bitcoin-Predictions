import React, { useState, useMemo, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import zoomPlugin from 'chartjs-plugin-zoom';
import {
  BrainCircuit,
  Trees,
  Workflow,
  BarChart3,
  SlidersHorizontal,
  LineChart,
  Table2,
  CalendarDays,
  UploadCloud,
  FileCheck2,
  FileSpreadsheet,
  TrendingUp,
  Database,
  Cpu,
  Layers,
  Activity,
  Play,
  RotateCcw,
  Sun,
  Moon,
  CheckCircle2,
  AlertTriangle,
  Terminal,
  Award,
  Filter,
  Inbox,
  Gauge
} from 'lucide-react';
import * as XLSX from 'xlsx';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler, zoomPlugin);

const COLORS = {
  actual: '#3b82f6',
  actualBg: 'rgba(59, 130, 246, 0.14)',
  xgb: '#ef4444',
  xgbBg: 'rgba(239, 68, 68, 0.85)',
  lstm: '#10b981',
  lstmBg: 'rgba(16, 185, 129, 0.85)',
  hybrid: '#a855f7',
  hybridBg: 'rgba(168, 85, 247, 0.85)',
  btc: '#f7931a'
};

function BitcoinLogo({ size = 46 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Bitcoin Logo"
      style={{
        display: 'block',
        flexShrink: 0,
        filter: 'drop-shadow(0 6px 14px rgba(247, 147, 26, 0.38))'
      }}
    >
      <defs>
        <linearGradient id="btcGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="48%" stopColor="#F7931A" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#btcGrad)" />
      <circle cx="32" cy="32" r="28.5" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
      <g transform="rotate(-12 32 32)" fill="#FFFFFF">
        <path d="M38.8 29.7c1.9-1.3 3-3.3 2.7-6-.4-3.7-3.4-5.4-7.6-5.9V13h-3.4v4.7h-2.7V13h-3.4v4.8h-6.1v3.7h2.4c1.3 0 1.8.6 1.8 1.5v16.7c0 .8-.4 1.3-1.5 1.3h-2.5l-.7 4h6.6v4.9h3.4V45h2.7v4.9h3.4V45c5.7-.3 9.5-2 10-7.2.4-4-1.5-6.6-5.1-8.1zM27.9 21.4c2.4 0 6.5-.6 6.5 3.1 0 3.6-4.1 3.1-6.5 3.1v-6.2zm0 19.3v-7.1c2.9 0 7.7-.7 7.7 3.6 0 4.1-4.8 3.5-7.7 3.5z" />
      </g>
    </svg>
  );
}

function IconBadge({ icon, color, bg, size = 32, radius = 9 }) {
  return (
    <span
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${radius}px`,
        backgroundColor: bg || `${color}18`,
        border: `1px solid ${color}35`,
        color,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      {icon}
    </span>
  );
}

function SectionHeading({ icon, color, title, T }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        borderBottom: `1px solid ${T.border}`,
        paddingBottom: '11px',
        marginBottom: '18px'
      }}
    >
      <IconBadge icon={icon} color={color} size={28} radius={8} />
      <h4 style={{ margin: 0, color: T.textPrimary, fontSize: '14.5px', fontWeight: '700', letterSpacing: '-0.01em' }}>
        {title}
      </h4>
    </div>
  );
}

function ModelBadge({ name, T }) {
  const lower = String(name || '').toLowerCase();
  const isLstm = lower.includes('lstm') && !lower.includes('hybrid');
  const isHybrid = lower.includes('hybrid');
  const color = isHybrid ? COLORS.hybrid : isLstm ? COLORS.lstm : COLORS.xgb;
  const bg = isHybrid ? T.purpleSoft : isLstm ? T.emeraldSoft : T.dangerSoft;
  const icon = isHybrid
    ? <Workflow size={14} strokeWidth={2} />
    : isLstm
      ? <BrainCircuit size={14} strokeWidth={2} />
      : <Trees size={14} strokeWidth={2} />;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '5px 11px',
        borderRadius: '8px',
        fontWeight: '700',
        fontSize: '12px',
        backgroundColor: bg,
        color,
        border: `1px solid ${color}40`,
        whiteSpace: 'nowrap'
      }}
    >
      {icon}
      <span>{name}</span>
    </span>
  );
}

const THEME_TOKENS = {
  dark: {
    // 60% Dominant Surface
    bgPrimary: '#070b14',
    bgAmbient: 'radial-gradient(ellipse 80% 42% at 50% -10%, rgba(247, 147, 26, 0.08), rgba(59, 130, 246, 0.06) 45%, transparent 75%)',
    bgElevated: '#0d1424',
    // 30% Secondary Cards / Panels
    bgCard: '#111a2e',
    bgCardAlt: '#162138',
    bgSubtle: '#1a2742',
    bgInput: '#0b1220',
    // Borders & Dividers
    border: 'rgba(148, 163, 184, 0.14)',
    borderStrong: 'rgba(148, 163, 184, 0.26)',
    // Typography
    textPrimary: '#f8fafc',
    textSecondary: '#cbd5e1',
    textMuted: '#94a3b8',
    // 10% Accent & Status Tokens
    btc: '#f7931a',
    btcSoft: 'rgba(247, 147, 26, 0.14)',
    accent: '#3b82f6',
    accentSoft: 'rgba(59, 130, 246, 0.14)',
    emerald: '#10b981',
    emeraldSoft: 'rgba(16, 185, 129, 0.14)',
    amber: '#f59e0b',
    amberSoft: 'rgba(245, 158, 11, 0.15)',
    purple: '#a855f7',
    purpleSoft: 'rgba(168, 85, 247, 0.14)',
    danger: '#ef4444',
    dangerSoft: 'rgba(239, 68, 68, 0.14)',
    // Table & Chart
    tableRowEven: '#111a2e',
    tableRowOdd: '#0e1627',
    tableRowHover: 'rgba(59, 130, 246, 0.07)',
    tableHeaderBg: '#162238',
    bestRowBg: 'rgba(245, 158, 11, 0.12)',
    championRowBg: 'rgba(16, 185, 129, 0.11)',
    chartGrid: 'rgba(148, 163, 184, 0.11)',
    chartTick: '#94a3b8',
    shadow: '0 14px 36px -12px rgba(0, 0, 0, 0.65), 0 1px 0 rgba(255, 255, 255, 0.03) inset'
  },
  light: {
    // 60% Dominant Surface
    bgPrimary: '#f4f6fa',
    bgAmbient: 'radial-gradient(ellipse 80% 42% at 50% -10%, rgba(247, 147, 26, 0.08), rgba(37, 99, 235, 0.05) 45%, transparent 75%)',
    bgElevated: '#f8fafc',
    // 30% Secondary Cards / Panels
    bgCard: '#ffffff',
    bgCardAlt: '#f8fafc',
    bgSubtle: '#eef2f6',
    bgInput: '#ffffff',
    // Borders & Dividers
    border: '#e2e8f0',
    borderStrong: '#cbd5e1',
    // Typography
    textPrimary: '#0f172a',
    textSecondary: '#334155',
    textMuted: '#64748b',
    // 10% Accent & Status Tokens
    btc: '#ea580c',
    btcSoft: 'rgba(247, 147, 26, 0.12)',
    accent: '#2563eb',
    accentSoft: 'rgba(37, 99, 235, 0.08)',
    emerald: '#059669',
    emeraldSoft: 'rgba(5, 150, 105, 0.08)',
    amber: '#d97706',
    amberSoft: 'rgba(217, 119, 6, 0.1)',
    purple: '#7c3aed',
    purpleSoft: 'rgba(124, 58, 237, 0.08)',
    danger: '#dc2626',
    dangerSoft: 'rgba(220, 38, 38, 0.08)',
    // Table & Chart
    tableRowEven: '#ffffff',
    tableRowOdd: '#f8fafc',
    tableRowHover: 'rgba(37, 99, 235, 0.04)',
    tableHeaderBg: '#0f172a',
    bestRowBg: '#fef9c3',
    championRowBg: '#f0fdf4',
    chartGrid: 'rgba(15, 23, 42, 0.07)',
    chartTick: '#475569',
    shadow: '0 8px 24px -6px rgba(15, 23, 42, 0.07), 0 1px 2px rgba(15, 23, 42, 0.04)'
  }
};

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('btc_v60_theme') || 'dark');
  const T = THEME_TOKENS[theme] || THEME_TOKENS.dark;

  useEffect(() => {
    localStorage.setItem('btc_v60_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const [fileTest, setFileTest] = useState(null);
  const [activeTab, setActiveTab] = useState('lstm');

  const [resultXGB, setResultXGB] = useState(null);
  const [loadingXGB, setLoadingXGB] = useState(false);
  const [errorXGB, setErrorXGB] = useState('');

  const [resultLSTM, setResultLSTM] = useState(null);
  const [loadingLSTM, setLoadingLSTM] = useState(false);
  const [errorLSTM, setErrorLSTM] = useState('');

  const [resultHybrid, setResultHybrid] = useState(null);
  const [loadingHybrid, setLoadingHybrid] = useState(false);
  const [errorHybrid, setErrorHybrid] = useState('');

  const [evalHorizon, setEvalHorizon] = useState('1');

  // State untuk Eksperimen Tuning & Training Realtime
  const [expState, setExpState] = useState({
    is_running: false,
    status: 'idle',
    phase: '-',
    current_horizon: null,
    current_model: '-',
    current_step: '-',
    progress_percent: 0,
    logs: [],
    dataset_info: [],
    xgb_experiments: [],
    lstm_experiments: [],
    best_parameters: []
  });
  const [expSubTab, setExpSubTab] = useState('best');
  const [trialHorizonFilter, setTrialHorizonFilter] = useState('all');
  const [trialBestOnly, setTrialBestOnly] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const logContainerRef = useRef(null);

  const fetchExperimentStatus = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/experiment/status');
      if (res.data && res.data.state) {
        setExpState(res.data.state);
      }
    } catch {
      // ignore if backend not started yet
    }
  };

  useEffect(() => {
    fetchExperimentStatus();
  }, []);

  useEffect(() => {
    let interval = null;
    if (expState.is_running) {
      interval = setInterval(fetchExperimentStatus, 1500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [expState.is_running]);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [expState.logs]);

  const handleStartExperiment = async () => {
    try {
      const formData = new FormData();
      if (fileTest) formData.append('dataset_test', fileTest);

      const res = await axios.post('http://localhost:5000/api/experiment/start', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data && res.data.state) {
        setExpState(res.data.state);
      }
    } catch {
      alert('Gagal memulai eksperimen. Pastikan server backend Flask (api.py) sedang berjalan di port 5000.');
    }
  };

  const validateAndSetTestFile = (selectedFile, clearInputFn) => {
    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
      alert('Access Denied: Please upload the Testing dataset in .csv format!');
      if (clearInputFn) clearInputFn();
      setFileTest(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      alert('File is too large! Maximum allowed is 5MB.');
      if (clearInputFn) clearInputFn();
      setFileTest(null);
      return;
    }

    setFileTest(selectedFile);
    resetErrors();
  };

  const handleFileTestChange = (e) => {
    const inputEl = e.target;
    validateAndSetTestFile(inputEl.files[0], () => { inputEl.value = ''; });
  };

  const handleDropTestFile = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (isTabDisabled) return;
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped) {
      validateAndSetTestFile(dropped);
    }
  };

  const resetErrors = () => {
    setErrorXGB('');
    setErrorLSTM('');
    setErrorHybrid('');
  };

  const handlePredict = async (algo) => {
    if (!fileTest) {
      const msg = 'Silakan upload file Data Testing (.csv) terlebih dahulu untuk melakukan evaluasi & pengujian!';
      if (algo === 'xgboost') setErrorXGB(msg);
      else if (algo === 'lstm') setErrorLSTM(msg);
      else setErrorHybrid(msg);
      return;
    }

    const formData = new FormData();
    formData.append('dataset_test', fileTest);
    formData.append('algorithm', algo);

    if (algo === 'xgboost') { setLoadingXGB(true); setErrorXGB(''); setResultXGB(null); }
    else if (algo === 'lstm') { setLoadingLSTM(true); setErrorLSTM(''); setResultLSTM(null); }
    else { setLoadingHybrid(true); setErrorHybrid(''); setResultHybrid(null); }

    try {
      const response = await axios.post('http://localhost:5000/api/predict', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.status === 'success') {
        if (algo === 'xgboost') setResultXGB(response.data);
        else if (algo === 'lstm') setResultLSTM(response.data);
        else setResultHybrid(response.data);
      } else {
        if (algo === 'xgboost') setErrorXGB(response.data.message);
        else if (algo === 'lstm') setErrorLSTM(response.data.message);
        else setErrorHybrid(response.data.message);
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to connect to the AI backend. Please ensure the server is running.';
      if (algo === 'xgboost') setErrorXGB(`Backend Error: ${errMsg}`);
      else if (algo === 'lstm') setErrorLSTM(`Backend Error: ${errMsg}`);
      else setErrorHybrid(`Backend Error: ${errMsg}`);
    } finally {
      if (algo === 'xgboost') setLoadingXGB(false);
      else if (algo === 'lstm') setLoadingLSTM(false);
      else setLoadingHybrid(false);
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to clear all analysis results and uploaded files?')) {
      setFileTest(null);

      const elTest = document.getElementById('input-test');
      if (elTest) elTest.value = '';

      setResultXGB(null);
      setResultLSTM(null);
      setResultHybrid(null);
      setActiveTab('lstm');
    }
  };

  const handleExportTuningExcel = () => {
    const wb = XLSX.utils.book_new();

    const dsInfo = expState.dataset_info && expState.dataset_info.length > 0
      ? expState.dataset_info
      : [{
          Dataset: 'Bitcoin 2020-2025 (Tuning & Training)',
          Random_Seed: 42,
          Window_Size: 30,
          Training_Start: '2020-01-01',
          Training_End: '2024-12-31',
          Validation_Start: '2025-01-01',
          Validation_End: '2025-12-31',
          Training_Samples: 1827,
          Validation_Samples: 365,
          Validation_Method: 'Chronological Split (2020-2024 Train, 2025 Val) - Exhaustive Grid Search',
          Primary_Metric: 'Validation RMSE',
          LSTM_Patience: 3,
          LSTM_Max_Epochs: 30
        }];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dsInfo), 'Dataset_Info');

    if (expState.best_parameters && expState.best_parameters.length > 0) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(expState.best_parameters), 'Best_Parameters');
    }

    if (expState.lstm_experiments && expState.lstm_experiments.length > 0) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(expState.lstm_experiments), 'LSTM_Experiments');
    }

    if (expState.xgb_experiments && expState.xgb_experiments.length > 0) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(expState.xgb_experiments), 'XGBoost_Experiments');
    }

    XLSX.writeFile(wb, 'Hasil_Hyperparameter_Tuning.xlsx');
  };

  const handleExportSingleModelExcel = (modelName, resultData) => {
    if (!resultData) return;
    const wb = XLSX.utils.book_new();
    const rowCount = resultData.info_data?.data_testing_mentah || 0;
    const fileNameClean = fileTest ? fileTest.name.replace('.csv', '') : `${rowCount}_Rows`;

    const metricsRows = ['1', '3', '7'].map(h => ({
      'Algorithm Model': modelName,
      'Testing File': fileTest ? fileTest.name : 'Uploaded Testing CSV',
      'Testing Rows': rowCount,
      'Testing Sequences': resultData.info_data?.sekuens_testing || 0,
      'Horizon': `H+${h}`,
      'RMSE (IDR)': resultData.evaluasi[h]?.RMSE ?? '',
      'MAE (IDR)': resultData.evaluasi[h]?.MAE ?? '',
      'MAPE (%)': resultData.evaluasi[h]?.MAPE ?? '',
      'Future Forecast (IDR)': resultData.hasil_prediksi[h] ?? ''
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(metricsRows), '1. Ringkasan_Evaluasi');

    ['1', '3', '7'].forEach(h => {
      const detail = resultData.evaluasi[h]?.evaluasi_detail;
      if (detail && detail.actual) {
        const rows = detail.actual.map((act, idx) => {
          const pred = detail.predicted[idx];
          const errAbs = Math.abs(act - pred);
          const errPct = act !== 0 ? (errAbs / act) * 100 : 0;
          return {
            'Test Instance': idx + 1,
            'Actual Price (IDR)': act,
            [`${modelName} Predicted (IDR)`]: pred,
            'Absolute Error (IDR)': errAbs,
            'Percentage Error (%)': Number(errPct.toFixed(4))
          };
        });
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), `Detail_Testing_H+${h}`);
      }
    });

    XLSX.writeFile(wb, `Hasil_Testing_${modelName.replace(/[^a-zA-Z0-9]/g, '_')}_${fileNameClean}.xlsx`);
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const availableResult = resultHybrid || resultLSTM || resultXGB;
    const rowCount = availableResult?.info_data?.data_testing_mentah || 0;
    const fileNameClean = fileTest ? fileTest.name.replace('.csv', '') : `${rowCount}_Rows`;

    if (availableResult) {
      const infoSheet = [{
        'Testing File Name': fileTest ? fileTest.name : 'Testing CSV',
        'Total Testing Rows': availableResult.info_data.data_testing_mentah,
        'Evaluated Sequences (H+1)': availableResult.info_data.sekuens_testing,
        'Reference Training Rows': availableResult.info_data.data_training_mentah,
        'Window Size': availableResult.info_data.window_size,
        'Horizons': 'H+1, H+3, H+7',
        'Random Seed': availableResult.info_data.random_seed || 42
      }];
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(infoSheet), '1. Info_Data_Testing');
    }

    const metricsData = [];
    const models = [
      { name: 'XGBoost', data: resultXGB },
      { name: 'LSTM', data: resultLSTM },
      { name: 'Hybrid (LSTM+XGB)', data: resultHybrid }
    ];

    models.forEach(model => {
      if (model.data) {
        ['1', '3', '7'].forEach(h => {
          if (model.data.evaluasi[h]) {
            metricsData.push({
              'Testing File': fileTest ? fileTest.name : 'Testing CSV',
              'Testing Rows': rowCount,
              'Algorithm Model': model.name,
              'Target Horizon': `H+${h}`,
              'RMSE (IDR)': model.data.evaluasi[h].RMSE,
              'MAE (IDR)': model.data.evaluasi[h].MAE,
              'MAPE (%)': model.data.evaluasi[h].MAPE
            });
          }
        });
      }
    });

    if (metricsData.length > 0) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(metricsData), '2. Evaluation_Metrics');
    }

    if (availableResult) {
      const forecastData = [];
      availableResult.grafik.future_dates.forEach((date, index) => {
        const row = {
          'Horizon': `H+${[1, 3, 7][index]}`,
          'Forecast Date': date
        };
        if (resultXGB) row['XGBoost Prediction (IDR)'] = resultXGB.grafik.future_prices[index];
        if (resultLSTM) row['LSTM Prediction (IDR)'] = resultLSTM.grafik.future_prices[index];
        if (resultHybrid) row['Hybrid Prediction (IDR)'] = resultHybrid.grafik.future_prices[index];
        forecastData.push(row);
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(forecastData), '3. Future_Projections');

      ['1', '3', '7'].forEach(h => {
        const actuals = availableResult.evaluasi[h]?.evaluasi_detail?.actual;
        if (actuals) {
          const testingData = [];
          actuals.forEach((actualVal, index) => {
            const row = {
              'Test Instance': index + 1,
              'Actual Price (IDR)': actualVal
            };
            if (resultXGB?.evaluasi?.[h]) {
              const p = resultXGB.evaluasi[h].evaluasi_detail.predicted[index];
              row['XGBoost Predicted (IDR)'] = p;
              row['XGBoost Error (IDR)'] = Math.abs(actualVal - p);
            }
            if (resultLSTM?.evaluasi?.[h]) {
              const p = resultLSTM.evaluasi[h].evaluasi_detail.predicted[index];
              row['LSTM Predicted (IDR)'] = p;
              row['LSTM Error (IDR)'] = Math.abs(actualVal - p);
            }
            if (resultHybrid?.evaluasi?.[h]) {
              const p = resultHybrid.evaluasi[h].evaluasi_detail.predicted[index];
              row['Hybrid Predicted (IDR)'] = p;
              row['Hybrid Error (IDR)'] = Math.abs(actualVal - p);
            }
            testingData.push(row);
          });
          XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(testingData), `Detail_Testing_H+${h}`);
        }
      });
    }

    XLSX.writeFile(wb, `Hasil_Testing_Komparasi_${fileNameClean}.xlsx`);
  };

  const formatIDR = (number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);
  };

  // Theme-aware Line Chart Options
  const chartOptionsIDR = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    elements: { line: { tension: 0.25 } },
    scales: {
      x: {
        ticks: { color: T.chartTick, maxTicksLimit: 12, font: { size: 11 } },
        grid: { color: T.chartGrid }
      },
      y: {
        ticks: {
          color: T.chartTick,
          font: { size: 11 },
          callback: function(value) {
            return 'IDR ' + new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value);
          }
        },
        grid: { color: T.chartGrid }
      }
    },
    plugins: {
      legend: {
        labels: { color: T.textSecondary, font: { size: 12, weight: '600' } }
      },
      decimation: { enabled: true, algorithm: 'lttb' },
      zoom: {
        pan: { enabled: false, mode: 'x' },
        zoom: { wheel: { enabled: false }, pinch: { enabled: false }, mode: 'x' }
      },
      tooltip: {
        backgroundColor: theme === 'dark' ? '#0f172a' : '#1e293b',
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        borderColor: T.borderStrong,
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || '';
            if (label) { label += ': '; }
            if (context.parsed.y !== null) { label += formatIDR(context.parsed.y); }
            return label;
          }
        }
      }
    }
  }), [T, theme]);

  // Custom Chart.js Plugin untuk menampilkan angka nilai di atas setiap batang Bar Chart
  const barLabelPluginPrice = useMemo(() => ({
    id: 'barLabelPrice',
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      ctx.save();
      ctx.font = '700 10.5px Inter, "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = theme === 'dark' ? '#e2e8f0' : '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';

      chart.data.datasets.forEach((dataset, datasetIndex) => {
        const meta = chart.getDatasetMeta(datasetIndex);
        if (meta.hidden) return;
        meta.data.forEach((bar, index) => {
          const val = Number(dataset.data[index]);
          if (!val || Number.isNaN(val)) return;
          const label = `${(val / 1e6).toFixed(2).replace(/\.00$/, '')}M`;
          ctx.fillText(label, bar.x, bar.y - 5);
        });
      });
      ctx.restore();
    }
  }), [theme]);

  const barLabelPluginMAPE = useMemo(() => ({
    id: 'barLabelMAPE',
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      ctx.save();
      ctx.font = '700 11px Inter, "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = theme === 'dark' ? '#e2e8f0' : '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';

      chart.data.datasets.forEach((dataset, datasetIndex) => {
        const meta = chart.getDatasetMeta(datasetIndex);
        if (meta.hidden) return;
        meta.data.forEach((bar, index) => {
          const val = Number(dataset.data[index]);
          if (!val || Number.isNaN(val)) return;
          const label = `${parseFloat(val.toFixed(2))}%`;
          ctx.fillText(label, bar.x, bar.y - 5);
        });
      });
      ctx.restore();
    }
  }), [theme]);

  // Theme-aware Bar Chart Options for RMSE & MAE
  const barChartOptionsPrice = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 20, bottom: 15 } },
    scales: {
      x: {
        ticks: { color: T.chartTick, padding: 8, font: { size: 11.5, weight: '600' } },
        grid: { display: false }
      },
      y: {
        grace: '16%',
        ticks: {
          color: T.chartTick,
          font: { size: 11 },
          callback: function(value) {
            return 'IDR ' + new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value);
          }
        },
        grid: { color: T.chartGrid },
        title: {
          display: true,
          text: 'Error Value (IDR)',
          color: T.textMuted,
          font: { size: 11.5, weight: '600' }
        }
      }
    },
    plugins: {
      legend: {
        labels: { color: T.textSecondary, font: { size: 11.5, weight: '600' } }
      },
      tooltip: {
        backgroundColor: theme === 'dark' ? '#0f172a' : '#1e293b',
        callbacks: {
          label: function(context) {
            return context.dataset.label + ': IDR ' + new Intl.NumberFormat('en-US').format(context.raw);
          }
        }
      }
    }
  }), [T, theme]);

  // Theme-aware Bar Chart Options for MAPE
  const barChartOptionsMAPE = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 20, bottom: 15 } },
    scales: {
      x: {
        ticks: { color: T.chartTick, padding: 8, font: { size: 11.5, weight: '600' } },
        grid: { display: false }
      },
      y: {
        min: 0,
        suggestedMax: 12,
        grace: '15%',
        ticks: {
          color: T.chartTick,
          stepSize: 2,
          font: { size: 11 },
          callback: function(value) {
            return value + '%';
          }
        },
        grid: { color: T.chartGrid },
        title: {
          display: true,
          text: 'Error Percentage (%)',
          color: T.textMuted,
          font: { size: 11.5, weight: '600' }
        }
      }
    },
    plugins: {
      legend: {
        labels: { color: T.textSecondary, font: { size: 11.5, weight: '600' } }
      },
      tooltip: {
        backgroundColor: theme === 'dark' ? '#0f172a' : '#1e293b',
        callbacks: {
          label: function(context) {
            return context.dataset.label + ': ' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(context.raw) + '%';
          }
        }
      }
    }
  }), [T, theme]);

  const getChartData = (resultData, colorConfig) => {
    if (!resultData) return null;
    const { history_dates, history_prices, future_dates, future_prices } = resultData.grafik;
    const allDates = [...history_dates, ...future_dates];

    const lastHistPrice = history_prices[history_prices.length - 1];
    const dataHistorical = [...history_prices, null, null, null];
    const dataPredicted = Array(history_prices.length - 1).fill(null);
    dataPredicted.push(lastHistPrice, ...future_prices);

    return {
      labels: allDates,
      datasets: [
        { label: 'Actual Historical Price', data: dataHistorical, borderColor: COLORS.actual, backgroundColor: COLORS.actualBg, borderWidth: 2.2, fill: true },
        { label: 'Forecast Projection', data: dataPredicted, borderColor: colorConfig, borderDash: [5, 5], borderWidth: 2.4, pointBackgroundColor: colorConfig, pointRadius: 5 }
      ]
    };
  };

  const getBarChartData = (metric) => {
    return {
      labels: ['1 Day Ahead', '3 Days Ahead', '7 Days Ahead'],
      datasets: [
        { label: 'XGBoost', data: resultXGB ? [resultXGB.evaluasi['1'][metric], resultXGB.evaluasi['3'][metric], resultXGB.evaluasi['7'][metric]] : [0, 0, 0], backgroundColor: COLORS.xgbBg, borderRadius: 5 },
        { label: 'LSTM', data: resultLSTM ? [resultLSTM.evaluasi['1'][metric], resultLSTM.evaluasi['3'][metric], resultLSTM.evaluasi['7'][metric]] : [0, 0, 0], backgroundColor: COLORS.lstmBg, borderRadius: 5 },
        { label: 'Hybrid (LSTM+XGB)', data: resultHybrid ? [resultHybrid.evaluasi['1'][metric], resultHybrid.evaluasi['3'][metric], resultHybrid.evaluasi['7'][metric]] : [0, 0, 0], backgroundColor: COLORS.hybridBg, borderRadius: 5 }
      ]
    };
  };

  const getLineComparasiData = (horizon) => {
    const hasDetailXGB = resultXGB && resultXGB.evaluasi[horizon]?.evaluasi_detail;
    const hasDetailLSTM = resultLSTM && resultLSTM.evaluasi[horizon]?.evaluasi_detail;
    const hasDetailHybrid = resultHybrid && resultHybrid.evaluasi[horizon]?.evaluasi_detail;

    if (!hasDetailXGB && !hasDetailLSTM && !hasDetailHybrid) return null;

    const actualData = hasDetailXGB ? resultXGB.evaluasi[horizon].evaluasi_detail.actual
                     : hasDetailLSTM ? resultLSTM.evaluasi[horizon].evaluasi_detail.actual
                     : resultHybrid.evaluasi[horizon].evaluasi_detail.actual;

    const labels = Array.from({ length: actualData.length }, (_, i) => `Test Data ${i + 1}`);
    const datasets = [{ label: 'Actual Price (Testing Set)', data: actualData, borderColor: COLORS.actual, backgroundColor: COLORS.actualBg, borderWidth: 2.2, fill: true, pointRadius: 0, pointHoverRadius: 5 }];

    if (hasDetailXGB) datasets.push({ label: 'XGBoost Prediction', data: resultXGB.evaluasi[horizon].evaluasi_detail.predicted, borderColor: COLORS.xgb, borderDash: [4, 4], borderWidth: 2, pointRadius: 0, pointHoverRadius: 5 });
    if (hasDetailLSTM) datasets.push({ label: 'LSTM Prediction', data: resultLSTM.evaluasi[horizon].evaluasi_detail.predicted, borderColor: COLORS.lstm, borderDash: [4, 4], borderWidth: 2, pointRadius: 0, pointHoverRadius: 5 });
    if (hasDetailHybrid) datasets.push({ label: 'Hybrid Prediction (LSTM+XGB)', data: resultHybrid.evaluasi[horizon].evaluasi_detail.predicted, borderColor: COLORS.hybrid, borderDash: [4, 4], borderWidth: 2, pointRadius: 0, pointHoverRadius: 5 });

    return { labels, datasets };
  };

  const getHorizonBadgeStyle = (h) => {
    const num = Number(h);
    if (num === 1) {
      return {
        backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.18)' : '#dbeafe',
        color: theme === 'dark' ? '#60a5fa' : '#1d4ed8',
        border: `1px solid ${theme === 'dark' ? 'rgba(96, 165, 250, 0.35)' : '#bfdbfe'}`
      };
    }
    if (num === 3) {
      return {
        backgroundColor: theme === 'dark' ? 'rgba(245, 158, 11, 0.18)' : '#fef3c7',
        color: theme === 'dark' ? '#fbbf24' : '#b45309',
        border: `1px solid ${theme === 'dark' ? 'rgba(251, 191, 36, 0.35)' : '#fde68a'}`
      };
    }
    return {
      backgroundColor: theme === 'dark' ? 'rgba(168, 85, 247, 0.18)' : '#fae8ff',
      color: theme === 'dark' ? '#c084fc' : '#86198f',
      border: `1px solid ${theme === 'dark' ? 'rgba(192, 132, 252, 0.35)' : '#f5d0fe'}`
    };
  };

  const insightSummary = useMemo(() => {
    if (!resultXGB && !resultLSTM && !resultHybrid) return null;

    let mapeXGB = Infinity, mapeLSTM = Infinity, mapeHybrid = Infinity;

    if (resultXGB) mapeXGB = (resultXGB.evaluasi['1'].MAPE + resultXGB.evaluasi['3'].MAPE + resultXGB.evaluasi['7'].MAPE) / 3;
    if (resultLSTM) mapeLSTM = (resultLSTM.evaluasi['1'].MAPE + resultLSTM.evaluasi['3'].MAPE + resultLSTM.evaluasi['7'].MAPE) / 3;
    if (resultHybrid) mapeHybrid = (resultHybrid.evaluasi['1'].MAPE + resultHybrid.evaluasi['3'].MAPE + resultHybrid.evaluasi['7'].MAPE) / 3;

    const minMape = Math.min(mapeXGB, mapeLSTM, mapeHybrid);
    let winner = '';
    let winnerColor = '';

    if (minMape === mapeHybrid) { winner = 'Hybrid (LSTM+XGB)'; winnerColor = COLORS.hybrid; }
    else if (minMape === mapeLSTM) { winner = 'LSTM'; winnerColor = COLORS.lstm; }
    else if (minMape === mapeXGB) { winner = 'XGBoost'; winnerColor = COLORS.xgb; }

    const formatNumber = (num) => num === Infinity ? '-' : new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(num);

    return (
      <div className="v60-grid-2" style={{ marginBottom: '28px' }}>
        <div
          className="v60-card"
          style={{
            padding: '22px 24px',
            backgroundColor: T.bgCardAlt,
            borderRadius: '14px',
            border: `1px solid ${T.border}`,
            borderLeft: `5px solid ${winnerColor}`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '10px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <IconBadge icon={<Award size={16} strokeWidth={2} />} color={winnerColor} size={30} radius={8} />
            <span style={{ color: T.textMuted, fontSize: '11.5px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Accuracy Champion (Lowest Mean MAPE)
            </span>
          </div>
          <strong style={{ fontSize: '25px', color: winnerColor, letterSpacing: '-0.02em' }}>{winner}</strong>
        </div>

        <div className="v60-card" style={{ padding: '20px 24px', backgroundColor: T.bgCardAlt, borderRadius: '14px', border: `1px solid ${T.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <IconBadge icon={<Gauge size={16} strokeWidth={2} />} color={T.accent} size={28} radius={8} />
            <h4 style={{ margin: 0, color: T.textMuted, fontSize: '11.5px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Average Error Across Horizons (MAPE)
            </h4>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '9px', fontSize: '13.5px' }}>
            <span style={{ color: COLORS.lstm, fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
              <BrainCircuit size={14} strokeWidth={2} /> LSTM
            </span>
            <span className="v60-mono" style={{ fontWeight: '700', color: T.textPrimary }}>{resultLSTM ? `${formatNumber(mapeLSTM)}%` : 'Not evaluated'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '9px', fontSize: '13.5px' }}>
            <span style={{ color: COLORS.xgb, fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
              <Trees size={14} strokeWidth={2} /> XGBoost
            </span>
            <span className="v60-mono" style={{ fontWeight: '700', color: T.textPrimary }}>{resultXGB ? `${formatNumber(mapeXGB)}%` : 'Not evaluated'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13.5px' }}>
            <span style={{ color: COLORS.hybrid, fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
              <Workflow size={14} strokeWidth={2} /> Hybrid (LSTM+XGB)
            </span>
            <span className="v60-mono" style={{ fontWeight: '700', color: T.textPrimary }}>{resultHybrid ? `${formatNumber(mapeHybrid)}%` : 'Not evaluated'}</span>
          </div>
        </div>
      </div>
    );
  }, [resultXGB, resultLSTM, resultHybrid, T]);

  const renderTabContent = (algo, result, loading, error, colorBtn, title, description) => {
    const algoIcon = algo === 'xgboost'
      ? <Trees size={20} strokeWidth={2} />
      : algo === 'lstm'
        ? <BrainCircuit size={20} strokeWidth={2} />
        : <Workflow size={20} strokeWidth={2} />;

    return (
      <div className="v60-panel" style={{ padding: '28px', backgroundColor: T.bgCard, border: `1px solid ${T.border}`, borderRadius: '16px', boxShadow: T.shadow }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '13px' }}>
            <IconBadge icon={algoIcon} color={colorBtn} size={42} radius={11} />
            <div>
              <h3 style={{ color: T.textPrimary, margin: '0 0 3px 0', fontSize: '18px', fontWeight: '700', letterSpacing: '-0.015em' }}>
                {title} Prediction Engine
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: T.textMuted }}>
                Out-of-sample testing &amp; direct multi-horizon forecasting (H+1, H+3, H+7) using pre-trained artifacts in <span className="v60-mono">models/</span>
              </p>
            </div>
          </div>
          <span style={{ fontSize: '12px', padding: '6px 14px', backgroundColor: T.bgSubtle, border: `1px solid ${T.border}`, borderRadius: '999px', color: T.textSecondary, fontWeight: '600' }}>
            {description}
          </span>
        </div>

        {error && (
          <div style={{ backgroundColor: T.dangerSoft, color: T.danger, padding: '14px 18px', borderRadius: '10px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600', fontSize: '13.5px', border: `1px solid ${T.danger}40` }}>
            <AlertTriangle size={18} strokeWidth={2} /> {error}
          </div>
        )}

        <button
          className="v60-btn-primary"
          onClick={() => handlePredict(algo)}
          disabled={loading}
          style={{
            display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px',
            width: '100%', padding: '15px 20px',
            background: loading ? T.borderStrong : `linear-gradient(135deg, ${colorBtn} 0%, ${colorBtn}dd 100%)`,
            color: '#ffffff', border: 'none', borderRadius: '11px',
            fontWeight: '700', fontSize: '15px', cursor: loading ? 'wait' : 'pointer',
            marginBottom: result ? '28px' : '4px',
            boxShadow: loading ? 'none' : `0 8px 22px -6px ${colorBtn}70`
          }}
        >
          {loading ? (
            <>
              <span style={{ width: '18px', height: '18px', border: '2.5px solid rgba(255,255,255,0.3)', borderTop: '2.5px solid white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.9s linear infinite' }} />
              Evaluating Model on Testing Dataset...
            </>
          ) : (
            <>
              <TrendingUp size={18} strokeWidth={2.2} /> Run {title} Prediction
            </>
          )}
        </button>

        {result && (
          <div style={{ border: `1px solid ${T.border}`, padding: '24px', borderRadius: '14px', backgroundColor: T.bgElevated }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <h4 style={{ color: T.textPrimary, margin: 0, fontSize: '15.5px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <IconBadge icon={<LineChart size={16} strokeWidth={2} />} color={colorBtn} size={30} radius={8} />
                <span>Hasil Evaluasi Testing &amp; Proyeksi Harga ({result.info_data?.data_testing_mentah} Baris Data Uji)</span>
              </h4>
              <button
                className="v60-btn"
                onClick={() => handleExportSingleModelExcel(title, result)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '9px 16px',
                  backgroundColor: '#107c41', color: 'white', border: 'none', borderRadius: '9px',
                  cursor: 'pointer', fontSize: '13px', fontWeight: '600', boxShadow: '0 2px 10px rgba(16,124,65,0.28)'
                }}
              >
                <FileSpreadsheet size={16} strokeWidth={2} /> Download Hasil Testing {title} (Excel)
              </button>
            </div>

            {/* Tabel Ringkasan Metrik Evaluasi Testing */}
            <div style={{ borderRadius: '11px', overflowX: 'auto', border: `1px solid ${T.border}`, marginBottom: '24px', backgroundColor: T.bgCard }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: T.tableHeaderBg, color: '#f8fafc', textAlign: 'center', borderBottom: `1px solid ${T.border}` }}>
                    <th style={{ padding: '12px 14px', whiteSpace: 'nowrap', fontWeight: '600' }}>Horizon Prediksi</th>
                    <th style={{ padding: '12px 14px', whiteSpace: 'nowrap', fontWeight: '600' }}>Jumlah Data Testing</th>
                    <th style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap', fontWeight: '600' }}>Testing RMSE (IDR)</th>
                    <th style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap', fontWeight: '600' }}>Testing MAE (IDR)</th>
                    <th style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap', fontWeight: '600' }}>Testing MAPE (%)</th>
                    <th style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap', fontWeight: '600' }}>Proyeksi Harga Ke Depan</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 3, 7].map((hari, idx) => {
                    const ev = result.evaluasi[String(hari)];
                    return (
                      <tr key={hari} className="v60-row" style={{ backgroundColor: idx % 2 === 0 ? T.tableRowEven : T.tableRowOdd, borderBottom: `1px solid ${T.border}` }}>
                        <td style={{ padding: '12px 14px', textAlign: 'center', fontWeight: '700', whiteSpace: 'nowrap' }}>
                          <span style={{ padding: '4px 11px', borderRadius: '999px', fontSize: '12px', ...getHorizonBadgeStyle(hari) }}>
                            H+{hari} ({hari} Hari)
                          </span>
                        </td>
                        <td style={{ padding: '12px 14px', textAlign: 'center', color: T.textSecondary, whiteSpace: 'nowrap' }}>
                          {result.info_data?.data_testing_mentah} Baris ({ev?.evaluasi_detail?.actual?.length || result.info_data?.sekuens_testing} Sekuens)
                        </td>
                        <td className="v60-mono" style={{ padding: '12px 14px', textAlign: 'right', fontWeight: '700', color: T.textPrimary, whiteSpace: 'nowrap' }}>
                          Rp {Number(ev?.RMSE || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="v60-mono" style={{ padding: '12px 14px', textAlign: 'right', color: T.textSecondary, whiteSpace: 'nowrap' }}>
                          Rp {Number(ev?.MAE || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="v60-mono" style={{ padding: '12px 14px', textAlign: 'right', fontWeight: '700', color: colorBtn, whiteSpace: 'nowrap' }}>
                          {Number(ev?.MAPE || 0).toFixed(3)}%
                        </td>
                        <td className="v60-mono" style={{ padding: '12px 14px', textAlign: 'right', fontWeight: '700', color: T.emerald, whiteSpace: 'nowrap' }}>
                          {formatIDR(result.hasil_prediksi[hari])}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="v60-grid-3" style={{ marginBottom: '24px' }}>
              {[1, 3, 7].map(hari => (
                <div
                  key={hari}
                  className="v60-card"
                  style={{
                    backgroundColor: T.bgCard,
                    padding: '18px 20px',
                    borderRadius: '12px',
                    textAlign: 'center',
                    border: `1px solid ${T.border}`,
                    borderTop: `3px solid ${colorBtn}`
                  }}
                >
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: T.textMuted, fontWeight: '700', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <CalendarDays size={13} strokeWidth={2} color={colorBtn} />
                    <span>Proyeksi {hari} Hari Ke Depan (H+{hari})</span>
                  </div>
                  <div className="v60-mono" style={{ fontSize: '20.5px', color: colorBtn, fontWeight: '700' }}>
                    {formatIDR(result.hasil_prediksi[hari])}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ height: '390px', width: '100%', padding: '16px', backgroundColor: T.bgCard, border: `1px solid ${T.border}`, borderRadius: '12px' }}>
              <Line data={getChartData(result, colorBtn)} options={chartOptionsIDR} />
            </div>
            <p style={{ textAlign: 'center', fontSize: '12px', color: T.textMuted, marginTop: '12px', marginBottom: 0 }}>
              *Historical window connected to H+1, H+3, and H+7 out-of-sample forward projections.
            </p>
          </div>
        )}
      </div>
    );
  };

  const renderExperimentTab = () => {
    const hasExpData = (expState.xgb_experiments?.length > 0) || (expState.lstm_experiments?.length > 0) || (expState.best_parameters?.length > 0);

    const sanitizeLogLine = (rawLine) => {
      if (!rawLine) return '';
      return rawLine
        .replace(/✅/g, '[OK]')
        .replace(/▶/g, '[RUN]')
        .replace(/❌/g, '[ERR]')
        .replace(/📊/g, '[DATA]')
        .replace(/🔍/g, '[TUNE]')
        .replace(/🌲/g, '[XGB]')
        .replace(/🧠/g, '[LSTM]')
        .replace(/🚀/g, '[TRAIN]')
        .replace(/🎯/g, '[TARGET]')
        .replace(/🤖/g, '[HYBRID]')
        .replace(/⏭️?/g, '[SKIP]')
        .replace(/🔄/g, '[RESUME]');
    };

    return (
      <div className="v60-panel" style={{ padding: '28px', backgroundColor: T.bgCard, border: `1px solid ${T.border}`, borderRadius: '16px', boxShadow: T.shadow }}>
        {/* Header & Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', flexWrap: 'wrap', gap: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '13px' }}>
            <IconBadge icon={<SlidersHorizontal size={20} strokeWidth={2} />} color={T.accent} size={42} radius={11} />
            <div>
              <h3 style={{ color: T.textPrimary, margin: '0 0 3px 0', fontSize: '18px', fontWeight: '700', letterSpacing: '-0.015em' }}>
                Full Exhaustive Combination Tuning &amp; Model Training
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: T.textMuted }}>
                Mencari parameter terbaik pada Data Training (2020–2024 Train, 2025 Validation) lalu melatih model final (100% Data 2020–2025) dan menyimpannya ke folder <b style={{ color: T.textSecondary }}>models/</b>.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              className="v60-btn"
              onClick={() => {
                if (expState.status === 'completed' && !window.confirm('Model terlatih & hasil tuning sudah tersimpan di folder models/. Apakah Anda yakin ingin menjalankan proses tuning ulang dari awal?')) {
                  return;
                }
                handleStartExperiment();
              }}
              disabled={expState.is_running}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 18px',
                backgroundColor: expState.is_running ? T.borderStrong : expState.status === 'completed' ? T.emerald : T.accent,
                color: 'white', border: 'none', borderRadius: '9px',
                cursor: expState.is_running ? 'wait' : 'pointer',
                fontSize: '13.5px', fontWeight: '700'
              }}
            >
              {expState.is_running ? (
                <>
                  <span style={{ width: '15px', height: '15px', border: '2.5px solid rgba(255,255,255,0.3)', borderTop: '2.5px solid white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.9s linear infinite' }} />
                  Tuning &amp; Training Sedang Berjalan...
                </>
              ) : expState.status === 'completed' ? (
                <>
                  <CheckCircle2 size={17} strokeWidth={2} /> Model Tersimpan di models/ (Klik untuk Tuning Ulang)
                </>
              ) : (expState.status === 'paused' || (expState.progress_percent > 0 && expState.status !== 'completed')) ? (
                <>
                  <Play size={17} strokeWidth={2} /> Lanjutkan Eksperimen dari Checkpoint ({expState.progress_percent}%)
                </>
              ) : (
                <>
                  <Play size={17} strokeWidth={2} /> Mulai Hyperparameter Tuning &amp; Training
                </>
              )}
            </button>

            <button
              className="v60-btn"
              onClick={handleExportTuningExcel}
              style={{
                display: 'flex', alignItems: 'center', gap: '7px', padding: '11px 16px',
                backgroundColor: '#107c41', color: 'white', border: 'none', borderRadius: '9px',
                cursor: 'pointer', fontSize: '13.5px', fontWeight: '600'
              }}
            >
              <FileSpreadsheet size={17} strokeWidth={2} /> Export Log Tuning (Excel)
            </button>
          </div>
        </div>

        {/* Spesifikasi Kandidat Parameter */}
        <div className="v60-grid-2" style={{ marginBottom: '22px' }}>
          <div className="v60-card" style={{ backgroundColor: T.bgElevated, padding: '18px 20px', borderRadius: '12px', border: `1px solid ${T.border}` }}>
            <h4 style={{ margin: '0 0 12px 0', color: COLORS.lstm, fontSize: '13.5px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '9px' }}>
              <IconBadge icon={<BrainCircuit size={15} strokeWidth={2} />} color={COLORS.lstm} size={28} radius={8} />
              <span>Ruang Kandidat Hyperparameter LSTM (72 Kombinasi / Horizon)</span>
            </h4>
            <div style={{ fontSize: '12px', color: T.textSecondary, lineHeight: '1.75', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' }}>
              <div><b style={{ color: T.textPrimary }}>Arsitektur:</b> Sequential (2 Layer LSTM)</div>
              <div><b style={{ color: T.textPrimary }}>Kandidat Units:</b> <span className="v60-mono">[32, 50, 64, 128]</span></div>
              <div><b style={{ color: T.textPrimary }}>Kandidat Dropout:</b> <span className="v60-mono">[0.1, 0.2, 0.3]</span></div>
              <div><b style={{ color: T.textPrimary }}>Learning Rate:</b> <span className="v60-mono">[0.01, 0.001, 0.0005]</span></div>
              <div><b style={{ color: T.textPrimary }}>Kandidat Batch Size:</b> <span className="v60-mono">[16, 32]</span></div>
              <div><b style={{ color: T.textPrimary }}>Early Stopping:</b> Patience 3, Max 30 Epoch</div>
            </div>
          </div>

          <div className="v60-card" style={{ backgroundColor: T.bgElevated, padding: '18px 20px', borderRadius: '12px', border: `1px solid ${T.border}` }}>
            <h4 style={{ margin: '0 0 12px 0', color: COLORS.xgb, fontSize: '13.5px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '9px' }}>
              <IconBadge icon={<Trees size={15} strokeWidth={2} />} color={COLORS.xgb} size={28} radius={8} />
              <span>Ruang Kandidat Hyperparameter XGBoost (243 Kombinasi / Horizon)</span>
            </h4>
            <div style={{ fontSize: '12px', color: T.textSecondary, lineHeight: '1.75', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' }}>
              <div><b style={{ color: T.textPrimary }}>Model:</b> XGBRegressor (Seed 42, n_jobs=1)</div>
              <div><b style={{ color: T.textPrimary }}>Total Kombinasi:</b> 3^5 = 243 / Horizon</div>
              <div><b style={{ color: T.textPrimary }}>n_estimators:</b> <span className="v60-mono">[100, 200, 300]</span></div>
              <div><b style={{ color: T.textPrimary }}>learning_rate:</b> <span className="v60-mono">[0.01, 0.05, 0.10]</span></div>
              <div><b style={{ color: T.textPrimary }}>max_depth:</b> <span className="v60-mono">[3, 5, 7]</span></div>
              <div><b style={{ color: T.textPrimary }}>subsample &amp; colsample:</b> <span className="v60-mono">[0.7, 0.8, 1.0]</span></div>
            </div>
          </div>
        </div>

        {/* Status Bar & Progress */}
        <div style={{ backgroundColor: T.accentSoft, border: `1px solid ${T.accent}40`, borderRadius: '12px', padding: '16px 20px', marginBottom: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: '700', color: T.accent, letterSpacing: '0.06em', display: 'block' }}>Status Proses Saat Ini</span>
              <strong style={{ fontSize: '15px', color: T.textPrimary }}>{expState.phase}</strong>
            </div>
            <div style={{ display: 'flex', gap: '18px', fontSize: '12.5px', color: T.textSecondary, flexWrap: 'wrap' }}>
              <div><b style={{ color: T.textPrimary }}>Horizon:</b> {expState.current_horizon ? `H+${expState.current_horizon}` : '-'}</div>
              <div><b style={{ color: T.textPrimary }}>Model:</b> {expState.current_model}</div>
              <div><b style={{ color: T.textPrimary }}>Tahap Step:</b> <span style={{ color: T.accent, fontWeight: '700' }}>{expState.current_step}</span></div>
              <div><b style={{ color: T.textPrimary }}>Progress:</b> <span className="v60-mono" style={{ fontWeight: '700' }}>{expState.progress_percent}%</span></div>
            </div>
          </div>
          <div style={{ width: '100%', height: '10px', backgroundColor: T.bgSubtle, borderRadius: '999px', overflow: 'hidden', border: `1px solid ${T.border}` }}>
            <div style={{ width: `${expState.progress_percent}%`, height: '100%', backgroundColor: expState.status === 'completed' ? T.emerald : T.accent, transition: 'width 0.4s ease' }} />
          </div>
        </div>

        {/* Live Terminal Log */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '10px', color: T.textPrimary, fontWeight: '700', fontSize: '13.5px' }}>
            <IconBadge icon={<Terminal size={14} strokeWidth={2} />} color={T.accent} size={26} radius={7} />
            <span>Live Proses Hyperparameter Tuning &amp; Training Model</span>
          </div>
          <div
            ref={logContainerRef}
            className="v60-mono"
            style={{
              backgroundColor: '#090d16', color: '#a6e22e',
              fontSize: '12px', padding: '14px 16px', borderRadius: '11px', height: '200px',
              overflowY: 'auto', lineHeight: '1.65', border: `1px solid ${T.borderStrong}`
            }}
          >
            {expState.logs && expState.logs.length > 0 ? (
              expState.logs.map((line, idx) => {
                const cleaned = sanitizeLogLine(line);
                const isOk = cleaned.includes('[OK]');
                const isRun = cleaned.includes('[RUN]') || cleaned.includes('[TUNE]') || cleaned.includes('[TRAIN]');
                const isWarn = cleaned.includes('[SKIP]') || cleaned.includes('[RESUME]');
                const isErr = cleaned.includes('[ERR]');
                return (
                  <div
                    key={idx}
                    style={{
                      color: isOk ? '#34d399' : isRun ? '#60a5fa' : isWarn ? '#fbbf24' : isErr ? '#f87171' : '#cbd5e1'
                    }}
                  >
                    {cleaned}
                  </div>
                );
              })
            ) : (
              <div style={{ color: '#64748b', fontStyle: 'italic' }}>
                Klik tombol &quot;Mulai Hyperparameter Tuning &amp; Training&quot; di atas untuk memulai pencarian parameter terbaik...
              </div>
            )}
          </div>
        </div>

        {/* Sub-Tabs untuk Tabel Hasil Tuning */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '18px', borderBottom: `1px solid ${T.border}`, paddingBottom: '14px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'best', label: `Best Parameters Terpilih (${expState.best_parameters?.length || 0})`, icon: <Award size={15} strokeWidth={2} /> },
              { id: 'lstm', label: `Riwayat Kombinasi LSTM (${expState.lstm_experiments?.length || 0})`, icon: <BrainCircuit size={15} strokeWidth={2} /> },
              { id: 'xgb', label: `Riwayat Kombinasi XGBoost (${expState.xgb_experiments?.length || 0})`, icon: <Trees size={15} strokeWidth={2} /> }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setExpSubTab(tab.id)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '7px',
                  padding: '9px 16px', borderRadius: '9px',
                  border: `1px solid ${expSubTab === tab.id ? T.accent : T.border}`,
                  cursor: 'pointer', fontWeight: '600', fontSize: '13px', transition: 'all 0.2s',
                  backgroundColor: expSubTab === tab.id ? T.accent : T.bgElevated,
                  color: expSubTab === tab.id ? '#ffffff' : T.textSecondary
                }}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* Filter Bar untuk Riwayat Trial LSTM & XGBoost */}
          {(expSubTab === 'lstm' || expSubTab === 'xgb') && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: T.bgElevated, padding: '5px 10px', borderRadius: '9px', border: `1px solid ${T.border}`, fontSize: '12px', color: T.textSecondary }}>
                <Filter size={13} strokeWidth={2} color={T.accent} />
                <b>Horizon:</b>
                {['all', '1', '3', '7'].map(h => (
                  <button
                    key={h}
                    onClick={() => setTrialHorizonFilter(h)}
                    style={{
                      padding: '3px 9px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: '700', fontSize: '11.5px',
                      backgroundColor: trialHorizonFilter === h ? T.accent : 'transparent',
                      color: trialHorizonFilter === h ? '#fff' : T.textMuted
                    }}
                  >
                    {h === 'all' ? 'Semua' : `H+${h}`}
                  </button>
                ))}
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: trialBestOnly ? T.amberSoft : T.bgElevated, padding: '6px 12px', borderRadius: '9px', border: `1px solid ${trialBestOnly ? T.amber : T.border}`, fontSize: '12px', fontWeight: '700', color: trialBestOnly ? T.amber : T.textSecondary, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={trialBestOnly}
                  onChange={(e) => setTrialBestOnly(e.target.checked)}
                  style={{ cursor: 'pointer' }}
                />
                <Award size={13} strokeWidth={2} color={trialBestOnly ? T.amber : T.textMuted} /> Best Parameter Saja
              </label>
            </div>
          )}
        </div>

        {!hasExpData ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: T.textMuted, backgroundColor: T.bgElevated, borderRadius: '10px', border: `1px dashed ${T.borderStrong}` }}>
            Belum ada data hasil tuning. Silakan klik <b>Mulai Hyperparameter Tuning &amp; Training</b>.
          </div>
        ) : (
          <div>
            {(() => {
              const bestLstmTrialByHorizon = {};
              const bestXgbTrialByHorizon = {};

              [1, 3, 7].forEach(h => {
                const lstmH = (expState.lstm_experiments || []).filter(r => Number(r.Horizon) === h && r.Val_RMSE != null);
                if (lstmH.length > 0) {
                  const minRow = lstmH.reduce((prev, curr) => (Number(curr.Val_RMSE) < Number(prev.Val_RMSE) ? curr : prev), lstmH[0]);
                  bestLstmTrialByHorizon[h] = minRow.Trial;
                }
                const xgbH = (expState.xgb_experiments || []).filter(r => Number(r.Horizon) === h && r.Val_RMSE != null);
                if (xgbH.length > 0) {
                  const minRow = xgbH.reduce((prev, curr) => (Number(curr.Val_RMSE) < Number(prev.Val_RMSE) ? curr : prev), xgbH[0]);
                  bestXgbTrialByHorizon[h] = minRow.Trial;
                }
              });

              const parseParamChips = (paramStr) => {
                if (!paramStr) return [];
                try {
                  const jsonStr = paramStr.replace(/'/g, '"');
                  const obj = JSON.parse(jsonStr);
                  return Object.entries(obj);
                } catch {
                  return [['Parameters', paramStr]];
                }
              };

              const filteredLstm = (expState.lstm_experiments || []).filter(row => {
                const matchH = trialHorizonFilter === 'all' || String(row.Horizon) === trialHorizonFilter;
                const isBest = bestLstmTrialByHorizon[Number(row.Horizon)] === row.Trial;
                return matchH && (!trialBestOnly || isBest);
              });

              const filteredXgb = (expState.xgb_experiments || []).filter(row => {
                const matchH = trialHorizonFilter === 'all' || String(row.Horizon) === trialHorizonFilter;
                const isBest = bestXgbTrialByHorizon[Number(row.Horizon)] === row.Trial;
                return matchH && (!trialBestOnly || isBest);
              });

              return (
                <>
                  {/* SUB-TAB 1: BEST PARAMETERS TERPILIH */}
                  {expSubTab === 'best' && (
                    <div style={{ borderRadius: '10px', overflowX: 'auto', border: `1px solid ${T.border}` }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ backgroundColor: T.tableHeaderBg, color: '#f8fafc', textAlign: 'left', borderBottom: `1px solid ${T.border}` }}>
                            <th style={{ padding: '13px 16px', width: '90px', textAlign: 'center', whiteSpace: 'nowrap' }}>Horizon</th>
                            <th style={{ padding: '13px 16px', width: '140px', whiteSpace: 'nowrap' }}>Algorithm</th>
                            <th style={{ padding: '13px 16px' }}>Konfigurasi Best Parameters Terpilih</th>
                            <th style={{ padding: '13px 16px', width: '125px', textAlign: 'center', whiteSpace: 'nowrap' }}>Trial Pemenang</th>
                            <th style={{ padding: '13px 16px', width: '215px', textAlign: 'right', whiteSpace: 'nowrap' }}>Validation RMSE Terbaik</th>
                          </tr>
                        </thead>
                        <tbody>
                          {expState.best_parameters.map((row, idx) => {
                            const isLstm = row.Algorithm === 'LSTM';
                            const winTrial = isLstm
                              ? bestLstmTrialByHorizon[Number(row.Horizon)]
                              : bestXgbTrialByHorizon[Number(row.Horizon)];
                            const totalCombos = isLstm ? 72 : 243;
                            const chips = parseParamChips(row.Parameters);

                            const sameHorizonRows = expState.best_parameters.filter(r => Number(r.Horizon) === Number(row.Horizon));
                            const minRmseInHorizon = Math.min(...sameHorizonRows.map(r => Number(r.Val_RMSE)));
                            const isHorizonOverallChampion = Number(row.Val_RMSE) === minRmseInHorizon;

                            return (
                              <tr
                                key={idx}
                                className="v60-row"
                                style={{
                                  backgroundColor: isHorizonOverallChampion ? T.championRowBg : (idx % 2 === 0 ? T.tableRowEven : T.tableRowOdd),
                                  borderBottom: `1px solid ${T.border}`
                                }}
                              >
                                <td style={{ padding: '13px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                  <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '999px', fontWeight: '700', fontSize: '12px', ...getHorizonBadgeStyle(row.Horizon) }}>
                                    H+{row.Horizon}
                                  </span>
                                </td>
                                <td style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>
                                  <ModelBadge name={row.Algorithm} T={T} />
                                </td>
                                <td style={{ padding: '13px 16px' }}>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                                    {chips.map(([k, v], cIdx) => (
                                      <div
                                        key={cIdx}
                                        style={{
                                          display: 'inline-flex', alignItems: 'center', borderRadius: '6px',
                                          overflow: 'hidden', border: `1px solid ${T.borderStrong}`, fontSize: '11.5px', whiteSpace: 'nowrap'
                                        }}
                                      >
                                        <span style={{ backgroundColor: T.bgSubtle, color: T.textMuted, padding: '3px 8px', fontWeight: '600' }}>
                                          {k}
                                        </span>
                                        <span className="v60-mono" style={{ backgroundColor: T.bgCard, color: T.textPrimary, padding: '3px 9px', fontWeight: '700' }}>
                                          {String(v)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </td>
                                <td style={{ padding: '13px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                  {winTrial ? (
                                    <span className="v60-mono" style={{
                                      display: 'inline-block', padding: '4px 10px', borderRadius: '6px',
                                      backgroundColor: T.amberSoft, color: T.amber, fontWeight: '700', fontSize: '12px', border: `1px solid ${T.amber}40`
                                    }}>
                                      #{winTrial} / {totalCombos}
                                    </span>
                                  ) : '-'}
                                </td>
                                <td style={{ padding: '13px 16px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                  <div className="v60-mono" style={{ fontWeight: '700', fontSize: '13.5px', color: T.emerald }}>
                                    Rp {Number(row.Val_RMSE).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </div>
                                  {isHorizonOverallChampion && (
                                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '4px', fontSize: '10.5px', fontWeight: '700', color: T.emerald, backgroundColor: T.emeraldSoft, padding: '2px 8px', borderRadius: '999px', border: `1px solid ${T.emerald}40` }}>
                                      <Award size={11} /> Best Overall H+{row.Horizon}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* SUB-TAB 2: RIWAYAT KOMBINASI LSTM */}
                  {expSubTab === 'lstm' && (
                    <div style={{ borderRadius: '10px', overflow: 'hidden', border: `1px solid ${T.border}` }}>
                      <div style={{ overflowX: 'auto', maxHeight: '500px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                          <thead>
                            <tr style={{ backgroundColor: T.tableHeaderBg, color: '#f8fafc', textAlign: 'center', position: 'sticky', top: 0, zIndex: 2, borderBottom: `1px solid ${T.border}` }}>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Horizon</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Kombinasi</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Status Parameter</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Units</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Dropout</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Learning Rate</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Batch Size</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Best Epoch</th>
                              <th style={{ padding: '11px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>Validation RMSE</th>
                              <th style={{ padding: '11px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>Val MAPE (%)</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Durasi</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredLstm.map((row, idx) => {
                              const isBest = bestLstmTrialByHorizon[Number(row.Horizon)] === row.Trial;
                              return (
                                <tr
                                  key={idx}
                                  className="v60-row"
                                  style={{
                                    backgroundColor: isBest ? T.bestRowBg : idx % 2 === 0 ? T.tableRowEven : T.tableRowOdd,
                                    borderBottom: isBest ? `2px solid ${T.amber}` : `1px solid ${T.border}`,
                                    borderLeft: isBest ? `4px solid ${T.amber}` : 'none',
                                    fontWeight: isBest ? '700' : 'normal',
                                    color: T.textPrimary
                                  }}
                                >
                                  <td style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '999px', fontWeight: '700', fontSize: '11px', ...getHorizonBadgeStyle(row.Horizon) }}>
                                      H+{row.Horizon}
                                    </span>
                                  </td>
                                  <td className="v60-mono" style={{ padding: '10px', textAlign: 'center', fontWeight: '700', color: T.textSecondary, whiteSpace: 'nowrap' }}>
                                    #{row.Trial} / 72
                                  </td>
                                  <td style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    {isBest ? (
                                      <span style={{
                                        display: 'inline-flex', alignItems: 'center', gap: '5px',
                                        backgroundColor: T.amber, color: '#fff', padding: '3px 10px',
                                        borderRadius: '999px', fontSize: '11px', fontWeight: '700'
                                      }}>
                                        <Award size={12} /> BEST PARAMETER (H+{row.Horizon})
                                      </span>
                                    ) : (
                                      <span style={{ display: 'inline-block', backgroundColor: T.bgSubtle, color: T.textMuted, padding: '3px 9px', borderRadius: '999px', fontSize: '11px', fontWeight: '600' }}>
                                        Kandidat Uji
                                      </span>
                                    )}
                                  </td>
                                  <td style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    <span className="v60-mono" style={{ backgroundColor: T.bgSubtle, color: T.textPrimary, padding: '2px 8px', borderRadius: '5px', border: `1px solid ${T.borderStrong}`, fontWeight: '700' }}>
                                      {row.Units}
                                    </span>
                                  </td>
                                  <td className="v60-mono" style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>{row.Dropout}</td>
                                  <td className="v60-mono" style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>{row.Learning_Rate}</td>
                                  <td className="v60-mono" style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>{row.Batch_Size}</td>
                                  <td style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    <span className="v60-mono" style={{ backgroundColor: T.accentSoft, color: T.accent, padding: '2px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: '700' }}>
                                      Epoch {row.Best_Epoch}/{row.Max_Epochs}
                                    </span>
                                  </td>
                                  <td className="v60-mono" style={{ padding: '10px 14px', textAlign: 'right', fontWeight: '700', color: isBest ? T.amber : T.textPrimary, whiteSpace: 'nowrap' }}>
                                    {row.Val_RMSE ? `Rp ${Number(row.Val_RMSE).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}
                                  </td>
                                  <td className="v60-mono" style={{ padding: '10px 12px', textAlign: 'right', color: isBest ? T.amber : T.textSecondary, fontWeight: isBest ? '700' : 'normal', whiteSpace: 'nowrap' }}>
                                    {row.Val_MAPE ? `${Number(row.Val_MAPE).toFixed(3)}%` : '-'}
                                  </td>
                                  <td className="v60-mono" style={{ padding: '10px', textAlign: 'center', color: T.textMuted, whiteSpace: 'nowrap' }}>
                                    {Number(row.Training_Time_Sec).toFixed(2)}s
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB 3: RIWAYAT KOMBINASI XGBOOST */}
                  {expSubTab === 'xgb' && (
                    <div style={{ borderRadius: '10px', overflow: 'hidden', border: `1px solid ${T.border}` }}>
                      <div style={{ overflowX: 'auto', maxHeight: '500px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                          <thead>
                            <tr style={{ backgroundColor: T.tableHeaderBg, color: '#f8fafc', textAlign: 'center', position: 'sticky', top: 0, zIndex: 2, borderBottom: `1px solid ${T.border}` }}>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Horizon</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Kombinasi</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Status Parameter</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>N_Estimators</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Learning Rate</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Max_Depth</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Subsample</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Colsample</th>
                              <th style={{ padding: '11px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>Validation RMSE</th>
                              <th style={{ padding: '11px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>Val MAPE (%)</th>
                              <th style={{ padding: '11px 10px', whiteSpace: 'nowrap' }}>Durasi</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredXgb.map((row, idx) => {
                              const isBest = bestXgbTrialByHorizon[Number(row.Horizon)] === row.Trial;
                              return (
                                <tr
                                  key={idx}
                                  className="v60-row"
                                  style={{
                                    backgroundColor: isBest ? T.bestRowBg : idx % 2 === 0 ? T.tableRowEven : T.tableRowOdd,
                                    borderBottom: isBest ? `2px solid ${T.amber}` : `1px solid ${T.border}`,
                                    borderLeft: isBest ? `4px solid ${T.amber}` : 'none',
                                    fontWeight: isBest ? '700' : 'normal',
                                    color: T.textPrimary
                                  }}
                                >
                                  <td style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '999px', fontWeight: '700', fontSize: '11px', ...getHorizonBadgeStyle(row.Horizon) }}>
                                      H+{row.Horizon}
                                    </span>
                                  </td>
                                  <td className="v60-mono" style={{ padding: '10px', textAlign: 'center', fontWeight: '700', color: T.textSecondary, whiteSpace: 'nowrap' }}>
                                    #{row.Trial} / 243
                                  </td>
                                  <td style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    {isBest ? (
                                      <span style={{
                                        display: 'inline-flex', alignItems: 'center', gap: '5px',
                                        backgroundColor: T.amber, color: '#fff', padding: '3px 10px',
                                        borderRadius: '999px', fontSize: '11px', fontWeight: '700'
                                      }}>
                                        <Award size={12} /> BEST PARAMETER (H+{row.Horizon})
                                      </span>
                                    ) : (
                                      <span style={{ display: 'inline-block', backgroundColor: T.bgSubtle, color: T.textMuted, padding: '3px 9px', borderRadius: '999px', fontSize: '11px', fontWeight: '600' }}>
                                        Kandidat Uji
                                      </span>
                                    )}
                                  </td>
                                  <td style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    <span className="v60-mono" style={{ backgroundColor: T.bgSubtle, color: T.textPrimary, padding: '2px 8px', borderRadius: '5px', border: `1px solid ${T.borderStrong}`, fontWeight: '700' }}>
                                      {row.N_Estimators}
                                    </span>
                                  </td>
                                  <td className="v60-mono" style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>{row.Learning_Rate}</td>
                                  <td className="v60-mono" style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>{row.Max_Depth}</td>
                                  <td className="v60-mono" style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>{row.Subsample}</td>
                                  <td className="v60-mono" style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>{row.Colsample_Bytree}</td>
                                  <td className="v60-mono" style={{ padding: '10px 14px', textAlign: 'right', fontWeight: '700', color: isBest ? T.amber : T.textPrimary, whiteSpace: 'nowrap' }}>
                                    {row.Val_RMSE ? `Rp ${Number(row.Val_RMSE).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}
                                  </td>
                                  <td className="v60-mono" style={{ padding: '10px 12px', textAlign: 'right', color: isBest ? T.amber : T.textSecondary, fontWeight: isBest ? '700' : 'normal', whiteSpace: 'nowrap' }}>
                                    {row.Val_MAPE ? `${Number(row.Val_MAPE).toFixed(3)}%` : '-'}
                                  </td>
                                  <td className="v60-mono" style={{ padding: '10px', textAlign: 'center', color: T.textMuted, whiteSpace: 'nowrap' }}>
                                    {Number(row.Training_Time_Sec).toFixed(2)}s
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}
      </div>
    );
  };

  const renderEvaluasiTab = () => {
    const availableResult = resultXGB || resultLSTM || resultHybrid;

    return (
      <div className="v60-panel" style={{ padding: '28px', backgroundColor: T.bgCard, border: `1px solid ${T.border}`, borderRadius: '16px', boxShadow: T.shadow }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '13px' }}>
            <IconBadge icon={<BarChart3 size={20} strokeWidth={2} />} color={COLORS.actual} size={42} radius={11} />
            <div>
              <h3 style={{ color: T.textPrimary, margin: '0 0 3px 0', fontSize: '18px', fontWeight: '700', letterSpacing: '-0.015em' }}>
                Model Evaluation &amp; Comparison (Out-of-Sample Testing)
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: T.textMuted }}>
                Perbandingan metrik RMSE, MAE, MAPE, dan kurva prediksi antar algoritma pada dataset testing yang diunggah.
              </p>
            </div>
          </div>
          {availableResult && (
            <button
              className="v60-btn"
              onClick={handleExportExcel}
              style={{
                display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px',
                backgroundColor: '#107c41', color: 'white', border: 'none', borderRadius: '9px',
                cursor: 'pointer', fontSize: '13.5px', fontWeight: '600', boxShadow: '0 2px 10px rgba(16,124,65,0.28)'
              }}
            >
              <FileSpreadsheet size={17} strokeWidth={2} /> Export Comparison to Excel
            </button>
          )}
        </div>

        {!availableResult ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: T.textMuted, backgroundColor: T.bgElevated, borderRadius: '14px', border: `1.5px dashed ${T.borderStrong}` }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
              <IconBadge icon={<Inbox size={26} strokeWidth={1.8} />} color={T.accent} size={56} radius={14} />
            </div>
            <h3 style={{ margin: '0 0 8px 0', color: T.textPrimary, fontSize: '17px' }}>No Evaluation Data Yet</h3>
            <p style={{ margin: 0, fontSize: '14px' }}>Please run a prediction on one of the algorithm tabs first to view the comprehensive comparison analysis.</p>
          </div>
        ) : (
          <div>
            {insightSummary}

            <SectionHeading
              icon={<Database size={15} strokeWidth={2} />}
              color={COLORS.actual}
              title="1. Research Dataset Proportion (Explicit Split)"
              T={T}
            />
            <div className="v60-grid-2" style={{ marginBottom: '32px' }}>
              <div className="v60-card" style={{ backgroundColor: T.bgElevated, padding: '20px', borderRadius: '12px', border: `1px solid ${T.border}`, borderLeft: `4px solid ${COLORS.actual}`, textAlign: 'center' }}>
                <span style={{ fontSize: '11.5px', color: COLORS.actual, display: 'block', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                  Training Data (Learning Base)
                </span>
                <strong className="v60-mono" style={{ fontSize: '24px', color: T.textPrimary }}>{availableResult.info_data.data_training_mentah} Rows</strong>
                <div style={{ fontSize: '12px', color: T.textMuted, marginTop: '4px' }}>({availableResult.info_data.sekuens_training} Fit Sequences)</div>
              </div>
              <div className="v60-card" style={{ backgroundColor: T.bgElevated, padding: '20px', borderRadius: '12px', border: `1px solid ${T.border}`, borderLeft: `4px solid ${COLORS.xgb}`, textAlign: 'center' }}>
                <span style={{ fontSize: '11.5px', color: COLORS.xgb, display: 'block', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                  Testing Data (Out-of-Sample Evaluation)
                </span>
                <strong className="v60-mono" style={{ fontSize: '24px', color: T.textPrimary }}>{availableResult.info_data.data_testing_mentah} Rows</strong>
                <div style={{ fontSize: '12px', color: T.textMuted, marginTop: '4px' }}>({availableResult.info_data.sekuens_testing} Test Sequences)</div>
              </div>
            </div>

            <SectionHeading
              icon={<LineChart size={15} strokeWidth={2} />}
              color={COLORS.lstm}
              title="2. Prediction vs. Actual Visualization (Testing Data)"
              T={T}
            />
            <div className="v60-card" style={{ marginBottom: '32px', padding: '22px', border: `1px solid ${T.border}`, borderRadius: '13px', backgroundColor: T.bgElevated }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
                <span style={{ fontSize: '14px', color: T.textSecondary, fontWeight: '600' }}>Target Horizon Review:</span>
                <select
                  value={evalHorizon}
                  onChange={(e) => setEvalHorizon(e.target.value)}
                  style={{
                    padding: '9px 16px', borderRadius: '9px', border: `1px solid ${T.borderStrong}`,
                    fontWeight: '700', fontSize: '13px', outline: 'none', cursor: 'pointer',
                    backgroundColor: T.bgCard, color: T.textPrimary
                  }}
                >
                  <option value="1">1 Day Ahead (H+1)</option>
                  <option value="3">3 Days Ahead (H+3)</option>
                  <option value="7">7 Days Ahead (H+7)</option>
                </select>
              </div>
              {getLineComparasiData(evalHorizon) ? (
                <div style={{ height: '370px', width: '100%' }}>
                  <Line data={getLineComparasiData(evalHorizon)} options={chartOptionsIDR} />
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: T.textMuted, fontStyle: 'italic', backgroundColor: T.bgCard, borderRadius: '9px', border: `1px dashed ${T.border}` }}>
                  Waiting for detailed evaluation data extraction.
                </div>
              )}
            </div>

            <SectionHeading
              icon={<Table2 size={15} strokeWidth={2} />}
              color={COLORS.hybrid}
              title="3. Tabel Perbandingan Hasil Evaluasi Testing (Semua Model)"
              T={T}
            />
            <div style={{ borderRadius: '11px', overflowX: 'auto', border: `1px solid ${T.border}`, marginBottom: '32px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: T.tableHeaderBg, color: '#f8fafc', textAlign: 'center', borderBottom: `1px solid ${T.border}` }}>
                    <th style={{ padding: '12px 14px', textAlign: 'left', whiteSpace: 'nowrap' }}>Algorithm Model</th>
                    <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Horizon</th>
                    <th style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>Data Testing</th>
                    <th style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>Testing RMSE (IDR)</th>
                    <th style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>Testing MAE (IDR)</th>
                    <th style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>Testing MAPE (%)</th>
                    <th style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>Proyeksi Harga</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: 'LSTM', res: resultLSTM, color: COLORS.lstm },
                    { name: 'XGBoost', res: resultXGB, color: COLORS.xgb },
                    { name: 'Hybrid (LSTM+XGB)', res: resultHybrid, color: COLORS.hybrid }
                  ].flatMap(m =>
                    m.res
                      ? ['1', '3', '7'].map(h => ({
                          model: m.name,
                          color: m.color,
                          horizon: h,
                          rows: m.res.info_data?.data_testing_mentah,
                          rmse: m.res.evaluasi[h]?.RMSE,
                          mae: m.res.evaluasi[h]?.MAE,
                          mape: m.res.evaluasi[h]?.MAPE,
                          future: m.res.hasil_prediksi[h]
                        }))
                      : []
                  ).map((row, idx) => (
                    <tr key={idx} className="v60-row" style={{ backgroundColor: idx % 2 === 0 ? T.tableRowEven : T.tableRowOdd, borderBottom: `1px solid ${T.border}` }}>
                      <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                        <ModelBadge name={row.model} T={T} />
                      </td>
                      <td style={{ padding: '11px 14px', textAlign: 'center', fontWeight: '700', whiteSpace: 'nowrap' }}>
                        <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11.5px', ...getHorizonBadgeStyle(row.horizon) }}>
                          H+{row.horizon}
                        </span>
                      </td>
                      <td style={{ padding: '11px 14px', textAlign: 'center', color: T.textSecondary, whiteSpace: 'nowrap' }}>{row.rows} Baris</td>
                      <td className="v60-mono" style={{ padding: '11px 14px', textAlign: 'right', fontWeight: '700', color: T.textPrimary, whiteSpace: 'nowrap' }}>
                        Rp {Number(row.rmse || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="v60-mono" style={{ padding: '11px 14px', textAlign: 'right', color: T.textSecondary, whiteSpace: 'nowrap' }}>
                        Rp {Number(row.mae || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="v60-mono" style={{ padding: '11px 14px', textAlign: 'right', fontWeight: '700', color: row.color, whiteSpace: 'nowrap' }}>
                        {Number(row.mape || 0).toFixed(3)}%
                      </td>
                      <td className="v60-mono" style={{ padding: '11px 14px', textAlign: 'right', fontWeight: '700', color: T.emerald, whiteSpace: 'nowrap' }}>
                        {formatIDR(row.future)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <SectionHeading
              icon={<BarChart3 size={15} strokeWidth={2} />}
              color={T.btc}
              title="4. Error Metrics Recapitulation (Visual Chart)"
              T={T}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div className="v60-grid-2">
                <div className="v60-card" style={{ height: '360px', backgroundColor: T.bgElevated, padding: '18px 20px 36px 20px', borderRadius: '13px', border: `1px solid ${T.border}` }}>
                  <h4 style={{ textAlign: 'center', margin: '0 0 10px 0', color: T.textPrimary, fontSize: '14px', fontWeight: '700' }}>RMSE (Root Mean Squared Error)</h4>
                  <Bar key={`rmse-${theme}`} data={getBarChartData('RMSE')} options={barChartOptionsPrice} plugins={[barLabelPluginPrice]} />
                </div>
                <div className="v60-card" style={{ height: '360px', backgroundColor: T.bgElevated, padding: '18px 20px 36px 20px', borderRadius: '13px', border: `1px solid ${T.border}` }}>
                  <h4 style={{ textAlign: 'center', margin: '0 0 10px 0', color: T.textPrimary, fontSize: '14px', fontWeight: '700' }}>MAE (Mean Absolute Error)</h4>
                  <Bar key={`mae-${theme}`} data={getBarChartData('MAE')} options={barChartOptionsPrice} plugins={[barLabelPluginPrice]} />
                </div>
              </div>
              <div className="v60-card" style={{ height: '330px', backgroundColor: T.bgElevated, padding: '18px 22px 36px 22px', borderRadius: '13px', border: `1px solid ${T.border}` }}>
                <h4 style={{ textAlign: 'center', margin: '0 0 10px 0', color: T.textPrimary, fontSize: '14px', fontWeight: '700' }}>MAPE (Mean Absolute Percentage Error)</h4>
                <Bar key={`mape-${theme}`} data={getBarChartData('MAPE')} options={barChartOptionsMAPE} plugins={[barLabelPluginMAPE]} />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const isTabDisabled = loadingXGB || loadingLSTM || loadingHybrid;

  const navItems = [
    { id: 'lstm', label: 'LSTM Prediction', icon: <BrainCircuit size={17} strokeWidth={2} />, color: COLORS.lstm },
    { id: 'xgboost', label: 'XGBoost Prediction', icon: <Trees size={17} strokeWidth={2} />, color: COLORS.xgb },
    { id: 'hybrid', label: 'Hybrid Prediction', icon: <Workflow size={17} strokeWidth={2} />, color: COLORS.hybrid },
    { id: 'evaluasi', label: 'Model Comparison', icon: <BarChart3 size={17} strokeWidth={2} />, color: COLORS.actual },
    { id: 'experiment', label: 'Step-by-Step Tuning', icon: <SlidersHorizontal size={17} strokeWidth={2} />, color: T.accent }
  ];

  return (
    <div
      style={{
        fontFamily: '"Plus Jakarta Sans", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        backgroundColor: T.bgPrimary,
        backgroundImage: T.bgAmbient,
        backgroundRepeat: 'no-repeat',
        color: T.textPrimary,
        minHeight: '100vh',
        padding: '28px 18px 40px 18px',
        transition: 'background-color 0.25s ease, color 0.25s ease'
      }}
    >
      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        .v60-mono { font-family: "JetBrains Mono", Consolas, "Courier New", monospace; font-variant-numeric: tabular-nums; }
        .v60-card { transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease, border-color 0.2s ease; }
        .v60-card:hover { transform: translateY(-2px); border-color: ${T.borderStrong} !important; }
        .v60-row { transition: background-color 0.15s ease; }
        .v60-row:hover { background-color: ${T.tableRowHover} !important; }
        .v60-nav-btn:hover { background-color: ${T.bgSubtle} !important; color: ${T.textPrimary} !important; }
        .v60-dropzone { transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease; }
        .v60-dropzone:hover { border-color: ${fileTest ? T.emerald : T.accent} !important; }
        .v60-btn, .v60-btn-primary { transition: all 0.2s ease; }
        .v60-btn:hover:not(:disabled), .v60-btn-primary:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.06); }
        .v60-btn:active:not(:disabled), .v60-btn-primary:active:not(:disabled) { transform: translateY(0px); }
        .v60-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
        .v60-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
        .v60-header-grid { display: grid; grid-template-columns: 1.45fr 1fr; gap: 18px; align-items: stretch; }
        .v60-kpi-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .v60-nav-bar { display: flex; gap: 8px; overflow-x: auto; padding: 6px; border-radius: 14px; margin-bottom: 18px; }
        @media (max-width: 960px) {
          .v60-header-grid { grid-template-columns: 1fr; }
          .v60-grid-3 { grid-template-columns: 1fr; }
        }
        @media (max-width: 680px) {
          .v60-grid-2, .v60-kpi-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div style={{ maxWidth: '1220px', margin: '0 auto' }}>
        {/* Header Section */}
        <header style={{ backgroundColor: T.bgCard, padding: '24px 28px', borderRadius: '18px', border: `1px solid ${T.border}`, boxShadow: T.shadow, marginBottom: '18px' }}>
          {/* Top Bar: Identity & Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', paddingBottom: '20px', marginBottom: '20px', borderBottom: `1px solid ${T.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <BitcoinLogo size={48} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h1 style={{ margin: 0, fontSize: '20.5px', fontWeight: '800', color: T.textPrimary, letterSpacing: '-0.025em' }}>
                    Bitcoin Time-Series Analysis Dashboard
                  </h1>
                  <span
                    className="v60-mono"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '3px 10px',
                      borderRadius: '999px',
                      backgroundColor: T.btcSoft,
                      color: T.btc,
                      border: `1px solid ${T.btc}40`
                    }}
                  >
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: T.btc }} />
                    BTC/IDR • QUANT DSS
                  </span>
                </div>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: T.textMuted, fontWeight: '500' }}>
                  Sapar Hidayat. S (<span className="v60-mono">2201020003</span>) • Direct Multi-Horizon Forecasting System (LSTM, XGBoost &amp; Stacking Hybrid)
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {(resultXGB || resultLSTM || resultHybrid || fileTest) && (
                <button
                  className="v60-btn"
                  onClick={handleReset}
                  style={{
                    padding: '9px 14px', backgroundColor: T.dangerSoft, color: T.danger,
                    border: `1px solid ${T.danger}40`, borderRadius: '10px', cursor: 'pointer',
                    fontWeight: '700', fontSize: '12.5px', display: 'inline-flex', alignItems: 'center', gap: '6px'
                  }}
                >
                  <RotateCcw size={14} strokeWidth={2} /> Reset Session
                </button>
              )}

              <button
                className="v60-btn"
                onClick={toggleTheme}
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  padding: '9px 15px', borderRadius: '10px',
                  backgroundColor: T.bgElevated, color: T.textPrimary,
                  border: `1px solid ${T.borderStrong}`, cursor: 'pointer',
                  fontSize: '12.5px', fontWeight: '700'
                }}
              >
                {theme === 'dark' ? (
                  <>
                    <Sun size={15} strokeWidth={2} color="#fbbf24" /> Light Mode
                  </>
                ) : (
                  <>
                    <Moon size={15} strokeWidth={2} color="#2563eb" /> Dark Mode
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Bottom Bar: 4 Metric Cards & Single Testing CSV Dropzone */}
          <div className="v60-header-grid" style={{ opacity: isTabDisabled ? 0.6 : 1, transition: 'opacity 0.25s' }}>
            {/* Kiri: 4 Kartu Info Penting Sistem */}
            <div className="v60-kpi-grid">
              <div className="v60-card" style={{ backgroundColor: T.bgElevated, padding: '14px 16px', borderRadius: '12px', border: `1px solid ${T.border}`, borderLeft: `3.5px solid ${T.accent}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: T.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <IconBadge icon={<Database size={13} strokeWidth={2} />} color={T.accent} size={24} radius={6} />
                  <span>Dataset Training &amp; Validasi</span>
                </div>
                <div className="v60-mono" style={{ fontSize: '15px', fontWeight: '700', color: T.textPrimary, marginTop: '7px' }}>2,192 Baris (2020–2025)</div>
                <div style={{ fontSize: '11.5px', color: T.textMuted, marginTop: '2px' }}>1,827 Sub-Train • 365 Validasi (2025)</div>
              </div>

              <div className="v60-card" style={{ backgroundColor: T.bgElevated, padding: '14px 16px', borderRadius: '12px', border: `1px solid ${T.border}`, borderLeft: `3.5px solid ${T.emerald}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: T.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <IconBadge icon={<Cpu size={13} strokeWidth={2} />} color={T.emerald} size={24} radius={6} />
                  <span>Total Kombinasi Tuning</span>
                </div>
                <div className="v60-mono" style={{ fontSize: '15px', fontWeight: '700', color: T.emerald, marginTop: '7px' }}>
                  {(expState.xgb_experiments?.length || 729) + (expState.lstm_experiments?.length || 216)} Trial (Grid Search)
                </div>
                <div style={{ fontSize: '11.5px', color: T.textMuted, marginTop: '2px' }}>
                  XGBoost: {expState.xgb_experiments?.length || 729} • LSTM: {expState.lstm_experiments?.length || 216} Trial
                </div>
              </div>

              <div className="v60-card" style={{ backgroundColor: T.bgElevated, padding: '14px 16px', borderRadius: '12px', border: `1px solid ${T.border}`, borderLeft: `3.5px solid ${T.purple}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: T.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <IconBadge icon={<Layers size={13} strokeWidth={2} />} color={T.purple} size={24} radius={6} />
                  <span>Konfigurasi Window &amp; Horizon</span>
                </div>
                <div className="v60-mono" style={{ fontSize: '15px', fontWeight: '700', color: T.textPrimary, marginTop: '7px' }}>Window 30 • H+1, H+3, H+7</div>
                <div style={{ fontSize: '11.5px', color: T.textMuted, marginTop: '2px' }}>Direct Multi-Horizon • Seed 42</div>
              </div>

              <div className="v60-card" style={{ backgroundColor: T.bgElevated, padding: '14px 16px', borderRadius: '12px', border: `1px solid ${T.border}`, borderLeft: `3.5px solid ${T.amber}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: T.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <IconBadge icon={<Activity size={13} strokeWidth={2} />} color={T.amber} size={24} radius={6} />
                  <span>Status Model &amp; Data Uji</span>
                </div>
                <div className="v60-mono" style={{ fontSize: '15px', fontWeight: '700', color: T.amber, marginTop: '7px' }}>
                  {(resultXGB || resultLSTM || resultHybrid)
                    ? `${(resultXGB || resultLSTM || resultHybrid).info_data.data_testing_mentah} Baris Data Uji`
                    : 'Model Siap di models/'}
                </div>
                <div style={{ fontSize: '11.5px', color: T.textMuted, marginTop: '2px' }}>
                  {(resultXGB || resultLSTM || resultHybrid)
                    ? `${(resultXGB || resultLSTM || resultHybrid).info_data.sekuens_testing} Sekuens Evaluasi Aktif`
                    : 'Pre-trained & Verified'}
                </div>
              </div>
            </div>

            {/* Kanan: Kotak Dropzone Upload Data Testing CSV */}
            <label
              htmlFor="input-test"
              className="v60-dropzone"
              onDragOver={(e) => {
                e.preventDefault();
                if (!isTabDisabled) setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDropTestFile}
              style={{
                backgroundColor: isDragging ? T.accentSoft : T.bgElevated,
                padding: '18px 20px',
                borderRadius: '13px',
                border: `1.5px dashed ${isDragging ? T.accent : fileTest ? T.emerald : T.borderStrong}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
                cursor: isTabDisabled ? 'not-allowed' : 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <IconBadge
                    icon={fileTest ? <FileCheck2 size={18} strokeWidth={2} /> : <UploadCloud size={18} strokeWidth={2} />}
                    color={fileTest ? T.emerald : T.accent}
                    size={36}
                    radius={10}
                  />
                  <div>
                    <div style={{ fontWeight: '700', color: T.textPrimary, fontSize: '13.5px' }}>
                      Upload Data Testing CSV
                    </div>
                    <div style={{ fontSize: '11.5px', color: T.textMuted, marginTop: '2px' }}>
                      Evaluasi out-of-sample pada model di <span className="v60-mono" style={{ color: T.textSecondary }}>models/</span>
                    </div>
                  </div>
                </div>
                {fileTest && (
                  <span
                    className="v60-mono"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      fontSize: '11px',
                      padding: '3px 9px',
                      borderRadius: '999px',
                      backgroundColor: T.emeraldSoft,
                      color: T.emerald,
                      border: `1px solid ${T.emerald}40`,
                      fontWeight: '700'
                    }}
                  >
                    <CheckCircle2 size={12} strokeWidth={2.2} /> READY
                  </span>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '9px 12px',
                  backgroundColor: T.bgInput,
                  borderRadius: '9px',
                  border: `1px solid ${T.border}`
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  {fileTest ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="v60-mono" style={{ fontSize: '12.5px', fontWeight: '600', color: T.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {fileTest.name}
                      </span>
                      <span className="v60-mono" style={{ fontSize: '11px', color: T.textMuted }}>
                        ({(fileTest.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                  ) : (
                    <span style={{ fontSize: '12.5px', color: T.textMuted }}>
                      Drag &amp; drop file .csv di sini atau klik untuk memilih...
                    </span>
                  )}
                </div>
                <span
                  style={{
                    padding: '5px 12px',
                    borderRadius: '7px',
                    backgroundColor: fileTest ? T.emeraldSoft : T.accentSoft,
                    color: fileTest ? T.emerald : T.accent,
                    fontSize: '12px',
                    fontWeight: '700',
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}
                >
                  {fileTest ? 'Ganti File' : 'Pilih File CSV'}
                </span>
              </div>

              <input
                id="input-test"
                type="file"
                accept=".csv"
                onChange={handleFileTestChange}
                disabled={isTabDisabled}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </header>

        {/* Navigasi Tab (Segmented Pill Bar) */}
        <nav
          className="v60-nav-bar"
          style={{
            backgroundColor: T.bgCard,
            border: `1px solid ${T.border}`,
            boxShadow: T.shadow,
            opacity: isTabDisabled ? 0.6 : 1,
            pointerEvents: isTabDisabled ? 'none' : 'auto'
          }}
        >
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                className={isActive ? '' : 'v60-nav-btn'}
                onClick={() => setActiveTab(item.id)}
                style={{
                  flex: '1 1 auto',
                  minWidth: '170px',
                  padding: '12px 16px',
                  backgroundColor: isActive ? `${item.color}${theme === 'dark' ? '1f' : '14'}` : 'transparent',
                  color: isActive ? item.color : T.textMuted,
                  border: isActive ? `1px solid ${item.color}55` : '1px solid transparent',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontWeight: '700',
                  fontSize: '13.5px',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '8px',
                  whiteSpace: 'nowrap',
                  boxShadow: isActive ? `0 3px 12px -3px ${item.color}30` : 'none'
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Konten Tab */}
        <main>
          {activeTab === 'lstm' && renderTabContent('lstm', resultLSTM, loadingLSTM, errorLSTM, COLORS.lstm, 'LSTM', 'Sequential 2-Layer (Max 30 Epochs, Patience 3)')}
          {activeTab === 'xgboost' && renderTabContent('xgboost', resultXGB, loadingXGB, errorXGB, COLORS.xgb, 'XGBoost', 'XGBRegressor (Exhaustive Grid Search Tuned)')}
          {activeTab === 'hybrid' && renderTabContent('hybrid', resultHybrid, loadingHybrid, errorHybrid, COLORS.hybrid, 'Hybrid (LSTM + XGBoost)', 'Sequential Stacking (3-Fold Out-of-Fold)')}
          {activeTab === 'evaluasi' && renderEvaluasiTab()}
          {activeTab === 'experiment' && renderExperimentTab()}
        </main>

        {/* Footer */}
        <footer
          style={{
            marginTop: '24px',
            paddingTop: '14px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '9px',
            color: T.textMuted,
            fontSize: '12px',
            fontWeight: '500'
          }}
        >
          <BitcoinLogo size={18} />
          <span>Bitcoin Time-Series Analysis Dashboard • Direct Multi-Horizon DSS (LSTM, XGBoost &amp; Stacking Hybrid)</span>
        </footer>
      </div>
    </div>
  );
}

export default App;
