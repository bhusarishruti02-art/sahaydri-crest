import type { ReactNode } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

interface MapsProviderWrapperProps {
  children: ReactNode;
}

export function MapsProviderWrapper({ children }: MapsProviderWrapperProps) {
  if (!MAPS_API_KEY) {
    return <>{children}</>;
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['marker']}
      language="en"
      region="IN"
    >
      {children}
    </APIProvider>
  );
}

export const hasGoogleMapsKey = Boolean(MAPS_API_KEY);
