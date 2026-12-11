import { watchGpsTrack, type GpsTrackPoint } from './locationService';

export interface PlotVertex {
  lat: number;
  lon: number;
  accuracyM: number;
}

const toRad = (d: number) => (d * Math.PI) / 180;

export const haversineM = (a: PlotVertex, b: PlotVertex) => {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
};

/** Spherical polygon area in acres from a GPS bund walk. */
export const polygonAcres = (pts: PlotVertex[]) => {
  if (pts.length < 3) return 0;
  const R = 6371000;
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    const lat1 = toRad(pts[i].lat);
    const lat2 = toRad(pts[j].lat);
    const dLon = toRad(pts[j].lon - pts[i].lon);
    sum += dLon * (2 + Math.sin(lat1) + Math.sin(lat2));
  }
  const m2 = Math.abs((sum * R * R) / 2);
  return m2 / 4046.8564224;
};

export const perimeterM = (pts: PlotVertex[]) => {
  if (pts.length < 2) return 0;
  let d = 0;
  for (let i = 0; i < pts.length; i++) {
    d += haversineM(pts[i], pts[(i + 1) % pts.length]);
  }
  return d;
};

export const plotBbox = (pts: PlotVertex[]) => {
  const lats = pts.map((p) => p.lat);
  const lons = pts.map((p) => p.lon);
  const pad = 0.0007;
  return {
    minLon: Math.min(...lons) - pad,
    minLat: Math.min(...lats) - pad,
    maxLon: Math.max(...lons) + pad,
    maxLat: Math.max(...lats) + pad,
  };
};

export const projectPlot = (pts: PlotVertex[]) => {
  if (!pts.length) return [];
  const box = plotBbox(pts);
  const dx = Math.max(0.00001, box.maxLon - box.minLon);
  const dy = Math.max(0.00001, box.maxLat - box.minLat);
  return pts.map((p) => ({
    x: (p.lon - box.minLon) / dx,
    y: 1 - (p.lat - box.minLat) / dy,
  }));
};

export const shouldKeepVertex = (prev: PlotVertex | null, next: PlotVertex) => {
  if (!prev) return true;
  if (next.accuracyM > 35) return false;
  return haversineM(prev, next) >= 3;
};

export const startBundWalk = (
  onPoint: (point: GpsTrackPoint) => void,
  onError: (message: string) => void
) => watchGpsTrack(onPoint, onError);

const blobToBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      resolve(url.split(',')[1] || '');
    };
    reader.onerror = () => reject(new Error('Could not read satellite image.'));
    reader.readAsDataURL(blob);
  });

export const fetchPlotSatellite = async (pts: PlotVertex[]): Promise<{ base64: string; mime: string } | null> => {
  if (pts.length < 3) return null;
  const box = plotBbox(pts);
  const bbox = `${box.minLon},${box.minLat},${box.maxLon},${box.maxLat}`;
  const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${bbox}&bboxSR=4326&imageSR=4326&size=768,512&format=jpg&f=image`;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 8000) : null;
  try {
    const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob.size || `${blob.type}`.includes('xml') || `${blob.type}`.includes('html')) return null;
    const base64 = await blobToBase64(blob);
    if (!base64) return null;
    return { base64, mime: blob.type && blob.type.startsWith('image/') ? blob.type : 'image/jpeg' };
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
};

/** Square GPS ring around a farm pin (default 1 acre) so AI can run without walking the bund. */
export const farmRectangle = (lat: number, lon: number, acres = 1, accuracyM = 20): PlotVertex[] => {
  const areaM2 = Math.max(0.25, acres) * 4046.8564224;
  const half = Math.sqrt(areaM2) / 2;
  const dLat = half / 111320;
  const dLon = half / (111320 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  return [
    { lat: lat - dLat, lon: lon - dLon, accuracyM },
    { lat: lat - dLat, lon: lon + dLon, accuracyM },
    { lat: lat + dLat, lon: lon + dLon, accuracyM },
    { lat: lat + dLat, lon: lon - dLon, accuracyM },
  ];
};

/** Split a projected plot bbox into horizontal strips matching zone share %. */
export const zonePathsFromShares = (pts: PlotVertex[], shares: number[]): { x: number; y: number }[][] => {
  const projected = projectPlot(pts);
  if (projected.length < 3) return [];
  const minX = Math.min(...projected.map((p) => p.x));
  const maxX = Math.max(...projected.map((p) => p.x));
  const minY = Math.min(...projected.map((p) => p.y));
  const maxY = Math.max(...projected.map((p) => p.y));
  const total = shares.reduce((s, n) => s + Math.max(0, n), 0) || 1;
  let y0 = minY;
  return shares.map((share) => {
    const h = ((maxY - minY) * Math.max(0, share)) / total;
    const y1 = Math.min(maxY, y0 + Math.max(0.04, h));
    const path = [
      { x: minX, y: y0 },
      { x: maxX, y: y0 },
      { x: maxX, y: y1 },
      { x: minX, y: y1 },
    ];
    y0 = y1;
    return path;
  });
};

const STORE = 'agrolens_gps_plot';

export const saveGpsPlot = (pts: PlotVertex[]) => {
  try { localStorage.setItem(STORE, JSON.stringify(pts)); } catch { /* ignore */ }
};

export const loadGpsPlot = (): PlotVertex[] => {
  try {
    const raw = localStorage.getItem(STORE);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export interface LandAreaConversions {
  acres: number;
  hectares: number;
  squareMeters: number;
  squareFeet: number;
  bighaPucca: number; // 1 Acre = 1.6 Pucca Bigha (Standard North India)
  bighaKaccha: number; // 1 Acre = 4.8 Kaccha Bigha
  kanal: number; // 1 Acre = 8 Kanals
  marla: number; // 1 Acre = 160 Marlas
  guntha: number; // 1 Acre = 40 Gunthas (Maharashtra/Gujarat/South India)
  biswa: number; // 1 Acre = 32 Biswa
}

export const convertLandArea = (acres: number): LandAreaConversions => {
  const a = Math.max(0, acres);
  return {
    acres: Math.round(a * 1000) / 1000,
    hectares: Math.round(a * 0.404686 * 1000) / 1000,
    squareMeters: Math.round(a * 4046.856 * 10) / 10,
    squareFeet: Math.round(a * 43560),
    bighaPucca: Math.round(a * 1.6 * 100) / 100,
    bighaKaccha: Math.round(a * 4.8 * 100) / 100,
    kanal: Math.round(a * 8 * 10) / 10,
    marla: Math.round(a * 160 * 10) / 10,
    guntha: Math.round(a * 40 * 10) / 10,
    biswa: Math.round(a * 32 * 10) / 10,
  };
};

export const isPolygonClosed = (pts: PlotVertex[], thresholdM = 8): boolean => {
  if (pts.length < 3) return false;
  return haversineM(pts[0], pts[pts.length - 1]) <= thresholdM;
};

export const polygonCentroid = (pts: PlotVertex[]): { lat: number; lon: number } => {
  if (!pts.length) return { lat: 0, lon: 0 };
  const lat = pts.reduce((s, p) => s + p.lat, 0) / pts.length;
  const lon = pts.reduce((s, p) => s + p.lon, 0) / pts.length;
  return { lat, lon };
};

export const plotToGeoJson = (pts: PlotVertex[], name = 'Farm Plot') => {
  if (pts.length < 3) return null;
  const coordinates = pts.map((p) => [p.lon, p.lat]);
  coordinates.push([pts[0].lon, pts[0].lat]); // Close polygon
  return JSON.stringify(
    {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            name,
            acres: polygonAcres(pts).toFixed(3),
            perimeterM: Math.round(perimeterM(pts)),
            verticesCount: pts.length,
            generatedBy: 'AgroLens AI Field GIS Engine',
            timestamp: new Date().toISOString(),
          },
          geometry: {
            type: 'Polygon',
            coordinates: [coordinates],
          },
        },
      ],
    },
    null,
    2
  );
};

export const plotToKml = (pts: PlotVertex[], name = 'Farm Plot') => {
  if (pts.length < 3) return null;
  const coordsStr =
    pts.map((p) => `${p.lon},${p.lat},0`).join(' ') + ` ${pts[0].lon},${pts[0].lat},0`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${name}</name>
    <Placemark>
      <name>${name} (${polygonAcres(pts).toFixed(2)} Acres)</name>
      <Polygon>
        <outerBoundaryIs>
          <LinearRing>
            <coordinates>${coordsStr}</coordinates>
          </LinearRing>
        </outerBoundaryIs>
      </Polygon>
    </Placemark>
  </Document>
</kml>`;
};
