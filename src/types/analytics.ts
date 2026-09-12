// Domain Types for Hospital Operations and Patient Flow Analytics

export type DepartmentId = 
  | 'cardiology'
  | 'orthopedics'
  | 'neurology'
  | 'pediatrics'
  | 'general_surgery'
  | 'emergency'
  | 'oncology'
  | 'pulmonology';

export interface Department {
  id: DepartmentId;
  name: string;
  code: string;
  iconName: string;
  color: string;
  totalBeds: number;
  activeDoctors: number;
  activeNurses: number;
  targetWaitTimeMins: number; // SLA benchmark
  targetLosDays: number; // SLA benchmark
  targetOccupancyRate: number; // SLA percentage e.g. 80
}

export type PatientType = 'OPD' | 'IPD' | 'EMERGENCY';

export type FlowStageId = 
  | 'registration'
  | 'triage'
  | 'consultation'
  | 'diagnostics'
  | 'billing'
  | 'pharmacy'
  | 'admission'
  | 'ward_stay'
  | 'discharge_clearing'
  | 'bed_vacated';

export interface PatientRecord {
  id: string;
  patientName: string;
  mrn: string; // Medical Record Number
  age: number;
  gender: 'M' | 'F' | 'Other';
  patientType: PatientType;
  departmentId: DepartmentId;
  doctorId: string;
  doctorName: string;
  triageLevel: 1 | 2 | 3 | 4 | 5; // 1 = Critical, 5 = Non-urgent
  
  // Timestamps (ISO Strings)
  registrationTime: string;
  appointmentTime?: string;
  consultationStartTime?: string;
  consultationEndTime?: string;
  diagnosticsStartTime?: string;
  diagnosticsEndTime?: string;
  billingTime?: string;
  pharmacyTime?: string;
  
  // IPD Specific
  admissionTime?: string;
  dischargeOrderTime?: string;
  dischargeClearingTime?: string;
  bedVacatedTime?: string;
  wardId?: string;
  bedId?: string;
  
  // Calculated Latencies (Minutes)
  registrationWaitMins: number;
  consultationWaitMins: number;
  consultationDurationMins: number;
  diagnosticsDurationMins: number;
  billingWaitMins: number;
  dischargeLatencyMins?: number; // Discharge order to bed vacated
  totalOpdWaitMins: number;
  totalOpdLosMins: number;
  ipdLosDays?: number;
  
  // Status flags
  status: 'In Queue' | 'In Consultation' | 'In Diagnostics' | 'Admitted' | 'Discharging' | 'Completed';
  isSlaBreached: boolean;
}

export interface Bed {
  id: string;
  bedNumber: string;
  wardId: string;
  wardName: string;
  departmentId: DepartmentId;
  type: 'ICU' | 'General' | 'Semi-Private' | 'Private' | 'Emergency Bay';
  status: 'Occupied' | 'Vacant' | 'Cleaning' | 'Maintenance' | 'Discharge Pending';
  currentPatientId?: string;
  currentPatientName?: string;
  currentPatientMrn?: string;
  admissionTime?: string;
  expectedDischargeTime?: string;
  attendingDoctor?: string;
  cleaningDurationMins?: number;
}

export interface Ward {
  id: string;
  name: string;
  departmentId: DepartmentId;
  type: 'ICU' | 'General' | 'Semi-Private' | 'Private' | 'Emergency';
  totalBeds: number;
  occupiedBeds: number;
  dischargePendingBeds: number;
  cleaningBeds: number;
  vacantBeds: number;
  occupancyRate: number; // Percentage
}

export interface StageDelaySummary {
  stageId: FlowStageId;
  stageName: string;
  avgDelayMins: number;
  targetMins: number;
  queueLength: number;
  slaBreachCount: number;
  slaBreachPercentage: number;
  status: 'Optimal' | 'Warning' | 'Critical';
}

export interface PeakHourMetrics {
  hour: number; // 0 to 23
  label: string; // e.g. "09:00 AM"
  opdArrivals: number;
  ipdAdmissions: number;
  avgWaitMins: number;
  congestionIndex: number; // 0 - 100
  activeConsultations: number;
}

export interface StaffingDemand {
  timeBlock: string; // e.g., "08:00 - 12:00"
  shiftName: 'Morning' | 'Afternoon' | 'Night';
  departmentId: DepartmentId;
  expectedPatientVolume: number;
  currentDoctors: number;
  recommendedDoctors: number;
  currentNurses: number;
  recommendedNurses: number;
  workloadIndex: number; // 0 - 100
  staffingGap: number; // positive = shortage, negative = surplus
}

export interface CongestionAlert {
  id: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical';
  departmentId?: DepartmentId;
  departmentName?: string;
  title: string;
  message: string;
  metric: string;
  currentValue: string;
  threshold: string;
  recommendedAction: string;
  isAcknowledged: boolean;
}

export interface OperationsScorecard {
  departmentId: DepartmentId;
  departmentName: string;
  totalPatientsCount: number;
  avgWaitTimeMins: number;
  avgWaitTimeStatus: 'Optimal' | 'Warning' | 'Critical';
  avgLosDays: number;
  avgLosStatus: 'Optimal' | 'Warning' | 'Critical';
  bedOccupancyRate: number;
  occupancyStatus: 'Optimal' | 'Warning' | 'Critical';
  turnaroundTimeMins: number;
  slaComplianceRate: number; // Percentage e.g. 92.5%
  overallScore: number; // 0 - 100
}

export interface OperationsFilterState {
  dateRange: 'today' | '7days' | '30days' | 'custom';
  startDate?: string;
  endDate?: string;
  departmentId: 'all' | DepartmentId;
  patientType: 'all' | PatientType;
  shift: 'all' | 'Morning' | 'Afternoon' | 'Night';
  doctorSearch: string;
  onlyBreachedSla: boolean;
}

export interface ScenarioSimulationParams {
  opdInflowMultiplier: number; // e.g. 1.0 (normal), 1.3 (+30%)
  doctorStaffingAdjustment: number; // e.g. +2 doctors per dept
  nurseStaffingAdjustment: number;
  dischargeSpeedupPercent: number; // e.g. 20% faster discharge clearing
  additionalBeds: number;
}

export interface ConsolidatedKpiSummary {
  totalPatientsCount: number;
  avgOpdWaitTimeMins: number;
  waitVarianceVsTarget: number;
  avgIpdLosDays: number;
  losVarianceVsTarget: number;
  overallBedOccupancyRate: number;
  totalOccupiedBeds: number;
  totalCapacityBeds: number;
  avgTurnaroundTimeMins: number;
  slaComplianceRate: number;
  totalSlaBreaches: number;
}
