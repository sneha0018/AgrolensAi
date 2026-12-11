import React, { useEffect, useRef, useState } from 'react';
import { Footprints, Square, Sparkles, Loader2, MapPin, Trash2, Navigation, Download, Calculator, FileCode, CheckCircle2, Droplets, Clock } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { analyzeGpsPlot, isGeminiConfigured, PlotZoneAction } from '../services/geminiService';
import { fetchLiveWeather, reverseGeocode } from '../services/locationService';
import { resolveFieldLocation } from '../services/uniqueFieldTools';
import {
  farmRectangle,
  fetchPlotSatellite,
  loadGpsPlot,
  perimeterM,
  PlotVertex,
  polygonAcres,
  saveGpsPlot,
  shouldKeepVertex,
  startBundWalk,
  convertLandArea,
  isPolygonClosed,
  plotToGeoJson,
  plotToKml,
} from '../services/plotScout';

export interface VraCalculatorData {
  seedKgRecommended: number;
  ureaBags: number;
  dapBags: number;
  mopBags: number;
  waterRequirementHours: number;
  sprayTanksCount: number;
}

interface Props {
  vertices: PlotVertex[];
  onVerticesChange: React.Dispatch<React.SetStateAction<PlotVertex[]>>;
  onAiZones?: (zones: PlotZoneAction[], acres: number, crop: string, vertices: PlotVertex[], inputCalc?: VraCalculatorData) => void;
}

const FieldPlotScout: React.FC<Props> = ({ vertices, onVerticesChange, onAiZones }) => {
  const { language } = useLanguage();
  const [walking, setWalking] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<string | null>(null);
  const [acreageNote, setAcreageNote] = useState<string | null>(null);
  const [insurance, setInsurance] = useState<string | null>(null);
  const [zones, setZones] = useState<PlotZoneAction[]>([]);
  const [plotSource, setPlotSource] = useState<'walk' | 'farm-pin' | ''>('');
  const [inputCalc, setInputCalc] = useState<VraCalculatorData | null>(null);
  const [activeCrop, setActiveCrop] = useState<string>('Wheat');
  const [showUnitsTable, setShowUnitsTable] = useState<boolean>(false);
  const stopRef = useRef<(() => void) | null>(null);

  const acres = polygonAcres(vertices);
  const peri = perimeterM(vertices);
  const landUnits = convertLandArea(acres);
  const polygonClosed = isPolygonClosed(vertices);

  useEffect(() => {
    const saved = loadGpsPlot();
    if (saved.length) {
      onVerticesChange(saved);
      setPlotSource(saved.length >= 3 ? 'walk' : '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopWalk = () => {
    stopRef.current?.();
    stopRef.current = null;
    setWalking(false);
    saveGpsPlot(vertices);
  };

  const startWalkSafe = () => {
    setGpsError(null);
    setWalking(true);
    setPlotSource('walk');
    stopRef.current?.();
    stopRef.current = startBundWalk(
      (pt) => {
        const next: PlotVertex = { lat: pt.lat, lon: pt.lon, accuracyM: pt.accuracyM };
        onVerticesChange((prev) => {
          const last = prev[prev.length - 1] || null;
          if (!shouldKeepVertex(last, next)) return prev;
          const updated = [...prev, next];
          saveGpsPlot(updated);
          return updated;
        });
      },
      (msg) => {
        setGpsError(msg);
        setWalking(false);
      }
    );
  };

  const dropFarmPlot = async (): Promise<PlotVertex[]> => {
    setAiStatus('Finding farm GPS / saved location…');
    const loc = await resolveFieldLocation();
    let acresHint = 1;
    try {
      const profile = JSON.parse(localStorage.getItem('agrolens_farmer_profile') || '{}');
      acresHint = Number(profile.acres) || 1;
    } catch { /* default 1 acre */ }
    const ring = farmRectangle(loc.lat, loc.lon, acresHint, loc.accuracyM || 20);
    onVerticesChange(ring);
    saveGpsPlot(ring);
    setPlotSource('farm-pin');
    return ring;
  };

  const runAi = async () => {
    setAiLoading(true);
    setAiError(null);
    setAiStatus('Preparing plot…');
    try {
      if (!isGeminiConfigured()) {
        throw new Error('Gemini API key is missing. Add GEMINI_API_KEY to .env and restart npm run dev.');
      }
      let ring = vertices;
      if (ring.length < 3) {
        ring = await dropFarmPlot();
      }
      const measured = polygonAcres(ring);
      const periM = perimeterM(ring);
      setAiStatus('Reading live weather…');
      let place = `${ring[0].lat.toFixed(4)}, ${ring[0].lon.toFixed(4)}`;
      try {
        const geo = await reverseGeocode(ring[0].lat, ring[0].lon);
        if (geo.label) place = geo.label;
      } catch { /* keep coords */ }
      let rain48 = 0;
      let temp = 32;
      try {
        const weather = await fetchLiveWeather(ring[0].lat, ring[0].lon);
        rain48 = (weather.forecast[0]?.precipitationMm || 0) + (weather.forecast[1]?.precipitationMm || 0);
        temp = weather.current.temp;
      } catch { /* AI still runs with defaults */ }
      let soilN = 'Medium';
      let soilP = 'Medium';
      let soilK = 'Medium';
      let crop = 'Wheat';
      try {
        const soil = JSON.parse(localStorage.getItem('agrolens_last_soil') || 'null');
        const payload = soil?.payload || soil;
        soilN = payload?.nitrogen || soilN;
        soilP = payload?.phosphorus || soilP;
        soilK = payload?.potassium || soilK;
      } catch { /* ignore */ }
      try {
        const profile = JSON.parse(localStorage.getItem('agrolens_farmer_profile') || '{}');
        crop = profile.primaryCrops?.[0] || crop;
      } catch { /* ignore */ }
      setAiStatus('Fetching satellite still…');
      const sat = await fetchPlotSatellite(ring);
      setAiStatus(sat ? 'Gemini is splitting irrigate / spray / hold-urea zones…' : 'Gemini is writing zone orders from weather + soil…');
      setActiveCrop(crop);
      const data = await analyzeGpsPlot({
        acres: measured,
        perimeterM: periM,
        vertices: ring,
        place,
        crop,
        rain48Mm: rain48,
        temp,
        soilN,
        soilP,
        soilK,
        imageBase64: sat?.base64,
        imageMime: sat?.mime,
        language,
      });
      setVerdict(data.plotVerdict);
      setAcreageNote(data.acreageNote);
      setInsurance(data.insurancePack);
      setZones(data.zones || []);
      setInputCalc(data.inputCalculator || null);
      onAiZones?.(data.zones || [], measured, crop, ring, data.inputCalculator);
      setAiStatus(null);
    } catch (err: any) {
      setAiError(err?.message || 'AI plot prescription failed.');
      setAiStatus(null);
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => () => stopRef.current?.(), []);

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportGeoJson = () => {
    const geojson = plotToGeoJson(vertices, `${activeCrop} Field Plot`);
    if (!geojson) return;
    downloadFile(geojson, `agrolens_field_plot_${Date.now()}.geojson`, 'application/geo+json');
  };

  const exportKml = () => {
    const kml = plotToKml(vertices, `${activeCrop} Field Plot`);
    if (!kml) return;
    downloadFile(kml, `agrolens_field_plot_${Date.now()}.kml`, 'application/vnd.google-earth.kml+xml');
  };

  const actionColor = (action: string) => {
    if (action === 'hold_urea') return '#ea580c';
    if (action === 'irrigate') return '#0284c7';
    if (action === 'spray') return '#16a34a';
    if (action === 'scout') return '#ca8a04';
    return '#64748b';
  };

  return (
    <div className="al-card" style={{ padding: '1.25rem', marginBottom: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles style={{ width: 18, height: 18, color: '#7c3aed' }} />
          <h3 style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.95rem' }}>AI Plot Scout — Geodetic & VRA Prescriptions</h3>
        </div>
        {polygonClosed && vertices.length >= 3 && (
          <span style={{ background: '#ecfdf5', color: '#059669', fontSize: '0.65rem', padding: '0.2rem 0.5rem', borderRadius: '0.35rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <CheckCircle2 style={{ width: 12, height: 12 }} /> Closed Circuit Verified
          </span>
        )}
      </div>
      <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.85rem', lineHeight: 1.5 }}>
        GPS bund survey calculates authoritative acreage using geodetic spherical polygon mathematics. Gemini then splits the plot into Variable Rate Application (VRA) zones with precise seed, fertilizer, and irrigation quotas.
      </p>

      {/* Primary Acreage & Surveyor Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.5rem', marginBottom: '0.85rem' }}>
        <div style={{ background: '#f8fafc', borderRadius: '0.75rem', padding: '0.65rem' }}>
          <div style={{ fontSize: '0.6rem', color: '#94a3b8', fontWeight: 700 }}>MEASURED ACRES</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{acres.toFixed(3)}</div>
        </div>
        <div style={{ background: '#f8fafc', borderRadius: '0.75rem', padding: '0.65rem' }}>
          <div style={{ fontSize: '0.6rem', color: '#94a3b8', fontWeight: 700 }}>HECTARES</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{landUnits.hectares.toFixed(3)}</div>
        </div>
        <div style={{ background: '#f8fafc', borderRadius: '0.75rem', padding: '0.65rem' }}>
          <div style={{ fontSize: '0.6rem', color: '#94a3b8', fontWeight: 700 }}>GPS VERTICES</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{vertices.length}</div>
        </div>
        <div style={{ background: '#f8fafc', borderRadius: '0.75rem', padding: '0.65rem' }}>
          <div style={{ fontSize: '0.6rem', color: '#94a3b8', fontWeight: 700 }}>PERIMETER</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{Math.round(peri)} m</div>
        </div>
      </div>

      {/* Indian Cadastral Revenue Land Unit Conversion Bar */}
      {acres > 0 && (
        <div style={{ background: '#f1f5f9', borderRadius: '0.75rem', padding: '0.65rem 0.85rem', marginBottom: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#475569' }}>
              Cadastral Land Units (Surveyor Standards)
            </span>
            <button
              type="button"
              onClick={() => setShowUnitsTable(!showUnitsTable)}
              style={{ background: 'none', border: 'none', color: '#7c3aed', fontSize: '0.65rem', fontWeight: 700, cursor: 'pointer' }}
            >
              {showUnitsTable ? 'Hide Regional Table' : 'Show All Regional Units'}
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', fontSize: '0.72rem', color: '#334155' }}>
            <span style={{ background: 'white', padding: '0.2rem 0.5rem', borderRadius: '0.35rem', border: '1px solid #cbd5e1' }}>
              <strong>{landUnits.bighaPucca}</strong> Pucca Bigha (North)
            </span>
            <span style={{ background: 'white', padding: '0.2rem 0.5rem', borderRadius: '0.35rem', border: '1px solid #cbd5e1' }}>
              <strong>{landUnits.kanal}</strong> Kanal / <strong>{landUnits.marla}</strong> Marla (Punjab/HR)
            </span>
            <span style={{ background: 'white', padding: '0.2rem 0.5rem', borderRadius: '0.35rem', border: '1px solid #cbd5e1' }}>
              <strong>{landUnits.guntha}</strong> Guntha (MH/KA/GJ)
            </span>
            <span style={{ background: 'white', padding: '0.2rem 0.5rem', borderRadius: '0.35rem', border: '1px solid #cbd5e1' }}>
              <strong>{landUnits.biswa}</strong> Biswa (UP/DL)
            </span>
          </div>

          {showUnitsTable && (
            <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px dashed #cbd5e1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.4rem', fontSize: '0.7rem' }}>
              <div><strong>Bigha (Kaccha):</strong> {landUnits.bighaKaccha}</div>
              <div><strong>Square Metres:</strong> {landUnits.squareMeters.toLocaleString()} m²</div>
              <div><strong>Square Feet:</strong> {landUnits.squareFeet.toLocaleString()} sq ft</div>
              <div><strong>Square Yards:</strong> {Math.round(landUnits.squareFeet / 9).toLocaleString()} sq yd</div>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <button type="button" className="al-btn al-btn-primary" onClick={runAi} disabled={aiLoading}>
          {aiLoading ? <Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> : <Sparkles style={{ width: 14, height: 14 }} />}
          Run AI zone prescription
        </button>
        <button type="button" className="al-btn" onClick={() => dropFarmPlot().catch((e) => setGpsError(e?.message || 'Could not drop farm plot.'))} disabled={aiLoading}>
          <Navigation style={{ width: 14, height: 14 }} /> Drop plot at farm GPS
        </button>
        <button type="button" onClick={walking ? stopWalk : startWalkSafe} style={{
          background: walking ? '#fef2f2' : '#f8fafc',
          color: walking ? '#b91c1c' : '#334155', border: walking ? '1px solid #fecaca' : '1px solid #e2e8f0',
          padding: '0.6rem 0.9rem', borderRadius: '0.7rem', fontWeight: 700, fontSize: '0.75rem',
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem'
        }}>
          {walking ? <><Square style={{ width: 14, height: 14 }} /> Stop & close plot</> : <><Footprints style={{ width: 14, height: 14 }} /> Walk the bund</>}
        </button>
        <button type="button" onClick={() => { stopWalk(); onVerticesChange([]); saveGpsPlot([]); setZones([]); setVerdict(null); setInputCalc(null); setPlotSource(''); }} style={{
          background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b',
          padding: '0.6rem 0.9rem', borderRadius: '0.7rem', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '0.35rem'
        }}>
          <Trash2 style={{ width: 14, height: 14 }} /> Clear plot
        </button>
        {vertices.length >= 3 && (
          <>
            <button type="button" onClick={exportGeoJson} style={{
              background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534',
              padding: '0.6rem 0.9rem', borderRadius: '0.7rem', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.35rem'
            }}>
              <FileCode style={{ width: 14, height: 14 }} /> Export GeoJSON
            </button>
            <button type="button" onClick={exportKml} style={{
              background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1d4ed8',
              padding: '0.6rem 0.9rem', borderRadius: '0.7rem', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.35rem'
            }}>
              <Download style={{ width: 14, height: 14 }} /> Export KML
            </button>
          </>
        )}
      </div>

      {plotSource === 'farm-pin' && vertices.length >= 3 && (
        <p style={{ marginTop: '0.6rem', fontSize: '0.75rem', color: '#64748b' }}>
          Using a GPS pin ring (not a walked bund). Walk the bund later for insurance-grade acres.
        </p>
      )}
      {walking && (
        <p style={{ marginTop: '0.6rem', fontSize: '0.75rem', color: '#7c3aed', fontWeight: 600 }}>
          <MapPin style={{ width: 12, height: 12, display: 'inline' }} /> Walk slowly along the bund. Points save when you move 3 m+.
        </p>
      )}
      {aiStatus && <p style={{ marginTop: '0.5rem', color: '#5b21b6', fontSize: '0.75rem', fontWeight: 600 }}>{aiStatus}</p>}
      {gpsError && <p style={{ marginTop: '0.5rem', color: '#b91c1c', fontSize: '0.75rem' }}>{gpsError}</p>}
      {aiError && <p style={{ marginTop: '0.5rem', color: '#b91c1c', fontSize: '0.75rem' }}>{aiError}</p>}

      {/* Variable Rate Application (VRA) Input Calculator Card */}
      {inputCalc && (
        <div style={{ marginTop: '1rem', background: '#fdf4ff', border: '1px solid #f0abfc', borderRadius: '0.85rem', padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
            <Calculator style={{ width: 18, height: 18, color: '#c026d3' }} />
            <h4 style={{ fontWeight: 800, color: '#701a75', fontSize: '0.875rem' }}>
              Precision VRA Input Allocator — ICAR Standards ({activeCrop})
            </h4>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.5rem' }}>
            <div style={{ background: 'white', borderRadius: '0.5rem', padding: '0.6rem', border: '1px solid #f5d0fe' }}>
              <div style={{ fontSize: '0.625rem', color: '#86198f', fontWeight: 700 }}>SEED QUOTA</div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{inputCalc.seedKgRecommended} kg</div>
              <div style={{ fontSize: '0.625rem', color: '#64748b' }}>Certified ICAR rate</div>
            </div>
            <div style={{ background: 'white', borderRadius: '0.5rem', padding: '0.6rem', border: '1px solid #f5d0fe' }}>
              <div style={{ fontSize: '0.625rem', color: '#86198f', fontWeight: 700 }}>UREA (45kg BAGS)</div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{inputCalc.ureaBags} bags</div>
              <div style={{ fontSize: '0.625rem', color: '#64748b' }}>Split: basal + top-dress</div>
            </div>
            <div style={{ background: 'white', borderRadius: '0.5rem', padding: '0.6rem', border: '1px solid #f5d0fe' }}>
              <div style={{ fontSize: '0.625rem', color: '#86198f', fontWeight: 700 }}>DAP (50kg BAGS)</div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{inputCalc.dapBags} bags</div>
              <div style={{ fontSize: '0.625rem', color: '#64748b' }}>Basal application</div>
            </div>
            <div style={{ background: 'white', borderRadius: '0.5rem', padding: '0.6rem', border: '1px solid #f5d0fe' }}>
              <div style={{ fontSize: '0.625rem', color: '#86198f', fontWeight: 700 }}>MOP (50kg BAGS)</div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{inputCalc.mopBags} bags</div>
              <div style={{ fontSize: '0.625rem', color: '#64748b' }}>Potash nutrition</div>
            </div>
            <div style={{ background: 'white', borderRadius: '0.5rem', padding: '0.6rem', border: '1px solid #f5d0fe' }}>
              <div style={{ fontSize: '0.625rem', color: '#86198f', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                <Clock style={{ width: 11, height: 11 }} /> TUBEWELL RUNTIME
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{inputCalc.waterRequirementHours} hrs</div>
              <div style={{ fontSize: '0.625rem', color: '#64748b' }}>5 HP motor (50 mm depth)</div>
            </div>
            <div style={{ background: 'white', borderRadius: '0.5rem', padding: '0.6rem', border: '1px solid #f5d0fe' }}>
              <div style={{ fontSize: '0.625rem', color: '#86198f', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                <Droplets style={{ width: 11, height: 11 }} /> KNAPSACK TANKS
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{inputCalc.sprayTanksCount} tanks</div>
              <div style={{ fontSize: '0.625rem', color: '#64748b' }}>15 L capacity per tank</div>
            </div>
          </div>
        </div>
      )}

      {verdict && (
        <div style={{ marginTop: '1rem', display: 'grid', gap: '0.6rem' }}>
          <div style={{ background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: '0.75rem', padding: '0.85rem', fontSize: '0.8125rem', color: '#334155', lineHeight: 1.55 }}>
            {verdict}
          </div>
          {acreageNote && <p style={{ fontSize: '0.75rem', color: '#475569' }}><strong>Seed / fertiliser from measured acres:</strong> {acreageNote}</p>}
          {insurance && <p style={{ fontSize: '0.75rem', color: '#475569' }}><strong>Insurance / bank pack:</strong> {insurance}</p>}
          {zones.map((z, i) => (
            <div key={i} style={{ borderLeft: `4px solid ${actionColor(z.action)}`, background: '#f8fafc', borderRadius: '0.5rem', padding: '0.7rem 0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem' }}>
                <div style={{ fontWeight: 800, fontSize: '0.8rem', color: '#0f172a' }}>
                  {z.name} · {z.sharePct}% · {z.action.replace('_', ' ')} · {z.priority}
                </div>
                {z.inputDosage && (
                  <span style={{ background: '#ecfdf5', color: '#059669', fontSize: '0.6875rem', padding: '0.15rem 0.5rem', borderRadius: '0.25rem', fontWeight: 700, border: '1px solid #a7f3d0' }}>
                    {z.inputDosage}
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>{z.reason}</div>
              <div style={{ fontSize: '0.75rem', color: '#0f172a', marginTop: '0.25rem', fontWeight: 600 }}>{z.farmerTask}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FieldPlotScout;
