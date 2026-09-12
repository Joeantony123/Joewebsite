import type { StaffingDemand, CongestionAlert, PatientRecord, Bed, ScenarioSimulationParams } from '../types/analytics';
import { DEPARTMENTS } from './mockDataGenerator';

export function computeStaffingDemand(records: PatientRecord[]): StaffingDemand[] {
  const timeBlocks = [
    { block: '07:00 - 11:00', shift: 'Morning' as const, multiplier: 1.4 },
    { block: '11:00 - 15:00', shift: 'Morning' as const, multiplier: 1.1 },
    { block: '15:00 - 19:00', shift: 'Afternoon' as const, multiplier: 1.3 },
    { block: '19:00 - 23:00', shift: 'Afternoon' as const, multiplier: 0.8 },
    { block: '23:00 - 07:00', shift: 'Night' as const, multiplier: 0.4 },
  ];

  const result: StaffingDemand[] = [];

  DEPARTMENTS.slice(0, 5).forEach((dept) => {
    timeBlocks.forEach((tb) => {
      const activeCountInDept = records.filter(r => r.departmentId === dept.id).length;
      const baseVolume = Math.round((dept.activeDoctors * 4 * tb.multiplier) + (activeCountInDept > 0 ? 5 : 0));
      const currentDocs = Math.round(dept.activeDoctors * (tb.shift === 'Night' ? 0.35 : tb.shift === 'Afternoon' ? 0.85 : 1.0));
      const currentNurses = Math.round(dept.activeNurses * (tb.shift === 'Night' ? 0.4 : tb.shift === 'Afternoon' ? 0.8 : 1.0));

      const recommendedDocs = Math.max(1, Math.ceil(baseVolume / 14));
      const recommendedNurses = Math.max(2, Math.ceil(baseVolume / 6));

      const docGap = recommendedDocs - currentDocs;
      const nurseGap = recommendedNurses - currentNurses;
      const gapSum = docGap + nurseGap;

      const workloadIndex = Math.min(100, Math.round(50 + (gapSum * 8)));

      result.push({
        timeBlock: tb.block,
        shiftName: tb.shift,
        departmentId: dept.id,
        expectedPatientVolume: baseVolume,
        currentDoctors: currentDocs,
        recommendedDoctors: recommendedDocs,
        currentNurses: currentNurses,
        recommendedNurses: recommendedNurses,
        workloadIndex,
        staffingGap: gapSum,
      });
    });
  });

  return result;
}

export function generateCongestionAlerts(
  records: PatientRecord[],
  beds: Bed[]
): CongestionAlert[] {
  const alerts: CongestionAlert[] = [];
  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // 1. OPD Wait Time Breach Alert
  const avgWait = Math.round(records.reduce((acc, r) => acc + r.totalOpdWaitMins, 0) / Math.max(1, records.length));
  if (avgWait > 28) {
    alerts.push({
      id: 'ALT-101',
      timestamp: nowStr,
      severity: avgWait > 35 ? 'critical' : 'warning',
      title: 'High OPD Wait Time Spike',
      message: `Average patient wait time has reached ${avgWait} mins, exceeding the 25 min SLA target.`,
      metric: 'Average Wait Time',
      currentValue: `${avgWait} mins`,
      threshold: '25 mins SLA',
      recommendedAction: 'Deploy +2 Float Physicians to OPD Consultation Desks 3 & 4.',
      isAcknowledged: false,
    });
  }

  // 2. Emergency Dept Inflow Spike
  const emergRecords = records.filter(r => r.departmentId === 'emergency' && r.isSlaBreached);
  if (emergRecords.length > 5) {
    alerts.push({
      id: 'ALT-102',
      timestamp: nowStr,
      severity: 'critical',
      departmentId: 'emergency',
      departmentName: 'Emergency Medicine',
      title: 'Emergency Triage Overflow',
      message: `${emergRecords.length} Emergency patients are currently experiencing SLA triage delays.`,
      metric: 'Triage Queue Length',
      currentValue: `${emergRecords.length} Delayed`,
      threshold: '< 3 Delayed',
      recommendedAction: 'Activate Rapid Triage Protocol & open Emergency Surge Bay B.',
      isAcknowledged: false,
    });
  }

  // 3. ICU & Ward Occupancy Alert
  const icuBeds = beds.filter(b => b.type === 'ICU');
  const occupiedIcu = icuBeds.filter(b => b.status === 'Occupied' || b.status === 'Discharge Pending').length;
  const icuOccupancy = icuBeds.length > 0 ? (occupiedIcu / icuBeds.length) * 100 : 88;

  if (icuOccupancy > 85) {
    alerts.push({
      id: 'ALT-103',
      timestamp: nowStr,
      severity: icuOccupancy > 90 ? 'critical' : 'warning',
      departmentId: 'cardiology',
      departmentName: 'ICU / Cardiology',
      title: 'Critical ICU Capacity Crunch',
      message: `ICU Bed Occupancy is at ${icuOccupancy.toFixed(1)}% (${occupiedIcu}/${icuBeds.length} beds filled). Only ${icuBeds.length - occupiedIcu} beds vacant.`,
      metric: 'ICU Bed Occupancy',
      currentValue: `${icuOccupancy.toFixed(1)}%`,
      threshold: '80.0% Max Target',
      recommendedAction: 'Expedite Step-Down Transfers for 3 stable ICU patients to Telemetry Ward.',
      isAcknowledged: false,
    });
  }

  // 4. IPD Discharge Clearance Latency
  const pendingDischarges = beds.filter(b => b.status === 'Discharge Pending').length;
  if (pendingDischarges > 8) {
    alerts.push({
      id: 'ALT-104',
      timestamp: nowStr,
      severity: 'warning',
      title: 'Discharge Clearance Bottleneck',
      message: `${pendingDischarges} beds are held in "Discharge Pending" status awaiting final pharmacy & billing sign-off.`,
      metric: 'Pending Discharge Beds',
      currentValue: `${pendingDischarges} Beds`,
      threshold: '< 5 Beds',
      recommendedAction: 'Notify Inpatient Billing Counter to prioritize discharge clearances for Wards CARD & ORTHO.',
      isAcknowledged: false,
    });
  }

  // 5. Diagnostics Laboratory Delays
  const diagDelays = records.filter(r => r.diagnosticsDurationMins > 45).length;
  if (diagDelays > 10) {
    alerts.push({
      id: 'ALT-105',
      timestamp: nowStr,
      severity: 'info',
      title: 'Lab & Imaging Turnaround Delay',
      message: `STAT Radiology & Blood Panel processing time averaging 52 mins due to high batch volume.`,
      metric: 'Lab Turnaround Time',
      currentValue: '52 mins',
      threshold: '30 mins Target',
      recommendedAction: 'Reroute routine outpatient lab panels to Secondary Annex Lab.',
      isAcknowledged: false,
    });
  }

  return alerts;
}

export function runWhatIfSimulation(
  baseRecords: PatientRecord[],
  params: ScenarioSimulationParams
) {
  const simulatedRecords = baseRecords.map(r => {
    let waitMultiplier = params.opdInflowMultiplier;
    if (params.doctorStaffingAdjustment > 0) {
      waitMultiplier *= Math.max(0.4, 1 - (params.doctorStaffingAdjustment * 0.12));
    }

    const simWait = Math.max(5, Math.round(r.totalOpdWaitMins * waitMultiplier));
    const simSlaBreached = simWait > 25;

    let simDischargeLat = r.dischargeLatencyMins;
    if (simDischargeLat && params.dischargeSpeedupPercent > 0) {
      simDischargeLat = Math.max(20, Math.round(simDischargeLat * (1 - params.dischargeSpeedupPercent / 100)));
    }

    return {
      ...r,
      totalOpdWaitMins: simWait,
      isSlaBreached: simSlaBreached,
      dischargeLatencyMins: simDischargeLat,
    };
  });

  const baseAvgWait = Math.round(baseRecords.reduce((acc, r) => acc + r.totalOpdWaitMins, 0) / Math.max(1, baseRecords.length));
  const simAvgWait = Math.round(simulatedRecords.reduce((acc, r) => acc + r.totalOpdWaitMins, 0) / Math.max(1, simulatedRecords.length));
  const waitDelta = simAvgWait - baseAvgWait;

  const baseBreaches = baseRecords.filter(r => r.isSlaBreached).length;
  const simBreaches = simulatedRecords.filter(r => r.isSlaBreached).length;
  const breachDelta = simBreaches - baseBreaches;

  return {
    simulatedRecords,
    metrics: {
      baseAvgWaitMins: baseAvgWait,
      simulatedAvgWaitMins: simAvgWait,
      waitMinsDelta: waitDelta,
      baseBreaches,
      simulatedBreaches: simBreaches,
      breachDelta,
      capacityReliefScore: Math.round(Math.max(0, Math.min(100, 50 - (waitDelta * 2) - (breachDelta * 0.5)))),
    },
  };
}
