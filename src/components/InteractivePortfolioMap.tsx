import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AdvancedMarker,
  type AdvancedMarkerProps,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import { Compass, ExternalLink, MapPin } from 'lucide-react';
import type { Property } from '../types/realEstate';
import { formatPrice } from '../utils/formatters';
import { hasGoogleMapsKey } from './MapsProviderWrapper';
import { PropertyImage } from './PropertyImage';

const Z_INDEX_SELECTED = 1000;
const Z_INDEX_HOVER = 999;

type AdvancedMarkerInstance = NonNullable<ReturnType<typeof useAdvancedMarkerRef>[1]>;

interface AdvancedMarkerWithRefProps extends AdvancedMarkerProps {
  onMarkerClick: (marker: AdvancedMarkerInstance) => void;
}

function AdvancedMarkerWithRef({
  children,
  onMarkerClick,
  ...advancedMarkerProps
}: AdvancedMarkerWithRefProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <AdvancedMarker
      ref={markerRef}
      onClick={() => {
        if (marker) {
          onMarkerClick(marker);
        }
      }}
      {...advancedMarkerProps}
    >
      {children}
    </AdvancedMarker>
  );
}

function MapCameraSync({ selectedProperty }: { selectedProperty: Property | null }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !selectedProperty) return;
    map.panTo(selectedProperty.coordinates);
    const currentZoom = map.getZoom() ?? 12;
    if (currentZoom < 13) {
      map.setZoom(13);
    }
  }, [map, selectedProperty]);

  return null;
}

interface InteractivePortfolioMapProps {
  properties: Property[];
  selectedPropertyId: string | null;
  onSelectProperty: (id: string) => void;
  onOpenDetail: (property: Property) => void;
  currency: string;
}

export function InteractivePortfolioMap({
  properties,
  selectedPropertyId,
  onSelectProperty,
  onOpenDetail,
  currency,
}: InteractivePortfolioMapProps) {
  const loadingStatus = useApiLoadingStatus();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<AdvancedMarkerInstance | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);

  const sortedProperties = useMemo(() => {
    return [...properties]
      .sort((a, b) => b.coordinates.lat - a.coordinates.lat)
      .map((item, idx) => ({ item, baseZIndex: idx }));
  }, [properties]);

  const activeProperty = useMemo(
    () => properties.find((p) => p.id === selectedPropertyId) || properties[0] || null,
    [properties, selectedPropertyId]
  );

  const handleMarkerClick = useCallback(
    (id: string, marker: AdvancedMarkerInstance) => {
      onSelectProperty(id);
      setSelectedMarker(marker);
      setInfoOpen(true);
    },
    [onSelectProperty]
  );

  const handleCloseInfo = useCallback(() => {
    setInfoOpen(false);
  }, []);

  const mapUnavailable =
    !hasGoogleMapsKey ||
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left: Residence Selector List */}
      <div className="lg:col-span-4 flex flex-col gap-3 max-h-[520px] overflow-y-auto pr-1">
        {properties.map((property) => {
          const isSelected = activeProperty?.id === property.id;
          return (
            <button
              key={property.id}
              type="button"
              onClick={() => onSelectProperty(property.id)}
              onMouseEnter={() => setHoveredId(property.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center gap-4 ${
                isSelected
                  ? 'bg-[#17171B] border-[#C9A86A] shadow-[0_0_0_1px_rgba(201,168,106,0.3)]'
                  : 'bg-[#111114] border-[#242429] hover:border-[#C9A86A]/50'
              }`}
            >
              <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 bg-[#1B1B20]">
                <PropertyImage
                  src={property.images[0] || ''}
                  alt={property.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs text-[#A39E93] truncate">
                  {property.city} · {property.category} · {property.propertyType}
                </div>
                <div className="font-display text-lg text-[#F5F2EB] truncate mt-0.5">
                  {property.title}
                </div>
                <div className="text-sm font-medium text-[#C9A86A] tabular-nums mt-0.5">
                  {formatPrice(property.price, property.listingType, currency)}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right: Google Maps Viewport */}
      <div className="lg:col-span-8 relative h-[440px] lg:h-[520px] rounded-2xl overflow-hidden border border-[#242429] bg-[#111114]">
        {mapUnavailable ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#141418] via-[#0E0E12] to-[#0B0B0D]">
            <Compass className="w-10 h-10 text-[#C9A86A] mb-3 stroke-[1.25]" />
            <h3 className="font-display text-2xl text-[#F5F2EB] mb-2">
              {activeProperty ? activeProperty.location : 'Kedgaon & Ahilyanagar Coordinates'}
            </h3>
            <p className="text-sm text-[#A39E93] max-w-md mb-5">
              {activeProperty
                ? `Coordinates ${activeProperty.coordinates.lat.toFixed(4)}° N, ${activeProperty.coordinates.lng.toFixed(4)}° E — ${activeProperty.title}`
                : 'Select a property to inspect Kedgaon & Ahilyanagar coordinates.'}
            </p>
            {activeProperty && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenDetail(activeProperty)}
                  className="px-5 py-2.5 rounded-lg bg-[#C9A86A] text-[#0B0B0D] text-xs font-semibold hover:bg-[#DFC48F] transition-colors whitespace-nowrap"
                >
                  Open Property Dossier
                </button>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${activeProperty.coordinates.lat},${activeProperty.coordinates.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#2E2E35] text-xs font-medium text-[#F5F2EB] hover:border-[#C9A86A] transition-colors whitespace-nowrap"
                >
                  Open in Google Maps
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        ) : (
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={
              activeProperty ? activeProperty.coordinates : { lat: 19.088, lng: 74.724 }
            }
            defaultZoom={12}
            gestureHandling="cooperative"
            disableDefaultUI={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            <MapCameraSync selectedProperty={activeProperty} />

            {sortedProperties.map(({ item, baseZIndex }) => {
              const isSelected = activeProperty?.id === item.id;
              const isHovered = hoveredId === item.id;
              const zIndex = isSelected
                ? Z_INDEX_SELECTED
                : isHovered
                  ? Z_INDEX_HOVER
                  : baseZIndex;

              return (
                <AdvancedMarkerWithRef
                  key={item.id}
                  position={item.coordinates}
                  zIndex={zIndex}
                  title={item.title}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onMarkerClick={(marker) => handleMarkerClick(item.id, marker)}
                >
                  <div
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold tabular-nums border shadow-lg transition-transform duration-150 flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#C9A86A] text-[#0B0B0D] border-[#F5F2EB] scale-110'
                        : 'bg-[#0B0B0D]/95 text-[#F5F2EB] border-[#C9A86A]/70 hover:scale-105'
                    }`}
                  >
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span>{formatPrice(item.price, item.listingType, currency)}</span>
                  </div>
                </AdvancedMarkerWithRef>
              );
            })}

            {infoOpen && selectedMarker && activeProperty && (
              <InfoWindow
                anchor={selectedMarker}
                pixelOffset={[0, -6]}
                onCloseClick={handleCloseInfo}
              >
                <div className="w-60 text-[#0B0B0D] p-1">
                  <div className="w-full h-28 rounded-md overflow-hidden mb-2 bg-neutral-200">
                    <PropertyImage
                      src={activeProperty.images[0] || ''}
                      alt={activeProperty.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-neutral-600">
                    {activeProperty.location}
                  </div>
                  <div className="font-semibold text-sm text-neutral-950 leading-snug mt-0.5">
                    {activeProperty.title}
                  </div>
                  <div className="text-xs font-semibold text-[#8C6D32] tabular-nums mt-1">
                    {formatPrice(activeProperty.price, activeProperty.listingType, currency)}
                  </div>
                  <div className="text-[11px] text-neutral-600 mt-1">
                    {activeProperty.bedrooms} Beds · {activeProperty.bathrooms} Baths ·{' '}
                    {activeProperty.areaSqft.toLocaleString()} sq ft
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDetail(activeProperty)}
                    className="mt-2.5 w-full py-1.5 px-3 rounded bg-[#0B0B0D] text-[#F5F2EB] text-xs font-medium hover:bg-neutral-800 transition-colors"
                  >
                    View Residence
                  </button>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        )}
      </div>
    </div>
  );
}
