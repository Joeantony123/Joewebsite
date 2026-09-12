import type { PatientRecord, OperationsScorecard, ConsolidatedKpiSummary } from '../types/analytics';

export function exportPatientRecordsToCsv(records: PatientRecord[], filename: string = 'hospital_operations_patient_records.csv') {
  if (!records || records.length === 0) return;

  const headers = [
    'Patient ID',
    'MRN',
    'Patient Name',
    'Age',
    'Gender',
    'Type',
    'Department ID',
    'Doctor Name',
    'Triage Level',
    'Registration Time',
    'OPD Wait Time (Mins)',
    'OPD Total LOS (Mins)',
    'IPD LOS (Days)',
    'Discharge Latency (Mins)',
    'Status',
    'SLA Breached',
  ];

  const rows = records.map(r => [
    r.id,
    r.mrn,
    `"${r.patientName}"`,
    r.age,
    r.gender,
    r.patientType,
    r.departmentId,
    `"${r.doctorName}"`,
    r.triageLevel,
    r.registrationTime,
    r.totalOpdWaitMins,
    r.totalOpdLosMins,
    r.ipdLosDays || '',
    r.dischargeLatencyMins || '',
    r.status,
    r.isSlaBreached ? 'YES' : 'NO',
  ]);

  const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function generateExecutiveReportText(
  kpis: ConsolidatedKpiSummary,
  scorecards: OperationsScorecard[]
): string {
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  
  let report = `================================================================================\n`;
  report += `               CLINICAL OPERATIONS & PATIENT FLOW EXECUTIVE SUMMARY\n`;
  report += `                                Date: ${dateStr}\n`;
  report += `================================================================================\n\n`;

  report += `1. EXECUTIVE OVERVIEW & KEY PERFORMANCE INDICATORS\n`;
  report += `--------------------------------------------------------------------------------\n`;
  report += `- Total Consolidated Patients Analyzed: ${kpis.totalPatientsCount.toLocaleString()}\n`;
  report += `- Average OPD Wait Time: ${kpis.avgOpdWaitTimeMins} mins (Target Variance: ${kpis.waitVarianceVsTarget > 0 ? '+' : ''}${kpis.waitVarianceVsTarget}%)\n`;
  report += `- Average Inpatient Length of Stay (LOS): ${kpis.avgIpdLosDays} days (Target Variance: ${kpis.losVarianceVsTarget > 0 ? '+' : ''}${kpis.losVarianceVsTarget}%)\n`;
  report += `- Overall Bed Occupancy Rate: ${kpis.overallBedOccupancyRate}% (${kpis.totalOccupiedBeds} / ${kpis.totalCapacityBeds} beds filled)\n`;
  report += `- Average Turnaround Time (TAT): ${kpis.avgTurnaroundTimeMins} mins\n`;
  report += `- Operational SLA Compliance Rate: ${kpis.slaComplianceRate}% (${kpis.totalSlaBreaches} total SLA breaches)\n\n`;

  report += `2. DEPARTMENTAL PERFORMANCE SCORECARD MATRIX\n`;
  report += `--------------------------------------------------------------------------------\n`;
  report += `Department                | Wait Time | LOS (Days) | Occupancy | SLA Compliance | Score\n`;
  report += `--------------------------+-----------+------------+-----------+----------------+------\n`;

  scorecards.forEach(sc => {
    const deptName = sc.departmentName.padEnd(25, ' ');
    const wait = `${sc.avgWaitTimeMins} min`.padEnd(9, ' ');
    const los = `${sc.avgLosDays} d`.padEnd(10, ' ');
    const occ = `${sc.bedOccupancyRate}%`.padEnd(9, ' ');
    const sla = `${sc.slaComplianceRate}%`.padEnd(14, ' ');
    const score = `${sc.overallScore}/100`;

    report += `${deptName} | ${wait} | ${los} | ${occ} | ${sla} | ${score}\n`;
  });

  report += `\n3. STRATEGIC RECOMMENDATIONS & OPERATIONAL ACTION ITEMS\n`;
  report += `--------------------------------------------------------------------------------\n`;
  report += `[1] Deploy float triage doctors during peak morning rush (09:00 - 11:30 AM).\n`;
  report += `[2] Prioritize discharge clearance for Wards with >85% occupancy rate to free up beds.\n`;
  report += `[3] Streamline lab & imaging turnaround time for Emergency & Cardiology consultations.\n`;
  report += `================================================================================\n`;

  return report;
}

export function printExecutiveReport(kpis: ConsolidatedKpiSummary, scorecards: OperationsScorecard[]) {
  const text = generateExecutiveReportText(kpis, scorecards);
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  printWindow.document.write(`
    <html>
      <head>
        <title>Hospital Operations Executive Summary</title>
        <style>
          body { font-family: monospace; padding: 20px; background: #0f172a; color: #f8fafc; font-size: 13px; line-height: 1.5; }
          pre { white-space: pre-wrap; }
          @media print {
            body { background: white; color: black; }
          }
        </style>
      </head>
      <body>
        <pre>${text}</pre>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}
