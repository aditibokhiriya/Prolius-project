import React from 'react';

interface SummaryTabProps {
  asset: any;
  profile: any;
}

const SummaryTab: React.FC<SummaryTabProps> = ({ asset, profile }) => {
  return (
    <div className="animate-in fade-in duration-300">
      {[
        { label: 'Date asset added',   value: asset.dateAdded ? new Date(asset.dateAdded).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : (asset.createdAt ? new Date(asset.createdAt).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : '') },
        { label: 'Type',               value: asset.type || profile?.type || '' },
        { label: 'Category',           value: asset.category || profile?.category || '' },
        { label: 'Sub category',       value: asset.subCategory || profile?.subCategory || '' },
        { label: 'Manufacturer',       value: asset.manufacturer || profile?.manufacturer || '' },
        { label: 'Model',              value: asset.model || profile?.model || '' },
        { label: 'Odometer',           value: asset.odometer ? String(asset.odometer) : 'NA' },
        { label: 'Ownership status',   value: asset.ownership || '' },
        { label: 'Asset status',       value: asset.status || '', highlight: (asset.status||'').toLowerCase().includes('vor') ? 'text-rose-600 font-bold' : '' },
        { label: 'Asset availability', value: asset.availability || '', highlight: (asset.availability||'').toLowerCase().includes('repair') ? 'text-rose-600 font-bold' : '' },
        { label: 'Supplier',           value: asset.supplier || '' },
        { label: 'Hire status',        value: asset.hireStatus || '' },
        { label: 'Fuel type',          value: asset.fuelType || profile?.fuelType || 'NA' },
        { label: 'Engine type',        value: asset.engineType || profile?.engineType || 'NA' },
        { label: 'CO2 (g/km)',         value: asset.co2 || '' },
        { label: 'Created by',         value: asset.createdBy || 'System User' },
        { label: 'Created date',       value: asset.createdAt ? new Date(asset.createdAt).toLocaleString('en-GB', { hour:'2-digit', minute:'2-digit', second:'2-digit', day:'2-digit', month:'short', year:'numeric' }) : '' },
        { label: 'Last modified by',   value: asset.lastModifiedBy || 'System User' },
        { label: 'Last modified date', value: asset.updatedAt ? new Date(asset.updatedAt).toLocaleString('en-GB', { hour:'2-digit', minute:'2-digit', second:'2-digit', day:'2-digit', month:'short', year:'numeric' }) : '' },
      ].map((row, i) => (
        <div key={row.label} className={`flex border-b border-slate-200 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}>
          <span className="w-[220px] shrink-0 px-6 py-3.5 text-[12px] text-slate-600">{row.label}:</span>
          <span className={`flex-1 px-6 py-3.5 text-[12px] ${(row as any).highlight || 'text-slate-700'}`}>{row.value}</span>
        </div>
      ))}
    </div>
  );
};

export default SummaryTab;
