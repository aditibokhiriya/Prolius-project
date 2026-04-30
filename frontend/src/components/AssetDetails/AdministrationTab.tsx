import React from 'react';

interface AdministrationTabProps {
  asset: any;
  profile: any;
}

const AdministrationTab: React.FC<AdministrationTabProps> = ({ asset, profile }) => {
  return (
    <div className="animate-in fade-in duration-300">
      {[
        { label: 'Nominated user',           value: asset.nominatedUser || '' },
        { label: 'Registration date',        value: asset.registrationDate ? new Date(asset.registrationDate).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : '' },
        { label: 'Replacement date',         value: asset.replacementDate ? new Date(asset.replacementDate).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : '' },
        { label: 'Operator licence',         value: asset.operatorLicence || '' },
        { label: 'Serial number',            value: asset.serialNumber || '' },
        { label: 'Contract ID',              value: asset.contractId || '' },
        { label: 'PO number',                value: asset.poNumber || '' },
        { label: 'Asset division',           value: asset.division || '' },
        { label: 'Asset region',             value: asset.region || '' },
        { label: 'Asset location',           value: asset.location || '' },
        { label: 'NRMM compliant',           value: asset.nrmmCompliant || 'NA' },
        { label: 'EU type approval number',  value: asset.euTypeApprovalNumber || '0' },
        { label: 'ADR test interval',        value: asset.adrTestInterval || profile?.adrTestInterval || '' },
        { label: 'PMI Interval',             value: asset.pmiInterval || profile?.pmiInterval || '' },
        { label: 'Rubber integrity test interval', value: asset.rubberIntegrityTestInterval || profile?.rubberIntegrityTestInterval || 'none' },
        { label: 'Service frequency',        value: asset.serviceFrequency || profile?.annualServiceInterval || '' },
        { label: 'Tank test interval',       value: asset.tankTestInterval || profile?.tankTestInterval || '' },
      ].map((row, i) => (
        <div key={row.label} className={`flex border-b border-slate-200 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}>
          <span className="w-[220px] shrink-0 px-6 py-3.5 text-[12px] text-slate-600">{row.label}:</span>
          <span className="flex-1 px-6 py-3.5 text-[12px] text-slate-700">{row.value}</span>
        </div>
      ))}
    </div>
  );
};

export default AdministrationTab;
