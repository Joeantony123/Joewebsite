import React from 'react';
import { useAnalytics, type DashboardTab } from '../../context/AnalyticsContext';
import {
  LayoutDashboard,
  Clock,
  BedDouble,
  Users,
  AlertTriangle,
  Database,
  Building2,
  ChevronRight,
  Activity,
} from 'lucide-react';

interface NavItem {
  id: DashboardTab;
  label: string;
  sublabel: string;
  icon: React.ElementType;
  badge?: number | string;
  badgeColor?: string;
}

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, alerts, beds } = useAnalytics();

  const unackAlertsCount = alerts.filter(a => !a.isAcknowledged).length;
  const occupiedBedsCount = beds.filter(b => b.status === 'Occupied' || b.status === 'Discharge Pending').length;

  const navItems: NavItem[] = [
    {
      id: 'leadership',
      label: 'Leadership Dashboard',
      sublabel: 'KPI scorecards & monthly trends',
      icon: LayoutDashboard,
    },
    {
      id: 'bottlenecks',
      label: 'Flow Bottleneck Analytics',
      sublabel: 'OPD wait times & stage delays',
      icon: Clock,
    },
    {
      id: 'beds',
      label: 'Bed Capacity Optimization',
      sublabel: 'Ward bed map & discharge latency',
      icon: BedDouble,
      badge: `${occupiedBedsCount}/${beds.length}`,
      badgeColor: '#38bdf8',
    },
    {
      id: 'staffing',
      label: 'Staffing & Time-Block Demand',
      sublabel: 'Shift workload & nurse ratios',
      icon: Users,
    },
    {
      id: 'predictive',
      label: 'Predictive Alerts & Simulator',
      sublabel: 'Early warning & Scenario What-If',
      icon: AlertTriangle,
      badge: unackAlertsCount > 0 ? unackAlertsCount : undefined,
      badgeColor: '#ef4444',
    },
    {
      id: 'data',
      label: 'Consolidated Data Layer',
      sublabel: 'Standardized schemas & raw logs',
      icon: Database,
    },
  ];

  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <div style={{ padding: '20px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg, #0284c7, #2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 4px 12px rgba(2, 132, 199, 0.4)' }}>
          <Building2 size={22} />
        </div>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: 'white', lineHeight: 1.2 }}>MedOps 360</h2>
          <span style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>Patient Flow Intelligence</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav style={{ padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 8px 8px 8px' }}>
          ANALYTICAL MODULES
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid',
                borderColor: isActive ? 'rgba(56, 189, 248, 0.3)' : 'transparent',
                background: isActive ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(30, 41, 59, 0.8))' : 'transparent',
                color: isActive ? '#38bdf8' : 'var(--text-muted)',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.background = 'rgba(30, 41, 59, 0.4)';
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.background = 'transparent';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Icon size={18} style={{ color: isActive ? '#38bdf8' : '#64748b' }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: isActive ? 600 : 500, color: isActive ? 'white' : 'var(--text-muted)' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: 10, color: '#64748b' }}>{item.sublabel}</div>
                </div>
              </div>

              {item.badge ? (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 12,
                    background: item.badgeColor || '#38bdf8',
                    color: 'white',
                  }}
                >
                  {item.badge}
                </span>
              ) : isActive ? (
                <ChevronRight size={14} style={{ color: '#38bdf8' }} />
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Footer info */}
      <div style={{ padding: 16, borderTop: '1px solid var(--border-color)', background: '#090d16' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Activity size={14} style={{ color: '#10b981' }} />
          <span style={{ fontSize: 11, color: '#94a3b8' }}>System Status: Operational</span>
        </div>
        <div style={{ fontSize: 10, color: '#475569', marginTop: 4 }}>
          Engine Version 2.4.0 • OPD/IPD Unified
        </div>
      </div>
    </aside>
  );
};
