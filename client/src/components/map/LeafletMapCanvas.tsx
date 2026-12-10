import { useEffect, useRef, useState, type FC } from 'react';
import L from 'leaflet';
import type { ItemReportType } from '../../types/domain';
import { ErrorStateCard } from '../common/ErrorStateCard';

export interface ExplorerMapPin {
  id: string;
  title: string;
  type: ItemReportType;
  lat: number;
  lng: number;
  approximateLocation: string;
  isApproximate: boolean;
}

interface LeafletMapCanvasProps {
  mode: 'picker' | 'explorer';
  center: [number, number];
  zoom?: number;
  heightClass?: string;
  /** Picker mode props */
  pickedCoords?: { lat: number; lng: number } | null;
  pickerType?: ItemReportType;
  onPickCoords?: (lat: number, lng: number) => void;
  /** Explorer mode props */
  pins?: ExplorerMapPin[];
  selectedPinId?: string | null;
  onSelectPin?: (pinId: string) => void;
  userFocusCoords?: { lat: number; lng: number; label?: string } | null;
  nearbyRadiusKm?: number;
  onSelectExplorerFocus?: (lat: number, lng: number) => void;
}

function createPinIcon(
  color: string,
  ringColor: string,
  isSelected = false
): L.DivIcon {
  const scale = isSelected ? 'transform: scale(1.18);' : '';

  return L.divIcon({
    className: 'lfd-custom-pin',
    iconSize: [30, 38],
    iconAnchor: [15, 36],
    popupAnchor: [0, -34],
    html: `
      <div style="display:flex;align-items:center;justify-content:center;${scale}transition:transform 150ms ease;">
        <svg width="30" height="38" viewBox="0 0 30 38" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M15 2C7.82 2 2 7.82 2 15C2 24.75 15 36 15 36C15 36 28 24.75 28 15C28 7.82 22.18 2 15 2Z" fill="${color}" stroke="${ringColor}" stroke-width="3"/>
          <circle cx="15" cy="14.5" r="5" fill="#ffffff"/>
        </svg>
      </div>
    `,
  });
}

export const LeafletMapCanvas: FC<LeafletMapCanvasProps> = ({
  mode,
  center,
  zoom = 14,
  heightClass = 'h-80',
  pickedCoords,
  pickerType = 'lost',
  onPickCoords,
  pins = [],
  selectedPinId,
  onSelectPin,
  userFocusCoords,
  nearbyRadiusKm = 0,
  onSelectExplorerFocus,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const onPickRef = useRef(onPickCoords);
  const onSelectPinRef = useRef(onSelectPin);
  const onSelectExplorerFocusRef = useRef(onSelectExplorerFocus);
  const [tileErrorCount, setTileErrorCount] = useState(0);

  useEffect(() => {
    onPickRef.current = onPickCoords;
  }, [onPickCoords]);

  useEffect(() => {
    onSelectPinRef.current = onSelectPin;
  }, [onSelectPin]);

  useEffect(() => {
    onSelectExplorerFocusRef.current = onSelectExplorerFocus;
  }, [onSelectExplorerFocus]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: true,
    });

    const tileLayer = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }
    );

    tileLayer.on('tileerror', () => {
      setTileErrorCount((prev) => prev + 1);
    });
    tileLayer.addTo(map);
    tileLayerRef.current = tileLayer;

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    map.on('click', (e: L.LeafletMouseEvent) => {
      const lat = Number(e.latlng.lat.toFixed(6));
      const lng = Number(e.latlng.lng.toFixed(6));
      if (mode === 'picker') {
        onPickRef.current?.(lat, lng);
      } else {
        onSelectExplorerFocusRef.current?.(lat, lng);
      }
    });

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 180);

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      window.clearTimeout(timer);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      layerGroupRef.current = null;
    };
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pan map smoothly when center changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView(center, map.getZoom(), { animate: true });
  }, [center[0], center[1]]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync picker marker & privacy circle
  useEffect(() => {
    if (mode !== 'picker') return;
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    if (!pickedCoords) return;

    L.circle([pickedCoords.lat, pickedCoords.lng], {
      radius: 180,
      color: '#4285F4',
      weight: 1.5,
      opacity: 0.55,
      fillColor: '#4285F4',
      fillOpacity: 0.1,
    }).addTo(group);

    const pinColor = pickerType === 'lost' ? '#EA4335' : '#34A853';
    const marker = L.marker([pickedCoords.lat, pickedCoords.lng], {
      draggable: true,
      icon: createPinIcon(pinColor, '#4285F4', true),
    }).addTo(group);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onPickRef.current?.(
        Number(pos.lat.toFixed(6)),
        Number(pos.lng.toFixed(6))
      );
    });
  }, [mode, pickedCoords, pickerType]);

  // Sync explorer markers (Red = Lost, Green = Found, Blue = User-selected focus location)
  useEffect(() => {
    if (mode !== 'explorer') return;
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (userFocusCoords) {
      if (nearbyRadiusKm > 0) {
        L.circle([userFocusCoords.lat, userFocusCoords.lng], {
          radius: nearbyRadiusKm * 1000,
          color: '#4285F4',
          weight: 1.75,
          dashArray: '5 5',
          fillColor: '#4285F4',
          fillOpacity: 0.09,
        }).addTo(group);
      }

      const focusMarker = L.marker([userFocusCoords.lat, userFocusCoords.lng], {
        icon: createPinIcon('#4285F4', '#ffffff', true),
        title: userFocusCoords.label || 'Selected search area',
      }).addTo(group);
      focusMarker.bindTooltip(
        userFocusCoords.label || 'Selected search area',
        { direction: 'top', offset: [0, -32] }
      );
    }

    pins.forEach((pin) => {
      const isSelected = pin.id === selectedPinId;
      const fill = pin.type === 'lost' ? '#EA4335' : '#34A853';
      const ring = isSelected ? '#4285F4' : '#ffffff';
      const marker = L.marker([pin.lat, pin.lng], {
        icon: createPinIcon(fill, ring, isSelected),
        title: pin.title,
      }).addTo(group);

      marker.on('click', (e: L.LeafletMouseEvent) => {
        L.DomEvent.stopPropagation(e);
        onSelectPinRef.current?.(pin.id);
      });
    });
  }, [mode, pins, selectedPinId, userFocusCoords, nearbyRadiusKm]);

  const handleRetryTiles = () => {
    setTileErrorCount(0);
    tileLayerRef.current?.redraw();
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100">
      <div
        ref={containerRef}
        className={`w-full ${heightClass} z-0`}
        aria-label={
          mode === 'picker'
            ? 'Interactive map for selecting item location'
            : 'Interactive map exploring lost and found reports'
        }
      />
      {tileErrorCount > 3 && (
        <div className="absolute left-3 right-3 top-3 z-[450]">
          <ErrorStateCard
            category="map"
            compact
            message="Background map tiles failed to load. Marker placement and coordinates remain active."
            nextStep="Check your internet connection or retry loading map tiles."
            onRetry={handleRetryTiles}
            retryLabel="Retry tiles"
          />
        </div>
      )}
    </div>
  );
};
