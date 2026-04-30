import React from 'react';
import { Row, Sec } from './Shared';
import { VehicleImagePanel } from './VehicleImagePanel';

export const ProfileTab = ({ vehicle }: { vehicle: any }) => {
  return (
    <div className="flex gap-5 animate-in fade-in duration-300">
      <div className="flex-1 min-w-0 flex flex-col gap-4">
        <Sec title="Technical Specifications">
          <Row label="Odometer Setting" value={vehicle.odometerSetting} idx={0} />
          <Row label="Description" value={vehicle.description} idx={1} />
          <Row label="Body Builder" value={vehicle.bodyBuilder} idx={2} />
          <Row label="Engine Type" value={vehicle.engineType} idx={3} />
          <Row label="Transmission" value={vehicle.transmissionType} idx={4} />
          <Row label="Fuel Type" value={vehicle.fuelType} idx={5} />
          <Row label="EXT Colour" value={vehicle.exteriorColour} idx={6} />
          <Row label="INT Colour" value={vehicle.interiorColour} idx={7} />
          <Row label="MPG" value={vehicle.mpg} idx={8} />
          <Row label="CO2 Emissions" value={vehicle.co2Emissions} idx={9} />
        </Sec>
        <Sec title="Weight & Dimensions">
          <Row label="Gross Vehicle Weight" value={vehicle.grossVehicleWeight} idx={0} />
          <Row label="Kerb Weight" value={vehicle.kerbWeight} idx={1} />
          <Row label="Payload" value={vehicle.payload} idx={2} />
          <Row label="Dimensions" value={vehicle.dimensions} idx={3} />
        </Sec>
        <Sec title="Tyre & Oil Specs">
          <Row label="Tyre Size (Drive)" value={vehicle.tyreSizeDrive} idx={0} />
          <Row label="Tyre Size (Steer)" value={vehicle.tyreSizeSteer} idx={1} />
          <Row label="Tyre Pressure (Drive)" value={vehicle.tyrePressureDrive} idx={2} />
          <Row label="Tyre Pressure (Steer)" value={vehicle.tyrePressureSteer} idx={3} />
          <Row label="Nut Size" value={vehicle.nutSize} idx={4} />
          <Row label="Re-Torque" value={vehicle.reTorque} idx={5} />
          <Row label="Oil Grade" value={vehicle.oilGrade} idx={6} />
          <Row label="Tank Capacity" value={vehicle.tankCapacity} idx={7} />
        </Sec>
      </div>
      <VehicleImagePanel vehicle={vehicle} />
    </div>
  );
};
