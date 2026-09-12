import React from 'react';
import { AnalyticsProvider, useAnalytics } from './context/AnalyticsContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { AlertBanner } from './components/layout/AlertBanner';
import { LeadershipDashboard } from './components/views/LeadershipDashboard';
import { BottleneckAnalytics } from './components/views/BottleneckAnalytics';
import { BedCapacityView } from './components/views/BedCapacityView';
import { StaffingOptimizer } from './components/views/StaffingOptimizer';
import { PredictiveAlertsView } from './components/views/PredictiveAlertsView';
import { DataConsolidationView } from './components/views/DataConsolidationView';
import './styles/index.css';

const MainContent: React.FC = () => {
  const { activeTab } = useAnalytics();

  const renderView = () => {
    switch (activeTab) {
      case 'leadership': return <LeadershipDashboard />;
      case 'bottlenecks': return <BottleneckAnalytics />;
      case 'beds': return <BedCapacityView />;
      case 'staffing': return <StaffingOptimizer />;
      case 'predictive': return <PredictiveAlertsView />;
      case 'data': return <DataConsolidationView />;
      default: return <LeadershipDashboard />;
    }
  };

  return (
    <div className="layout-container">
      <Sidebar />
      <div className="main-wrapper">
        <Header />
        <AlertBanner />
        <main className="content-body">
          {renderView()}
        </main>
      </div>
    </div>
  );
};

export function App() {
  return (
    <AnalyticsProvider>
      <MainContent />
    </AnalyticsProvider>
  );
}

export default App;
