// ─── Earned Recognition Data (Extracted from DVSA Dashboard Image) ───

export interface MetricPeriod {
  period: number;
  year: number;
  value: number | null;       // percentage value, null = no data
  status: 'green' | 'yellow' | 'red' | 'none';
}

export interface RecognitionMetric {
  code: string;
  description: string;
  periods: MetricPeriod[];
}

export interface PeriodInfo {
  period: number;
  year: number;
  status: 'locked' | 'action' | 'pending';
}

export interface OperatorInfo {
  operatorId: string;
  systemProviderId: string;
  year: number;
  note: string;
}

// ─── Operator Details ───
export const operatorInfo: OperatorInfo = {
  operatorId: 'ACR-008360',
  systemProviderId: 'SP1273',
  year: 2026,
  note: 'Period 2 will be locked on 23 Mar 2026 (4 days left)',
};

// ─── Period Status Info ───
export const periodStatuses: PeriodInfo[] = [
  { period: 1, year: 2026, status: 'locked' },
  { period: 2, year: 2026, status: 'action' },
  { period: 3, year: 2026, status: 'action' },
  { period: 4, year: 2026, status: 'pending' },
  { period: 5, year: 2026, status: 'pending' },
  { period: 6, year: 2026, status: 'pending' },
  { period: 7, year: 2026, status: 'pending' },
  { period: 8, year: 2026, status: 'pending' },
  { period: 9, year: 2026, status: 'pending' },
  { period: 10, year: 2026, status: 'pending' },
  { period: 11, year: 2026, status: 'pending' },
  { period: 12, year: 2026, status: 'pending' },
  { period: 13, year: 2026, status: 'pending' },
];

// ─── Core Metrics (M1–M5) with 13 reporting periods ───
export const recognitionMetrics: RecognitionMetric[] = [
  {
    code: 'M1',
    description: 'Completed Records',
    periods: [
      { period: 1, year: 2026, value: 99.02, status: 'green' },
      { period: 2, year: 2026, value: 100.00, status: 'green' },
      { period: 3, year: 2026, value: 80.17, status: 'yellow' },
      ...Array.from({ length: 10 }, (_, i) => ({ period: i + 4, year: 2026, value: null, status: 'none' as const })),
    ],
  },
  {
    code: 'M2',
    description: 'Sign Off',
    periods: [
      { period: 1, year: 2026, value: 100.00, status: 'green' },
      { period: 2, year: 2026, value: 100.00, status: 'green' },
      { period: 3, year: 2026, value: 100.00, status: 'green' },
      ...Array.from({ length: 10 }, (_, i) => ({ period: i + 4, year: 2026, value: null, status: 'none' as const })),
    ],
  },
  {
    code: 'M3',
    description: 'Frequency',
    periods: [
      { period: 1, year: 2026, value: 100.00, status: 'green' },
      { period: 2, year: 2026, value: 100.00, status: 'green' },
      { period: 3, year: 2026, value: 100.00, status: 'green' },
      ...Array.from({ length: 10 }, (_, i) => ({ period: i + 4, year: 2026, value: null, status: 'none' as const })),
    ],
  },
  {
    code: 'M4',
    description: 'Defects',
    periods: [
      { period: 1, year: 2026, value: 100.00, status: 'green' },
      { period: 2, year: 2026, value: 100.00, status: 'green' },
      { period: 3, year: 2026, value: 94.12, status: 'yellow' },
      ...Array.from({ length: 10 }, (_, i) => ({ period: i + 4, year: 2026, value: null, status: 'none' as const })),
    ],
  },
  {
    code: 'M5',
    description: 'MOT',
    periods: [
      { period: 1, year: 2026, value: 94.15, status: 'green' },
      { period: 2, year: 2026, value: 94.64, status: 'green' },
      { period: 3, year: 2026, value: 88.50, status: 'red' },
      ...Array.from({ length: 10 }, (_, i) => ({ period: i + 4, year: 2026, value: null, status: 'none' as const })),
    ],
  },
];

// ─── Reported Issues (Tab 2 data) ───
export interface ReportedIssue {
  id: string;
  period: number;
  metric: string;
  description: string;
  severity: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'Resolved' | 'Under Review';
  reportedDate: string;
  assignedTo: string;
}

export const reportedIssues: ReportedIssue[] = [
  { id: 'RI-001', period: 1, metric: 'M1', description: 'Incomplete walk-around records for 3 vehicles', severity: 'Medium', status: 'Resolved', reportedDate: '15 Jan 2026', assignedTo: 'J Allen' },
  { id: 'RI-002', period: 2, metric: 'M5', description: 'MOT pass rate below 95% threshold', severity: 'High', status: 'Open', reportedDate: '12 Feb 2026', assignedTo: 'D Lewandowski' },
  { id: 'RI-003', period: 3, metric: 'M1', description: 'Completed records dropped to 80.17%', severity: 'High', status: 'Under Review', reportedDate: '06 Mar 2026', assignedTo: 'C Flynn' },
  { id: 'RI-004', period: 3, metric: 'M4', description: 'Defect reporting compliance at 94.12%', severity: 'Medium', status: 'Open', reportedDate: '08 Mar 2026', assignedTo: 'K Crompton' },
  { id: 'RI-005', period: 3, metric: 'M5', description: 'MOT pass rate dropped to 88.50%', severity: 'High', status: 'Open', reportedDate: '10 Mar 2026', assignedTo: 'B Smith' },
  { id: 'RI-006', period: 1, metric: 'M4', description: 'Late defect closure on trailer LX70MME', severity: 'Low', status: 'Resolved', reportedDate: '22 Jan 2026', assignedTo: 'M Johnson' },
  { id: 'RI-007', period: 2, metric: 'M3', description: 'Missed frequency check for 1 vehicle', severity: 'Low', status: 'Resolved', reportedDate: '18 Feb 2026', assignedTo: 'S Wilson' },
  { id: 'RI-008', period: 2, metric: 'M2', description: 'Delayed driver sign-off for weekend checks', severity: 'Medium', status: 'Resolved', reportedDate: '20 Feb 2026', assignedTo: 'R Brown' },
];

// ─── Summary stats derived from metrics ───
export const summaryStats = {
  overallCompliance: 96.5,
  activePeriods: 3,
  totalMetrics: 5,
  openIssues: 3,
  resolvedIssues: 4,
  avgScore: 97.2,
};
