import React from 'react';
import { Eye, Trash2 } from 'lucide-react';
import { api as apiUtil } from '../../utils/api';

interface ChecksTabProps {
  asset: any;
  checks: any[];
  navigate: any;
  load: () => Promise<void>;
}

const ChecksTab: React.FC<ChecksTabProps> = ({ asset, checks, navigate, load }) => {
  const formatDts = (v: any) => {
    if (!v) return '';
    try {
      const x = new Date(v);
      if (isNaN(x.getTime())) return '';
      const hh = String(x.getHours()).padStart(2,'0');
      const mm = String(x.getMinutes()).padStart(2,'0');
      const ss = String(x.getSeconds()).padStart(2,'0');
      return `${hh}:${mm}:${ss} ${x.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })}`;
    } catch { return ''; }
  };

  return (
    <div className="animate-in fade-in duration-300">
      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <table className="vd-table">
          <thead>
            <tr>
              <th>Check</th>
              <th>Date</th>
              <th>Created By</th>
              <th className="text-slate-800">Check Result</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {checks.length === 0 ? (
              <tr>
                <td className="whitespace-nowrap">Initial Registration Check</td>
                <td className="whitespace-nowrap">{formatDts(asset.createdAt)}</td>
                <td className="whitespace-nowrap">{asset.createdBy || 'System Admin'}</td>
                <td><span className="text-[13px] font-normal text-emerald-600">Passed</span></td>
                <td>
                  <div className="flex items-center gap-3">
                    <button className="p-1 rounded hover:bg-indigo-50 transition-colors" title="View">
                      <Eye size={16} className="text-indigo-500" />
                    </button>
                    <button disabled className="p-1 rounded cursor-not-allowed" title="Cannot delete">
                      <Trash2 size={16} className="text-slate-200" />
                    </button>
                  </div>
                </td>
              </tr>
            ) : checks.map((c, i) => {
              const result = c.result || c.checkResult || c.assetStatus || 'Roadworthy';
              const isPass = result.toLowerCase().includes('roadworthy') || result.toLowerCase() === 'pass';
              const dateStr = formatDts(c.checkDate || c.createdAt);
              return (
                <tr key={i}>
                  <td className="whitespace-nowrap">{c.checkType || 'Asset check'}</td>
                  <td className="whitespace-nowrap">{dateStr}</td>
                  <td className="whitespace-nowrap">{c.checkedBy || c.createdBy || 'System User'}</td>
                  <td>
                    <span className={`text-[13px] font-normal ${isPass ? 'text-emerald-600' : 'text-rose-600'}`}>{result}</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <button onClick={() => navigate(`/asset-checks/${c._id}`)}
                        className="p-1 rounded hover:bg-indigo-50 transition-colors" title="View">
                        <Eye size={16} className="text-indigo-500" />
                      </button>
                      <button onClick={async () => { if(window.confirm('Delete?')) { await apiUtil.delete(`/asset-checks/${c._id}`); await load(); }}}
                        className="p-1 rounded hover:bg-rose-50 transition-colors" title="Delete">
                        <Trash2 size={16} className="text-slate-300 hover:text-rose-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ChecksTab;
