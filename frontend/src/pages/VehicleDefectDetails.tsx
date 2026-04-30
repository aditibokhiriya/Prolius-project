import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Download, Loader2, Bell, Edit, Save, X, Upload, Image as ImageIcon } from "lucide-react";
import { jsPDF } from "jspdf";
import { api } from "../utils/api";

// Normalise vehicle status from DB value to display value
const normaliseVehicleStatus = (s: string) => {
  const l = (s || '').toLowerCase().trim();
  if (l === 'active') return 'Roadworthy';
  if (l === 'vor') return 'VOR';
  if (l === 'maintenance') return 'Maintenance';
  if (l === 'roadworthy') return 'Roadworthy';
  return s || '';
};

const defectStatusColor = (status: string) => {
  const s = (status || "").toLowerCase();
  if (s === "reported") return [220, 38, 38];
  if (s === "acknowledged") return [245, 158, 11];
  if (s === "resolved") return [16, 185, 129];
  if (s === "allocated") return [59, 130, 246];
  if (s === "under repair") return [99, 102, 241];
  if (s === "repair rejected") return [249, 115, 22];
  if (s === "discharged") return [20, 184, 166];
  if (s === "duplicate") return [168, 85, 247];
  return [100, 116, 139];
};

const VehicleDefectDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [defect, setDefect] = useState<any>(null);
  const [isExportingNote, setIsExportingNote] = useState(false);
  const [isExportingHistory, setIsExportingHistory] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [commentText, setCommentText] = useState('');
  const [commentFile, setCommentFile] = useState<File | null>(null);
  const [commentFileName, setCommentFileName] = useState('');
  const [isSavingComment, setIsSavingComment] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fix: also fetch history from backend if not in defect object
  useEffect(() => {
    const fetch = async () => {
      setIsLoading(true);
      try {
        const data = await api.get(`/defects/${id}`).catch(() => null);
        if (data) {
          try {
            const vData = await api.get("/vehicles").catch(() => null);
            if (vData) {
              const v = vData.find((v: any) => v.registrationNumber === (data.registration || data.vehicle?.registrationNumber));
              if (v) data.vehicleData = v;
            }
          } catch { }
          // Ensure history is an array
          if (!data.history) data.history = [];
          setDefect(data);
          setEditForm({
            status: data.status || 'Reported',
            category: data.category || data.defectCategory || '',
            description: data.description || '',
            roadsideAssistance: data.roadsideAssistance || 'No',
            allocatedTo: data.allocatedTo || '',
            estCompletionDate: data.estCompletionDate || '',
            estimatedCost: data.estimatedCost ?? 0,
            actualCost: data.actualCost ?? 0,
            invoiceDate: data.invoiceDate || '',
            invoiceNumber: data.invoiceNumber || '',
            daysVOR: data.daysVOR ?? 0,
            vorCost: data.vorCost ?? 0,
          });
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetch();
  }, [id]);

  const handleSaveEdit = async () => {
    setIsSaving(true);
    try {
      await api.put(`/defects/${id}`, {
        ...editForm,
        lastModifiedBy: defect?.createdBy || defect?.reportedBy?.username || 'System',
      });
      const updated = await api.get(`/defects/${id}`).catch(() => null);
      if (updated) {
        if (!updated.history) updated.history = defect?.history || [];
        setDefect((prev: any) => ({ ...prev, ...updated }));
      }
      setIsEditing(false);
    } catch (err) { console.error('Edit failed:', err); }
    finally { setIsSaving(false); }
  };

  // Upload defect image — converts to base64 and saves via PUT
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    try {
      // Try server upload first
      const formData = new FormData();
      formData.append('image', file);
      let imageUrl = '';
      try {
        const res = await api.post('/upload', formData);
        imageUrl = res.url || res.path || '';
      } catch {
        // Fallback: base64 data URL stored directly
        imageUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (ev) => resolve(ev.target?.result as string);
          reader.readAsDataURL(file);
        });
      }
      await api.put(`/defects/${id}`, { imageUrl });
      setDefect((prev: any) => ({ ...prev, imageUrl }));
    } catch (err) { console.error('Image upload failed:', err); }
    finally { setIsUploadingImage(false); if (imageInputRef.current) imageInputRef.current.value = ''; }
  };

  const handleSaveComment = async () => {
    if (!commentText.trim() && !commentFile) return;
    setIsSavingComment(true);
    try {
      let fileUrl = '';
      if (commentFile) {
        const formData = new FormData();
        formData.append('file', commentFile);
        const uploadRes = await api.post('/upload/file', formData);
        fileUrl = uploadRes.url || '';
      }
      
      const newComment = {
         user: defect?.lastModifiedBy || 'System User',
         action: fileUrl ? `added comment with file: ${commentFileName || commentFile?.name}` : 'added comment',
         note: fileUrl ? `${commentText}\nFile attached: ${fileUrl}` : commentText,
         createdAt: new Date().toISOString()
      };
      const updatedHistory = [...(defect?.history || []), newComment];
      
      await api.put(`/defects/${id}`, { history: updatedHistory, lastModifiedBy: defect?.lastModifiedBy || 'System User' });
      setDefect((prev: any) => ({...prev, history: updatedHistory}));
      setCommentText(''); setCommentFile(null); setCommentFileName(''); 
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch(err) { console.error('Failed to post comment', err); }
    finally { setIsSavingComment(false); }
  };

  const buildPDF = (title: string, includeHistory: boolean, includeNotes: boolean) => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 14;
    let y = 10;
    let pageNum = 1;

    // Resolve data at build time
    const dObj = defect || {};
    const vObj = dObj.vehicle || dObj.vehicleData || {};
    const regVal = dObj.registration || vObj.registrationNumber || '';
    const vStatusVal = vObj.status || dObj.vehicleStatus || '';
    const statusGood = vStatusVal.toLowerCase().includes('roadworthy');
    const createdByVal = dObj.createdBy || dObj.reportedBy?.username || dObj.reportedBy?.email || '';
    const lastModByVal = dObj.lastModifiedBy || createdByVal;
    const sc = defectStatusColor(dObj.status || '');

    const header = () => {
      const now = new Date().toLocaleString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", day: "2-digit", month: "short", year: "numeric" });
      doc.setFontSize(8); doc.setTextColor(80, 80, 80); doc.setFont("helvetica", "normal");
      doc.text(now, margin, 8);
      doc.text("Prolius", pageW / 2, 8, { align: "center" });
      doc.text(`Page ${pageNum}`, pageW - margin, 8, { align: "right" });
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, 10, pageW - margin, 10);
    };

    const addPage = (needed = 10) => {
      if (y + needed > pageH - 12) {
        doc.addPage(); pageNum++; y = 15; header();
      }
    };

    header(); y = 18;

    doc.setFontSize(16); doc.setTextColor(30, 30, 30); doc.setFont("helvetica", "normal");
    doc.text(title, margin + 8, y + 6);
    y += 16;

    const colMid = pageW / 2 + 2;
    const leftW = colMid - margin - 4;
    const rightW = pageW - colMid - margin;
    const rowH = 7;

    const sectionTitle = (t: string, x: number) => {
      doc.setFontSize(10); doc.setTextColor(30, 30, 30); doc.setFont("helvetica", "normal");
      doc.text(t, x, y);
    };

    const pdfRow = (label: string, value: string, x: number, w: number, shade: boolean, colored?: number[]) => {
      if (!value) return;
      if (shade) { doc.setFillColor(245, 245, 245); doc.rect(x, y - 4.5, w, rowH, "F"); }
      doc.setFontSize(8); doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80); doc.text(label + ":", x + 1, y);
      if (colored) doc.setTextColor(colored[0], colored[1], colored[2]);
      else doc.setTextColor(30, 30, 30);
      const truncated = doc.splitTextToSize(String(value), w * 0.5)[0];
      doc.text(truncated, x + w * 0.45, y);
      doc.setTextColor(30, 30, 30);
    };

    sectionTitle("Vehicle Summary", margin);
    sectionTitle("Defect Data", colMid);
    y += 4;

    const leftRows: [string, string, boolean, number[] | undefined][] = [
      ["Registration", regVal, false, [70, 130, 180]],
      ...(vObj.dateAddedToFleet ? [["Date added to fleet", new Date(vObj.dateAddedToFleet).toLocaleDateString("en-GB"), true, undefined] as [string, string, boolean, undefined]] : []),
      ...(vObj.type ? [["Type", vObj.type, false, undefined] as [string, string, boolean, undefined]] : []),
      ...((vObj.category || vObj.vehicleCategory) ? [["Category", vObj.category || vObj.vehicleCategory, true, undefined] as [string, string, boolean, undefined]] : []),
      ...(vObj.make ? [["Manufacturer", vObj.make, false, undefined] as [string, string, boolean, undefined]] : []),
      ...(vObj.model ? [["Model", vObj.model, true, undefined] as [string, string, boolean, undefined]] : []),
      ...(vObj.funder ? [["Funder", vObj.funder, false, undefined] as [string, string, boolean, undefined]] : []),
      ...(vObj.odometer ? [["Odometer", `${vObj.odometer} km`, true, undefined] as [string, string, boolean, undefined]] : []),
      ...(vStatusVal ? [["Vehicle status", vStatusVal, false, statusGood ? [34, 139, 34] : [220, 38, 38]] as [string, string, boolean, number[]]] : []),
    ];

    const rightRows: [string, string, boolean, number[] | undefined][] = [
      ...(createdByVal ? [["Created by", createdByVal, false, undefined] as [string, string, boolean, undefined]] : []),
      ...(dObj.createdAt ? [["Created date", new Date(dObj.createdAt).toLocaleString("en-GB"), true, undefined] as [string, string, boolean, undefined]] : []),
      ...(lastModByVal ? [["Last modified by", lastModByVal, false, undefined] as [string, string, boolean, undefined]] : []),
      ...(dObj.updatedAt ? [["Last modified date", new Date(dObj.updatedAt).toLocaleString("en-GB"), true, undefined] as [string, string, boolean, undefined]] : []),
      ...(dObj.resolvedAt ? [["Resolved date", new Date(dObj.resolvedAt).toLocaleString("en-GB"), false, undefined] as [string, string, boolean, undefined]] : []),
      ...(dObj.checkType ? [["Check", dObj.checkType, false, undefined] as [string, string, boolean, undefined]] : []),
      ...(dObj.trailerAttached ? [["Trailer attached", dObj.trailerAttached, true, undefined] as [string, string, boolean, undefined]] : []),
      ...(dObj.trailerId ? [["Trailer ID", dObj.trailerId, false, undefined] as [string, string, boolean, undefined]] : []),
    ];

    const maxR = Math.max(leftRows.length, rightRows.length);
    for (let i = 0; i < maxR; i++) {
      addPage(rowH);
      if (leftRows[i]) pdfRow(leftRows[i][0], leftRows[i][1], margin, leftW, leftRows[i][2], leftRows[i][3]);
      if (rightRows[i]) pdfRow(rightRows[i][0], rightRows[i][1], colMid, rightW, rightRows[i][2], rightRows[i][3]);
      y += rowH;
    }

    y += 10; addPage(16);
    doc.setFontSize(10); doc.setTextColor(30, 30, 30); doc.setFont("helvetica", "normal");
    doc.text("Defect Details", margin, y + 2);
    doc.setDrawColor(180, 180, 180); doc.line(margin, y + 4, pageW / 2 - 2, y + 4);
    y += 10;

    const defectRows: [string, string, boolean, number[] | undefined][] = [
      ...(dObj.defectId || dObj.dfId ? [["Defect number", dObj.defectId || dObj.dfId, false, undefined] as [string, string, boolean, undefined]] : []),
      ...(dObj.category || dObj.defectCategory ? [["Category", dObj.category || dObj.defectCategory, true, undefined] as [string, string, boolean, undefined]] : []),
      ...(dObj.description ? [["Defect", dObj.description, false, undefined] as [string, string, boolean, undefined]] : []),
      ...(dObj.roadsideAssistance ? [["Roadside assistance", dObj.roadsideAssistance, true, undefined] as [string, string, boolean, undefined]] : []),
      ...(dObj.status ? [["Defect status", dObj.status, false, sc] as [string, string, boolean, number[]]] : []),
      ...(dObj.allocatedTo ? [["Defect allocated to", dObj.allocatedTo, true, undefined] as [string, string, boolean, undefined]] : []),
      ...(dObj.estCompletionDate ? [["Est completion date", dObj.estCompletionDate, false, undefined] as [string, string, boolean, undefined]] : []),
      [["Estimated defect cost", `£${dObj.estimatedCost ?? 0}`, true, undefined] as [string, string, boolean, undefined]][0],
      [["Actual defect cost", `£${dObj.actualCost ?? 0}`, false, undefined] as [string, string, boolean, undefined]][0],
      ...(dObj.invoiceDate ? [["Defect invoice date", dObj.invoiceDate, true, undefined] as [string, string, boolean, undefined]] : []),
      ...(dObj.invoiceNumber ? [["Defect invoice number", dObj.invoiceNumber, false, undefined] as [string, string, boolean, undefined]] : []),
      [["Days VOR", String(dObj.daysVOR ?? 0), true, undefined] as [string, string, boolean, undefined]][0],
      [["VOR cost", `£${dObj.vorCost ?? 0}`, false, undefined] as [string, string, boolean, undefined]][0],
    ];

    defectRows.forEach(([lbl, val, shade, col]) => {
      addPage(rowH);
      pdfRow(lbl, val, margin, leftW, shade, col);
      y += rowH;
    });

    if (includeNotes) {
      y += 6; addPage(30);
      doc.setFontSize(11); doc.setTextColor(30, 30, 30); doc.setFont("helvetica", "normal");
      doc.text("Company Notes", margin, y);
      doc.setDrawColor(180, 180, 180); doc.line(margin, y + 1.5, pageW - margin, y + 1.5);
      y += 6; doc.setFillColor(240, 247, 255); doc.rect(margin, y, pageW - margin * 2, 30, "F"); y += 35;
      addPage(30);
      doc.text("Garage Notes", margin, y);
      doc.setDrawColor(180, 180, 180); doc.line(margin, y + 1.5, pageW - margin, y + 1.5);
      y += 6; doc.setFillColor(240, 247, 255); doc.rect(margin, y, pageW - margin * 2, 30, "F"); y += 35;
      addPage(30);
      doc.text("Garage Signature", margin, y);
      doc.setDrawColor(180, 180, 180); doc.line(margin, y + 1.5, pageW - margin, y + 1.5);
      y += 6; doc.rect(margin, y, pageW - margin * 2, 25); y += 30;
    }

    if (includeHistory) {
      y += 6; addPage(14);
      doc.setFontSize(11); doc.setTextColor(30, 30, 30); doc.setFont("helvetica", "normal");
      doc.text("Defect History", margin, y);
      doc.setDrawColor(180, 180, 180); doc.line(margin, y + 1.5, pageW - margin, y + 1.5);
      y += 8;

      // Build history: use stored history + fallback from creation data
      const historyArr: any[] = [...(dObj.history || [])];
      if (historyArr.length === 0 && createdByVal) {
        historyArr.push({
          user: createdByVal,
          action: 'created defect',
          createdAt: dObj.createdAt,
          note: dObj.description || '',
        });
      }

      if (historyArr.length === 0) {
        addPage(8);
        doc.setFontSize(8); doc.setTextColor(150, 150, 150);
        doc.text("No history available.", margin, y); y += 8;
      } else {
        historyArr.forEach((h: any) => {
          addPage(18);
          doc.setFillColor(248, 248, 248); doc.rect(margin, y - 5, pageW - margin * 2, 14, "F");
          doc.setFontSize(8); doc.setFont("helvetica", "normal");
          const who = h.user || h.by || createdByVal || 'System';
          const when = h.createdAt ? new Date(h.createdAt).toLocaleString("en-GB") : (dObj.createdAt ? new Date(dObj.createdAt).toLocaleString("en-GB") : '');
          const action = h.action || 'updated defect';
          const note = h.note || h.comment || '';
          doc.setTextColor(220, 38, 38);
          doc.text(who, margin + 2, y);
          const whoW = doc.getTextWidth(who);
          doc.setTextColor(30, 30, 30);
          const actionText = `  ${action}${when ? '  at ' + when : ''}`;
          const maxW = pageW - margin * 2 - whoW - 4;
          const lines = doc.splitTextToSize(actionText, maxW);
          doc.text(lines[0] || actionText, margin + 2 + whoW, y);
          if (note) {
            y += 6;
            doc.setTextColor(80, 80, 80);
            const noteLines = doc.splitTextToSize(note, pageW - margin * 2 - 4);
            doc.text(noteLines[0], margin + 4, y);
          }
          y += 12;
        });
      }
    }

    doc.setFontSize(7); doc.setTextColor(150, 150, 150); doc.setFont("helvetica", "italic");
    doc.text(`Generated: ${new Date().toLocaleString("en-GB")}`, margin, pageH - 6);
    return doc;
  };

  const exportNote = () => {
    setIsExportingNote(true);
    try { buildPDF("Vehicle Defect Note", false, true).save(`Defect-Note-${id}.pdf`); }
    finally { setIsExportingNote(false); }
  };

  const exportHistory = () => {
    setIsExportingHistory(true);
    try { buildPDF("Vehicle Defect History", true, false).save(`Defect-History-${id}.pdf`); }
    finally { setIsExportingHistory(false); }
  };

  if (isLoading) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <Loader2 size={28} className="animate-spin text-indigo-400" />
    </div>
  );

  const reg = defect?.registration || defect?.vehicle?.registrationNumber || '—';
  // Normalise vehicle status: DB stores 'active'/'vor'/'maintenance', display as 'Roadworthy'/'VOR'/'Maintenance'
  const rawVStatus = defect?.vehicle?.status || defect?.vehicleData?.status || defect?.vehicleStatus || '';
  const vStatus = normaliseVehicleStatus(rawVStatus) || '—';
  const statusIsGood = vStatus.toLowerCase() === 'roadworthy';
  const defStatus = defect?.status || 'Reported';

  // f() must be defined BEFORE it is called
  const f = (val: any) => {
    if (val === null || val === undefined) return '';
    const s = String(val).trim();
    if (s === '' || s === 'undefined' || s === 'null') return '';
    return s;
  };

  const defectNum = f(defect?.defectId || defect?.dfId);
  const history: any[] = defect?.history || [];
  const createdBy = defect?.createdBy || defect?.reportedBy?.username || defect?.reportedBy?.email || '—';
  const lastModifiedBy = defect?.lastModifiedBy || createdBy;

  const d = defect || {};
  const v = d.vehicle || d.vehicleData || {};

  const Row = ({ label, value, colored }: { label: string; value: string; colored?: string }) => (
    <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-50 last:border-0 hover:bg-indigo-50/20 transition-all">
      <span className="text-[12px] font-normal text-slate-800">{label}</span>
      <span className={`text-[11px] font-normal text-right max-w-[55%] ${colored || "text-slate-600"}`}>{value}</span>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col gap-3 w-full font-sans">

      {/* Toolbar */}
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-zinc-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500 transition-all">
            <ArrowLeft size={16} />
          </button>
          <p className="text-[10px] font-normal text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
            <span onClick={() => navigate('/')} className="cursor-pointer hover:text-indigo-500 transition-colors">HOME</span>
            <span className="text-zinc-300">&rsaquo;</span>
            <span onClick={() => navigate('/defects')} className="cursor-pointer hover:text-indigo-500 transition-colors">VEHICLE DEFECTS</span>
            <span className="text-zinc-300">&rsaquo;</span>
            <span className="text-zinc-600 font-semibold">DETAILS</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(`/defects/${id}/edit`)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 text-slate-700 text-[11px] font-normal uppercase tracking-widest rounded-lg hover:bg-zinc-50 transition-all">
            <Edit size={13} className="text-indigo-500" /> Edit defect
          </button>
          <button onClick={exportNote} disabled={isExportingNote}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 text-slate-700 text-[11px] font-normal uppercase tracking-widest rounded-lg hover:bg-zinc-50 transition-all disabled:opacity-60">
            {isExportingNote ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
            Export defect note
          </button>
          <button onClick={exportHistory} disabled={isExportingHistory}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[11px] font-normal uppercase tracking-widest rounded-lg hover:opacity-90 transition-all disabled:opacity-60 shadow-sm shadow-indigo-200">
            {isExportingHistory ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
            Export defect history
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Registration",  value: f(reg),                              color: "from-indigo-500 to-indigo-600" },
          { label: "Vehicle Status",value: vStatus,                             color: statusIsGood ? "from-emerald-500 to-emerald-600" : vStatus === '—' ? "from-slate-400 to-slate-500" : "from-rose-500 to-rose-600" },
          { label: "Defect Status", value: f(defStatus),                        color: "from-amber-500 to-orange-500" },
          { label: "Category",      value: f(d.category || d.defectCategory),   color: "from-violet-500 to-purple-600" },
        ].map((c, i) => (
          <div key={i} className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-3 text-white shadow-md`}>
            <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-1">{c.label}</p>
            <p className="text-[14px] font-normal text-white leading-tight">{c.value || 'N/A'}</p>
          </div>
        ))}
      </div>

      {/* Defect number banner — shown when defectId exists */}
      {defectNum && (
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm px-5 py-3 flex items-center gap-3">
          <span className="text-[11px] font-normal text-zinc-500 uppercase tracking-widest">Defect Number:</span>
          <span className="text-[14px] font-semibold text-indigo-600">{defectNum}</span>
        </div>
      )}

      {/* Two-column: Vehicle Summary + Defect Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-zinc-100 bg-gradient-to-r from-indigo-50 to-violet-50">
            <h2 className="text-[12px] font-normal text-indigo-700 uppercase tracking-widest">Vehicle Summary</h2>
          </div>
          {/* Only render rows that have actual data — no empty rows */}
          <Row label="Registration" value={f(reg)} colored="text-indigo-600" />
          {f(v.dateAddedToFleet) && <Row label="Date added to fleet" value={new Date(v.dateAddedToFleet).toLocaleDateString('en-GB')} />}
          {f(v.category || v.vehicleCategory) && <Row label="Category" value={f(v.category || v.vehicleCategory)} />}
          {f(v.type) && <Row label="Type" value={f(v.type)} />}
          {f(v.make) && <Row label="Manufacturer" value={f(v.make)} />}
          {f(v.model) && <Row label="Model" value={f(v.model)} />}
          {f(v.funder) && <Row label="Funder" value={f(v.funder)} />}
          {f(String(v.odometer || '')) && <Row label="Odometer" value={`${v.odometer} km`} />}
          {/* Always show vehicle status — use normalised value */}
          <Row label="Vehicle status" value={vStatus} colored={statusIsGood ? 'text-emerald-600' : vStatus === '—' ? 'text-zinc-400' : 'text-rose-600'} />
        </div>
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-zinc-100 bg-gradient-to-r from-emerald-50 to-teal-50">
            <h2 className="text-[12px] font-normal text-emerald-700 uppercase tracking-widest">Defect Data</h2>
          </div>
          <Row label="Created by" value={f(createdBy)} />
          <Row label="Created date" value={f(d.createdAt ? new Date(d.createdAt).toLocaleString('en-GB') : '')} />
          <Row label="Last modified by" value={f(lastModifiedBy)} />
          <Row label="Last modified date" value={f(d.updatedAt ? new Date(d.updatedAt).toLocaleString('en-GB') : '')} />
          {d.resolvedAt && <Row label="Resolved date" value={f(new Date(d.resolvedAt).toLocaleString('en-GB'))} />}
          {f(d.checkType) && <Row label="Check" value={f(d.checkType)} />}
          {f(d.trailerAttached) && <Row label="Trailer attached" value={f(d.trailerAttached)} />}
          {f(d.trailerId) && <Row label="Trailer ID" value={f(d.trailerId)} />}
        </div>
      </div>

      {/* Two-column: Defect Details + Defect Image */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-zinc-100 bg-gradient-to-r from-rose-50 to-orange-50">
            <h2 className="text-[12px] font-normal text-rose-700 uppercase tracking-widest">Defect Details</h2>
          </div>
          {f(d.defectId || d.dfId) && <Row label="Defect number" value={f(d.defectId || d.dfId)} />}
          {f(d.category || d.defectCategory) && <Row label="Category" value={f(d.category || d.defectCategory)} />}
          {f(d.description) && <Row label="Defect" value={f(d.description)} />}
          {f(d.roadsideAssistance) && <Row label="Roadside assistance" value={f(d.roadsideAssistance)} />}
          <Row label="Defect status" value={defStatus} colored="font-normal" />
          {f(d.allocatedTo) && <Row label="Defect allocated to" value={f(d.allocatedTo)} />}
          {f(d.estCompletionDate) && <Row label="Est completion date" value={f(d.estCompletionDate)} />}
          <Row label="Estimated defect cost" value={d.estimatedCost !== undefined ? `£${d.estimatedCost}` : '£0'} />
          <Row label="Actual defect cost" value={d.actualCost !== undefined ? `£${d.actualCost}` : '£0'} />
          {f(d.invoiceDate) && <Row label="Defect invoice date" value={f(d.invoiceDate)} />}
          {f(d.invoiceNumber) && <Row label="Defect invoice number" value={f(d.invoiceNumber)} />}
          <Row label="Days VOR" value={d.daysVOR !== undefined ? String(d.daysVOR) : '0'} />
          <Row label="VOR cost" value={d.vorCost !== undefined ? `£${d.vorCost}` : '£0'} />
        </div>
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-zinc-100 bg-gradient-to-r from-blue-50 to-cyan-50">
            <h2 className="text-[12px] font-normal text-blue-700 uppercase tracking-widest">Defect Image</h2>
          </div>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
          <div className="p-4 flex flex-col gap-3">
            {defect?.imageUrl ? (
              <div className="relative group">
                <img
                  src={defect.imageUrl}
                  alt="Defect"
                  className="w-full rounded-lg object-cover border border-zinc-100 max-h-64"
                />
                <button
                  onClick={() => imageInputRef.current?.click()}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 px-2 py-1 bg-black/60 text-white text-[10px] rounded-lg"
                >
                  <Upload size={10} /> Change
                </button>
              </div>
            ) : (
              <div
                onClick={() => imageInputRef.current?.click()}
                className="h-40 bg-zinc-50 rounded-lg flex flex-col items-center justify-center border-2 border-dashed border-zinc-200 cursor-pointer hover:border-blue-300 hover:bg-blue-50/30 transition-all group"
              >
                <ImageIcon size={28} className="text-zinc-300 group-hover:text-blue-400 mb-2 transition-colors" />
                <p className="text-[11px] font-normal text-zinc-400 uppercase tracking-widest">Click to upload image</p>
                <p className="text-[10px] text-zinc-300 mt-1">JPG, PNG, GIF supported</p>
              </div>
            )}
            <button
              onClick={() => imageInputRef.current?.click()}
              disabled={isUploadingImage}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-[10px] font-normal uppercase tracking-widest rounded-lg hover:bg-blue-700 transition-all disabled:opacity-60 w-fit"
            >
              {isUploadingImage ? <Loader2 size={11} className="animate-spin" /> : <Upload size={11} />}
              {isUploadingImage ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </div>
      </div>

      {/* Add New Comment */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-zinc-100">
          <h2 className="text-[12px] font-normal text-slate-700 uppercase tracking-widest">Add New Comment</h2>
        </div>
        <div className="p-5 flex flex-col gap-3">
          <textarea placeholder="Enter comments here"
            value={commentText} onChange={e => setCommentText(e.target.value)}
            className="w-full px-4 py-3 border border-zinc-200 rounded-lg text-[12px] font-normal text-slate-700 outline-none focus:border-indigo-500 transition-all resize-none h-24" />
          <div onClick={() => fileInputRef.current?.click()} className={`border-2 border-dashed rounded-lg p-8 text-center hover:border-indigo-300 transition-all cursor-pointer ${commentFile ? 'border-indigo-300 bg-indigo-50/50' : 'border-zinc-200 bg-zinc-50/50'}`}>
            {commentFile ? (
              <>
                <p className="text-[14px] font-normal text-indigo-500">📎 {commentFile.name}</p>
                <p className="text-[11px] font-normal text-zinc-400 mt-1">Click to change file</p>
              </>
            ) : (
              <>
                <p className="text-[14px] font-normal text-zinc-400">+Add file</p>
                <p className="text-[11px] font-normal text-zinc-300 mt-1">Click or drop your file here to upload</p>
              </>
            )}
          </div>
          <p className="text-[10px] font-normal text-zinc-400">(*gif, .jpg, .jpeg, .png, .doc, .docx, .xls, .xlsx, .csv, *.pdf)</p>
          <div className="flex items-center gap-3">
            <input placeholder="Enter file name here" value={commentFileName} onChange={e => setCommentFileName(e.target.value)}
              className="flex-1 px-4 py-2 border border-zinc-200 rounded-lg text-[12px] font-normal text-slate-700 outline-none focus:border-indigo-500 transition-all" />
            <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-indigo-600 text-white text-[11px] font-normal rounded-lg hover:bg-indigo-700 transition-all">Select file</button>
            <input type="file" ref={fileInputRef} className="hidden" onChange={e => { const f = e.target.files?.[0]; if(f) { setCommentFile(f); setCommentFileName(f.name); } }} />
          </div>
          <button disabled={isSavingComment || (!commentText.trim() && !commentFile)} onClick={handleSaveComment} className="px-6 py-2 bg-indigo-600 text-white text-[11px] font-normal rounded-lg hover:bg-indigo-700 transition-all w-fit disabled:opacity-60 flex items-center gap-2">
            {isSavingComment ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            {isSavingComment ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {/* Defect History */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-zinc-100">
          <h2 className="text-[12px] font-normal text-slate-700 uppercase tracking-widest">Defect History</h2>
        </div>
        <div className="divide-y divide-zinc-50">
          {history.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <p className="text-[11px] font-normal text-zinc-400 uppercase tracking-widest">No history available</p>
            </div>
          ) : history.map((h: any, i: number) => (
            <div key={i} className="flex items-start gap-4 px-5 py-4 bg-zinc-50/50">
              <div className="w-9 h-9 rounded-full bg-white border border-zinc-200 flex items-center justify-center flex-shrink-0">
                <Bell size={14} className="text-indigo-400" />
              </div>
              <div className="flex-1">
                <p className="text-[12px] font-normal text-slate-700">
                  <span className="text-indigo-600">{h.user || h.by || "System"}</span>
                  {" "}{h.action || h.comment || "updated defect"}
                  {h.createdAt && <span className="text-zinc-400"> at {new Date(h.createdAt).toLocaleString("en-GB")}</span>}
                </p>
                {h.note && (
                  <p className="text-[11px] font-normal text-zinc-500 mt-1 whitespace-pre-wrap">
                    {h.note.split(/\r?\n/).map((line: string, idx: number) => {
                      if (line.includes('File attached: ')) {
                        const url = line.replace('File attached: ', '').trim();
                        const isImg = url.match(/\.(jpeg|jpg|gif|png)$/i);
                        const isPdf = url.match(/\.pdf$/i);
                        const match = line.match(/File attached:\s*(https?:\/\/\S+)/i);
                        const fileUrl = match ? match[1] : (url.startsWith('/uploads') ? `${window.location.protocol}//${window.location.hostname}:5001${url}` : `${window.location.protocol}//${window.location.hostname}:5001/uploads/${url}`);
                        return (
                          <span key={idx} className="block mt-2">
                            {isImg ? (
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

export default VehicleDefectDetails;