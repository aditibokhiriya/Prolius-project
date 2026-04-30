import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Edit, CheckSquare, Image as ImageIcon } from 'lucide-react';
import { api } from '../utils/api';
import VehicleProfileModal from '../components/VehicleProfileModal';

/* ─── helpers ────────────────────────────────────────────── */
const InfoRow = ({ label, value }: { label: string; value: any }) => (
  <div className="flex items-start border-b border-zinc-100 last:border-0 hover:bg-indigo-50/20 transition-all">
    <span className="w-[210px] shrink-0 px-4 py-2.5 text-[12px] font-normal text-slate-800">
      {label}
    </span>
    <span className="flex-1 px-4 py-2.5 text-[11px] font-normal text-slate-600">
      {value !== null && value !== undefined && value !== '' ? String(value) : ''}
    </span>
  </div>
);

const SectionCard = ({ title, gradient, children }: { title: string; gradient: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
    <div className={`px-5 py-3 border-b border-zinc-100 bg-gradient-to-r ${gradient}`}>
      <h2 className="text-[12px] font-normal uppercase tracking-widest text-white/90">{title}</h2>
    </div>
    {children}
  </div>
);

/* ─── page ───────────────────────────────────────────────── */
const VehicleProfileDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const data = await api.get(`/vehicle-profiles/${id}`);
      setProfile(data);
    } catch (err) {
      console.error('Failed to fetch profile', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { if (id) fetchProfile(); }, [id]);

  if (isLoading) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <Loader2 size={28} className="animate-spin text-indigo-400" />
    </div>
  );

  if (!profile) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <p className="text-[13px] text-zinc-400">Profile not found.</p>
    </div>
  );

  const f = (v: any) => (v !== null && v !== undefined && v !== '') ? String(v) : '—';
  const money = (v: any) => (v !== null && v !== undefined && v !== '') ? `£ ${v}` : '—';

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

      {/* Toolbar */}
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-zinc-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500 transition-all">
            <ArrowLeft size={16} />
          </button>
          <p className="text-[10px] font-normal text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
            <span onClick={() => navigate('/')} className="cursor-pointer hover:text-indigo-500 transition-colors">Home</span>
            <span className="text-zinc-300">›</span>
            <span onClick={() => navigate('/vehicle-profiles')} className="cursor-pointer hover:text-indigo-500 transition-colors">Vehicle Profile</span>
            <span className="text-zinc-300">›</span>
            <span className="text-zinc-600 font-semibold">Details</span>
          </p>
        </div>
        <button onClick={() => navigate(`/vehicle-profiles/${profile._id}/edit`)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-[11px] uppercase tracking-widest rounded-lg hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
          <Edit size={13} /> Edit Vehicle Profile
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Type',           value: profile.type,          color: 'from-indigo-500 to-indigo-600' },
          { label: 'Profile Status', value: profile.profileStatus, color: 'from-emerald-500 to-emerald-600' },
          { label: 'Manufacturer',   value: profile.manufacturer,  color: 'from-amber-500 to-orange-500' },
          { label: 'Model',          value: profile.model,         color: 'from-violet-500 to-purple-600' },
        ].map((card, i) => (
          <div key={i} className={`bg-gradient-to-br ${card.color} rounded-xl px-4 py-3 text-white shadow-md`}>
            <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-1">{card.label}</p>
            <p className="text-[15px] font-normal text-white leading-tight">{card.value || '—'}</p>
          </div>
        ))}
      </div>

      {/* Details + Images */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <SectionCard title="Vehicle Profile Details" gradient="from-indigo-600 to-violet-600">
          <InfoRow label="Profile status"             value={f(profile.profileStatus)} />
          <InfoRow label="Type"                       value={f(profile.type)} />
          <InfoRow label="Category"                   value={f(profile.category)} />
          <InfoRow label="Odometer setting"           value={f(profile.odometerSetting)} />
          <InfoRow label="Sub category"               value={f(profile.subCategory)} />
          <InfoRow label="Usage"                      value={f(profile.usage)} />
          <InfoRow label="Manufacturer"               value={f(profile.manufacturer)} />
          <InfoRow label="Model"                      value={f(profile.model)} />
          <InfoRow label="Description"                value={f(profile.description)} />
          <InfoRow label="Notes"                      value={f(profile.notes)} />
          <InfoRow label="Bodybuilder"                value={f(profile.bodybuilder)} />
          <InfoRow label="Gross vehicle weight (kg)"  value={f(profile.grossVehicleWeight)} />
          <InfoRow label="Kerb weight (kg)"           value={f(profile.kerbWeight)} />
          <InfoRow label="Payload (kg)"               value={f(profile.payload)} />
          <InfoRow label="Tyre size drive"            value={f(profile.tyreSizeDrive)} />
          <InfoRow label="Tyre size steer"            value={f(profile.tyreSizeSteer)} />
          <InfoRow label="Tyre pressure drive"        value={f(profile.tyrePressureDrive)} />
          <InfoRow label="Tyre pressure steer"        value={f(profile.tyrePressureSteer)} />
          <InfoRow label="Nut size"                   value={f(profile.nutSize)} />
          <InfoRow label="Re-torque"                  value={f(profile.retorque)} />
          <InfoRow label="Length (mm)"                value={f(profile.lengthMm)} />
          <InfoRow label="Width (mm)"                 value={f(profile.widthMm)} />
          <InfoRow label="Height (mm)"                value={f(profile.heightMm)} />
          <InfoRow label="Fuel type"                  value={f(profile.fuelType)} />
          <InfoRow label="Type of engine"             value={f(profile.engineType)} />
          <InfoRow label="Engine size"                value={f(profile.engineSize)} />
          <InfoRow label="Oil grade"                  value={f(profile.oilGrade)} />
          <InfoRow label="MPG"                        value={f(profile.mpg)} />
          <InfoRow label="CO2 (g/km)"                 value={f(profile.co2)} />
          <InfoRow label="Tank capacity"              value={f(profile.tankCapacity)} />
          <InfoRow label="Monthly vehicle insurance cost" value={money(profile.monthlyInsuranceCost)} />
          <InfoRow label="Monthly vehicle tax"        value={money(profile.monthlyVehicleTax)} />
          <InfoRow label="Total maintenance budget"   value={f(profile.totalMaintenanceBudget)} />
          <InfoRow label="ADR test interval"          value={f(profile.adrTestInterval)} />
          <InfoRow label="Cambelt change interval"    value={f(profile.cambeltChangeInterval)} />
          <InfoRow label="Compressor service interval" value={f(profile.compressorServiceInterval)} />
          <InfoRow label="Invertor service interval"  value={f(profile.invertorServiceInterval)} />
          <InfoRow label="Laden brake test interval"  value={f(profile.ladenBrakeTestInterval)} />
          <InfoRow label="LOLER test interval"        value={f(profile.lolerTestInterval)} />
          <InfoRow label="PMI interval"               value={f(profile.pmiInterval)} />
          <InfoRow label="PTO service interval"       value={f(profile.ptoServiceInterval)} />
          <InfoRow label="Service interval type"      value={f(profile.serviceIntervalType)} />
          <InfoRow label="Service interval"           value={f(profile.serviceInterval)} />
          <InfoRow label="Mandatory return"           value={f(profile.mandatoryReturn)} />
        </SectionCard>

        <SectionCard title="Vehicle Profile Images" gradient="from-amber-500 to-orange-500">
          {(['backViewImage', 'frontViewImage', 'leftViewImage', 'rightViewImage'] as const).map(key => {
            const labels: Record<string, string> = {
              backViewImage: 'Back view', frontViewImage: 'Front view',
              leftViewImage: 'Left view', rightViewImage: 'Right view',
            };
            return (
              <div key={key} className="border-b border-zinc-100 last:border-0">
                <p className="px-4 py-2 text-[11px] font-normal text-zinc-500 uppercase tracking-widest">{labels[key]}</p>
                {profile[key] ? (
                  <img src={profile[key]} alt={labels[key]} className="w-full max-h-48 object-cover" />
                ) : (
                  <div className="mx-4 mb-3 flex items-center gap-2 px-3 py-2.5 bg-zinc-50 rounded-lg border border-zinc-100">
                    <ImageIcon size={13} className="text-zinc-300" />
                    <span className="text-[11px] text-zinc-400">No image uploaded</span>
                  </div>
                )}
              </div>
            );
          })}
        </SectionCard>
      </div>

      {/* Checklist + Ad-hoc Defects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <SectionCard title="Checklist" gradient="from-emerald-500 to-teal-600">
          <div className="p-4 grid grid-cols-1 gap-1.5 max-h-[420px] overflow-y-auto">
            {(profile.checklist || []).length > 0 ? (
              (profile.checklist as string[]).map((item, i) => (
                <div key={i} className="flex items-start gap-2 px-2 py-1 rounded-lg hover:bg-emerald-50/40 transition-all">
                  <CheckSquare size={13} className="text-emerald-500 mt-0.5 shrink-0" />
                  <span className="text-[12px] font-normal text-slate-700">{item}</span>
                </div>
              ))
            ) : (
              <p className="text-[12px] text-zinc-400 px-2">No checklist items.</p>
            )}
          </div>
        </SectionCard>

        <SectionCard title="Ad-hoc Defects" gradient="from-rose-500 to-pink-600">
          <div className="p-4 grid grid-cols-1 gap-1.5">
            {(profile.adHocDefects || []).length > 0 ? (
              (profile.adHocDefects as string[]).map((item, i) => (
                <div key={i} className="flex items-start gap-2 px-2 py-1 rounded-lg hover:bg-rose-50/40 transition-all">
                  <CheckSquare size={13} className="text-emerald-500 mt-0.5 shrink-0" />
                  <span className="text-[12px] font-normal text-slate-700">{item}</span>
                </div>
              ))
            ) : (
              <p className="text-[12px] text-zinc-400 px-2">No ad-hoc defects.</p>
            )}
          </div>
        </SectionCard>
      </div>

      {/* Shared Edit Modal — pre-filled from DB via profileId */}
      {isEditing && (
        <VehicleProfileModal
          profileId={profile._id}
          onClose={() => setIsEditing(false)}
          onSuccess={() => { setIsEditing(false); fetchProfile(); }}
        />
      )}
    </div>
  );
};

export default VehicleProfileDetails;
