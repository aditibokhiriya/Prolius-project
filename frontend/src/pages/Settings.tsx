import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Monitor, 
  Percent, 
  Fuel, 
  FileText, 
  ShieldCheck, 
  Bell, 
  Activity,
  Save,
  MessageSquare,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { api } from '../utils/api';
import { 
  DisplaySettings, 
  HmrcSettings, 
  FuelSettings, 
  P11DSettings, 
  InsuranceSettings, 
  NotificationSettings, 
  DvsaSettings
} from '../components/settings/SettingsComponents';
import { useSettings } from '../context/SettingsContext';

const Settings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'Display';
  const setActiveTab = (tab: string) => setSearchParams({ tab });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<any>(null);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const { refreshSettings } = useSettings();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await api.get('/settings');
      setSettings(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching settings:', error);
      setLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updatedData = await api.put('/settings', settings);
      setSettings(updatedData);
      showToast('Settings saved successfully!');
      refreshSettings();
    } catch (error) {
      console.error('Error saving settings:', error);
      showToast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (section: string, field: string, value: any) => {
    setSettings((prev: any) => {
      if (field === '') {
        // Full section update (for arrays like hmrcRates)
        return { ...prev, [section]: value };
      }
      return {
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      };
    });
  };

  if (loading || !settings) return <div className="min-h-screen bg-white" />;

  const tabs = [
    { id: 'Display', label: 'Display', icon: <Monitor size={13} /> },
    { id: 'HMRC', label: 'HMRC CO2 %', icon: <Percent size={13} /> },
    { id: 'Fuel', label: 'Fuel Benefit', icon: <Fuel size={13} /> },
    { id: 'P11D', label: 'P11D Report', icon: <FileText size={13} /> },
    { id: 'Insurance', label: 'Insurance', icon: <ShieldCheck size={13} /> },
    { id: 'Notifications', label: 'Notifications', icon: <Bell size={13} /> },
    { id: 'DVSA', label: 'DVSA', icon: <Activity size={13} /> },
  ];

  const renderTabContent = () => {
    const props = { settings, updateSetting, onSave: handleSave, saving };
    switch (activeTab) {
      case 'Display': return <DisplaySettings {...props} />;
      case 'HMRC': return <HmrcSettings {...props} />;
      case 'Fuel': return <FuelSettings {...props} />;
      case 'P11D': return <P11DSettings {...props} />;
      case 'Insurance': return <InsuranceSettings {...props} />;
      case 'Notifications': return <NotificationSettings {...props} />;
      case 'DVSA': return <DvsaSettings {...props} />;
      default: return null;
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500 pb-10">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-[100] flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300 ${
          toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span className="text-[12px] font-normal">{toast.message}</span>
        </div>
      )}

      {/* Tabs - VehicleEdit style */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-[11px] font-semibold uppercase tracking-widest transition-all whitespace-nowrap outline-none focus:outline-none border-b-2 flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'text-indigo-600 border-transparent hover:bg-indigo-50'
              }`}
            >
              <span className={activeTab === tab.id ? 'text-white' : 'text-slate-400'}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic Content Area */}
        <div className="p-4 min-h-[500px]">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default Settings;
