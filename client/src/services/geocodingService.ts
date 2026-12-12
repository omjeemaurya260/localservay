export interface GeocodingResult {
  label: string;
  lat: number;
  lng: number;
  type?: string;
  displayName?: string;
}

export interface IGeocodingService {
  searchLocation(query: string): Promise<GeocodingResult[]>;
  reverseGeocode(lat: number, lng: number): Promise<string>;
}

export const LOCAL_LANDMARKS: Record<string, { label: string; lat: number; lng: number; description?: string }> = {
  ghaziabad: { label: 'Ghaziabad Central', lat: 28.6692, lng: 77.4538, description: 'District Center' },
  'station road': { label: 'Station Road / Railway Station', lat: 28.6692, lng: 77.4538, description: 'Underpass & Transit Hub' },
  'shipra mall': { label: 'Shipra Mall, Indirapuram', lat: 28.6328, lng: 77.3713, description: 'Retail & Commercial Center' },
  'city park': { label: 'City Park, Raj Nagar', lat: 28.6411, lng: 77.3891, description: 'Public Park & Fairground' },
  'industrial area': { label: 'Kavi Nagar Industrial Area', lat: 28.691, lng: 77.421, description: 'Manufacturing & Warehousing' },
  'central market': { label: 'Central Market', lat: 28.6675, lng: 77.442, description: 'Busy Bazaar & Shopping Corridor' },
  'metro gate 2': { label: 'Shaheed Sthal Metro Gate 2', lat: 28.648, lng: 77.385, description: 'Red Line Metro Station' },
  'sector 4': { label: 'Sector 4, Vaishali', lat: 28.66, lng: 77.43, description: 'Residential & Commercial Area' },
  'nh-24': { label: 'NH-24 Expressway (Delhi-Meerut)', lat: 28.6755, lng: 77.4382, description: 'High-speed Highway Corridor' },
  'main road': { label: 'Main Market Road', lat: 28.668, lng: 77.448, description: 'Primary Arterial Road' },
};

export class LocalDemoGeocoder implements IGeocodingService {
  async searchLocation(query: string): Promise<GeocodingResult[]> {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const matches: GeocodingResult[] = [];
    for (const [key, item] of Object.entries(LOCAL_LANDMARKS)) {
      if (key.includes(q) || item.label.toLowerCase().includes(q)) {
        matches.push({
          label: item.label,
          lat: item.lat,
          lng: item.lng,
          type: 'landmark',
          displayName: `${item.label} (${item.description ?? 'Local landmark'})`,
        });
      }
    }

    return matches;
  }

  async reverseGeocode(lat: number, lng: number): Promise<string> {
    // Find nearest landmark
    let closestName = 'Nearby Area, Ghaziabad';
    let minDistance = Infinity;

    for (const landmark of Object.values(LOCAL_LANDMARKS)) {
      const d = Math.hypot(lat - landmark.lat, lng - landmark.lng);
      if (d < minDistance) {
        minDistance = d;
        closestName = `Near ${landmark.label}`;
      }
    }

    return closestName;
  }
}

export class HybridGeocodingService implements IGeocodingService {
  private localGeocoder: LocalDemoGeocoder;
  private onlineAvailable = true;

  constructor() {
    this.localGeocoder = new LocalDemoGeocoder();
  }

  async searchLocation(query: string): Promise<GeocodingResult[]> {
    try {
      // First check local landmarks for immediate fast response
      const localResults = await this.localGeocoder.searchLocation(query);
      if (localResults.length > 0) {
        return localResults;
      }

      // If online lookup enabled and no local match, query Nominatim with safety timeout
      if (this.onlineAvailable && typeof window !== 'undefined' && navigator.onLine) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 2500);

          const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ' Ghaziabad')}&limit=4`;
          const res = await fetch(url, {
            headers: { 'Accept-Language': 'en' },
            signal: controller.signal,
          });
          clearTimeout(timeoutId);

          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
              return data.map((item: { display_name: string; lat: string; lon: string; type?: string }) => ({
                label: item.display_name.split(',')[0],
                lat: parseFloat(item.lat),
                lng: parseFloat(item.lon),
                displayName: item.display_name,
                type: item.type,
              }));
            }
          }
        } catch {
          // Graceful fallback to local lookup only
          this.onlineAvailable = false;
        }
      }

      return [];
    } catch {
      throw new Error('Location search is temporarily unavailable.');
    }
  }

  async reverseGeocode(lat: number, lng: number): Promise<string> {
    try {
      return await this.localGeocoder.reverseGeocode(lat, lng);
    } catch {
      return 'Location temporarily unavailable';
    }
  }
}

export const geocodingService = new HybridGeocodingService();
