import React, { useMemo, useState } from 'react';
import {
  Wind,
  Loader2,
  Sparkles,
  Clock,
  Flame,
  ShieldCheck,
  Download,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Droplets,
  Thermometer,
  ShieldAlert,
  Info,
  Check,
  Calendar,
  Sun,
  Truck,
  Scale,
  Leaf,
  DollarSign,
  Copy,
  Camera,
  FileText,
} from 'lucide-react';
import { PageHeader } from './PageHeader';
import { useLanguage } from '../contexts/LanguageContext';
import { GeminiStatus } from './GeminiStatus';
import PdfReportButton from './PdfReportButton';
import {
  sprayWindowReport,
  harvestClockReport,
  stubbleCommandReport,
  claimKitReport,
  FEATURE_KEYS,
  saveLastAnalysis,
  downloadPdfReport,
} from '../services/pdfReport';
import {
  analyzeClaimKitAi,
  analyzeHarvestClockAi,
  analyzeSprayWindowAi,
  analyzeStubbleAi,
} from '../services/geminiService';
import {
  loadClaimKit,
  loadHarvestClock,
  loadSprayWindow,
  loadStubblePlan,
  type ClaimKitResult,
  type HarvestClockResult,
  type SprayWindowResult,
  type StubblePlan,
} from '../services/uniqueFieldTools';

const profile = () => {
  try { return JSON.parse(localStorage.getItem('agrolens_farmer_profile') || '{}'); } catch { return {}; }
};

const AiBlock = ({ headline, verdict, insights, actions }: { headline: string; verdict: string; insights: string[]; actions: string[] }) => (
  <div className="al-card" style={{ padding: '1.1rem', marginTop: '1rem' }}>
    <div className="al-stat-l" style={{ marginBottom: 6 }}>GEMINI FIELD PLAN</div>
    <h3 style={{ fontWeight: 800, marginBottom: 6 }}>{headline}</h3>
    {verdict && <p style={{ fontSize: 14, fontWeight: 700, color: '#15803d', marginBottom: 8 }}>{verdict}</p>}
    {insights.map((t, i) => <p key={i} style={{ fontSize: 13, color: '#475569', lineHeight: 1.5, padding: '0.15rem 0' }}>{t}</p>)}
    {actions.length > 0 && (
      <div style={{ marginTop: 10 }}>
        {actions.map((t, i) => <p key={i} style={{ fontSize: 13, color: '#0f172a', lineHeight: 1.5 }}>{i + 1}. {t}</p>)}
      </div>
    )}
  </div>
);

export const SprayWindowGuard: React.FC = () => {
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<SprayWindowResult | null>(null);
  const [ai, setAi] = useState<any>(null);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const spray = await loadSprayWindow();
      setData(spray);
      saveLastAnalysis(FEATURE_KEYS.sprayWindow, spray);
      setAi(
        await analyzeSprayWindowAi(
          JSON.stringify({
            place: spray.location.label,
            now: spray.now,
            rain_next_6h_mm: spray.rainNext6Mm,
            next_go_slot: spray.nextGo,
            best_window: spray.bestWindow,
            cibrc_safety_guidelines: spray.cibrcSafetyGuidelines,
            next_18_hours: spray.hours.map((h) => ({
              slot: h.hourLabel,
              wind: h.windKmh,
              rain: h.rainMm,
              rh: h.rh,
              temp: h.temp,
              deltaT: h.deltaT,
              deltaTStatus: h.deltaTStatus,
              inversionRisk: h.inversionRisk,
              recommendedNozzle: h.recommendedNozzle,
              verdict: h.verdict,
            })),
          }),
          language
        )
      );
    } catch (e: any) {
      setError(e?.message || 'Spray window analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const color = (v: string) => (v === 'GO' ? '#16a34a' : v === 'NO' ? '#dc2626' : '#d97706');
  const bgBadge = (v: string) => (v === 'GO' ? '#dcfce7' : v === 'NO' ? '#fee2e2' : '#fef3c7');

  const deltaTStyle = (status: string) => {
    if (status.includes('Ideal')) return { bg: '#dcfce7', text: '#15803d', border: '#86efac' };
    if (status.includes('Low')) return { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' };
    if (status.includes('Marginal')) return { bg: '#fef3c7', text: '#b45309', border: '#fde68a' };
    return { bg: '#fee2e2', text: '#b91c1c', border: '#fca5a5' };
  };

  return (
    <div>
      <PageHeader
        icon={Wind}
        title="Spray Window Guard"
        subtitle="Zero-hallucination spray decision engine powered by CIBRC & FAO Agricultural Meteorology standards, Delta-T (ΔT) evaporative stress, and thermal inversion protection."
        gradient="linear-gradient(145deg, #0ea5e9, #0369a1)"
        action={
          data ? (
            <div style={{ minWidth: 260 }}>
              <PdfReportButton
                title="Agro-Chemical Spray Safety Execution Order"
                subtitle={`${data.location.label} — Verdict: ${data.now.verdict}`}
                filename="AgroLens-Spray-Window"
                {...sprayWindowReport(data)}
              />
            </div>
          ) : undefined
        }
      />
      <GeminiStatus />

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '1rem 0', flexWrap: 'wrap' }}>
        <button className="al-btn al-btn-primary" onClick={run} disabled={loading} style={{ padding: '0.65rem 1.3rem', fontSize: '0.95rem' }}>
          {loading ? (
            <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} />
          ) : (
            <Sparkles style={{ width: 16, height: 16 }} />
          )}
          {loading ? 'Calculating atmospheric physics & Delta-T...' : 'Check Live Spray Window'}
        </button>
        <span style={{ fontSize: 12, color: '#64748b' }}>
          Enforces CIBRC drift limits, ASABE S572.1 droplet classification & Stull wet-bulb physics
        </span>
      </div>

      {error && (
        <div className="al-card" style={{ padding: 14, color: '#991b1b', background: '#fef2f2', border: '1px solid #fecaca', marginBottom: 12 }}>
          {error}
        </div>
      )}

      {data?.now && (
        <>
          {/* Main Current Hour Verdict Card */}
          <div
            className="al-card"
            style={{
              padding: '1.25rem',
              marginBottom: 16,
              borderLeft: `6px solid ${color(data.now.verdict)}`,
              background: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className="al-stat-l" style={{ fontSize: 12, letterSpacing: '0.05em' }}>CURRENT ATMOSPHERIC VERDICT</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '2px 10px',
                      borderRadius: 12,
                      fontSize: 12,
                      fontWeight: 700,
                      backgroundColor: bgBadge(data.now.verdict),
                      color: color(data.now.verdict),
                    }}
                  >
                    {data.now.verdict === 'GO' && <CheckCircle2 style={{ width: 14, height: 14 }} />}
                    {data.now.verdict === 'CAUTION' && <AlertTriangle style={{ width: 14, height: 14 }} />}
                    {data.now.verdict === 'NO' && <XCircle style={{ width: 14, height: 14 }} />}
                    {data.now.verdict === 'GO' ? 'SAFE TO SPRAY' : data.now.verdict === 'CAUTION' ? 'SPRAY WITH CAUTION' : 'DO NOT SPRAY'}
                  </span>
                </div>
                <div style={{ fontSize: 32, fontWeight: 900, color: color(data.now.verdict), lineHeight: 1.1 }}>
                  {data.now.verdict}
                </div>
                <div style={{ fontSize: 13, color: '#64748b', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin style={{ width: 13, height: 13, color: '#0ea5e9' }} /> {data.location.label}
                  <span style={{ margin: '0 4px', color: '#cbd5e1' }}>•</span>
                  <span>{data.now.hourLabel}</span>
                </div>
              </div>

              {/* Nozzle Recommendation Pill */}
              <div
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  maxWidth: 320,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: 2 }}>
                  Recommended Nozzle Tip
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>
                  {data.now.recommendedNozzle}
                </div>
              </div>
            </div>

            {/* Reasons List */}
            {data.now.reasons && data.now.reasons.length > 0 && (
              <div style={{ marginTop: 12, padding: '8px 12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Atmospheric Considerations:
                </div>
                {data.now.reasons.map((r, i) => (
                  <div key={i} style={{ fontSize: 13, color: '#475569', display: 'flex', alignItems: 'flex-start', gap: 6, margin: '2px 0' }}>
                    <span style={{ color: color(data.now.verdict) }}>•</span>
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            )}

            {/* 4 Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 16 }}>
              {/* Delta-T Card */}
              <div
                style={{
                  padding: 12,
                  borderRadius: 8,
                  border: `1px solid ${deltaTStyle(data.now.deltaTStatus).border}`,
                  background: deltaTStyle(data.now.deltaTStatus).bg,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>DELTA-T (ΔT)</span>
                  <Thermometer style={{ width: 14, height: 14, color: deltaTStyle(data.now.deltaTStatus).text }} />
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: deltaTStyle(data.now.deltaTStatus).text, marginTop: 2 }}>
                  {data.now.deltaT}°C
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: deltaTStyle(data.now.deltaTStatus).text, marginTop: 2 }}>
                  {data.now.deltaTStatus}
                </div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                  Wet-bulb evaporative stress (Optimal: 2–8°C)
                </div>
              </div>

              {/* Wind Speed Card */}
              <div style={{ padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>WIND SPEED</span>
                  <Wind style={{ width: 14, height: 14, color: '#0284c7' }} />
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', marginTop: 2 }}>
                  {data.now.windKmh} <span style={{ fontSize: 13, fontWeight: 600 }}>km/h</span>
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, color: data.now.windKmh < 3 ? '#dc2626' : data.now.windKmh > 15 ? '#dc2626' : '#16a34a', marginTop: 2 }}>
                  {data.now.windKmh < 3 ? 'Calm (Inversion Hazard)' : data.now.windKmh > 15 ? 'High (Drift Hazard)' : 'Safe (3.2 – 15 km/h)'}
                </div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                  CIBRC & ASABE drift window
                </div>
              </div>

              {/* Rain & Fastness Card */}
              <div style={{ padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>RAIN & FASTNESS</span>
                  <Droplets style={{ width: 14, height: 14, color: '#0284c7' }} />
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', marginTop: 2 }}>
                  {data.now.rainMm} <span style={{ fontSize: 13, fontWeight: 600 }}>mm</span>
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, color: data.now.rainFastnessHours >= 4 ? '#16a34a' : data.now.rainFastnessHours >= 2 ? '#d97706' : '#dc2626', marginTop: 2 }}>
                  {data.now.rainFastnessHours >= 6 ? 'Safe (>6h rain-free window)' : data.now.rainFastnessHours === 0 ? 'Active Rain (Wash-off hazard)' : `${data.now.rainFastnessHours}h until expected rain`}
                </div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                  Systemic chemicals need 2–4h drying
                </div>
              </div>

              {/* Temp & RH Card */}
              <div style={{ padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>TEMP & HUMIDITY</span>
                  <Thermometer style={{ width: 14, height: 14, color: '#0284c7' }} />
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', marginTop: 2 }}>
                  {data.now.temp}°C
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#334155', marginTop: 2 }}>
                  Relative Humidity: {data.now.rh}%
                </div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                  Optimal: 15–28°C, RH &gt; 50%
                </div>
              </div>
            </div>
          </div>

          {/* Inversion Warning Banner (Critical Safety) */}
          {data.now.inversionRisk.includes('High') && (
            <div
              className="al-card"
              style={{
                padding: '1rem',
                marginBottom: 16,
                background: '#fef2f2',
                border: '1px solid #fca5a5',
                display: 'flex',
                gap: 12,
                alignItems: 'flex-start',
              }}
            >
              <ShieldAlert style={{ width: 24, height: 24, color: '#dc2626', flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#991b1b' }}>
                  SURFACE TEMPERATURE INVERSION HAZARD DETECTED
                </div>
                <div style={{ fontSize: 13, color: '#7f1d1d', lineHeight: 1.5, marginTop: 4 }}>
                  Ultra-calm wind (&lt;3 km/h) during night or early morning traps cool air below warm air. Droplets will NOT deposit into the crop canopy; instead, they remain suspended as a dense chemical fog that drifts laterally over long distances onto water bodies and neighboring crops. <strong>Spraying is strictly prohibited under inversion conditions.</strong>
                </div>
              </div>
            </div>
          )}

          {/* Best Continuous Window Banner */}
          {data.bestWindow ? (
            <div
              className="al-card"
              style={{
                padding: '1rem',
                marginBottom: 16,
                background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
                border: '1px solid #86efac',
                display: 'flex',
                gap: 12,
                alignItems: 'center',
              }}
            >
              <Sparkles style={{ width: 24, height: 24, color: '#16a34a', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Best Continuous Spray Window
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#14532d', marginTop: 2 }}>
                  {data.bestWindow.startLabel} — {data.bestWindow.endLabel}
                </div>
                <div style={{ fontSize: 13, color: '#166534', marginTop: 2 }}>
                  {data.bestWindow.summary}
                </div>
              </div>
            </div>
          ) : data.nextGo ? (
            <div
              className="al-card"
              style={{
                padding: '1rem',
                marginBottom: 16,
                background: '#fffbeb',
                border: '1px solid #fde68a',
                display: 'flex',
                gap: 12,
                alignItems: 'center',
              }}
            >
              <Clock style={{ width: 22, height: 22, color: '#d97706', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#92400e' }}>
                  Next Safe Window Starts at {data.nextGo.hourLabel}
                </div>
                <div style={{ fontSize: 13, color: '#b45309' }}>
                  Current conditions do not meet full CIBRC safety criteria. Delay spray until atmospheric stability is restored.
                </div>
              </div>
            </div>
          ) : (
            <div
              className="al-card"
              style={{
                padding: '1rem',
                marginBottom: 16,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'flex',
                gap: 12,
                alignItems: 'center',
              }}
            >
              <Info style={{ width: 22, height: 22, color: '#64748b', flexShrink: 0 }} />
              <div style={{ fontSize: 13, color: '#475569' }}>
                No continuous safe spray window detected in the upcoming 18 hours due to adverse wind, rain, or evaporative stress. Please re-check later.
              </div>
            </div>
          )}

          {/* 18-Hour Forecast Timeline */}
          <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div className="al-stat-l">18-HOUR ATMOSPHERIC SPRAY TIMELINE</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>Includes Delta-T (ΔT) & Nozzle Selection</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(135px, 1fr))', gap: 10 }}>
              {data.hours.map((h) => (
                <div
                  key={h.time}
                  className="al-stat"
                  style={{
                    borderColor: `${color(h.verdict)}44`,
                    background: h.verdict === 'GO' ? '#f0fdf4' : h.verdict === 'NO' ? '#fef2f2' : '#fffbeb',
                    padding: '10px 8px',
                    textAlign: 'center',
                  }}
                >
                  <div className="al-stat-l" style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>{h.hourLabel}</div>
                  <div className="al-stat-v" style={{ color: color(h.verdict), fontSize: 16, fontWeight: 800, margin: '4px 0' }}>
                    {h.verdict}
                  </div>
                  <div style={{ fontSize: 11, color: '#475569', fontWeight: 600 }}>
                    {h.windKmh} km/h • {h.rainMm} mm
                  </div>
                  <div style={{ fontSize: 11, color: '#0369a1', marginTop: 2 }}>
                    ΔT: {h.deltaT}°C
                  </div>
                  {h.inversionRisk.includes('High') && (
                    <div style={{ fontSize: 10, color: '#dc2626', fontWeight: 700, marginTop: 2 }}>
                      ⚠️ Inversion
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* CIBRC & FAO Agro-Meteorological Safety Protocols */}
          {data.cibrcSafetyGuidelines && data.cibrcSafetyGuidelines.length > 0 && (
            <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <ShieldCheck style={{ width: 18, height: 18, color: '#16a34a' }} />
                <h4 style={{ fontWeight: 800, fontSize: 14, color: '#0f172a', margin: 0 }}>
                  CIBRC & FAO Standard Operating Procedures (SOP)
                </h4>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 8 }}>
                {data.cibrcSafetyGuidelines.map((guide, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8,
                      fontSize: 12,
                      color: '#334155',
                      lineHeight: 1.45,
                      background: '#ffffff',
                      padding: '8px 10px',
                      borderRadius: 6,
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <Check style={{ width: 14, height: 14, color: '#16a34a', flexShrink: 0, marginTop: 2 }} />
                    <span>{guide}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {ai && <AiBlock {...ai} />}
    </div>
  );
};

export const HarvestClock: React.FC = () => {
  const { language } = useLanguage();
  const p = useMemo(() => profile(), []);
  const [crop, setCrop] = useState(p.primaryCrops?.[0] || 'Wheat');
  const [sowing, setSowing] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 120);
    return d.toISOString().slice(0, 10);
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<HarvestClockResult | null>(null);
  const [ai, setAi] = useState<any>(null);

  const currentEstimatedDas = useMemo(() => {
    const sow = new Date(sowing);
    return Math.max(0, Math.round((Date.now() - sow.getTime()) / 86400000));
  }, [sowing]);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const clock = await loadHarvestClock(crop, sowing);
      setData(clock);
      saveLastAnalysis(FEATURE_KEYS.harvestClock, clock);
      setAi(
        await analyzeHarvestClockAi(
          JSON.stringify({
            location: clock.location.label,
            crop: clock.crop,
            sowingDate: clock.sowingDate,
            das: clock.das,
            maturityPercent: clock.maturityPercent,
            phenologyStage: clock.phenologyStage,
            window: clock.window,
            rainNext7Mm: clock.rainNext7Mm,
            wetDays: clock.wetDays,
            maxTemp: clock.maxTemp,
            stage: clock.stage,
            soilConditionSummary: clock.soilConditionSummary,
            preHarvestSproutingRisk: clock.preHarvestSproutingRisk,
            grainShatteringRisk: clock.grainShatteringRisk,
            mandiMoistureAdvisory: clock.mandiMoistureAdvisory,
            optimalHarvestDays: clock.optimalHarvestDays,
            dailyMatrix: clock.next7Days.map((d) => ({
              day: d.dayLabel,
              suitability: d.suitability,
              rainMm: d.rainMm,
              rainProb: d.rainProb,
              sunHours: d.sunHours,
              soilTrafficability: d.soilTrafficability,
              grainDryingPotential: d.grainDryingPotential,
            })),
          }),
          language
        )
      );
    } catch (e: any) {
      setError(e?.message || 'Harvest clock analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const stageColor = (s: string) => {
    if (s.includes('Harvest window')) return '#16a34a';
    if (s.includes('Hold for rain')) return '#d97706';
    if (s.includes('Overdue')) return '#dc2626';
    return '#0284c7';
  };

  const stageBg = (s: string) => {
    if (s.includes('Harvest window')) return '#dcfce7';
    if (s.includes('Hold for rain')) return '#fef3c7';
    if (s.includes('Overdue')) return '#fee2e2';
    return '#e0f2fe';
  };

  const suitabilityStyle = (s: string) => {
    if (s === 'OPTIMAL') return { bg: '#dcfce7', text: '#15803d', border: '#86efac' };
    if (s === 'MODERATE') return { bg: '#fef3c7', text: '#b45309', border: '#fde68a' };
    return { bg: '#fee2e2', text: '#b91c1c', border: '#fca5a5' };
  };

  return (
    <div>
      <PageHeader
        icon={Clock}
        title="Harvest Clock"
        subtitle="Zero-hallucination crop maturity and harvest timing engine based on ICAR/FAO phenology, days-after-sowing (DAS), 7-day weather matrix, combine trafficability, and Mandi moisture standards."
        gradient="linear-gradient(145deg, #f59e0b, #d97706)"
        action={
          data ? (
            <div style={{ minWidth: 260 }}>
              <PdfReportButton
                title="Harvest Clock Readiness Report"
                subtitle={`${data.crop} — ${data.maturityPercent}% Maturity (${data.window})`}
                filename={`AgroLens-Harvest-${data.crop}`}
                {...harvestClockReport(data)}
              />
            </div>
          ) : undefined
        }
      />
      <GeminiStatus />

      {/* Inputs Form */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, margin: '1rem 0' }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
          Crop Variety
          <select
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
            style={{
              display: 'block',
              width: '100%',
              marginTop: 4,
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              backgroundColor: '#fff',
            }}
          >
            {['Wheat', 'Rice', 'Cotton', 'Maize', 'Soybean', 'Mustard', 'Chickpea', 'Groundnut', 'Sugarcane'].map((c) => (
              <option key={c} value={c}>
                {c === 'Wheat'
                  ? 'Wheat (Kanak / Gehun)'
                  : c === 'Rice'
                    ? 'Rice / Paddy (Dhan)'
                    : c === 'Cotton'
                      ? 'Cotton (Kapas / Narma)'
                      : c === 'Maize'
                        ? 'Maize (Makka)'
                        : c === 'Mustard'
                          ? 'Mustard / Rapeseed (Sarson)'
                          : c === 'Chickpea'
                            ? 'Chickpea / Gram (Chana)'
                            : c === 'Groundnut'
                              ? 'Groundnut / Peanut (Moongphali)'
                              : c === 'Sugarcane'
                                ? 'Sugarcane (Ganna)'
                                : c}
              </option>
            ))}
          </select>
        </label>

        <label style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
          Sowing Date (or Nursery Transplanting)
          <div style={{ position: 'relative' }}>
            <input
              type="date"
              value={sowing}
              onChange={(e) => setSowing(e.target.value)}
              style={{
                display: 'block',
                width: '100%',
                marginTop: 4,
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                fontSize: 14,
                backgroundColor: '#fff',
              }}
            />
          </div>
          <span style={{ fontSize: 11, color: '#64748b', marginTop: 2, display: 'inline-block' }}>
            Current Age: <strong>{currentEstimatedDas} Days After Sowing (DAS)</strong>
          </span>
        </label>
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
        <button
          className="al-btn al-btn-primary"
          onClick={run}
          disabled={loading}
          style={{ padding: '0.65rem 1.3rem', fontSize: '0.95rem' }}
        >
          {loading ? (
            <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} />
          ) : (
            <Sparkles style={{ width: 16, height: 16 }} />
          )}
          {loading ? 'Evaluating Crop Phenology & 7-Day Matrix...' : 'Read Harvest Clock'}
        </button>
        <span style={{ fontSize: 12, color: '#64748b' }}>
          Analyzes GDD accumulation, combine bogging risk, PHS sprouting, and moisture caps
        </span>
      </div>

      {error && (
        <div className="al-card" style={{ padding: 14, color: '#991b1b', background: '#fef2f2', border: '1px solid #fecaca', marginBottom: 16 }}>
          {error}
        </div>
      )}

      {data && (
        <>
          {/* Main Hero Card */}
          <div
            className="al-card"
            style={{
              padding: '1.25rem',
              marginBottom: 16,
              borderLeft: `6px solid ${stageColor(data.stage)}`,
              background: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className="al-stat-l" style={{ fontSize: 12, letterSpacing: '0.05em' }}>HARVEST READINESS STATUS</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '2px 10px',
                      borderRadius: 12,
                      fontSize: 12,
                      fontWeight: 700,
                      backgroundColor: stageBg(data.stage),
                      color: stageColor(data.stage),
                    }}
                  >
                    {data.stage === 'Harvest window' && <CheckCircle2 style={{ width: 14, height: 14 }} />}
                    {data.stage === 'Hold for rain' && <AlertTriangle style={{ width: 14, height: 14 }} />}
                    {data.stage === 'Overdue — harvest now' && <Flame style={{ width: 14, height: 14 }} />}
                    {data.stage === 'Too early' && <Clock style={{ width: 14, height: 14 }} />}
                    {data.stage.toUpperCase()}
                  </span>
                </div>
                <div style={{ fontSize: 26, fontWeight: 900, color: '#0f172a', lineHeight: 1.2 }}>
                  {data.profile.name} — {data.phenologyStage}
                </div>
                <div style={{ fontSize: 13, color: '#64748b', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin style={{ width: 13, height: 13, color: '#0ea5e9' }} /> {data.location.label}
                  <span style={{ margin: '0 4px', color: '#cbd5e1' }}>•</span>
                  <span>Sown: {data.sowingDate} ({data.das} DAS)</span>
                </div>
              </div>

              {/* Optimal Cutting Days Pill */}
              <div
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  minWidth: 200,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: 2 }}>
                  Optimal Cutting Days (Next 7D)
                </div>
                <div style={{ fontSize: 14, fontWeight: 800, color: data.optimalHarvestDays.length > 0 ? '#15803d' : '#b45309' }}>
                  {data.optimalHarvestDays.length > 0 ? `${data.optimalHarvestDays.length} Dry Days Available` : 'No Safe Day (Rain Hold)'}
                </div>
                {data.optimalHarvestDays.length > 0 && (
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                    {data.optimalHarvestDays.slice(0, 2).join(', ')}
                  </div>
                )}
              </div>
            </div>

            {/* Maturity Progress Bar */}
            <div style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 4 }}>
                <span>Crop Maturity Progress ({data.maturityPercent}%)</span>
                <span>Target Peak: {data.profile.dasWindow.peak} DAS (Window: {data.window.min}–{data.window.max} DAS)</span>
              </div>
              <div style={{ width: '100%', height: 10, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.min(100, data.maturityPercent)}%`,
                    height: '100%',
                    background:
                      data.maturityPercent < 85
                        ? '#0284c7'
                        : data.maturityPercent <= 110
                          ? '#16a34a'
                          : '#ea580c',
                    borderRadius: 99,
                    transition: 'width 0.6s ease-in-out',
                  }}
                />
              </div>
            </div>

            {/* 4 Diagnostic Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 16 }}>
              <div style={{ padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>CROP AGE (DAS)</span>
                  <Calendar style={{ width: 14, height: 14, color: '#0284c7' }} />
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', marginTop: 2 }}>
                  {data.das} <span style={{ fontSize: 13, fontWeight: 600 }}>DAS</span>
                </div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                  Window: {data.window.min}–{data.window.max} DAS
                </div>
              </div>

              <div style={{ padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>7-DAY RAINFALL</span>
                  <Droplets style={{ width: 14, height: 14, color: '#0284c7' }} />
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: data.rainNext7Mm >= 15 ? '#dc2626' : '#0f172a', marginTop: 2 }}>
                  {data.rainNext7Mm} <span style={{ fontSize: 13, fontWeight: 600 }}>mm</span>
                </div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                  {data.wetDays} wet day(s) predicted
                </div>
              </div>

              <div style={{ padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>SUNSHINE & DRYING</span>
                  <Sun style={{ width: 14, height: 14, color: '#d97706' }} />
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', marginTop: 2 }}>
                  {data.avgSunHours} <span style={{ fontSize: 13, fontWeight: 600 }}>hrs/day</span>
                </div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                  Max Temp: {data.maxTemp}°C
                </div>
              </div>

              <div style={{ padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>QUALITY RISKS</span>
                  <ShieldAlert style={{ width: 14, height: 14, color: data.preHarvestSproutingRisk.includes('High') ? '#dc2626' : '#16a34a' }} />
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: data.preHarvestSproutingRisk.includes('High') ? '#dc2626' : '#15803d', marginTop: 4 }}>
                  PHS Sprouting: {data.preHarvestSproutingRisk}
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: data.grainShatteringRisk.includes('High') ? '#dc2626' : '#15803d', marginTop: 2 }}>
                  Shattering: {data.grainShatteringRisk}
                </div>
              </div>
            </div>
          </div>

          {/* Soil Trafficability Alert */}
          <div
            className="al-card"
            style={{
              padding: '1rem',
              marginBottom: 16,
              background: data.soilConditionSummary.includes('Wet') ? '#fffbeb' : '#f0fdf4',
              border: `1px solid ${data.soilConditionSummary.includes('Wet') ? '#fde68a' : '#bbf7d0'}`,
              display: 'flex',
              gap: 12,
              alignItems: 'center',
            }}
          >
            <Truck style={{ width: 22, height: 22, color: data.soilConditionSummary.includes('Wet') ? '#d97706' : '#16a34a', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: data.soilConditionSummary.includes('Wet') ? '#92400e' : '#14532d' }}>
                Combine Harvester & Tractor Trafficability
              </div>
              <div style={{ fontSize: 12, color: data.soilConditionSummary.includes('Wet') ? '#b45309' : '#166534', marginTop: 2 }}>
                {data.soilConditionSummary}
              </div>
            </div>
          </div>

          {/* 7-Day Day-by-Day Harvest Decision Matrix */}
          <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <div className="al-stat-l">7-DAY HARVEST SUITABILITY MATRIX</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Daily combine cutting window, rain probability, sunshine, and soil firmness</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 12, background: '#dcfce7', color: '#15803d', fontWeight: 700 }}>OPTIMAL (Cut)</span>
                <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 12, background: '#fef3c7', color: '#b45309', fontWeight: 700 }}>MODERATE (Afternoon)</span>
                <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 12, background: '#fee2e2', color: '#b91c1c', fontWeight: 700 }}>UNFAVORABLE (Hold)</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
              {data.next7Days.map((d) => {
                const sStyle = suitabilityStyle(d.suitability);
                return (
                  <div
                    key={d.date}
                    className="al-stat"
                    style={{
                      borderColor: sStyle.border,
                      background: sStyle.bg,
                      padding: '10px 8px',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>{d.dayLabel}</div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: sStyle.text, margin: '4px 0' }}>
                      {d.suitability}
                    </div>
                    <div style={{ fontSize: 11, color: '#334155', fontWeight: 600 }}>
                      {d.tMax}°C / {d.tMin}°C
                    </div>
                    <div style={{ fontSize: 11, color: '#0369a1', marginTop: 2 }}>
                      {d.rainMm} mm ({d.rainProb}% rain)
                    </div>
                    <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>
                      ☀️ {d.sunHours} hrs sun
                    </div>
                    <div
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: d.soilTrafficability.includes('Mud') ? '#dc2626' : d.soilTrafficability.includes('Soft') ? '#b45309' : '#15803d',
                        marginTop: 4,
                        padding: '2px 4px',
                        borderRadius: 4,
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      {d.soilTrafficability}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mandi Moisture Standard & Economic Protection Card */}
          <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Scale style={{ width: 18, height: 18, color: '#0284c7' }} />
              <h4 style={{ fontWeight: 800, fontSize: 14, color: '#0f172a', margin: 0 }}>
                Grain Moisture & Mandi Economic Standards
              </h4>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginTop: 8 }}>
              <div style={{ background: '#fff', padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>RECOMMENDED HARVEST MOISTURE</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginTop: 2 }}>
                  {data.mandiMoistureAdvisory.recommendedHarvestMoisture}
                </div>
              </div>
              <div style={{ background: '#fff', padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>MANDI ACCEPTANCE CAP</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#dc2626', marginTop: 2 }}>
                  {data.mandiMoistureAdvisory.mandiCutoff}
                </div>
              </div>
              <div style={{ background: '#fff', padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>SAFE STORAGE TARGET</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#16a34a', marginTop: 2 }}>
                  {data.mandiMoistureAdvisory.safeStorageMoisture}
                </div>
              </div>
            </div>
            <p style={{ fontSize: 12, color: '#475569', marginTop: 8, lineHeight: 1.45 }}>
              {data.mandiMoistureAdvisory.economicImpactNote}
            </p>
          </div>

          {/* Maturity Signs Checklist & Machinery Calibration */}
          <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16 }}>
            <h4 style={{ fontWeight: 800, fontSize: 14, color: '#0f172a', marginBottom: 8 }}>
              Physiological Maturity Indicators & Harvester Calibration
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Field Visual Check:</div>
                {data.profile.maturitySigns.map((sign, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 12, color: '#475569', margin: '4px 0' }}>
                    <Check style={{ width: 14, height: 14, color: '#16a34a', flexShrink: 0, marginTop: 2 }} />
                    <span>{sign}</span>
                  </div>
                ))}
              </div>
              <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>Machinery & Stubble Protocol:</div>
                <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.5 }}>
                  {data.profile.machineryGuidance}
                </div>
              </div>
            </div>
          </div>

          {/* Recommended Operational Steps */}
          {data.recommendedActions && data.recommendedActions.length > 0 && (
            <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16, background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <CheckCircle2 style={{ width: 18, height: 18, color: '#16a34a' }} />
                <h4 style={{ fontWeight: 800, fontSize: 14, color: '#14532d', margin: 0 }}>
                  Immediate Operational Action Plan
                </h4>
              </div>
              {data.recommendedActions.map((action, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 13, color: '#166534', margin: '4px 0' }}>
                  <span style={{ fontWeight: 700 }}>{idx + 1}.</span>
                  <span>{action}</span>
                </div>
              ))}
            </div>
          )}

          <p className="al-sub" style={{ marginTop: 10, fontSize: 13, color: '#64748b' }}>
            {data.note}
          </p>
        </>
      )}

      {ai && <AiBlock {...ai} />}
    </div>
  );
};

export const StubbleCommand: React.FC = () => {
  const { language } = useLanguage();
  const p = useMemo(() => profile(), []);
  const [crop, setCrop] = useState('Rice');
  const [nextCrop, setNextCrop] = useState(p.primaryCrops?.[0] || 'Wheat');
  const [acres, setAcres] = useState(Number(p.acres || 2));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<StubblePlan | null>(null);
  const [ai, setAi] = useState<any>(null);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const plan = await loadStubblePlan(crop, nextCrop, acres);
      setData(plan);
      saveLastAnalysis(FEATURE_KEYS.stubbleCommand, plan);
      setAi(
        await analyzeStubbleAi(
          JSON.stringify({
            location: plan.location.label,
            crop: plan.crop,
            nextCrop: plan.nextCrop,
            acres: plan.acres,
            residueT: plan.residueT,
            turnaroundDays: plan.turnaroundDays,
            cToNRatio: plan.cToNRatio,
            recommendedPathway: plan.recommendedPathway,
            pathwayReason: plan.pathwayReason,
            nutrientsLocked: plan.nutrientsLocked,
            dieselSavings: {
              liters: plan.dieselSavingsLiters,
              rs: plan.dieselSavingsRs,
            },
            emissionsAvoided: plan.emissionsAvoided,
            legalRisk: plan.legalRisk,
            weeklyRoadmap: plan.weeklyRoadmap,
            methods: plan.methods,
          }),
          language
        )
      );
    } catch (e: any) {
      setError(e?.message || 'Stubble plan failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        icon={Flame}
        title="Stubble Command"
        subtitle="Zero-hallucination crop residue intelligence engine aligned with ICAR-CRRI and CAAQM standards. Quantifies soil nutrient retention value, prevents CAAQM penalties, and schedules In-Situ / Ex-Situ machinery."
        gradient="linear-gradient(145deg, #ea580c, #c2410c)"
        action={
          data ? (
            <div style={{ minWidth: 260 }}>
              <PdfReportButton
                title="Zero-Burn Stubble Command Operational Plan"
                subtitle={`${data.crop} to ${data.nextCrop} — ${data.recommendedPathway}`}
                filename={`AgroLens-Stubble-${data.crop}`}
                {...stubbleCommandReport(data)}
              />
            </div>
          ) : undefined
        }
      />
      <GeminiStatus />

      {/* Input Options Form */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, margin: '1rem 0' }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
          Residue Crop
          <select
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
            style={{
              display: 'block',
              width: '100%',
              marginTop: 4,
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              backgroundColor: '#fff',
            }}
          >
            <option value="Rice">Rice / Paddy (Dhan Straw)</option>
            <option value="Wheat">Wheat (Kanak Straw)</option>
            <option value="Maize">Maize (Makka Stover)</option>
            <option value="Sugarcane">Sugarcane (Ganna Trash)</option>
            <option value="Cotton">Cotton (Kapas Stalks)</option>
          </select>
        </label>

        <label style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
          Next Sowing Crop
          <select
            value={nextCrop}
            onChange={(e) => setNextCrop(e.target.value)}
            style={{
              display: 'block',
              width: '100%',
              marginTop: 4,
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              backgroundColor: '#fff',
            }}
          >
            <option value="Wheat">Wheat (Kanak)</option>
            <option value="Rice">Rice / Paddy</option>
            <option value="Mustard">Mustard (Sarson)</option>
            <option value="Potato">Potato (Aloo)</option>
            <option value="Maize">Maize (Makka)</option>
            <option value="Chickpea">Chickpea / Gram (Chana)</option>
            <option value="Fallow">Fallow / Green Manure</option>
          </select>
        </label>

        <label style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
          Farm Area (Acres)
          <input
            type="number"
            min={0.25}
            step={0.25}
            value={acres}
            onChange={(e) => setAcres(Math.max(0.25, Number(e.target.value)))}
            style={{
              display: 'block',
              width: '100%',
              marginTop: 4,
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              backgroundColor: '#fff',
            }}
          />
        </label>
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
        <button
          className="al-btn al-btn-primary"
          onClick={run}
          disabled={loading}
          style={{ padding: '0.65rem 1.3rem', fontSize: '0.95rem' }}
        >
          {loading ? (
            <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} />
          ) : (
            <Sparkles style={{ width: 16, height: 16 }} />
          )}
          {loading ? 'Calculating Residue Biomass & Nutrient Wealth...' : 'Build ICAR No-Burn Plan'}
        </button>
        <span style={{ fontSize: 12, color: '#64748b' }}>
          Calculates NPK+S fertilizer retention, diesel savings, and CAAQM legal protection
        </span>
      </div>

      {error && (
        <div className="al-card" style={{ padding: 14, color: '#991b1b', background: '#fef2f2', border: '1px solid #fecaca', marginBottom: 16 }}>
          {error}
        </div>
      )}

      {data && (
        <>
          {/* Main Hero Card: Recommended Pathway */}
          <div
            className="al-card"
            style={{
              padding: '1.25rem',
              marginBottom: 16,
              borderLeft: '6px solid #16a34a',
              background: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className="al-stat-l" style={{ fontSize: 12, letterSpacing: '0.05em' }}>GOLDEN STANDARD PATHWAY</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '2px 10px',
                      borderRadius: 12,
                      fontSize: 12,
                      fontWeight: 700,
                      backgroundColor: '#dcfce7',
                      color: '#15803d',
                    }}
                  >
                    <CheckCircle2 style={{ width: 14, height: 14 }} />
                    {data.recommendedPathway}
                  </span>
                </div>
                <div style={{ fontSize: 26, fontWeight: 900, color: '#0f172a', lineHeight: 1.2 }}>
                  {data.residueT} Tonnes Biomass ({data.acres} Acres @ {data.strawYieldPerAcre} t/acre)
                </div>
                <div style={{ fontSize: 13, color: '#64748b', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin style={{ width: 13, height: 13, color: '#0ea5e9' }} /> {data.location.label}
                  <span style={{ margin: '0 4px', color: '#cbd5e1' }}>•</span>
                  <span>Turnaround Window: {data.turnaroundDays} Days</span>
                  <span style={{ margin: '0 4px', color: '#cbd5e1' }}>•</span>
                  <span>C:N Ratio: {data.cToNRatio}</span>
                </div>
              </div>

              {/* Diesel Savings Badge */}
              <div
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  minWidth: 200,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: '#166534', textTransform: 'uppercase', marginBottom: 2 }}>
                  Diesel Fuel Saved
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#15803d' }}>
                  {data.dieselSavingsLiters} Litres (₹{data.dieselSavingsRs.toLocaleString('en-IN')})
                </div>
                <div style={{ fontSize: 11, color: '#166534', marginTop: 2 }}>
                  Saves 4–5 preparatory tillage passes
                </div>
              </div>
            </div>

            <p style={{ fontSize: 13, color: '#334155', marginTop: 12, lineHeight: 1.5, background: '#f8fafc', padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <strong>Operational Rationale:</strong> {data.pathwayReason}
            </p>
          </div>

          {/* Soil Fertility Retained Card (Economic Dividend) */}
          <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16, background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Leaf style={{ width: 20, height: 20, color: '#16a34a' }} />
                <div>
                  <h4 style={{ fontWeight: 800, fontSize: 15, color: '#14532d', margin: 0 }}>
                    Soil Fertility & Fertilizer Wealth Retained
                  </h4>
                  <div style={{ fontSize: 12, color: '#166534' }}>
                    Nutrients recycled directly into your root zone instead of lost to smoke
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>Total Nutrient Value</span>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#15803d' }}>
                  ₹{data.nutrientsLocked.fertilizerValueRs.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
              <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8, border: '1px solid #dcfce7', textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>NITROGEN (N)</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#15803d', marginTop: 2 }}>
                  {data.nutrientsLocked.nitrogenKg} kg
                </div>
              </div>

              <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8, border: '1px solid #dcfce7', textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>PHOSPHORUS (P₂O₅)</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#15803d', marginTop: 2 }}>
                  {data.nutrientsLocked.phosphorusKg} kg
                </div>
              </div>

              <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8, border: '1px solid #dcfce7', textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>POTASH (K₂O)</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#15803d', marginTop: 2 }}>
                  {data.nutrientsLocked.potashKg} kg
                </div>
              </div>

              <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8, border: '1px solid #dcfce7', textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>SULPHUR (S)</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#15803d', marginTop: 2 }}>
                  {data.nutrientsLocked.sulphurKg} kg
                </div>
              </div>

              <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8, border: '1px solid #dcfce7', textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>ORGANIC CARBON</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#15803d', marginTop: 2 }}>
                  {data.nutrientsLocked.organicCarbonKg} kg
                </div>
              </div>
            </div>
          </div>

          {/* CAAQM Legal Penalty & Emissions Avoided Card */}
          <div
            className="al-card"
            style={{
              padding: '1.25rem',
              marginBottom: 16,
              background: '#fef2f2',
              border: '1px solid #fecaca',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <ShieldAlert style={{ width: 24, height: 24, color: '#dc2626', flexShrink: 0, marginTop: 2 }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#991b1b' }}>
                    CAAQM & NGT Legal Non-Burning Protection
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#dc2626', background: '#fee2e2', padding: '2px 8px', borderRadius: 6 }}>
                    Avoided EC Fine: ₹{data.legalRisk.fineAmountRs.toLocaleString('en-IN')}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#7f1d1d', marginTop: 4, lineHeight: 1.5 }}>
                  {data.legalRisk.redEntryRisk}
                </div>
                <div style={{ marginTop: 8, display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 11, color: '#991b1b', fontWeight: 600 }}>
                  <span>🛡️ CO₂ Avoided: {data.emissionsAvoided.co2T} Tonnes</span>
                  <span>🛡️ PM2.5 Smog Blocked: {data.emissionsAvoided.pm25Kg} kg</span>
                  <span>🛡️ Toxic Ash Saved: {data.emissionsAvoided.ashKg} kg</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Week Step-by-Step Field Roadmap */}
          <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16 }}>
            <div className="al-stat-l" style={{ marginBottom: 10 }}>3-WEEK FIELD IMPLEMENTATION CALENDAR</div>
            <div style={{ display: 'grid', gap: 10 }}>
              {data.weeklyRoadmap.map((step, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    gap: 12,
                    alignItems: 'flex-start',
                    background: '#f8fafc',
                    padding: '12px 14px',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div
                    style={{
                      background: '#0284c7',
                      color: '#fff',
                      fontSize: 12,
                      fontWeight: 800,
                      padding: '4px 8px',
                      borderRadius: 6,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {step.week}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{step.title}</div>
                    <div style={{ fontSize: 12, color: '#475569', marginTop: 2, lineHeight: 1.45 }}>{step.action}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Methods Comparison Grid */}
          <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16 }}>
            <div className="al-stat-l" style={{ marginBottom: 10 }}>ALTERNATIVE RESIDUE MANAGEMENT CHANNELS</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
              {data.methods.map((m) => (
                <div key={m.name} style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontWeight: 800, fontSize: 13, color: '#0f172a' }}>{m.name}</div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>{m.when}</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#0369a1', marginTop: 6 }}>{m.costHint}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {ai && <AiBlock {...ai} />}
    </div>
  );
};

export const ClaimKit: React.FC = () => {
  const { language } = useLanguage();
  const p = useMemo(() => profile(), []);
  const [crop, setCrop] = useState(p.primaryCrops?.[0] || 'Rice');
  const [peril, setPeril] = useState('Inundation / Flooding / Heavy Rain');
  const [damageStage, setDamageStage] = useState('Grain Filling / Milking');
  const [lossSeverity, setLossSeverity] = useState('41% - 60% (Severe Crop Damage)');
  const [khasraNo, setKhasraNo] = useState(p.khasraNumber || 'Survey 42/1');
  const [incidentDate, setIncidentDate] = useState(() => {
    const d = new Date(Date.now() - 24 * 3600000);
    return d.toISOString().slice(0, 16);
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ClaimKitResult | null>(null);
  const [ai, setAi] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const kit = await loadClaimKit({
        crop,
        peril,
        damageStage,
        lossSeverity,
        khasraNo,
        incidentDate,
      });
      setData(kit);
      saveLastAnalysis(FEATURE_KEYS.claimKit, kit);
      setAi(
        await analyzeClaimKitAi(
          JSON.stringify({
            location: kit.location.label,
            gps: `${kit.location.lat.toFixed(6)}, ${kit.location.lon.toFixed(6)}`,
            crop: kit.crop,
            peril: kit.peril,
            damageStage: kit.damageStage,
            lossSeverity: kit.lossSeverity,
            khasraNo: kit.khasraNo,
            acres: kit.acres,
            incidentDate: kit.incidentDate,
            hoursElapsedSinceIncident: kit.hoursElapsedSinceIncident,
            intimationStatus: kit.intimationStatus,
            forensicWeather: kit.forensicWeather,
            financialAssessment: kit.financialAssessment,
            submissionChecklist: kit.statutorySubmissionChecklist,
          }),
          language
        )
      );
    } catch (e: any) {
      setError(e?.message || 'Claim kit generation failed.');
    } finally {
      setLoading(false);
    }
  };

  const download = () => {
    if (!data) return;
    const blob = new Blob([data.dossier], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pmfby-claim-pack-${data.crop.toLowerCase()}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyDossier = () => {
    if (!data) return;
    navigator.clipboard.writeText(data.dossier);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div>
      <PageHeader
        icon={ShieldCheck}
        title="Claim Pack (PMFBY)"
        subtitle="Zero-hallucination crop insurance evidence generator for PMFBY & State SDRF claims. Tracks the mandatory 72-hour intimation clock, pulls forensic 72h historical rainfall/wind proof, and calculates DLTC Scale of Finance claim valuations."
        gradient="linear-gradient(145deg, #6366f1, #4f46e5)"
        action={
          data ? (
            <div style={{ minWidth: 260 }}>
              <PdfReportButton
                title="PMFBY Crop Insurance Evidence Affidavit"
                subtitle={`${data.crop} (${data.peril}) — ${data.intimationStatus.within72Hours ? 'Within 72h' : 'Intimation Required'}`}
                filename={`AgroLens-PMFBY-Claim-${data.crop}`}
                {...claimKitReport(data)}
              />
            </div>
          ) : undefined
        }
      />
      <GeminiStatus />

      {/* Claim Parameters Form */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, margin: '1rem 0' }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
          Insured Crop
          <select
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
            style={{
              display: 'block',
              width: '100%',
              marginTop: 4,
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              backgroundColor: '#fff',
            }}
          >
            {['Rice', 'Wheat', 'Cotton', 'Maize', 'Soybean', 'Mustard', 'Sugarcane', 'Potato', 'Chickpea'].map((c) => (
              <option key={c} value={c}>
                {c === 'Rice'
                  ? 'Rice / Paddy (Dhan)'
                  : c === 'Wheat'
                    ? 'Wheat (Kanak)'
                    : c === 'Cotton'
                      ? 'Cotton (Kapas)'
                      : c === 'Maize'
                        ? 'Maize (Makka)'
                        : c === 'Mustard'
                          ? 'Mustard (Sarson)'
                          : c === 'Sugarcane'
                            ? 'Sugarcane (Ganna)'
                            : c === 'Potato'
                              ? 'Potato (Aloo)'
                              : c === 'Chickpea'
                                ? 'Chickpea / Gram (Chana)'
                                : c}
              </option>
            ))}
          </select>
        </label>

        <label style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
          Calamity / Peril Category
          <select
            value={peril}
            onChange={(e) => setPeril(e.target.value)}
            style={{
              display: 'block',
              width: '100%',
              marginTop: 4,
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              backgroundColor: '#fff',
            }}
          >
            <option>Inundation / Flooding / Heavy Rain</option>
            <option>Hailstorm Damage (Olavrishti)</option>
            <option>Cyclonic Gale / Severe Wind Lodging</option>
            <option>Post-Harvest Rain (Cut & Spread in field)</option>
            <option>Drought / Prolonged Dry Spell</option>
            <option>Pest Epidemic / Disease Outbreak</option>
            <option>Cloudburst / Landslide</option>
          </select>
        </label>

        <label style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
          Crop Stage at Incident
          <select
            value={damageStage}
            onChange={(e) => setDamageStage(e.target.value)}
            style={{
              display: 'block',
              width: '100%',
              marginTop: 4,
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              backgroundColor: '#fff',
            }}
          >
            <option>Vegetative / Tillering</option>
            <option>Flowering / Pollination</option>
            <option>Grain Filling / Milking</option>
            <option>Physiological Maturity</option>
            <option>Cut and Spread in Field (Post-Harvest)</option>
          </select>
        </label>

        <label style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
          Estimated Damage Severity
          <select
            value={lossSeverity}
            onChange={(e) => setLossSeverity(e.target.value)}
            style={{
              display: 'block',
              width: '100%',
              marginTop: 4,
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              backgroundColor: '#fff',
            }}
          >
            <option>25% - 40% (Partial Crop Damage)</option>
            <option>41% - 60% (Severe Crop Damage)</option>
            <option>61% - 80% (Extensive / Heavy Damage)</option>
            <option>81% - 100% (Total Crop Loss / Washout)</option>
          </select>
        </label>

        <label style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
          Incident Date & Time
          <input
            type="datetime-local"
            value={incidentDate}
            onChange={(e) => setIncidentDate(e.target.value)}
            style={{
              display: 'block',
              width: '100%',
              marginTop: 4,
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              backgroundColor: '#fff',
            }}
          />
        </label>

        <label style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
          Khasra / Survey Number
          <input
            type="text"
            value={khasraNo}
            placeholder="e.g. Khasra 42/1, 42/2"
            onChange={(e) => setKhasraNo(e.target.value)}
            style={{
              display: 'block',
              width: '100%',
              marginTop: 4,
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              backgroundColor: '#fff',
            }}
          />
        </label>
      </div>

      <div style={{ display: 'flex', gap: 10, margin: '1rem 0', flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          className="al-btn al-btn-primary"
          onClick={run}
          disabled={loading}
          style={{ padding: '0.65rem 1.3rem', fontSize: '0.95rem' }}
        >
          {loading ? (
            <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} />
          ) : (
            <ShieldCheck style={{ width: 16, height: 16 }} />
          )}
          {loading ? 'Pulling Forensic Satellite Weather Proof...' : 'Generate PMFBY Evidence Pack'}
        </button>

        {data && (
          <>
            <button className="al-btn" onClick={download} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Download style={{ width: 15, height: 15 }} /> Download Dossier (.txt)
            </button>
            <button className="al-btn" onClick={copyDossier} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {copied ? <Check style={{ width: 15, height: 15, color: '#16a34a' }} /> : <Copy style={{ width: 15, height: 15 }} />}
              {copied ? 'Copied to Clipboard!' : 'Copy Dossier'}
            </button>
          </>
        )}
      </div>

      {error && (
        <div className="al-card" style={{ padding: 14, color: '#991b1b', background: '#fef2f2', border: '1px solid #fecaca', marginBottom: 16 }}>
          {error}
        </div>
      )}

      {data && (
        <>
          {/* Main Hero Card: Statutory 72-Hour Status & Financial Valuation */}
          <div
            className="al-card"
            style={{
              padding: '1.25rem',
              marginBottom: 16,
              borderLeft: `6px solid ${data.intimationStatus.within72Hours ? '#16a34a' : '#dc2626'}`,
              background: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className="al-stat-l" style={{ fontSize: 12, letterSpacing: '0.05em' }}>72-HOUR STATUTORY STATUS</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '2px 10px',
                      borderRadius: 12,
                      fontSize: 12,
                      fontWeight: 700,
                      backgroundColor: data.intimationStatus.within72Hours ? '#dcfce7' : '#fee2e2',
                      color: data.intimationStatus.within72Hours ? '#15803d' : '#dc2626',
                    }}
                  >
                    {data.intimationStatus.within72Hours ? (
                      <CheckCircle2 style={{ width: 14, height: 14 }} />
                    ) : (
                      <AlertTriangle style={{ width: 14, height: 14 }} />
                    )}
                    {data.intimationStatus.within72Hours
                      ? `${data.intimationStatus.hoursRemaining} HOURS REMAINING`
                      : 'DEADLINE EXPIRED (>72H)'}
                  </span>
                </div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#0f172a', lineHeight: 1.2 }}>
                  ₹{data.financialAssessment.indicativeClaimRs.toLocaleString('en-IN')}{' '}
                  <span style={{ fontSize: 15, fontWeight: 600, color: '#64748b' }}>Indicative Claim Valuation</span>
                </div>
                <div style={{ fontSize: 13, color: '#64748b', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin style={{ width: 13, height: 13, color: '#0ea5e9' }} /> {data.location.label}
                  <span style={{ margin: '0 4px', color: '#cbd5e1' }}>•</span>
                  <span>Khasra: {data.khasraNo}</span>
                  <span style={{ margin: '0 4px', color: '#cbd5e1' }}>•</span>
                  <span>{data.acres.toFixed(2)} Acres Insured</span>
                </div>
              </div>

              {/* Valuation Band Pill */}
              <div
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  minWidth: 220,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: 2 }}>
                  Estimated Claim Band
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#0284c7' }}>
                  ₹{data.financialAssessment.estimatedClaimMin.toLocaleString('en-IN')} – ₹{data.financialAssessment.estimatedClaimMax.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                  Based on DLTC Scale (₹{data.financialAssessment.sumInsuredPerAcre.toLocaleString('en-IN')}/acre)
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 12,
                padding: '10px 12px',
                borderRadius: 8,
                background: data.intimationStatus.within72Hours ? '#f0fdf4' : '#fef2f2',
                border: `1px solid ${data.intimationStatus.within72Hours ? '#bbf7d0' : '#fca5a5'}`,
                color: data.intimationStatus.within72Hours ? '#14532d' : '#991b1b',
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {data.intimationStatus.deadlineMessage}
            </div>
          </div>

          {/* Forensic Satellite & Radar Proof Card */}
          <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Camera style={{ width: 18, height: 18, color: '#0284c7' }} />
              <div>
                <h4 style={{ fontWeight: 800, fontSize: 15, color: '#0f172a', margin: 0 }}>
                  Forensic Satellite & Agro-Meteorological Proof
                </h4>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  Recorded at exact GPS coordinates ({data.location.lat.toFixed(4)}, {data.location.lon.toFixed(4)}) over the calamity window
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
              <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>PAST 72H RAIN</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#0284c7', marginTop: 2 }}>
                  {data.forensicWeather.past72hRainMm} mm
                </div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Precipitation log</div>
              </div>

              <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>MAX WIND GUST</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#0284c7', marginTop: 2 }}>
                  {data.forensicWeather.maxWindGustKmh} km/h
                </div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Lodging threshold</div>
              </div>

              <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>PRESENT WEATHER</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#0284c7', marginTop: 2 }}>
                  {data.tempNow}°C / {data.humidity}%
                </div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Wind {data.windKmh} km/h</div>
              </div>

              <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>NEXT 7D RAINFALL</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#0284c7', marginTop: 2 }}>
                  {data.rain7Mm} mm
                </div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Secondary mold risk</div>
              </div>
            </div>

            <p style={{ fontSize: 12, color: '#334155', marginTop: 10, lineHeight: 1.5, background: '#ffffff', padding: '8px 12px', borderRadius: 6, border: '1px solid #e2e8f0' }}>
              <strong>Surveyor Evidence Defense:</strong> {data.forensicWeather.weatherEvidenceSummary}
            </p>
          </div>

          {/* 5-Point Geotagged Photo Audit Checklist */}
          <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Camera style={{ width: 18, height: 18, color: '#16a34a' }} />
              <h4 style={{ fontWeight: 800, fontSize: 14, color: '#0f172a', margin: 0 }}>
                PMFBY Geotagged Photo Audit Protocol (Mandatory for Claim Approval)
              </h4>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
              {data.photoAuditChecklist.map((photo, idx) => (
                <div key={idx} style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 13, color: '#0f172a' }}>
                    <CheckCircle2 style={{ width: 14, height: 14, color: '#16a34a' }} />
                    <span>{photo.title}</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 4, lineHeight: 1.45 }}>
                    {photo.requirement}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Statutory 4-Step Claim Process */}
          <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16 }}>
            <div className="al-stat-l" style={{ marginBottom: 10 }}>MANDATORY STATUTORY SUBMISSION STEPS</div>
            <div style={{ display: 'grid', gap: 8 }}>
              {data.statutorySubmissionChecklist.map((step, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    gap: 12,
                    alignItems: 'flex-start',
                    background: step.urgent ? '#fffbeb' : '#f8fafc',
                    padding: '10px 14px',
                    borderRadius: 8,
                    border: `1px solid ${step.urgent ? '#fde68a' : '#e2e8f0'}`,
                  }}
                >
                  <div
                    style={{
                      background: step.urgent ? '#d97706' : '#0284c7',
                      color: '#fff',
                      fontSize: 11,
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: 4,
                      whiteSpace: 'nowrap',
                      marginTop: 2,
                    }}
                  >
                    STEP {idx + 1}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: step.urgent ? '#92400e' : '#0f172a' }}>
                      {step.step}
                    </div>
                    <div style={{ fontSize: 12, color: '#475569', marginTop: 2, lineHeight: 1.45 }}>
                      {step.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Formal Text Dossier View */}
          <div className="al-card" style={{ padding: '1.25rem', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileText style={{ width: 18, height: 18, color: '#6366f1' }} />
                <h4 style={{ fontWeight: 800, fontSize: 14, color: '#0f172a', margin: 0 }}>
                  Formal PMFBY Legal Affidavit Dossier
                </h4>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="al-btn" onClick={copyDossier} style={{ fontSize: 12, padding: '4px 10px' }}>
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button className="al-btn" onClick={download} style={{ fontSize: 12, padding: '4px 10px' }}>
                  <Download style={{ width: 13, height: 13 }} /> .txt
                </button>
                <button
                  className="al-btn al-btn-primary"
                  onClick={() => downloadPdfReport({
                    title: 'PMFBY Crop Insurance Evidence Affidavit',
                    subtitle: `${data.crop} (${data.peril}) — ${data.intimationStatus.within72Hours ? 'Within 72h' : 'Intimation Required'}`,
                    filename: `AgroLens-PMFBY-Claim-${data.crop}`,
                    ...claimKitReport(data),
                  })}
                  style={{ fontSize: 12, padding: '4px 10px' }}
                >
                  <FileText style={{ width: 13, height: 13 }} /> Download PDF Pack
                </button>
              </div>
            </div>
            <pre
              style={{
                padding: '1rem',
                fontSize: 11,
                fontFamily: 'Consolas, monospace',
                background: '#0f172a',
                color: '#e2e8f0',
                borderRadius: 8,
                whiteSpace: 'pre-wrap',
                lineHeight: 1.5,
                maxHeight: 340,
                overflowY: 'auto',
              }}
            >
              {data.dossier}
            </pre>
          </div>
        </>
      )}

      {ai && <AiBlock {...ai} />}
    </div>
  );
};
