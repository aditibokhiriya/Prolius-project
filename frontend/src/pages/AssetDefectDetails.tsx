import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Edit, Save, X, Download, Bell } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { api } from '../utils/api';

// ── Helpers ───────────────────────────────────────────────────────────────────
const f = (val: any): string => {
  if (val === null || val === undefined) return '';
  const s = String(val).trim();
  if (s === '' || s === 'undefined' || s === 'null' || s === 'N/A') return '';
  return s;
};

const safeDate = (v: any, withTime = false): string => {
  if (!v) return '';
  try {
    const d = new Date(v);
    if (isNaN(d.getTime())) return '';
    return withTime
      ? d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })
      : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return ''; }
};

const statusColor = (status: string): string => {
  const s = (status || '').toLowerCase();
  if (s === 'reported')        return 'text-rose-600';
  if (s === 'acknowledged')    return 'text-amber-500';
  if (s === 'resolved')        return 'text-emerald-600';
  if (s === 'allocated')       return 'text-blue-600';
  if (s === 'under repair')    return 'text-indigo-600';
  if (s === 'repair rejected') return 'text-orange-600';
  if (s === 'discharged')      return 'text-teal-600';
  if (s === 'duplicate')       return 'text-purple-600';
  return 'text-slate-700';
};

const defectStatusColorPdf = (status: string) => {
  const s = (status || '').toLowerCase();
  if (s === 'reported')        return [225, 29, 72];
  if (s === 'acknowledged')    return [245, 158, 11];
  if (s === 'resolved')        return [5, 150, 105];
  if (s === 'allocated')       return [37, 99, 235];
  if (s === 'under repair')    return [79, 70, 229];
  if (s === 'repair rejected') return [234, 88, 12];
  if (s === 'discharged')      return [13, 148, 136];
  if (s === 'duplicate')       return [147, 51, 234];
  return [51, 65, 85];
};

const STATUSES = ['Reported', 'Acknowledged', 'Allocated', 'Under repair', 'Repair rejected', 'Discharged', 'Resolved', 'Duplicate'];

// ── Row component ─────────────────────────────────────────────────────────────
const Row = ({
  label, value, colored, link,
}: {
  label: string; value: string; colored?: string; link?: string;
}) => {
  if (!value) return null;
  return (
    <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-50 last:border-0 hover:bg-indigo-50/20 transition-all">
      <span className="text-[12px] font-normal text-slate-800 min-w-[140px]">{label}</span>
      {link ? (
        <a href={`mailto:${link}`} className="text-[11px] font-normal text-indigo-600 hover:underline text-right max-w-[55%]">{value}</a>
      ) : (
        <span className={`text-[11px] font-normal text-right max-w-[55%] ${colored || 'text-slate-600'}`}>{value}</span>
      )}
    </div>
  );
};

// ── Main component ────────────────────────────────────────────────────────────
const AssetDefectDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [defect, setDefect] = useState<any>(null);

  // Comment state
  const [commentText, setCommentText] = useState('');
  const [commentFileName, setCommentFileName] = useState('');
  const [isSavingComment, setIsSavingComment] = useState(false);

  // Image upload state
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const imageUploadRef = useRef<HTMLInputElement>(null);
  const [isExportingNote, setIsExportingNote] = useState(false);
  const [isExportingHistory, setIsExportingHistory] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post(`/asset-defect/${id}/image`, fd);
      if (res?.url) setDefect((prev: any) => ({ ...prev, image: res.url }));
    } catch (err) { console.error('Image upload failed', err); }
    finally { setIsUploadingImage(false); }
  };

  useEffect(() => { fetchDefect(); }, [id]);

  const fetchDefect = async () => {
    setIsLoading(true);
    try {
      const data = await api.get(`/asset-defect/${id}`).catch(() => null);
      if (data) {
        setDefect(data);
      }
    } finally {
      setIsLoading(false);
    }
  };


  const handleSaveComment = async () => {
    if (!commentText.trim() && !fileInputRef.current?.files?.[0]) return;
    setIsSavingComment(true);
    try {
      const fd = new FormData();
      fd.append('text', commentText);
      fd.append('user', defect?.lastModifiedBy || defect?.createdBy || 'User');
      fd.append('userEmail', defect?.lastModifiedEmail || defect?.createdByEmail || '');
      fd.append('fileName', commentFileName);
      if (fileInputRef.current?.files?.[0]) fd.append('file', fileInputRef.current.files[0]);

      const updated = await api.post(`/asset-defect/${id}/comments`, fd);
      setDefect(updated);
      setCommentText('');
      setCommentFileName('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) { console.error('Comment failed:', err); }
    finally { setIsSavingComment(false); }
  };

  // ── PDF Export ──────────────────────────────────────────────────────────────
  const buildPDF = (title: string, includeHistory: boolean, includeNotes: boolean) => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 14;
    let y = 10;
    let pageNum = 1;

    const dObj = defect || {};
    const sc = defectStatusColorPdf(dObj.status || '');

    const totalPagesExp = "{total_pages_count_string}";

    const header = () => {
      const now = new Date().toLocaleString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", day: "2-digit", month: "short", year: "numeric" });
      doc.setFontSize(8); doc.setTextColor(80, 80, 80); doc.setFont("helvetica", "normal");
      doc.text(now, margin, 8);
      doc.text("Prolius", pageW / 2, 8, { align: "center" });
      
      let pageLabel = `Page ${pageNum}`;
      if ((doc as any).putTotalPages) {
        pageLabel = `Page ${pageNum} of ${totalPagesExp}`;
      }
      doc.text(pageLabel, pageW - margin, 8, { align: "right" });

      doc.setDrawColor(200, 200, 200);
      doc.line(margin, 10, pageW - margin, 10);
    };

    const addPage = (needed = 10) => {
      if (y + needed > pageH - 12) {
        doc.addPage(); pageNum++; y = 15; header();
      }
    };

    header(); y = 18;

    // Header title specifically (without logo)
    doc.setFontSize(14); doc.setTextColor(80, 80, 80); doc.setFont("helvetica", "normal");
    doc.text(title, margin, y + 6);
    y += 16;

    const colMid = pageW / 2 + 2;
    const leftW = colMid - margin - 4;
    const rightW = pageW - colMid - margin;
    const rowH = 7;

    const sectionTitle = (t: string, x: number) => {
      doc.setFontSize(10); doc.setTextColor(80, 80, 80); doc.setFont("helvetica", "normal");
      doc.text(t, x, y);
      doc.setDrawColor(180, 180, 180);
      doc.line(x, y + 2, x + (x === margin ? leftW : rightW), y + 2);
    };

    const pdfRow = (label: string, value: string, link: string, x: number, w: number, shade: boolean, colored?: number[]) => {
      if (!value) value = 'N/A';
      if (shade) { doc.setFillColor(248, 248, 248); doc.rect(x, y - 4.5, w, rowH, "F"); }
      doc.setFontSize(8); doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80); doc.text(label + ":", x + 1, y);
      
      const vText = String(value);
      if (colored) doc.setTextColor(colored[0], colored[1], colored[2]);
      else doc.setTextColor(30, 30, 30);
      
      const textX = x + w * 0.45;
      const truncated = doc.splitTextToSize(vText, w * 0.55)[0];
      doc.text(truncated, textX, y);
      
      if (link && link !== 'N/A') {
        const linkStr = ` (${link})`;
        const vW = doc.getTextWidth(truncated);
        doc.setTextColor(59, 130, 246);
        doc.text(doc.splitTextToSize(linkStr, w * 0.55 - vW)[0] || '', textX + vW, y);
      }
      doc.setTextColor(30, 30, 30);
    };

    sectionTitle("Asset Summary", margin);
    sectionTitle("Defect Data", colMid);
    y += 8;

    const leftRows: [string, string, string, boolean, number[] | undefined][] = [
      ["Asset number", dObj.assetNumber, "", false, [37, 99, 235]],
      ["Category", dObj.assetCategory, "", true, undefined],
      ["Type", dObj.assetSubCategory, "", false, undefined],
      ["Manufacturer", dObj.manufacturer, "", true, undefined],
      ["Model", dObj.model, "", false, undefined],
      ["Odometer", String(dObj.odometer ?? 0), "", true, undefined],
      ["Status", dObj.assetStatus, "", false, undefined],
      ["Asset availability", dObj.assetAvailability, "", true, undefined],
      ["Result", "OK", "", false, [34, 197, 94]],
    ];

    const rightRows: [string, string, string, boolean, number[] | undefined][] = [
      ["Created by", dObj.createdBy, dObj.createdByEmail, false, undefined],
      ["Created date", safeDate(dObj.createdAt, true), "", true, undefined],
      ["Last modified by", dObj.lastModifiedBy, dObj.lastModifiedEmail, false, undefined],
      ["Last modified date", safeDate(dObj.updatedAt, true), "", true, undefined],
      ["Check", dObj.check, "", false, undefined],
    ];

    const maxR = Math.max(leftRows.length, rightRows.length);
    for (let i = 0; i < maxR; i++) {
      addPage(rowH);
      if (leftRows[i]) pdfRow(leftRows[i][0], leftRows[i][1], leftRows[i][2], margin, leftW, leftRows[i][3], leftRows[i][4]);
      if (rightRows[i]) pdfRow(rightRows[i][0], rightRows[i][1], rightRows[i][2], colMid, rightW, rightRows[i][3], rightRows[i][4]);
      y += rowH;
    }

    y += 8; addPage(16);
    sectionTitle("Defect Details", margin);
    sectionTitle("Defect Image", colMid);
    y += 8;

    const defectRows: [string, string, string, boolean, number[] | undefined][] = [
      ["Defect number", dObj.dfId, "", false, undefined],
      ["Category", dObj.defectCategory, "", true, undefined],
      ["Defect", dObj.description, "", false, undefined],
      ["Defect status", dObj.status, "", true, sc],
      ["Defect allocated to", dObj.allocatedTo, "", false, undefined],
      ["Est completion date", dObj.estCompletionDate, "", true, undefined],
      ["Defect cost £", dObj.defectCost, "", false, undefined],
      ["Defect invoice date", dObj.invoiceDate, "", true, undefined],
      ["Defect invoice number", dObj.invoiceNumber, "", false, undefined],
    ];

    defectRows.forEach(([lbl, val, lnk, shade, col]) => {
      addPage(rowH);
      pdfRow(lbl, val, lnk, margin, leftW, shade, col);
      y += rowH;
    });

    if (includeNotes) {
      y += 12; addPage(30);
      doc.setFontSize(10); doc.setTextColor(80, 80, 80); doc.setFont("helvetica", "normal");
      doc.text("Company Notes", margin, y);
      doc.setDrawColor(180, 180, 180); doc.line(margin, y + 2, pageW - margin, y + 2);
      y += 4; doc.setFillColor(248, 250, 252); doc.rect(margin, y, pageW - margin * 2, 30, "F"); y += 36;
      addPage(30);
      doc.text("Garage Notes", margin, y);
      doc.setDrawColor(180, 180, 180); doc.line(margin, y + 2, pageW - margin, y + 2);
      y += 4; doc.setFillColor(248, 250, 252); doc.rect(margin, y, pageW - margin * 2, 30, "F"); y += 36;
      addPage(30);
      doc.text("Garage Signature", margin, y);
      doc.setDrawColor(180, 180, 180); doc.line(margin, y + 2, pageW - margin, y + 2);
      y += 4; doc.rect(margin, y, pageW - margin * 2, 25); y += 30;
    }

    if (includeHistory) {
      y += 12; addPage(14);
      doc.setFontSize(12); doc.setTextColor(80, 80, 80); doc.setFont("helvetica", "normal");
      doc.text("Asset Defect History", margin, y);
      doc.setDrawColor(180, 180, 180); doc.line(margin, y + 2, pageW - margin, y + 2);
      y += 8;

      const historyArr: any[] = [...(dObj.history || [])].reverse();
      
      if (historyArr.length === 0) {
        addPage(8);
        doc.setFontSize(8); doc.setTextColor(150, 150, 150);
        doc.text("No history available.", margin, y); y += 8;
      } else {
        historyArr.forEach((h: any) => {
          addPage(18);
          doc.setFillColor(248, 248, 248); doc.rect(margin, y - 5, pageW - margin * 2, 14, "F");
          doc.setFontSize(8); doc.setFont("helvetica", "normal");
          const who = h.user || 'System';
          const email = h.userEmail ? `(${h.userEmail})` : '';
          const when = h.createdAt ? safeDate(h.createdAt, true) : '';
          const action = h.action || 'updated defect';
          const note = h.note || '';
          
          doc.setTextColor(190, 24, 93);
          doc.text(who, margin + 2, y);
          const whoW = doc.getTextWidth(who + ' ');
          
          let emailW = 0;
          if (email) {
            doc.setTextColor(37, 99, 235);
            doc.text(email, margin + 2 + whoW, y);
            emailW = doc.getTextWidth(email + ' ');
          }
          
          doc.setTextColor(190, 24, 93);
          const actionText = `${action}${when ? ' at ' + when : ''}`;
          doc.text(actionText, margin + 2 + whoW + emailW, y);
          
          if (note) {
            y += 6;
            doc.setTextColor(80, 80, 80);
            const noteLines = doc.splitTextToSize(note, pageW - margin * 2 - 4);
            doc.text(noteLines[0], margin + 2, y);
          }
          y += 12;
        });
      }
    }

    doc.setFontSize(7); doc.setTextColor(150, 150, 150); doc.setFont("helvetica", "italic");
    doc.text(`Generated: ${new Date().toLocaleString("en-GB")}`, margin, pageH - 6);
    
    if (doc.putTotalPages) {
      doc.putTotalPages(totalPagesExp);
    }
    
    return doc;
  };

  const exportNote = () => {
    setIsExportingNote(true);
    try { buildPDF("Asset Defect Note", false, true).save(`AssetDefect-Note-${id}.pdf`); }
    finally { setIsExportingNote(false); }
  };

  const exportHistory = () => {
    setIsExportingHistory(true);
    try { buildPDF("Asset Defect History", true, false).save(`AssetDefect-History-${id}.pdf`); }
    finally { setIsExportingHistory(false); }
  };

  // ── Loading / Not found ───────────────────────────────────────────────────
  if (isLoading) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <Loader2 size={28} className="animate-spin text-indigo-400" />
    </div>
  );

  if (!defect) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <p className="text-[13px] font-normal text-zinc-400 uppercase tracking-widest">Defect not found</p>
    </div>
  );

  const d = defect;
  const defStatus = f(d.status) || 'Reported';

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex-1 flex flex-col gap-3 w-full font-sans">
      {/* ── Toolbar ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-zinc-200 shadow-sm flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500 transition-all">
            <ArrowLeft size={16} />
          </button>
          <p className="text-[10px] font-normal text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
            <span onClick={() => navigate('/')} className="cursor-pointer hover:text-indigo-500 transition-colors">HOME</span>
            <span className="text-zinc-300">&rsaquo;</span>
            <span onClick={() => navigate('/asset-defects')} className="cursor-pointer hover:text-indigo-500 transition-colors">ASSET DEFECTS</span>
            <span className="text-zinc-300">&rsaquo;</span>
            <span className="text-zinc-600 font-semibold">DETAILS</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(`/asset-defects/${id}/edit`)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-[11px] font-normal uppercase tracking-widest rounded-lg hover:bg-blue-700 transition-all shadow-sm">
            <Edit size={13} className="text-white" /> Edit defect
          </button>
          <button onClick={exportNote} disabled={isExportingNote}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 text-slate-700 text-[11px] font-normal uppercase tracking-widest rounded-lg hover:bg-zinc-50 transition-all disabled:opacity-60">
            {isExportingNote ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
            Export defect note
          </button>
          <button onClick={exportHistory} disabled={isExportingHistory}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 text-slate-700 text-[11px] font-normal uppercase tracking-widest rounded-lg hover:bg-zinc-50 transition-all disabled:opacity-60">
            {isExportingHistory ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
            Export defect history
          </button>
        </div>
      </div>

      {/* ── Summary cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Asset Number',  value: f(d.asset?.assetNumber || d.assetNumber),   color: 'from-indigo-500 to-indigo-600' },
          { label: 'Defect Status', value: f(defStatus),
            color: defStatus.toLowerCase() === 'resolved' ? 'from-emerald-500 to-emerald-600'
              : defStatus.toLowerCase() === 'reported' ? 'from-rose-500 to-rose-600'
              : 'from-amber-500 to-orange-500' },
          { label: 'Category',      value: f(d.defectCategory || d.assetCategory || d.asset?.category), color: 'from-violet-500 to-purple-600' },
          { label: 'Created By',    value: f(d.createdBy),      color: 'from-[#ec4899] to-[#db2777]' }, // Pink
        ].map((c, i) => (
          <div key={i} className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-3 text-white shadow-md`}>
            <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-1">{c.label}</p>
            <p className="text-[14px] font-normal text-white leading-tight">{c.value || '—'}</p>
          </div>
        ))}
      </div>

      {/* ── Asset Summary + Defect Data ───────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Asset Summary */}
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
            <h2 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Asset Summary</h2>
          </div>
          <Row label="Asset number"       value={f(d.asset?.assetNumber || d.assetNumber)}      colored="text-indigo-600" />
          <Row label="Category"           value={f(d.asset?.category || d.assetCategory)} />
          <Row label="Sub category"       value={f(d.assetSubCategory)} />
          <Row label="Manufacturer"       value={f(d.manufacturer)}     colored="text-indigo-600" />
          <Row label="Model"              value={f(d.model)} />
          <Row label="Odometer"           value={d.odometer !== undefined ? String(d.odometer) : '0'} />
          <Row label="Asset status"       value={f(d.assetStatus)}
            colored={d.assetStatus?.toLowerCase().includes('roadworthy') ? 'text-emerald-600' : 'text-rose-600'} />
          <Row label="Asset availability" value={f(d.assetAvailability)} colored="text-indigo-600" />
        </div>

        {/* Defect Data */}
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
            <h2 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Defect Data</h2>
          </div>
          {f(d.createdBy) && (
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-50 hover:bg-indigo-50/20 transition-all">
              <span className="text-[12px] font-normal text-slate-800 uppercase tracking-widest min-w-[140px]">Created by</span>
              <span className="text-[11px] font-normal text-slate-600 text-right">
                {f(d.createdBy)}{f(d.createdByEmail) && (
                  <span> (<a href={`mailto:${d.createdByEmail}`} className="text-indigo-600 hover:underline">{d.createdByEmail}</a>)</span>
                )}
              </span>
            </div>
          )}
          <Row label="Created date"       value={f(safeDate(d.createdAt, true))} />
          {f(d.lastModifiedBy) && (
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-50 hover:bg-indigo-50/20 transition-all">
              <span className="text-[12px] font-normal text-slate-800 uppercase tracking-widest min-w-[140px]">Last modified by</span>
              <span className="text-[11px] font-normal text-slate-600 text-right">
                {f(d.lastModifiedBy)}{f(d.lastModifiedEmail) && (
                  <span> (<a href={`mailto:${d.lastModifiedEmail}`} className="text-indigo-600 hover:underline">{d.lastModifiedEmail}</a>)</span>
                )}
              </span>
            </div>
          )}
          <Row label="Last modified date" value={f(safeDate(d.updatedAt, true))} />
          <Row label="Check"              value={f(d.check)} />
        </div>
      </div>

      {/* ── Defect Details + Defect Image ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Defect Details */}
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
            <h2 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Defect Details</h2>
          </div>
          <Row label="Defect number"          value={f(d.dfId)} />
          <Row label="Category"               value={f(d.defectCategory || d.assetCategory || d.asset?.category)} />
          <Row label="Defect"                 value={f(d.description)} />
          {f(defStatus) && (
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-50 hover:bg-indigo-50/20 transition-all">
              <span className="text-[12px] font-normal text-slate-800 uppercase tracking-widest min-w-[140px]">Defect status</span>
              <span className={`text-[11px] font-normal ${statusColor(defStatus)}`}>{defStatus}</span>
            </div>
          )}
          <Row label="Defect allocated to"    value={f(d.allocatedTo)} />
          <Row label="Est completion date"    value={f(d.estCompletionDate)} />
          <Row label="Estimated defect cost £" value={f(d.estDefectCost) ? `£${d.estDefectCost}` : ''} />
          <Row label="Defect cost £"          value={f(d.defectCost) ? `£${d.defectCost}` : ''} />
          <Row label="Defect invoice date"    value={f(d.invoiceDate)} />
          <Row label="Defect invoice number"  value={f(d.invoiceNumber)} />
        </div>

        {/* Defect Image */}
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
            <h2 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Defect Image</h2>
          </div>
          <input ref={imageUploadRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          <div className="p-4 flex flex-col gap-3">
            {f(d.image) ? (
              <div className="relative group">
                <img src={d.image} alt="Defect" className="rounded-lg max-h-64 object-cover border border-zinc-100 w-full" />
                <button
                  onClick={() => imageUploadRef.current?.click()}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 px-2 py-1 bg-black/60 text-white text-[10px] rounded-lg"
                >
                  ↑ Change
                </button>
              </div>
            ) : (
              <div
                onClick={() => imageUploadRef.current?.click()}
                className="h-40 bg-zinc-50 rounded-lg flex flex-col items-center justify-center border-2 border-dashed border-zinc-200 cursor-pointer hover:border-blue-300 hover:bg-blue-50/30 transition-all group"
              >
                <p className="text-[11px] font-normal text-zinc-400 uppercase tracking-widest group-hover:text-blue-400 transition-colors">Click to upload image</p>
                <p className="text-[10px] text-zinc-300 mt-1">JPG, PNG, GIF supported</p>
              </div>
            )}
            <button
              onClick={() => imageUploadRef.current?.click()}
              disabled={isUploadingImage}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-[10px] font-normal uppercase tracking-widest rounded-lg hover:bg-blue-700 transition-all disabled:opacity-60 w-fit"
            >
              {isUploadingImage ? <><span className="animate-spin text-[12px]">⟳</span> Uploading...</> : '↑ Upload'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Add New Comment ───────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-zinc-100">
          <h2 className="text-[12px] font-normal text-slate-700 uppercase tracking-widest">Add New Comment</h2>
        </div>
        <div className="p-5 flex flex-col gap-3">
          <textarea
            value={commentText}
            onChange={e => setCommentText(e.target.value)}
            placeholder="Enter comments here"
            rows={4}
            className="w-full px-4 py-3 border border-zinc-200 rounded-lg text-[12px] font-normal text-slate-700 outline-none focus:border-indigo-500 transition-all resize-none"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-zinc-200 rounded-lg p-8 text-center hover:border-indigo-300 transition-all cursor-pointer bg-zinc-50/50">
            <p className="text-[14px] font-normal text-zinc-400">+Add file</p>
            <p className="text-[11px] font-normal text-zinc-300 mt-1">Click or drop your file here to upload</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".gif,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.csv,.pdf"
            className="hidden"
            onChange={e => {
              const file = e.target.files?.[0];
              if (file) setCommentFileName(file.name);
            }}
          />
          <p className="text-[10px] font-normal text-zinc-400">
            (*.gif, .jpg, .jpeg, .png, .doc, .docx, .xls, .xlsx, .csv, *.pdf)
          </p>
          <div className="flex items-center gap-3">
            <input
              value={commentFileName}
              onChange={e => setCommentFileName(e.target.value)}
              placeholder="Enter file name here"
              className="flex-1 px-4 py-2 border border-zinc-200 rounded-lg text-[12px] font-normal text-slate-700 outline-none focus:border-indigo-500 transition-all"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-indigo-600 text-white text-[11px] font-normal rounded-lg hover:bg-indigo-700 transition-all">
              Select file
            </button>
          </div>
          <button
            onClick={handleSaveComment}
            disabled={isSavingComment || (!commentText.trim() && !commentFileName)}
            className="px-6 py-2 bg-indigo-600 text-white text-[11px] font-normal rounded-lg hover:bg-indigo-700 transition-all w-fit disabled:opacity-60 flex items-center gap-2">
            {isSavingComment ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            {isSavingComment ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {/* ── Defect History ───────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-zinc-100">
          <h2 className="text-[12px] font-normal text-slate-700 uppercase tracking-widest">Defect History</h2>
        </div>
        <div className="divide-y divide-zinc-50">
          {(!d.history || d.history.length === 0) ? (
            <div className="px-5 py-8 text-center">
              <p className="text-[11px] font-normal text-zinc-400 uppercase tracking-widest">No history available</p>
            </div>
          ) : [...d.history].reverse().map((h: any, i: number) => (
            <div key={i} className="flex items-start gap-4 px-5 py-4 bg-zinc-50/50 hover:bg-indigo-50/10 transition-all">
              <div className="w-9 h-9 rounded-full bg-white border border-zinc-200 flex items-center justify-center flex-shrink-0 shadow-sm">
                <Bell size={14} className="text-indigo-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-normal text-slate-700 leading-relaxed">
                  <span className="text-rose-700 font-normal">{h.user || 'System'}</span>
                  {f(h.userEmail) && (
                    <span className="text-slate-500"> (<a href={`mailto:${h.userEmail}`} className="text-indigo-500 hover:underline">{h.userEmail}</a>)</span>
                  )}
                  <span className="text-rose-700"> {h.action || 'updated defect'}</span>
                  {h.createdAt && (
                    <span className="text-rose-700">
                      {' '}at {safeDate(h.createdAt, true)}
                    </span>
                  )}
                </p>
                {f(h.note) && (
                  <p className="text-[11px] font-normal text-zinc-500 mt-1 whitespace-pre-wrap">
                    {h.note.split(/\r?\n/).map((line: string, idx: number) => {
                      if (line.includes('File attached: ')) {
                        const url = line.replace('File attached: ', '').trim();
                        const isImage = url.match(/\.(jpeg|jpg|gif|png)$/i);
                        const isPdf = url.match(/\.pdf$/i);
                        // Ensure URL is absolute and points to backend
                        const match = line.match(/File attached:\s*(https?:\/\/\S+)/i);
                        const fileUrl = match ? match[1] : (url.startsWith('/uploads') ? `${window.location.protocol}//${window.location.hostname}:5001${url}` : `${window.location.protocol}//${window.location.hostname}:5001/uploads/${url}`);
                        return (
                          <span key={idx} className="block mt-2">
                            {isImage ? (
                              <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="block w-fit">
                                <img src={fileUrl} alt="Attachment" className="max-h-32 rounded-lg border border-zinc-200 mt-1 hover:opacity-90 transition-opacity" />
                              </a>
                            ) : isPdf ? (
                              <button
                                onClick={() => window.open(fileUrl, '_blank', 'noopener,noreferrer')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 border border-red-200 text-red-600 text-[11px] rounded-lg hover:bg-red-100 transition-all">
                                📄 View Attached File
                              </button>
                            ) : (
                              <button
                                onClick={() => window.open(fileUrl, '_blank', 'noopener,noreferrer')}
                                className="inline-flex items-center gap-1 text-indigo-500 hover:underline text-[11px]">
                                📎 View Attached File
                              </button>
                            )}
                          </span>
                        );
                      }
                      return <span key={idx} className="block">{line}</span>;
                    })}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default AssetDefectDetails;
