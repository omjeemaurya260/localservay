import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface GeoPosition {
  lat: number;
  lng: number;
}

type PermissionStatus = 'prompt' | 'granted' | 'denied' | 'unavailable';

interface LocationContextValue {
  position: GeoPosition | null;
  accuracy: number | null;
  error: string | null;
  isLoading: boolean;
  permissionStatus: PermissionStatus;
  requestLocation: () => void;
  setManualLocation: (lat: number, lng: number) => void;
}

// Default demo location — Ghaziabad, UP
const DEMO_LOCATION: GeoPosition = { lat: 28.6692, lng: 77.4538 };

// ─── Context ──────────────────────────────────────────────────────────────────

const LocationContext = createContext<LocationContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [position, setPosition] = useState<GeoPosition | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('prompt');

  // ── Core geolocation fetch ─────────────────────────────────────────────────
  const requestLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setPermissionStatus('unavailable');
      setError('Geolocation is not supported by your browser.');
      setPosition(DEMO_LOCATION);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setAccuracy(pos.coords.accuracy);
        setPermissionStatus('granted');
        setIsLoading(false);
      },
      (err) => {
        let msg = 'Unable to retrieve your location.';
        if (err.code === err.PERMISSION_DENIED) {
          msg = 'Location permission denied. Using demo location.';
          setPermissionStatus('denied');
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          msg = 'Location unavailable. Using demo location.';
          setPermissionStatus('unavailable');
        } else if (err.code === err.TIMEOUT) {
          msg = 'Location request timed out. Using demo location.';
        }
        setError(msg);
        // Fall back to demo location so the map still loads
        setPosition(DEMO_LOCATION);
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10_000,
        maximumAge: 60_000,
      },
    );
  }, []);

  /** Programmatically override the user's location (e.g. via a map click). */
  const setManualLocation = useCallback((lat: number, lng: number) => {
    setPosition({ lat, lng });
    setAccuracy(null);
    setError(null);
    setPermissionStatus('granted');
  }, []);

  // ── Auto-request on mount ──────────────────────────────────────────────────
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  // ── Value ──────────────────────────────────────────────────────────────────
  const value = useMemo<LocationContextValue>(
    () => ({
      position,
      accuracy,
      error,
      isLoading,
      permissionStatus,
      requestLocation,
      setManualLocation,
    }),
    [position, accuracy, error, isLoading, permissionStatus, requestLocation, setManualLocation],
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useLocation(): LocationContextValue {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocation must be used inside <LocationProvider>');
  }
  return ctx;
}
