import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  BarChart3, 
  ChevronRight, 
  FileText, 
  Database, 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  Search, 
  X as XIcon, 
  Download, 
  Trash2,
  Clock,
  Layout,
  Plus
} from 'lucide-react';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Button from '../components/common/Button';
import { api } from '../utils/api';
import "../styles/datepicker-custom.css";

interface Report {
  _id: string;
  name: string;
  description: string;
  reportType: string;
  status: 'Draft' | 'Final' | 'Generated' | 'Approved' | 'Rejected';
  config?: {
    dataSource?: 'Vehicle' | 'Asset';
    categories?: string[];
    dateRange?: string;
  };
  createdAt: string;
}

const ReportDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(null);
  const datePickerRef = React.useRef<any>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const data = await api.get(`/reports/${id}`);
        setReport(data);
      } catch (error) {
        console.error('Error fetching report:', error);
        showNotification('error', 'Failed to fetch report details.');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchReport();
  }, [id]);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAction = async (newStatus: 'Approved' | 'Rejected') => {
    try {
      const updated = await api.put(`/reports/${id}`, { ...report, status: newStatus });
      setReport(updated);
      showNotification('success', `Report ${newStatus} successfully!`);
    } catch (error) {
      console.error(`Error with ${newStatus} action:`, error);
      showNotification('error', `Failed to ${newStatus} report.`);
    }
  };

  const handleUpdate = async () => {
    try {
      const updated = await api.put(`/reports/${id}`, report);
      setReport(updated);
      showNotification('success', 'Report configuration updated successfully!');
    } catch (error) {
      console.error('Error updating report:', error);
      showNotification('error', 'Failed to update report.');
    }
  };
  if (loading) return <div className="min-h-screen bg-white" />;

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white space-y-4">
        <AlertCircle size={64} className="text-rose-500 opacity-20" />
        <h2 className="text-xl font-medium text-slate-800">Report Registry Record Missing</h2>
        <Button onClick={() => navigate('/reports')} variant="primary">Return to Registry</Button>
      </div>
    );
  }

  const vehicleFields = ['Registration', 'Make', 'Model', 'Vehicle Year', 'Engine Type', 'P11D Value', 'CO2 Emission', 'Division', 'Region', 'Status', 'Last Service Date', 'Odometer'];
  const assetFields = ['Asset Number', 'Asset Type', 'Asset Category', 'Asset Manufacturer', 'Asset Model', 'Asset Division', 'Asset Region', 'Asset Odometer', 'Asset Status', 'Asset Date Added', 'Asset Value'];
  
  const activeFields = report.config?.dataSource === 'Vehicle' ? vehicleFields : assetFields;

  return (
    <div className="p-6 bg-white min-h-screen font-sans">
      {/* Main Container with Page Border */}
      <div className="max-w-[1600px] mx-auto rounded-xl overflow-hidden shadow-none border-none">
        <div className="p-10 space-y-6">
          {/* Toast Notification */}
          {notification && (
            <div className={`fixed top-6 right-6 z-[100] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-right-full transition-all ${
              notification.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
            }`}>
              {notification.type === 'success' ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
              <span className="font-medium text-sm">{notification.message}</span>
            </div>
          )}

          {/* Navigation & Header Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[11px] font-normal text-black uppercase tracking-widest">
              <button onClick={() => navigate('/reports')} className="hover:text-indigo-600 transition-colors flex items-center gap-1">
                <BarChart3 size={12} />
                Registry
              </button>
              <ChevronRight size={12} />
              <span className="text-indigo-600 font-normal">Report Details</span>
            </div>
            
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => navigate('/reports')} className="border-slate-300 text-slate-600 hover:bg-slate-50">
                Back to List
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleAction('Rejected')} className="border-slate-300 text-rose-600 hover:bg-rose-50 hover:border-rose-200">
                Reject Report
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleAction('Approved')} className="bg-emerald-600 text-white shadow-emerald-100 hover:bg-emerald-700">
                Approve Report
              </Button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* LEFT COLUMN: CONFIGURATION */}
            <div className="flex-1 space-y-8">
              <div className="bg-white rounded-xl border border-slate-200 p-10 space-y-12">
                {/* SECTION: REPORT DETAILS */}
                <div className="space-y-6">
                  <div className="pb-4">
                    <h3 className="text-lg font-normal text-slate-800 tracking-tight">
                      Report Details
                    </h3>
                  </div>
                  
                  <div className="space-y-8">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <label className="w-48 text-[11px] font-normal text-black uppercase tracking-widest text-right pr-6">Name of report*:</label>
                         <input 
                        type="text" 
                        value={report.name}
                        onChange={(e) => setReport({...report, name: e.target.value})}
                        className="flex-1 px-5 py-3.5 bg-white border border-indigo-200 rounded-xl text-sm font-normal focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                      />
                    </div>
                    
                    <div className="flex flex-col md:flex-row items-start gap-4">
                      <label className="w-48 text-[11px] font-medium text-slate-700 uppercase tracking-widest text-right pr-6 mt-4">Report description*:</label>
                       <textarea 
                      rows={4}
                      value={report.description}
                      onChange={(e) => setReport({...report, description: e.target.value})}
                      className="flex-1 px-5 py-3.5 bg-white border border-indigo-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all resize-none"
                    />
                    </div>
                  </div>
                </div>

                {/* SECTION: DATA SET */}
                <div className="space-y-8 pt-6">
                  <div className="pb-4">
                    <h3 className="text-lg font-medium text-slate-800 tracking-tight">
                      Data Set
                    </h3>
                  </div>

                  <div className="space-y-8">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <label className="w-48 text-[11px] font-medium text-slate-700 uppercase tracking-widest text-right pr-6">Add data*:</label>
                      <div className="flex-1 flex gap-3">
                        <button 
                          onClick={() => setReport({...report, config: { ...report.config, dataSource: 'Asset' }})}
                          className={`flex-1 flex items-center justify-between px-4 py-2.5 rounded-xl border transition-all ${
                          report.config?.dataSource === 'Asset' ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-white border-indigo-200 text-slate-700 hover:border-blue-300'
                        }`}>
                          <span className="text-xs font-medium uppercase tracking-widest">Asset</span>
                          <Plus size={14} />
                        </button>
                        <button 
                          onClick={() => setReport({...report, config: { ...report.config, dataSource: 'Vehicle' }})}
                          className={`flex-1 flex items-center justify-between px-4 py-2.5 rounded-xl border transition-all ${
                          report.config?.dataSource === 'Vehicle' ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-white border-indigo-200 text-slate-700 hover:border-blue-300'
                        }`}>
                          <span className="text-xs font-medium uppercase tracking-widest">Vehicle</span>
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <label className="w-48 text-[11px] font-medium text-slate-700 uppercase tracking-widest text-right pr-6">Date range*:</label>
                    <div className="flex-1 relative">
                       <DatePicker
                        selected={startDate}
                        onChange={(dates: [Date | null, Date | null]) => {
                          const [start, end] = dates;
                          setStartDate(start);
                          setEndDate(end);
                          if (start && end && report) {
                            const rangeStr = `${start.toLocaleDateString('en-GB')} - ${end.toLocaleDateString('en-GB')}`;
                            setReport({ ...report, config: { ...report.config, dateRange: rangeStr } });
                          }
                        }}
                        startDate={startDate}
                        endDate={endDate}
                        selectsRange
                        ref={datePickerRef}
                        customInput={
                          <input 
                            type="text" 
                            className="w-full px-0 py-3.5 bg-transparent border-none text-sm font-medium focus:outline-none transition-all cursor-pointer"
                            readOnly
                          />
                        }
                      />
                      <Calendar 
                        size={18} 
                        className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-300 cursor-pointer hover:text-indigo-600 transition-colors" 
                        onClick={() => datePickerRef.current?.setOpen(true)}
                      />
                    </div>
                  </div>
                  </div>
                </div>

                {/* ACTION FOOTER */}
                <div className="pt-10 flex justify-end gap-4">
                   <Button onClick={() => navigate('/reports')} variant="outline" className="px-5 py-2 border-indigo-200 text-black font-medium text-xs">Cancel</Button>
                   <Button onClick={handleUpdate} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium uppercase tracking-widest shadow-lg shadow-blue-100 text-xs">Update Record</Button>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: SUMMARY */}
            <div className="w-full lg:w-[450px]">
              <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto flex flex-col h-full min-h-[600px] shadow-sm">
                <div className="p-8 border-b border-transparent bg-white">
                  <h3 className="text-lg font-medium text-slate-800 tracking-tight">
                      Report Summary
                  </h3>
                  <p className="text-[10px] text-slate-700 font-medium uppercase tracking-tight mt-3">This report includes the following data:</p>
                </div>

                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                  <div className="space-y-1">
                    {activeFields.map((field, idx) => (
                      <div key={idx} className={`flex items-center justify-between px-5 py-3.5 rounded-2xl transition-all hover:bg-indigo-50 group ${idx % 2 === 0 ? 'bg-slate-50/50' : 'bg-white'}`}>
                        <span className="text-[11px] font-medium text-slate-700 tracking-tight">{field}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-[8px] font-medium text-slate-300 uppercase tracking-widest group-hover:text-indigo-400">{report.config?.dataSource || 'Asset'}</span>
                          <div className="w-4 h-4 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500">
                            <CheckCircle size={8} strokeWidth={4} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-8 bg-white border-t border-slate-100">
                  <div className="flex items-center gap-4 text-slate-700">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-widest text-slate-700">Created At</p>
                      <p className="text-sm font-medium text-slate-900">{new Date(report.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportDetails;
