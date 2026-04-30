import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default marker icons (broken in bundlers)
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Sub-component: re-centres map when lat/lng change
const RecenterMap: React.FC<{ lat: number; lng: number }> = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => { map.setView([lat, lng]); }, [lat, lng, map]);
  return null;
};

export interface DynamicMapProps {
  /** Latitude from MongoDB */
  lat?: number | null;
  /** Longitude from MongoDB */
  lng?: number | null;
  /** Height of the map container (Tailwind class or inline style) */
  height?: string;
  /** Popup title shown on marker click */
  title?: string;
  /** Popup subtitle (e.g. registration, asset number) */
  subtitle?: string;
  /** Extra popup line (e.g. status) */
  statusText?: string;
  /** Tailwind colour class for status text */
  statusColor?: string;
  /** Default UK centre when no coordinates available */
  defaultLat?: number;
  defaultLng?: number;
}

/**
 * DynamicMap — reusable Leaflet map component.
 * Shows a real OpenStreetMap tile layer.
 * Drops a marker at (lat, lng) with a popup when coordinates are available.
 * Falls back to a UK-centred overview when no coordinates are stored.
 */
const DynamicMap: React.FC<DynamicMapProps> = ({
  lat,
  lng,
  height = 'h-[280px]',
  title,
  subtitle,
  statusText,
  statusColor = 'text-slate-600',
  defaultLat = 53.5,
  defaultLng = -2.0,
}) => {
  const hasLocation = typeof lat === 'number' && typeof lng === 'number' &&
    !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;

  const centerLat = hasLocation ? lat! : defaultLat;
  const centerLng = hasLocation ? lng! : defaultLng;
  const zoom      = hasLocation ? 13 : 6;

  return (
    <div className={height}>
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={zoom}
        scrollWheelZoom={false}
        className="h-full w-full z-0"
      >
        <RecenterMap lat={centerLat} lng={centerLng} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {hasLocation && (
          <Marker position={[lat!, lng!]}>
            <Popup>
              <div className="text-[12px] min-w-[120px]">
                {title    && <p className="font-semibold text-slate-800 mb-0.5">{title}</p>}
                {subtitle && <p className="text-zinc-500 mb-0.5">{subtitle}</p>}
                {statusText && <p className={statusColor}>{statusText}</p>}
                <p className="text-zinc-400 text-[10px] mt-1">
                  {lat!.toFixed(6)}, {lng!.toFixed(6)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

export default DynamicMap;
