import React from 'react';
import { X, Car } from 'lucide-react';

interface VehicleProfileDetailModalProps {
  isOpen: boolean;
  profile: any | null;
  onClose: () => void;
}

const OMIT_VALUES = new Set(['', null, undefined, 'N/A', 'Not Applicable']);

const VehicleProfileDetailModal: React.FC<VehicleProfileDetailModalProps> = ({ isOpen, profile, onClose }) => {
  if (!isOpen || !profile) return null;

  const fields = [
    { label: 'Type',           value: profile.type },
    { label: 'Category',       value: profile.category },
    { label: 'Sub Category',   value: profile.subCategory },
    { label: 'Manufacturer',   value: profile.manufacturer },
    { label: 'Model',          value: profile.model },
    { label: 'Fuel Type',      value: profile.fuelType },
    { label: 'Engine Type',    value: profile.engineType },
    { label: 'Vehicle Count',  value: profile.vehicleCount ?? 0 },
    { label: 'Profile Status', value: profile.profileStatus },
  ];

  const visibleFields = fields.filter(f => !OMIT_VALUES.has(f.value as any));

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-zinc-200">

        {/* Header */}
        <div className="px-8 py-5 flex items-center justify-between border-b border-zinc-200">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-indigo-600 text-white rounded-lg shadow-md shadow-indigo-200">
              <Car size={18} />
            </div>
            <div>
              <h3 className="text-[14px] font-normal text-slate-800">Vehicle Profile</h3>
              <p className="text-[10px] text-zinc-400 uppercase tracking-widest mt-0.5">Profile Details</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-50 rounded-lg transition-all text-zinc-400">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-8 overflow-y-auto flex-1">
          <div className="grid grid-cols-2 gap-x-6 gap-y-5">
            {visibleFields.map(({ label, value }) => (
              <div key={label} className="space-y-1">
                <p className="text-[10px] font-normal text-zinc-400 uppercase tracking-widest">{label}</p>
                {label === 'Profile Status' ? (
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-normal uppercase tracking-wider ${
                    value === 'Active'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}>
                    {value}
                  </span>
                ) : label === 'Vehicle Count' ? (
                  <p className="text-[13px] text-indigo-600 font-normal">{value}</p>
                ) : (
                  <p className="text-[13px] text-slate-800 font-normal">{value}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-zinc-200">
          <button
            onClick={onClose}
            className="w-full h-11 border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 uppercase tracking-widest hover:bg-zinc-50 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default VehicleProfileDetailModal;
