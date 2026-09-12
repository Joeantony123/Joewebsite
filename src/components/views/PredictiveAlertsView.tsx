import React from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import { FilterBar } from '../common/FilterBar';
import { AlertTriangle, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';

export const PredictiveAlertsView: React.FC = () => {
  const { alerts, acknowledgeAlert, simulationParams, setSimulationParams, simulationResult } = useAnalytics();

  const activeAlerts = alerts.filter(a => !a.isAcknowledged);

  return (
    <div className="animate-fade-in">
      <FilterBar />

      <h2 style={{ fontSize: 20, fontWeight: 700, color: 'white', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <AlertTriangle size={22} style={{ color: '#ef4444' }} />
        Phase 3: Predictive Congestion Alerts & What-If Capacity Simulator
      </h2>

      {/* Active Congestion Alerts Center */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldAlert size={18} style={{ color: '#ef4444' }} />
              Active Early-Warning Congestion Alerts ({activeAlerts.length})
            </h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              Automated threshold alerts flagging predicted OPD wait spikes, ICU capacity crunches, and discharge latencies.
            </p>
          </div>
        </div>

        {activeAlerts.length === 0 ? (
          <div style={{ padding: 24, textAlign: 'center', color: '#34d399', background: 'rgba(16, 185, 129, 0.05)', borderRadius: 8, border: '1px dashed rgba(16, 185, 129, 0.3)' }}>
            <CheckCircle2 size={32} style={{ margin: '0 auto 8px auto' }} />
            <h4 style={{ fontSize: 15, fontWeight: 700 }}>All Congestion Risk Indicators Optimal</h4>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>No active SLA breach or bottleneck alerts requiring immediate intervention.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {activeAlerts.map(alert => {
              const isCritical = alert.severity === 'critical';
              const isWarning = alert.severity === 'warning';
              const border = isCritical ? '#ef4444' : isWarning ? '#f59e0b' : '#3b82f6';
              const bg = isCritical ? 'rgba(239, 68, 68, 0.06)' : isWarning ? 'rgba(245, 158, 11, 0.06)' : 'rgba(59, 130, 246, 0.06)';

              return (
                <div
                  key={alert.id}
                  style={{
                    background: bg,
                    border: `1px solid ${border}`,
                    borderRadius: 10,
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 280 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span className={`badge ${isCritical ? 'badge-critical' : isWarning ? 'badge-warning' : 'badge-info'}`}>
                        {alert.severity.toUpperCase()}
                      </span>
                      <strong style={{ fontSize: 14, color: 'white' }}>{alert.title}</strong>
                      <span style={{ fontSize: 11, color: '#64748b', marginLeft: 'auto' }}>{alert.timestamp}</span>
                    </div>

                    <p style={{ fontSize: 13, color: '#e2e8f0', margin: '4px 0' }}>{alert.message}</p>

                    <div style={{ fontSize: 12, color: '#38bdf8', marginTop: 6, fontWeight: 600 }}>
                      💡 Recommended Action: {alert.recommendedAction}
                    </div>
                  </div>

                  <button
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="btn btn-outline"
                    style={{ fontSize: 12 }}
                  >
                    <CheckCircle2 size={14} />
                    <span>Acknowledge Alert</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* "What-If" Capacity Planning Simulator */}
      <div className="card" style={{ marginBottom: 24, border: '1px solid #0284c7' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} style={{ color: '#38bdf8' }} />
              Interactive "What-If" Operational Capacity Simulator
            </h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              Adjust operational variables to simulate live impact on patient wait times, SLA breaches, and bottleneck relief.
            </p>
          </div>
        </div>

        {/* Sliders Grid & Real-time Simulated Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Controls Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, background: '#0f172a', padding: 18, borderRadius: 10, border: '1px solid #1e293b' }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase' }}>Simulation Parameters:</h4>

            {/* Slider 1: Inflow Multiplier */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>OPD Inflow Rush Factor:</span>
                <strong style={{ color: 'white' }}>{simulationParams.opdInflowMultiplier}x ({Math.round((simulationParams.opdInflowMultiplier - 1) * 100)}%)</strong>
              </div>
              <input
                type="range"
                min="0.7"
                max="1.8"
                step="0.1"
                value={simulationParams.opdInflowMultiplier}
                onChange={(e) => setSimulationParams(p => ({ ...p, opdInflowMultiplier: parseFloat(e.target.value) }))}
                style={{ width: '100%', accentColor: '#38bdf8', cursor: 'pointer' }}
              />
            </div>

            {/* Slider 2: Doctor Staffing Addition */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Add Extra Doctors / Dept:</span>
                <strong style={{ color: '#34d399' }}>+{simulationParams.doctorStaffingAdjustment} Doctors</strong>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                step="1"
                value={simulationParams.doctorStaffingAdjustment}
                onChange={(e) => setSimulationParams(p => ({ ...p, doctorStaffingAdjustment: parseInt(e.target.value) }))}
                style={{ width: '100%', accentColor: '#10b981', cursor: 'pointer' }}
              />
            </div>

            {/* Slider 3: Discharge Speedup */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span style={{ color: 'var(--text-muted)' }}>Discharge Clearing Speedup %:</span>
                <strong style={{ color: '#fbbf24' }}>{simulationParams.dischargeSpeedupPercent}% Faster</strong>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                step="5"
                value={simulationParams.dischargeSpeedupPercent}
                onChange={(e) => setSimulationParams(p => ({ ...p, dischargeSpeedupPercent: parseInt(e.target.value) }))}
                style={{ width: '100%', accentColor: '#f59e0b', cursor: 'pointer' }}
              />
            </div>

            <button
              className="btn btn-outline"
              style={{ fontSize: 12, marginTop: 8 }}
              onClick={() => setSimulationParams({ opdInflowMultiplier: 1.0, doctorStaffingAdjustment: 0, nurseStaffingAdjustment: 0, dischargeSpeedupPercent: 0, additionalBeds: 0 })}
            >
              Reset Simulation to Baseline
            </button>
          </div>

          {/* Results Outcome Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, background: '#0f172a', padding: 18, borderRadius: 10, border: '1px solid #1e293b', justifyContent: 'center' }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: '#34d399', textTransform: 'uppercase' }}>Simulated Operational Impact:</h4>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ padding: 12, background: '#1e293b', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Baseline Avg Wait</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'white', marginTop: 2 }}>
                  {simulationResult.metrics.baseAvgWaitMins} mins
                </div>
              </div>

              <div style={{ padding: 12, background: '#1e293b', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Simulated Avg Wait</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: simulationResult.metrics.waitMinsDelta < 0 ? '#34d399' : simulationResult.metrics.waitMinsDelta > 0 ? '#f87171' : 'white', marginTop: 2 }}>
                  {simulationResult.metrics.simulatedAvgWaitMins} mins
                </div>
                <span style={{ fontSize: 11, color: simulationResult.metrics.waitMinsDelta < 0 ? '#34d399' : '#f87171' }}>
                  ({simulationResult.metrics.waitMinsDelta > 0 ? '+' : ''}{simulationResult.metrics.waitMinsDelta} mins)
                </span>
              </div>

              <div style={{ padding: 12, background: '#1e293b', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Baseline SLA Breaches</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'white', marginTop: 2 }}>
                  {simulationResult.metrics.baseBreaches}
                </div>
              </div>

              <div style={{ padding: 12, background: '#1e293b', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Simulated SLA Breaches</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: simulationResult.metrics.breachDelta < 0 ? '#34d399' : simulationResult.metrics.breachDelta > 0 ? '#f87171' : 'white', marginTop: 2 }}>
                  {simulationResult.metrics.simulatedBreaches}
                </div>
                <span style={{ fontSize: 11, color: simulationResult.metrics.breachDelta < 0 ? '#34d399' : '#f87171' }}>
                  ({simulationResult.metrics.breachDelta > 0 ? '+' : ''}{simulationResult.metrics.breachDelta})
                </span>
              </div>
            </div>

            {/* Capacity Relief Health Rating */}
            <div style={{ marginTop: 8, padding: 12, background: 'rgba(56, 189, 248, 0.08)', borderRadius: 8, border: '1px solid rgba(56, 189, 248, 0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                <span style={{ color: 'var(--text-muted)' }}>Simulated Flow Relief Score:</span>
                <strong style={{ color: '#38bdf8' }}>{simulationResult.metrics.capacityReliefScore} / 100</strong>
              </div>
              <div style={{ height: 6, background: '#1e293b', borderRadius: 3, overflow: 'hidden', marginTop: 6 }}>
                <div style={{ height: '100%', width: `${simulationResult.metrics.capacityReliefScore}%`, background: 'linear-gradient(90deg, #38bdf8, #10b981)' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
