import { useState, type FC } from 'react';
import {
  Check,
  Crosshair,
  Loader2,
  Lock,
  MapPin,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  DEFAULT_MAP_CENTER,
  deriveApproximateLocation,
  formatCoordinatesLabel,
  isValidCoordinates,
  reverseGeocodeCoordinates,
} from '../../services/locationService';
import type {
  ItemReportType,
  LocationAccuracy,
  ReportScope,
} from '../../types/domain';
import { ErrorStateCard } from '../common/ErrorStateCard';
import { FourColorLoader } from '../common/FourColorLoader';
import { ModalShell } from '../common/MotionPrimitives';
import { LeafletMapCanvas } from './LeafletMapCanvas';

export interface SelectedMapLocation {
  latitude?: number;
  longitude?: number;
  locationName: string;
  approximateLocation: string;
  locationAccuracy: LocationAccuracy;
  scope: ReportScope;
}

interface MapLocationPickerModalProps {
  isOpen: boolean;
  reportType: ItemReportType;
  initialSelection: SelectedMapLocation;
  onClose: () => void;
  onConfirm: (selection: SelectedMapLocation) => void;
}

export const MapLocationPickerModal: FC<MapLocationPickerModalProps> = ({
  isOpen,
  reportType,
  initialSelection,
  onClose,
  onConfirm,
}) => {
  const hasInitialCoords = isValidCoordinates(
    initialSelection.latitude,
    initialSelection.longitude
  );

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    hasInitialCoords
      ? {
          lat: initialSelection.latitude as number,
          lng: initialSelection.longitude as number,
        }
      : null
  );
  const [mapCenter, setMapCenter] = useState<[number, number]>(
    hasInitialCoords
      ? [initialSelection.latitude as number, initialSelection.longitude as number]
      : DEFAULT_MAP_CENTER
  );
  const [locationName, setLocationName] = useState(
    initialSelection.locationName
  );
  const [approximateLocation, setApproximateLocation] = useState(
    initialSelection.approximateLocation
  );
  const [scope, setScope] = useState<ReportScope>(initialSelection.scope);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handlePlaceOrMovePin = async (lat: number, lng: number) => {
    setCoords({ lat, lng });
    setMapCenter([lat, lng]);
    setErrorMessage(null);
    setStatusMessage(null);
    setIsGeocoding(true);

    const result = await reverseGeocodeCoordinates(lat, lng);
    setIsGeocoding(false);
    setLocationName(result.locationName);
    setApproximateLocation(result.approximateLocation);

    if (!result.ok && result.errorMessage) {
      setStatusMessage(result.errorMessage);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!('geolocation' in navigator)) {
      setErrorMessage(
        'Device location is not supported in this browser. Click on the map to place a pin manually.'
      );
      return;
    }

    setIsLocating(true);
    setErrorMessage(null);
    setStatusMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        void handlePlaceOrMovePin(lat, lng);
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setErrorMessage(
            'Location permission was denied. You can still click or drag on the map to pick a location.'
          );
        } else if (err.code === err.TIMEOUT) {
          setErrorMessage(
            'Current location lookup timed out. Click anywhere on the map to drop a pin.'
          );
        } else {
          setErrorMessage(
            'Unable to determine your current location. Place a marker directly on the map.'
          );
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleClear = () => {
    setCoords(null);
    setLocationName('');
    setApproximateLocation('');
    setErrorMessage(null);
    setStatusMessage('Map pin cleared.');
  };

  const handleSave = () => {
    if (!coords) {
      setErrorMessage(
        'Click on the map to place a location marker before confirming.'
      );
      return;
    }

    const trimmedName =
      locationName.trim() ||
      `Pinned near ${formatCoordinatesLabel(coords.lat, coords.lng)}`;
    const approx =
      approximateLocation.trim() || deriveApproximateLocation(trimmedName);

    onConfirm({
      latitude: coords.lat,
      longitude: coords.lng,
      locationName: trimmedName,
      approximateLocation: approx,
      locationAccuracy: 'exact',
      scope,
    });
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      titleId="map-location-picker-title"
      maxWidthClass="max-w-3xl"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4285F4]/10 px-2.5 py-0.5 text-xs font-semibold text-[#1A73E8]">
              <MapPin className="h-3.5 w-3.5" />
              Interactive Map Selector
            </span>
            <h2
              id="map-location-picker-title"
              className="mt-2 text-lg font-bold text-slate-900"
            >
              Choose where the item was{' '}
              {reportType === 'lost' ? 'last seen' : 'found'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Click anywhere on the map to place a marker, or drag the marker to
              adjust.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close map selector"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Controls row: Current location + Scope */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={isLocating}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              {isLocating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#4285F4]" />
              ) : (
                <Crosshair className="h-3.5 w-3.5 text-[#4285F4]" />
              )}
              {isLocating ? 'Locating...' : 'Use Current Location'}
            </button>

            {coords && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Pin
              </button>
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
            <span className="px-2 text-[11px] font-medium text-slate-500">
              Report Scope:
            </span>
            {(['campus', 'public'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setScope(option)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  scope === option
                    ? 'bg-white text-[#1A73E8] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Map Canvas */}
        <div className="mt-3">
          <LeafletMapCanvas
            mode="picker"
            center={mapCenter}
            zoom={15}
            heightClass="h-72 sm:h-80"
            pickedCoords={coords}
            pickerType={reportType}
            onPickCoords={(lat, lng) => {
              void handlePlaceOrMovePin(lat, lng);
            }}
          />
        </div>

        {/* Error / Status Feedback */}
        {errorMessage && (
          <div className="mt-3">
            <ErrorStateCard
              category="geocoding"
              compact
              message={errorMessage}
              nextStep="Click anywhere on the map to place or adjust the marker manually."
              onRetry={
                coords
                  ? () => {
                      void handlePlaceOrMovePin(coords.lat, coords.lng);
                    }
                  : undefined
              }
            />
          </div>
        )}

        {statusMessage && !errorMessage && (
          <div className="mt-3">
            <ErrorStateCard
              category="geocoding"
              compact
              title="Address lookup unavailable"
              message={statusMessage}
              nextStep="You can edit the location name below or retry the lookup."
              onRetry={
                coords
                  ? () => {
                      void handlePlaceOrMovePin(coords.lat, coords.lng);
                    }
                  : undefined
              }
            />
          </div>
        )}

        {isGeocoding && (
          <div className="mt-3 rounded-xl bg-[#F5F9FF] px-3 py-2">
            <FourColorLoader
              variant="inline"
              message="Looking up readable area address..."
            />
          </div>
        )}

        {/* Selected details & editable location label */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="picker-location-name"
              className="flex items-center justify-between text-xs font-semibold text-slate-800"
            >
              <span>Selected location name</span>
              {isGeocoding && (
                <span className="inline-flex items-center gap-1 font-normal text-[#4285F4]">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Looking up address...
                </span>
              )}
            </label>
            <input
              id="picker-location-name"
              type="text"
              value={locationName}
              onChange={(e) => {
                setLocationName(e.target.value);
                setApproximateLocation(
                  deriveApproximateLocation(e.target.value)
                );
              }}
              placeholder="Click map or enter landmark name..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4285F4] focus:outline-none focus:ring-2 focus:ring-[#4285F4]/20"
            />
          </div>

          <div className="rounded-xl border border-slate-200/90 bg-[#F8FAFC] px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
              <Lock className="h-3.5 w-3.5 text-[#4285F4]" />
              Location Privacy Summary
            </p>
            {coords ? (
              <div className="mt-1 space-y-0.5 text-xs text-slate-600">
                <p>
                  Coordinates:{' '}
                  <span className="font-mono text-[11px] text-slate-800">
                    {formatCoordinatesLabel(coords.lat, coords.lng)}
                  </span>
                </p>
                <p>
                  Public view shows:{' '}
                  <strong className="text-slate-800">
                    {approximateLocation || 'Approximate zone'}
                  </strong>
                </p>
              </div>
            ) : (
              <p className="mt-1 text-xs text-slate-500">
                No marker placed yet. Ordinary public users only see the
                general area—never your exact home or unit pin.
              </p>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4285F4] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1A73E8] cursor-pointer"
          >
            <Check className="h-4 w-4" />
            Confirm Location
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
