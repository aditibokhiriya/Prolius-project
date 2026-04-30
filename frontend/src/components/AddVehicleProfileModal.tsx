import React, { useState } from 'react';
import { X, Save, AlertCircle, Car } from 'lucide-react';
import { api } from '../utils/api';

interface AddVehicleProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const FUEL_TYPES = ['Diesel', 'Petrol', 'Electric', 'Hybrid', 'LPG', 'CNG', 'Hydrogen'];
const ENGINE_TYPES = [
  'Euro V diesel',
  'Euro VI diesel (Adblue)',
  'Euro VI diesel',
  'Euro IV diesel',
  'Electric Motor',
  'Petrol',
  'Hybrid',
];
const CATEGORIES = ['HGV', 'Non-HGV', 'LCV', 'Car', 'Trailer', 'Plant', 'Other'];
const SUB_CATEGORIES = ['HGV', 'Van', 'Car', 'Trailer', 'None', 'Other'];
const STATUSES = ['Active', 'Inactive'];

const inputCls =
  'w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-[12px] font-normal text-slate-800 placeholder:text-zinc-300 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-100 outline-none transition-all';

const AddVehicleProfileModal: React.FC<AddVehicleProfileModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    type: '',
    category: '',
    subCategory: '',
    manufacturer: '',
    model: '',
    fuelType: '',
    engineType: '',
    profileStatus: 'Active',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await api.post('/vehicle-profiles', form);
      onSuccess();
      onClose();
      setForm({ type: '', category: '', subCategory: '', manufacturer: '', model: '', fuelType: '', engineType: '', profileStatus: 'Active' });
    } catch (err: any) {
      setError(err.message || 'Failed to add vehicle profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const Field = ({ label, name, required = false }: { label: string; name: string; required?: boolean }) => (
    <div className="space-y-1">
      <label className="text-[10px] font-normal text-zinc-500 uppercase tracking-widest">
        {label}{required && <span className="text-rose-400 ml-0.5">*</span>}
      </label>
      <input
        name={name}
        value={form[name as keyof typeof form]}
        onChange={handleChange}
        required={required}
        className={inputCls}
      />
    </div>
  );

  const Select = ({ label, name, options, required = false }: { label: string; name: string; options: string[]; required?: boolean }) => (
    <div className="space-y-1">
      <label className="text-[10px] font-normal text-zinc-500 uppercase tracking-widest">
        {label}{required && <span className="text-rose-400 ml-0.5">*</span>}
      </label>
      <select
        name={name}
        value={form[name as keyof typeof form]}
        onChange={handleChange}
        required={required}
        className={`${inputCls} appearance-none cursor-pointer`}
      >
        <option value="">Select</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] border border-zinc-200">

        {/* Header */}
        <div className="px-8 py-5 flex items-center justify-between border-b border-zinc-200">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-indigo-600 text-white rounded-lg shadow-md shadow-indigo-200">
              <Car size={18} />
            </div>
            <div>
              <h3 className="text-[14px] font-normal text-slate-800">Add Vehicle Profile</h3>
              <p className="text-[10px] text-zinc-400 uppercase tracking-widest mt-0.5">Fleet Profile Management</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-50 rounded-lg transition-all text-zinc-400">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form id="vp-form" onSubmit={handleSubmit} className="p-8 overflow-y-auto flex-1">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Type" name="type" required />
            <Select label="Category" name="category" options={CATEGORIES} required />
            <Select label="Sub Category" name="subCategory" options={SUB_CATEGORIES} required />
            <Field label="Manufacturer" name="manufacturer" required />
            <Field label="Model" name="model" required />
            <Select label="Fuel Type" name="fuelType" options={FUEL_TYPES} required />
            <Select label="Engine Type" name="engineType" options={ENGINE_TYPES} required />
            <Select label="Profile Status" name="profileStatus" options={STATUSES} required />
          </div>

          {error && (
            <div className="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-lg flex items-center gap-3 text-rose-600">
              <AlertCircle size={15} />
              <p className="text-[11px] font-normal uppercase tracking-widest">{error}</p>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-zinc-200 flex gap-3">
          <button type="button" onClick={onClose}
            className="flex-1 h-11 border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 uppercase tracking-widest hover:bg-zinc-50 transition-all">
            Cancel
          </button>
          <button type="submit" form="vp-form" disabled={isSubmitting}
            className="flex-1 h-11 bg-indigo-600 text-white rounded-lg text-[11px] font-normal uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-60 shadow-md shadow-indigo-100">
            {isSubmitting ? 'Saving...' : (<><Save size={13} /><span>Save Profile</span></>)}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddVehicleProfileModal;
