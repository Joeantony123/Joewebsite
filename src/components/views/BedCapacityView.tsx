import React from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import { FilterBar } from '../common/FilterBar';
import { BedMapGrid } from '../visualizers/BedMapGrid';
import { BedDouble, Building } from 'lucide-react';
import { DEPARTMENTS } from '../../services/mockDataGenerator';

export const BedCapacityView: React.FC = () => {
  const { wards, beds, filteredRecords } = useAnalytics();

  const totalBedsCount = beds.length;
  const occupiedBedsCount = beds.filter(b => b.status === 'Occupied').length;
  const pendingDischargeCount = beds.filter(b => b.status === 'Discharge Pending').length;
  const vacantBedsCount = beds.filter(b => b.status === 'Vacant').length;
  const cleaningBedsCount = beds.filter(b => b.status === 'Cleaning').length;

  const overallOccupancy = totalBedsCount > 0 ? ((occupiedBedsCount + pendingDischargeCount) / totalBedsCount) * 100 : 0;

  // Discharge Latency records
  const dischargeRecords = filteredRecords.filter(r => r.dischargeLatencyMins !== undefined && r.dischargeLatencyMins > 0);
  const avgDischargeLatency = Math.round(
    dischargeRecords.reduce((acc, r) => acc + (r.dischargeLatencyMins || 0), 0) / Math.max(1, dischargeRecords.length)
  );

  return (
    <div className="animate-fade-in">
      <FilterBar />

      <h2 style={{ fontSize: 20, fontWeight: 700, color: 'white', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <BedDouble size={22} style={{ color: '#38bdf8' }} />
        Phase 3: IPD Bed Capacity & Ward Utilization Analytics
      </h2>

      {/* Top Occupancy Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Overall Occupancy Rate</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: overallOccupancy > 85 ? '#f87171' : '#38bdf8', marginTop: 4 }}>
            {overallOccupancy.toFixed(1)}%
          </div>
          <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
            {occupiedBedsCount + pendingDischargeCount} / {totalBedsCount} Beds In Use
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Discharge Pending Beds</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#fbbf24', marginTop: 4 }}>
            {pendingDischargeCount}
          </div>
          <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
            Awaiting Billing / Bed Vacate
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Vacant Ready Beds</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#34d399', marginTop: 4 }}>
            {vacantBedsCount}
          </div>
          <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
            Available for Direct Admission
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Bed Turnover Cleaning</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#60a5fa', marginTop: 4 }}>
            {cleaningBedsCount}
          </div>
          <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
            Sanitization in Progress
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Avg Discharge Latency</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: avgDischargeLatency > 90 ? '#f87171' : 'white', marginTop: 4 }}>
            {avgDischargeLatency} mins
          </div>
          <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
            Order to Bed Released Target: 60m
          </div>
        </div>
      </div>

      {/* Interactive 2D Bed Map Visualizer Grid */}
      <BedMapGrid />

      {/* Ward Specialty Breakdown Grid */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Building size={18} style={{ color: '#8b5cf6' }} />
              Ward Capacity & Specialty Breakdown
            </h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              Occupancy, discharge pending, and turnover per clinical ward.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {wards.map(ward => {
            const dept = DEPARTMENTS.find(d => d.id === ward.departmentId);
            const isHighOcc = ward.occupancyRate > 85;

            return (
              <div
                key={ward.id}
                style={{
                  background: '#0f172a',
                  border: '1px solid #1e293b',
                  borderRadius: 10,
                  padding: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 700, color: 'white' }}>{ward.name}</h4>
                    <span style={{ fontSize: 11, color: dept?.color || '#94a3b8' }}>{ward.type} Unit</span>
                  </div>

                  <span className={`badge ${isHighOcc ? 'badge-critical' : ward.occupancyRate > 75 ? 'badge-warning' : 'badge-optimal'}`}>
                    {ward.occupancyRate}% Occ
                  </span>
                </div>

                {/* Progress bar */}
                <div style={{ height: 8, background: '#1e293b', borderRadius: 4, overflow: 'hidden', marginBottom: 12 }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${ward.occupancyRate}%`,
                      background: isHighOcc ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : 'linear-gradient(90deg, #10b981, #3b82f6)',
                    }}
                  ></div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, fontSize: 11, textAlign: 'center' }}>
                  <div style={{ background: '#1e293b', padding: 6, borderRadius: 6 }}>
                    <div style={{ color: '#94a3b8' }}>Occupied</div>
                    <strong style={{ color: 'white' }}>{ward.occupiedBeds}</strong>
                  </div>
                  <div style={{ background: '#1e293b', padding: 6, borderRadius: 6 }}>
                    <div style={{ color: '#94a3b8' }}>Pending</div>
                    <strong style={{ color: '#fbbf24' }}>{ward.dischargePendingBeds}</strong>
                  </div>
                  <div style={{ background: '#1e293b', padding: 6, borderRadius: 6 }}>
                    <div style={{ color: '#94a3b8' }}>Vacant</div>
                    <strong style={{ color: '#34d399' }}>{ward.vacantBeds}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
