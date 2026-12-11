export type LocationSource = 'gps' | 'saved-gps' | 'profile';

export interface GpsFix {
  lat: number;
  lon: number;
  accuracyM: number;
  label: string;
  city?: string;
  region?: string;
  country?: string;
  source?: LocationSource;
  savedAt?: number;
}

export interface LiveWeatherNow {
  temp: number;
  humidity: number;
  windKmh: number;
  precipitationMm: number;
  cloudCover: number;
  condition: string;
  weatherCode: number;
}

export interface LiveWeatherDay {
  day: string;
  temp: number;
  tempMin: number;
  humidity: number;
  precipitationMm: number;
  condition: string;
}

export interface LiveWeatherBundle {
  location: GpsFix;
  current: LiveWeatherNow;
  forecast: LiveWeatherDay[];
  rainTodayMm: number;
  rainNext48Mm: number;
  fetchedAt: number;
}

const weatherCodeToCondition = (code: number): string => {
  if (code === 0) return 'Sunny';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 48) return 'Cloudy';
  if (code <= 67 || (code >= 80 && code <= 82)) return 'Rainy';
  if (code <= 77) return 'Cloudy';
  if (code >= 95) return 'Stormy';
  return 'Cloudy';
};

export const distanceMeters = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371000;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const SAVED_GPS_MAX_AGE_MS = 2 * 60 * 60 * 1000;

export const isFreshSavedGps = (saved: GpsFix | null): saved is GpsFix => {
  if (!saved) return false;
  const age = saved.savedAt ? Date.now() - saved.savedAt : Number.MAX_SAFE_INTEGER;
  return Number.isFinite(saved.lat) && Number.isFinite(saved.lon) && age < SAVED_GPS_MAX_AGE_MS;
};

const gpsErrorMessage = (err: GeolocationPositionError | Error) => {
  const code = (err as GeolocationPositionError).code;
  if (code === 1) return 'Location permission denied. Allow GPS in the browser address bar, then tap Refresh GPS.';
  if (code === 3) return 'GPS timed out. Stand outdoors with location on, then tap Refresh GPS.';
  return (err as Error).message || 'Could not read GPS. Check device location settings.';
};

const readPosition = (options: PositionOptions) =>
  new Promise<{ lat: number; lon: number; accuracyM: number }>((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('GPS is not supported in this browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        accuracyM: Math.round(pos.coords.accuracy || 0),
      }),
      (err) => reject(new Error(gpsErrorMessage(err))),
      options
    );
  });

/** Fresh GPS: watch until accuracy is good, then fall back to one-shot high/low accuracy. */
export const getGpsPosition = async (): Promise<{ lat: number; lon: number; accuracyM: number }> => {
  if (!navigator.geolocation) {
    throw new Error('GPS is not supported in this browser.');
  }

  const watchBest = () => new Promise<{ lat: number; lon: number; accuracyM: number }>((resolve, reject) => {
    let best: { lat: number; lon: number; accuracyM: number } | null = null;
    const finish = (err?: Error) => {
      navigator.geolocation.clearWatch(id);
      window.clearTimeout(timer);
      if (best) resolve(best);
      else reject(err || new Error('GPS timed out. Try again outdoors for a stronger signal.'));
    };
    const timer = window.setTimeout(() => finish(), 3500);
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const next = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracyM: Math.round(pos.coords.accuracy || 9999),
        };
        if (!best || next.accuracyM < best.accuracyM) best = next;
        if (next.accuracyM <= 100) finish();
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) finish(new Error(gpsErrorMessage(err)));
      },
      { enableHighAccuracy: true, maximumAge: 60000, timeout: 3500 }
    );
  });

  try {
    return await watchBest();
  } catch (first) {
    try {
      return await readPosition({ enableHighAccuracy: true, timeout: 3000, maximumAge: 60000 });
    } catch {
      try {
        return await readPosition({ enableHighAccuracy: false, timeout: 2500, maximumAge: 120000 });
      } catch {
        throw first;
      }
    }
  }
};

export const reverseGeocode = async (lat: number, lon: number): Promise<Partial<GpsFix>> => {
  const fallback = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const city = data.city || data.locality || data.localityInfo?.administrative?.[3]?.name || '';
      const region = data.principalSubdivision || '';
      const country = data.countryName || '';
      const label = [city, region, country].filter(Boolean).join(', ') || fallback;
      if (city || region) return { city, region, country, label };
    }
  } catch { /* try OSM */ }
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=jsonv2`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const data = await res.json();
      const a = data.address || {};
      const city = a.village || a.town || a.city || a.suburb || a.hamlet || '';
      const region = a.state || '';
      const country = a.country || '';
      const label = [city, region, country].filter(Boolean).join(', ') || data.display_name || fallback;
      return { city, region, country, label };
    }
  } catch { /* coords only */ }
  return { label: fallback };
};

const geocodeCache = new Map<string, { lat: number; lon: number; label: string }>();

export const geocodePlaceName = async (query: string): Promise<{ lat: number; lon: number; label: string } | null> => {
  const raw = `${query || ''}`.trim();
  if (!raw || /^punjab,?\s*india$/i.test(raw)) return null;
  const cached = geocodeCache.get(raw.toLowerCase());
  if (cached) return cached;
  const name = raw.split(',')[0].trim();
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=5&language=en&format=json&countryCode=IN`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  const hits: any[] = data?.results || [];
  if (!hits.length) return null;
  const lower = raw.toLowerCase();
  const hit = hits.find((h) => lower.includes(`${h.admin1 || ''}`.toLowerCase()) && h.admin1)
    || hits.find((h) => `${h.name || ''}`.toLowerCase() === name.toLowerCase())
    || hits[0];
  const label = [hit.name, hit.admin1, hit.country].filter(Boolean).join(', ');
  const result = { lat: hit.latitude, lon: hit.longitude, label };
  geocodeCache.set(raw.toLowerCase(), result);
  return result;
};

export const fetchLiveWeather = async (lat: number, lon: number): Promise<{
  current: LiveWeatherNow;
  forecast: LiveWeatherDay[];
  rainTodayMm: number;
  rainNext48Mm: number;
}> => {
  const params = new URLSearchParams({
    latitude: lat.toFixed(5),
    longitude: lon.toFixed(5),
    current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation,cloud_cover',
    hourly: 'precipitation',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,relative_humidity_2m_mean,precipitation_sum',
    timezone: 'auto',
    forecast_days: '7',
    wind_speed_unit: 'kmh',
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
  if (!res.ok) throw new Error('Live weather service is unavailable.');
  const data = await res.json();
  const current: LiveWeatherNow = {
    temp: Math.round(data.current.temperature_2m),
    humidity: Math.round(data.current.relative_humidity_2m),
    windKmh: Math.round(data.current.wind_speed_10m),
    precipitationMm: Number(data.current.precipitation || 0),
    cloudCover: Math.round(data.current.cloud_cover || 0),
    weatherCode: data.current.weather_code,
    condition: weatherCodeToCondition(data.current.weather_code),
  };

  const days = data.daily.time as string[];
  const forecast: LiveWeatherDay[] = days.map((iso: string, i: number) => {
    const date = new Date(`${iso}T12:00:00`);
    return {
      day: date.toLocaleDateString('en-IN', { weekday: 'short' }),
      temp: Math.round(data.daily.temperature_2m_max[i]),
      tempMin: Math.round(data.daily.temperature_2m_min[i]),
      humidity: Math.round(data.daily.relative_humidity_2m_mean[i] || 0),
      precipitationMm: Number(data.daily.precipitation_sum[i] || 0),
      condition: weatherCodeToCondition(data.daily.weather_code[i]),
    };
  });

  const rainTodayMm = Number(data.daily.precipitation_sum?.[0] || 0);
  const hourlyPrecip: number[] = data.hourly?.precipitation || [];
  const hourlyTimes: string[] = data.hourly?.time || [];
  const nowMs = Date.now();
  let rainNext48Mm = 0;
  hourlyTimes.forEach((iso, i) => {
    const t = new Date(iso).getTime();
    if (t >= nowMs && t <= nowMs + 48 * 3600 * 1000) rainNext48Mm += Number(hourlyPrecip[i] || 0);
  });

  return { current, forecast, rainTodayMm, rainNext48Mm: Math.round(rainNext48Mm * 10) / 10 };
};

export const resolveGpsLocation = async (): Promise<GpsFix> => {
  const pos = await getGpsPosition();
  let place: Partial<GpsFix> = {};
  try {
    place = await reverseGeocode(pos.lat, pos.lon);
  } catch {
    place = { label: `${pos.lat.toFixed(4)}, ${pos.lon.toFixed(4)}` };
  }
  const fix: GpsFix = {
    lat: pos.lat,
    lon: pos.lon,
    accuracyM: pos.accuracyM,
    label: place.label || `${pos.lat.toFixed(5)}, ${pos.lon.toFixed(5)}`,
    city: place.city,
    region: place.region,
    country: place.country,
    source: 'gps',
    savedAt: Date.now(),
  };
  localStorage.setItem('agrolens_gps_fix', JSON.stringify(fix));
  return fix;
};

export const loadSavedGpsFix = (): GpsFix | null => {
  try {
    const raw = localStorage.getItem('agrolens_gps_fix');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const resolvePresentLocation = async (fallbackPlace?: string): Promise<GpsFix> => {
  try {
    return await resolveGpsLocation();
  } catch (err) {
    const saved = loadSavedGpsFix();
    if (isFreshSavedGps(saved)) return { ...saved, source: 'saved-gps' };
    if (fallbackPlace) {
      const geo = await geocodePlaceName(fallbackPlace);
      if (geo) {
        return { lat: geo.lat, lon: geo.lon, accuracyM: 0, label: geo.label, source: 'profile', savedAt: Date.now() };
      }
    }
    // Default fallback to Punjab (major agricultural hub in India)
    const defaultGeo = await geocodePlaceName('Punjab, India').catch(() => null);
    const lat = defaultGeo?.lat ?? 31.1471;
    const lon = defaultGeo?.lon ?? 74.8550;
    const label = defaultGeo?.label || 'Punjab, India';
    return { lat, lon, accuracyM: 0, label, source: 'profile', savedAt: Date.now() };
  }
};

export const getLiveWeatherForPresentLocation = async (fallbackPlace?: string): Promise<LiveWeatherBundle> => {
  const location = await resolvePresentLocation(fallbackPlace);
  const weather = await fetchLiveWeather(location.lat, location.lon);
  return {
    location,
    current: weather.current,
    forecast: weather.forecast,
    rainTodayMm: weather.rainTodayMm,
    rainNext48Mm: weather.rainNext48Mm,
    fetchedAt: Date.now(),
  };
};

export type GpsTrackPoint = { lat: number; lon: number; accuracyM: number; at: number };

export const watchGpsTrack = (
  onPoint: (point: GpsTrackPoint) => void,
  onError: (message: string) => void
): (() => void) => {
  if (!navigator.geolocation) {
    onError('GPS is not supported in this browser.');
    return () => undefined;
  }
  const id = navigator.geolocation.watchPosition(
    (pos) => {
      onPoint({
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        accuracyM: Math.round(pos.coords.accuracy),
        at: Date.now(),
      });
    },
    (err) => {
      if (err.code === err.PERMISSION_DENIED) onError('Allow location access, then walk the field bund.');
      else onError('GPS signal is weak. Walk outdoors along the bund.');
    },
    { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
  );
  return () => navigator.geolocation.clearWatch(id);
};

