import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import type {
  PatientRecord,
  Ward,
  Bed,
  OperationsFilterState,
  ConsolidatedKpiSummary,
  StageDelaySummary,
  PeakHourMetrics,
  OperationsScorecard,
  StaffingDemand,
  CongestionAlert,
  ScenarioSimulationParams,
  DepartmentId,
} from '../types/analytics';
import {
  generateSyntheticDataset,
  generateSyntheticWardsAndBeds,
  DEPARTMENTS,
} from '../services/mockDataGenerator';
import {
  filterPatientRecords,
  computeConsolidatedKpis,
} from '../services/dataConsolidator';
import {
  computeStageDelays,
  computePeakHourMetrics,
  computeDepartmentScorecards,
  generateMonthlyTrends,
  computeDoctorPerformance,
  type MonthlyTrendData,
} from '../services/analyticsEngine';
import {
  computeStaffingDemand,
  generateCongestionAlerts,
  runWhatIfSimulation,
} from '../services/predictiveEngine';

export type DashboardTab =
  | 'leadership'
  | 'bottlenecks'
  | 'beds'
  | 'staffing'
  | 'predictive'
  | 'data';

interface AnalyticsContextType {
  activeTab: DashboardTab;
  setActiveTab: (tab: DashboardTab) => void;
  filters: OperationsFilterState;
  setFilters: React.Dispatch<React.SetStateAction<OperationsFilterState>>;
  resetFilters: () => void;
  
  // Datasets
  rawRecords: PatientRecord[];
  filteredRecords: PatientRecord[];
  wards: Ward[];
  beds: Bed[];
  alerts: CongestionAlert[];
  acknowledgeAlert: (alertId: string) => void;
  
  // Computed Analytics
  kpiSummary: ConsolidatedKpiSummary;
  stageDelays: StageDelaySummary[];
  peakHourMetrics: PeakHourMetrics[];
  departmentScorecards: OperationsScorecard[];
  monthlyTrends: MonthlyTrendData[];
  staffingDemands: StaffingDemand[];
  doctorPerformance: Array<{ doctorId: string; doctorName: string; departmentId: string; patientCount: number; avgConsultMins: number; avgWaitMins: number; slaComplianceRate: number }>;
  
  // Simulation
  simulationParams: ScenarioSimulationParams;
  setSimulationParams: React.Dispatch<React.SetStateAction<ScenarioSimulationParams>>;
  simulationResult: ReturnType<typeof runWhatIfSimulation>;
  
  // Data actions
  regenerateDataset: () => void;
  toggleBedStatus: (bedId: string, newStatus: Bed['status']) => void;
  selectedDepartmentId: 'all' | DepartmentId;
  setSelectedDepartmentId: (deptId: 'all' | DepartmentId) => void;
}

const defaultFilters: OperationsFilterState = {
  dateRange: '30days',
  departmentId: 'all',
  patientType: 'all',
  shift: 'all',
  doctorSearch: '',
  onlyBreachedSla: false,
};

const defaultSimulationParams: ScenarioSimulationParams = {
  opdInflowMultiplier: 1.0,
  doctorStaffingAdjustment: 0,
  nurseStaffingAdjustment: 0,
  dischargeSpeedupPercent: 0,
  additionalBeds: 0,
};

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined);

export const AnalyticsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('leadership');
  const [filters, setFilters] = useState<OperationsFilterState>(defaultFilters);
  const [simulationParams, setSimulationParams] = useState<ScenarioSimulationParams>(defaultSimulationParams);

  // Initialize Raw Data
  const [rawRecords, setRawRecords] = useState<PatientRecord[]>(() => generateSyntheticDataset(950));
  const { wards: initialWards, beds: initialBeds } = useMemo(
    () => generateSyntheticWardsAndBeds(rawRecords),
    [rawRecords]
  );
  const [beds, setBeds] = useState<Bed[]>(initialBeds);
  const [wards, setWards] = useState<Ward[]>(initialWards);

  // Alerts
  const [alerts, setAlerts] = useState<CongestionAlert[]>(() => generateCongestionAlerts(rawRecords, initialBeds));

  useEffect(() => {
    setAlerts(generateCongestionAlerts(rawRecords, beds));
  }, [rawRecords, beds]);

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, isAcknowledged: true } : a));
  };

  const regenerateDataset = () => {
    const newRecords = generateSyntheticDataset(950);
    const { wards: w, beds: b } = generateSyntheticWardsAndBeds(newRecords);
    setRawRecords(newRecords);
    setWards(w);
    setBeds(b);
  };

  const toggleBedStatus = (bedId: string, newStatus: Bed['status']) => {
    setBeds(prev => prev.map(b => b.id === bedId ? { ...b, status: newStatus } : b));
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
  };

  const setSelectedDepartmentId = (deptId: 'all' | DepartmentId) => {
    setFilters(prev => ({ ...prev, departmentId: deptId }));
  };

  // Filtered Records
  const filteredRecords = useMemo(
    () => filterPatientRecords(rawRecords, filters),
    [rawRecords, filters]
  );

  // Analytics Computation
  const kpiSummary = useMemo(
    () => computeConsolidatedKpis(filteredRecords, DEPARTMENTS),
    [filteredRecords]
  );

  const stageDelays = useMemo(
    () => computeStageDelays(filteredRecords),
    [filteredRecords]
  );

  const peakHourMetrics = useMemo(
    () => computePeakHourMetrics(filteredRecords),
    [filteredRecords]
  );

  const departmentScorecards = useMemo(
    () => computeDepartmentScorecards(filteredRecords, DEPARTMENTS),
    [filteredRecords]
  );

  const monthlyTrends = useMemo(
    () => generateMonthlyTrends(),
    []
  );

  const staffingDemands = useMemo(
    () => computeStaffingDemand(filteredRecords),
    [filteredRecords]
  );

  const doctorPerformance = useMemo(
    () => computeDoctorPerformance(filteredRecords),
    [filteredRecords]
  );

  // What-If Scenario Simulation Result
  const simulationResult = useMemo(
    () => runWhatIfSimulation(filteredRecords, simulationParams),
    [filteredRecords, simulationParams]
  );

  const value = {
    activeTab,
    setActiveTab,
    filters,
    setFilters,
    resetFilters,
    rawRecords,
    filteredRecords,
    wards,
    beds,
    alerts,
    acknowledgeAlert,
    kpiSummary,
    stageDelays,
    peakHourMetrics,
    departmentScorecards,
    monthlyTrends,
    staffingDemands,
    doctorPerformance,
    simulationParams,
    setSimulationParams,
    simulationResult,
    regenerateDataset,
    toggleBedStatus,
    selectedDepartmentId: filters.departmentId,
    setSelectedDepartmentId,
  };

  return <AnalyticsContext.Provider value={value}>{children}</AnalyticsContext.Provider>;
};

export function useAnalytics() {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
}
