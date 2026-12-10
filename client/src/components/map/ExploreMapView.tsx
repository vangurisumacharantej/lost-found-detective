import { useMemo, useState, type FC, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Compass,
  Crosshair,
  ExternalLink,
  Eye,
  List,
  Lock,
  Map as MapIcon,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../../data/mockData';
import {
  buildGoogleMapsDirectionsUrl,
  canViewExactLocation,
  DEFAULT_MAP_CENTER,
  getDisplayCoordinates,
  haversineDistanceKm,
  searchLocationByName,
} from '../../services/locationService';
import type {
  ItemReportType,
  MatchCandidate,
  RecoveryRequest,
  ReportedItem,
  ReportScope,
} from '../../types/domain';
import { ErrorStateCard } from '../common/ErrorStateCard';
import { FourColorLoader } from '../common/FourColorLoader';
import { ItemImage } from '../common/ItemImage';
import { TRANSITION_EASE } from '../common/motionConstants';
import { ItemStatusBadge, ItemTypeBadge } from '../common/StatusPill';
import { LeafletMapCanvas, type ExplorerMapPin } from './LeafletMapCanvas';

interface ExploreMapViewProps {
  items: ReportedItem[];
  matches: MatchCandidate[];
  recoveryRequests: RecoveryRequest[];
  currentUserId: string;
  externalSearchQuery?: string;
  onSelectItem: (item: ReportedItem) => void;
  onInspectMatches: (itemId: string) => void;
}

type ViewMode = 'map' | 'list';

export const ExploreMapView: FC<ExploreMapViewProps> = ({
  items,
  matches,
  recoveryRequests,
  currentUserId,
  externalSearchQuery = '',
  onSelectItem,
  onInspectMatches,
}) => {
  const [typeFilter, setTypeFilter] = useState<ItemReportType | 'all'>('all');
  const [scopeFilter, setScopeFilter] = useState<ReportScope | 'all'>('all');
  const [locationQuery, setLocationQuery] = useState(externalSearchQuery);
  const [radiusKm, setRadiusKm] = useState<number>(0);
  const [viewMode, setViewMode] = useState<ViewMode>('map');
  const [mapCenter, setMapCenter] = useState<[number, number]>(
    DEFAULT_MAP_CENTER
  );
  const [userFocusCoords, setUserFocusCoords] = useState<{
    lat: number;
    lng: number;
    label: string;
  } | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [isSearchingPlace, setIsSearchingPlace] = useState(false);
  const [isSlowLookup, setIsSlowLookup] = useState(false);

  const effectiveQuery = locationQuery || externalSearchQuery;

  const enrichedItems = useMemo(() => {
    const referenceLat = userFocusCoords?.lat ?? mapCenter[0];
    const referenceLng = userFocusCoords?.lng ?? mapCenter[1];

    return items.map((item) => {
      const authorizedExact = canViewExactLocation(
        item,
        currentUserId,
        recoveryRequests
      );
      const displayCoords = getDisplayCoordinates(item, authorizedExact);
      const distanceKm = displayCoords
        ? haversineDistanceKm(
            referenceLat,
            referenceLng,
            displayCoords.lat,
            displayCoords.lng
          )
        : null;
      const matchCount = matches.filter(
        (m) =>
          (m.sourceItemId === item.id || m.candidateItemId === item.id) &&
          m.status !== 'dismissed'
      ).length;

      return {
        item,
        authorizedExact,
        displayCoords,
        distanceKm,
        matchCount,
      };
    });
  }, [
    items,
    matches,
    currentUserId,
    recoveryRequests,
    mapCenter,
    userFocusCoords,
  ]);

  const filteredEntries = useMemo(() => {
    const q = effectiveQuery.trim().toLowerCase();
    return enrichedItems.filter(({ item, displayCoords, distanceKm }) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (scopeFilter !== 'all' && item.scope !== scopeFilter) return false;

      if (radiusKm > 0) {
        if (!displayCoords || distanceKm === null || distanceKm > radiusKm) {
          return false;
        }
      }

      if (q) {
        const hay =
          `${item.title} ${item.locationName} ${item.approximateLocation} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [enrichedItems, typeFilter, scopeFilter, radiusKm, effectiveQuery]);

  const pins: ExplorerMapPin[] = useMemo(() => {
    return filteredEntries
      .filter((entry) => entry.displayCoords !== null)
      .map(({ item, displayCoords }) => ({
        id: item.id,
        title: item.title,
        type: item.type,
        lat: displayCoords!.lat,
        lng: displayCoords!.lng,
        approximateLocation: item.approximateLocation,
        isApproximate: displayCoords!.isApproximate,
      }));
  }, [filteredEntries]);

  const selectedEntry = selectedItemId
    ? filteredEntries.find((e) => e.item.id === selectedItemId) ?? null
    : null;

  const runPlaceSearch = async (queryText: string) => {
    if (!queryText.trim()) return;
    setIsSearchingPlace(true);
    setGeoError(null);
    setGeoNotice(null);
    setIsSlowLookup(false);

    const slowTimer = window.setTimeout(() => setIsSlowLookup(true), 2200);
    const res = await searchLocationByName(queryText);
    window.clearTimeout(slowTimer);

    setIsSearchingPlace(false);
    setIsSlowLookup(false);

    if (res.ok) {
      setMapCenter([res.lat, res.lng]);
      setUserFocusCoords({ lat: res.lat, lng: res.lng, label: res.label });
      setGeoNotice(`Focused map area near ${res.label}.`);
    } else if (res.errorMessage) {
      setGeoError(res.errorMessage);
    }
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runPlaceSearch(effectiveQuery);
  };

  const handleUseNearbyLocation = () => {
    if (!('geolocation' in navigator)) {
      setGeoError(
        'Device location is unavailable in this browser. Click anywhere on the map to set a blue search pin manually.'
      );
      return;
    }

    setGeoError(null);
    setGeoNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setMapCenter([lat, lng]);
        setUserFocusCoords({
          lat,
          lng,
          label: 'Your selected current area',
        });
        if (radiusKm === 0) setRadiusKm(2.5);
        setGeoNotice(
          'Centered nearby search on your chosen area (one-time lookup, no continuous tracking).'
        );
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError(
            'Location permission was denied. Click anywhere on the map to place a blue search pin or filter by landmark.'
          );
        } else {
          setGeoError(
            'Could not determine your location right now. Click the map to choose a search area instead.'
          );
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleClearFilters = () => {
    setTypeFilter('all');
    setScopeFilter('all');
    setLocationQuery('');
    setRadiusKm(0);
    setUserFocusCoords(null);
    setSelectedItemId(null);
    setMapCenter(DEFAULT_MAP_CENTER);
    setGeoError(null);
    setGeoNotice(null);
  };

  const hasActiveFilters =
    typeFilter !== 'all' ||
    scopeFilter !== 'all' ||
    effectiveQuery.trim() !== '' ||
    radiusKm > 0 ||
    userFocusCoords !== null;

  return (
    <div className="space-y-4">
      {/* Compact Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-white px-3 py-1 text-xs font-semibold text-[#1A73E8] shadow-2xs">
            <Compass className="h-3.5 w-3.5" />
            Map-First Explorer
          </div>
          <h1 className="mt-1.5 text-xl font-bold text-slate-900 sm:text-2xl">
            Explore Lost &amp; Found Reports Near You
          </h1>
        </div>

        <div className="inline-flex self-start rounded-xl border border-white/80 bg-white/90 p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'map'
                ? 'bg-[#4285F4] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            Map View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[#4285F4] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            List View ({filteredEntries.length})
          </button>
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="rounded-2xl border border-white/80 bg-white/92 p-3.5 shadow-xs backdrop-blur-sm space-y-3">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-1 items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                placeholder="Search by item, landmark, or area (e.g., Union Station, Library)..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4285F4] focus:outline-none focus:ring-2 focus:ring-[#4285F4]/20"
              />
            </div>
            <button
              type="submit"
              disabled={isSearchingPlace}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
            >
              {isSearchingPlace ? 'Locating...' : 'Find Area'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUseNearbyLocation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#4285F4]/25 bg-[#4285F4]/8 px-3 py-2 text-xs font-semibold text-[#1A73E8] hover:bg-[#4285F4]/15 cursor-pointer"
            >
              <Crosshair className="h-3.5 w-3.5" />
              Nearby Me
            </button>

            <select
              aria-label="Filter by nearby distance"
              value={radiusKm}
              onChange={(e) => {
                const nextRadius = Number(e.target.value);
                setRadiusKm(nextRadius);
                if (nextRadius > 0 && !userFocusCoords) {
                  setUserFocusCoords({
                    lat: mapCenter[0],
                    lng: mapCenter[1],
                    label: 'Selected area center',
                  });
                }
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#4285F4] focus:outline-none"
            >
              <option value={0}>All distances</option>
              <option value={1}>Within 1 km</option>
              <option value={2.5}>Within 2.5 km</option>
              <option value={5}>Within 5 km</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Filter Pills + Marker Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All Reports' },
                { id: 'lost', label: 'Lost Items' },
                { id: 'found', label: 'Found Items' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTypeFilter(opt.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  typeFilter === opt.id
                    ? 'bg-[#4285F4] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {opt.label}
              </button>
            ))}

            <span className="mx-1 h-4 w-px bg-slate-200" aria-hidden="true" />

            {(
              [
                { id: 'all', label: 'All Scopes' },
                { id: 'campus', label: 'Campus' },
                { id: 'public', label: 'Public' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScopeFilter(opt.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  scopeFilter === opt.id
                    ? 'bg-slate-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3.5 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#EA4335]" />
              Lost ({filteredEntries.filter((e) => e.item.type === 'lost').length})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#34A853]" />
              Found ({filteredEntries.filter((e) => e.item.type === 'found').length})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#4285F4]" />
              Selected area
            </span>
          </div>
        </div>

        {isSearchingPlace && (
          <div className="flex items-center justify-between rounded-xl bg-[#F5F9FF] px-3 py-2">
            <FourColorLoader
              variant="inline"
              message="Loading nearby reports..."
            />
            {isSlowLookup && (
              <span className="text-[11px] font-medium text-slate-500">
                Connection is slower than usual — still looking up area...
              </span>
            )}
          </div>
        )}

        {geoError && (
          <ErrorStateCard
            category="geocoding"
            compact
            message={geoError}
            nextStep="You can click any point on the map to set a blue area focus pin."
            onRetry={() => void runPlaceSearch(effectiveQuery)}
          />
        )}

        {geoNotice && !geoError && (
          <p className="rounded-xl border border-[#4285F4]/20 bg-[#F5F9FF] px-3 py-2 text-xs text-slate-700">
            {geoNotice}
          </p>
        )}
      </div>

      {/* Empty State or Map-First Workspace */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/90 px-6 py-12 text-center">
          <p className="text-base font-semibold text-slate-800">
            No reports match your map filters
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Expand the distance radius or clear your filters to view nearby
            campus and community reports.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-4 rounded-xl bg-[#4285F4] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A73E8] cursor-pointer"
          >
            Reset Map Filters
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredEntries.map(
            ({ item, authorizedExact, distanceKm, matchCount }) => {
              const directionsUrl = authorizedExact
                ? buildGoogleMapsDirectionsUrl(item.latitude, item.longitude)
                : null;

              return (
                <div
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/95 shadow-xs"
                >
                  <div className="aspect-[4/3] overflow-hidden border-b border-slate-100 bg-slate-100">
                    <ItemImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <ItemTypeBadge type={item.type} />
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600">
                          {item.scope}
                        </span>
                      </div>
                      {matchCount > 0 && (
                        <button
                          type="button"
                          onClick={() => onInspectMatches(item.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#4285F4]/10 px-2 py-0.5 text-[11px] font-semibold text-[#1A73E8] cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3" />
                          {matchCount} match{matchCount === 1 ? '' : 'es'}
                        </button>
                      )}
                    </div>
                    <h3 className="mt-2 text-sm font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {CATEGORY_LABELS[item.category]} · {item.date}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#4285F4]" />
                      <span className="truncate">
                        {authorizedExact
                          ? item.locationName
                          : item.approximateLocation}
                      </span>
                      {distanceKm !== null && (
                        <span className="ml-auto shrink-0 text-[11px] text-slate-400">
                          {distanceKm.toFixed(1)} km
                        </span>
                      )}
                    </p>

                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#4285F4] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1A73E8] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Details
                      </button>
                      {directionsUrl && (
                        <a
                          href={directionsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Directions
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            }
          )}
        </div>
      ) : (
        /* Signature Map-First Explorer Canvas + Floating Non-Intrusive Preview */
        <div className="relative">
          <LeafletMapCanvas
            mode="explorer"
            center={mapCenter}
            zoom={14}
            heightClass="h-[480px] sm:h-[540px] lg:h-[calc(100vh-15.5rem)] min-h-[480px]"
            pins={pins}
            selectedPinId={selectedEntry?.item.id ?? null}
            onSelectPin={(pinId) => {
              setSelectedItemId(pinId);
              const found = enrichedItems.find((e) => e.item.id === pinId);
              if (found?.displayCoords) {
                setMapCenter([
                  found.displayCoords.lat,
                  found.displayCoords.lng,
                ]);
              }
            }}
            userFocusCoords={userFocusCoords}
            nearbyRadiusKm={radiusKm}
            onSelectExplorerFocus={(lat, lng) => {
              setUserFocusCoords({
                lat,
                lng,
                label: 'Custom selected area',
              });
              setGeoNotice(
                'Blue focus marker placed. Use the distance filter to narrow nearby reports.'
              );
            }}
          />

          {/* Subtle helper pill when no pin is selected */}
          {!selectedEntry && (
            <div className="pointer-events-none absolute bottom-4 left-4 z-[420] rounded-full border border-white/80 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-md backdrop-blur-sm">
              Click any red or green marker to preview an item · Click empty map
              to drop a blue area pin
            </div>
          )}

          {/* Compact Floating Item Preview Card */}
          <AnimatePresence>
            {selectedEntry && (
              <motion.div
                key={selectedEntry.item.id}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.22, ease: TRANSITION_EASE }}
                className="mt-3 sm:mt-0 sm:absolute sm:bottom-4 sm:right-4 z-[430] w-full sm:w-[340px] overflow-hidden rounded-2xl border border-white/90 bg-white/95 shadow-xl backdrop-blur-md"
              >
                <div className="flex items-start gap-3 p-3.5">
                  <div className="aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <ItemImage
                      src={selectedEntry.item.imageUrl}
                      alt={selectedEntry.item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-1">
                      <div className="flex flex-wrap items-center gap-1">
                        <ItemTypeBadge type={selectedEntry.item.type} />
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium capitalize text-slate-600">
                          {selectedEntry.item.scope}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedItemId(null)}
                        aria-label="Close map item preview"
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <h3 className="mt-1.5 truncate text-sm font-bold text-slate-900">
                      {selectedEntry.item.title}
                    </h3>

                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {CATEGORY_LABELS[selectedEntry.item.category]} ·{' '}
                      <span className="inline-flex items-center gap-0.5">
                        <Calendar className="h-3 w-3" />
                        {selectedEntry.item.date}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 truncate font-medium text-slate-800">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#4285F4]" />
                      <span className="truncate">
                        {selectedEntry.authorizedExact
                          ? selectedEntry.item.locationName
                          : selectedEntry.item.approximateLocation}
                      </span>
                    </p>
                    <ItemStatusBadge status={selectedEntry.item.status} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      {selectedEntry.authorizedExact ? (
                        <>
                          <ShieldCheck className="h-3.5 w-3.5 text-[#34A853]" />
                          Exact location authorized
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5 text-[#4285F4]" />
                          Approximate zone shown
                        </>
                      )}
                    </span>
                    {selectedEntry.matchCount > 0 && (
                      <button
                        type="button"
                        onClick={() => onInspectMatches(selectedEntry.item.id)}
                        className="inline-flex items-center gap-1 font-semibold text-[#1A73E8] hover:underline cursor-pointer"
                      >
                        <Sparkles className="h-3 w-3" />
                        {selectedEntry.matchCount} match
                        {selectedEntry.matchCount === 1 ? '' : 'es'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-slate-100 p-3">
                  <button
                    type="button"
                    onClick={() => onSelectItem(selectedEntry.item)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#4285F4] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1A73E8] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Details
                  </button>

                  {selectedEntry.authorizedExact &&
                    buildGoogleMapsDirectionsUrl(
                      selectedEntry.item.latitude,
                      selectedEntry.item.longitude
                    ) && (
                      <a
                        href={
                          buildGoogleMapsDirectionsUrl(
                            selectedEntry.item.latitude,
                            selectedEntry.item.longitude
                          )!
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Google Maps
                        <ExternalLink className="h-3 w-3 text-[#4285F4]" />
                      </a>
                    )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
