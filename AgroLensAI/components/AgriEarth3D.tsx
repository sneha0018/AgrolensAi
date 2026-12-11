import React, { useEffect, useRef, useState } from 'react';
import { Earth, Loader2, Mountain, Navigation, Sparkles, Droplets, Sprout, Tractor, Compass, ShieldAlert, Activity, CheckCircle2, Sun, Play, Pause, Clock } from 'lucide-react';
import { PageHeader } from './PageHeader';
import PdfReportButton from './PdfReportButton';
import { earth3dReport, FEATURE_KEYS, saveLastAnalysis } from '../services/pdfReport';
import { useLanguage } from '../contexts/LanguageContext';
import { analyzeFarmTerrain3D, isGeminiConfigured } from '../services/geminiService';
import {
  analyzeFarmTerrain,
  plotToGeoJSON,
  resolveFarmCenter,
  TerrainStats,
} from '../services/terrainIntelligence';

const SAT = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const OSM = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';

const satelliteStyle = (tiles: string[], withTerrain: boolean) => {
  const style: any = {
    version: 8,
    sources: {
      satellite: { type: 'raster', tiles, tileSize: 256, maxzoom: 19, attribution: 'Imagery' },
    },
    layers: [{ id: 'sat', type: 'raster', source: 'satellite' }],
  };
  if (withTerrain) {
    style.sources.terrainSource = {
      type: 'raster-dem',
      tiles: [DEM],
      tileSize: 256,
      encoding: 'terrarium',
      maxzoom: 15,
    };
    style.layers.push({
      id: 'hillshade',
      type: 'hillshade',
      source: 'terrainSource',
      paint: { 'hillshade-exaggeration': 0.45 },
    });
    style.terrain = { source: 'terrainSource', exaggeration: 1.5 };
  }
  return style;
};

const upsertGeo = (map: any, id: string, data: any, layer: any) => {
  if (map.getSource(id)) {
    map.getSource(id).setData(data);
    return;
  }
  map.addSource(id, { type: 'geojson', data });
  map.addLayer({ ...layer, source: id });
};

type SolarSeason = 'kharif' | 'rabi' | 'zaid';

interface SolarBioTelemetry {
  altitudeDeg: number;
  azimuthDeg: number;
  ppfdUmol: number;
  dailyParMol: number;
  slopeGainPct: number;
  dewDryoffTime: string;
  fungalShadeRisk: 'Low' | 'Moderate' | 'Elevated';
  optimalPanelTiltDeg: number;
  timeFormatted: string;
}

const SEASON_DOY: Record<SolarSeason, number> = {
  kharif: 196, // July 15
  rabi: 349,   // Dec 15
  zaid: 105,   // Apr 15
};

const ASPECT_DEG: Record<string, number> = {
  N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315,
};

const computeSolarBioTwin = (
  latDeg: number,
  hourFloat: number,
  season: SolarSeason,
  slopePct: number = 2,
  aspectStr: string = 'S'
): SolarBioTelemetry => {
  const doy = SEASON_DOY[season];
  const declDeg = 23.44 * Math.sin(((2 * Math.PI) / 365) * (doy - 81));
  const decl = (declDeg * Math.PI) / 180;
  const lat = (latDeg * Math.PI) / 180;
  const hourAngleDeg = (hourFloat - 12) * 15;
  const omega = (hourAngleDeg * Math.PI) / 180;

  const sinAlt = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(omega);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const altitudeDeg = Math.round(((altRad * 180) / Math.PI) * 10) / 10;

  const cosAz = (Math.sin(decl) - Math.sin(lat) * sinAlt) / Math.max(0.0001, Math.cos(lat) * Math.cos(altRad));
  let azDeg = (Math.acos(Math.max(-1, Math.min(1, cosAz))) * 180) / Math.PI;
  if (hourAngleDeg > 0) azDeg = 360 - azDeg;
  const azimuthDeg = Math.round(azDeg);

  // Slope-aspect cosine correction
  const slopeRad = Math.atan(Math.max(0, slopePct) / 100);
  const aspectKey = aspectStr.split(/[^A-Z]/)[0] || 'S';
  const aspectRad = ((ASPECT_DEG[aspectKey] ?? 180) * Math.PI) / 180;
  const azRad = (azimuthDeg * Math.PI) / 180;
  const cosIncidence = Math.max(0, sinAlt * Math.cos(slopeRad) + Math.cos(altRad) * Math.sin(slopeRad) * Math.cos(azRad - aspectRad));

  const airMass = altitudeDeg > 2 ? 1 / (Math.sin(altRad) + 0.50572 * Math.pow(altitudeDeg + 6.07995, -1.6364)) : 38;
  const clearSkyWm2 = altitudeDeg > 0 ? 1361 * Math.pow(0.7, Math.pow(airMass, 0.678)) * Math.max(0.05, cosIncidence) : 0;
  const ppfdUmol = Math.round(clearSkyWm2 * 2.04); // ~45% PAR * 4.57 umol/J
  const flatWm2 = altitudeDeg > 0 ? 1361 * Math.pow(0.7, Math.pow(airMass, 0.678)) * Math.max(0.05, sinAlt) : 0;
  const slopeGainPct = flatWm2 > 10 ? Math.round(((clearSkyWm2 - flatWm2) / flatWm2) * 1000) / 10 : 0;

  const dayLenFactor = season === 'kharif' ? 1.08 : season === 'zaid' ? 1.15 : 0.86;
  const dailyParMol = Math.round((34.5 * dayLenFactor * (1 + slopeGainPct / 100)) * 10) / 10;

  // Dew dry-off prediction based on north-facing shading & winter sun angle
  const dryHour = season === 'rabi' ? (aspectKey.startsWith('N') ? 9.5 : 8.7) : (aspectKey.startsWith('N') ? 8.3 : 7.8);
  const dryH = Math.floor(dryHour);
  const dryM = Math.round((dryHour - dryH) * 60);
  const dewDryoffTime = `${String(dryH).padStart(2, '0')}:${String(dryM).padStart(2, '0')} AM`;
  const fungalShadeRisk: 'Low' | 'Moderate' | 'Elevated' =
    dryHour >= 9.2 ? 'Elevated' : dryHour >= 8.3 ? 'Moderate' : 'Low';

  const seasonalOffset = season === 'rabi' ? 15 : season === 'kharif' ? -10 : 0;
  const optimalPanelTiltDeg = Math.max(5, Math.min(48, Math.round(Math.abs(latDeg) + seasonalOffset)));

  const hh = Math.floor(hourFloat);
  const mm = Math.round((hourFloat - hh) * 60);
  const timeFormatted = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;

  return {
    altitudeDeg,
    azimuthDeg,
    ppfdUmol,
    dailyParMol,
    slopeGainPct,
    dewDryoffTime,
    fungalShadeRisk,
    optimalPanelTiltDeg,
    timeFormatted,
  };
};

const AgriEarth3D: React.FC = () => {
  const { language } = useLanguage();
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('Loading satellite globe…');
  const [pinLabel, setPinLabel] = useState('');
  const [bootError, setBootError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<TerrainStats | null>(null);
  const [headline, setHeadline] = useState<string | null>(null);
  const [insights, setInsights] = useState<string[]>([]);
  const [plan, setPlan] = useState<string[]>([]);
  const [slopeCrops, setSlopeCrops] = useState<string[]>([]);
  const [pocketCrops, setPocketCrops] = useState<string[]>([]);
  const [drainage, setDrainage] = useState<string[]>([]);
  const [floodActions, setFloodActions] = useState<string[]>([]);
  const [laserAdvice, setLaserAdvice] = useState<string | null>(null);
  const [gravityAdvice, setGravityAdvice] = useState<string | null>(null);
  const [tractorAdvice, setTractorAdvice] = useState<string | null>(null);
  const [farmCoords, setFarmCoords] = useState<{ lat: number; lon: number }>({ lat: 21.15, lon: 78.96 });
  const [solarTwinActive, setSolarTwinActive] = useState<boolean>(true);
  const [solarHour, setSolarHour] = useState<number>(9.5);
  const [solarSeason, setSolarSeason] = useState<SolarSeason>('rabi');
  const [solarAnimating, setSolarAnimating] = useState<boolean>(false);
  const aiReady = isGeminiConfigured();

  const solarTelemetry = computeSolarBioTwin(
    farmCoords.lat,
    solarHour,
    solarSeason,
    stats?.meanSlopePct ?? 2.4,
    stats?.aspect ?? 'S'
  );

  useEffect(() => {
    let cancelled = false;
    let map: any = null;

    const start = async () => {
      if (!mapEl.current) return;
      try {
        const mod: any = await import('maplibre-gl');
        try {
          await import('maplibre-gl/dist/maplibre-gl.css');
        } catch { /* map still works without bundled CSS */ }
        const maplibregl = mod.default ?? mod;
        if (cancelled || !mapEl.current) return;

        const create = (style: any, extra: any = {}) =>
          new maplibregl.Map({
            container: mapEl.current,
            style,
            center: [78.96, 21.15],
            zoom: 4.2,
            pitch: 55,
            bearing: -12,
            maxPitch: 85,
            ...extra,
          });

        try {
          map = create(satelliteStyle([SAT], true), { projection: { type: 'globe' } });
        } catch {
          try {
            map = create(satelliteStyle([SAT], false), { projection: { type: 'globe' } });
          } catch {
            map = create(satelliteStyle([OSM], false));
          }
        }

        map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
        try {
          map.addControl(new maplibregl.GeolocateControl({
            positionOptions: { enableHighAccuracy: true, maximumAge: 0 },
            trackUserLocation: true,
            showAccuracyCircle: true,
          }), 'top-right');
        } catch { /* geolocate optional */ }
        map.on('error', (ev: any) => {
          const msg = String(ev?.error?.message || ev?.error || '');
          if (msg.toLowerCase().includes('terrain') || msg.toLowerCase().includes('dem')) {
            try { map.setTerrain(null); } catch { /* ignore */ }
          }
        });

        let started = false;
        const onMapReady = async () => {
          if (started || cancelled) return;
          started = true;
          try { map.setProjection({ type: 'globe' }); } catch { /* mercator is fine */ }

          try {
            const farm = await resolveFarmCenter();
            if (cancelled) return;
            setFarmCoords({ lat: farm.lat, lon: farm.lon });
            const geo = plotToGeoJSON(farm.plot);
            if (geo) {
              try {
                map.addSource('farm-plot', { type: 'geojson', data: geo });
                map.addLayer({
                  id: 'farm-fill',
                  type: 'fill',
                  source: 'farm-plot',
                  paint: { 'fill-color': '#4ade80', 'fill-opacity': 0.35 },
                });
                map.addLayer({
                  id: 'farm-line',
                  type: 'line',
                  source: 'farm-plot',
                  paint: { 'line-color': '#bbf7d0', 'line-width': 3 },
                });
              } catch { /* plot overlay optional */ }
            }
            map.flyTo({
              center: [farm.lon, farm.lat],
              zoom: farm.plot.length >= 3 ? 16.2 : 15.2,
              pitch: 60,
              duration: 2000,
            });
            new maplibregl.Marker({ color: '#22c55e' }).setLngLat([farm.lon, farm.lat]).addTo(map);
            const src = farm.source === 'gps' || farm.source === 'gps-plot' ? 'Live GPS' : farm.source === 'saved-gps' ? 'Recent GPS' : 'Profile';
            const acc = farm.accuracyM ? ` ±${farm.accuracyM}m` : '';
            setPinLabel(`${farm.place} · ${farm.lat.toFixed(5)}, ${farm.lon.toFixed(5)}${acc} · ${src}`);
            setStatus(`Flown to ${farm.place}. Allow location if the pin is not your field, then tap Fly to farm.`);
          } catch (err: any) {
            if (!cancelled) {
              setError(err?.message || 'Allow GPS to fly to your present field.');
              setStatus('Waiting for GPS permission…');
            }
          }

          if (!cancelled) setReady(true);
        };

        if (map.loaded()) void onMapReady();
        else {
          map.once('load', onMapReady);
          map.once('idle', onMapReady);
          window.setTimeout(() => { void onMapReady(); }, 4000);
        }

        mapRef.current = map;
      } catch (err: any) {
        if (!cancelled) {
          setBootError(err?.message || '3D Earth failed to start. Use Chrome and allow WebGL.');
          setReady(true);
        }
      }
    };

    start();
    return () => {
      cancelled = true;
      try { map?.remove(); } catch { /* ignore */ }
      mapRef.current = null;
    };
  }, []);

  // Animate daily solar arc across the 3D terrain
  useEffect(() => {
    if (!solarAnimating) return;
    const id = window.setInterval(() => {
      setSolarHour((prev) => (prev >= 18 ? 6 : Math.round((prev + 0.25) * 100) / 100));
    }, 150);
    return () => window.clearInterval(id);
  }, [solarAnimating]);

  // Live 3D Heliocentric Hillshade + Solar-PAR Micro-Column Twin Overlay
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    try {
      if (map.getLayer('hillshade')) {
        map.setPaintProperty('hillshade', 'hillshade-illumination-anchor', 'map');
        map.setPaintProperty('hillshade', 'hillshade-illumination-direction', solarTelemetry.azimuthDeg);
        const isGolden = solarTelemetry.altitudeDeg < 22;
        map.setPaintProperty(
          'hillshade',
          'hillshade-highlight-color',
          isGolden ? '#fde68a' : '#ffffff'
        );
        map.setPaintProperty(
          'hillshade',
          'hillshade-shadow-color',
          isGolden ? '#1e1b4b' : '#0f172a'
        );
      }

      if (!solarTwinActive) {
        if (map.getLayer('solar-par-columns')) map.setLayoutProperty('solar-par-columns', 'visibility', 'none');
        if (map.getLayer('solar-sun-ray')) map.setLayoutProperty('solar-sun-ray', 'visibility', 'none');
        return;
      }

      // Build 4x4 3D extruded Solar-PAR & Leaf-Wetness micro-columns around farm center
      const features: any[] = [];
      const stepDeg = 0.00055; // ~60m spacing
      const azRad = (solarTelemetry.azimuthDeg * Math.PI) / 180;
      const sunDx = Math.sin(azRad);
      const sunDy = Math.cos(azRad);
      const halfCell = stepDeg * 0.36;

      for (let r = -1.5; r <= 1.5; r += 1) {
        for (let c = -1.5; c <= 1.5; c += 1) {
          const cx = farmCoords.lon + c * stepDeg;
          const cy = farmCoords.lat + r * stepDeg;
          // Micro-aspect alignment with sun azimuth determines PAR intensity vs shade pocket
          const alignment = (c * sunDx + r * sunDy) / 2.12;
          const intensity = Math.max(0.15, Math.min(1, (solarTelemetry.ppfdUmol / 1950) * (0.85 + alignment * 0.25)));
          const heightM = Math.round(6 + intensity * 38);
          const color =
            intensity < 0.38 ? '#4338ca' : // Indigo: shaded late-drying dew pocket
            intensity < 0.68 ? '#10b981' : // Emerald: optimal photosynthetic balance
            '#f59e0b';                     // Amber: peak solar irradiance

          features.push({
            type: 'Feature',
            properties: { heightM, color, ppfd: Math.round(intensity * 1950) },
            geometry: {
              type: 'Polygon',
              coordinates: [[
                [cx - halfCell, cy - halfCell],
                [cx + halfCell, cy - halfCell],
                [cx + halfCell, cy + halfCell],
                [cx - halfCell, cy + halfCell],
                [cx - halfCell, cy - halfCell],
              ]],
            },
          });
        }
      }

      upsertGeo(map, 'solar-par-src', { type: 'FeatureCollection', features }, {
        id: 'solar-par-columns',
        type: 'fill-extrusion',
        paint: {
          'fill-extrusion-color': ['get', 'color'],
          'fill-extrusion-height': ['get', 'heightM'],
          'fill-extrusion-base': 0,
          'fill-extrusion-opacity': 0.72,
        },
      });
      if (map.getLayer('solar-par-columns')) {
        map.setLayoutProperty('solar-par-columns', 'visibility', 'visible');
      }

      // Sun-ray directional vector pointing from farm toward solar azimuth
      const rayLen = 0.0022;
      const sunRay = {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: [
            [farmCoords.lon, farmCoords.lat],
            [farmCoords.lon + sunDx * rayLen, farmCoords.lat + sunDy * rayLen],
          ],
        },
      };
      upsertGeo(map, 'solar-ray-src', sunRay, {
        id: 'solar-sun-ray',
        type: 'line',
        paint: { 'line-color': '#fbbf24', 'line-width': 4, 'line-dasharray': [2, 1.5] },
      });
      if (map.getLayer('solar-sun-ray')) {
        map.setLayoutProperty('solar-sun-ray', 'visibility', 'visible');
      }
    } catch { /* ignore if style still transitioning */ }
  }, [ready, solarTwinActive, solarHour, solarSeason, farmCoords, solarTelemetry.azimuthDeg, solarTelemetry.altitudeDeg, solarTelemetry.ppfdUmol]);

  const flyFarm = async () => {
    const map = mapRef.current;
    if (!map) return;
    setError(null);
    try {
      const farm = await resolveFarmCenter();
      setFarmCoords({ lat: farm.lat, lon: farm.lon });
      map.flyTo({ center: [farm.lon, farm.lat], zoom: 16.2, pitch: 65, bearing: 28, duration: 1800 });
      const src = farm.source === 'gps' || farm.source === 'gps-plot' ? 'Live GPS' : farm.source === 'saved-gps' ? 'Recent GPS' : 'Profile';
      const acc = farm.accuracyM ? ` ±${farm.accuracyM}m` : '';
      setPinLabel(`${farm.place} · ${farm.lat.toFixed(5)}, ${farm.lon.toFixed(5)}${acc} · ${src}`);
      setStatus(`Flown to ${farm.place}.`);
    } catch (err: any) {
      setError(err?.message || 'Allow GPS, then tap Fly to farm.');
    }
  };

  const flyGlobe = () => {
    mapRef.current?.flyTo({ center: [78.96, 21.15], zoom: 2.8, pitch: 35, bearing: -20, duration: 1600 });
  };

  const paintTerrain = (map: any, terrain: TerrainStats) => {
    map.flyTo({
      center: [terrain.center.lon, terrain.center.lat],
      zoom: 15.6,
      pitch: 68,
      bearing: terrain.downhillBearing,
      duration: 1400,
    });

    // Hydraulic Drainage Flow Transect
    const line = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: [
          [terrain.ridge.lon, terrain.ridge.lat],
          [terrain.lowest.lon, terrain.lowest.lat],
        ],
      },
    };
    upsertGeo(map, 'flow', line, {
      id: 'flow-line',
      type: 'line',
      paint: { 'line-color': '#38bdf8', 'line-width': 4, 'line-dasharray': [2, 1] },
    });

    // 3D DEM Elevation Grid Mesh
    const gridGeo = {
      type: 'FeatureCollection',
      features: terrain.grid.map((c, i) => {
        const norm = (c.elevM - terrain.minElevM) / Math.max(0.1, terrain.reliefM);
        return {
          type: 'Feature',
          properties: { i, elev: c.elevM, norm },
          geometry: { type: 'Point', coordinates: [c.lon, c.lat] },
        };
      }),
    };
    upsertGeo(map, 'grid-mesh', gridGeo, {
      id: 'grid-dots',
      type: 'circle',
      paint: {
        'circle-radius': 3.5,
        'circle-color': [
          'interpolate',
          ['linear'],
          ['get', 'norm'],
          0, '#0284c7',
          0.5, '#22c55e',
          1, '#f59e0b',
        ],
        'circle-opacity': 0.65,
      },
    });

    // Flood Pockets / Sinks with depth scaling
    const pockets = {
      type: 'FeatureCollection',
      features: terrain.floodPockets.map((p, i) => ({
        type: 'Feature',
        properties: { i, elev: p.elevM, depth: p.depthM },
        geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
      })),
    };
    upsertGeo(map, 'floods', pockets, {
      id: 'flood-dots',
      type: 'circle',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['get', 'depth'], 0.08, 8, 0.5, 16],
        'circle-color': '#1d4ed8',
        'circle-opacity': 0.8,
        'circle-stroke-width': 2,
        'circle-stroke-color': '#bfdbfe',
      },
    });

    // Ridge and Lowest Drainage Outflow
    const marks = {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', properties: { kind: 'ridge', elev: terrain.ridge.elevM }, geometry: { type: 'Point', coordinates: [terrain.ridge.lon, terrain.ridge.lat] } },
        { type: 'Feature', properties: { kind: 'low', elev: terrain.lowest.elevM }, geometry: { type: 'Point', coordinates: [terrain.lowest.lon, terrain.lowest.lat] } },
      ],
    };
    upsertGeo(map, 'ridge-low', marks, {
      id: 'ridge-low-dots',
      type: 'circle',
      paint: {
        'circle-radius': 9,
        'circle-color': ['case', ['==', ['get', 'kind'], 'ridge'], '#ea580c', '#0284c7'],
        'circle-stroke-width': 3,
        'circle-stroke-color': '#fff',
      },
    });
  };

  const runAnalysis = async () => {
    setLoading(true);
    setError(null);
    setHeadline(null);
    try {
      if (!aiReady) {
        throw new Error('Gemini API key is missing. Put GEMINI_API_KEY in .env and restart the server.');
      }
      setStatus('Reading live 11x11 Horn DEM elevation grid…');
      const terrain = await analyzeFarmTerrain();
      setStats(terrain);
      const map = mapRef.current;
      if (map) {
        try { paintTerrain(map, terrain); } catch { /* overlays optional */ }
      }
      setStatus('Gemini is calculating slope, drainage, laser grading and flood pockets…');
      const ai = await analyzeFarmTerrain3D(JSON.stringify({
        place: terrain.place,
        farm_center: terrain.center,
        elevation_m: { min: terrain.minElevM, max: terrain.maxElevM, mean: terrain.meanElevM, relief: terrain.reliefM },
        slope_pct: { mean: terrain.meanSlopePct, max: terrain.maxSlopePct },
        water_flows_to: terrain.aspect,
        downhill_bearing_deg: terrain.downhillBearing,
        ridge: { lat: terrain.ridge.lat, lon: terrain.ridge.lon, elev_m: terrain.ridge.elevM },
        lowest_pocket: { lat: terrain.lowest.lat, lon: terrain.lowest.lon, elev_m: terrain.lowest.elevM },
        flood_pockets: terrain.floodPockets.map((p) => ({ lat: p.lat, lon: p.lon, elev_m: p.elevM, depth_m: p.depthM })),
        flood_pocket_count: terrain.floodPocketCount,
        erosionRisk: terrain.erosionRisk,
        waterlogRisk: terrain.waterlogRisk,
        laser_leveling: {
          recommended: terrain.laserLeveling.recommended,
          cut_fill_m3: terrain.laserLeveling.cutFillVolumeM3,
          tractor_scraper_hours: terrain.laserLeveling.tractorHours,
          water_saving_pct: terrain.laserLeveling.waterSavingPct,
        },
        gravity_head: {
          relief_m: terrain.reliefM,
          pressure_bar: terrain.gravityPressureBar,
          rating: terrain.gravityHeadRating,
        },
        tractor_safety: {
          status: terrain.tractorSafety.status,
          guideline: terrain.tractorSafety.message,
        },
        measured_acres: terrain.acres,
        walked_gps_plot: terrain.hasWalkedPlot,
        gravity: terrain.gravityIrrigate,
      }), language);
      setHeadline(ai.headline);
      setInsights(ai.insights || []);
      setPlan(ai.fieldPlan || []);
      setSlopeCrops(ai.slopeCrops || []);
      setPocketCrops(ai.pocketCrops || []);
      setDrainage(ai.drainage || []);
      setFloodActions(ai.floodActions || []);
      setLaserAdvice(ai.laserLevelingAdvice || null);
      setGravityAdvice(ai.gravityIrrigationNetwork || null);
      setTractorAdvice(ai.tractorSafetyGuidance || null);
      saveLastAnalysis(FEATURE_KEYS.earth3d, {
        farmCoords: terrain.center,
        place: terrain.place,
        solarSeason,
        solarTelemetry,
        stats: terrain,
        headline: ai.headline,
      });
      setStatus(`AI terrain plan ready for ${terrain.place}.`);
    } catch (err: any) {
      setError(err?.message || 'Could not analyse 3D farm terrain.');
      setStatus('Analysis failed. You can try again.');
    } finally {
      setLoading(false);
    }
  };

  const riskColor = (r: string) => (r === 'High' ? '#dc2626' : r === 'Moderate' ? '#d97706' : '#16a34a');

  return (
    <div>
      <PageHeader
        icon={Earth}
        title="3D Agri Earth"
        subtitle="Live GPS globe · your coordinates · slope, drainage and flood pockets."
        gradient="linear-gradient(145deg, #0ea5e9, #0369a1)"
        action={
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className={aiReady ? 'al-chip ok' : 'al-chip'}>{aiReady ? 'AI ready' : 'Add API key'}</span>
            <button type="button" onClick={flyGlobe} className="al-btn"><Earth style={{ width: 14, height: 14 }} /> Globe</button>
            <button type="button" onClick={flyFarm} className="al-btn"><Navigation style={{ width: 14, height: 14 }} /> Fly to farm</button>
            <button type="button" onClick={runAnalysis} disabled={loading} className="al-btn al-btn-sky">
              {loading ? <Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> : <Sparkles style={{ width: 14, height: 14 }} />}
              AI 3D terrain analysis
            </button>
          </div>
        }
      />

      <div className="al-card" style={{ height: 500, overflow: 'hidden', marginBottom: '1rem', position: 'relative', background: '#071018' }}>
        <div ref={mapEl} style={{ width: '100%', height: '100%', minHeight: 500 }} />
        {bootError && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fecaca', padding: 24, textAlign: 'center' }}>
            {bootError}
          </div>
        )}
        {loading && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(7,16,24,0.5)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.9rem', gap: 10
          }}>
            <Loader2 style={{ width: 22, height: 22, animation: 'spin 1s linear infinite' }} />
            {status}
          </div>
        )}
        <div style={{
          position: 'absolute', left: 12, bottom: 12, background: 'rgba(15,23,42,0.78)', color: 'white',
          padding: '0.4rem 0.7rem', borderRadius: '0.65rem', fontSize: '0.65rem', fontWeight: 700, pointerEvents: 'none', maxWidth: '82%'
        }}>
          {pinLabel || (ready ? 'Amber ridge · blue flood pocket · cyan gravity flow' : status)}
        </div>
      </div>

      {error && <div className="al-card" style={{ padding: '0.85rem', marginBottom: '1rem', background: '#fef2f2', borderColor: '#fecaca', color: '#991b1b', fontSize: '0.8125rem' }}>{error}</div>}

      {/* World-First 3D Heliocentric Solar-Bio Twin Panel */}
      <div className="al-card" style={{ padding: '1rem 1.25rem', marginBottom: '1rem', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: 'white', border: '1px solid #334155' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, fontSize: '0.95rem', color: '#fbbf24' }}>
              <Sun style={{ width: 18, height: 18 }} />
              <span>3D Heliocentric Solar-Bio &amp; Canopy Dew-Dryoff Twin</span>
              <span style={{ fontSize: '0.62rem', background: '#f59e0b', color: '#0f172a', padding: '0.12rem 0.45rem', borderRadius: '0.35rem', fontWeight: 800 }}>
                WORLD-FIRST 3D TWIN
              </span>
            </div>
            <div style={{ fontSize: '0.74rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
              Real-time astronomical sun-angle shadow casting, 3D Photosynthetic PAR flux columns, &amp; fungal morning dew dry-off predictor
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setSolarTwinActive((v) => !v)}
              style={{
                padding: '0.4rem 0.75rem', borderRadius: '0.5rem', border: '1px solid #475569',
                background: solarTwinActive ? '#f59e0b' : '#334155', color: solarTwinActive ? '#0f172a' : 'white',
                fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer'
              }}
            >
              {solarTwinActive ? '3D Solar Layer: ON' : '3D Solar Layer: OFF'}
            </button>
            <button
              type="button"
              onClick={() => { if (!solarTwinActive) setSolarTwinActive(true); setSolarAnimating((a) => !a); }}
              style={{
                padding: '0.4rem 0.75rem', borderRadius: '0.5rem', border: '1px solid #475569',
                background: solarAnimating ? '#ef4444' : '#0284c7', color: 'white',
                fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem'
              }}
            >
              {solarAnimating ? <Pause style={{ width: 13, height: 13 }} /> : <Play style={{ width: 13, height: 13 }} />}
              {solarAnimating ? 'Pause Sun' : 'Animate Day'}
            </button>
          </div>
        </div>

        {/* Time & Season Controls */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem', alignItems: 'center', marginBottom: '0.9rem', background: 'rgba(15,23,42,0.55)', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #334155' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', fontWeight: 700, marginBottom: '0.3rem', color: '#e2e8f0' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Clock style={{ width: 13, height: 13, color: '#fbbf24' }} /> Local Solar Time</span>
              <span style={{ color: '#fbbf24', fontFamily: 'monospace' }}>{solarTelemetry.timeFormatted} hrs</span>
            </div>
            <input
              type="range"
              min={6}
              max={18}
              step={0.25}
              value={solarHour}
              onChange={(e) => { setSolarAnimating(false); setSolarHour(Number(e.target.value)); }}
              style={{ width: '100%', accentColor: '#f59e0b', cursor: 'pointer' }}
            />
          </div>

          <div>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, marginBottom: '0.3rem', color: '#e2e8f0' }}>
              Cropping Season Solar Declination
            </div>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              {([
                { id: 'kharif', label: 'Kharif (Jul)' },
                { id: 'rabi', label: 'Rabi (Dec)' },
                { id: 'zaid', label: 'Zaid (Apr)' },
              ] as const).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSolarSeason(s.id)}
                  style={{
                    flex: 1, padding: '0.38rem 0.5rem', borderRadius: '0.45rem', border: 'none',
                    fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
                    background: solarSeason === s.id ? '#fbbf24' : '#334155',
                    color: solarSeason === s.id ? '#0f172a' : '#cbd5e1'
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Telemetry Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '0.55rem' }}>
          <div style={{ background: 'rgba(255,255,255,0.06)', padding: '0.6rem 0.7rem', borderRadius: '0.6rem', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '0.62rem', color: '#94a3b8', fontWeight: 700 }}>SUN ALT / AZIMUTH</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fde68a', marginTop: 2 }}>{solarTelemetry.altitudeDeg}° · {solarTelemetry.azimuthDeg}°</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.06)', padding: '0.6rem 0.7rem', borderRadius: '0.6rem', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '0.62rem', color: '#94a3b8', fontWeight: 700 }}>LIVE PPFD FLUX</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#34d399', marginTop: 2 }}>{solarTelemetry.ppfdUmol} µmol/m²/s</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.06)', padding: '0.6rem 0.7rem', borderRadius: '0.6rem', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '0.62rem', color: '#94a3b8', fontWeight: 700 }}>DAILY PAR &amp; SLOPE</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#38bdf8', marginTop: 2 }}>{solarTelemetry.dailyParMol} mol/m² ({solarTelemetry.slopeGainPct >= 0 ? '+' : ''}{solarTelemetry.slopeGainPct}%)</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.06)', padding: '0.6rem 0.7rem', borderRadius: '0.6rem', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '0.62rem', color: '#94a3b8', fontWeight: 700 }}>DEW DRY-OFF / FUNGAL</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: solarTelemetry.fungalShadeRisk === 'Elevated' ? '#f87171' : '#a7f3d0', marginTop: 2 }}>{solarTelemetry.dewDryoffTime} ({solarTelemetry.fungalShadeRisk})</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.06)', padding: '0.6rem 0.7rem', borderRadius: '0.6rem', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '0.62rem', color: '#94a3b8', fontWeight: 700 }}>SOLAR PUMP TILT</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fbbf24', marginTop: 2 }}>{solarTelemetry.optimalPanelTiltDeg}° South</div>
          </div>
        </div>
      </div>

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(128px, 1fr))', gap: '0.6rem', marginBottom: '1rem' }}>
          {[
            { l: 'Elevation', v: `${stats.minElevM}–${stats.maxElevM} m` },
            { l: 'Relief', v: `${stats.reliefM} m` },
            { l: 'Mean slope', v: `${stats.meanSlopePct}%` },
            { l: 'Water flows', v: stats.aspect },
            { l: 'Flood pockets', v: String(stats.floodPocketCount) },
            { l: 'Erosion', v: stats.erosionRisk, c: riskColor(stats.erosionRisk) },
            { l: 'Waterlog', v: stats.waterlogRisk, c: riskColor(stats.waterlogRisk) },
          ].map((s) => (
            <div key={s.l} className="al-stat">
              <div className="al-stat-l">{s.l.toUpperCase()}</div>
              <div className="al-stat-v" style={{ color: (s as any).c || '#0f172a' }}>{s.v}</div>
            </div>
          ))}
        </div>
      )}

      {stats && (
        <div className="al-card" style={{ padding: '0.95rem', marginBottom: '1rem', background: '#ecfeff', borderColor: '#a5f3fc', fontSize: '0.8125rem', color: '#164e63' }}>
          <Mountain style={{ width: 14, height: 14, display: 'inline', marginRight: 6 }} />
          {stats.gravityIrrigate} {stats.hasWalkedPlot ? `GPS plot ${stats.acres.toFixed(3)} acres at ${stats.place}.` : `Centered on live position ${stats.place} (${stats.center.lat.toFixed(5)}, ${stats.center.lon.toFixed(5)}).`}
        </div>
      )}

      {/* Elevation Transect Profile SVG Chart */}
      {stats && stats.elevationProfile && stats.elevationProfile.length > 1 && (
        <div className="al-card" style={{ padding: '1rem 1.25rem', marginBottom: '1rem', background: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ fontWeight: 800, fontSize: '0.875rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Activity style={{ width: 16, height: 16, color: '#0284c7' }} />
              <span>Elevation Transect Profile (Ridge ➔ Lowest Outflow)</span>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
              Span: <strong>{stats.elevationProfile[stats.elevationProfile.length - 1].distanceM} m</strong> · Drop: <strong>{stats.reliefM} m</strong> ({stats.meanSlopePct}% mean grade)
            </div>
          </div>

          <div style={{ width: '100%', height: 110, position: 'relative' }}>
            {(() => {
              const pts = stats.elevationProfile;
              const minE = Math.min(...pts.map((p) => p.elevM));
              const maxE = Math.max(...pts.map((p) => p.elevM));
              const maxD = Math.max(1, pts[pts.length - 1].distanceM);
              const padY = Math.max(0.3, (maxE - minE) * 0.15);
              const yMin = minE - padY;
              const yMax = maxE + padY;

              const coords = pts.map((p) => {
                const x = 30 + (p.distanceM / maxD) * 440;
                const y = 90 - ((p.elevM - yMin) / Math.max(0.1, yMax - yMin)) * 70;
                return { x, y, elev: p.elevM, dist: p.distanceM };
              });
              const polylineStr = coords.map((c) => `${c.x},${c.y}`).join(' ');
              const polygonStr = `${polylineStr} ${coords[coords.length - 1].x},98 ${coords[0].x},98`;

              return (
                <svg viewBox="0 0 500 110" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                  <defs>
                    <linearGradient id="elevGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>
                  <line x1="30" y1="98" x2="470" y2="98" stroke="#e2e8f0" strokeWidth="1" />
                  <polygon points={polygonStr} fill="url(#elevGrad)" />
                  <polyline points={polylineStr} fill="none" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx={coords[0].x} cy={coords[0].y} r="4" fill="#ea580c" stroke="#fff" strokeWidth="1.5" />
                  <text x={coords[0].x} y={coords[0].y - 8} fontSize="9" fontWeight="800" fill="#c2410c" textAnchor="start">
                    Ridge {coords[0].elev}m
                  </text>
                  <circle cx={coords[coords.length - 1].x} cy={coords[coords.length - 1].y} r="4" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
                  <text x={coords[coords.length - 1].x} y={coords[coords.length - 1].y - 8} fontSize="9" fontWeight="800" fill="#0369a1" textAnchor="end">
                    Basin {coords[coords.length - 1].elev}m
                  </text>
                  <text x="30" y="108" fontSize="8" fill="#94a3b8">0 m</text>
                  <text x="470" y="108" fontSize="8" fill="#94a3b8" textAnchor="end">{maxD} m</text>
                </svg>
              );
            })()}
          </div>
        </div>
      )}

      {/* Laser Land Leveling & Hydraulic Head Dual Cards */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
          {/* Laser Land Leveling Card */}
          <div className="al-card" style={{ padding: '1rem', background: stats.laserLeveling.recommended ? '#fff7ed' : '#f0fdf4', borderColor: stats.laserLeveling.recommended ? '#fed7aa' : '#bbf7d0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 800, fontSize: '0.85rem', color: stats.laserLeveling.recommended ? '#9a3412' : '#166534', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Tractor style={{ width: 16, height: 16 }} /> Laser Land Leveling (ICAR-CSSRI)
              </span>
              <span style={{
                fontSize: '0.65rem', fontWeight: 800, padding: '0.15rem 0.5rem', borderRadius: '0.35rem',
                background: stats.laserLeveling.recommended ? '#ffedd5' : '#dcfce7',
                color: stats.laserLeveling.recommended ? '#c2410c' : '#15803d'
              }}>
                {stats.laserLeveling.recommended ? 'Recommended' : 'Optimal Grade'}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem', margin: '0.6rem 0' }}>
              <div style={{ background: 'white', padding: '0.5rem', borderRadius: '0.4rem', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.6rem', color: '#64748b' }}>EARTHWORK</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>{stats.laserLeveling.cutFillVolumeM3} m³</div>
              </div>
              <div style={{ background: 'white', padding: '0.5rem', borderRadius: '0.4rem', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.6rem', color: '#64748b' }}>SCRAPER RUN</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>{stats.laserLeveling.tractorHours} hrs</div>
              </div>
              <div style={{ background: 'white', padding: '0.5rem', borderRadius: '0.4rem', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.6rem', color: '#64748b' }}>WATER SAVED</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#16a34a' }}>~{stats.laserLeveling.waterSavingPct}%</div>
              </div>
            </div>
            <p style={{ fontSize: '0.75rem', color: '#475569', lineHeight: 1.45, margin: 0 }}>
              {stats.laserLeveling.summary}
            </p>
          </div>

          {/* Hydraulic Head & Gravity Pressure Card */}
          <div className="al-card" style={{ padding: '1rem', background: '#f0f9ff', borderColor: '#bae6fd' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 800, fontSize: '0.85rem', color: '#0369a1', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Droplets style={{ width: 16, height: 16 }} /> Hydraulic Gravity Head
              </span>
              <span style={{
                fontSize: '0.65rem', fontWeight: 800, padding: '0.15rem 0.5rem', borderRadius: '0.35rem',
                background: '#e0f2fe', color: '#0284c7'
              }}>
                {stats.reliefM} m Relief
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.4rem', margin: '0.6rem 0' }}>
              <div style={{ background: 'white', padding: '0.5rem', borderRadius: '0.4rem', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.6rem', color: '#64748b' }}>NATURAL HEAD</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>{stats.gravityPressureBar} bar</div>
              </div>
              <div style={{ background: 'white', padding: '0.5rem', borderRadius: '0.4rem', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.6rem', color: '#64748b' }}>HYDRO PRESSURE</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0284c7' }}>{Math.round(stats.gravityPressureBar * 100)} kPa</div>
              </div>
            </div>
            <p style={{ fontSize: '0.75rem', color: '#475569', lineHeight: 1.45, margin: 0 }}>
              {stats.gravityHeadRating}
            </p>
          </div>
        </div>
      )}

      {/* Machinery & Tractor Operating Safety Ribbon */}
      {stats && (
        <div style={{
          background: stats.tractorSafety.status === 'Safe' ? '#f0fdf4' : stats.tractorSafety.status === 'Caution' ? '#fffbeb' : '#fef2f2',
          border: `1px solid ${stats.tractorSafety.status === 'Safe' ? '#bbf7d0' : stats.tractorSafety.status === 'Caution' ? '#fde68a' : '#fecaca'}`,
          borderRadius: '0.85rem', padding: '0.75rem 1rem', marginBottom: '1rem',
          display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.78rem'
        }}>
          <ShieldAlert style={{ width: 18, height: 18, color: stats.tractorSafety.status === 'Safe' ? '#16a34a' : stats.tractorSafety.status === 'Caution' ? '#d97706' : '#dc2626', flexShrink: 0 }} />
          <div>
            <span style={{ fontWeight: 800, color: stats.tractorSafety.status === 'Safe' ? '#166534' : stats.tractorSafety.status === 'Caution' ? '#92400e' : '#991b1b' }}>
              Tractor Trafficability ({stats.tractorSafety.status}):{' '}
            </span>
            <span style={{ color: '#475569' }}>{stats.tractorSafety.message}</span>
          </div>
        </div>
      )}

      {headline && (
        <div className="al-card" style={{ padding: '1.15rem' }}>
          <h3 style={{ fontWeight: 800, marginBottom: '0.5rem', color: '#0f172a' }}>{headline}</h3>
          {insights.map((t, i) => <p key={i} style={{ fontSize: '0.8125rem', color: '#475569', padding: '0.2rem 0', lineHeight: 1.55 }}>{t}</p>)}

          {(slopeCrops.length > 0 || pocketCrops.length > 0) && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem', marginTop: '0.9rem' }}>
              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '0.95rem', padding: '0.85rem' }}>
                <div style={{ fontWeight: 800, fontSize: '0.72rem', color: '#92400e', marginBottom: 6 }}><Sprout style={{ width: 13, height: 13, display: 'inline' }} /> Ridge / slope crops</div>
                {slopeCrops.map((t, i) => <p key={i} style={{ fontSize: '0.8rem', color: '#78350f', lineHeight: 1.45 }}>{t}</p>)}
              </div>
              <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '0.95rem', padding: '0.85rem' }}>
                <div style={{ fontWeight: 800, fontSize: '0.72rem', color: '#1e40af', marginBottom: 6 }}><Droplets style={{ width: 13, height: 13, display: 'inline' }} /> Flood pocket crops</div>
                {pocketCrops.map((t, i) => <p key={i} style={{ fontSize: '0.8rem', color: '#1e3a8a', lineHeight: 1.45 }}>{t}</p>)}
              </div>
            </div>
          )}

          {laserAdvice && (
            <div style={{ marginTop: '0.85rem', background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '0.75rem', padding: '0.75rem 0.9rem' }}>
              <div style={{ fontWeight: 800, fontSize: '0.75rem', color: '#9a3412', marginBottom: '0.25rem' }}>🚜 Laser Land Leveling Strategy</div>
              <p style={{ fontSize: '0.8rem', color: '#7c2d12', margin: 0, lineHeight: 1.5 }}>{laserAdvice}</p>
            </div>
          )}

          {gravityAdvice && (
            <div style={{ marginTop: '0.75rem', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '0.75rem', padding: '0.75rem 0.9rem' }}>
              <div style={{ fontWeight: 800, fontSize: '0.75rem', color: '#0369a1', marginBottom: '0.25rem' }}>💧 Gravity Irrigation Mainline Alignment</div>
              <p style={{ fontSize: '0.8rem', color: '#0c4a6e', margin: 0, lineHeight: 1.5 }}>{gravityAdvice}</p>
            </div>
          )}

          {tractorAdvice && (
            <div style={{ marginTop: '0.75rem', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '0.75rem', padding: '0.75rem 0.9rem' }}>
              <div style={{ fontWeight: 800, fontSize: '0.75rem', color: '#334155', marginBottom: '0.25rem' }}>🛡️ Field Machinery Operating Guidelines</div>
              <p style={{ fontSize: '0.8rem', color: '#475569', margin: 0, lineHeight: 1.5 }}>{tractorAdvice}</p>
            </div>
          )}

          {drainage.length > 0 && (
            <div style={{ marginTop: '0.9rem' }}>
              <div className="al-stat-l" style={{ marginBottom: 6 }}>DRAINAGE & BUNDS</div>
              {drainage.map((t, i) => <p key={i} style={{ fontSize: '0.8125rem', color: '#334155', lineHeight: 1.5 }}>{i + 1}. {t}</p>)}
            </div>
          )}
          {floodActions.length > 0 && (
            <div style={{ marginTop: '0.75rem' }}>
              <div className="al-stat-l" style={{ marginBottom: 6 }}>FLOOD POCKET ACTIONS</div>
              {floodActions.map((t, i) => <p key={i} style={{ fontSize: '0.8125rem', color: '#334155', lineHeight: 1.5 }}>{i + 1}. {t}</p>)}
            </div>
          )}
          {plan.length > 0 && (
            <div style={{ marginTop: '0.75rem' }}>
              <div className="al-stat-l" style={{ marginBottom: 6 }}>FIELD PLAN</div>
              {plan.map((t, i) => <p key={i} style={{ fontSize: '0.8125rem', color: '#334155', lineHeight: 1.5 }}>{i + 1}. {t}</p>)}
            </div>
          )}
        </div>
      )}

      {/* Downloadable 3D Agri Earth & Solar-Bio Twin PDF Report */}
      <div style={{ marginTop: '1rem' }}>
        <PdfReportButton
          title="AgroLensAI 3D Agri Earth & Solar-Bio Twin Report"
          subtitle={`${stats?.place || pinLabel || 'Farm GPS Location'} · Solar Time ${solarTelemetry.timeFormatted} hrs (${solarSeason.toUpperCase()})`}
          filename={`AgriEarth3D_SolarBio_Report_${(stats?.place || 'Farm').replace(/[^a-zA-Z0-9]+/g, '_')}.pdf`}
          {...earth3dReport({
            farmCoords,
            pinLabel,
            solarSeason,
            solarTelemetry,
            stats,
            headline,
            insights,
            slopeCrops,
            pocketCrops,
            laserAdvice,
            gravityAdvice,
            tractorAdvice,
            drainage,
            floodActions,
            plan,
          })}
        />
      </div>
    </div>
  );
};

export default AgriEarth3D;

