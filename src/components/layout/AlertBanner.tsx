import React from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import { AlertOctagon, CheckCircle2, ArrowRight } from 'lucide-react';

export const AlertBanner: React.FC = () => {
  const { alerts, acknowledgeAlert, setActiveTab } = useAnalytics();

  const unackCritical = alerts.filter(a => !a.isAcknowledged && a.severity === 'critical');
  if (unackCritical.length === 0) return null;

  const currentAlert = unackCritical[0];

  return (
    <div
      className="glow-red animate-fade-in"
      style={{
        background: 'linear-gradient(135deg, rgba(153, 27, 27, 0.95), rgba(127, 29, 29, 0.95))',
        borderBottom: '1px solid #ef4444',
        padding: '10px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        color: 'white',
        fontSize: 13,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <AlertOctagon size={20} className="pulse-dot" style={{ color: '#fca5a5' }} />
        <div>
          <span style={{ fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', marginRight: 8, background: '#ef4444', padding: '2px 6px', borderRadius: 4, fontSize: 10 }}>
            CRITICAL CONGESTION ALERT
          </span>
          <strong>{currentAlert.title}:</strong> {currentAlert.message}
          <span style={{ color: '#fca5a5', marginLeft: 8, fontStyle: 'italic' }}>
            Action: {currentAlert.recommendedAction}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          onClick={() => setActiveTab('predictive')}
          className="btn btn-secondary"
          style={{ padding: '4px 10px', fontSize: 12, background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)' }}
        >
          <span>View Alerts & Simulator</span>
          <ArrowRight size={12} />
        </button>

        <button
          onClick={() => acknowledgeAlert(currentAlert.id)}
          className="btn btn-outline"
          style={{ padding: '4px 10px', fontSize: 12, color: 'white', borderColor: 'rgba(255,255,255,0.4)' }}
        >
          <CheckCircle2 size={14} />
          <span>Acknowledge</span>
        </button>
      </div>
    </div>
  );
};
