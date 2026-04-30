import React from 'react';
import { Row, df, dm } from './Shared';
import { VehicleImagePanel } from './VehicleImagePanel';

const DoubleRow = ({ label1, val1, label2, val2, idx }: any) => {
  const isEven = idx % 2 === 0;
  return (
    <div className={`flex items-center border-b border-blue-50/50 last:border-0 hover:bg-indigo-50/40 transition-all ${isEven ? 'bg-indigo-50/10' : 'bg-white'}`}>
      <span className="w-[280px] shrink-0 px-5 py-2.5 text-[12px] font-medium text-slate-500 tracking-widest border-r border-blue-50 whitespace-nowrap">{label1}:</span>
      <span className="w-[280px] shrink-0 px-5 py-2.5 text-[12px] font-bold text-slate-800 border-r border-blue-50">{val1 ? `£${val1}` : ''}</span>
      
      <span className="w-[140px] shrink-0 px-5 py-2.5 text-[12px] font-medium text-slate-500 tracking-widest border-r border-blue-50 whitespace-nowrap">{label2}:</span>
      <span className="flex-1 px-5 py-2.5 text-[12px] font-bold text-slate-800">{val2 || ''}</span>
    </div>
  );
};

export const AdministrationTab = ({ vehicle }: { vehicle: any }) => {
  return (
    <div className="flex gap-5 animate-in fade-in duration-300">
      <div className="flex-1 min-w-0 flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <Row label="Nominated driver" value={vehicle.nominatedDriverName} idx={0} />
        <Row label="Responsible officer" value={vehicle.responsibleOfficer} idx={1} />
        <Row label="Private use during current tax year" value={vehicle.privateUseThisYear ? `${vehicle.privateUseThisYear} days` : '0 days'} idx={2} />
        <Row label="Registration date" value={df(vehicle.registrationDate)} idx={3} />
        <Row label="Delivery date" value={df(vehicle.deliveryDate)} idx={4} />
        <Row label="First use inspection date" value={df(vehicle.firstUseInspectionDate)} idx={5} />
        <Row label="First odometer reading" value={vehicle.firstOdometerReading} idx={6} />
        <Row label="P11D list price or benefit charge" value={dm(vehicle.p11dPrice)} idx={7} />
        <Row label="Operator licence" value={vehicle.operatorLicence} idx={8} />
        <Row label="VIN number" value={vehicle.vinNumber} idx={9} />
        <Row label="Chassis number" value={vehicle.chassisNumber} idx={10} />
        <Row label="RDE compliant" value={vehicle.rdeCompliant} idx={11} />
        <Row label="Conversion" value={vehicle.conversion} idx={12} />
        <Row label="Exterior colour" value={vehicle.exteriorColour} idx={13} />
        <Row label="Interior colour/trim" value={vehicle.interiorColour} idx={14} />
        <Row label="Contract ID" value={vehicle.contractId} idx={15} />
        <Row label="Vehicle division" value={vehicle.division} idx={16} />
        <Row label="Vehicle region" value={vehicle.region} idx={17} />
        <Row label="Vehicle location" value={vehicle.location} idx={18} />
        <Row label="Entity" value={vehicle.entity} idx={19} />
        <Row label="Cost centre" value={vehicle.costCentre} idx={20} />
        <Row label="IFRS-16 applicable" value={vehicle.ifrs16Applicable || 'No'} idx={21} />
        <Row label="Payment schedule (months)" value={vehicle.paymentScheduleMonths} idx={22} />
        <Row label="Advanced charge" value={dm(vehicle.advancedCharge)} idx={23} />
        <Row label="Contract start date" value={df(vehicle.contractStartDate)} idx={24} />
        <Row label="Contract end date" value={df(vehicle.contractEndDate)} idx={25} />
        <Row label="Original end date" value={df(vehicle.contractOriginalEndDate)} idx={26} />
        <Row label="Contract length (months)" value={vehicle.contractLengthMonths} idx={27} />
        <Row label="Extended length (months)" value={vehicle.extendedLengthMonths} idx={28} />
        <Row label="Residual value" value={dm(vehicle.residualValue)} idx={29} />
        <Row label="Demobilisation charge" value={dm(vehicle.demobilisationCharge)} idx={30} />
        <Row label="Contract mileage (total)" value={vehicle.contractMileageTotal} idx={31} />
        <Row label="Contract mileage (per annum)" value={vehicle.contractMileagePerAnnum} idx={32} />
        <Row label="Contract mileage (end of contract)" value={vehicle.contractMileageEndOfContract} idx={33} />
        <Row label="Excess cost per mile/km" value={dm(vehicle.excessCostPerMile)} idx={34} />
        <Row label="Added to insurance" value={vehicle.roadFeeAddedToInsurance} idx={35} />
        <Row label="Breakdown cover" value={vehicle.breakdownCover} idx={36} />
        <Row label="Congestion charge" value={vehicle.congestionCharge} idx={37} />
        <Row label="Dart charge" value={vehicle.dartCharge} idx={38} />
        <Row label="Gatwick airport" value={vehicle.gatwickAirport} idx={39} />
        <Row label="Heathrow airport" value={vehicle.heathrowAirport} idx={40} />
        <Row label="Livery" value={vehicle.livery} idx={41} />
        <Row label="Luton airport" value={vehicle.lutonAirport} idx={42} />
        <Row label="Merseyside tunnel" value={vehicle.merseysideTunnel} idx={43} />
        <Row label="MID" value={vehicle.midRoadFee} idx={44} />
        <Row label="R&M" value={vehicle.rmFee} idx={45} />
        <Row label="Stansted airport" value={vehicle.stanstedAirport} idx={46} />
        <Row label="Tyne tunnel" value={vehicle.tyneTunnel} idx={47} />
        <DoubleRow label1="List price" val1={vehicle.listPrice} label2="Note" val2={vehicle.listPriceNote} idx={48} />
        <DoubleRow label1="Manufacturer options" val1={vehicle.manufacturerOptionsPrice} label2="Note" val2={vehicle.manufacturerOptionsNote} idx={49} />
        <DoubleRow label1="Dealer options" val1={vehicle.dealerOptionsPrice} label2="Note" val2={vehicle.dealerOptionsNote} idx={50} />
        <DoubleRow label1="3rd party & custom options" val1={vehicle.customOptionsPrice} label2="Note" val2={vehicle.customOptionsNote} idx={51} />
        <Row label="Notes" value={vehicle.notes} idx={52} />
      </div>
      <VehicleImagePanel vehicle={vehicle} />
    </div>
  );
};
