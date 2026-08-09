import React from 'react';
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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  zoomPlugin
);

export default function PlayerCharts({ acwrData = [], sessionsData = [], wellnessData = [] }) {
  // 1. Datos para gráfico de ACWR
  const acwrLabels = acwrData.map(d => d.date);
  const acwrValues = acwrData.map(d => d.acwr || 0);

  const acwrChartData = {
    labels: acwrLabels,
    datasets: [
      {
        label: 'ACWR',
        data: acwrValues,
        borderColor: 'rgba(255, 99, 132, 1)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        tension: 0.4,
        fill: false,
      },
      {
        label: 'Sweet Spot Sup (1.3)',
        data: acwrLabels.map(() => 1.3),
        borderColor: 'rgba(75, 192, 192, 0.5)',
        borderDash: [5, 5],
        pointRadius: 0,
        fill: false,
      },
      {
        label: 'Sweet Spot Inf (0.8)',
        data: acwrLabels.map(() => 0.8),
        borderColor: 'rgba(75, 192, 192, 0.5)',
        borderDash: [5, 5],
        pointRadius: 0,
        fill: '+1',
        backgroundColor: 'rgba(75, 192, 192, 0.1)',
      }
    ]
  };

  // Datos para gráfico de IGR
  const igrValues = acwrData.map(d => d.igr || 0);
  const igrChartData = {
    labels: acwrLabels,
    datasets: [
      {
        label: 'Índice de Riesgo (IGR)',
        data: igrValues,
        borderColor: 'rgba(255, 159, 64, 1)',
        backgroundColor: 'rgba(255, 159, 64, 0.2)',
        tension: 0.4,
        fill: true,
      }
    ]
  };

  // 2. Datos para Carga
  const loadByDate = {};
  // Restauramos el orden original para agrupar las cargas en el gráfico (de más antiguo a más nuevo)
  [...sessionsData].reverse().forEach(s => {
    if (!loadByDate[s.date]) loadByDate[s.date] = 0;
    loadByDate[s.date] += s.workload;
  });
  const loadLabels = Object.keys(loadByDate).sort();
  const loadValues = loadLabels.map(d => loadByDate[d]);

  const loadChartData = {
    labels: loadLabels,
    datasets: [
      {
        label: 'Carga Diaria',
        data: loadValues,
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      }
    ]
  };

  // 3. Gráfico de Evolución Wellness General y Separados
  const wellnessLabels = wellnessData.map(w => w.date);
  const sleepData = wellnessData.map(w => w.sleep_quality);
  const fatigueData = wellnessData.map(w => w.fatigue);
  const sorenessData = wellnessData.map(w => w.muscle_soreness);
  const moodData = wellnessData.map(w => w.mood);

  const generalWellnessValues = wellnessData.map(w => {
    const invFatigue = 10 - w.fatigue;
    const invSoreness = 10 - w.muscle_soreness;
    return (w.sleep_quality + invFatigue + invSoreness + w.mood) / 4;
  });

  const generalWellnessChartData = {
    labels: wellnessLabels,
    datasets: [
      {
        label: 'Índice de Wellness',
        data: generalWellnessValues,
        borderColor: 'rgba(153, 102, 255, 1)',
        backgroundColor: 'rgba(153, 102, 255, 0.2)',
        fill: true,
        tension: 0.4,
      }
    ]
  };

  const separateWellnessChartData = {
    labels: wellnessLabels,
    datasets: [
      {
        label: 'Calidad del Sueño',
        data: sleepData,
        borderColor: 'rgba(54, 162, 235, 1)',
        tension: 0.3,
        hidden: false,
      },
      {
        label: 'Fatiga',
        data: fatigueData,
        borderColor: 'rgba(255, 206, 86, 1)',
        tension: 0.3,
        hidden: false,
      },
      {
        label: 'Dolor Muscular',
        data: sorenessData,
        borderColor: 'rgba(255, 99, 132, 1)',
        tension: 0.3,
        hidden: false,
      },
      {
        label: 'Estado de Ánimo',
        data: moodData,
        borderColor: 'rgba(75, 192, 192, 1)',
        tension: 0.3,
        hidden: false,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { color: '#fff' } },
      tooltip: { mode: 'index', intersect: false },
      zoom: {
        pan: {
          enabled: true,
          mode: 'x',
        },
        zoom: {
          wheel: {
            enabled: true,
          },
          pinch: {
            enabled: true
          },
          mode: 'x',
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { color: '#9ca3af' },
        grid: { color: 'rgba(255,255,255,0.1)' }
      },
      x: {
        ticks: { color: '#9ca3af' },
        grid: { color: 'rgba(255,255,255,0.1)' }
      }
    }
  };

  return (
    <article className="card wide-card">
      <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <span>Gráficos de Evolución</span>
        <span style={{ fontSize: '0.8rem', color: '#9ca3af', fontWeight: 'normal' }}>
          💡 Arrastra hacia la izquierda o haz scroll para desplazarte por los gráficos
        </span>
      </div>

      <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))', gap: '24px', marginTop: '16px' }}>
        <div style={{ background: '#0e2433', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', height: '350px' }}>
          <h3 style={{ color: '#fff', marginBottom: '12px', fontSize: '1.1rem' }}>Evolución Índice de Riesgo (IGR)</h3>
          <div style={{ height: '280px', position: 'relative', width: '100%', overflow: 'hidden' }}>
            <Line data={igrChartData} options={{ ...chartOptions, scales: { ...chartOptions.scales, y: { ...chartOptions.scales.y, suggestedMax: 1 } } }} />
          </div>
        </div>

        <div style={{ background: '#0e2433', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', height: '350px' }}>
          <h3 style={{ color: '#fff', marginBottom: '12px', fontSize: '1.1rem' }}>Evolución ACWR</h3>
          <div style={{ height: '280px', position: 'relative', width: '100%', overflow: 'hidden' }}>
            <Line data={acwrChartData} options={{ ...chartOptions, scales: { ...chartOptions.scales, y: { ...chartOptions.scales.y, suggestedMax: 2 } } }} />
          </div>
        </div>

        <div style={{ background: '#0e2433', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', height: '350px' }}>
          <h3 style={{ color: '#fff', marginBottom: '12px', fontSize: '1.1rem' }}>Evolución de Carga</h3>
          <div style={{ height: '280px', position: 'relative', width: '100%', overflow: 'hidden' }}>
            <Bar data={loadChartData} options={chartOptions} />
          </div>
        </div>

        <div style={{ background: '#0e2433', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', height: '350px' }}>
          <h3 style={{ color: '#fff', marginBottom: '12px', fontSize: '1.1rem' }}>Evolución Wellness (General)</h3>
          <div style={{ height: '280px', position: 'relative', width: '100%', overflow: 'hidden' }}>
            <Line data={generalWellnessChartData} options={{ ...chartOptions, scales: { ...chartOptions.scales, y: { ...chartOptions.scales.y, suggestedMax: 10 } } }} />
          </div>
        </div>

        <div style={{ background: '#0e2433', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', height: '350px', gridColumn: '1 / -1' }}>
          <h3 style={{ color: '#fff', marginBottom: '12px', fontSize: '1.1rem' }}>Indicadores de Wellness</h3>
          <div style={{ height: '280px', position: 'relative', width: '100%', overflow: 'hidden' }}>
            <Line data={separateWellnessChartData} options={{ ...chartOptions, scales: { ...chartOptions.scales, y: { ...chartOptions.scales.y, suggestedMax: 10 } } }} />
          </div>
        </div>
      </div>
    </article>
  );
}
