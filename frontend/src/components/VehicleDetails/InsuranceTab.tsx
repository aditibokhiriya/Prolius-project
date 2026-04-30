import React from 'react';
import { Row, Sec, dm, df } from './Shared';
import { VehicleImagePanel } from './VehicleImagePanel';

export const InsuranceTab = ({ vehicle }: { vehicle: any }) => {
  return (
    <div className="flex gap-5 animate-in fade-in duration-300">
      <div className="flex-1 min-w-0 flex flex-col gap-4">
        <Sec title="MID Insurance Information">
          <Row label="MID Insurance Number" value={vehicle.midInsuranceNumber} idx={0} />
          <Row label="MID Category" value={vehicle.midCategory} idx={1} />
          <Row label="Insurance Excess" value={dm(vehicle.insuranceExcess)} idx={2} />
          <Row label="MID Removed Date" value={df(vehicle.midRemovedDate)} idx={3} />
        </Sec>
        <Sec title="Specified Road Fees & Cover">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-1">
            <Row label="Dart Charge" value={vehicle.dartCharge} idx={0} />
            <Row label="Gatwick Airport" value={vehicle.gatwickAirport} idx={1} />
            <Row label="Heathrow Airport" value={vehicle.heathrowAirport} idx={2} />
            <Row label="Congestion Charge" value={vehicle.congestionCharge} idx={3} />
            <Row label="Stansted Airport" value={vehicle.stanstedAirport} idx={4} />
            <Row label="Merseyside Tunnel" value={vehicle.merseysideTunnel} idx={5} />
            <Row label="Luton Airport" value={vehicle.lutonAirport} idx={6} />
            <Row label="Livery" value={vehicle.livery} idx={7} />
            <Row label="Breakdown Cover" value={vehicle.breakdownCover} idx={8} />
            <Row label="MID Road Fee" value={vehicle.midRoadFee} idx={9} />
            <Row label="R&M Fee" value={vehicle.rmFee} idx={10} />
            <Row label="Insurance Road Fee" value={vehicle.roadFeeAddedToInsurance} idx={11} />
          </div>
        </Sec>
      </div>
      <VehicleImagePanel vehicle={vehicle} />
    </div>
  );
};
