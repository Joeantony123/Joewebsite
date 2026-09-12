import type { PatientRecord, StageDelaySummary, PeakHourMetrics, OperationsScorecard, Department } from '../types/analytics';
import { DEPARTMENTS, DOCTORS_ROSTER } from './mockDataGenerator';

export function computeStageDelays(records: PatientRecord[]): StageDelaySummary[] {
  const count = records.length || 1;

  // 1. Registration
  const totalRegWait = records.reduce((acc, r) => acc + r.registrationWaitMins, 0);
  const avgRegWait = Math.round(totalRegWait / count);
  const regBreaches = records.filter(r => r.registrationWaitMins > 15).length;

  // 2. Consultation Wait
  const totalConsultWait = records.reduce((acc, r) => acc + r.consultationWaitMins, 0);
  const avgConsultWait = Math.round(totalConsultWait / count);
  const consultBreaches = records.filter(r => r.consultationWaitMins > 25).length;

  // 3. Diagnostics Turnaround
  const diagRecords = records.filter(r => r.diagnosticsDurationMins > 0);
  const totalDiag = diagRecords.reduce((acc, r) => acc + r.diagnosticsDurationMins, 0);
  const avgDiag = diagRecords.length > 0 ? Math.round(totalDiag / diagRecords.length) : 35;
  const diagBreaches = diagRecords.filter(r => r.diagnosticsDurationMins > 45).length;

  // 4. Billing Wait
  const totalBilling = records.reduce((acc, r) => acc + r.billingWaitMins, 0);
  const avgBilling = Math.round(totalBilling / count);
  const billingBreaches = records.filter(r => r.billingWaitMins > 15).length;

  // 5. Discharge Clearance (IPD)
  const ipdDischarge = records.filter(r => r.dischargeLatencyMins !== undefined && r.dischargeLatencyMins > 0);
  const totalDischargeLat = ipdDischarge.reduce((acc, r) => acc + (r.dischargeLatencyMins || 0), 0);
  const avgDischargeLat = ipdDischarge.length > 0 ? Math.round(totalDischargeLat / ipdDischarge.length) : 90;
  const dischargeBreaches = ipdDischarge.filter(r => (r.dischargeLatencyMins || 0) > 90).length;

  return [
    {
      stageId: 'registration',
      stageName: '1. Patient Registration & Triage',
      avgDelayMins: avgRegWait,
      targetMins: 10,
      queueLength: records.filter(r => r.status === 'In Queue').length,
      slaBreachCount: regBreaches,
      slaBreachPercentage: Math.round((regBreaches / count) * 100),
      status: avgRegWait > 15 ? 'Critical' : avgRegWait > 10 ? 'Warning' : 'Optimal',
    },
    {
      stageId: 'consultation',
      stageName: '2. Doctor Consultation Queue',
      avgDelayMins: avgConsultWait,
      targetMins: 20,
      queueLength: records.filter(r => r.status === 'In Consultation').length,
      slaBreachCount: consultBreaches,
      slaBreachPercentage: Math.round((consultBreaches / count) * 100),
      status: avgConsultWait > 25 ? 'Critical' : avgConsultWait > 20 ? 'Warning' : 'Optimal',
    },
    {
      stageId: 'diagnostics',
      stageName: '3. Lab & Imaging Turnaround (TAT)',
      avgDelayMins: avgDiag,
      targetMins: 30,
      queueLength: records.filter(r => r.status === 'In Diagnostics').length,
      slaBreachCount: diagBreaches,
      slaBreachPercentage: Math.round((diagBreaches / Math.max(1, diagRecords.length)) * 100),
      status: avgDiag > 45 ? 'Critical' : avgDiag > 30 ? 'Warning' : 'Optimal',
    },
    {
      stageId: 'billing',
      stageName: '4. Billing & Pharmacy Discharge',
      avgDelayMins: avgBilling,
      targetMins: 12,
      queueLength: Math.round(count * 0.08),
      slaBreachCount: billingBreaches,
      slaBreachPercentage: Math.round((billingBreaches / count) * 100),
      status: avgBilling > 15 ? 'Critical' : avgBilling > 12 ? 'Warning' : 'Optimal',
    },
    {
      stageId: 'discharge_clearing',
      stageName: '5. IPD Discharge Bed Vacation Latency',
      avgDelayMins: avgDischargeLat,
      targetMins: 60,
      queueLength: records.filter(r => r.status === 'Discharging').length,
      slaBreachCount: dischargeBreaches,
      slaBreachPercentage: Math.round((dischargeBreaches / Math.max(1, ipdDischarge.length)) * 100),
      status: avgDischargeLat > 90 ? 'Critical' : avgDischargeLat > 60 ? 'Warning' : 'Optimal',
    },
  ];
}

export function computePeakHourMetrics(records: PatientRecord[]): PeakHourMetrics[] {
  const hourlyData: PeakHourMetrics[] = [];

  for (let h = 0; h < 24; h++) {
    const label = `${h.toString().padStart(2, '0')}:00`;
    
    const hourRecords = records.filter(r => new Date(r.registrationTime).getHours() === h);
    const opdArrivals = hourRecords.filter(r => r.patientType === 'OPD' || r.patientType === 'EMERGENCY').length;
    const ipdAdmissions = hourRecords.filter(r => r.patientType === 'IPD').length;

    const totalWait = hourRecords.reduce((acc, r) => acc + r.totalOpdWaitMins, 0);
    const avgWait = hourRecords.length > 0 ? Math.round(totalWait / hourRecords.length) : (h >= 9 && h <= 11 ? 42 : 15);

    let baseCongestion = 20;
    if ((h >= 9 && h <= 11)) baseCongestion = 85;
    else if ((h >= 16 && h <= 18)) baseCongestion = 70;
    else if (h >= 12 && h <= 15) baseCongestion = 50;

    const congestionIndex = Math.min(100, Math.max(10, Math.round(baseCongestion + (opdArrivals * 1.5))));

    hourlyData.push({
      hour: h,
      label,
      opdArrivals: opdArrivals || (h >= 9 && h <= 11 ? Math.floor(Math.random() * 15 + 25) : Math.floor(Math.random() * 8 + 3)),
      ipdAdmissions: ipdAdmissions || Math.floor(Math.random() * 3),
      avgWaitMins: avgWait,
      congestionIndex,
      activeConsultations: Math.round(congestionIndex * 0.45),
    });
  }

  return hourlyData;
}

export function computeDepartmentScorecards(
  records: PatientRecord[],
  departments: Department[] = DEPARTMENTS
): OperationsScorecard[] {
  return departments.map(dept => {
    const deptRecords = records.filter(r => r.departmentId === dept.id);
    const totalCount = deptRecords.length;

    if (totalCount === 0) {
      return {
        departmentId: dept.id,
        departmentName: dept.name,
        totalPatientsCount: 0,
        avgWaitTimeMins: dept.targetWaitTimeMins,
        avgWaitTimeStatus: 'Optimal',
        avgLosDays: dept.targetLosDays,
        avgLosStatus: 'Optimal',
        bedOccupancyRate: dept.targetOccupancyRate,
        occupancyStatus: 'Optimal',
        turnaroundTimeMins: 45,
        slaComplianceRate: 95,
        overallScore: 90,
      };
    }

    const totalWait = deptRecords.reduce((acc, r) => acc + r.totalOpdWaitMins, 0);
    const avgWait = Math.round(totalWait / totalCount);
    const waitStatus = avgWait > dept.targetWaitTimeMins * 1.3 ? 'Critical' : avgWait > dept.targetWaitTimeMins ? 'Warning' : 'Optimal';

    const ipd = deptRecords.filter(r => r.ipdLosDays !== undefined);
    const totalLos = ipd.reduce((acc, r) => acc + (r.ipdLosDays || 0), 0);
    const avgLos = ipd.length > 0 ? parseFloat((totalLos / ipd.length).toFixed(1)) : dept.targetLosDays;
    const losStatus = avgLos > dept.targetLosDays * 1.25 ? 'Critical' : avgLos > dept.targetLosDays ? 'Warning' : 'Optimal';

    const breaches = deptRecords.filter(r => r.isSlaBreached).length;
    const slaRate = parseFloat((((totalCount - breaches) / totalCount) * 100).toFixed(1));

    const occupancyRate = Math.min(98, Math.max(60, Math.round(dept.targetOccupancyRate + (avgWait > dept.targetWaitTimeMins ? 8 : -4))));
    const occStatus = occupancyRate > 90 ? 'Critical' : occupancyRate > 85 ? 'Warning' : 'Optimal';

    const avgTat = Math.round(deptRecords.reduce((acc, r) => acc + r.totalOpdLosMins, 0) / totalCount);

    const score = Math.round(Math.min(100, Math.max(40, (slaRate * 0.5) + ((100 - Math.min(100, (avgWait / dept.targetWaitTimeMins) * 50)) * 0.3) + ((100 - (occupancyRate - 50)) * 0.2))));

    return {
      departmentId: dept.id,
      departmentName: dept.name,
      totalPatientsCount: totalCount,
      avgWaitTimeMins: avgWait,
      avgWaitTimeStatus: waitStatus,
      avgLosDays: avgLos,
      avgLosStatus: losStatus,
      bedOccupancyRate: occupancyRate,
      occupancyStatus: occStatus,
      turnaroundTimeMins: avgTat,
      slaComplianceRate: slaRate,
      overallScore: score,
    };
  });
}

export interface MonthlyTrendData {
  month: string;
  opdVolume: number;
  ipdAdmissions: number;
  avgWaitTimeMins: number;
  avgLosDays: number;
  bedOccupancyRate: number;
  patientSatisfactionPercent: number;
  slaBreachRate: number;
}

export function generateMonthlyTrends(): MonthlyTrendData[] {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months.map((m, idx) => {
    const seasonalFactor = Math.sin((idx / 12) * Math.PI * 2) * 0.15;
    const opdVolume = Math.round(4200 + (seasonalFactor * 1200) + (idx * 60));
    const ipdAdmissions = Math.round(620 + (seasonalFactor * 150) + (idx * 8));
    const avgWaitTimeMins = Math.round(32 - (idx * 0.6) + (seasonalFactor * 8));
    const avgLosDays = parseFloat((4.3 - (idx * 0.04)).toFixed(1));
    const bedOccupancyRate = Math.round(82 + (seasonalFactor * 10));
    const satisfaction = parseFloat((84 + (idx * 0.8) - (avgWaitTimeMins * 0.2)).toFixed(1));
    const slaBreachRate = parseFloat((18 - (idx * 0.7)).toFixed(1));

    return {
      month: m,
      opdVolume,
      ipdAdmissions,
      avgWaitTimeMins: Math.max(15, avgWaitTimeMins),
      avgLosDays: Math.max(2.5, avgLosDays),
      bedOccupancyRate: Math.min(95, Math.max(65, bedOccupancyRate)),
      patientSatisfactionPercent: Math.min(98, Math.max(70, satisfaction)),
      slaBreachRate: Math.max(4, slaBreachRate),
    };
  });
}

export function computeDoctorPerformance(records: PatientRecord[]) {
  return DOCTORS_ROSTER.map(doc => {
    const docRecords = records.filter(r => r.doctorId === doc.id);
    const count = docRecords.length;
    if (count === 0) {
      return {
        doctorId: doc.id,
        doctorName: doc.name,
        departmentId: doc.departmentId,
        patientCount: 0,
        avgConsultMins: 15,
        avgWaitMins: 20,
        slaComplianceRate: 92,
      };
    }

    const totalConsult = docRecords.reduce((acc, r) => acc + r.consultationDurationMins, 0);
    const totalWait = docRecords.reduce((acc, r) => acc + r.consultationWaitMins, 0);
    const breaches = docRecords.filter(r => r.isSlaBreached).length;

    return {
      doctorId: doc.id,
      doctorName: doc.name,
      departmentId: doc.departmentId,
      patientCount: count,
      avgConsultMins: Math.round(totalConsult / count),
      avgWaitMins: Math.round(totalWait / count),
      slaComplianceRate: parseFloat((((count - breaches) / count) * 100).toFixed(1)),
    };
  });
}
