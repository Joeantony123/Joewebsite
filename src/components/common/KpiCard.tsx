import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  unit?: string;
  targetText?: string;
  variancePercent?: number;
  varianceLabel?: string;
  status?: 'Optimal' | 'Warning' | 'Critical' | 'info';
  subtitle?: string;
  icon: React.ElementType;
  iconColor?: string;
  onClick?: () => void;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  unit,
  targetText,
  variancePercent,
  varianceLabel,
  status = 'Optimal',
  subtitle,
  icon: Icon,
  iconColor = '#06b6d4',
  onClick,
}) => {
  const getBadgeClass = () => {
    switch (status) {
      case 'Optimal': return 'badge-optimal';
      case 'Warning': return 'badge-warning';
      case 'Critical': return 'badge-critical';
      default: return 'badge-info';
    }
  };

  const isPositiveVariance = variancePercent !== undefined && variancePercent > 0;
  const isNegativeVariance = variancePercent !== undefined && variancePercent < 0;

  return (
    <div
      className={`card ${onClick ? 'card-interactive' : ''}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
    >
      <div>
        {/* Header Title & Icon */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>{title}</span>
          <div style={{ padding: 8, borderRadius: 8, background: 'rgba(30, 41, 59, 0.6)', color: iconColor }}>
            <Icon size={18} />
          </div>
        </div>

        {/* Value Display */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: '6px 0' }}>
          <span style={{ fontSize: 28, fontWeight: 800, color: 'white', letterSpacing: '-0.03em', fontFamily: 'Inter, sans-serif' }}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </span>
          {unit && <span style={{ fontSize: 14, fontWeight: 500, color: '#94a3b8' }}>{unit}</span>}
        </div>
      </div>

      {/* Variance & Target Details */}
      <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #1e293b', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {variancePercent !== undefined ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: isPositiveVariance ? '#f87171' : isNegativeVariance ? '#34d399' : '#94a3b8' }}>
            {isPositiveVariance ? <TrendingUp size={14} /> : isNegativeVariance ? <TrendingDown size={14} /> : <Minus size={14} />}
            <span>{isPositiveVariance ? '+' : ''}{variancePercent}%</span>
            <span style={{ fontSize: 11, color: '#64748b', fontWeight: 400 }}>{varianceLabel || 'vs SLA'}</span>
          </div>
        ) : (
          <span style={{ fontSize: 11, color: '#64748b' }}>{subtitle || 'Target Benchmark'}</span>
        )}

        <span className={`badge ${getBadgeClass()}`}>
          {targetText || status}
        </span>
      </div>
    </div>
  );
};
