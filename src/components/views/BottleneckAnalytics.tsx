import React from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import { FilterBar } from '../common/FilterBar';
import { FlowPipeline } from '../visualizers/FlowPipeline';
import { PeakHourHeatmap } from '../visualizers/PeakHourHeatmap';
import { Clock, Stethoscope, ShieldAlert } from 'lucide-react';
import { DEPARTMENTS } from '../../services/mockDataGenerator';

export const BottleneckAnalytics: React.FC = () => {
  const { doctorPerformance, filteredRecords } = useAnalytics();

  const breachedPatients = filteredRecords.filter(r => r.isSlaBreached).slice(0, 15);

  return (
    <div className="animate-fade-in">
      <FilterBar />

      <h2 style={{ fontSize: 20, fontWeight: 700, color: 'white', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Clock size={22} style={{ color: '#f43f5e' }} />
        Phase 2: Flow Bottleneck & Delay Analytics
      </h2>

      {/* Touchpoint Flow Pipeline */}
      <FlowPipeline />

      {/* Peak Hour Heatmap */}
      <PeakHourHeatmap />

      {/* Doctor Performance & SLA Breakdown */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Stethoscope size={18} style={{ color: '#38bdf8' }} />
              Physician Consultation Velocity & SLA Compliance
            </h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              Doctor-level breakdown of consultation length vs queue wait times.
            </p>
          </div>
        </div>

        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Doctor Name</th>
                <th>Department</th>
                <th>Patients Seen</th>
                <th>Avg Consult Time</th>
                <th>Avg Wait for Consult</th>
                <th>SLA Compliance</th>
                <th>Performance Status</th>
              </tr>
            </thead>
            <tbody>
              {doctorPerformance.map(doc => {
                const dept = DEPARTMENTS.find(d => d.id === doc.departmentId);
                const isBreachHigh = doc.slaComplianceRate < 85;

                return (
                  <tr key={doc.doctorId}>
                    <td style={{ fontWeight: 700, color: 'white' }}>{doc.doctorName}</td>
                    <td style={{ color: dept?.color || '#94a3b8' }}>{dept?.name || doc.departmentId}</td>
                    <td>{doc.patientCount}</td>
                    <td>{doc.avgConsultMins} mins</td>
                    <td>
                      <span className={`badge ${doc.avgWaitMins > 25 ? 'badge-critical' : doc.avgWaitMins > 20 ? 'badge-warning' : 'badge-optimal'}`}>
                        {doc.avgWaitMins} mins
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: isBreachHigh ? '#f87171' : '#34d399' }}>
                        {doc.slaComplianceRate}%
                      </strong>
                    </td>
                    <td>
                      <span className={`badge ${isBreachHigh ? 'badge-critical' : 'badge-optimal'}`}>
                        {isBreachHigh ? 'Bottleneck Risk' : 'Optimal Velocity'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* SLA Breach Patient Activity Log */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldAlert size={18} style={{ color: '#ef4444' }} />
              Active SLA Breach & Bottleneck Log ({filteredRecords.filter(r => r.isSlaBreached).length} Total Breaches)
            </h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              List of recent patients experiencing delays exceeding SLA benchmarks.
            </p>
          </div>
        </div>

        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient MRN</th>
                <th>Name</th>
                <th>Type</th>
                <th>Department</th>
                <th>Doctor</th>
                <th>Reg Wait</th>
                <th>Consult Wait</th>
                <th>Total OPD Wait</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {breachedPatients.map(p => {
                const dept = DEPARTMENTS.find(d => d.id === p.departmentId);
                return (
                  <tr key={p.id}>
                    <td style={{ fontFamily: 'monospace', color: '#38bdf8' }}>{p.mrn}</td>
                    <td style={{ fontWeight: 600, color: 'white' }}>{p.patientName}</td>
                    <td>
                      <span className="badge badge-info">{p.patientType}</span>
                    </td>
                    <td style={{ color: dept?.color || '#94a3b8' }}>{dept?.name}</td>
                    <td>{p.doctorName}</td>
                    <td>{p.registrationWaitMins}m</td>
                    <td>{p.consultationWaitMins}m</td>
                    <td>
                      <span className="badge badge-critical" style={{ fontSize: 12 }}>
                        {p.totalOpdWaitMins} mins
                      </span>
                    </td>
                    <td>{p.status}</td>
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
