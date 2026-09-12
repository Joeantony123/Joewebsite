import React, { useState } from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import { FilterBar } from '../common/FilterBar';
import { Database, FileText, Download, ShieldCheck, Search, Building2, Stethoscope } from 'lucide-react';
import { DEPARTMENTS } from '../../services/mockDataGenerator';
import { exportPatientRecordsToCsv } from '../../services/exportService';

export const DataConsolidationView: React.FC = () => {
  const { filteredRecords } = useAnalytics();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 20;

  const searched = filteredRecords.filter(r =>
    r.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.mrn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.doctorName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(searched.length / pageSize) || 1;
  const paginated = searched.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="animate-fade-in">
      <FilterBar />

      <h2 style={{ fontSize: 20, fontWeight: 700, color: 'white', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Database size={22} style={{ color: '#38bdf8' }} />
        Phase 1: Unified Clinical Data Consolidation Layer
      </h2>

      {/* Pipeline Data Source Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <FileText size={18} style={{ color: '#38bdf8' }} />
            <h4 style={{ fontSize: 14, fontWeight: 700, color: 'white' }}>Registration Data Stream</h4>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Timestamped arrival, triage levels, registration queue wait times.</p>
          <div style={{ marginTop: 10, fontSize: 11, color: '#34d399', fontWeight: 600 }}>Status: Consolidated • 100% Synced</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Stethoscope size={18} style={{ color: '#8b5cf6' }} />
            <h4 style={{ fontSize: 14, fontWeight: 700, color: 'white' }}>Consultation & Appt Stream</h4>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Appointment slots, doctor assignment, start & end timestamps.</p>
          <div style={{ marginTop: 10, fontSize: 11, color: '#34d399', fontWeight: 600 }}>Status: Consolidated • 100% Synced</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Building2 size={18} style={{ color: '#f59e0b' }} />
            <h4 style={{ fontSize: 14, fontWeight: 700, color: 'white' }}>Admission & Ward Stream</h4>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Ward ID, bed allocation, specialty mapping, admission severity.</p>
          <div style={{ marginTop: 10, fontSize: 11, color: '#34d399', fontWeight: 600 }}>Status: Consolidated • 100% Synced</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <ShieldCheck size={18} style={{ color: '#10b981' }} />
            <h4 style={{ fontSize: 14, fontWeight: 700, color: 'white' }}>Discharge & Billing Stream</h4>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Discharge order, billing clearance, bed vacation latency tracking.</p>
          <div style={{ marginTop: 10, fontSize: 11, color: '#34d399', fontWeight: 600 }}>Status: Consolidated • 100% Synced</div>
        </div>
      </div>

      {/* Raw Consolidated Dataset Table */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={18} style={{ color: '#38bdf8' }} />
              Consolidated Relational Patient Record Explorer
            </h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              Standardized relational records across Registration, Appointment, Consultation, Diagnostics, Billing, and Discharge.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Search Input */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1e293b', padding: '6px 12px', borderRadius: 8, border: '1px solid #334155' }}>
              <Search size={14} style={{ color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search patient, MRN, doctor..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                style={{ background: 'transparent', color: 'white', border: 'none', fontSize: 13, outline: 'none', width: 180 }}
              />
            </div>

            <button onClick={() => exportPatientRecordsToCsv(filteredRecords)} className="btn btn-secondary" style={{ fontSize: 12 }}>
              <Download size={14} />
              <span>Export Dataset CSV</span>
            </button>
          </div>
        </div>

        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient ID</th>
                <th>MRN</th>
                <th>Patient Name</th>
                <th>Type</th>
                <th>Department</th>
                <th>Attending Doctor</th>
                <th>Reg Wait</th>
                <th>Consult Wait</th>
                <th>Total OPD Wait</th>
                <th>IPD LOS</th>
                <th>Discharge Latency</th>
                <th>Status</th>
                <th>SLA</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map(r => {
                const dept = DEPARTMENTS.find(d => d.id === r.departmentId);

                return (
                  <tr key={r.id}>
                    <td style={{ fontFamily: 'monospace', color: '#64748b' }}>{r.id}</td>
                    <td style={{ fontFamily: 'monospace', color: '#38bdf8', fontWeight: 600 }}>{r.mrn}</td>
                    <td style={{ fontWeight: 600, color: 'white' }}>{r.patientName} ({r.age}/{r.gender})</td>
                    <td>
                      <span className={`badge ${r.patientType === 'EMERGENCY' ? 'badge-critical' : r.patientType === 'IPD' ? 'badge-warning' : 'badge-info'}`}>
                        {r.patientType}
                      </span>
                    </td>
                    <td style={{ color: dept?.color || '#94a3b8' }}>{dept?.name}</td>
                    <td>{r.doctorName}</td>
                    <td>{r.registrationWaitMins}m</td>
                    <td>{r.consultationWaitMins}m</td>
                    <td>
                      <strong style={{ color: r.totalOpdWaitMins > 25 ? '#f87171' : 'white' }}>
                        {r.totalOpdWaitMins}m
                      </strong>
                    </td>
                    <td>{r.ipdLosDays ? `${r.ipdLosDays}d` : '-'}</td>
                    <td>{r.dischargeLatencyMins ? `${r.dischargeLatencyMins}m` : '-'}</td>
                    <td>{r.status}</td>
                    <td>
                      <span className={`badge ${r.isSlaBreached ? 'badge-critical' : 'badge-optimal'}`}>
                        {r.isSlaBreached ? 'BREACHED' : 'OK'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
          <div>
            Page <strong style={{ color: 'white' }}>{currentPage}</strong> of {totalPages} ({searched.length} total results)
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="btn btn-outline"
              style={{ padding: '4px 10px', fontSize: 12, opacity: currentPage === 1 ? 0.5 : 1 }}
            >
              Previous
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="btn btn-outline"
              style={{ padding: '4px 10px', fontSize: 12, opacity: currentPage === totalPages ? 0.5 : 1 }}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
