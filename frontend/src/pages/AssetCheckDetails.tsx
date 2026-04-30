import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Download, Loader2, ChevronDown, ChevronUp,
  CheckCircle2, Edit, Save, X, MapPin,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { api } from '../utils/api';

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

interface SubItem { defect: string; result: string; comment: string; }
interface CategoryItem { category: string; items: SubItem[]; }

const buildGoogleEmbedUrl = (opts: { lat?: number; lng?: number; query?: string }) => {
  if (typeof opts.lat === 'number' && typeof opts.lng === 'number') {
    return `https://www.google.com/maps?q=${opts.lat},${opts.lng}&z=15&output=embed`;
  }
  const q = (opts.query || '').trim();
  if (!q) return '';
  return `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=14&output=embed`;
};

const buildGoogleOpenUrl = (opts: { lat?: number; lng?: number; query?: string }) => {
  if (typeof opts.lat === 'number' && typeof opts.lng === 'number') {
    return `https://www.google.com/maps/search/?api=1&query=${opts.lat},${opts.lng}`;
  }
  const q = (opts.query || '').trim();
  if (!q) return '';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
};

// ── Accordion ────────────────────────────────────────────────────────────────
const CheckAccordion: React.FC<{ cat: CategoryItem; onEdit: (c: string, i: SubItem) => void }> = ({ cat, onEdit }) => {
  const [open, setOpen] = useState(false);
  const hasAnyDefect = cat.items.some(i => i.result === 'Defect');
  return (
    <div className="border-b border-zinc-100 last:border-0">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-emerald-50/30 transition-all text-left">
        <div className="flex items-center gap-3">
          <CheckCircle2 size={15} className={hasAnyDefect ? 'text-rose-500 flex-shrink-0' : 'text-emerald-500 flex-shrink-0'} />
          <span className="text-[13px] font-normal text-emerald-700">{cat.category}</span>
        </div>
        {open ? <ChevronUp size={15} className="text-zinc-400 flex-shrink-0" /> : <ChevronDown size={15} className="text-zinc-400 flex-shrink-0" />}
      </button>
      {open && (
        <div className="px-5 pb-3 flex flex-col gap-2">
          {cat.items.map((item, i) => {
            const isDefect = item.result === 'Defect';
            return (
              <div key={i} className={`flex items-center justify-between rounded-lg px-4 py-2.5 ${isDefect ? 'bg-rose-600' : 'bg-emerald-600'}`}>
                <span className="text-[12px] font-normal text-white">{item.defect}</span>
                <div className="flex items-center gap-3 ml-4 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 size={11} className="text-white/80" />
                    <span className="text-[11px] font-normal text-white/90">{item.result}</span>
                  </div>
                  <button onClick={() => onEdit(cat.category, item)} className="px-2 py-0.5 bg-white/20 hover:bg-white/30 text-white text-[10px] font-normal rounded transition-all border border-white/30">Edit</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ── Edit Defect Modal ────────────────────────────────────────────────────────
const EditDefectModal: React.FC<{
  catName: string; item: SubItem;
  onClose: () => void;
  onSave: (c: string, d: string, r: string, cm: string) => void;
}> = ({ catName, item, onClose, onSave }) => {
  const [result, setResult]   = useState(item.result);
  const [comment, setComment] = useState(item.comment);
  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[400] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-xl shadow-2xl border border-zinc-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <h3 className="text-[14px] font-normal text-slate-800">Edit Defect</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-500 transition-all"><X size={15} /></button>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <span className="text-[11px] font-normal text-slate-500 w-36 shrink-0 pt-0.5">Defect category:</span>
            <span className="text-[12px] font-normal text-slate-800">{catName}</span>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-[11px] font-normal text-slate-500 w-36 shrink-0 pt-0.5">Defect:</span>
            <span className="text-[12px] font-normal text-slate-800">{item.defect}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-normal text-slate-500 w-36 shrink-0">Update defect status:</span>
            <div className="flex gap-2">
              <button onClick={() => setResult('Defect')}
                className={`px-5 py-2 rounded-lg text-[12px] font-normal transition-all ${result === 'Defect' ? 'bg-[#334155] text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                Defect
              </button>
              <button onClick={() => setResult('No defect')}
                className={`px-5 py-2 rounded-lg text-[12px] font-normal transition-all ${result === 'No defect' ? 'bg-[#1e3a5f] text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                No defect
              </button>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-[11px] font-normal text-slate-500 w-36 shrink-0 pt-1">Comments:</span>
            <textarea value={comment} onChange={e => setComment(e.target.value)} rows={4}
              className="flex-1 px-3 py-2 border border-zinc-200 rounded-lg text-[12px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 resize-none transition-all" />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-zinc-100 flex gap-3">
          <button onClick={onClose} className="flex-1 h-10 border border-zinc-200 rounded-lg text-[11px] font-normal text-zinc-600 hover:bg-zinc-50 transition-all">Cancel</button>
          <button onClick={() => { onSave(catName, item.defect, result, comment); onClose(); }}
            className="flex-1 h-10 bg-indigo-700 text-white rounded-lg text-[11px] font-normal hover:bg-indigo-800 transition-all">Save</button>
        </div>
      </div>
    </div>
  );
};

// ── Stitch OSM tiles into canvas → base64 ───────────────────────────────────
const fetchMapImage = async (lat: number, lng: number, zoom = 14): Promise<string | null> => {
  try {
    const n = Math.pow(2, zoom);
    const xTile = Math.floor(((lng + 180) / 360) * n);
    const latRad = (lat * Math.PI) / 180;
    const yTile = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);

    const cols = 3; const rows = 2; const tileSize = 256;
    const canvas = document.createElement('canvas');
    canvas.width = cols * tileSize; canvas.height = rows * tileSize;
    const ctx = canvas.getContext('2d')!;

    const fetchTile = (tx: number, ty: number): Promise<HTMLImageElement> =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = `https://basemaps.cartocdn.com/rastertiles/voyager/${zoom}/${tx}/${ty}.png`;
        img.onload = () => resolve(img);
        img.onerror = () => reject();
      });

    const startX = xTile - Math.floor(cols / 2);
    const startY = yTile - Math.floor(rows / 2);

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        try {
          const img = await fetchTile(startX + col, startY + row);
          ctx.drawImage(img, col * tileSize, row * tileSize, tileSize, tileSize);
        } catch { /* skip failed tile */ }
      }
    }

    // Red pin at centre
    const pinX = (cols / 2) * tileSize;
    const pinY = (rows / 2) * tileSize;
    ctx.beginPath(); ctx.arc(pinX, pinY - 12, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#dc2626'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pinX - 7, pinY - 4); ctx.lineTo(pinX, pinY + 6); ctx.lineTo(pinX + 7, pinY - 4);
    ctx.fillStyle = '#dc2626'; ctx.fill();

    return canvas.toDataURL('image/png');
  } catch { return null; }
};

// ── Main page ────────────────────────────────────────────────────────────────
const AssetCheckDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [checkData, setCheckData]         = useState<any>(null);
  const [isLoading, setIsLoading]         = useState(true);
  const [isEditing, setIsEditing]         = useState(false);
  const [editForm, setEditForm]           = useState<any>({});
  const [isSaving, setIsSaving]           = useState(false);
  const [isExporting, setIsExporting]     = useState(false);
  const [editingDefect, setEditingDefect] = useState<{ catName: string; item: SubItem } | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const data = await api.get(`/asset-checks/${id}`);
      setCheckData(data);
      setEditForm({
        assetNumber: data.assetNumber || '', assetType: data.assetType || '',
        category: data.category || '', manufacturer: data.manufacturer || '',
        model: data.model || '', odometer: data.odometer || '',
        assetStatus: data.assetStatus || '', checkType: data.checkType || '',
        checkDuration: data.checkDuration || '', connectedVehicle: data.connectedVehicle || '',
        checkResult: data.checkResult || '', createdBy: data.createdBy || '',
      });
    } catch (err) { console.error('Failed to fetch asset check', err); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleSaveEdit = async () => {
    setIsSaving(true);
    try { await api.put(`/asset-checks/${id}`, editForm); await fetchData(); setIsEditing(false); }
    catch (err) { console.error('Edit failed:', err); }
    finally { setIsSaving(false); }
  };

  const handleSaveDefect = async (catName: string, defect: string, result: string, comment: string) => {
    if (!checkData) return;
    const updatedItems = (checkData.checkItems || []).map((cat: CategoryItem) =>
      cat.category !== catName ? cat : {
        ...cat,
        items: cat.items.map((it: SubItem) => it.defect === defect ? { ...it, result, comment } : it),
      }
    );
    try {
      await api.put(`/asset-checks/${id}`, { checkItems: updatedItems });
      setCheckData((prev: any) => ({ ...prev, checkItems: updatedItems }));
    } catch (err) { console.error('Defect save failed:', err); }
  };

  // ── PDF Export ──────────────────────────────────────────────────────────────
  const handleExportPDF = async () => {
    if (!checkData) return;
    setIsExporting(true);
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 14;
      const colMid = pageW / 2 + 2;
      let y = 10;
      let pageNum = 1;
      const totalAlias = '{total_pages_count_string}';

      const addPageIfNeeded = (needed = 10) => {
        if (y + needed > pageH - 14) { doc.addPage(); pageNum++; y = 18; drawHeader(); }
      };

      const drawHeader = () => {
        const now = new Date().toLocaleString('en-GB', {
          hour: '2-digit', minute: '2-digit', second: '2-digit',
          day: '2-digit', month: 'short', year: 'numeric',
        });
        doc.setFontSize(8); doc.setTextColor(100, 100, 100); doc.setFont('helvetica', 'normal');
        doc.text(now, margin, 8);
        doc.text('Fleet Management System', pageW / 2, 8, { align: 'center' });
        doc.text(`Page ${pageNum} of ${totalAlias}`, pageW - margin, 8, { align: 'right' });
        doc.setDrawColor(220, 220, 220);
        doc.line(margin, 10, pageW - margin, 10);
      };

      drawHeader(); y = 20;

      // Title bar
      doc.setFillColor(30, 58, 95);
      doc.rect(margin, y, pageW - margin * 2, 12, 'F');
      doc.setFontSize(13); doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold');
      doc.text('Asset Check Details', margin + 4, y + 8);
      doc.setFontSize(9); doc.setFont('helvetica', 'normal');
      doc.text(`Check ID: ${checkData.checkId}`, pageW - margin - 4, y + 8, { align: 'right' });
      y += 18;

      const rowH = 7;
      const leftW  = colMid - margin - 4;
      const rightW = pageW - colMid - margin;

      const sectionTitle = (title: string, x: number, w: number, yp: number) => {
        doc.setFontSize(9); doc.setTextColor(30, 58, 95); doc.setFont('helvetica', 'bold');
        doc.text(title, x + 2, yp);
      };

      const dataRow = (label: string, value: string, x: number, w: number, yp: number, shade: boolean, colored = false, rgb = [40, 40, 40]) => {
        doc.setDrawColor(235, 235, 235);
        doc.line(x, yp + 2.5, x + w, yp + 2.5);
        doc.setFontSize(8); doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 100, 100); doc.text(label + ':', x + 2, yp);
        doc.setTextColor(colored ? rgb[0] : 40, colored ? rgb[1] : 40, colored ? rgb[2] : 40);
        doc.setFont('helvetica', colored ? 'bold' : 'normal');
        doc.text(String(value || ''), x + w * 0.46, yp);
        doc.setFont('helvetica', 'normal'); doc.setTextColor(40, 40, 40);
      };

      // ── Asset Summary + Asset Check Data ──
      sectionTitle('Asset Summary', margin, leftW, y);
      sectionTitle('Asset Check Data', colMid, rightW, y);
      y += 4;

      const leftRows: [string, string, boolean, boolean, number[]][] = [
        ['Asset number',  checkData.assetNumber,    false, true,  [30, 80, 160]],
        ['Type',          checkData.assetType,       true,  false, []],
        ['Category',      checkData.category,        false, false, []],
        ['Manufacturer',  checkData.manufacturer,    true,  false, []],
        ['Model',         checkData.model,           false, false, []],
        ['Odometer',      checkData.odometer || '0', true,  false, []],
        ['Asset status',  checkData.assetStatus,     false, true,  [22, 101, 52]],
        ['Result',        checkData.resultSummary,   true,  true,  [22, 101, 52]],
      ];
      const rightRows: [string, string, boolean, boolean, number[]][] = [
        ['Created by',         checkData.createdBy,                             false, false, []],
        ['Created date',       safeDate(checkData.createdAt, true),             true,  false, []],
        ['Last modified by',   checkData.lastModifiedBy || checkData.createdBy, false, false, []],
        ['Last modified date', safeDate(checkData.updatedAt, true),             true,  false, []],
        ['Check',              checkData.checkType,                             false, false, []],
        ['Check duration',     checkData.checkDuration,                         true,  false, []],
        ['Connected vehicle',  checkData.connectedVehicle || 'None',            false, false, []],
      ];

      const maxR = Math.max(leftRows.length, rightRows.length);
      for (let i = 0; i < maxR; i++) {
        addPageIfNeeded(rowH);
        if (leftRows[i])  { const [l,v,s,c,rgb] = leftRows[i];  dataRow(l, v, margin, leftW,  y, s, c, rgb as number[]); }
        if (rightRows[i]) { const [l,v,s,c,rgb] = rightRows[i]; dataRow(l, v, colMid, rightW, y, s, c, rgb as number[]); }
        y += rowH;
      }

      // ── Spacing after data sections ──
      y += 14;

      // ── Map section ──
      const lat = checkData.location?.lat;
      const lng = checkData.location?.lng;

      addPageIfNeeded(85);

      // Map section title
      sectionTitle('Asset Check Location', margin, pageW - margin * 2, y);
      if (lat && lng) {
        doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(80, 80, 80);
        doc.text(`GPS: ${Number(lat).toFixed(7)}, ${Number(lng).toFixed(7)}`, pageW - margin - 2, y, { align: 'right' });
      }
      y += 6;

      if (lat && lng) {
        const mapBase64 = await fetchMapImage(lat, lng, 14);
        const mapH = 72;
        if (mapBase64) {
          doc.addImage(mapBase64, 'PNG', margin, y, pageW - margin * 2, mapH);
          y += mapH + 4;
        } else {
          // Styled fallback
          doc.setFontSize(9); doc.setTextColor(30, 58, 95); doc.setFont('helvetica', 'bold');
          doc.text('Asset Check Location', pageW / 2, y + 13, { align: 'center' });
          doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(60, 80, 120);
          doc.text(`Latitude:  ${Number(lat).toFixed(7)}`, pageW / 2, y + 22, { align: 'center' });
          doc.text(`Longitude: ${Number(lng).toFixed(7)}`, pageW / 2, y + 30, { align: 'center' });
          y += 42;
        }
      } else {
        doc.setFillColor(248, 248, 248);
        doc.rect(margin, y, pageW - margin * 2, 20, 'F');
        doc.setFontSize(8); doc.setTextColor(150, 150, 150);
        doc.text('Location data not available', pageW / 2, y + 12, { align: 'center' });
        y += 24;
      }

      y += 8;

      // ── Check Items ──
      const cats: CategoryItem[] = checkData.checkItems || [];
      if (cats.length === 0) {
        addPageIfNeeded(16);
        doc.setFontSize(10); doc.setTextColor(80, 80, 80); doc.setFont('helvetica', 'normal');
        doc.text('No check items available', margin + 2, y + 10);
      } else {
        cats.forEach(cat => {
          addPageIfNeeded(16);
          doc.setFillColor(255, 255, 255);
          doc.rect(margin, y - 5, pageW - margin * 2, 7, 'F');
          doc.setDrawColor(210, 215, 225);
          doc.line(margin, y + 2, pageW - margin, y + 2);
          doc.setFontSize(10); doc.setTextColor(30, 30, 30); doc.setFont('helvetica', 'normal');
          doc.text(cat.category, margin + 2, y);
          y += 8;

          cat.items.forEach(item => {
            addPageIfNeeded(8);
            const isDefect = item.result === 'Defect';
            doc.setFillColor(isDefect ? 185 : 34, isDefect ? 28 : 139, isDefect ? 28 : 34);
            doc.rect(margin, y - 4.5, pageW - margin * 2, 7, 'F');
            doc.setFontSize(8); doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'normal');
            doc.text(item.defect, margin + 3, y);
            doc.text(isDefect ? '[DEFECT]' : '[OK] No defect', pageW - margin - 3, y, { align: 'right' });
            if (item.comment) {
              y += 6; addPageIfNeeded(6);
              doc.setFontSize(7); doc.setTextColor(80, 80, 80);
              doc.text(`  Comment: ${item.comment}`, margin + 3, y);
            }
            y += 8;
          });
          y += 3;
        });
      }

      (doc as any).putTotalPages(totalAlias);
      const pdfBlob = doc.output('blob');
      const pdfUrl = URL.createObjectURL(new Blob([pdfBlob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.setAttribute('href', pdfUrl);
      link.setAttribute('download', `Asset-Check-${checkData.checkId}.pdf`);
      link.style.display = 'none';
      document.body.appendChild(link);
      link.dispatchEvent(new MouseEvent('click', { bubbles: false, cancelable: true, view: window }));
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(pdfUrl), 5000);
    } catch (err) { console.error('PDF failed:', err); }
    finally { setIsExporting(false); }
  };

  if (isLoading) return <div className="flex-1 flex items-center justify-center min-h-[400px]"><Loader2 size={28} className="animate-spin text-indigo-400" /></div>;

  if (!checkData) return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8">
      <p className="text-[13px] font-normal text-slate-500 uppercase tracking-widest">Asset check not found</p>
      <button onClick={() => navigate(-1)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-[11px] font-normal hover:bg-indigo-700 transition-all">Go Back</button>
    </div>
  );

  const lat = Number(checkData.location?.lat);
  const lng = Number(checkData.location?.lng);
  const hasLocation = Number.isFinite(lat) && Number.isFinite(lng);
  const fallbackQuery = checkData?.location?.address || checkData?.assetNumber || '';
  const mapEmbedUrl = buildGoogleEmbedUrl({
    lat: hasLocation ? lat : undefined,
    lng: hasLocation ? lng : undefined,
    query: fallbackQuery,
  });
  const mapOpenUrl = buildGoogleOpenUrl({
    lat: hasLocation ? lat : undefined,
    lng: hasLocation ? lng : undefined,
    query: fallbackQuery,
  });

  const resultColor = (r: string) => {
    const v = (r || '').toLowerCase();
    if (v.includes('roadworthy') || v.includes('defect free')) return 'text-emerald-600';
    if (v.includes('safe to operate')) return 'text-amber-500';
    if (v.includes('unsafe')) return 'text-rose-600';
    return 'text-slate-600';
  };
  const statusColor = (s: string) => {
    const v = (s || '').toLowerCase();
    if (v.includes('with defects')) return 'text-amber-600';
    if (v.includes('unsafe')) return 'text-rose-600';
    return 'text-emerald-600';
  };

  const Row = ({ label, value, highlight, isStatus, statusVal }: any) => (
    <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-50 last:border-0 hover:bg-indigo-50/20 transition-all">
      <span className="text-[12px] font-medium text-slate-600">{label}:</span>
      <span className={`text-[11px] font-normal text-right max-w-[55%] ${highlight ? 'text-indigo-600' : isStatus ? statusColor(statusVal || value) : 'text-slate-600'}`}>{value}</span>
    </div>
  );

  const inputCls = "w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-[12px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all";
  const cats: CategoryItem[] = checkData.checkItems || [];

  return (
    <div className="flex-1 flex flex-col gap-3 w-full font-sans">

      {/* Toolbar */}
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-zinc-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500 transition-all"><ArrowLeft size={16} /></button>
          <p className="text-[11px] font-normal text-slate-400 flex items-center gap-1.5 uppercase tracking-widest">
            <span onClick={() => navigate('/')} className="cursor-pointer hover:text-indigo-500 transition-colors">Home</span>
            <span className="text-zinc-300">›</span>
            <span onClick={() => navigate('/asset-checks')} className="cursor-pointer hover:text-indigo-500 transition-colors">Asset Checks</span>
            <span className="text-zinc-300">›</span>
            <span className="text-zinc-600 font-semibold">Details</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(`/asset-checks/${id}/edit`)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 text-slate-700 text-[11px] font-normal uppercase tracking-widest rounded-lg hover:bg-zinc-50 transition-all">
            <Edit size={13} className="text-indigo-500" /> Edit asset check
          </button>
          <button onClick={handleExportPDF} disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[11px] font-normal uppercase tracking-widest rounded-lg hover:opacity-90 transition-all disabled:opacity-60 shadow-sm shadow-indigo-200">
            {isExporting ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
            Export asset check
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Check ID',     value: checkData.checkId,     color: 'from-blue-500 to-cyan-500' },
          { label: 'Asset Number', value: checkData.assetNumber, color: 'from-indigo-500 to-indigo-600' },
          { label: 'Asset Status', value: checkData.assetStatus, color: 'from-emerald-500 to-emerald-600' },
          { label: 'Check Result', value: checkData.checkResult, color: 'from-violet-500 to-purple-600' },
        ].map((card, i) => (
          <div key={i} className={`bg-gradient-to-br ${card.color} rounded-xl px-4 py-3 text-white shadow-md`}>
            <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-1">{card.label}</p>
            <p className="text-[15px] font-normal text-white leading-tight">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Two-column data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
            <h2 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Asset Summary</h2>
          </div>
          <Row label="Asset number"  value={checkData.assetNumber}   highlight />
          <Row label="Type"          value={checkData.assetType} />
          <Row label="Category"      value={checkData.category} />
          <Row label="Manufacturer"  value={checkData.manufacturer} />
          <Row label="Model"         value={checkData.model} />
          <Row label="Odometer"      value={checkData.odometer || '0'} />
          <Row label="Asset status"  value={checkData.assetStatus}   isStatus statusVal={checkData.assetStatus} />
          <Row label="Result"        value={checkData.resultSummary} isStatus statusVal={checkData.checkResult} />
        </div>
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
            <h2 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Asset Check Data</h2>
          </div>
          <Row label="Created by"         value={checkData.createdBy} />
          <Row label="Created date"       value={safeDate(checkData.createdAt, true)} />
          <Row label="Last modified by"   value={checkData.lastModifiedBy || checkData.createdBy} />
          <Row label="Last modified date" value={safeDate(checkData.updatedAt, true)} />
          <Row label="Check"              value={checkData.checkType} />
          <Row label="Check duration"     value={checkData.checkDuration} />
          <Row label="Connected vehicle"  value={checkData.connectedVehicle || 'None'} />
        </div>
      </div>

      {/* Map */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-blue-100 flex items-center gap-2">
          <MapPin size={14} className="text-blue-500" />
          <h2 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Asset Check Location</h2>
          {hasLocation && <span className="ml-auto text-[10px] font-normal text-blue-400">{Number(lat).toFixed(7)}; {Number(lng).toFixed(7)}</span>}
          {mapOpenUrl && (
            <a
              href={mapOpenUrl}
              target="_blank"
              rel="noreferrer"
              className="ml-2 text-[10px] text-blue-600 hover:text-blue-800 underline"
            >
              Open map
            </a>
          )}
        </div>
        <div className="h-[280px]">
          {mapEmbedUrl ? (
            <iframe
              title="Asset Check Location"
              src={mapEmbedUrl}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="h-full flex items-center justify-center text-[12px] text-slate-400 uppercase tracking-widest">Location not available</div>
          )}
        </div>
      </div>

      {/* Check Items */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
          <h2 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Check Items</h2>
        </div>
        {cats.length > 0
          ? cats.map((cat, i) => <CheckAccordion key={i} cat={cat} onEdit={(catName, item) => setEditingDefect({ catName, item })} />)
          : (
            <div className="px-5 py-8 text-center">
              <p className="text-[12px] text-slate-400">Loading check items...</p>
            </div>
          )}
      </div>

      {/* Edit modal migrated to standalone page AssetCheckEdit.tsx */}

      {editingDefect && (
        <EditDefectModal catName={editingDefect.catName} item={editingDefect.item}
          onClose={() => setEditingDefect(null)} onSave={handleSaveDefect} />
      )}
    </div>
  );
};

export default AssetCheckDetails;
