import React from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import { KpiCard } from '../common/KpiCard';
import { FilterBar } from '../common/FilterBar';
import { FlowPipeline } from '../visualizers/FlowPipeline';
import {
  Users,
  Clock,
  BedDouble,
  Activity,
  ShieldCheck,
  TrendingUp,
  Award,
} from 'lucide-react';
import { Line } from 'react-chartjs-2';

export const LeadershipDashboard: React.FC = () => {
  const {
    kpiSummary,
    departmentScorecards,
    monthlyTrends,
    setActiveTab,
    setSelectedDepartmentId,
  } = useAnalytics();

  // Monthly trend chart dataset
  const trendLabels = monthlyTrends.map(m => m.month);
  const waitTrend = monthlyTrends.map(m => m.avgWaitTimeMins);
  const occTrend = monthlyTrends.map(m => m.bedOccupancyRate);
  const satTrend = monthlyTrends.map(m => m.patientSatisfactionPercent);

  const trendChartData = {
    labels: trendLabels,
    datasets: [
      {
        label: 'Avg Wait Time (Mins)',
        data: waitTrend,
        borderColor: '#f43f5e',
        backgroundColor: 'rgba(244, 63, 94, 0.1)',
        yAxisID: 'y',
        tension: 0.3,
      },
      {
        label: 'Bed Occupancy Rate (%)',
        data: occTrend,
        borderColor: '#38bdf8',
        backgroundColor: 'rgba(56, 189, 248, 0.1)',
        yAxisID: 'y1',
        tension: 0.3,
      },
      {
        label: 'Patient Satisfaction (%)',
        data: satTrend,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        yAxisID: 'y1',
        tension: 0.3,
      },
    ],
  };

  const trendChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const, labels: { color: '#94a3b8' } },
    },
    scales: {
      x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { type: 'linear' as const, display: true, position: 'left' as const, ticks: { color: '#f43f5e' } },
      y1: { type: 'linear' as const, display: true, position: 'right' as const, ticks: { color: '#38bdf8' }, grid: { drawOnChartArea: false } },
    },
  };

  return (
    <div className="animate-fade-in">
      <FilterBar />

      {/* Top Level Core KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginBottom: 24 }}>
        <KpiCard
          title="Consolidated Patient Count"
          value={kpiSummary.totalPatientsCount}
          unit="Patients"
          subtitle="OPD, IPD & Emergency"
          icon={Users}
          iconColor="#38bdf8"
          status="info"
        />

        <KpiCard
          title="Average OPD Wait Time"
          value={kpiSummary.avgOpdWaitTimeMins}
          unit="mins"
          variancePercent={kpiSummary.waitVarianceVsTarget}
          varianceLabel="vs SLA Target (25m)"
          status={kpiSummary.avgOpdWaitTimeMins > 28 ? 'Critical' : kpiSummary.avgOpdWaitTimeMins > 25 ? 'Warning' : 'Optimal'}
          icon={Clock}
          iconColor="#f43f5e"
          onClick={() => setActiveTab('bottlenecks')}
        />

        <KpiCard
          title="Average IPD Length of Stay"
          value={kpiSummary.avgIpdLosDays}
          unit="days"
          variancePercent={kpiSummary.losVarianceVsTarget}
          varianceLabel="vs SLA Target (4.0d)"
          status={kpiSummary.avgIpdLosDays > 4.5 ? 'Warning' : 'Optimal'}
          icon={Activity}
          iconColor="#8b5cf6"
          onClick={() => setActiveTab('beds')}
        />

        <KpiCard
          title="Overall Bed Occupancy Rate"
          value={`${kpiSummary.overallBedOccupancyRate}%`}
          subtitle={`${kpiSummary.totalOccupiedBeds} / ${kpiSummary.totalCapacityBeds} Beds Filled`}
          status={kpiSummary.overallBedOccupancyRate > 85 ? 'Critical' : kpiSummary.overallBedOccupancyRate > 80 ? 'Warning' : 'Optimal'}
          icon={BedDouble}
          iconColor="#38bdf8"
          onClick={() => setActiveTab('beds')}
        />

        <KpiCard
          title="SLA Compliance Rate"
          value={`${kpiSummary.slaComplianceRate}%`}
          subtitle={`${kpiSummary.totalSlaBreaches} Breached Patients`}
          status={kpiSummary.slaComplianceRate > 90 ? 'Optimal' : 'Warning'}
          icon={ShieldCheck}
          iconColor="#10b981"
        />
      </div>

      {/* Patient Flow Touchpoint Pipeline */}
      <FlowPipeline />

      {/* Department Operations Scorecard Matrix Table */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Award size={18} style={{ color: '#f59e0b' }} />
              Department-Level Operations Scorecard & Drill-Down
            </h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              Benchmark metrics across departments. Click any row to filter dashboard to that department.
            </p>
          </div>
        </div>

        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Department Name</th>
                <th>Total Volume</th>
                <th>Avg Wait Time</th>
                <th>IPD LOS (Days)</th>
                <th>Bed Occupancy</th>
                <th>Avg TAT</th>
                <th>SLA Compliance</th>
                <th>Health Score</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {departmentScorecards.map(sc => (
                <tr
                  key={sc.departmentId}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedDepartmentId(sc.departmentId)}
                >
                  <td style={{ fontWeight: 700, color: 'white' }}>{sc.departmentName}</td>
                  <td>{sc.totalPatientsCount}</td>
                  <td>
                    <span className={`badge ${sc.avgWaitTimeStatus === 'Critical' ? 'badge-critical' : sc.avgWaitTimeStatus === 'Warning' ? 'badge-warning' : 'badge-optimal'}`}>
                      {sc.avgWaitTimeMins} mins
                    </span>
                  </td>
                  <td>{sc.avgLosDays} d</td>
                  <td>
                    <span className={`badge ${sc.occupancyStatus === 'Critical' ? 'badge-critical' : sc.occupancyStatus === 'Warning' ? 'badge-warning' : 'badge-optimal'}`}>
                      {sc.bedOccupancyRate}%
                    </span>
                  </td>
                  <td>{sc.turnaroundTimeMins} mins</td>
                  <td>
                    <strong style={{ color: sc.slaComplianceRate < 85 ? '#f87171' : '#34d399' }}>
                      {sc.slaComplianceRate}%
                    </strong>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 800, fontSize: 14, color: sc.overallScore > 80 ? '#34d399' : sc.overallScore > 65 ? '#fbbf24' : '#f87171' }}>
                        {sc.overallScore}
                      </span>
                      <div style={{ flex: 1, height: 6, width: 50, background: '#1e293b', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${sc.overallScore}%`, background: sc.overallScore > 80 ? '#10b981' : sc.overallScore > 65 ? '#f59e0b' : '#ef4444' }}></div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <button className="btn btn-outline" style={{ padding: '2px 8px', fontSize: 11 }}>
                      Drill-Down
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Monthly Performance Trends */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={18} style={{ color: '#38bdf8' }} />
              Monthly Service Quality & Efficiency Trends
            </h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              Longitudinal analysis of wait time reduction, bed occupancy stabilization, and patient satisfaction.
            </p>
          </div>
        </div>

        <div style={{ height: 320, width: '100%' }}>
          <Line data={trendChartData as any} options={trendChartOptions} />
        </div>
      </div>
    </div>
  );
};
