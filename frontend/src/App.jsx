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
  Upload, 
  BrainCircuit, 
  TrendingUp, 
  Target, 
  Bot, 
  BarChart3, 
  RotateCcw, 
  AlertTriangle, 
  LineChart, 
  Inbox, 
  CalendarCheck,
  FileSpreadsheet,
  Sliders,
  Play,
  CheckCircle2,
  Terminal,
  Award,
  Filter
} from 'lucide-react';
import * as XLSX from 'xlsx';


ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler, zoomPlugin);

const COLORS = {
  actual: '#2980b9',
  actualBg: 'rgba(41, 128, 185, 0.1)',
  xgb: '#e74c3c',
  xgbBg: 'rgba(231, 76, 60, 0.8)',
  lstm: '#27ae60',
  lstmBg: 'rgba(39, 174, 96, 0.8)',
  hybrid: '#8e44ad',
  hybridBg: 'rgba(142, 68, 173, 0.8)'
};

function App() {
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

  // State untuk Eksperimen Tuning & Training Realtime (Tanpa Testing/Comparison)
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

  const handleFileTestChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
      alert('Access Denied: Please upload the Testing dataset in .csv format!');
      e.target.value = '';
      setFileTest(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      alert('File is too large! Maximum allowed is 5MB.');
      e.target.value = '';
      setFileTest(null);
      return;
    }

    setFileTest(selectedFile);
    resetErrors();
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
    if(window.confirm('Are you sure you want to clear all analysis results and uploaded files?')) {
      setFileTest(null);
      
      const elTest = document.getElementById('input-test');
      if (elTest) elTest.value = "";

      setResultXGB(null);
      setResultLSTM(null);
      setResultHybrid(null);
      setActiveTab('lstm');
    }
  };

  const handleExportTuningExcel = () => {
    const wb = XLSX.utils.book_new();

    // 1. Dataset_Info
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

    // 2. Best_Parameters
    if (expState.best_parameters && expState.best_parameters.length > 0) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(expState.best_parameters), 'Best_Parameters');
    }

    // 3. LSTM_Experiments
    if (expState.lstm_experiments && expState.lstm_experiments.length > 0) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(expState.lstm_experiments), 'LSTM_Experiments');
    }

    // 4. XGBoost_Experiments
    if (expState.xgb_experiments && expState.xgb_experiments.length > 0) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(expState.xgb_experiments), 'XGBoost_Experiments');
    }

    XLSX.writeFile(wb, "Hasil_Hyperparameter_Tuning.xlsx");
  };

  const handleExportSingleModelExcel = (modelName, resultData) => {
    if (!resultData) return;
    const wb = XLSX.utils.book_new();
    const rowCount = resultData.info_data?.data_testing_mentah || 0;
    const fileNameClean = fileTest ? fileTest.name.replace('.csv', '') : `${rowCount}_Rows`;

    // 1. Info & Evaluation Metrics Model Ini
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

    // 2. Detail Prediksi vs Aktual per Horizon (H+1, H+3, H+7)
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

    // 1. Info Dataset Testing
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
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(infoSheet), "1. Info_Data_Testing");
    }

    // 2. Evaluation Metrics dari Data Testing yang diupload user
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
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(metricsData), "2. Evaluation_Metrics");
    }

    // 3. Future Projections
    if (availableResult) {
      const forecastData = [];
      availableResult.grafik.future_dates.forEach((date, index) => {
        let row = {
          'Horizon': `H+${[1, 3, 7][index]}`,
          'Forecast Date': date
        };
        if (resultXGB) row['XGBoost Prediction (IDR)'] = resultXGB.grafik.future_prices[index];
        if (resultLSTM) row['LSTM Prediction (IDR)'] = resultLSTM.grafik.future_prices[index];
        if (resultHybrid) row['Hybrid Prediction (IDR)'] = resultHybrid.grafik.future_prices[index];
        forecastData.push(row);
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(forecastData), "3. Future_Projections");

      // 4. Detail Testing per Horizon
      ['1', '3', '7'].forEach(h => {
        const actuals = availableResult.evaluasi[h]?.evaluasi_detail?.actual;
        if (actuals) {
          const testingData = [];
          actuals.forEach((actualVal, index) => {
            let row = {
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

  // Standard Line Chart Options
  const chartOptionsIDR = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    elements: { line: { tension: 0.2 } },
    plugins: {
      decimation: { enabled: true, algorithm: 'lttb' },
      zoom: {
        pan: { enabled: false, mode: 'x' }, 
        zoom: { wheel: { enabled: false }, pinch: { enabled: false }, mode: 'x' }
      },
      tooltip: {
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
  };

  // Bar Chart Options for RMSE & MAE (Displays IDR)
  // Bar Chart Options for RMSE & MAE (Displays IDR)
  const barChartOptionsPrice = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: { bottom: 15 } // Memberikan ruang ekstra di bagian bawah grafik
    },
    scales: {
      x: {
        ticks: {
          padding: 8, // Mendorong teks menjauhi garis horizontal
          font: { size: 12 }
        },
        grid: { 
          display: false // Menghilangkan garis vertikal agar grafik lebih bersih
        }
      },
      y: {
        ticks: {
          callback: function(value) {
            return 'IDR ' + new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value);
          }
        },
        title: {
          display: true,
          text: 'Error Value (IDR)'
        }
      }
    },
    plugins: {
      tooltip: {
        callbacks: {
          label: function(context) {
            return context.dataset.label + ': IDR ' + new Intl.NumberFormat('en-US').format(context.raw);
          }
        }
      }
    }
  };

  // Bar Chart Options for MAPE (Displays % and Max 10)
  const barChartOptionsMAPE = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: { bottom: 15 } // Memberikan ruang ekstra di bagian bawah grafik
    },
    scales: {
      x: {
        ticks: {
          padding: 8, // Mendorong teks menjauhi garis horizontal
          font: { size: 12 }
        },
        grid: { 
          display: false // Menghilangkan garis vertikal agar grafik lebih bersih
        }
      },
      y: {
        min: 0,
        max: 10,
        ticks: {
          stepSize: 2,
          callback: function(value) {
            return value + '%';
          }
        },
        title: {
          display: true,
          text: 'Error Percentage (%)'
        }
      }
    },
    plugins: {
      tooltip: {
        callbacks: {
          label: function(context) {
            return context.dataset.label + ': ' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(context.raw) + '%';
          }
        }
      }
    }
  };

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
        { label: 'Actual Historical Price', data: dataHistorical, borderColor: COLORS.actual, backgroundColor: COLORS.actualBg, borderWidth: 2, fill: true },
        { label: 'Forecast Projection', data: dataPredicted, borderColor: colorConfig, borderDash: [5, 5], borderWidth: 2, pointBackgroundColor: colorConfig, pointRadius: 5 }
      ]
    };
  };

  const getBarChartData = (metric) => {
    return {
      labels: ['1 Day Ahead', '3 Days Ahead', '7 Days Ahead'],
      datasets: [
        { label: `XGBoost`, data: resultXGB ? [resultXGB.evaluasi['1'][metric], resultXGB.evaluasi['3'][metric], resultXGB.evaluasi['7'][metric]] : [0, 0, 0], backgroundColor: COLORS.xgbBg, borderRadius: 4 },
        { label: `LSTM`, data: resultLSTM ? [resultLSTM.evaluasi['1'][metric], resultLSTM.evaluasi['3'][metric], resultLSTM.evaluasi['7'][metric]] : [0, 0, 0], backgroundColor: COLORS.lstmBg, borderRadius: 4 },
        { label: `Hybrid (LSTM+XGB)`, data: resultHybrid ? [resultHybrid.evaluasi['1'][metric], resultHybrid.evaluasi['3'][metric], resultHybrid.evaluasi['7'][metric]] : [0, 0, 0], backgroundColor: COLORS.hybridBg, borderRadius: 4 }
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
    const datasets = [{ label: 'Actual Price (Testing Set)', data: actualData, borderColor: COLORS.actual, backgroundColor: COLORS.actualBg, borderWidth: 2, fill: true, pointRadius: 0, pointHoverRadius: 5 }];

    if (hasDetailXGB) datasets.push({ label: 'XGBoost Prediction', data: resultXGB.evaluasi[horizon].evaluasi_detail.predicted, borderColor: COLORS.xgb, borderDash: [4, 4], borderWidth: 2, pointRadius: 0, pointHoverRadius: 5 });
    if (hasDetailLSTM) datasets.push({ label: 'LSTM Prediction', data: resultLSTM.evaluasi[horizon].evaluasi_detail.predicted, borderColor: COLORS.lstm, borderDash: [4, 4], borderWidth: 2, pointRadius: 0, pointHoverRadius: 5 });
    if (hasDetailHybrid) datasets.push({ label: 'Hybrid Prediction (LSTM+XGB)', data: resultHybrid.evaluasi[horizon].evaluasi_detail.predicted, borderColor: COLORS.hybrid, borderDash: [4, 4], borderWidth: 2, pointRadius: 0, pointHoverRadius: 5 });

    return { labels, datasets };
  };

  const insightSummary = useMemo(() => {
    if (!resultXGB && !resultLSTM && !resultHybrid) return null;

    let mapeXGB = Infinity, mapeLSTM = Infinity, mapeHybrid = Infinity;

    if (resultXGB) mapeXGB = (resultXGB.evaluasi['1'].MAPE + resultXGB.evaluasi['3'].MAPE + resultXGB.evaluasi['7'].MAPE) / 3;
    if (resultLSTM) mapeLSTM = (resultLSTM.evaluasi['1'].MAPE + resultLSTM.evaluasi['3'].MAPE + resultLSTM.evaluasi['7'].MAPE) / 3;
    if (resultHybrid) mapeHybrid = (resultHybrid.evaluasi['1'].MAPE + resultHybrid.evaluasi['3'].MAPE + resultHybrid.evaluasi['7'].MAPE) / 3;

    const minMape = Math.min(mapeXGB, mapeLSTM, mapeHybrid);
    let winner = ''; let winnerColor = '';

    if (minMape === mapeHybrid) { winner = 'Hybrid (LSTM+XGB)'; winnerColor = COLORS.hybrid; }
    else if (minMape === mapeLSTM) { winner = 'LSTM'; winnerColor = COLORS.lstm; }
    else if (minMape === mapeXGB) { winner = 'XGBoost'; winnerColor = COLORS.xgb; }

    const formatNumber = (num) => num === Infinity ? '-' : new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(num);

    return (
      <div className="card-hover" style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
        <div style={{ flex: 1, padding: '20px', backgroundColor: '#fff', borderLeft: `6px solid ${winnerColor}`, borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h4 style={{ margin: '0 0 5px 0', color: '#555', fontSize: '14px', textTransform: 'uppercase' }}>Accuracy Champion (Best Model)</h4>
          <strong style={{ fontSize: '28px', color: winnerColor }}>{winner}</strong>
        </div>
        <div style={{ flex: 1, padding: '20px', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #eee', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#555', fontSize: '14px' }}>Average Error (MAPE)</h4>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ color: COLORS.xgb, fontWeight: 'bold' }}>XGBoost:</span>
            <span style={{ fontWeight: 'bold' }}>{resultXGB ? `${formatNumber(mapeXGB)}%` : 'Not trained yet'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ color: COLORS.lstm, fontWeight: 'bold' }}>LSTM:</span>
            <span style={{ fontWeight: 'bold' }}>{resultLSTM ? `${formatNumber(mapeLSTM)}%` : 'Not trained yet'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: COLORS.hybrid, fontWeight: 'bold' }}>Hybrid:</span>
            <span style={{ fontWeight: 'bold' }}>{resultHybrid ? `${formatNumber(mapeHybrid)}%` : 'Not trained yet'}</span>
          </div>
        </div>
      </div>
    );
  }, [resultXGB, resultLSTM, resultHybrid]);

  const renderTabContent = (algo, result, loading, error, colorBtn, title, description) => (
    <div style={{ padding: '30px', backgroundColor: 'white', border: '1px solid #ddd', borderTop: 'none', borderBottomLeftRadius: '12px', borderBottomRightRadius: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ color: '#333', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          {algo === 'xgboost' && <Target size={24} color={colorBtn} />}
          {algo === 'lstm' && <BrainCircuit size={24} color={colorBtn} />}
          {algo === 'hybrid' && <Bot size={24} color={colorBtn} />}
          {title} Prediction Engine
        </h3>
        <span style={{ fontSize: '12px', padding: '5px 10px', backgroundColor: '#f0f2f5', borderRadius: '20px', color: '#666', fontWeight: 'bold' }}>{description}</span>
      </div>

      {error && (
        <div style={{ backgroundColor: '#f8d7da', color: '#842029', padding: '15px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: 'bold', border: '1px solid #f5c2c7' }}>
          <AlertTriangle size={20} /> {error}
        </div>
      )}

      <button onClick={() => handlePredict(algo)} disabled={loading} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', width: '100%', padding: '16px', backgroundColor: loading ? '#6c757d' : colorBtn, color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '16px', cursor: loading ? 'wait' : 'pointer', transition: 'all 0.3s', marginBottom: '30px', boxShadow: loading ? 'none' : `0 4px 10px ${colorBtn}40` }}>
        {loading ? (
          <>
            <span style={{ width: '20px', height: '20px', border: '3px solid rgba(255,255,255,0.3)', borderTop: '3px solid white', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }} />
            Processing Analytical Model...
          </>
        ) : (
          <>
            <TrendingUp size={20} /> Run {title} Prediction
          </>
        )}
      </button>

      {result && (
        <div className="card-hover" style={{ border: '1px solid #e2e8f0', padding: '25px', borderRadius: '12px', backgroundColor: '#fafbfc' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h4 style={{ color: '#333', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <LineChart size={20} color={colorBtn} /> Hasil Evaluasi Testing &amp; Proyeksi Harga ({result.info_data?.data_testing_mentah} Baris Data Uji)
            </h4>
            <button
              onClick={() => handleExportSingleModelExcel(title, result)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '10px 18px',
                backgroundColor: '#107c41', color: 'white', border: 'none', borderRadius: '8px',
                cursor: 'pointer', fontSize: '13.5px', fontWeight: 'bold', boxShadow: '0 2px 6px rgba(16,124,65,0.35)'
              }}
            >
              <FileSpreadsheet size={17} /> Download Hasil Testing {title} (Excel)
            </button>
          </div>

          {/* Tabel Ringkasan Metrik Evaluasi Testing (RMSE, MAE, MAPE) */}
          <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid #e2e8f0', marginBottom: '25px', backgroundColor: '#fff' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: colorBtn, color: 'white', textAlign: 'center' }}>
                  <th style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>Horizon Prediksi</th>
                  <th style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>Jumlah Data Testing</th>
                  <th style={{ padding: '11px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>Testing RMSE (IDR)</th>
                  <th style={{ padding: '11px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>Testing MAE (IDR)</th>
                  <th style={{ padding: '11px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>Testing MAPE (%)</th>
                  <th style={{ padding: '11px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>Proyeksi Harga Ke Depan</th>
                </tr>
              </thead>
              <tbody>
                {[1, 3, 7].map((hari, idx) => {
                  const ev = result.evaluasi[String(hari)];
                  return (
                    <tr key={hari} style={{ backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '11px 14px', textAlign: 'center', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                        <span style={{
                          padding: '3px 10px', borderRadius: '12px', fontSize: '12px',
                          backgroundColor: hari === 1 ? '#dbeafe' : hari === 3 ? '#fef3c7' : '#fae8ff',
                          color: hari === 1 ? '#1d4ed8' : hari === 3 ? '#b45309' : '#86198f'
                        }}>
                          H+{hari} ({hari} Hari)
                        </span>
                      </td>
                      <td style={{ padding: '11px 14px', textAlign: 'center', color: '#475569', whiteSpace: 'nowrap' }}>
                        {result.info_data?.data_testing_mentah} Baris ({ev?.evaluasi_detail?.actual?.length || result.info_data?.sekuens_testing} Sekuens)
                      </td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontWeight: 'bold', fontFamily: 'Consolas, monospace', color: '#0f172a', whiteSpace: 'nowrap' }}>
                        Rp {Number(ev?.RMSE || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontFamily: 'Consolas, monospace', color: '#334155', whiteSpace: 'nowrap' }}>
                        Rp {Number(ev?.MAE || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontWeight: 'bold', fontFamily: 'Consolas, monospace', color: colorBtn, whiteSpace: 'nowrap' }}>
                        {Number(ev?.MAPE || 0).toFixed(3)}%
                      </td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontWeight: 'bold', fontFamily: 'Consolas, monospace', color: '#15803d', whiteSpace: 'nowrap' }}>
                        {formatIDR(result.hasil_prediksi[hari])}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', gap: '15px', marginBottom: '25px' }}>
            {[1, 3, 7].map(hari => (
              <div key={hari} style={{ flex: 1, backgroundColor: '#fff', padding: '18px', borderRadius: '10px', textAlign: 'center', border: '1px solid #e9ecef', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase' }}>Proyeksi {hari} Hari Ke Depan (H+{hari})</div>
                <div style={{ fontSize: '20px', color: colorBtn, fontWeight: 'bold' }}>{formatIDR(result.hasil_prediksi[hari])}</div>
              </div>
            ))}
          </div>
          <div style={{ height: '400px', width: '100%', padding: '15px', backgroundColor: '#fff', border: '1px solid #eee', borderRadius: '10px' }}>
            <Line data={getChartData(result, colorBtn)} options={chartOptionsIDR} />
          </div>
          <p style={{ textAlign: 'center', fontSize: '12px', color: '#999', marginTop: '15px' }}>
            *The chart connects the historical data of the last month with future projections.
          </p>
        </div>
      )}
    </div>
  );
  
  const renderExperimentTab = () => {
    const hasExpData = (expState.xgb_experiments?.length > 0) || (expState.lstm_experiments?.length > 0) || (expState.best_parameters?.length > 0);

    return (
      <div style={{ padding: '30px', backgroundColor: 'white', border: '1px solid #ddd', borderTop: 'none', borderBottomLeftRadius: '12px', borderBottomRightRadius: '12px' }}>
        {/* Header & Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <h3 style={{ color: '#333', margin: '0 0 5px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sliders size={24} color="#0d6efd" /> Full Exhaustive Combination Tuning &amp; Model Training
            </h3>
            <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>
              Mencari parameter terbaik pada Data Training (2020–2024 Train, 2025 Validation) lalu melatih model final (100% Data 2020–2025) dan menyimpannya ke folder <b>models/</b> (Tanpa menyentuh Data Testing).
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => {
                if (expState.status === 'completed' && !window.confirm('Model terlatih & hasil tuning sudah tersimpan di folder models/. Apakah Anda yakin ingin menjalankan proses tuning ulang dari awal?')) {
                  return;
                }
                handleStartExperiment();
              }}
              disabled={expState.is_running}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 22px',
                backgroundColor: expState.is_running ? '#6c757d' : expState.status === 'completed' ? '#198754' : '#0d6efd', color: 'white',
                border: 'none', borderRadius: '8px', cursor: expState.is_running ? 'wait' : 'pointer',
                fontSize: '15px', fontWeight: 'bold', boxShadow: '0 4px 10px rgba(13,110,253,0.3)'
              }}
            >
              {expState.is_running ? (
                <>
                  <span style={{ width: '16px', height: '16px', border: '3px solid rgba(255,255,255,0.3)', borderTop: '3px solid white', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }} />
                  Tuning &amp; Training Sedang Berjalan...
                </>
              ) : expState.status === 'completed' ? (
                <>
                  <CheckCircle2 size={18} /> Model Tersimpan di models/ (Klik untuk Tuning Ulang)
                </>
              ) : (
                <>
                  <Play size={18} /> Mulai Hyperparameter Tuning &amp; Training
                </>
              )}
            </button>

            <button
              onClick={handleExportTuningExcel}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px', padding: '12px 18px',
                backgroundColor: '#107c41', color: 'white', border: 'none', borderRadius: '8px',
                cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', boxShadow: '0 2px 6px rgba(16,124,65,0.4)'
              }}
            >
              <FileSpreadsheet size={18} /> Export Log Tuning (Excel)
            </button>
          </div>
        </div>

        {/* Spesifikasi Kandidat Parameter */}
        <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '300px', backgroundColor: '#f8f9fa', padding: '15px 20px', borderRadius: '10px', border: '1px solid #e9ecef' }}>
            <h4 style={{ margin: '0 0 10px 0', color: COLORS.lstm, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BrainCircuit size={16} /> Ruang Kandidat Hyperparameter LSTM (72 Kombinasi / Horizon)
            </h4>
            <div style={{ fontSize: '12px', color: '#444', lineHeight: '1.7', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' }}>
              <div><b>Arsitektur:</b> Sequential (2 Layer LSTM)</div>
              <div><b>Kandidat Units:</b> [32, 50, 64, 128]</div>
              <div><b>Kandidat Dropout:</b> [0.1, 0.2, 0.3]</div>
              <div><b>Kandidat Learning Rate:</b> [0.01, 0.001, 0.0005]</div>
              <div><b>Kandidat Batch Size:</b> [16, 32]</div>
              <div><b>Early Stopping:</b> val_loss (Patience 3, Max 30 Epoch)</div>
            </div>
          </div>

          <div style={{ flex: 1, minWidth: '300px', backgroundColor: '#f8f9fa', padding: '15px 20px', borderRadius: '10px', border: '1px solid #e9ecef' }}>
            <h4 style={{ margin: '0 0 10px 0', color: COLORS.xgb, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Target size={16} /> Ruang Kandidat Hyperparameter XGBoost (243 Kombinasi / Horizon)
            </h4>
            <div style={{ fontSize: '12px', color: '#444', lineHeight: '1.7', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' }}>
              <div><b>Model:</b> XGBRegressor (Seed 42, n_jobs=1)</div>
              <div><b>Total Kombinasi:</b> 3⁵ = 243 Kombinasi / Horizon</div>
              <div><b>n_estimators:</b> [100, 200, 300]</div>
              <div><b>learning_rate:</b> [0.01, 0.05, 0.10]</div>
              <div><b>max_depth:</b> [3, 5, 7]</div>
              <div><b>subsample &amp; colsample:</b> [0.7, 0.8, 1.0]</div>
            </div>
          </div>
        </div>

        {/* Status Bar & Progress */}
        <div style={{ backgroundColor: '#eef4ff', border: '1px solid #b8daff', borderRadius: '10px', padding: '18px 20px', marginBottom: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: 'bold', color: '#0d6efd', display: 'block' }}>Status Proses Saat Ini</span>
              <strong style={{ fontSize: '16px', color: '#1a1a1a' }}>{expState.phase}</strong>
            </div>
            <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: '#333' }}>
              <div><b>Horizon:</b> {expState.current_horizon ? `H+${expState.current_horizon}` : '-'}</div>
              <div><b>Model:</b> {expState.current_model}</div>
              <div><b>Tahap Step:</b> <span style={{ color: '#0d6efd', fontWeight: 'bold' }}>{expState.current_step}</span></div>
              <div><b>Progress:</b> <span style={{ fontWeight: 'bold' }}>{expState.progress_percent}%</span></div>
            </div>
          </div>
          <div style={{ width: '100%', height: '12px', backgroundColor: '#dbeafe', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ width: `${expState.progress_percent}%`, height: '100%', backgroundColor: expState.status === 'completed' ? '#198754' : '#0d6efd', transition: 'width 0.4s ease' }} />
          </div>
        </div>

        {/* Live Terminal Log */}
        <div style={{ marginBottom: '25px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#333', fontWeight: 'bold', fontSize: '14px' }}>
            <Terminal size={18} color="#0d6efd" /> Live Proses Hyperparameter Tuning &amp; Training Model
          </div>
          <div
            ref={logContainerRef}
            style={{
              backgroundColor: '#1e1e2f', color: '#a6e22e', fontFamily: 'Consolas, monospace',
              fontSize: '12.5px', padding: '15px', borderRadius: '8px', height: '210px',
              overflowY: 'auto', lineHeight: '1.6', border: '1px solid #333'
            }}
          >
            {expState.logs && expState.logs.length > 0 ? (
              expState.logs.map((line, idx) => (
                <div key={idx} style={{ color: line.includes('✅') ? '#4ade80' : line.includes('▶') ? '#60a5fa' : line.includes('❌') ? '#f87171' : '#e2e8f0' }}>
                  {line}
                </div>
              ))
            ) : (
              <div style={{ color: '#888', fontStyle: 'italic' }}>
                Klik tombol &quot;Mulai Hyperparameter Tuning &amp; Training&quot; di atas untuk memulai pencarian parameter terbaik...
              </div>
            )}
          </div>
        </div>

        {/* Sub-Tabs untuk Tabel Hasil Tuning */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px', borderBottom: '2px solid #edf2f7', paddingBottom: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'best', label: `Best Parameters Terpilih (${expState.best_parameters?.length || 0})`, icon: <Award size={16} /> },
              { id: 'lstm', label: `Riwayat Kombinasi LSTM (${expState.lstm_experiments?.length || 0})`, icon: <BrainCircuit size={16} /> },
              { id: 'xgb', label: `Riwayat Kombinasi XGBoost (${expState.xgb_experiments?.length || 0})`, icon: <Target size={16} /> }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setExpSubTab(tab.id)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '7px',
                  padding: '10px 18px', borderRadius: '8px', border: expSubTab === tab.id ? 'none' : '1px solid #e2e8f0', cursor: 'pointer',
                  fontWeight: 'bold', fontSize: '13.5px', transition: 'all 0.2s',
                  backgroundColor: expSubTab === tab.id ? '#0d6efd' : '#f8fafc',
                  color: expSubTab === tab.id ? 'white' : '#475569',
                  boxShadow: expSubTab === tab.id ? '0 4px 10px rgba(13,110,253,0.25)' : 'none'
                }}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* Filter Bar untuk Riwayat Trial LSTM & XGBoost */}
          {(expSubTab === 'lstm' || expSubTab === 'xgb') && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#f8fafc', padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12.5px', color: '#475569' }}>
                <Filter size={14} color="#0d6efd" />
                <b>Filter Horizon:</b>
                {['all', '1', '3', '7'].map(h => (
                  <button
                    key={h}
                    onClick={() => setTrialHorizonFilter(h)}
                    style={{
                      padding: '3px 9px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px',
                      backgroundColor: trialHorizonFilter === h ? '#0d6efd' : 'transparent',
                      color: trialHorizonFilter === h ? '#fff' : '#64748b'
                    }}
                  >
                    {h === 'all' ? 'Semua' : `H+${h}`}
                  </button>
                ))}
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: trialBestOnly ? '#fef3c7' : '#f8fafc', padding: '7px 12px', borderRadius: '8px', border: trialBestOnly ? '1px solid #f59e0b' : '1px solid #e2e8f0', fontSize: '12.5px', fontWeight: 'bold', color: trialBestOnly ? '#b45309' : '#475569', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={trialBestOnly}
                  onChange={(e) => setTrialBestOnly(e.target.checked)}
                  style={{ cursor: 'pointer' }}
                />
                <Award size={14} color={trialBestOnly ? '#b45309' : '#64748b'} /> Tampilkan Best Parameter Saja
              </label>
            </div>
          )}
        </div>

        {!hasExpData ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666', backgroundColor: '#f8f9fa', borderRadius: '10px', border: '1px dashed #ccc' }}>
            Belum ada data hasil tuning. Silakan klik <b>Mulai Hyperparameter Tuning &amp; Training</b>.
          </div>
        ) : (
          <div>
            {/* Hitung Trial Terbaik per Horizon untuk Penandaan Otomatis */}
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
                    <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
                        <thead>
                          <tr style={{ background: 'linear-gradient(90deg, #0f766e 0%, #15803d 100%)', color: 'white', textAlign: 'left' }}>
                            <th style={{ padding: '14px 16px', width: '90px', textAlign: 'center', whiteSpace: 'nowrap' }}>Horizon</th>
                            <th style={{ padding: '14px 16px', width: '140px', whiteSpace: 'nowrap' }}>Algorithm</th>
                            <th style={{ padding: '14px 16px' }}>Konfigurasi Best Parameters Terpilih</th>
                            <th style={{ padding: '14px 16px', width: '125px', textAlign: 'center', whiteSpace: 'nowrap' }}>Trial Pemenang</th>
                            <th style={{ padding: '14px 16px', width: '215px', textAlign: 'right', whiteSpace: 'nowrap' }}>Validation RMSE Terbaik</th>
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
                                style={{
                                  backgroundColor: isHorizonOverallChampion ? '#f0fdf4' : '#ffffff',
                                  borderBottom: '1px solid #e2e8f0',
                                  transition: '0.2s'
                                }}
                              >
                                <td style={{ padding: '14px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                  <span style={{
                                    display: 'inline-block', padding: '5px 12px', borderRadius: '20px', fontWeight: 'bold', fontSize: '12.5px',
                                    backgroundColor: Number(row.Horizon) === 1 ? '#dbeafe' : Number(row.Horizon) === 3 ? '#fef3c7' : '#fae8ff',
                                    color: Number(row.Horizon) === 1 ? '#1d4ed8' : Number(row.Horizon) === 3 ? '#b45309' : '#86198f'
                                  }}>
                                    H+{row.Horizon}
                                  </span>
                                </td>
                                <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                                  <span style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                                    padding: '5px 12px', borderRadius: '8px', fontWeight: 'bold', fontSize: '12.5px',
                                    backgroundColor: isLstm ? 'rgba(39, 174, 96, 0.12)' : 'rgba(231, 76, 60, 0.12)',
                                    color: isLstm ? COLORS.lstm : COLORS.xgb,
                                    border: `1px solid ${isLstm ? COLORS.lstm : COLORS.xgb}40`
                                  }}>
                                    {isLstm ? <BrainCircuit size={15} /> : <Target size={15} />}
                                    {row.Algorithm}
                                  </span>
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                    {chips.map(([k, v], cIdx) => (
                                      <div
                                        key={cIdx}
                                        style={{
                                          display: 'inline-flex', alignItems: 'center', borderRadius: '6px',
                                          overflow: 'hidden', border: '1px solid #cbd5e1', fontSize: '12px', whiteSpace: 'nowrap'
                                        }}
                                      >
                                        <span style={{ backgroundColor: '#f1f5f9', color: '#475569', padding: '4px 8px', fontWeight: '600' }}>
                                          {k}
                                        </span>
                                        <span style={{ backgroundColor: '#ffffff', color: '#0f172a', padding: '4px 9px', fontWeight: 'bold', fontFamily: 'Consolas, monospace' }}>
                                          {String(v)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </td>
                                <td style={{ padding: '14px 16px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                  {winTrial ? (
                                    <span style={{
                                      display: 'inline-block', padding: '4px 10px', borderRadius: '6px',
                                      backgroundColor: '#fef3c7', color: '#92400e', fontWeight: 'bold', fontSize: '12px', border: '1px solid #fde68a'
                                    }}>
                                      #{winTrial} / {totalCombos}
                                    </span>
                                  ) : '-'}
                                </td>
                                <td style={{ padding: '14px 16px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                  <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#15803d', fontFamily: 'Consolas, monospace' }}>
                                    Rp {Number(row.Val_RMSE).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </div>
                                  {isHorizonOverallChampion && (
                                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '4px', fontSize: '11px', fontWeight: 'bold', color: '#047857', backgroundColor: '#d1fae5', padding: '2px 8px', borderRadius: '10px' }}>
                                      <Award size={12} /> Best Overall H+{row.Horizon}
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
                    <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
                      <div style={{ overflowX: 'auto', maxHeight: '520px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', tableLayout: 'auto' }}>
                          <thead>
                            <tr style={{ background: 'linear-gradient(90deg, #1e7e34 0%, #27ae60 100%)', color: 'white', textAlign: 'center', position: 'sticky', top: 0, zIndex: 2 }}>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Horizon</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Kombinasi</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Status Parameter</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Units</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Dropout</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Learning Rate</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Batch Size</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Best Epoch</th>
                              <th style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>Validation RMSE</th>
                              <th style={{ padding: '12px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>Val MAPE (%)</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Durasi</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredLstm.map((row, idx) => {
                              const isBest = bestLstmTrialByHorizon[Number(row.Horizon)] === row.Trial;
                              return (
                                <tr
                                  key={idx}
                                  style={{
                                    backgroundColor: isBest ? '#fef9c3' : idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                                    borderBottom: isBest ? '2px solid #f59e0b' : '1px solid #e2e8f0',
                                    borderLeft: isBest ? '5px solid #f59e0b' : 'none',
                                    fontWeight: isBest ? 'bold' : 'normal'
                                  }}
                                >
                                  <td style={{ padding: '11px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    <span style={{
                                      display: 'inline-block', padding: '3px 10px', borderRadius: '12px', fontWeight: 'bold', fontSize: '11.5px',
                                      backgroundColor: Number(row.Horizon) === 1 ? '#dbeafe' : Number(row.Horizon) === 3 ? '#fef3c7' : '#fae8ff',
                                      color: Number(row.Horizon) === 1 ? '#1d4ed8' : Number(row.Horizon) === 3 ? '#b45309' : '#86198f'
                                    }}>
                                      H+{row.Horizon}
                                    </span>
                                  </td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', fontFamily: 'Consolas, monospace', fontWeight: 'bold', color: '#334155', whiteSpace: 'nowrap' }}>
                                    #{row.Trial} / 72
                                  </td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    {isBest ? (
                                      <span style={{
                                        display: 'inline-flex', alignItems: 'center', gap: '5px',
                                        backgroundColor: '#f59e0b', color: '#fff', padding: '4px 11px',
                                        borderRadius: '20px', fontSize: '11.5px', fontWeight: 'bold',
                                        boxShadow: '0 2px 6px rgba(245,158,11,0.35)'
                                      }}>
                                        <Award size={13} /> BEST PARAMETER (H+{row.Horizon})
                                      </span>
                                    ) : (
                                      <span style={{ display: 'inline-block', backgroundColor: '#f1f5f9', color: '#64748b', padding: '3px 9px', borderRadius: '12px', fontSize: '11px', fontWeight: '600' }}>
                                        Kandidat Uji
                                      </span>
                                    )}
                                  </td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    <span style={{ backgroundColor: isBest ? '#fff' : '#f1f5f9', padding: '3px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontFamily: 'Consolas, monospace', fontWeight: 'bold' }}>
                                      {row.Units}
                                    </span>
                                  </td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>{row.Dropout}</td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>{row.Learning_Rate}</td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>{row.Batch_Size}</td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '3px 9px', borderRadius: '6px', fontSize: '11.5px', fontWeight: 'bold' }}>
                                      Epoch {row.Best_Epoch}/{row.Max_Epochs}
                                    </span>
                                  </td>
                                  <td style={{ padding: '11px 14px', textAlign: 'right', fontWeight: 'bold', color: isBest ? '#b45309' : '#0f172a', fontSize: isBest ? '13px' : '12.5px', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>
                                    {row.Val_RMSE ? `Rp ${Number(row.Val_RMSE).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}
                                  </td>
                                  <td style={{ padding: '11px 12px', textAlign: 'right', color: isBest ? '#b45309' : '#475569', fontWeight: isBest ? 'bold' : 'normal', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>
                                    {row.Val_MAPE ? `${Number(row.Val_MAPE).toFixed(3)}%` : '-'}
                                  </td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', color: '#64748b', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>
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
                    <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
                      <div style={{ overflowX: 'auto', maxHeight: '520px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', tableLayout: 'auto' }}>
                          <thead>
                            <tr style={{ background: 'linear-gradient(90deg, #b91c1c 0%, #e74c3c 100%)', color: 'white', textAlign: 'center', position: 'sticky', top: 0, zIndex: 2 }}>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Horizon</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Kombinasi</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Status Parameter</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>N_Estimators</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Learning Rate</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Max_Depth</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Subsample</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Colsample</th>
                              <th style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>Validation RMSE</th>
                              <th style={{ padding: '12px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>Val MAPE (%)</th>
                              <th style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>Durasi</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredXgb.map((row, idx) => {
                              const isBest = bestXgbTrialByHorizon[Number(row.Horizon)] === row.Trial;
                              return (
                                <tr
                                  key={idx}
                                  style={{
                                    backgroundColor: isBest ? '#fef9c3' : idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                                    borderBottom: isBest ? '2px solid #f59e0b' : '1px solid #e2e8f0',
                                    borderLeft: isBest ? '5px solid #f59e0b' : 'none',
                                    fontWeight: isBest ? 'bold' : 'normal'
                                  }}
                                >
                                  <td style={{ padding: '11px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    <span style={{
                                      display: 'inline-block', padding: '3px 10px', borderRadius: '12px', fontWeight: 'bold', fontSize: '11.5px',
                                      backgroundColor: Number(row.Horizon) === 1 ? '#dbeafe' : Number(row.Horizon) === 3 ? '#fef3c7' : '#fae8ff',
                                      color: Number(row.Horizon) === 1 ? '#1d4ed8' : Number(row.Horizon) === 3 ? '#b45309' : '#86198f'
                                    }}>
                                      H+{row.Horizon}
                                    </span>
                                  </td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', fontFamily: 'Consolas, monospace', fontWeight: 'bold', color: '#334155', whiteSpace: 'nowrap' }}>
                                    #{row.Trial} / 243
                                  </td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    {isBest ? (
                                      <span style={{
                                        display: 'inline-flex', alignItems: 'center', gap: '5px',
                                        backgroundColor: '#f59e0b', color: '#fff', padding: '4px 11px',
                                        borderRadius: '20px', fontSize: '11.5px', fontWeight: 'bold',
                                        boxShadow: '0 2px 6px rgba(245,158,11,0.35)'
                                      }}>
                                        <Award size={13} /> BEST PARAMETER (H+{row.Horizon})
                                      </span>
                                    ) : (
                                      <span style={{ display: 'inline-block', backgroundColor: '#f1f5f9', color: '#64748b', padding: '3px 9px', borderRadius: '12px', fontSize: '11px', fontWeight: '600' }}>
                                        Kandidat Uji
                                      </span>
                                    )}
                                  </td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    <span style={{ backgroundColor: isBest ? '#fff' : '#f1f5f9', padding: '3px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontFamily: 'Consolas, monospace', fontWeight: 'bold' }}>
                                      {row.N_Estimators}
                                    </span>
                                  </td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>{row.Learning_Rate}</td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>{row.Max_Depth}</td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>{row.Subsample}</td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>{row.Colsample_Bytree}</td>
                                  <td style={{ padding: '11px 14px', textAlign: 'right', fontWeight: 'bold', color: isBest ? '#b45309' : '#0f172a', fontSize: isBest ? '13px' : '12.5px', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>
                                    {row.Val_RMSE ? `Rp ${Number(row.Val_RMSE).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}
                                  </td>
                                  <td style={{ padding: '11px 12px', textAlign: 'right', color: isBest ? '#b45309' : '#475569', fontWeight: isBest ? 'bold' : 'normal', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>
                                    {row.Val_MAPE ? `${Number(row.Val_MAPE).toFixed(3)}%` : '-'}
                                  </td>
                                  <td style={{ padding: '11px 10px', textAlign: 'center', color: '#64748b', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>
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
      <div style={{ padding: '30px', backgroundColor: 'white', border: '1px solid #ddd', borderTop: 'none', borderBottomLeftRadius: '12px', borderBottomRightRadius: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
          <h3 style={{ color: '#333', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={24} color={COLORS.actual} /> Model Evaluation & Comparison (Out-of-Sample Testing)
          </h3>
          {availableResult && ( 
            <button onClick={handleExportExcel} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 18px', backgroundColor: '#107c41', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', transition: '0.2s', boxShadow: '0 2px 6px rgba(16,124,65,0.4)' }}>
              <FileSpreadsheet size={18} /> Export to Excel
            </button> 
          )}
        </div>

        {!availableResult ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#666', backgroundColor: '#f8f9fa', borderRadius: '12px', border: '2px dashed #ddd' }}>
            <Inbox size={48} color="#adb5bd" style={{ margin: '0 auto 15px auto' }} />
            <h3 style={{ margin: '0 0 10px 0', color: '#444' }}>No Evaluation Data Yet</h3>
            <p style={{ margin: 0, fontSize: '15px' }}>Please run a prediction on one of the algorithm tabs first to view the comprehensive analysis.</p>
          </div>
        ) : (
          <div>
            {insightSummary}
            <h4 style={{ color: '#444', borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', marginBottom: '20px' }}>1. Research Dataset Proportion (Explicit Split)</h4>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '40px' }}>
              <div className="card-hover" style={{ flex: 1, backgroundColor: '#fff', padding: '20px', borderRadius: '10px', border: '1px solid #b8daff', textAlign: 'center', boxShadow: '0 2px 8px rgba(41,128,185,0.1)' }}>
                <span style={{ fontSize: '13px', color: COLORS.actual, display: 'block', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '5px' }}>Training Data (Learning)</span>
                <strong style={{ fontSize: '26px', color: COLORS.actual }}>{availableResult.info_data.data_training_mentah} Rows</strong>
                <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>({availableResult.info_data.sekuens_training} Fit Sequences)</div>
              </div>
              <div className="card-hover" style={{ flex: 1, backgroundColor: '#fff', padding: '20px', borderRadius: '10px', border: '1px solid #f5c2c7', textAlign: 'center', boxShadow: '0 2px 8px rgba(231,76,60,0.1)' }}>
                <span style={{ fontSize: '13px', color: COLORS.xgb, display: 'block', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '5px' }}>Testing Data (Evaluation)</span>
                <strong style={{ fontSize: '26px', color: COLORS.xgb }}>{availableResult.info_data.data_testing_mentah} Rows</strong>
                <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>({availableResult.info_data.sekuens_testing} Test Sequences)</div>
              </div>
            </div>

            <h4 style={{ color: '#444', borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', marginBottom: '20px' }}>2. Prediction vs. Actual Visualization (Testing Data)</h4>
            <div className="card-hover" style={{ marginBottom: '40px', padding: '25px', border: '1px solid #e9ecef', borderRadius: '12px', backgroundColor: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <span style={{ fontSize: '15px', color: '#555', fontWeight: '600' }}>Target Horizon Review:</span>
                <select value={evalHorizon} onChange={(e) => setEvalHorizon(e.target.value)} style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #ccc', fontWeight: 'bold', outline: 'none', cursor: 'pointer', backgroundColor: '#f8f9fa' }}>
                  <option value="1">1 Day Ahead</option>
                  <option value="3">3 Days Ahead</option>
                  <option value="7">7 Days Ahead</option>
                </select>
              </div>
              {getLineComparasiData(evalHorizon) ? (
                <div style={{ height: '380px', width: '100%' }}><Line data={getLineComparasiData(evalHorizon)} options={chartOptionsIDR} /></div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: '#888', fontStyle: 'italic', backgroundColor: '#fdfdfd', borderRadius: '8px', border: '1px dashed #ddd' }}>Waiting for detailed evaluation data extraction.</div>
              )}
            </div>

            <h4 style={{ color: '#444', borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', marginBottom: '20px' }}>3. Tabel Perbandingan Hasil Evaluasi Testing (Semua Model)</h4>
            <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0', marginBottom: '35px', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#1e293b', color: 'white', textAlign: 'center' }}>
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
                    { name: 'XGBoost', res: resultXGB, color: COLORS.xgb },
                    { name: 'LSTM', res: resultLSTM, color: COLORS.lstm },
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
                    <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '11px 14px', fontWeight: 'bold', color: row.color, whiteSpace: 'nowrap' }}>{row.model}</td>
                      <td style={{ padding: '11px 14px', textAlign: 'center', fontWeight: 'bold', whiteSpace: 'nowrap' }}>H+{row.horizon}</td>
                      <td style={{ padding: '11px 14px', textAlign: 'center', color: '#475569', whiteSpace: 'nowrap' }}>{row.rows} Baris</td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontWeight: 'bold', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>
                        Rp {Number(row.rmse || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontFamily: 'Consolas, monospace', whiteSpace: 'nowrap' }}>
                        Rp {Number(row.mae || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontWeight: 'bold', fontFamily: 'Consolas, monospace', color: row.color, whiteSpace: 'nowrap' }}>
                        {Number(row.mape || 0).toFixed(3)}%
                      </td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontWeight: 'bold', fontFamily: 'Consolas, monospace', color: '#15803d', whiteSpace: 'nowrap' }}>
                        {formatIDR(row.future)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h4 style={{ color: '#444', borderBottom: '2px solid #f0f0f0', paddingBottom: '10px', marginBottom: '20px' }}>4. Error Metrics Recapitulation (Visual Chart)</h4>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <div className="card-hover" style={{ flex: '1 1 30%', height: '320px', backgroundColor: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e9ecef', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                <h4 style={{ textAlign: 'center', margin: '0 0 15px 0', color: '#555' }}>RMSE (Root Mean Squared Error)</h4>
                <Bar data={getBarChartData('RMSE')} options={barChartOptionsPrice} />
              </div>
              <div className="card-hover" style={{ flex: '1 1 30%', height: '320px', backgroundColor: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e9ecef', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                <h4 style={{ textAlign: 'center', margin: '0 0 15px 0', color: '#555' }}>MAE (Mean Absolute Error)</h4>
                <Bar data={getBarChartData('MAE')} options={barChartOptionsPrice} />
              </div>
              <div className="card-hover" style={{ flex: '1 1 30%', height: '320px', backgroundColor: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e9ecef', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                <h4 style={{ textAlign: 'center', margin: '0 0 15px 0', color: '#555' }}>MAPE (Mean Absolute Percentage Error)</h4>
                <Bar data={getBarChartData('MAPE')} options={barChartOptionsMAPE} />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const isTabDisabled = loadingXGB || loadingLSTM || loadingHybrid;

  return (
    <div style={{ fontFamily: '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif', backgroundColor: '#f0f2f5', minHeight: '100vh', padding: '40px 20px' }}>
      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .card-hover { transition: all 0.25s ease-in-out; }
        .card-hover:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.08) !important; border-color: #d1d5db !important; }
      `}</style>

      <div style={{ maxWidth: '1150px', margin: '0 auto' }}>
        
        {/* Header Section */}
        <div className="card-hover" style={{ backgroundColor: '#fff', padding: '24px 30px', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.04)', marginBottom: '22px', position: 'relative' }}>
          {(resultXGB || resultLSTM || resultHybrid || fileTest) && (
            <button onClick={handleReset} style={{ position: 'absolute', top: '20px', right: '25px', padding: '7px 14px', backgroundColor: '#f8d7da', color: '#842029', border: '1px solid #f5c2c7', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12.5px', transition: '0.2s', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RotateCcw size={15} /> Reset Data
            </button>
          )}
          
          <h2 style={{ textAlign: 'center', color: '#1a1a1a', margin: '0 0 4px 0', fontSize: '25px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            <LineChart size={28} color="#0d6efd" /> Bitcoin Time-Series Analysis Dashboard
          </h2>
          <p style={{ textAlign: 'center', color: '#7f8c8d', fontSize: '14px', margin: '0 0 20px 0', fontWeight: '500' }}>Sapar Hidayat. S (2201020003)</p>
          
          {/* Ringkasan Informasi Sistem & Kotak Upload Ringkas */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'stretch', flexWrap: 'wrap', transition: '0.3s', opacity: isTabDisabled ? 0.6 : 1 }}>
            
            {/* Kiri: 4 Kartu Info Penting Sistem */}
            <div style={{ flex: '1.35', minWidth: '340px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              <div style={{ backgroundColor: '#f0f7ff', padding: '11px 14px', borderRadius: '8px', borderLeft: '4px solid #0d6efd' }}>
                <div style={{ fontSize: '11px', color: '#555', fontWeight: 'bold', textTransform: 'uppercase' }}>Dataset Training &amp; Validasi</div>
                <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#0d6efd', marginTop: '2px' }}>2.192 Baris (2020–2025)</div>
                <div style={{ fontSize: '11px', color: '#6c757d' }}>1.827 Sub-Train • 365 Validasi (2025)</div>
              </div>

              <div style={{ backgroundColor: '#f3faf5', padding: '11px 14px', borderRadius: '8px', borderLeft: '4px solid #198754' }}>
                <div style={{ fontSize: '11px', color: '#555', fontWeight: 'bold', textTransform: 'uppercase' }}>Total Kombinasi Tuning</div>
                <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#198754', marginTop: '2px' }}>
                  {(expState.xgb_experiments?.length || 729) + (expState.lstm_experiments?.length || 216)} Trial (Grid Search)
                </div>
                <div style={{ fontSize: '11px', color: '#6c757d' }}>
                  XGBoost: {expState.xgb_experiments?.length || 729} • LSTM: {expState.lstm_experiments?.length || 216} Trial
                </div>
              </div>

              <div style={{ backgroundColor: '#f8f4fc', padding: '11px 14px', borderRadius: '8px', borderLeft: '4px solid #8e44ad' }}>
                <div style={{ fontSize: '11px', color: '#555', fontWeight: 'bold', textTransform: 'uppercase' }}>Konfigurasi Window &amp; Horizon</div>
                <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#8e44ad', marginTop: '2px' }}>Window 30 • H+1, H+3, H+7</div>
                <div style={{ fontSize: '11px', color: '#6c757d' }}>Direct Multi-Horizon • Seed 42</div>
              </div>

              <div style={{ backgroundColor: '#fff8f0', padding: '11px 14px', borderRadius: '8px', borderLeft: '4px solid #fd7e14' }}>
                <div style={{ fontSize: '11px', color: '#555', fontWeight: 'bold', textTransform: 'uppercase' }}>Status Model &amp; Data Uji</div>
                <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#d9480f', marginTop: '2px' }}>
                  {(resultXGB || resultLSTM || resultHybrid)
                    ? `${(resultXGB || resultLSTM || resultHybrid).info_data.data_testing_mentah} Baris Data Uji`
                    : 'Model Siap di models/'}
                </div>
                <div style={{ fontSize: '11px', color: '#6c757d' }}>
                  {(resultXGB || resultLSTM || resultHybrid)
                    ? `${(resultXGB || resultLSTM || resultHybrid).info_data.sekuens_testing} Sekuens Evaluasi Aktif`
                    : 'Tanpa Perlu Training Ulang'}
                </div>
              </div>
            </div>

            {/* Kanan: Kotak Upload Data Testing yang Ringkas & Rapi */}
            <div style={{ flex: '1', minWidth: '300px', backgroundColor: '#fff5f5', padding: '14px 18px', borderRadius: '10px', border: '1.5px dashed #dc3545', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <label style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '4px', color: '#dc3545', fontSize: '14px' }}>
                  <CalendarCheck size={18} /> Upload Data Testing CSV (Evaluasi &amp; Uji Model)
                </label>
                <p style={{ margin: '0 0 10px 0', fontSize: '11.5px', color: '#6c757d', lineHeight: '1.4' }}>
                  Upload file CSV Testing dengan jumlah baris bervariasi untuk langsung menguji model terlatih di folder <b>models/</b>.
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Upload size={16} color="#dc3545" />
                <input id="input-test" type="file" accept=".csv" onChange={handleFileTestChange} disabled={isTabDisabled} style={{ flex: 1, padding: '6px 10px', backgroundColor: '#fff', border: '1px solid #ced4da', borderRadius: '6px', cursor: isTabDisabled ? 'not-allowed' : 'pointer', fontSize: '13px' }} />
              </div>
            </div>

          </div>
        </div>

        {/* Navigasi Tab */}
        <div style={{ display: 'flex', opacity: isTabDisabled ? 0.6 : 1, pointerEvents: isTabDisabled ? 'none' : 'auto', gap: '5px', marginBottom: '-1px', zIndex: 1, position: 'relative' }}>
          <button onClick={() => setActiveTab('lstm')} style={{ flex: 1, padding: '16px', background: activeTab === 'lstm' ? 'white' : '#e9ecef', color: activeTab === 'lstm' ? COLORS.lstm : '#6c757d', border: '1px solid #ddd', borderBottom: activeTab === 'lstm' ? 'none' : '1px solid #ddd', borderTopLeftRadius: '12px', borderTopRightRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', transition: '0.2s', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            <BrainCircuit size={19} /> LSTM Prediction
          </button>
          <button onClick={() => setActiveTab('xgboost')} style={{ flex: 1, padding: '16px', background: activeTab === 'xgboost' ? 'white' : '#e9ecef', color: activeTab === 'xgboost' ? COLORS.xgb : '#6c757d', border: '1px solid #ddd', borderBottom: activeTab === 'xgboost' ? 'none' : '1px solid #ddd', borderTopLeftRadius: '12px', borderTopRightRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', transition: '0.2s', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            <Target size={19} /> XGBoost Prediction
          </button>
          <button onClick={() => setActiveTab('hybrid')} style={{ flex: 1, padding: '16px', background: activeTab === 'hybrid' ? 'white' : '#e9ecef', color: activeTab === 'hybrid' ? COLORS.hybrid : '#6c757d', border: '1px solid #ddd', borderBottom: activeTab === 'hybrid' ? 'none' : '1px solid #ddd', borderTopLeftRadius: '12px', borderTopRightRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', transition: '0.2s', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            <Bot size={19} /> Hybrid Prediction
          </button>
          <button onClick={() => setActiveTab('evaluasi')} style={{ flex: 1, padding: '16px', background: activeTab === 'evaluasi' ? 'white' : '#e9ecef', color: activeTab === 'evaluasi' ? COLORS.actual : '#6c757d', border: '1px solid #ddd', borderBottom: activeTab === 'evaluasi' ? 'none' : '1px solid #ddd', borderTopLeftRadius: '12px', borderTopRightRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', transition: '0.2s', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={19} /> Model Comparison
          </button>
          <button onClick={() => setActiveTab('experiment')} style={{ flex: 1, padding: '16px', background: activeTab === 'experiment' ? 'white' : '#e9ecef', color: activeTab === 'experiment' ? '#0d6efd' : '#6c757d', border: '1px solid #ddd', borderBottom: activeTab === 'experiment' ? 'none' : '1px solid #ddd', borderTopLeftRadius: '12px', borderTopRightRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', transition: '0.2s', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            <Sliders size={19} /> Step-by-Step Tuning
          </button>
        </div>

        {/* Konten Tab */}
        <div style={{ zIndex: 0, position: 'relative' }}>
          {activeTab === 'lstm' && renderTabContent('lstm', resultLSTM, loadingLSTM, errorLSTM, COLORS.lstm, 'LSTM', 'Sequential 2-Layer (Max 30 Epochs, Patience 3)')}
          {activeTab === 'xgboost' && renderTabContent('xgboost', resultXGB, loadingXGB, errorXGB, COLORS.xgb, 'XGBoost', 'XGBRegressor (Lampiran 6 & 7 / Tuned)')}
          {activeTab === 'hybrid' && renderTabContent('hybrid', resultHybrid, loadingHybrid, errorHybrid, COLORS.hybrid, 'Hybrid (LSTM ➔ XGB)', 'Stacking Sequential (3-Fold OOF)')}
          {activeTab === 'evaluasi' && renderEvaluasiTab()}
          {activeTab === 'experiment' && renderExperimentTab()}
        </div>

      </div>
    </div>
  );
}

export default App;