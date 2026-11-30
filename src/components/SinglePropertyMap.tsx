import {
  AdvancedMarker,
  APILoadingStatus,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { hasGoogleMapsKey } from './MapsProviderWrapper';

interface SinglePropertyMapProps {
  title: string;
  location: string;
  coordinates: { lat: number; lng: number };
}

export function SinglePropertyMap({
  title,
  location,
  coordinates,
}: SinglePropertyMapProps) {
  const loadingStatus = useApiLoadingStatus();

  const mapUnavailable =
    !hasGoogleMapsKey ||
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE;

  if (mapUnavailable) {
    return (
      <div className="h-[260px] rounded-xl border border-[#26262C] bg-[#141418] p-6 flex flex-col items-center justify-center text-center">
        <MapPin className="w-7 h-7 text-[#C9A86A] mb-2" />
        <p className="font-display text-xl text-[#F5F2EB]">{location}</p>
        <p className="text-xs text-[#A39E93] font-mono-num mt-1 mb-4">
          {coordinates.lat.toFixed(4)}°, {coordinates.lng.toFixed(4)}°
        </p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${coordinates.lat},${coordinates.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#C9A86A]/50 text-xs font-medium text-[#C9A86A] hover:bg-[#C9A86A]/10 transition-colors"
        >
          View Exact Coordinates in Google Maps
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="h-[280px] w-full rounded-xl overflow-hidden border border-[#26262C] bg-[#141418]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        center={coordinates}
        zoom={13}
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <AdvancedMarker position={coordinates} title={title}>
          <Pin background="#C9A86A" borderColor="#0B0B0D" glyphColor="#0B0B0D" />
        </AdvancedMarker>
      </GoogleMap>
    </div>
  );
}
