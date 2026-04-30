import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { X, Save, AlertCircle, Box, Zap, Upload, FileText, Trash2, Image as ImageIcon } from 'lucide-react';
import { api } from '../utils/api';

interface AddAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const initialFormData = {
  assetNumber: '', dateAssetAdded: '', type: '', ownershipStatus: '', assetStatus: '',
  assetAvailability: '', supplier: '', hireStatus: '', odometer: '',
  nominatedUser: '', registrationDate: '', replacementDate: '', operatorLicence: '',
  serialNumber: '', contractId: '', poNumber: '', nrmmCompliant: '', euTypeApprovalNumber: '',
  assetDivision: '', region: '', costCentre: '', entity: '', responsibleOfficer: '',
  repairMaintenanceLocation: '', annualServiceDate: '', nextServiceDate: '', tankTestDate: '',
  adrTest: '', motExpiryDate: '', pmiDate: '', lolerTest: '', maintenanceExpiryDate: '',
  tachoCalibrationDate: '', weeklyHireCharge: '',
  frontViewImage: '', backViewImage: '', leftViewImage: '', rightViewImage: '',
  assetDocuments: [] as { url: string; name: string }[],
};

const inputCls = 'w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-[12px] font-normal text-slate-800 placeholder:text-zinc-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-100 outline-none transition-all';

const AddAssetModal: React.FC<AddAssetModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (name: string, date: Date | null) => {
    setFormData(prev => ({ ...prev, [name]: date ? date.toISOString().split('T')[0] : '' }));
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        assetDocuments: formData.assetDocuments.map(d => d.url),
      };
      await api.post('/assets', payload);
      onSuccess();
      setFormData(initialFormData);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add asset');
    } finally {
      setIsSubmitting(false);
    }
  };

  const uploadImage = async (field: string, file?: File) => {
    if (!file) return;
    setUploadingField(field);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/upload', fd);
      if (res?.url) setFormData(prev => ({ ...prev, [field]: res.url }));
    } catch (err: any) {
      setError(err?.message || 'Image upload failed');
    } finally {
      setUploadingField(null);
    }
  };

  const removeImage = (field: string) => {
    setFormData(prev => ({ ...prev, [field]: '' }));
  };

  const uploadDocuments = async (files: FileList | null) => {
    if (!files?.length) return;
    setIsUploading(true);
    setError(null);
    try {
      const uploaded: { url: string; name: string }[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await api.post('/upload/file', fd);
        if (res?.url) uploaded.push({ url: res.url, name: res.originalname || file.name });
      }
      if (uploaded.length) {
        setFormData(prev => ({ ...prev, assetDocuments: [...prev.assetDocuments, ...uploaded] }));
      }
    } catch (err: any) {
      setError(err?.message || 'Document upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const removeDocument = (idx: number) => {
    setFormData(prev => ({ ...prev, assetDocuments: prev.assetDocuments.filter((_, i) => i !== idx) }));
  };

  const InputField = ({ label, name, type = 'text', placeholder = '', required = false }: any) => (
    <div className="space-y-1 group">
      <label className="text-[10px] font-normal text-zinc-500 uppercase tracking-widest pl-0.5">
        {label}{required && <span className="text-rose-400 ml-0.5">*</span>}
      </label>
      <input
        name={name} type={type}
        value={formData[name as keyof typeof formData] as string}
        onChange={handleChange}
        required={required}
        placeholder={placeholder}
        className={inputCls}
      />
    </div>
  );

  const DateField = ({ label, name, required = false }: { label: string; name: string; required?: boolean }) => (
    <div className="space-y-1 group">
      <label className="text-[10px] font-normal text-zinc-500 uppercase tracking-widest pl-0.5">
        {label}{required && <span className="text-rose-400 ml-0.5">*</span>}
      </label>
      <DatePicker
        selected={formData[name as keyof typeof formData] ? new Date(formData[name as keyof typeof formData] as string) : null}
        onChange={(date) => handleDateChange(name, date)}
        dateFormat="dd/MM/yyyy"
        placeholderText="DD/MM/YYYY"
        className={inputCls}
        wrapperClassName="w-full"
        popperPlacement="bottom-start"
        showYearDropdown
        showMonthDropdown
        dropdownMode="select"
        isClearable
        required={required}
      />
    </div>
  );

  const SelectField = ({ label, name, options, required = false }: any) => (
    <div className="space-y-1 group">
      <label className="text-[10px] font-normal text-zinc-500 uppercase tracking-widest pl-0.5">
        {label}{required && <span className="text-rose-400 ml-0.5">*</span>}
      </label>
      <select
        name={name}
        value={formData[name as keyof typeof formData] as string}
        onChange={handleChange}
        required={required}
        className={`${inputCls} appearance-none cursor-pointer`}
      >
        <option value="">Select</option>
        {options?.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );

  const SectionTitle = ({ title }: { title: string }) => (
    <div className="flex items-center gap-3 pt-2">
      <div className="h-px flex-1 bg-zinc-100" />
      <h4 className="text-[10px] font-normal text-zinc-400 uppercase tracking-[0.3em] whitespace-nowrap">{title}</h4>
      <div className="h-px flex-1 bg-zinc-100" />
    </div>
  );

  const imageFields = [
    { label: 'Front View', name: 'frontViewImage' },
    { label: 'Back View', name: 'backViewImage' },
    { label: 'Left View', name: 'leftViewImage' },
    { label: 'Right View', name: 'rightViewImage' },
  ];

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-5xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] border border-zinc-100">

        {/* Header */}
        <div className="px-8 py-5 flex items-center justify-between border-b border-zinc-100">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-indigo-600 text-white rounded-lg shadow-md shadow-indigo-200">
              <Box size={20} />
            </div>
            <div>
              <h3 className="text-[14px] font-normal text-slate-800 tracking-tight">Add New Asset</h3>
              <p className="text-[10px] text-zinc-400 font-normal uppercase tracking-widest mt-0.5 flex items-center gap-1">
                <Zap size={9} className="fill-current" /> Asset Expansion &amp; Lifecycle Management
              </p>
            </div>
          </div>
          <button onClick={handleCancel} className="p-2 hover:bg-zinc-50 rounded-lg transition-all text-zinc-400">
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-8 overflow-y-auto flex-1">
          <form id="asset-form" onSubmit={handleSubmit} className="space-y-8">

            {/* Summary */}
            <div className="space-y-4">
              <SectionTitle title="Summary" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <InputField label="Asset Number" name="assetNumber" required />
                <DateField label="Date Asset Added" name="dateAssetAdded" required />
                <SelectField label="Type" name="type" options={['Trailer', 'Tank', 'Skeletal', 'Flatbed', 'Curtainsider', 'Refrigerated', 'Tipper', 'Low Loader', 'Box', 'Other']} required />
                <SelectField label="Ownership Status" name="ownershipStatus" options={['Owned', 'Leased', 'Rented', 'Hire Purchase']} required />
                <SelectField label="Asset Status" name="assetStatus" options={['Roadworthy', 'VOR', 'Maintenance', 'Sold', 'Off Road']} required />
                <SelectField label="Asset Availability" name="assetAvailability" options={['In use', 'Available', 'Under Repair', 'Decommissioned']} required />
                <InputField label="Supplier" name="supplier" />
                <SelectField label="Hire Status" name="hireStatus" options={['Hired', 'Not Hired', 'N/A']} />
                <InputField label="Odometer" name="odometer" type="number" />
              </div>
            </div>

            {/* Administration */}
            <div className="space-y-4">
              <SectionTitle title="Administration" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <InputField label="Nominated User" name="nominatedUser" />
                <DateField label="Registration Date" name="registrationDate" />
                <DateField label="Replacement Date" name="replacementDate" />
                <InputField label="Operator Licence" name="operatorLicence" />
                <InputField label="Serial Number" name="serialNumber" />
                <InputField label="Contract ID" name="contractId" />
                <InputField label="PO Number" name="poNumber" />
                <SelectField label="NRMM Compliant" name="nrmmCompliant" options={['Yes', 'No', 'N/A']} required />
                <InputField label="EU Type Approval Number" name="euTypeApprovalNumber" />
              </div>
            </div>

            {/* Assignment */}
            <div className="space-y-4">
              <SectionTitle title="Assignment" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <SelectField label="Asset Division" name="assetDivision" options={['Transport', 'Logistics', 'Operations', 'Maintenance']} required />
                <SelectField label="Region" name="region" options={['North', 'South', 'Midlands', 'East', 'West', 'Selby', 'West Thurrock', 'Widnes', 'Hebburn', 'Newport']} required />
                <InputField label="Cost Centre" name="costCentre" />
                <InputField label="Entity" name="entity" />
                <InputField label="Responsible Officer" name="responsibleOfficer" />
              </div>
            </div>

            {/* Planning */}
            <div className="space-y-4">
              <SectionTitle title="Planning" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <InputField label="Repair / Maintenance Location" name="repairMaintenanceLocation" />
                <DateField label="Annual Service Date" name="annualServiceDate" />
                <DateField label="Next Service Date" name="nextServiceDate" />
                <DateField label="Tank Test Date" name="tankTestDate" />
                <DateField label="ADR Test Date" name="adrTest" />
                <DateField label="MOT Expiry Date" name="motExpiryDate" />
                <DateField label="PMI Date" name="pmiDate" />
                <DateField label="LOLER Test Date" name="lolerTest" />
                <DateField label="Maintenance Expiry Date" name="maintenanceExpiryDate" />
                <DateField label="Tacho Calibration Date" name="tachoCalibrationDate" />
              </div>
            </div>

            {/* Costs */}
            <div className="space-y-4">
              <SectionTitle title="Costs" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-normal text-zinc-500 uppercase tracking-widest pl-0.5">Weekly Hire / Charge</label>
                  <div className="flex">
                    <span className="px-2.5 py-2 bg-white border border-r-0 border-zinc-200 rounded-l-lg text-[11px] text-zinc-500">£</span>
                    <input
                      name="weeklyHireCharge" type="number"
                      value={formData.weeklyHireCharge} onChange={handleChange}
                      className="flex-1 px-3 py-2 bg-white border border-zinc-200 rounded-r-lg text-[12px] font-normal text-slate-800 outline-none focus:border-indigo-600 transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Asset Images */}
            <div className="space-y-4">
              <SectionTitle title="Asset Images" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {imageFields.map(({ label, name }) => {
                  const url = formData[name as keyof typeof formData] as string;
                  const isLoading = uploadingField === name;
                  return (
                    <div key={name} className="space-y-1">
                      <label className="text-[10px] font-normal text-zinc-500 uppercase tracking-widest">{label}</label>
                      <div className="relative border border-dashed border-zinc-200 rounded-lg overflow-hidden bg-zinc-50 aspect-video flex flex-col items-center justify-center hover:border-indigo-300 transition-all">
                        {isLoading ? (
                          <div className="flex flex-col items-center gap-2">
                            <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                            <span className="text-[10px] text-zinc-400">Uploading…</span>
                          </div>
                        ) : url ? (
                          <>
                            <img src={url} alt={label} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removeImage(name)}
                              className="absolute top-1 right-1 p-1 bg-white/80 hover:bg-rose-50 text-rose-500 rounded-md transition-all"
                            >
                              <Trash2 size={12} />
                            </button>
                          </>
                        ) : (
                          <>
                            <ImageIcon size={20} className="text-zinc-300 mb-2" />
                            <p className="text-[10px] text-zinc-400 mb-2">No image</p>
                          </>
                        )}
                        {!url && !isLoading && (
                          <label className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] rounded cursor-pointer transition-all flex items-center gap-1">
                            <Upload size={10} /> Upload
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadImage(name, e.target.files?.[0])} />
                          </label>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Asset Documents */}
            <div className="space-y-4">
              <SectionTitle title="Asset Documents" />
              <div className="border border-dashed border-zinc-200 rounded-lg p-4 bg-zinc-50 space-y-3">
                <label className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] rounded-md cursor-pointer transition-all w-fit">
                  {isUploading ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Uploading…</span>
                    </>
                  ) : (
                    <>
                      <Upload size={12} />
                      <span>Add files</span>
                    </>
                  )}
                  <input type="file" multiple className="hidden" disabled={isUploading} onChange={(e) => uploadDocuments(e.target.files)} />
                </label>
                {formData.assetDocuments.length > 0 && (
                  <div className="space-y-1.5">
                    {formData.assetDocuments.map((doc, idx) => (
                      <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-zinc-200 rounded-lg">
                        <FileText size={12} className="text-indigo-400 flex-shrink-0" />
                        <a href={doc.url} target="_blank" rel="noreferrer" className="text-[11px] text-slate-700 truncate flex-1 hover:text-indigo-600 transition-colors">{doc.name}</a>
                        <button type="button" onClick={() => removeDocument(idx)} className="p-0.5 text-zinc-400 hover:text-rose-500 transition-colors flex-shrink-0">
                          <Trash2 size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-lg flex items-center gap-3 text-rose-600">
                <AlertCircle size={16} />
                <p className="text-[11px] font-normal uppercase tracking-widest">{error}</p>
              </div>
            )}
          </form>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 border-t border-zinc-100 flex items-center justify-center gap-3">
          <button type="button" onClick={handleCancel}
            className="px-6 py-2 border border-zinc-200 rounded-lg text-[11px] font-normal text-zinc-600 uppercase tracking-widest hover:bg-zinc-50 transition-all">
            Cancel
          </button>
          <button type="submit" form="asset-form" disabled={isSubmitting || !!uploadingField || isUploading}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-[11px] font-normal uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-60 shadow-md shadow-indigo-100">
            {isSubmitting ? (
              <><div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Saving…</span></>
            ) : (<><Save size={13} /><span>Save Asset</span></>)}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddAssetModal;
