import React from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import { FilterBar } from '../common/FilterBar';
import { StaffingDemandChart } from '../visualizers/StaffingDemandChart';
import { Users, UserPlus } from 'lucide-react';
import { DEPARTMENTS } from '../../services/mockDataGenerator';

export const StaffingOptimizer: React.FC = () => {
  const { staffingDemands } = useAnalytics();

  const totalGap = staffingDemands.reduce((acc, s) => acc + (s.staffingGap > 0 ? s.staffingGap : 0), 0);

  return (
    <div className="animate-fade-in">
      <FilterBar />

      <h2 style={{ fontSize: 20, fontWeight: 700, color: 'white', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Users size={22} style={{ color: '#10b981' }} />
        Phase 3: Staffing Demand & Time-Block Capacity Indicators
      </h2>

      {/* Summary KPI Pills */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Staffing Shortage Alert</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: totalGap > 0 ? '#f87171' : '#34d399', marginTop: 4 }}>
            {totalGap > 0 ? `+${totalGap} Staff Needed` : 'Fully Staffed'}
          </div>
          <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
            Across active time-blocks
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Peak Demand Time-Block</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#fbbf24', marginTop: 4 }}>
            07:00 - 11:00 AM
          </div>
          <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
            High OPD arrival velocity
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Standard Nurse Ratio</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#38bdf8', marginTop: 4 }}>
            1 : 4 OPD / 1 : 2 ICU
          </div>
          <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
            Clinical Safety SLA Target
          </div>
        </div>
      </div>

      {/* Staffing Demand Visualizer Chart */}
      <StaffingDemandChart />

      {/* Roster Optimization Action Recommendations Table */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
              <UserPlus size={18} style={{ color: '#38bdf8' }} />
              AI-Recommended Roster Shifts & Re-allocations
            </h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              Dynamic staffing adjustments based on predicted hourly inflow.
            </p>
          </div>
        </div>

        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Time Block</th>
                <th>Shift</th>
                <th>Current Doctors</th>
                <th>Rec. Doctors</th>
                <th>Current Nurses</th>
                <th>Rec. Nurses</th>
                <th>Gap Status</th>
                <th>Recommended Action</th>
              </tr>
            </thead>
            <tbody>
              {staffingDemands.map((item, idx) => {
                const dept = DEPARTMENTS.find(d => d.id === item.departmentId);
                const isGap = item.staffingGap > 0;

                return (
                  <tr key={idx}>
                    <td style={{ fontWeight: 700, color: 'white' }}>{dept?.name}</td>
                    <td>{item.timeBlock}</td>
                    <td>{item.shiftName}</td>
                    <td>{item.currentDoctors}</td>
                    <td><strong style={{ color: '#38bdf8' }}>{item.recommendedDoctors}</strong></td>
                    <td>{item.currentNurses}</td>
                    <td><strong style={{ color: '#38bdf8' }}>{item.recommendedNurses}</strong></td>
                    <td>
                      <span className={`badge ${isGap ? 'badge-critical' : 'badge-optimal'}`}>
                        {isGap ? `+${item.staffingGap} Needed` : 'Optimal'}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: isGap ? '#fca5a5' : '#94a3b8' }}>
                      {isGap ? `Re-assign float nurse & +1 doctor from consultation pool` : `Roster balanced`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
