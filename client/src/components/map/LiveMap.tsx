import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { divIcon, type LatLngExpression } from 'leaflet';
import type { Report } from '../../types';
import { getFreshness } from '../../utils/freshness';

const markerColors: Record<string, string> = {
  EMERGENCY: '#b42318',
  ACCIDENT: '#d97745',
  TRAFFIC: '#c58a24',
  ROAD_BLOCK: '#a16207',
  FLOOD: '#3287a8',
  FIRE: '#d44942',
  MEDICAL: '#be123c',
  FESTIVAL: '#8b5cf6',
  EVENT: '#2563eb',
  CROWD: '#7c3aed',
  WEATHER: '#0284c7',
  INFRASTRUCTURE: '#64748b',
  SAFETY: '#c2410c',
  OTHER: '#475569',
};

const markerIcons: Record<string, string> = {
  EMERGENCY: '🚨',
  ACCIDENT: '💥',
  TRAFFIC: '🚗',
  ROAD_BLOCK: '🛣️',
  FLOOD: '🌊',
  FIRE: '🔥',
  MEDICAL: '🏥',
  FESTIVAL: '🎉',
  EVENT: '📅',
  CROWD: '👥',
  WEATHER: '🌦️',
  INFRASTRUCTURE: '🏗️',
  SAFETY: '⚠️',
  OTHER: '📍',
};

function MapViewController({ center }: { center: LatLngExpression }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true });
  }, [center, map]);
  return null;
}

function RecenterControl({ center }: { center: LatLngExpression }) {
  const map = useMap();
  return (
    <button
      type="button"
      aria-label="Center map"
      onClick={() => map.setView(center, 13, { animate: true })}
      className="absolute right-4 top-4 z-[1000] grid h-9 w-9 place-items-center rounded-xl border border-white/80 bg-white/95 text-slate-600 shadow-lg hover:text-[#173b35]"
    >
      ⌖
    </button>
  );
}

function DetailPopup({ report, onSelect }: { report: Report; onSelect: (r: Report) => void }) {
  const freshness = getFreshness(report.category, report.updatedAt, report.createdAt, report.expiresAt);
  const evidenceCount = report.evidence?.length ?? report.media?.length ?? 0;

  const isOfficial = report.sourceType === 'OFFICIAL';

  return (
    <div className="min-w-[240px] max-w-[290px] text-slate-800 p-1">
      {/* Source & Lifecycle Header */}
      <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
        <span
          className={`rounded px-1.5 py-0.5 ${
            isOfficial ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {isOfficial ? '✓ Official Source' : '👥 Community Report'}
        </span>
        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">
          {report.lifecycleStage === 'COMMUNITY_CONFIRMED' ? 'Confirmed' : report.lifecycleStage ?? 'Developing'}
        </span>
      </div>

      <div className="mt-2 flex items-start gap-2">
        <span className="text-2xl shrink-0">{markerIcons[report.category] ?? markerIcons.OTHER}</span>
        <div className="min-w-0 flex-1">
          <strong className="block text-sm leading-tight text-slate-900">{report.title}</strong>
          <span className="text-[11px] font-semibold text-slate-500">
            {report.category} · Severity: {report.severity}
          </span>
        </div>
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">{report.description}</p>

      {/* Evidence & Freshness tags */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
        <span className={`rounded px-1.5 py-0.5 ${freshness.badgeBg}`}>{freshness.badgeLabel}</span>
        {evidenceCount > 0 && (
          <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-indigo-700 border border-indigo-200">
            📷 {evidenceCount} evidence file{evidenceCount > 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-1 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
        <span>{report.distance ? `${report.distance.toFixed(1)} km away` : 'Nearby'}</span>
        <span className="text-right">{freshness.updatedAgo}</span>
        <span className="font-bold text-[#286052]">Confidence {Math.round(report.confidenceScore)}%</span>
        <span className="text-right">{report.confirmCount ?? 0} confirmed</span>
      </div>

      <button
        onClick={() => onSelect(report)}
        className="mt-2.5 w-full rounded-lg bg-[#173b35] py-1.5 text-center text-xs font-bold text-white hover:bg-[#286052]"
      >
        View Full Verification & Timeline →
      </button>
    </div>
  );
}

function reportIcon(report: Report) {
  const isOfficial = report.sourceType === 'OFFICIAL';
  const hasEvidence = (report.evidence?.length ?? 0) > 0;
  const isResolved = report.status === 'RESOLVED';

  const baseColor = isResolved ? '#64748b' : markerColors[report.category] ?? markerColors.OTHER;
  const borderStyle = isOfficial ? 'border: 2px solid #2563eb;' : hasEvidence ? 'border: 2px solid #3b82f6;' : '';

  return divIcon({
    className: 'nazarlocal-marker',
    html: `<span style="background:${baseColor}; ${borderStyle}" title="${report.title}">
      ${markerIcons[report.category] ?? markerIcons.OTHER}
    </span>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -19],
  });
}

interface LiveMapProps {
  reports: Report[];
  center: LatLngExpression;
  onSelect: (report: Report) => void;
  routeCoordinates?: [number, number][];
}

export default function LiveMap({ reports, center, onSelect, routeCoordinates }: LiveMapProps) {
  const mapCenter = useMemo(() => center, [center]);

  return (
    <MapContainer center={mapCenter} zoom={13} scrollWheelZoom className="absolute inset-0 z-20">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapViewController center={mapCenter} />
      <RecenterControl center={mapCenter} />

      {/* Route polyline if route corridor is active */}
      {routeCoordinates && routeCoordinates.length >= 2 && (
        <Polyline
          positions={routeCoordinates}
          pathOptions={{ color: '#d97745', weight: 5, dashArray: '8, 8', opacity: 0.85 }}
        />
      )}

      {/* Cluster Group for visual performance on high marker counts */}
      <MarkerClusterGroup chunkedLoading showCoverageOnHover={false} spiderfyOnMaxZoom>
        {reports.map((report) => (
          <Marker
            key={report.id}
            position={[report.latitude, report.longitude]}
            icon={reportIcon(report)}
            eventHandlers={{ click: () => onSelect(report) }}
          >
            <Popup>
              <DetailPopup report={report} onSelect={onSelect} />
            </Popup>
          </Marker>
        ))}
      </MarkerClusterGroup>
    </MapContainer>
  );
}
