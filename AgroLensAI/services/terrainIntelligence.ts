import { loadGpsPlot, PlotVertex, polygonAcres } from './plotScout';
import {
  distanceMeters,
  geocodePlaceName,
  loadSavedGpsFix,
  resolvePresentLocation,
  reverseGeocode,
  type LocationSource,
} from './locationService';

export type FarmCenter = {
  lat: number;
  lon: number;
  place: string;
  plot: PlotVertex[];
  source: LocationSource | 'gps-plot';
  accuracyM: number;
};

export interface TerrainCell {
  lat: number;
  lon: number;
  elevM: number;
}

export interface ElevationPoint {
  distanceM: number;
  elevM: number;
}

export interface LaserLevelingPlan {
  recommended: boolean;
  cutFillVolumeM3: number;
  waterSavingPct: number;
  tractorHours: number;
  gradeTargetPct: number;
  summary: string;
}

export interface TerrainStats {
  place: string;
  center: { lat: number; lon: number };
  minElevM: number;
  maxElevM: number;
  meanElevM: number;
  reliefM: number;
  meanSlopePct: number;
  maxSlopePct: number;
  aspect: string;
  downhillBearing: number;
  floodPocketCount: number;
  floodPockets: (TerrainCell & { depthM: number })[];
  ridge: TerrainCell;
  lowest: TerrainCell;
  erosionRisk: 'Low' | 'Moderate' | 'High';
  waterlogRisk: 'Low' | 'Moderate' | 'High';
  gravityIrrigate: string;
  gravityPressureBar: number;
  gravityHeadRating: string;
  laserLeveling: LaserLevelingPlan;
  tractorSafety: {
    status: 'Safe' | 'Caution' | 'High Hazard';
    message: string;
  };
  elevationProfile: ElevationPoint[];
  acres: number;
  hasWalkedPlot: boolean;
  grid: TerrainCell[];
  gridDim: number;
  source: FarmCenter['source'];
  accuracyM: number;
}

const aspectLabel = (deg: number) => {
  const d = ((deg % 360) + 360) % 360;
  if (d >= 337.5 || d < 22.5) return 'North';
  if (d < 67.5) return 'North-East';
  if (d < 112.5) return 'East';
  if (d < 157.5) return 'South-East';
  if (d < 202.5) return 'South';
  if (d < 247.5) return 'South-West';
  if (d < 292.5) return 'West';
  return 'North-West';
};

const bearingTo = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
};

const PLOT_NEAR_M = 3000;

const profilePlaceHint = () => {
  try {
    const raw = localStorage.getItem('agrolens_farmer_profile');
    const profile = raw ? JSON.parse(raw) : null;
    const loc = `${profile?.location || ''}`.trim();
    if (!loc || /^punjab,?\s*india$/i.test(loc)) return undefined;
    return loc;
  } catch {
    return undefined;
  }
};

export const resolveFarmCenter = async (): Promise<FarmCenter> => {
  const plot = loadGpsPlot();
  const plotCentroid = plot.length >= 3
    ? {
        lat: plot.reduce((s, p) => s + p.lat, 0) / plot.length,
        lon: plot.reduce((s, p) => s + p.lon, 0) / plot.length,
      }
    : null;

  let here: FarmCenter | null = null;
  try {
    const loc = await resolvePresentLocation(profilePlaceHint());
    here = {
      lat: loc.lat,
      lon: loc.lon,
      place: loc.label,
      plot: [],
      source: loc.source || 'gps',
      accuracyM: loc.accuracyM,
    };
  } catch {
    const saved = loadSavedGpsFix();
    if (saved) {
      here = {
        lat: saved.lat,
        lon: saved.lon,
        place: saved.label,
        plot: [],
        source: 'saved-gps',
        accuracyM: saved.accuracyM,
      };
    }
  }

  if (plotCentroid) {
    const nearHere = here ? distanceMeters(here.lat, here.lon, plotCentroid.lat, plotCentroid.lon) <= PLOT_NEAR_M : false;
    if (nearHere || !here) {
      let place = `${plotCentroid.lat.toFixed(5)}, ${plotCentroid.lon.toFixed(5)}`;
      try {
        const geo = await reverseGeocode(plotCentroid.lat, plotCentroid.lon);
        if (geo.label) place = geo.label;
      } catch { /* coords */ }
      return {
        lat: plotCentroid.lat,
        lon: plotCentroid.lon,
        place,
        plot,
        source: 'gps-plot',
        accuracyM: here?.accuracyM || 0,
      };
    }
  }

  if (here) return here;

  const hint = profilePlaceHint();
  if (hint) {
    const hit = await geocodePlaceName(hint);
    if (hit) {
      return { lat: hit.lat, lon: hit.lon, place: hit.label, plot: [], source: 'profile', accuracyM: 0 };
    }
  }

  // Fallback to default agricultural hub if GPS and profile are unset
  const defaultHit = await geocodePlaceName('Punjab, India').catch(() => null);
  return {
    lat: defaultHit?.lat || 31.1471,
    lon: defaultHit?.lon || 74.8550,
    place: defaultHit?.label || 'Punjab, India',
    plot: [],
    source: 'profile',
    accuracyM: 0
  };
};

/** Fetch elevations via Open-Meteo with batching, retry + backoff, and fallback. */
const fetchElevationBatched = async (lats: number[], lons: number[]): Promise<number[]> => {
  const BATCH = 40;
  const MAX_RETRIES = 3;
  const batches: { la: number[]; lo: number[] }[] = [];
  for (let i = 0; i < lats.length; i += BATCH) {
    batches.push({ la: lats.slice(i, i + BATCH), lo: lons.slice(i, i + BATCH) });
  }

  const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

  // Try Open-Meteo (GET, batched + retried)
  try {
    const allElev: number[] = [];
    for (const batch of batches) {
      let lastErr: any;
      for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        try {
          if (attempt > 0) await delay(500 * Math.pow(2, attempt - 1));
          const url = `https://api.open-meteo.com/v1/elevation?latitude=${batch.la.join(',')}&longitude=${batch.lo.join(',')}`;
          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          const elev: number[] = data.elevation || [];
          allElev.push(...elev);
          lastErr = null;
          break;
        } catch (e) {
          lastErr = e;
        }
      }
      if (lastErr) throw lastErr;
    }
    return allElev;
  } catch { /* fall through to backup */ }

  // Fallback: Open-Elevation POST API (no URL length limit)
  try {
    const locations = lats.map((lat, i) => ({ latitude: lat, longitude: lons[i] }));
    const res = await fetch('https://api.open-elevation.com/api/v1/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locations }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.results || []).map((r: any) => Number(r.elevation ?? 0));
  } catch { /* fall through */ }

  // Fallback 2: Open-Meteo single request (smaller payloads may still work)
  try {
    const url = `https://api.open-meteo.com/v1/elevation?latitude=${lats.join(',')}&longitude=${lons.join(',')}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      return data.elevation || [];
    }
  } catch { /* ignore */ }

  throw new Error('Elevation service is temporarily unavailable after multiple retries. Please check your internet connection and try again.');
};

export const analyzeFarmTerrain = async (): Promise<TerrainStats> => {
  const farm = await resolveFarmCenter();
  const n = 11;
  let spanLat = 0.0045;
  let spanLon = 0.0045;

  if (farm.plot.length >= 3) {
    const latsP = farm.plot.map((p) => p.lat);
    const lonsP = farm.plot.map((p) => p.lon);
    const dlat = Math.max(...latsP) - Math.min(...latsP);
    const dlon = Math.max(...lonsP) - Math.min(...lonsP);
    spanLat = Math.min(0.012, Math.max(0.002, dlat * 1.4));
    spanLon = Math.min(0.012, Math.max(0.002, dlon * 1.4));
  }

  const lats: number[] = [];
  const lons: number[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      lats.push(farm.lat - spanLat / 2 + (i / (n - 1)) * spanLat);
      lons.push(farm.lon - spanLon / 2 + (j / (n - 1)) * spanLon);
    }
  }

  const elev = await fetchElevationBatched(lats, lons);
  const grid: TerrainCell[] = lats.map((lat, i) => ({ lat, lon: lons[i], elevM: Number(elev[i] || 0) }));

  const vals = grid.map((c) => c.elevM);
  const minElevM = Math.min(...vals);
  const maxElevM = Math.max(...vals);
  const meanElevM = vals.reduce((s, v) => s + v, 0) / vals.length;
  const reliefM = maxElevM - minElevM;

  const at = (r: number, c: number) => grid[r * n + c];
  const metersPerDegLat = 111320;
  const midLat = farm.lat;
  const metersPerDegLon = metersPerDegLat * Math.cos((midLat * Math.PI) / 180);
  const dx = (spanLon / (n - 1)) * metersPerDegLon;
  const dy = (spanLat / (n - 1)) * metersPerDegLat;

  let slopeSum = 0;
  let slopeMax = 0;
  let slopeN = 0;
  let sumVx = 0;
  let sumVy = 0;

  let floodPocketCount = 0;
  const floodPockets: (TerrainCell & { depthM: number })[] = [];

  for (let r = 1; r < n - 1; r++) {
    for (let c = 1; c < n - 1; c++) {
      const cell = at(r, c);

      // Horn's 3x3 weighted kernel for precision slope & aspect
      const dzx =
        ((at(r - 1, c + 1).elevM + 2 * at(r, c + 1).elevM + at(r + 1, c + 1).elevM) -
          (at(r - 1, c - 1).elevM + 2 * at(r, c - 1).elevM + at(r + 1, c - 1).elevM)) /
        (8 * dx);

      const dzy =
        ((at(r + 1, c - 1).elevM + 2 * at(r + 1, c).elevM + at(r + 1, c + 1).elevM) -
          (at(r - 1, c - 1).elevM + 2 * at(r - 1, c).elevM + at(r - 1, c + 1).elevM)) /
        (8 * dy);

      const slopeAngleRad = Math.atan(Math.sqrt(dzx * dzx + dzy * dzy));
      const slopePct = Math.tan(slopeAngleRad) * 100;
      slopeSum += slopePct;
      slopeMax = Math.max(slopeMax, slopePct);
      slopeN++;

      // Downhill directional vector (-grad)
      const vx = -dzx;
      const vy = -dzy;
      sumVx += vx;
      sumVy += vy;

      // Depressions / Waterlogging sinks (lower than all 8 surrounding neighbors)
      const e = cell.elevM;
      const neighbors = [
        at(r - 1, c - 1).elevM,
        at(r - 1, c).elevM,
        at(r - 1, c + 1).elevM,
        at(r, c - 1).elevM,
        at(r, c + 1).elevM,
        at(r + 1, c - 1).elevM,
        at(r + 1, c).elevM,
        at(r + 1, c + 1).elevM,
      ];
      const minNeighbor = Math.min(...neighbors);
      if (e < minNeighbor) {
        const depthM = Math.round((minNeighbor - e) * 100) / 100;
        if (depthM >= 0.08) {
          floodPocketCount++;
          floodPockets.push({ ...cell, depthM });
        }
      }
    }
  }

  const meanSlopePct = slopeN ? slopeSum / slopeN : 0;

  // Global downhill flow direction via vector accumulation
  let downhillBearing: number;
  if (Math.hypot(sumVx, sumVy) > 0.0001) {
    downhillBearing = (Math.atan2(sumVx, sumVy) * 180) / Math.PI;
    downhillBearing = (downhillBearing + 360) % 360;
  } else {
    const high = grid.reduce((a, b) => (a.elevM >= b.elevM ? a : b));
    const low = grid.reduce((a, b) => (a.elevM <= b.elevM ? a : b));
    downhillBearing = bearingTo(high.lat, high.lon, low.lat, low.lon);
  }

  const aspect = aspectLabel(downhillBearing);
  const high = grid.reduce((a, b) => (a.elevM >= b.elevM ? a : b));
  const low = grid.reduce((a, b) => (a.elevM <= b.elevM ? a : b));

  const maxSlopePct = slopeMax;
  const erosionRisk: TerrainStats['erosionRisk'] =
    meanSlopePct >= 6 || maxSlopePct >= 14 ? 'High' : meanSlopePct >= 2.5 ? 'Moderate' : 'Low';
  const waterlogRisk: TerrainStats['waterlogRisk'] =
    floodPocketCount >= 2 || reliefM < 1.0 ? 'High' : floodPocketCount >= 1 ? 'Moderate' : 'Low';

  // Hydraulic Gravity Head & Available Pressure
  const gravityPressureBar = Math.round(reliefM * 0.0980665 * 100) / 100;
  const gravityHeadRating =
    reliefM >= 2.0
      ? 'Excellent natural gravity head (no booster pump required for drip/furrow)'
      : reliefM >= 0.8
      ? 'Sufficient for low-pressure gravity drip tape (0.08–0.15 bar)'
      : 'Micro-relief flat terrain; requires solar/electric pump to pressurize irrigation';

  const gravityIrrigate = `Natural surface runoff and canal gravity flow toward ${aspect} (bearing ${Math.round(downhillBearing)}°), dropping ${reliefM.toFixed(1)} m from ridge to lowest drainage depression. Available gravity head: ${gravityPressureBar} bar. Place farm pond/diggi & drip tanks at the high ridge; drain discharge at the ${aspect} boundary.`;

  // Precision Laser Land Leveling (LLL) Calculations
  const acres = farm.plot.length >= 3 ? polygonAcres(farm.plot) : 2.5;
  const totalAreaM2 = acres * 4046.856;
  const cellAreaM2 = totalAreaM2 / (n * n);
  const targetElevM = meanElevM;

  let cutVolM3 = 0;
  let fillVolM3 = 0;
  vals.forEach((v) => {
    if (v > targetElevM) cutVolM3 += (v - targetElevM) * cellAreaM2;
    else fillVolM3 += (targetElevM - v) * cellAreaM2;
  });
  const cutFillVolumeM3 = Math.round((cutVolM3 + fillVolM3) / 2);
  const tractorHours = Math.max(1, Math.round(cutFillVolumeM3 / 35));
  const lllRecommended = reliefM >= 0.4 || meanSlopePct >= 0.6;

  const laserLeveling: LaserLevelingPlan = {
    recommended: lllRecommended,
    cutFillVolumeM3,
    waterSavingPct: lllRecommended ? 28 : 10,
    tractorHours,
    gradeTargetPct: 0.08,
    summary: lllRecommended
      ? `Laser Land Leveling (LLL) recommended: ${cutFillVolumeM3} m³ earthwork (~${tractorHours} hrs 55 HP tractor scraper). Saves up to 28% irrigation water and improves crop emergence.`
      : `Plot is already near-flat (${reliefM.toFixed(2)} m relief). Standard harrowing sufficient; no heavy laser scraping needed.`,
  };

  // Tractor Operating Safety & Trafficability
  const tractorSafety: TerrainStats['tractorSafety'] =
    maxSlopePct >= 18
      ? {
          status: 'High Hazard',
          message: 'Steep lateral slope (>18%) poses rollover risk. Use 4WD tractor with ROPS; plow strictly along contour lines, never vertical.',
        }
      : maxSlopePct >= 10
      ? {
          status: 'Caution',
          message: 'Moderate slope (10–18%). Reduce turning speed when operating boom sprayers or heavy trolleys across slope.',
        }
      : {
          status: 'Safe',
          message: 'Terrain slope (<10%) is fully safe for all standard 2WD/4WD tractors, seed drills, and combine harvesters.',
        };

  // Elevation Profile Transect (Ridge to Lowest Basin)
  const totalTransectDistM = distanceMeters(high.lat, high.lon, low.lat, low.lon);
  const steps = 10;
  const elevationProfile: ElevationPoint[] = [];

  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    const ptLat = high.lat + t * (low.lat - high.lat);
    const ptLon = high.lon + t * (low.lon - high.lon);
    const distM = Math.round(t * totalTransectDistM);

    // Bilinear interpolation from grid
    const normR = Math.min(n - 1, Math.max(0, ((ptLat - (farm.lat - spanLat / 2)) / spanLat) * (n - 1)));
    const normC = Math.min(n - 1, Math.max(0, ((ptLon - (farm.lon - spanLon / 2)) / spanLon) * (n - 1)));
    const r0 = Math.floor(normR);
    const r1 = Math.min(n - 1, r0 + 1);
    const c0 = Math.floor(normC);
    const c1 = Math.min(n - 1, c0 + 1);
    const fr = normR - r0;
    const fc = normC - c0;

    const z00 = at(r0, c0).elevM;
    const z01 = at(r0, c1).elevM;
    const z10 = at(r1, c0).elevM;
    const z11 = at(r1, c1).elevM;
    const zInterp = (1 - fr) * (1 - fc) * z00 + (1 - fr) * fc * z01 + fr * (1 - fc) * z10 + fr * fc * z11;

    elevationProfile.push({ distanceM: distM, elevM: Math.round(zInterp * 10) / 10 });
  }

  return {
    place: farm.place,
    center: { lat: farm.lat, lon: farm.lon },
    minElevM: Math.round(minElevM * 10) / 10,
    maxElevM: Math.round(maxElevM * 10) / 10,
    meanElevM: Math.round(meanElevM * 10) / 10,
    reliefM: Math.round(reliefM * 10) / 10,
    meanSlopePct: Math.round(meanSlopePct * 10) / 10,
    maxSlopePct: Math.round(slopeMax * 10) / 10,
    aspect,
    downhillBearing: Math.round(downhillBearing),
    floodPocketCount,
    floodPockets,
    ridge: high,
    lowest: low,
    erosionRisk,
    waterlogRisk,
    gravityIrrigate,
    gravityPressureBar,
    gravityHeadRating,
    laserLeveling,
    tractorSafety,
    elevationProfile,
    acres: farm.plot.length >= 3 ? polygonAcres(farm.plot) : 0,
    hasWalkedPlot: farm.plot.length >= 3,
    grid,
    gridDim: n,
    source: farm.source,
    accuracyM: farm.accuracyM,
  };
};

export const plotToGeoJSON = (plot: PlotVertex[]) => {
  if (plot.length < 3) return null;
  const ring = plot.map((p) => [p.lon, p.lat] as [number, number]);
  ring.push(ring[0]);
  return {
    type: 'Feature' as const,
    properties: {},
    geometry: { type: 'Polygon' as const, coordinates: [ring] },
  };
};
