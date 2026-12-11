import React, { useEffect, useState } from 'react';
import {
  Droplets, Loader2, Navigation, CloudRain, AlertTriangle, CheckCircle, RefreshCw,
  Leaf, FlaskConical, Clock, Gauge, Layers, Info, ShieldCheck, Sparkles, Sprout
} from 'lucide-react';
import { PageHeader } from './PageHeader';
import { useLanguage } from '../contexts/LanguageContext';
import { IndiaLocationSelect } from './IndiaLocationSelect';
import { matchIndiaLocation, readSavedIndiaLocation } from '../data/indiaLocations';
import PdfReportButton from './PdfReportButton';
import {
  defaultIrrigationInputs,
  IrrigationEngineResult,
  IrrigationInputs,
  irrigationReport,
  runIrrigationEngine,
} from '../services/irrigationEngine';
import { getFertigationNarrative } from '../services/geminiService';
import { FEATURE_KEYS, saveLastAnalysis } from '../services/pdfReport';

const CROPS = [
  'Wheat', 'Rice', 'Cotton', 'Maize', 'Sugarcane', 'Soybean', 'Mustard', 'Tomato', 'Onion', 'Potato',
  'Chilli', 'Groundnut', 'Chickpea / Gram', 'Banana'
];
const SOILS = ['Alluvial Loam', 'Black Cotton Soil', 'Red Laterite', 'Sandy Loam', 'Clayey Soil', 'Saline Soil'];
const IRRIG = ['Drip', 'Sprinkler', 'Canal', 'Tube well', 'Rainfed', 'Mixed'];

const IrrigationEngine: React.FC = () => {
  const { language } = useLanguage();
  const defaults = defaultIrrigationInputs();
  const [inputs, setInputs] = useState<IrrigationInputs>({
    ...defaults,
    locationHint: defaults.locationHint || readSavedIndiaLocation(),
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IrrigationEngineResult | null>(null);
  const [aiNotes, setAiNotes] = useState<string[]>([]);
  const [fieldActions, setFieldActions] = useState<string[]>([]);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const run = async (withAi = true) => {
    setLoading(true);
    setError(null);
    if (withAi) setAiError(null);
    try {
      const data = await runIrrigationEngine(inputs);
      setResult(data);
      setInputs((p) => ({ ...p, locationHint: matchIndiaLocation(data.location.label) || data.location.label }));
      saveLastAnalysis(FEATURE_KEYS.irrigation, data);

      if (!withAi) return;
      setAiBusy(true);
      const summary = [
        `Location ${data.location.label} (${data.location.lat.toFixed(4)}, ${data.location.lon.toFixed(4)})`,
        `Crop ${data.crop}, ${data.acres} acres, ${data.irrigationType}, sowing ${data.sowingDate}`,
        `Stage ${data.stage.name}, DAS ${data.stage.das}, GDD ${data.stage.gdd}/${data.stage.gddTarget}, Kc ${data.stage.kc}`,
        `Live Weather: ${data.current.temp}°C, ${data.current.humidity}% RH, rain now ${data.current.precipitationMm} mm`,
        `Soil Moisture: ${data.soilWaterBalance.currentMoisturePct != null ? `${data.soilWaterBalance.currentMoisturePct}%` : 'Estimated'}, Status: ${data.soilWaterBalance.moistureStatus}, Depletion: ${data.soilWaterBalance.depletionPct}%`,
        `Rain next 48h: ${data.rainNext48Mm} mm. Alert: ${data.ureaAlert.title}. ${data.ureaAlert.detail}`,
        `Today irrigate: ${data.today.irrigateMm} mm (${data.today.litresPerAcre} L/acre). Pump run-time: ${data.today.pumpHours}.`,
        data.dripFertigation.isDrip
          ? `Drip Fertigation: ${data.dripFertigation.recommendedWsf} at ${data.dripFertigation.wsfKgPerAcre} kg/acre.`
          : `Fertigation: Urea ${data.today.ureaKg} kg/ac, DAP ${data.today.dapKg} kg/ac, MOP ${data.today.mopKg} kg/ac.`,
        `Soil test: ${data.soil.source}; N ${data.soil.nitrogen} P ${data.soil.phosphorus} K ${data.soil.potassium} pH ${data.soil.ph}`,
      ].join('\n');

      try {
        const narrative = await getFertigationNarrative(summary, language);
        setAiNotes(narrative.notes || []);
        setFieldActions(narrative.fieldActions || []);
      } catch (err: any) {
        setAiError(err?.message || 'Gemini field notes failed. Water calculations above are still live.');
      }
    } catch (err: any) {
      setError(err?.message || 'Could not compute live irrigation budget. Allow GPS and try again.');
    } finally {
      setLoading(false);
      setAiBusy(false);
    }
  };

  useEffect(() => {
    run(true);
    const id = window.setInterval(() => {
      run(false);
    }, 10 * 60 * 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const patch = (partial: Partial<IrrigationInputs>) => setInputs((p) => ({ ...p, ...partial }));
  const alertColor =
    result?.ureaAlert.severity === 'critical'
      ? '#ef4444'
      : result?.ureaAlert.severity === 'warning'
        ? '#f59e0b'
        : '#10b981';

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', paddingBottom: '3rem' }}>
      <PageHeader
        icon={Droplets}
        title="Irrigation & Fertigation Engine"
        subtitle="FAO-56 Penman-Monteith physical budget: live satellite ET0 + 48h rain + root-zone depletion + pump run-times + drip WSF injection schedules."
        gradient="linear-gradient(145deg, #0284c7, #0369a1)"
        action={
          <button type="button" onClick={() => run(true)} disabled={loading} className="al-btn">
            {loading ? (
              <Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} />
            ) : (
              <RefreshCw style={{ width: 14, height: 14 }} />
            )}
            Refresh Live Budget
          </button>
        }
      />

      {/* Inputs Card */}
      <div style={{ background: 'white', borderRadius: '1.25rem', padding: '1.25rem', border: '1px solid #e2e8f0', marginBottom: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>Crop</label>
            <select
              value={inputs.crop}
              onChange={(e) => patch({ crop: e.target.value })}
              style={{ width: '100%', padding: '0.625rem', borderRadius: '0.625rem', border: '1px solid #cbd5e1', fontSize: '0.8125rem', fontWeight: 600, background: '#f8fafc' }}
            >
              {CROPS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>Plot Size (Acres)</label>
            <input
              type="number"
              min={0.1}
              step={0.1}
              value={inputs.acres}
              onChange={(e) => patch({ acres: Number(e.target.value) })}
              style={{ width: '100%', padding: '0.625rem', borderRadius: '0.625rem', border: '1px solid #cbd5e1', fontSize: '0.8125rem', boxSizing: 'border-box', background: '#f8fafc' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>Sowing Date (for GDD)</label>
            <input
              type="date"
              value={inputs.sowingDate}
              onChange={(e) => patch({ sowingDate: e.target.value })}
              style={{ width: '100%', padding: '0.625rem', borderRadius: '0.625rem', border: '1px solid #cbd5e1', fontSize: '0.8125rem', boxSizing: 'border-box', background: '#f8fafc' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>Soil Type / Texture</label>
            <select
              value={inputs.soilType}
              onChange={(e) => patch({ soilType: e.target.value })}
              style={{ width: '100%', padding: '0.625rem', borderRadius: '0.625rem', border: '1px solid #cbd5e1', fontSize: '0.8125rem', fontWeight: 600, background: '#f8fafc' }}
            >
              {SOILS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>Irrigation System</label>
            <select
              value={inputs.irrigationType}
              onChange={(e) => patch({ irrigationType: e.target.value })}
              style={{ width: '100%', padding: '0.625rem', borderRadius: '0.625rem', border: '1px solid #cbd5e1', fontSize: '0.8125rem', fontWeight: 600, background: '#f8fafc' }}
            >
              {IRRIG.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <IndiaLocationSelect
            value={inputs.locationHint || ''}
            onChange={(locationHint) => patch({ locationHint })}
            label="Location (GPS / Mandi Hub)"
          />
        </div>

        <button
          type="button"
          onClick={() => run(true)}
          disabled={loading}
          style={{
            width: '100%',
            marginTop: '1rem',
            background: loading ? '#94a3b8' : 'linear-gradient(135deg, #0284c7, #0369a1)',
            color: 'white',
            border: 'none',
            padding: '0.85rem',
            borderRadius: '0.75rem',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            boxShadow: '0 4px 14px rgba(2, 132, 199, 0.25)',
          }}
        >
          {loading ? (
            <>
              <Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} />
              Pulling Live ET0, Rainfall & GDD Phenology...
            </>
          ) : (
            <>
              <Navigation style={{ width: 18, height: 18 }} />
              Recalculate Live Water & Fertigation Budget
            </>
          )}
        </button>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem', color: '#991b1b', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}
      {aiError && (
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem', color: '#92400e', fontSize: '0.875rem' }}>
          {aiError}
        </div>
      )}

      {result && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {/* Nitrogen Runoff & 48h Weather Alert */}
          <div
            style={{
              background:
                result.ureaAlert.severity === 'ok'
                  ? '#f0fdf4'
                  : result.ureaAlert.severity === 'critical'
                    ? '#fef2f2'
                    : '#fffbeb',
              border: `1px solid ${alertColor}66`,
              borderLeft: `5px solid ${alertColor}`,
              borderRadius: '1rem',
              padding: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.35rem' }}>
              {result.ureaAlert.severity === 'ok' ? (
                <CheckCircle style={{ width: 20, height: 20, color: alertColor }} />
              ) : result.ureaAlert.severity === 'critical' ? (
                <CloudRain style={{ width: 20, height: 20, color: alertColor }} />
              ) : (
                <AlertTriangle style={{ width: 20, height: 20, color: alertColor }} />
              )}
              <strong style={{ color: '#0f172a', fontSize: '0.95rem' }}>{result.ureaAlert.title}</strong>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginLeft: 'auto' }}>
                {result.rainNext48Mm} mm Rain / 48h
              </span>
            </div>
            <p style={{ fontSize: '0.8125rem', color: '#334155', lineHeight: 1.55, margin: 0 }}>
              {result.ureaAlert.detail}
            </p>
          </div>

          {/* Core Dashboard Metric Bar */}
          <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', borderRadius: '1.25rem', padding: '1.5rem', color: 'white', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.75, marginBottom: '0.75rem' }}>
              LIVE SATELLITE & FAO-56 ENGINE · {result.location.label} · Updated {new Date(result.fetchedAt).toLocaleTimeString('en-IN')}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
              {/* Today Water */}
              <div>
                <div style={{ fontSize: '0.7rem', opacity: 0.7, textTransform: 'uppercase', fontWeight: 700 }}>Today Net Water</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 900 }}>{result.today.irrigateMm} mm</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                  {(result.today.litresPerAcre * result.acres).toLocaleString('en-IN')} L total
                </div>
              </div>

              {/* Pump Run-Time */}
              <div>
                <div style={{ fontSize: '0.7rem', opacity: 0.7, textTransform: 'uppercase', fontWeight: 700 }}>Pump Run-Time</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#38bdf8' }}>{result.today.pumpHours}</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                  {result.pumpAction.systemType} System
                </div>
              </div>

              {/* GDD Crop Stage */}
              <div>
                <div style={{ fontSize: '0.7rem', opacity: 0.7, textTransform: 'uppercase', fontWeight: 700 }}>Phenology Stage</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#4ade80' }}>{result.stage.name}</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                  {result.stage.gdd} GDD · {result.stage.das} DAS (Kc {result.stage.kc})
                </div>
              </div>

              {/* Ambient Weather & ET0 */}
              <div>
                <div style={{ fontSize: '0.7rem', opacity: 0.7, textTransform: 'uppercase', fontWeight: 700 }}>Live Evaporation</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>ET0 {result.today.et0Mm} mm</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                  {result.current.temp}°C · {result.current.humidity}% RH
                </div>
              </div>
            </div>
          </div>

          {/* Soil Moisture & Root Zone Water Balance Card */}
          <div style={{ background: 'white', borderRadius: '1.25rem', padding: '1.25rem', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Gauge style={{ width: 18, height: 18, color: '#0284c7' }} />
                <h4 style={{ fontWeight: 800, fontSize: '0.9375rem', color: '#1e293b', margin: 0 }}>
                  Soil Moisture & Root Zone Depletion (FAO-56 Water Balance)
                </h4>
              </div>
              <span style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '0.2rem 0.6rem',
                borderRadius: '9999px',
                background:
                  result.soilWaterBalance.depletionPct <= 0
                    ? '#dcfce7'
                    : result.soilWaterBalance.depletionPct > 50
                      ? '#fee2e2'
                      : '#e0f2fe',
                color:
                  result.soilWaterBalance.depletionPct <= 0
                    ? '#15803d'
                    : result.soilWaterBalance.depletionPct > 50
                      ? '#991b1b'
                      : '#0369a1',
              }}>
                {result.soilWaterBalance.moistureStatus}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Current Moisture</span>
                <p style={{ margin: '0.25rem 0 0', fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>
                  {result.soilWaterBalance.currentMoisturePct != null ? `${result.soilWaterBalance.currentMoisturePct}%` : 'Estimated'}
                  <span style={{ fontSize: '0.75rem', fontWeight: 500, color: '#64748b' }}> (FC: {result.soilWaterBalance.fieldCapacityPct}%, WP: {result.soilWaterBalance.wiltingPointPct}%)</span>
                </p>
              </div>

              <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Root Zone Depth</span>
                <p style={{ margin: '0.25rem 0 0', fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>
                  {result.soilWaterBalance.rootDepthCm} cm
                  <span style={{ fontSize: '0.75rem', fontWeight: 500, color: '#64748b' }}> (RAW: {result.soilWaterBalance.rawMm} mm)</span>
                </p>
              </div>

              <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Root Depletion</span>
                <p style={{ margin: '0.25rem 0 0', fontWeight: 800, fontSize: '1rem', color: result.soilWaterBalance.depletionPct > 50 ? '#dc2626' : '#0284c7' }}>
                  {result.soilWaterBalance.depletionPct}%
                  <span style={{ fontSize: '0.75rem', fontWeight: 500, color: '#64748b' }}> (MAD threshold = 50%)</span>
                </p>
              </div>
            </div>

            {/* Operating Window Note */}
            <p style={{ fontSize: '0.75rem', color: '#475569', margin: 0, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Clock style={{ width: 14, height: 14, color: '#0284c7', flexShrink: 0 }} />
              <strong>Operating Window:</strong> {result.pumpAction.operatingWindow}
            </p>
          </div>

          {/* Three-Column Technical Vitals */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem' }}>
            {/* FAO-56 Water Details */}
            <div style={{ background: 'white', borderRadius: '1rem', padding: '1.25rem', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                <Droplets style={{ width: 16, height: 16, color: '#0284c7' }} />
                <strong style={{ fontSize: '0.875rem', color: '#0f172a' }}>Water Budget (Today)</strong>
              </div>
              <p style={{ fontSize: '0.8125rem', color: '#475569', lineHeight: 1.5, margin: 0 }}>
                ET0 {result.today.et0Mm} mm × Kc {result.today.kc} = <strong>ETc {result.today.etcMm} mm</strong>.
                Rain {result.today.rainMm} mm (effective {result.today.effectiveRainMm} mm). Net irrigation: <strong>{result.today.irrigateMm} mm</strong> ({result.today.litresPerAcre.toLocaleString('en-IN')} L/acre).
              </p>
            </div>

            {/* Fertigation Details */}
            <div style={{ background: 'white', borderRadius: '1rem', padding: '1.25rem', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                <FlaskConical style={{ width: 16, height: 16, color: '#16a34a' }} />
                <strong style={{ fontSize: '0.875rem', color: '#0f172a' }}>
                  {result.dripFertigation.isDrip ? 'Drip Fertigation (WSF)' : 'Broadcast Nutrients'}
                </strong>
              </div>
              {result.dripFertigation.isDrip ? (
                <div style={{ fontSize: '0.8125rem', color: '#475569', lineHeight: 1.5 }}>
                  Grade: <strong>{result.dripFertigation.recommendedWsf}</strong> ({result.dripFertigation.wsfKgPerAcre} kg/acre today).
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
                    Venturi concentration: {result.dripFertigation.venturiRatio}
                  </div>
                </div>
              ) : (
                <p style={{ fontSize: '0.8125rem', color: '#475569', lineHeight: 1.5, margin: 0 }}>
                  Urea <strong>{result.today.ureaKg} kg</strong> · DAP <strong>{result.today.dapKg} kg</strong> · MOP <strong>{result.today.mopKg} kg/acre</strong>.
                  Scaled for soil test ({result.soil.nitrogen}/{result.soil.phosphorus}/{result.soil.potassium}).
                </p>
              )}
            </div>

            {/* Soil & 7-Day Totals */}
            <div style={{ background: 'white', borderRadius: '1rem', padding: '1.25rem', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                <Layers style={{ width: 16, height: 16, color: '#ca8a04' }} />
                <strong style={{ fontSize: '0.875rem', color: '#0f172a' }}>Soil & 7-Day Cumulative</strong>
              </div>
              <p style={{ fontSize: '0.8125rem', color: '#475569', lineHeight: 1.5, margin: 0 }}>
                {result.soil.source}. 7-day cumulative requirement: <strong>{result.weekTotals.irrigateMm} mm</strong> ({result.weekTotals.litres.toLocaleString('en-IN')} L) across {result.acres} acres.
              </p>
            </div>
          </div>

          {/* Drip 20-60-20 Flushing Protocol (if Drip) */}
          {result.dripFertigation.isDrip && (
            <div style={{ background: '#f0fdf4', borderRadius: '1rem', padding: '1rem 1.25rem', border: '1px solid #bbf7d0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <Sparkles style={{ width: 16, height: 16, color: '#16a34a' }} />
                <strong style={{ fontSize: '0.8125rem', color: '#166534' }}>Drip Fertigation 20-60-20 Injection Protocol</strong>
              </div>
              <p style={{ fontSize: '0.8125rem', color: '#14532d', margin: 0, lineHeight: 1.5 }}>
                {result.pumpAction.dripFlushProtocol}
              </p>
            </div>
          )}

          {/* 7-Day Detailed Budget Table */}
          <div style={{ background: 'white', borderRadius: '1.25rem', padding: '1.25rem', border: '1px solid #e2e8f0' }}>
            <h4 style={{ fontWeight: 800, marginBottom: '0.75rem', color: '#0f172a', fontSize: '0.9375rem' }}>
              7-Day Dynamic Water & Fertigation Plan
            </h4>
            <div style={{ display: 'grid', gap: '0.4rem' }}>
              {result.week.map((d) => (
                <div
                  key={d.date}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '80px 1fr auto',
                    gap: '0.75rem',
                    alignItems: 'center',
                    background: d.delayUrea ? '#fff7ed' : d.skipIrrigation ? '#ecfeff' : '#f8fafc',
                    borderRadius: '0.625rem',
                    padding: '0.65rem 0.875rem',
                    fontSize: '0.8125rem',
                    border: '1px solid rgba(0,0,0,0.03)',
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 700, color: '#0f172a', display: 'block' }}>{d.weekday}</span>
                    <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{d.date.slice(5)}</span>
                  </div>

                  <div>
                    <span style={{ color: '#334155', fontWeight: 600 }}>
                      Irrigate: {d.irrigateMm} mm ({d.pumpHours}) · Rain: {d.rainMm} mm
                    </span>
                    <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block' }}>
                      {result.dripFertigation.isDrip
                        ? `WSF ${d.wsfGrade || '19-19-19'}: ${d.wsfKgPerAcre} kg/ac`
                        : `Urea: ${d.ureaKg} kg · DAP: ${d.dapKg} kg · MOP: ${d.mopKg} kg/ac`}
                    </span>
                  </div>

                  <span
                    style={{
                      color: d.delayUrea ? '#c2410c' : d.skipIrrigation ? '#0e7490' : '#15803d',
                      background: d.delayUrea ? '#ffedd5' : d.skipIrrigation ? '#cffafe' : '#dcfce7',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '9999px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {d.delayUrea ? 'Hold Urea' : d.skipIrrigation ? 'Skip Water' : 'On Plan'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Field Sequence */}
          {(fieldActions.length > 0 || aiNotes.length > 0) && (
            <div style={{ background: 'white', borderRadius: '1.25rem', padding: '1.25rem', border: '1px solid #e2e8f0' }}>
              <h4 style={{ fontWeight: 800, fontSize: '0.9375rem', color: '#1e293b', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sprout style={{ width: 18, height: 18, color: '#0284c7' }} />
                AI Field Operation Sequence {aiBusy ? '(Updating...)' : ''}
              </h4>
              <div style={{ display: 'grid', gap: '0.4rem', marginBottom: '0.5rem' }}>
                {fieldActions.map((a, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <span style={{
                      background: '#e0f2fe',
                      color: '#0369a1',
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      flexShrink: 0,
                      marginTop: 2,
                    }}>
                      {i + 1}
                    </span>
                    <p style={{ fontSize: '0.8125rem', color: '#334155', margin: 0, lineHeight: 1.5 }}>{a}</p>
                  </div>
                ))}
              </div>
              {aiNotes.map((n, i) => (
                <p key={`n${i}`} style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.25rem 0 0', paddingLeft: '1.75rem' }}>
                  ℹ️ {n}
                </p>
              ))}
            </div>
          )}

          {/* PDF Report Button */}
          <PdfReportButton
            title="Irrigation & Fertigation Live Schedule"
            subtitle={`${result.crop} · ${result.location.label}`}
            filename="AgroLens-Irrigation-Fertigation-Report"
            {...irrigationReport(result, [...fieldActions, ...aiNotes])}
          />
        </div>
      )}
    </div>
  );
};

export default IrrigationEngine;
