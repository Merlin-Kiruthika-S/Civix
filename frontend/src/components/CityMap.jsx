import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';

// Custom Map Marker Icons using Leaflet divIcon
const createCustomMarkerIcon = (priority = "Standard") => {
  let color = "#38bdf8"; // sky blue standard
  let ringClass = "border-sky-400 bg-sky-500/30";

  if (priority.toLowerCase() === "emergency") {
    color = "#f43f5e"; // rose emergency
    ringClass = "border-rose-500 bg-rose-500/40 animate-ping";
  } else if (priority.toLowerCase() === "high") {
    color = "#f59e0b"; // amber high
    ringClass = "border-amber-400 bg-amber-500/30";
  }

  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div class="relative flex items-center justify-center w-7 h-7">
        <div class="absolute w-full h-full rounded-full border-2 ${ringClass}"></div>
        <div class="w-4 h-4 rounded-full shadow-lg" style="background-color: ${color};"></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
};

// Dynamic Map Controller to auto-fit bounds or center on active points
function MapViewController({ points, defaultCenter }) {
  const map = useMap();

  useEffect(() => {
    const validPoints = (points || []).filter(p => p && p.latitude && p.longitude);
    if (validPoints.length === 1) {
      map.setView([validPoints[0].latitude, validPoints[0].longitude], 14, { animate: true });
    } else if (validPoints.length > 1) {
      const bounds = L.latLngBounds(validPoints.map(p => [p.latitude, p.longitude]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15, animate: true });
    } else if (defaultCenter) {
      map.setView(defaultCenter, 13, { animate: true });
    }
  }, [points, defaultCenter, map]);

  return null;
}

export default function CityMap({ points = [], center = [10.4500, 77.5200], zoom = 13, height = "400px" }) {
  const mapCenter = points.length > 0 && points[0].latitude ? [points[0].latitude, points[0].longitude] : center;

  return (
    <div style={{ height }} className="w-full rounded-xl overflow-hidden shadow-2xl border border-slate-800 relative z-0">
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <MapViewController points={points} defaultCenter={mapCenter} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {points.map((pt, idx) => {
          if (!pt.latitude || !pt.longitude) return null;
          const markerIcon = createCustomMarkerIcon(pt.priority || "Standard");

          return (
            <Marker
              key={pt.ticket_id || pt.id || idx}
              position={[pt.latitude, pt.longitude]}
              icon={markerIcon}
            >
              <Popup>
                <div className="p-1 min-w-[200px]">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5 mb-1.5">
                    <span className="font-bold text-xs text-sky-400">{pt.ticket_number || `Ticket #${pt.ticket_id || pt.id}`}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      pt.priority === 'Emergency' ? 'bg-rose-950 text-rose-300' :
                      pt.priority === 'High' ? 'bg-amber-950 text-amber-300' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {pt.priority}
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm text-slate-100 mb-1">{pt.issue_type}</h4>
                  <p className="text-xs text-slate-400 mb-1">{pt.location_name}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-300 mt-2">
                    <span>Dept: <strong className="text-slate-200">{pt.department || pt.department_name}</strong></span>
                    <span className="capitalize text-slate-400">Status: <strong className="text-emerald-400">{pt.status}</strong></span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

