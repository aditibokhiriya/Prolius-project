import React from 'react';
import { Row, Sec, df, SBadge } from './Shared';
import { VehicleImagePanel } from './VehicleImagePanel';

export const SummaryTab = ({ vehicle }: { vehicle: any }) => {
  return (
    <div className="flex gap-5 animate-in fade-in duration-300">
      {/* Left — data rows */}
      <div className="flex-1 min-w-0">
        <Sec title="">
          <Row label="Secondary ID" value={vehicle.secondaryId} idx={0} />
          <Row label="Date added to fleet" value={df(vehicle.dateAddedToFleet)} idx={1} />
          <Row label="Type" value={vehicle.type} idx={2} />
          <Row label="Category" value={vehicle.category} idx={3} />
          <Row label="Sub category" value={vehicle.subCategory} idx={4} />
          <Row label="Manufacturer" value={vehicle.make} idx={5} />
          <Row label="Model" value={vehicle.model} idx={6} />
          <Row label="Transmission type" value={vehicle.transmissionType} idx={7} />
          <Row label="Fuel type" value={vehicle.fuelType} idx={8} />
          <Row label="Electric range" value={vehicle.electricRange} idx={9} />
          <Row label="Odometer" value={vehicle.mileage ? `${vehicle.mileage.toLocaleString()} ${vehicle.odometerSetting || 'Km'}` : '-'} idx={10} />
          <div className={`flex items-center border-b border-slate-100 bg-slate-50/50`}>
            <span className="w-[260px] shrink-0 px-5 py-3 text-[13px] font-normal text-slate-500 border-r border-slate-100 whitespace-nowrap">Vehicle status:</span>
            <span className="flex-1 px-5 py-3 text-[13px]"><SBadge value={vehicle.status || vehicle.vehicleStatus} /></span>
          </div>
          <Row label="Usage" value={vehicle.usageOverride || vehicle.usage} idx={12} />
          <Row label="Ownership status" value={vehicle.ownershipStatus} idx={13} />
          <Row label="Supplier" value={vehicle.supplier} idx={14} />
          <Row label="Contract type" value={vehicle.contractType} idx={15} />
          <Row label="Telematics" value={vehicle.telematics || 'No'} idx={16} />
          <Row label="Pool vehicle" value={vehicle.poolVehicle || 'No'} idx={17} />
          <Row label="Fuel card issued" value={vehicle.fuelCardIssued || 'No'} idx={18} />
          <Row label="Fuel fob issued" value={vehicle.fuelFobIssued || 'No'} idx={19} />
          <Row label="Spare vehicle key" value={vehicle.spareVehicleKey} idx={20} />
          <Row label="Spare deadlock key" value={vehicle.spareDeadlockKey} idx={21} />
          <Row label="Created by" value={vehicle.owner?.username || vehicle.owner?.name || 'System'} idx={22} color="text-indigo-600 underline cursor-pointer" />
          <Row label="Created date" value={vehicle.createdAt ? new Date(vehicle.createdAt).toLocaleString('en-GB') : ''} idx={23} />
          <Row label="Last modified by" value={vehicle.modifiedBy || vehicle.owner?.username || 'System'} idx={24} color="text-indigo-600 underline cursor-pointer" />
          <Row label="Last modified date" value={vehicle.updatedAt ? new Date(vehicle.updatedAt).toLocaleString('en-GB') : ''} idx={25} />
          <Row label="Collection date" value={df(vehicle.collectionDate)} idx={26} />
        </Sec>
      </div>

      {/* Right — registration plate + vehicle images */}
      <VehicleImagePanel vehicle={vehicle} />
    </div>
  );
};
