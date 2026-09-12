import type { Department, PatientRecord, Bed, Ward } from '../types/analytics';

export const DEPARTMENTS: Department[] = [
  {
    id: 'emergency',
    name: 'Emergency Medicine',
    code: 'EMERG',
    iconName: 'Siren',
    color: '#ef4444',
    totalBeds: 35,
    activeDoctors: 12,
    activeNurses: 28,
    targetWaitTimeMins: 15,
    targetLosDays: 1.0,
    targetOccupancyRate: 85,
  },
  {
    id: 'cardiology',
    name: 'Cardiology',
    code: 'CARD',
    iconName: 'HeartPulse',
    color: '#f43f5e',
    totalBeds: 45,
    activeDoctors: 10,
    activeNurses: 22,
    targetWaitTimeMins: 25,
    targetLosDays: 4.5,
    targetOccupancyRate: 80,
  },
  {
    id: 'orthopedics',
    name: 'Orthopedics',
    code: 'ORTHO',
    iconName: 'Bone',
    color: '#f59e0b',
    totalBeds: 50,
    activeDoctors: 8,
    activeNurses: 18,
    targetWaitTimeMins: 30,
    targetLosDays: 3.8,
    targetOccupancyRate: 82,
  },
  {
    id: 'neurology',
    name: 'Neurology',
    code: 'NEURO',
    iconName: 'Brain',
    color: '#8b5cf6',
    totalBeds: 30,
    activeDoctors: 7,
    activeNurses: 16,
    targetWaitTimeMins: 25,
    targetLosDays: 5.2,
    targetOccupancyRate: 78,
  },
  {
    id: 'general_surgery',
    name: 'General Surgery',
    code: 'SURG',
    iconName: 'Stethoscope',
    color: '#06b6d4',
    totalBeds: 60,
    activeDoctors: 14,
    activeNurses: 30,
    targetWaitTimeMins: 20,
    targetLosDays: 3.5,
    targetOccupancyRate: 84,
  },
  {
    id: 'pediatrics',
    name: 'Pediatrics',
    code: 'PED',
    iconName: 'Baby',
    color: '#10b981',
    totalBeds: 40,
    activeDoctors: 9,
    activeNurses: 20,
    targetWaitTimeMins: 20,
    targetLosDays: 2.8,
    targetOccupancyRate: 75,
  },
  {
    id: 'oncology',
    name: 'Oncology',
    code: 'ONCO',
    iconName: 'Activity',
    color: '#ec4899',
    totalBeds: 35,
    activeDoctors: 6,
    activeNurses: 16,
    targetWaitTimeMins: 25,
    targetLosDays: 6.0,
    targetOccupancyRate: 88,
  },
  {
    id: 'pulmonology',
    name: 'Pulmonology',
    code: 'PULM',
    iconName: 'Lungs',
    color: '#3b82f6',
    totalBeds: 30,
    activeDoctors: 6,
    activeNurses: 14,
    targetWaitTimeMins: 25,
    targetLosDays: 3.9,
    targetOccupancyRate: 80,
  },
];

export const DOCTORS_ROSTER = [
  { id: 'DOC-101', name: 'Dr. Robert Chen', departmentId: 'cardiology' },
  { id: 'DOC-102', name: 'Dr. Sarah Jenkins', departmentId: 'cardiology' },
  { id: 'DOC-103', name: 'Dr. Aris Thorne', departmentId: 'cardiology' },
  { id: 'DOC-201', name: 'Dr. Marcus Vance', departmentId: 'orthopedics' },
  { id: 'DOC-202', name: 'Dr. Elena Rostova', departmentId: 'orthopedics' },
  { id: 'DOC-301', name: 'Dr. Vikram Patel', departmentId: 'neurology' },
  { id: 'DOC-302', name: 'Dr. Lisa Wong', departmentId: 'neurology' },
  { id: 'DOC-401', name: 'Dr. Emily Carter', departmentId: 'pediatrics' },
  { id: 'DOC-402', name: 'Dr. David Miller', departmentId: 'pediatrics' },
  { id: 'DOC-501', name: 'Dr. James Harrison', departmentId: 'general_surgery' },
  { id: 'DOC-502', name: 'Dr. Maria Santos', departmentId: 'general_surgery' },
  { id: 'DOC-601', name: 'Dr. Alex Mercer', departmentId: 'emergency' },
  { id: 'DOC-602', name: 'Dr. Maya Lin', departmentId: 'emergency' },
  { id: 'DOC-701', name: 'Dr. Hannah Schmidt', departmentId: 'oncology' },
  { id: 'DOC-801', name: 'Dr. Joseph Reed', departmentId: 'pulmonology' },
];

const FIRST_NAMES = ['Alexander', 'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason', 'Isabella', 'William', 'Mia', 'James', 'Charlotte', 'Benjamin', 'Amelia', 'Lucas', 'Harper', 'Henry', 'Evelyn', 'Daniel', 'Abigail', 'Michael', 'Emily', 'Jacob', 'Elizabeth', 'Logan', 'Mila', 'Jackson', 'Ella'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson'];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateSyntheticDataset(count: number = 800): PatientRecord[] {
  const records: PatientRecord[] = [];
  const now = new Date();

  for (let i = 1; i <= count; i++) {
    const isToday = i > count - 150;
    const daysAgo = isToday ? 0 : randomInt(1, 30);
    const hour = isToday ? randomInt(6, 20) : randomInt(0, 23);
    const minute = randomInt(0, 59);

    const regDate = new Date(now);
    regDate.setDate(regDate.getDate() - daysAgo);
    regDate.setHours(hour, minute, 0, 0);

    const dept = randomChoice(DEPARTMENTS);
    const deptDoctors = DOCTORS_ROSTER.filter(d => d.departmentId === dept.id);
    const doctor = deptDoctors.length > 0 ? randomChoice(deptDoctors) : DOCTORS_ROSTER[0];

    const isEmergency = dept.id === 'emergency';
    const patientType = isEmergency ? 'EMERGENCY' : (Math.random() > 0.35 ? 'OPD' : 'IPD');

    const isPeakHour = (hour >= 9 && hour <= 11) || (hour >= 16 && hour <= 18);
    const congestionFactor = isPeakHour ? randomInt(18, 45) : randomInt(5, 18);

    const regWait = isEmergency ? randomInt(2, 8) : randomInt(8, 25) + Math.floor(congestionFactor * 0.7);
    const consultWait = isEmergency ? randomInt(5, 15) : randomInt(12, 40) + congestionFactor;
    const consultDuration = randomInt(10, 25);
    const diagnosticsDuration = Math.random() > 0.4 ? randomInt(25, 75) : 0;
    const billingWait = randomInt(5, 25);

    const totalOpdWait = regWait + consultWait + billingWait;
    const totalOpdLos = totalOpdWait + consultDuration + diagnosticsDuration;

    const isSlaBreached = totalOpdWait > dept.targetWaitTimeMins;

    const consultStart = new Date(regDate.getTime() + (regWait + consultWait) * 60000);
    const consultEnd = new Date(consultStart.getTime() + consultDuration * 60000);

    let status: PatientRecord['status'] = 'Completed';
    let ipdLosDays: number | undefined;
    let dischargeLatencyMins: number | undefined;
    let admissionTimeStr: string | undefined;
    let dischargeOrderTimeStr: string | undefined;
    let dischargeClearingTimeStr: string | undefined;
    let bedVacatedTimeStr: string | undefined;

    if (patientType === 'IPD' || isEmergency) {
      ipdLosDays = parseFloat((Math.random() * (dept.targetLosDays * 1.5) + 0.5).toFixed(1));
      dischargeLatencyMins = randomInt(45, 180);
      
      const adminDate = new Date(consultEnd.getTime() + randomInt(20, 60) * 60000);
      admissionTimeStr = adminDate.toISOString();

      if (!isToday || Math.random() > 0.3) {
        const dischargeOrderDate = new Date(adminDate.getTime() + (ipdLosDays * 24 * 3600 * 1000));
        const bedVacatedDate = new Date(dischargeOrderDate.getTime() + (dischargeLatencyMins * 60000));
        dischargeOrderTimeStr = dischargeOrderDate.toISOString();
        dischargeClearingTimeStr = new Date(dischargeOrderDate.getTime() + (dischargeLatencyMins * 0.6 * 60000)).toISOString();
        bedVacatedTimeStr = bedVacatedDate.toISOString();
        status = 'Completed';
      } else {
        status = Math.random() > 0.5 ? 'Admitted' : 'Discharging';
      }
    } else {
      if (isToday) {
        const rand = Math.random();
        if (rand < 0.2) status = 'In Queue';
        else if (rand < 0.4) status = 'In Consultation';
        else if (rand < 0.6) status = 'In Diagnostics';
        else status = 'Completed';
      }
    }

    const mrn = `MRN-${20260000 + i}`;
    const patientName = `${randomChoice(FIRST_NAMES)} ${randomChoice(LAST_NAMES)}`;

    records.push({
      id: `PAT-${1000 + i}`,
      patientName,
      mrn,
      age: randomInt(4, 88),
      gender: Math.random() > 0.5 ? 'M' : 'F',
      patientType,
      departmentId: dept.id,
      doctorId: doctor.id,
      doctorName: doctor.name,
      triageLevel: isEmergency ? (randomInt(1, 3) as any) : (randomInt(3, 5) as any),
      registrationTime: regDate.toISOString(),
      consultationStartTime: consultStart.toISOString(),
      consultationEndTime: consultEnd.toISOString(),
      diagnosticsStartTime: diagnosticsDuration > 0 ? new Date(consultEnd.getTime() + 10 * 60000).toISOString() : undefined,
      diagnosticsEndTime: diagnosticsDuration > 0 ? new Date(consultEnd.getTime() + (10 + diagnosticsDuration) * 60000).toISOString() : undefined,
      billingTime: new Date(consultEnd.getTime() + (diagnosticsDuration + 15) * 60000).toISOString(),
      registrationWaitMins: regWait,
      consultationWaitMins: consultWait,
      consultationDurationMins: consultDuration,
      diagnosticsDurationMins: diagnosticsDuration,
      billingWaitMins: billingWait,
      dischargeLatencyMins,
      totalOpdWaitMins: totalOpdWait,
      totalOpdLosMins: totalOpdLos,
      ipdLosDays,
      admissionTime: admissionTimeStr,
      dischargeOrderTime: dischargeOrderTimeStr,
      dischargeClearingTime: dischargeClearingTimeStr,
      bedVacatedTime: bedVacatedTimeStr,
      wardId: patientType === 'IPD' ? `WARD-${dept.code}` : undefined,
      bedId: patientType === 'IPD' ? `BED-${dept.code}-${randomInt(101, 130)}` : undefined,
      status,
      isSlaBreached,
    });
  }

  return records;
}

export function generateSyntheticWardsAndBeds(records: PatientRecord[]): { wards: Ward[]; beds: Bed[] } {
  const wards: Ward[] = [];
  const beds: Bed[] = [];

  DEPARTMENTS.forEach((dept) => {
    const wardId = `WARD-${dept.code}`;
    const activeIpd = records.filter(r => r.departmentId === dept.id && (r.status === 'Admitted' || r.status === 'Discharging'));

    let occupied = 0;
    let dischargePending = 0;
    const cleaning = randomInt(1, 3);

    for (let b = 1; b <= dept.totalBeds; b++) {
      const bedId = `BED-${dept.code}-${100 + b}`;
      let status: Bed['status'] = 'Vacant';
      let patient: PatientRecord | undefined;

      if (b <= activeIpd.length) {
        patient = activeIpd[b - 1];
        if (patient.status === 'Discharging') {
          status = 'Discharge Pending';
          dischargePending++;
        } else {
          status = 'Occupied';
          occupied++;
        }
      } else if (b <= activeIpd.length + cleaning) {
        status = 'Cleaning';
      }

      const bedType: Bed['type'] = 
        dept.id === 'emergency' ? 'Emergency Bay' :
        dept.id === 'cardiology' && b <= 10 ? 'ICU' :
        dept.id === 'neurology' && b <= 8 ? 'ICU' :
        b <= 5 ? 'Private' : b <= 15 ? 'Semi-Private' : 'General';

      beds.push({
        id: bedId,
        bedNumber: `${dept.code}-${100 + b}`,
        wardId,
        wardName: `${dept.name} Care Unit`,
        departmentId: dept.id,
        type: bedType,
        status,
        currentPatientId: patient?.id,
        currentPatientName: patient?.patientName,
        currentPatientMrn: patient?.mrn,
        admissionTime: patient?.admissionTime,
        expectedDischargeTime: patient ? new Date(Date.now() + randomInt(2, 48) * 3600 * 1000).toISOString() : undefined,
        attendingDoctor: patient?.doctorName,
        cleaningDurationMins: status === 'Cleaning' ? randomInt(15, 45) : undefined,
      });
    }

    const totalOccupied = occupied + dischargePending;
    const vacant = Math.max(0, dept.totalBeds - totalOccupied - cleaning);
    const occRate = parseFloat(((totalOccupied / dept.totalBeds) * 100).toFixed(1));

    wards.push({
      id: wardId,
      name: `${dept.name} Ward`,
      departmentId: dept.id,
      type: dept.id === 'emergency' ? 'Emergency' : dept.id === 'cardiology' ? 'ICU' : 'General',
      totalBeds: dept.totalBeds,
      occupiedBeds: occupied,
      dischargePendingBeds: dischargePending,
      cleaningBeds: cleaning,
      vacantBeds: vacant,
      occupancyRate: occRate,
    });
  });

  return { wards, beds };
}
