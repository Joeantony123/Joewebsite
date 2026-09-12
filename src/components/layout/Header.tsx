import React, { useState, useEffect } from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import { RefreshCw, Download, Printer, Clock, ShieldCheck } from 'lucide-react';
import { exportPatientRecordsToCsv, printExecutiveReport } from '../../services/exportService';

export const Header: React.FC = () => {
  const { kpiSummary, departmentScorecards, filteredRecords, regenerateDataset } = useAnalytics();
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="glass-panel" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0, padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 30 }}>
      {/* Title & Live Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #38bdf8, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Clinical Operations & Patient Flow Analytics
            </h1>
            <span className="badge badge-optimal">
              <span className="pulse-dot" style={{ backgroundColor: '#10b981', color: '#10b981' }}></span>
              LIVE DATA STREAM
            </span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Hospital Command Center • Multi-Department OPD & IPD Performance Layer
          </p>
        </div>
      </div>

      {/* Quick Summary Pill & Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {/* Real-time Clock */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: '#0f172a', borderRadius: 8, border: '1px solid #1e293b', fontSize: 13, fontFamily: 'monospace', color: '#38bdf8' }}>
          <Clock size={14} />
          <span>{timeStr || '08:15:00 AM'}</span>
        </div>

        {/* SLA Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'rgba(16, 185, 129, 0.08)', borderRadius: 8, border: '1px solid rgba(16, 185, 129, 0.2)', fontSize: 13 }}>
          <ShieldCheck size={15} style={{ color: '#10b981' }} />
          <span style={{ color: 'var(--text-muted)' }}>SLA Compliance:</span>
          <strong style={{ color: '#34d399' }}>{kpiSummary.slaComplianceRate}%</strong>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={regenerateDataset}
            className="btn btn-outline"
            title="Refresh Synthetic HIS Data"
          >
            <RefreshCw size={14} />
            <span>Resync HIS</span>
          </button>

          <button
            onClick={() => exportPatientRecordsToCsv(filteredRecords)}
            className="btn btn-secondary"
            title="Download CSV Records"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => printExecutiveReport(kpiSummary, departmentScorecards)}
            className="btn btn-primary"
            title="Print Executive Briefing Document"
          >
            <Printer size={14} />
            <span>Executive Report</span>
          </button>
        </div>
      </div>
    </header>
  );
};
