import React from 'react';

const ImageBox = ({ src, label }: { src?: string; label: string }) => (
  <div className="flex flex-col gap-1">
    {src ? (
      <img src={src} alt={label} className="w-full h-32 object-cover rounded-lg border border-zinc-200" />
    ) : (
      <div className="w-full h-32 bg-slate-100 rounded-lg border border-zinc-200 flex items-center justify-center">
        <span className="text-[11px] text-zinc-400">No image uploaded</span>
      </div>
    )}
    <p className="text-[11px] text-center text-slate-500 font-normal">{label}</p>
  </div>
);

export const VehicleImagePanel = ({ vehicle }: { vehicle: any }) => (
  <div className="w-[220px] shrink-0 flex flex-col gap-3 self-start">
    {/* Registration plate */}
    <div className="bg-yellow-400 border-4 border-yellow-500 rounded-lg px-3 py-2.5 text-center shadow-md">
      <span className="text-[18px] font-black tracking-widest text-black font-mono uppercase">
        {vehicle.registrationNumber || ''}
      </span>
    </div>

    {/* Images */}
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50">
        <p className="text-[13px] font-normal text-slate-600">Vehicle Images</p>
      </div>
      <div className="p-3 flex flex-col gap-3">
        <ImageBox src={vehicle.frontViewImage} label="Front view" />
        <ImageBox src={vehicle.backViewImage}  label="Back view" />
        <ImageBox src={vehicle.leftViewImage}  label="Left view" />
        <ImageBox src={vehicle.rightViewImage} label="Right view" />
      </div>
    </div>
  </div>
);
