import React from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import { DEPARTMENTS } from '../../services/mockDataGenerator';
import { Filter, RotateCcw, Search, Calendar, Building2, AlertTriangle } from 'lucide-react';

export const FilterBar: React.FC = () => {
  const { filters, setFilters, resetFilters, filteredRecords, rawRecords } = useAnalytics();

  return (
    <div className="card" style={{ padding: '14px 20px', marginBottom: 20, background: '#0f172a', borderColor: '#1e293b' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        
        {/* Left Filters Group */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#38bdf8', fontSize: 13, fontWeight: 600, marginRight: 4 }}>
            <Filter size={16} />
            <span>Control Filters:</span>
          </div>

          {/* Date Range Select */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1e293b', padding: '6px 10px', borderRadius: 8, border: '1px solid #334155' }}>
            <Calendar size={14} style={{ color: '#94a3b8' }} />
            <select
              value={filters.dateRange}
              onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value as any }))}
              style={{ background: 'transparent', color: 'white', border: 'none', fontSize: 13, cursor: 'pointer', outline: 'none' }}
            >
              <option value="today" style={{ background: '#0f172a' }}>Today's Active Flow</option>
              <option value="7days" style={{ background: '#0f172a' }}>Last 7 Days</option>
              <option value="30days" style={{ background: '#0f172a' }}>Last 30 Days</option>
            </select>
          </div>

          {/* Department Select */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1e293b', padding: '6px 10px', borderRadius: 8, border: '1px solid #334155' }}>
            <Building2 size={14} style={{ color: '#94a3b8' }} />
            <select
              value={filters.departmentId}
              onChange={(e) => setFilters(prev => ({ ...prev, departmentId: e.target.value as any }))}
              style={{ background: 'transparent', color: 'white', border: 'none', fontSize: 13, cursor: 'pointer', outline: 'none' }}
            >
              <option value="all" style={{ background: '#0f172a' }}>All Departments (8)</option>
              {DEPARTMENTS.map(d => (
                <option key={d.id} value={d.id} style={{ background: '#0f172a' }}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          {/* Patient Type Select */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1e293b', padding: '6px 10px', borderRadius: 8, border: '1px solid #334155' }}>
            <select
              value={filters.patientType}
              onChange={(e) => setFilters(prev => ({ ...prev, patientType: e.target.value as any }))}
              style={{ background: 'transparent', color: 'white', border: 'none', fontSize: 13, cursor: 'pointer', outline: 'none' }}
            >
              <option value="all" style={{ background: '#0f172a' }}>All Patient Types (OPD/IPD/Emergency)</option>
              <option value="OPD" style={{ background: '#0f172a' }}>OPD Outpatient Only</option>
              <option value="IPD" style={{ background: '#0f172a' }}>IPD Inpatient Only</option>
              <option value="EMERGENCY" style={{ background: '#0f172a' }}>Emergency Care Only</option>
            </select>
          </div>

          {/* Shift Select */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1e293b', padding: '6px 10px', borderRadius: 8, border: '1px solid #334155' }}>
            <select
              value={filters.shift}
              onChange={(e) => setFilters(prev => ({ ...prev, shift: e.target.value as any }))}
              style={{ background: 'transparent', color: 'white', border: 'none', fontSize: 13, cursor: 'pointer', outline: 'none' }}
            >
              <option value="all" style={{ background: '#0f172a' }}>All Shifts (24 Hours)</option>
              <option value="Morning" style={{ background: '#0f172a' }}>Morning Shift (06:00 - 14:00)</option>
              <option value="Afternoon" style={{ background: '#0f172a' }}>Afternoon Shift (14:00 - 22:00)</option>
              <option value="Night" style={{ background: '#0f172a' }}>Night Shift (22:00 - 06:00)</option>
            </select>
          </div>

          {/* Doctor Search input */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1e293b', padding: '6px 10px', borderRadius: 8, border: '1px solid #334155', minWidth: 180 }}>
            <Search size={14} style={{ color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="Filter doctor name..."
              value={filters.doctorSearch}
              onChange={(e) => setFilters(prev => ({ ...prev, doctorSearch: e.target.value }))}
              style={{ background: 'transparent', color: 'white', border: 'none', fontSize: 13, outline: 'none', width: '100%' }}
            />
          </div>

          {/* SLA Breach Checkbox Toggle */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: filters.onlyBreachedSla ? '#f87171' : '#94a3b8', cursor: 'pointer', padding: '6px 10px', background: filters.onlyBreachedSla ? 'rgba(239, 68, 68, 0.15)' : 'transparent', borderRadius: 8, border: '1px solid', borderColor: filters.onlyBreachedSla ? '#ef4444' : 'transparent' }}>
            <input
              type="checkbox"
              checked={filters.onlyBreachedSla}
              onChange={(e) => setFilters(prev => ({ ...prev, onlyBreachedSla: e.target.checked }))}
              style={{ accentColor: '#ef4444' }}
            />
            <AlertTriangle size={14} style={{ color: filters.onlyBreachedSla ? '#ef4444' : '#64748b' }} />
            <span>Only SLA Breached ({filteredRecords.filter(r => r.isSlaBreached).length})</span>
          </label>
        </div>

        {/* Right side Reset & Record Counter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Showing <strong style={{ color: '#38bdf8' }}>{filteredRecords.length.toLocaleString()}</strong> of {rawRecords.length.toLocaleString()} records
          </span>

          <button
            onClick={resetFilters}
            className="btn btn-outline"
            style={{ padding: '6px 10px', fontSize: 12 }}
            title="Reset Filters to Default"
          >
            <RotateCcw size={12} />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
