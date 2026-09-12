import React from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import { Clock, ChevronRight, UserCheck, Stethoscope, TestTube, CreditCard, Home } from 'lucide-react';

export const FlowPipeline: React.FC = () => {
  const { stageDelays, setActiveTab } = useAnalytics();

  const getStageIcon = (stageId: string) => {
    switch (stageId) {
      case 'registration': return UserCheck;
      case 'consultation': return Stethoscope;
      case 'diagnostics': return TestTube;
      case 'billing': return CreditCard;
      case 'discharge_clearing': return Home;
      default: return Clock;
    }
  };

  return (
    <div className="card" style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white' }}>Patient Flow Touchpoint Pipeline</h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Stage-by-stage wait time, queue length, and bottleneck SLA compliance
          </p>
        </div>
        <button className="btn btn-outline" style={{ fontSize: 12 }} onClick={() => setActiveTab('bottlenecks')}>
          <span>Detailed Flow Analytics</span>
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Touchpoint Steps Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
        {stageDelays.map((stage, idx) => {
          const Icon = getStageIcon(stage.stageId);
          const isCritical = stage.status === 'Critical';
          const isWarning = stage.status === 'Warning';

          const borderColor = isCritical ? '#ef4444' : isWarning ? '#f59e0b' : '#10b981';
          const bgGlow = isCritical ? 'rgba(239, 68, 68, 0.08)' : isWarning ? 'rgba(245, 158, 11, 0.08)' : 'rgba(16, 185, 129, 0.05)';

          return (
            <div
              key={stage.stageId}
              style={{
                background: bgGlow,
                border: `1px solid ${borderColor}`,
                borderRadius: 10,
                padding: 16,
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                {/* Stage Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ padding: 6, borderRadius: 6, background: '#1e293b', color: borderColor }}>
                      <Icon size={16} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'white' }}>
                      Stage {idx + 1}
                    </span>
                  </div>

                  <span className={`badge ${isCritical ? 'badge-critical' : isWarning ? 'badge-warning' : 'badge-optimal'}`}>
                    {stage.status}
                  </span>
                </div>

                <div style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0', marginBottom: 12, minHeight: 32 }}>
                  {stage.stageName.replace(/^\d+\.\s*/, '')}
                </div>

                {/* Delay Value */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 8 }}>
                  <span style={{ fontSize: 24, fontWeight: 800, color: isCritical ? '#f87171' : isWarning ? '#fbbf24' : 'white' }}>
                    {stage.avgDelayMins}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>mins avg</span>
                  <span style={{ fontSize: 11, color: '#64748b', marginLeft: 'auto' }}>Target: {stage.targetMins}m</span>
                </div>
              </div>

              {/* Footer Metrics */}
              <div style={{ paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: 'var(--text-muted)' }}>
                  Queue: <strong style={{ color: 'white' }}>{stage.queueLength}</strong>
                </span>
                <span style={{ color: isCritical ? '#f87171' : 'var(--text-muted)' }}>
                  Breach: <strong style={{ color: isCritical ? '#f87171' : '#34d399' }}>{stage.slaBreachPercentage}%</strong>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
