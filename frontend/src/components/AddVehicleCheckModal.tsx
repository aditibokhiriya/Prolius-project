import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle, ClipboardCheck, Zap } from 'lucide-react';
import { api } from '../utils/api';

interface AddVehicleCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AddVehicleCheckModal: React.FC<AddVehicleCheckModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    registration: '',
    checkType: 'Daily Check',
    odometer: '',
    vehicleStatus: 'Roadworthy',
    result: 'Passed',
    createdBy: 'Inspector',
    checkDuration: '15 mins',
    category: 'HGV',
    model: '',
    manufacturer: ''
  });

  const [vehicles, setVehicles] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchVehicles();
    }
  }, [isOpen]);

  const fetchVehicles = async () => {
    try {
      const data = await api.get('/vehicles');
      setVehicles(data);
    } catch (err) {
      console.error('Failed to fetch vehicles', err);
    }
  };

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      // Basic validation
      if (!formData.registration) {
        throw new Error('Please select a vehicle');
      }

      await api.post('/checks', formData);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to add check');
    } finally {
      setIsSubmitting(false);
    }
  };

  const InputField = ({ label, name, value, placeholder, type = "text" }: any) => (
    <div className="space-y-1 group">
      <label className="text-[10px] font-normal text-indigo-600 uppercase tracking-widest pl-0.5 group-focus-within:text-blue-600 transition-colors">
        {label}
      </label>
      <input 
        type={type}
        name={name}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full px-3 py-2 bg-white border border-blue-200 rounded-sm text-[12px] font-normal text-indigo-600 placeholder:text-blue-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/10 outline-none transition-all"
      />
    </div>
  );

  const SelectField = ({ label, name, value, options }: any) => (
    <div className="space-y-1 group">
        <label className="text-[10px] font-normal text-indigo-600 uppercase tracking-widest pl-0.5 group-focus-within:text-blue-600 transition-colors">
            {label}
        </label>
        <select 
            name={name}
            value={value}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-white border border-blue-200 rounded-sm text-[12px] font-normal text-indigo-600 focus:border-blue-500 outline-none transition-all appearance-none cursor-pointer"
        >
            {options.map((opt: string) => (
                <option key={opt} value={opt}>{opt}</option>
            ))}
        </select>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-indigo-600/20 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-[800px] rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden animate-in zoom-in-95 duration-300 border border-blue-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-8 py-6 flex items-center justify-between border-b border-blue-50 shadow-sm relative overflow-hidden bg-blue-50/20">
          <div className="absolute top-0 left-0 w-1 h-full bg-indigo-600/20"></div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600 text-white rounded-sm shadow-xl shadow-blue-100">
                <ClipboardCheck size={24} />
            </div>
            <div>
                <h3 className="text-[14px] font-normal text-indigo-600 uppercase tracking-[0.2em] leading-tight">
                  + Add New Vehicle Check
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-[10px] text-blue-400 font-normal uppercase tracking-widest flex items-center gap-1.5">
                    <Zap size={10} className="fill-current" />
                    Fleet Safety & Compliance Audit
                  </p>
                  <span className="w-1 h-1 bg-blue-200 rounded-full"></span>
                  <p className="text-[10px] text-blue-300 font-normal uppercase tracking-tight">Digital Sync v4.2</p>
                </div>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-rose-50 hover:text-rose-500 rounded-full transition-all text-blue-300 flex items-center justify-center border border-transparent hover:border-rose-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">
          <form id="addVehicleCheckForm" onSubmit={handleSubmit} className="space-y-8">
            
            {/* Core Audit Information Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-blue-50"></div>
                <h4 className="text-[11px] font-normal text-blue-600 uppercase tracking-[0.3em] whitespace-nowrap">Audit Foundation</h4>
                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-blue-50"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-1 group">
                    <label className="text-[10px] font-normal text-indigo-600 uppercase tracking-widest pl-0.5">
                        Vehicle Registration
                    </label>
                    <select 
                        name="registration"
                        value={formData.registration}
                        onChange={handleChange}
                        className="w-full px-3 py-2 bg-white border border-blue-200 rounded-sm text-[12px] font-normal text-indigo-600 focus:border-blue-500 outline-none transition-all appearance-none cursor-pointer"
                    >
                        <option value="">Select a vehicle...</option>
                        {vehicles.map((v: any) => (
                            <option key={v._id} value={v.registrationNumber}>{v.registrationNumber} - {v.make} {v.model}</option>
                        ))}
                    </select>
                </div>
                
                <SelectField 
                    label="Check Protocol" 
                    name="checkType" 
                    value={formData.checkType} 
                    options={['Daily Check', 'Weekly Inspection', 'Safety Audit', 'Pre-Trip', 'Post-Trip']} 
                />

                <InputField 
                    label="Current Odometer" 
                    name="odometer" 
                    value={formData.odometer} 
                    placeholder="e.g. 172,876 km" 
                />
              </div>
            </div>

            {/* Performance & Status Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-blue-50"></div>
                <h4 className="text-[11px] font-normal text-blue-600 uppercase tracking-[0.3em] whitespace-nowrap">Status Metrics</h4>
                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-blue-50"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                <SelectField 
                    label="Fleet Unit Status" 
                    name="vehicleStatus" 
                    value={formData.vehicleStatus} 
                    options={['Roadworthy', 'Roadworthy (with defects)', 'Advisory', 'VOR (Vehicle Off Road)']} 
                />

                <SelectField 
                    label="Safety Result" 
                    name="result" 
                    value={formData.result} 
                    options={['Passed', 'Failed', 'Advisory', 'Incomplete']} 
                />
              </div>
            </div>

            {/* Personnel & Tracking Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-blue-50"></div>
                <h4 className="text-[11px] font-normal text-blue-600 uppercase tracking-[0.3em] whitespace-nowrap">Audit Accountability</h4>
                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-blue-50"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField 
                    label="Lead Inspector" 
                    name="createdBy" 
                    value={formData.createdBy} 
                    placeholder="Inspector name" 
                />
                <InputField 
                    label="Protocol Duration" 
                    name="checkDuration" 
                    value={formData.checkDuration} 
                    placeholder="e.g. 15 mins" 
                />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-sm flex items-center gap-4 text-rose-600 animate-in slide-in-from-top-2">
                <div className="p-2 bg-white rounded-full text-rose-500 shadow-sm">
                    <AlertCircle size={18} />
                </div>
                <p className="text-[11px] font-normal uppercase tracking-widest">{error}</p>
              </div>
            )}
          </form>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-blue-50/20 border-t border-blue-50 flex gap-4">
          <button 
            type="button" 
            onClick={onClose}
            className="flex-1 h-[48px] px-6 border border-blue-200 rounded-sm text-[11px] font-normal text-blue-600 uppercase tracking-[0.2em] hover:bg-blue-50 transition-all font-sans relative overflow-hidden group"
          >
            <span className="relative z-10">Discard Audit</span>
          </button>
          <button 
            type="submit" 
            form="addVehicleCheckForm"
            disabled={isSubmitting}
            className="flex-1 h-[48px] px-6 bg-indigo-600 text-white rounded-sm text-[11px] font-normal uppercase tracking-[0.2em] hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 disabled:bg-indigo-300 shadow-xl shadow-indigo-100 group"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <Save size={16} />
                <span className="relative z-10">Commit Audit to Fleet</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddVehicleCheckModal;
