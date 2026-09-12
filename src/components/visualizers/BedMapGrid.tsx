import React, { useState } from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import type { Bed } from '../../types/analytics';
import { BedDouble } from 'lucide-react';
import { DEPARTMENTS } from '../../services/mockDataGenerator';

export const BedMapGrid: React.FC = () => {
  const { beds, wards, toggleBedStatus } = useAnalytics();
  const [selectedWardId, setSelectedWardId] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);

  const filteredBeds = beds.filter(b => {
    if (selectedWardId !== 'all' && b.wardId !== selectedWardId) return false;
    if (selectedStatusFilter !== 'all' && b.status !== selectedStatusFilter) return false;
    return true;
  });

  const getStatusColor = (status: Bed['status']) => {
    switch (status) {
      case 'Occupied': return { bg: '#ef4444', text: '#fca5a5', border: '#b91c1c' };
      case 'Vacant': return { bg: '#10b981', text: '#a7f3d0', border: '#047857' };
      case 'Discharge Pending': return { bg: '#f59e0b', text: '#fde68a', border: '#b45309' };
      case 'Cleaning': return { bg: '#3b82f6', text: '#bfdbfe', border: '#1d4ed8' };
      default: return { bg: '#6b7280', text: '#e5e7eb', border: '#374151' };
    }
  };

  return (
    <div className="card" style={{ marginBottom: 24 }}>
      {/* Header & Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
            <BedDouble size={18} style={{ color: '#38bdf8' }} />
            Interactive Ward & Bed Map Visualizer
          </h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Real-time occupancy status per ward. Click any bed tile to change status or inspect patient details.
          </p>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <select
            value={selectedWardId}
            onChange={(e) => setSelectedWardId(e.target.value)}
            style={{ background: '#1e293b', color: 'white', border: '1px solid #334155', padding: '6px 12px', borderRadius: 8, fontSize: 13 }}
          >
            <option value="all">All Wards ({wards.length})</option>
            {wards.map(w => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.occupiedBeds}/{w.totalBeds} Occupied)
              </option>
            ))}
          </select>

          <select
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value)}
            style={{ background: '#1e293b', color: 'white', border: '1px solid #334155', padding: '6px 12px', borderRadius: 8, fontSize: 13 }}
          >
            <option value="all">All Bed Statuses</option>
            <option value="Occupied">Occupied Beds</option>
            <option value="Discharge Pending">Discharge Pending</option>
            <option value="Vacant">Vacant Beds</option>
            <option value="Cleaning">Cleaning / Turnover</option>
          </select>
        </div>
      </div>

      {/* Legend Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16, padding: '10px 14px', background: '#0f172a', borderRadius: 8, fontSize: 12, flexWrap: 'wrap' }}>
        <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Legend:</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: '#ef4444' }}></span>
          <span>Occupied ({beds.filter(b => b.status === 'Occupied').length})</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: '#f59e0b' }}></span>
          <span>Discharge Pending ({beds.filter(b => b.status === 'Discharge Pending').length})</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: '#10b981' }}></span>
          <span>Vacant ({beds.filter(b => b.status === 'Vacant').length})</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: '#3b82f6' }}></span>
          <span>Cleaning ({beds.filter(b => b.status === 'Cleaning').length})</span>
        </div>
      </div>

      {/* 2D Bed Tiles Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 10, maxHeight: 420, overflowY: 'auto', paddingRight: 4 }}>
        {filteredBeds.map(bed => {
          const style = getStatusColor(bed.status);
          const dept = DEPARTMENTS.find(d => d.id === bed.departmentId);

          return (
            <div
              key={bed.id}
              onClick={() => setSelectedBed(bed)}
              style={{
                background: '#1e293b',
                border: `1.5px solid ${style.border}`,
                borderRadius: 8,
                padding: 10,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                position: 'relative',
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.04)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1.0)'}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'white', fontFamily: 'monospace' }}>
                  {bed.bedNumber}
                </span>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: style.bg }}></span>
              </div>

              <div style={{ fontSize: 10, color: dept?.color || '#94a3b8', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {bed.type}
              </div>

              <div style={{ fontSize: 11, fontWeight: 600, color: style.text, marginTop: 4 }}>
                {bed.status === 'Occupied' ? (bed.currentPatientName?.split(' ')[0] || 'Patient') : bed.status}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Detail Window if bed clicked */}
      {selectedBed && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
          <div className="card" style={{ width: 440, background: '#111827', borderColor: '#334155', boxShadow: '0 20px 40px rgba(0,0,0,0.8)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, borderBottom: '1px solid #1e293b', paddingBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BedDouble size={20} style={{ color: '#38bdf8' }} />
                <div>
                  <h4 style={{ fontSize: 16, fontWeight: 700, color: 'white' }}>Bed {selectedBed.bedNumber}</h4>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selectedBed.wardName} • {selectedBed.type}</span>
                </div>
              </div>
              <button className="btn btn-outline" style={{ padding: '2px 8px' }} onClick={() => setSelectedBed(null)}>✕</button>
            </div>

            {/* Bed Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#0f172a', borderRadius: 6 }}>
                <span style={{ color: 'var(--text-muted)' }}>Status:</span>
                <span style={{ fontWeight: 700, color: getStatusColor(selectedBed.status).text }}>{selectedBed.status}</span>
              </div>

              {selectedBed.currentPatientName && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#0f172a', borderRadius: 6 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Patient Name:</span>
                    <strong style={{ color: 'white' }}>{selectedBed.currentPatientName} ({selectedBed.currentPatientMrn})</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#0f172a', borderRadius: 6 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Attending Physician:</span>
                    <span style={{ color: '#38bdf8' }}>{selectedBed.attendingDoctor}</span>
                  </div>
                </>
              )}
            </div>

            {/* Change Bed Status Buttons */}
            <div style={{ borderTop: '1px solid #1e293b', paddingTop: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 8 }}>
                Quick Status Override:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  onClick={() => { toggleBedStatus(selectedBed.id, 'Vacant'); setSelectedBed(null); }}
                  className="btn btn-outline"
                  style={{ borderColor: '#10b981', color: '#34d399', fontSize: 12 }}
                >
                  Set Vacant
                </button>
                <button
                  onClick={() => { toggleBedStatus(selectedBed.id, 'Cleaning'); setSelectedBed(null); }}
                  className="btn btn-outline"
                  style={{ borderColor: '#3b82f6', color: '#60a5fa', fontSize: 12 }}
                >
                  Set Cleaning
                </button>
                <button
                  onClick={() => { toggleBedStatus(selectedBed.id, 'Discharge Pending'); setSelectedBed(null); }}
                  className="btn btn-outline"
                  style={{ borderColor: '#f59e0b', color: '#fbbf24', fontSize: 12 }}
                >
                  Discharge Pending
                </button>
                <button
                  onClick={() => { toggleBedStatus(selectedBed.id, 'Occupied'); setSelectedBed(null); }}
                  className="btn btn-outline"
                  style={{ borderColor: '#ef4444', color: '#f87171', fontSize: 12 }}
                >
                  Set Occupied
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
