import React from 'react';

export interface VehiclePlan {
  id: string;
  registration: string;
  division: string;
  region: string;
  location?: string;
  supplier?: string;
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
  location?: string;
  supplier?: string;
  corrosionInspection?: string;
  tankTest?: string;
  tax?: string;
  pmi?: string;
}

export const vehiclePlans: VehiclePlan[] = [
  { 
    id: '1', 
    registration: 'EX68BXJ', 
    division: 'Transport', 
    region: 'West Thurrock', 
    adrTest: '30 Oct 2026', 
    annualService: '28 Mar 2026', 
    tachoCalibration: '29 Aug 2026', 
    tax: '01 Nov 2026',
    deliveryDate: '15 Sep 2018',
    contractStart: '01 Jan 2019',
    contractEnd: '01 Jan 2027'
  },
  { 
    id: '2', 
    registration: 'EX68BXM', 
    division: 'Transport', 
    region: 'West Thurrock', 
    adrTest: '21 Oct 2026', 
    annualService: '27 Mar 2026', 
    tachoCalibration: '20 Jan 2027', 
    tax: '01 Nov 2026' 
  },
  { 
    id: '3', 
    registration: 'EX68BXO', 
    division: 'Transport', 
    region: 'West Thurrock', 
    adrTest: '29 Oct 2026', 
    annualService: '05 Dec 2026', 
    tachoCalibration: '17 Jan 2027', 
    tax: '01 Nov 2026' 
  },
  { 
    id: '4', 
    registration: 'EX68BXR', 
    division: 'Transport', 
    region: 'West Thurrock', 
    adrTest: '13 Dec 2025', // OVERDUE (Red)
    annualService: '27 Mar 2026', 
    tachoCalibration: '19 Jan 2027', 
    tax: '01 Nov 2026' 
  },
  { 
    id: '5', 
    registration: 'EY66MZP', 
    division: 'Transport', 
    region: 'West Thurrock', 
    adrTest: '19 May 2026', 
    annualService: '10 Jan 2027', 
    tachoCalibration: '26 Nov 2026', 
    tax: '01 Oct 2026',
    tankTest: '05 Apr 2028'
  },
  { 
    id: '6', 
    registration: 'EY66MZT', 
    division: 'Transport', 
    region: 'West Thurrock', 
    adrTest: '08 Sep 2026', 
    annualService: '23 Feb 2026', // UPCOMING/OVERDUE (Orange/Red)
    tachoCalibration: '15 May 2026', 
    tax: '01 Oct 2026',
    tankTest: '19 May 2028'
  },
  { 
    id: '7', 
    registration: 'EY74WNH', 
    division: 'Transport', 
    region: 'Hebburn', 
    adrTest: '10 Jul 2026', 
    annualService: '15 Sep 2026', 
    tachoCalibration: '15 Sep 2026', 
    tax: '01 Sep 2026' 
  },
];

export const assetPlans: AssetPlan[] = [
  { id: '1', assetNumber: 'AST-9001', division: 'Bulk', region: 'North', corrosionInspection: '12 Jan 2027', pmi: 'Quarterly' },
  { id: '2', assetNumber: 'AST-9002', division: 'Bulk', region: 'South', corrosionInspection: '15 Jun 2026', pmi: 'Annually' },
  { id: '3', assetNumber: 'TRAILER-101', division: 'Transport', region: 'West', tankTest: '20 Oct 2028', tax: '01 Dec 2026' },
];
