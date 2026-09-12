import React from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import { Users } from 'lucide-react';
import { DEPARTMENTS } from '../../services/mockDataGenerator';

export const StaffingDemandChart: React.FC = () => {
  const { staffingDemands } = useAnalytics();

  return (
    <div className="card" style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} style={{ color: '#10b981' }} />
            Time-Block Staffing Demand & Roster Optimization
          </h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Workload intensity index vs active vs required doctor and nurse roster ratios per 4-hour shift block.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        {staffingDemands.slice(0, 6).map((item, idx) => {
          const dept = DEPARTMENTS.find(d => d.id === item.departmentId);
          const isShortage = item.staffingGap > 0;

          return (
            <div
              key={idx}
              style={{
                background: '#0f172a',
                border: '1px solid #1e293b',
                borderRadius: 10,
                padding: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'white' }}>
                    {dept?.name}
                  </span>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>
                    Shift: {item.shiftName} ({item.timeBlock})
                  </div>
                </div>

                <span className={`badge ${isShortage ? 'badge-critical' : 'badge-optimal'}`}>
                  {isShortage ? `Shortage +${item.staffingGap}` : 'Balanced'}
                </span>
              </div>

              {/* Workload bar */}
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Workload Intensity:</span>
                  <strong style={{ color: item.workloadIndex > 75 ? '#f87171' : '#38bdf8' }}>{item.workloadIndex}%</strong>
                </div>
                <div style={{ height: 6, background: '#1e293b', borderRadius: 3, overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${item.workloadIndex}%`,
                      background: item.workloadIndex > 75 ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'linear-gradient(90deg, #10b981, #3b82f6)',
                    }}
                  ></div>
                </div>
              </div>

              {/* Doctors & Nurses comparison grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12 }}>
                <div style={{ padding: 8, background: '#1e293b', borderRadius: 6 }}>
                  <div style={{ color: '#94a3b8', fontSize: 10 }}>DOCTORS</div>
                  <div style={{ marginTop: 2, display: 'flex', alignItems: 'baseline', gap: 4 }}>
                    <span style={{ fontWeight: 700, color: 'white', fontSize: 15 }}>{item.currentDoctors} Active</span>
                    <span style={{ fontSize: 10, color: '#64748b' }}>/ {item.recommendedDoctors} Req</span>
                  </div>
                </div>

                <div style={{ padding: 8, background: '#1e293b', borderRadius: 6 }}>
                  <div style={{ color: '#94a3b8', fontSize: 10 }}>NURSES</div>
                  <div style={{ marginTop: 2, display: 'flex', alignItems: 'baseline', gap: 4 }}>
                    <span style={{ fontWeight: 700, color: 'white', fontSize: 15 }}>{item.currentNurses} Active</span>
                    <span style={{ fontSize: 10, color: '#64748b' }}>/ {item.recommendedNurses} Req</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
