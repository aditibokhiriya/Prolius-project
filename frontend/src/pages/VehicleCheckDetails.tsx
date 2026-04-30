import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Download, Loader2, ChevronDown, ChevronUp,
  CheckCircle2, Edit, Save, X, MapPin
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { api } from '../utils/api';

const CHECK_CATEGORIES = [
  { name: 'Dash Status and Warnings', items: ['Warning lights', 'Dashboard indicators', 'Fault codes'] },
  { name: 'Audible Warnings', items: ['Horn', 'Reverse alarm', 'Emergency alarm'] },
  { name: 'Horn', items: ['Horn operation', 'Horn audibility'] },
  { name: 'Windscreen', items: ['Windscreen condition', 'Wipers', 'Washers'] },
  { name: 'Tachograph - Operation', items: ['Tachograph working', 'Calibration date', 'Seals intact'] },
  { name: 'Tachograph - Spare Rolls', items: ['Spare rolls present', 'Rolls in date'] },
  { name: 'Speedometer Operation', items: ['Speedometer working', 'Reading accurate'] },
  { name: 'Speed Limiter', items: ['Speed limiter active', 'Limiter calibrated'] },
  { name: 'Gearbox', items: ['Gear selection smooth', 'No unusual noise', 'Gear linkage'] },
  { name: 'Differential', items: ['Differential operation', 'No leaks'] },
  { name: 'Brakes', items: ['Service brake', 'Parking brake', 'Brake fluid level'] },
  { name: 'Pedal Rubbers', items: ['Brake pedal rubber', 'Clutch pedal rubber', 'Accelerator pedal rubber'] },
  { name: 'Steering', items: ['Steering operation', 'Power steering fluid', 'Steering play'] },
  { name: 'Seat Security', items: ['Driver seat secure', 'Seat adjustment', 'Seat belt'] },
  { name: 'First Aid Kit', items: ['Kit present', 'Kit complete', 'Kit in date'] },
  { name: 'Eye Wash', items: ['Eye wash present', 'Eye wash in date'] },
  { name: 'PPE - Hi-Vis Jacket, Hard Hat, Chemical Suit, Visor and Hearing Protection', items: ['Hi-vis present', 'Hard hat present', 'Chemical suit present', 'Visor present', 'Hearing protection present'] },
  { name: 'PPE - Steel Toe Cap Boots and Wellingtons', items: ['Steel toe cap boots', 'Wellingtons present'] },
  { name: 'PPE - Eye Protection - Goggles and Glasses', items: ['Goggles present', 'Safety glasses present'] },
  { name: 'PPE - Protective Gloves', items: ['Protective gloves present', 'Gloves in good condition'] },
  { name: 'PPE - Respirator Filters', items: ['Respirator present', 'Filters in date'] },
  { name: 'PPE - Diphoterine Spray', items: ['Diphoterine spray present', 'Spray in date'] },
  { name: 'Equipment - Hazard Warning Triangles', items: ['Triangles present', 'Triangles in good condition'] },
  { name: 'Equipment - Wheel Chocks', items: ['Wheel chocks present', 'Chocks in good condition'] },
  { name: 'Bodywork and Number Plate', items: ['Bodywork condition', 'Number plate legible', 'Lights working'] },
  { name: 'Batteries', items: ['Battery condition', 'Battery terminals', 'Battery secure'] },
  { name: 'Fuel Tank and Adblue', items: ['Fuel level', 'Adblue level', 'No leaks'] },
  { name: 'Exhaust System', items: ['Exhaust condition', 'No excessive smoke', 'Exhaust secure'] },
  { name: 'Electrical Line Connectors', items: ['Connectors secure', 'No damage', 'Connections clean'] },
  { name: 'Electrical Lines', items: ['Lines in good condition', 'No chafing', 'Lines secure'] },
  { name: 'Air Lines', items: ['Air line / connector damaged', 'Air line / connector leaking', 'Missing'] },
  { name: 'Fire Extinguisher', items: ['Extinguisher present', 'Extinguisher charged', 'Extinguisher in date'] },
  { name: 'Fire Extinguisher Combination', items: ['Combination extinguisher present', 'In date', 'Charged'] },
  { name: 'Shovel, Bucket, Drain and Spill kit', items: ['Shovel present', 'Bucket present', 'Drain kit present', 'Spill kit present'] },
  { name: 'Spill Kit', items: ['Spill kit complete', 'Spill kit in date'] },
  { name: 'Discharge Equipment - Air Compressor', items: ['Air compressor present', 'Compressor working'] },
  { name: 'Discharge Equipment - Pressure Line', items: ['Pressure line present', 'No leaks', 'Pressure correct'] },
];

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

const CheckAccordion: React.FC<{ category: { name: string; items: string[] }; checkItems: Record<string, string> }> = ({ category, checkItems }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-zinc-100 last:border-0">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-emerald-50/30 transition-all text-left">
        <div className="flex items-center gap-3">
          <CheckCircle2 size={15} className="text-emerald-500 flex-shrink-0" />
          <span className="text-[13px] font-normal text-emerald-700">{category.name}</span>
        </div>
        {open ? <ChevronUp size={15} className="text-zinc-400 flex-shrink-0" /> : <ChevronDown size={15} className="text-zinc-400 flex-shrink-0" />}
      </button>
      {open && (
        <div className="px-5 pb-3 flex flex-col gap-2">
          {category.items.map((item, i) => {
            const result = checkItems[item] || 'No defect';
            const hasDef = result.toLowerCase().includes('defect') && !result.toLowerCase().includes('no defect');
            return (
              <div key={i} className={`flex items-center justify-between rounded-lg px-4 py-2.5 ${hasDef ? 'bg-rose-600' : 'bg-emerald-600'}`}>
                <span className="text-[12px] font-normal text-white">{item}</span>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={12} className="text-white/80" />
                  <span className="text-[11px] font-normal text-white/90">{result}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const VehicleCheckDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [checkData, setCheckData] = useState<any>(null);
  const [isExporting, setIsExporting] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const data = await api.get(`/checks/${id}`).catch(() => null);
      if (data) {
        // Try to enrich with vehicle data from the vehicles collection
        try {
          const vData = await api.get('/vehicles').catch(() => null);
          if (vData) {
            const vehicle = vData.find((v: any) => v.registrationNumber === data.registration);
            if (vehicle) data.vehicleData = vehicle;
          }
        } catch { /* silent */ }
        setCheckData(data);
      }
    } catch (err) {
      console.error('Failed to fetch check data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);


  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 14;
      const colMid = pageW / 2 + 2;
      let y = 10;
      let pageNum = 1;

      const addPageIfNeeded = (needed = 10) => {
        if (y + needed > pageH - 10) {
          doc.addPage();
          pageNum++;
          y = 15;
          drawPageHeader();
        }
      };

      const drawPageHeader = () => {
        const now = new Date().toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', day: '2-digit', month: 'short', year: 'numeric' });
        doc.setFontSize(8);
        doc.setTextColor(80, 80, 80);
        doc.setFont('helvetica', 'normal');
        doc.text(now, margin, 8);
        doc.text('Prolius', pageW / 2, 8, { align: 'center' });
        doc.text(`Page ${pageNum}`, pageW - margin, 8, { align: 'right' });
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, 10, pageW - margin, 10);
      };

      // Page 1 header
      drawPageHeader();
      y = 18;

      // Title
      doc.setFontSize(16);
      doc.setTextColor(30, 30, 30);
      doc.setFont('helvetica', 'normal');
      doc.text('Vehicle Check Details', margin + 8, y + 6);
      y += 16;

      // ── Two-column section: Vehicle Summary | Vehicle Check Data ──
      const sectionHeaderH = 7;
      const rowH = 7;
      const leftW = colMid - margin - 4;
      const rightW = pageW - colMid - margin;

      const drawSectionHeader = (title: string, x: number, w: number, yPos: number) => {
        doc.setFontSize(10);
        doc.setTextColor(30, 30, 30);
        doc.setFont('helvetica', 'normal');
        doc.text(title, x, yPos);
      };

      const drawRow = (label: string, value: string, x: number, w: number, yPos: number, shade: boolean, isColored = false, color = [0, 128, 0]) => {
        if (shade) {
          doc.setFillColor(245, 245, 245);
          doc.rect(x, yPos - 4.5, w, rowH, 'F');
        }
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(80, 80, 80);
        doc.text(label + ':', x + 1, yPos);
        if (isColored) {
          doc.setTextColor(color[0], color[1], color[2]);
        } else {
          doc.setTextColor(30, 30, 30);
        }
        doc.text(String(value || '—'), x + w * 0.45, yPos);
        doc.setTextColor(30, 30, 30);
      };

      // Section headers
      drawSectionHeader('Vehicle Summary', margin, leftW, y);
      drawSectionHeader('Vehicle Check Data', colMid, rightW, y);
      y += 4;

      const summaryData: [string, string, boolean, boolean, number[]][] = [
        ['Registration', checkData?.registration || '—', false, true, [70, 130, 180]],
        ['Date added to fleet', checkData?.vehicleData?.dateAddedToFleet ? new Date(checkData.vehicleData.dateAddedToFleet).toLocaleDateString('en-GB') : '—', true, false, []],
        ['Category', checkData?.vehicleData?.type || '—', false, false, []],
        ['Sub category', checkData?.subCategory || 'None', true, false, []],
        ['Type', checkData?.vehicleData?.type || checkData?.type || '—', false, false, []],
        ['Manufacturer', checkData?.vehicleData?.make || '—', true, false, []],
        ['Model', checkData?.vehicleData?.model || '—', false, false, []],
        ['Odometer', checkData?.odometer || '—', true, false, []],
        ['Vehicle status', checkData?.vehicleStatus || '—', false, true, [34, 139, 34]],
        ['Result', checkData?.result || '—', true, true, [34, 139, 34]],
      ];

      const checkDataRows: [string, string, boolean, boolean, number[]][] = [
        ['Created by', checkData?.createdBy || '—', false, false, []],
        ['Created date', checkData?.createdAt ? new Date(checkData.createdAt).toLocaleString('en-GB') : '—', true, false, []],
        ['Last modified by', checkData?.lastModifiedBy || checkData?.createdBy || '—', false, false, []],
        ['Last modified date', checkData?.updatedAt ? new Date(checkData.updatedAt).toLocaleString('en-GB') : '—', true, false, []],
        ['Check', checkData?.checkType || '—', false, false, []],
        ['Check duration', checkData?.checkDuration || '—', true, false, []],
        ['Trailer attached', checkData?.trailerAttached || 'No', false, false, []],
        ['Trailer ID', checkData?.trailerId || 'Not applicable', true, false, []],
      ];

      const maxRows = Math.max(summaryData.length, checkDataRows.length);
      for (let i = 0; i < maxRows; i++) {
        addPageIfNeeded(rowH);
        if (summaryData[i]) {
          const [lbl, val, shade, colored, color] = summaryData[i];
          drawRow(lbl, val, margin, leftW, y, shade, colored, color as number[]);
        }
        if (checkDataRows[i]) {
          const [lbl, val, shade, colored, color] = checkDataRows[i];
          drawRow(lbl, val, colMid, rightW, y, shade, colored, color as number[]);
        }
        y += rowH;
      }

      y += 6;
      addPageIfNeeded(12);

      // Return Location
      const lat = checkData?.lat || checkData?.location?.lat;
      const lng = checkData?.lng || checkData?.location?.lng;
      doc.setFontSize(11);
      doc.setTextColor(30, 30, 30);
      doc.setFont('helvetica', 'normal');
      const locText = lat ? `Return Location ( ${Number(lat).toFixed(7)}; ${Number(lng).toFixed(7)} )` : 'Return Location ( Not available )';
      doc.text(locText, margin, y);
      doc.setDrawColor(180, 180, 180);
      doc.line(margin, y + 2, pageW - margin, y + 2);
      y += 12;

      // ── Check Items ──
      CHECK_CATEGORIES.forEach(cat => {
        addPageIfNeeded(14);
        // Category header
        doc.setFontSize(11);
        doc.setTextColor(30, 30, 30);
        doc.setFont('helvetica', 'normal');
        doc.text(cat.name, margin, y);
        doc.setDrawColor(180, 180, 180);
        doc.line(margin, y + 1.5, pageW - margin, y + 1.5);
        y += 8;

        cat.items.forEach((item, idx) => {
          addPageIfNeeded(8);
          const result = checkItems[item] || 'No defect';
          const hasDef = result.toLowerCase().includes('defect') && !result.toLowerCase().includes('no defect');
          // Green row
          doc.setFillColor(hasDef ? 180 : 34, hasDef ? 30 : 139, hasDef ? 30 : 34);
          doc.rect(margin, y - 4.5, pageW - margin * 2, 7, 'F');
          doc.setFontSize(8);
          doc.setTextColor(255, 255, 255);
          doc.setFont('helvetica', 'normal');
          doc.text(item, margin + 2, y);
          doc.text('No defect' === result ? 'No defect' : result, pageW - margin - 2, y, { align: 'right' });
          y += 8;
        });
        y += 2;
      });

      // Footer note
      addPageIfNeeded(8);
      doc.setFontSize(7);
      doc.setTextColor(150, 150, 150);
      doc.setFont('helvetica', 'italic');
      doc.text('*Capture of image mandatory via the App', margin, y);

      const pdfBlob = doc.output('blob');
      const pdfUrl = URL.createObjectURL(new Blob([pdfBlob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.setAttribute('href', pdfUrl);
      link.setAttribute('download', `Vehicle-Check-${id}.pdf`);
      link.style.display = 'none';
      document.body.appendChild(link);
      link.dispatchEvent(new MouseEvent('click', { bubbles: false, cancelable: true, view: window }));
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(pdfUrl), 5000);
    } catch (err) {
      console.error('PDF failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <Loader2 size={28} className="animate-spin text-indigo-400" />
      </div>
    );
  }

  const lat = Number(checkData?.lat ?? checkData?.location?.lat);
  const lng = Number(checkData?.lng ?? checkData?.location?.lng);
  const hasLocation = !!(checkData?.lat || checkData?.location?.lat);
  const fallbackQuery = checkData?.location?.address || checkData?.returnLocation || checkData?.registration || '';
  const mapEmbedUrl = buildGoogleEmbedUrl({
    lat: Number.isFinite(lat) ? lat : undefined,
    lng: Number.isFinite(lng) ? lng : undefined,
    query: fallbackQuery,
  });
  const mapOpenUrl = buildGoogleOpenUrl({
    lat: Number.isFinite(lat) ? lat : undefined,
    lng: Number.isFinite(lng) ? lng : undefined,
    query: fallbackQuery,
  });

  // Helper: resolve a value from check doc first, then vehicleData, then empty string
  const resolve = (...candidates: any[]) => {
    for (const c of candidates) {
      if (c !== null && c !== undefined && String(c).trim() !== '' && String(c).trim() !== '—') return c;
    }
    return '';
  };

  const fmtDate = (v: any) => {
    if (!v) return '';
    try { const d = new Date(v); return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB'); } catch { return ''; }
  };

  const summaryRows = [
    { label: 'Registration',       value: resolve(checkData?.registration), highlight: true },
    { label: 'Date added to fleet',value: fmtDate(resolve(checkData?.dateAddedToFleet, checkData?.vehicleData?.dateAddedToFleet)) },
    { label: 'Type',               value: resolve(checkData?.type, checkData?.vehicleData?.type) },
    { label: 'Category',           value: resolve(checkData?.category, checkData?.vehicleData?.type) },
    { label: 'Sub category',       value: resolve(checkData?.subCategory) },
    { label: 'Manufacturer',       value: resolve(checkData?.manufacturer, checkData?.vehicleData?.make) },
    { label: 'Model',              value: resolve(checkData?.model, checkData?.vehicleData?.model) },
    { label: 'Odometer',           value: resolve(checkData?.odometer) },
    { label: 'Vehicle status',     value: resolve(checkData?.vehicleStatus), isStatus: true },
    { label: 'Result',             value: resolve(checkData?.result), isStatus: true },
  ];

  const checkRows = [
    { label: 'Created by',         value: resolve(checkData?.createdBy) },
    { label: 'Created date',       value: fmtDate(resolve(checkData?.createdAt)) || resolve(checkData?.createdDate) },
    { label: 'Last modified by',   value: resolve(checkData?.lastModifiedBy, checkData?.createdBy) },
    { label: 'Last modified date', value: fmtDate(resolve(checkData?.updatedAt)) || resolve(checkData?.lastModifiedDate) },
    { label: 'Check',              value: resolve(checkData?.checkType) },
    { label: 'Check duration',     value: resolve(checkData?.checkDuration) },
    { label: 'Trailer attached',   value: resolve(checkData?.trailerAttached) || 'No' },
    { label: 'Trailer ID',         value: resolve(checkData?.trailerId) },
    { label: 'Trailer asset number', value: resolve(checkData?.trailerAssetNumber) },
  ];

  const checkItems: Record<string, string> = checkData?.checkItems || {};

  const Row = ({ label, value, highlight, isStatus }: any) => {
    // Don't render rows with no value at all
    if (value === null || value === undefined || String(value).trim() === '') return null;
    return (
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-50 last:border-0 hover:bg-indigo-50/20 transition-all">
      <span className="text-[12px] font-normal text-slate-800">{label}</span>
        <span className={`text-[11px] font-normal text-right max-w-[55%] ${
          highlight ? 'text-indigo-600' :
          isStatus && (String(value).toLowerCase().includes('roadworthy') || String(value).toLowerCase().includes('pass')) ? 'text-emerald-600' :
          isStatus && (String(value).toLowerCase().includes('vor') || String(value).toLowerCase().includes('fail')) ? 'text-rose-600' :
          'text-slate-600'
        }`}>{value}</span>
      </div>
    );
  };

  const inputCls = "w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-[12px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all";

  return (
    <div className="flex-1 flex flex-col gap-3 w-full font-sans">

      {/* Toolbar */}
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-zinc-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500 transition-all">
            <ArrowLeft size={16} />
          </button>
          <p className="text-[11px] font-normal text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
            <span onClick={() => navigate('/')} className="cursor-pointer hover:text-indigo-500 transition-colors">Home</span>
            <span className="text-zinc-300">›</span>
            <span onClick={() => navigate('/checks')} className="cursor-pointer hover:text-indigo-500 transition-colors">Vehicle Checks</span>
            <span className="text-zinc-300">›</span>
            <span className="text-zinc-600 font-semibold">Details</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(`/checks/${id}/edit`)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 text-slate-700 text-[11px] font-normal uppercase tracking-widest rounded-lg hover:bg-zinc-50 transition-all">
            <Edit size={13} className="text-indigo-500" /> Edit vehicle check
          </button>
          <button onClick={handleExportPDF} disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[11px] font-normal uppercase tracking-widest rounded-lg hover:opacity-90 transition-all disabled:opacity-60 shadow-sm shadow-indigo-200">
            {isExporting ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
            Export vehicle check
          </button>
        </div>
      </div>

      {/* Summary cards — single row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Registration',   value: resolve(checkData?.registration),   color: 'from-indigo-500 to-indigo-600' },
          { label: 'Vehicle Status', value: resolve(checkData?.vehicleStatus),   color: 'from-emerald-500 to-emerald-600' },
          { label: 'Check Type',     value: resolve(checkData?.checkType),       color: 'from-amber-500 to-orange-500' },
          { label: 'Result',         value: resolve(checkData?.result)?.split(' ').slice(0, 2).join(' '), color: 'from-violet-500 to-purple-600' },
        ].map((card, i) => (
          <div key={i} className={`bg-gradient-to-br ${card.color} rounded-xl px-4 py-3 text-white shadow-md`}>
            <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-1">{card.label}</p>
            <p className="text-[15px] font-normal text-white leading-tight">{card.value || '—'}</p>
          </div>
        ))}
      </div>

      {/* Two-column data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-zinc-100 bg-gradient-to-r from-indigo-50 to-violet-50">
            <h2 className="text-[12px] font-normal text-indigo-700 uppercase tracking-widest">Vehicle Summary</h2>
          </div>
          {summaryRows.map((r, i) => <Row key={i} {...r} />)}
        </div>
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-zinc-100 bg-gradient-to-r from-emerald-50 to-teal-50">
            <h2 className="text-[12px] font-normal text-emerald-700 uppercase tracking-widest">Vehicle Check Data</h2>
          </div>
          {checkRows.map((r, i) => <Row key={i} {...r} />)}
        </div>
      </div>

      {/* Map */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-zinc-100 bg-gradient-to-r from-blue-50 to-cyan-50 flex items-center gap-2">
          <MapPin size={14} className="text-blue-500" />
          <h2 className="text-[12px] font-normal text-blue-700 uppercase tracking-widest">Vehicle Return Location</h2>
          {hasLocation && Number.isFinite(lat) && Number.isFinite(lng) && (
            <span className="ml-auto text-[10px] font-normal text-blue-400">{lat.toFixed(4)}, {lng.toFixed(4)}</span>
          )}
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
              title="Vehicle Return Location"
              src={mapEmbedUrl}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-[12px] text-slate-400 uppercase tracking-widest">
              Location not available
            </div>
          )}
        </div>
      </div>

      {/* Check Items Accordion */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-zinc-100 bg-gradient-to-r from-emerald-50 to-green-50">
          <h2 className="text-[12px] font-normal text-emerald-700 uppercase tracking-widest">Check Items</h2>
        </div>
        {CHECK_CATEGORIES.map((cat, i) => (
          <CheckAccordion key={i} category={cat} checkItems={checkItems} />
        ))}
        <p className="px-5 py-3 text-[10px] font-normal text-zinc-400 italic">*Capture of image mandatory via the App</p>
      </div>{/* end pdfRef */}
    </div>
  );
};

export default VehicleCheckDetails;
