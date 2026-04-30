export interface PlanningEvent {
  id: string;
  type: 'ADR' | 'Laden brake test' | 'Major wheel service' | 'Corrosion inspection' | 'PMI' | 'Tank Test' | 'MOT' | 'Tacho' | 'Tax';
  count?: number;
  status: 'pending' | 'completed' | 'urgent';
  date: string;
  vehicleRef: string;
  vehicleType: string;
  time?: string;
}

export interface VehiclePlan {
  id: string;
  registration: string;
  division: string;
  region: string;
  location: string;
  supplier: string;
  adrTest?: string;
  annualService?: string;
  tachoCalibration?: string;
  tankTest?: string;
  tax?: string;
  deliveryDate?: string;
  contractStart?: string;
  contractEnd?: string;
  originalEnd?: string;
}

export interface AssetPlan {
  id: string;
  assetNumber: string;
  division: string;
  region: string;
  location: string;
  adrTest?: string;
  annualService?: string;
  corrosionInspection?: string;
  tankTest?: string;
  tax?: string;
}

export const planningEvents: PlanningEvent[] = [
  { id: '1', type: 'ADR', count: 1, status: 'pending', date: '2026-03-18', vehicleRef: 'ST11', vehicleType: 'Stainless Steel Tank', time: '09:00 AM' },
  { id: '2', type: 'Laden brake test', count: 1, status: 'pending', date: '2026-03-18', vehicleRef: 'LX70MME', vehicleType: 'Renault', time: '10:15 AM' },
  { id: '3', type: 'Laden brake test', count: 1, status: 'pending', date: '2026-03-18', vehicleRef: 'RL17', vehicleType: 'Rubber Lined Tank', time: '11:00 AM' },
  { id: '4', type: 'Major wheel service', count: 1, status: 'pending', date: '2026-03-18', vehicleRef: 'RL17', vehicleType: 'Rubber Lined Tank', time: '01:30 PM' },
  { id: '5', type: 'Corrosion inspection', count: 1, status: 'pending', date: '2026-03-18', vehicleRef: 'FCH2', vehicleType: 'Rubber Lined Tank', time: '03:00 PM' },
  { id: '6', type: 'PMI', count: 1, status: 'pending', date: '2026-03-18', vehicleRef: 'LW20AS', vehicleType: 'DAF', time: '04:45 PM' },
];

export const vehiclePlans: VehiclePlan[] = [
  { id: 'v1', registration: 'EX68BXJ', division: 'Transport', region: 'West Thurrock', location: 'HUB-02', supplier: 'Volvo Trucks', adrTest: '30 Oct 2026', annualService: '28 Mar 2026', tachoCalibration: '29 Aug 2026', tax: '01 Nov 2026' },
  { id: 'v2', registration: 'EX68BXM', division: 'Transport', region: 'West Thurrock', location: 'HUB-02', supplier: 'Volvo Trucks', adrTest: '21 Oct 2026', annualService: '27 Mar 2026', tachoCalibration: '20 Jan 2027', tax: '01 Nov 2026' },
  { id: 'v3', registration: 'EX68BXO', division: 'Transport', region: 'West Thurrock', location: 'HUB-02', supplier: 'Volvo Trucks', adrTest: '29 Oct 2026', annualService: '05 Dec 2026', tachoCalibration: '17 Jan 2027', tax: '01 Nov 2026' },
  { id: 'v4', registration: 'EX68BXR', division: 'Transport', region: 'West Thurrock', location: 'HUB-02', supplier: 'Volvo Trucks', adrTest: '13 Dec 2025', annualService: '27 Mar 2026', tachoCalibration: '19 Jan 2027', tax: '01 Nov 2026' },
  { id: 'v5', registration: 'EY16FHV', division: 'Transport', region: 'Widnes', location: 'HUB-04', supplier: 'Renault', annualService: '06 Feb 2027', tachoCalibration: '10 Feb 2028', tankTest: '24 Apr 2026', tax: '13 May 2026' },
  { id: 'v6', registration: 'EY66MZP', division: 'Transport', region: 'West Thurrock', location: 'HUB-02', supplier: 'DAF', adrTest: '19 May 2026', annualService: '10 Jan 2027', tachoCalibration: '26 Nov 2026', tax: '01 Oct 2026' },
  { id: 'v7', registration: 'EY66MZT', division: 'Transport', region: 'West Thurrock', location: 'HUB-02', supplier: 'DAF', adrTest: '08 Sep 2026', annualService: '23 Feb 2026', tachoCalibration: '15 May 2026', tax: '01 Oct 2026' },
  { id: 'v8', registration: 'EY66MZU', division: 'Transport', region: 'West Thurrock', location: 'HUB-02', supplier: 'DAF', adrTest: '13 Jul 2026', annualService: '28 Jan 2026', tachoCalibration: '04 Jun 2026', tax: '01 Oct 2026' },
  { id: 'v9', registration: 'EY74WNH', division: 'Transport', region: 'Hebburn', location: 'HUB-03', supplier: 'Mercedes', adrTest: '10 Jul 2026', annualService: '12 Sep 2026', tachoCalibration: '15 Sep 2026', tax: '01 Sep 2026' },
  { id: 'v10', registration: 'EY74WNJ', division: 'Transport', region: 'Hebburn', location: 'HUB-03', supplier: 'Mercedes', adrTest: '16 Jul 2026', tax: '18 Jul 2026' },
  { id: 'v11', registration: 'EY74WNM', division: 'Transport', region: 'Hebburn', location: 'HUB-03', supplier: 'Mercedes', adrTest: '18 Jul 2026', tax: '18 Jul 2026' },
  { id: 'v12', registration: 'EY74WNP', division: 'Transport', region: 'Hebburn', location: 'HUB-03', supplier: 'Mercedes', adrTest: '18 Jul 2026', tax: '18 Jul 2026' },
  { id: 'v13', registration: 'EY74WNS', division: 'Transport', region: 'Hebburn', location: 'HUB-03', supplier: 'Mercedes', adrTest: '18 Jul 2026', tax: '18 Jul 2026' },
  { id: 'v14', registration: 'EY74WNT', division: 'Transport', region: 'Hebburn', location: 'HUB-03', supplier: 'Mercedes', adrTest: '18 Jul 2026', tax: '18 Jul 2026' },
  { id: 'v15', registration: 'EY74WNU', division: 'Transport', region: 'Widnes', location: 'HUB-04', supplier: 'Mercedes', adrTest: '16 Jul 2026', tax: '16 Jul 2026' },
  { id: 'v16', registration: 'EY74WNW', division: 'Transport', region: 'Widnes', location: 'HUB-04', supplier: 'Mercedes', adrTest: '18 Jul 2026', annualService: '20 Aug 2026' },
];

export const assetPlans: AssetPlan[] = [
  { id: 'a1', assetNumber: '320', division: 'Transport', region: 'Selby', location: 'YARD-A', adrTest: '26 Feb 2027', corrosionInspection: '03 Mar 2026' },
  { id: 'a2', assetNumber: 'A02', division: 'Transport', region: 'West Thurrock', location: 'HUB-01', annualService: '12 Nov 2026' },
  { id: 'a3', assetNumber: 'BA1', division: 'Transport', region: 'Selby', location: 'YARD-B', adrTest: '12 Nov 2026', corrosionInspection: '14 Apr 2026' },
  { id: 'a4', assetNumber: 'TRAILER-X1', division: 'Logistics', region: 'North', location: 'YARD-C', annualService: '15 May 2026' },
  { id: 'a5', assetNumber: 'TRAILER-X2', division: 'Logistics', region: 'North', location: 'YARD-C', annualService: '20 Jun 2026' },
  { id: 'a6', assetNumber: 'CONTAINER-01', division: 'Storage', region: 'South', location: 'YARD-D', tax: '01 Jan 2027' },
  { id: 'a7', assetNumber: 'CONTAINER-02', division: 'Storage', region: 'South', location: 'YARD-D', tax: '01 Jan 2027' },
];
