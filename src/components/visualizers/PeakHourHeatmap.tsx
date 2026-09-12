import React from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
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
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Clock } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const PeakHourHeatmap: React.FC = () => {
  const { peakHourMetrics } = useAnalytics();

  const labels = peakHourMetrics.map(p => p.label);
  const arrivalsData = peakHourMetrics.map(p => p.opdArrivals);
  const waitData = peakHourMetrics.map(p => p.avgWaitMins);

  const chartData = {
    labels,
    datasets: [
      {
        type: 'line' as const,
        label: 'Average Wait Time (Mins)',
        data: waitData,
        borderColor: '#f43f5e',
        backgroundColor: 'rgba(244, 63, 94, 0.1)',
        borderWidth: 3,
        yAxisID: 'y1',
        tension: 0.4,
        fill: true,
      },
      {
        type: 'bar' as const,
        label: 'OPD Arrivals Volume',
        data: arrivalsData,
        backgroundColor: 'rgba(56, 189, 248, 0.6)',
        borderColor: '#38bdf8',
        borderWidth: 1,
        borderRadius: 4,
        yAxisID: 'y',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 12 },
        },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        borderColor: '#334155',
        borderWidth: 1,
        titleColor: '#38bdf8',
        bodyColor: '#f8fafc',
      },
    },
    scales: {
      x: {
        ticks: { color: '#64748b', font: { size: 11 } },
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        ticks: { color: '#64748b' },
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        title: { display: true, text: 'Patient Arrivals / Hour', color: '#94a3b8', font: { size: 11 } },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        ticks: { color: '#f43f5e' },
        grid: { drawOnChartArea: false },
        title: { display: true, text: 'Avg Wait Mins', color: '#f43f5e', font: { size: 11 } },
      },
    },
  };

  return (
    <div className="card" style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={18} style={{ color: '#f43f5e' }} />
            OPD 24-Hour Peak Inflow & Congestion Analyzer
          </h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Hourly patient arrival velocity vs wait time accumulation. Highlights peak rush hours (09:00–11:00 AM & 16:00–18:00 PM).
          </p>
        </div>
      </div>

      {/* Hourly Congestion Heatmap Matrix Row */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 8 }}>
          Hourly Congestion Index Heatmap (0 - 100 Risk Rating)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(24, 1fr)', gap: 3 }}>
          {peakHourMetrics.map((p) => {
            const idx = p.congestionIndex;
            const bg = idx > 80 ? '#ef4444' : idx > 60 ? '#f59e0b' : idx > 35 ? '#3b82f6' : '#10b981';

            return (
              <div
                key={p.hour}
                title={`${p.label}: Congestion ${p.congestionIndex}/100, Arrivals: ${p.opdArrivals}, Avg Wait: ${p.avgWaitMins}m`}
                style={{
                  height: 36,
                  background: bg,
                  borderRadius: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 9,
                  fontWeight: 700,
                  color: 'white',
                  cursor: 'pointer',
                  opacity: 0.9,
                }}
              >
                {p.hour}h
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Dual-Axis Chart */}
      <div style={{ height: 300, width: '100%' }}>
        <Line data={chartData as any} options={chartOptions} />
      </div>
    </div>
  );
};
