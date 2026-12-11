import React, { useMemo, useState, useEffect } from 'react';
import {
  Radar, Loader2, Sparkles, Warehouse, Landmark, Zap, Download, MapPin,
  TrendingDown, TrendingUp, AlertTriangle, ShieldCheck, CheckCircle2, ExternalLink,
  ArrowRight, IndianRupee, Layers, FileText, Sun, Droplets, Battery, Copy, Check
} from 'lucide-react';
import { PageHeader } from './PageHeader';
import { useLanguage } from '../contexts/LanguageContext';
import { IndiaLocationSelect } from './IndiaLocationSelect';
import { readSavedIndiaLocation } from '../data/indiaLocations';
import { GeminiStatus } from './GeminiStatus';
import PdfReportButton from './PdfReportButton';
import {
  mspGapReport,
  sellStoreReport,
  kccPackReport,
  powerSlotReport,
  FEATURE_KEYS,
  saveLastAnalysis
} from '../services/pdfReport';
import type {
  MspGapAnalysisResult,
  EnhancedSellStoreResult,
  EnhancedKccResult,
  EnhancedPowerSlotResult,
  StorageType,
  PowerSupplyType
} from '../types';
import {
  analyzeKccPackAi,
  analyzeMspGapAi,
  analyzePowerSlotAi,
  analyzeSellStoreAi,
} from '../services/geminiService';
import {
  INDICATIVE_MSP,
  MSP_CROPS,
  MSP_DISCLAIMER,
  loadKccPack,
  loadMspGapFacts,
  loadPowerSlot,
  loadSellStorePlan,
  lookupMsp,
  scoreMspGap,
  typicalYieldQtlAcre,
  calculateMspArbitrage,
  calculateSellStoreIntelligence,
  calculateKccAppraisal,
  calculateEnhancedPowerSlot,
  DISCOM_PRESETS,
  CROP_STORAGE_NORMS,
  type KccPackResult,
  type MspGapFacts,
  type PowerSlotPlan,
  type SellStorePlan,
} from '../services/decideIntelligence';

const profile = () => {
  try { return JSON.parse(localStorage.getItem('agrolens_farmer_profile') || '{}'); } catch { return {}; }
};

const AiBlock = ({ headline, verdict, insights, actions }: { headline: string; verdict: string; insights: string[]; actions: string[] }) => (
  <div className="al-card" style={{ padding: '1.1rem', marginTop: '1rem' }}>
    <div className="al-stat-l" style={{ marginBottom: 6 }}>GEMINI DECISION</div>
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

const fieldStyle: React.CSSProperties = { display: 'block', width: '100%', marginTop: 4, padding: 8, borderRadius: 10, border: '1px solid #e2e8f0' };

export const MspGapRadar: React.FC = () => {
  const { language } = useLanguage();
  const p = useMemo(() => profile(), []);
  const [crop, setCrop] = useState(() => {
    const first = p.primaryCrops?.[0];
    if (first && MSP_CROPS.includes(first)) return first;
    if (`${first || ''}`.toLowerCase().includes('wheat')) return 'Wheat';
    if (`${first || ''}`.toLowerCase().includes('paddy') || `${first || ''}`.toLowerCase().includes('rice')) return 'Paddy (Common)';
    return 'Wheat';
  });
  const [place, setPlace] = useState(() => p.location || readSavedIndiaLocation());
  const [lotQuantityQtl, setLotQuantityQtl] = useState<number>(() => {
    const ac = Number(p.acres) || 3;
    const yld = typicalYieldQtlAcre('Wheat');
    return Math.max(10, Math.round(ac * yld));
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ai, setAi] = useState<any>(null);

  // Deterministic Arbitrage Analysis
  const analysis: MspGapAnalysisResult = useMemo(() => {
    return calculateMspArbitrage(crop, place, lotQuantityQtl);
  }, [crop, place, lotQuantityQtl]);

  useEffect(() => {
    saveLastAnalysis(FEATURE_KEYS.mspGap, analysis);
  }, [analysis]);

  const runAiSynthesis = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        crop: analysis.crop,
        season: analysis.season,
        officialMspRs: analysis.officialMspRs,
        estMandiModalRs: analysis.estMandiModalRs,
        estFarmgateRs: analysis.estFarmgateRs,
        place: analysis.location,
        lotQuantityQtl: analysis.lotQuantityQtl,
        rupeeLeakageTotalRs: analysis.rupeeLeakageTotalRs,
        primaryAgency: analysis.primaryAgency,
        instruction: 'Evaluate local state procurement schedules, mandi arrival pressures, and formulate actionable advice to eliminate price leakage.',
      };
      const res = await analyzeMspGapAi(JSON.stringify(payload), language);
      setAi(res);
    } catch (e: any) {
      setError(e?.message || 'MSP AI consultation failed.');
    } finally {
      setLoading(false);
    }
  };

  const verdictTheme = useMemo(() => {
    switch (analysis.verdict) {
      case 'Sell to procurement':
        return { color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', badge: '#15803d' };
      case 'Auction at APMC Mandi':
        return { color: '#0284c7', bg: '#f0f9ff', border: '#bae6fd', badge: '#0369a1' };
      case 'Village sale leak':
        return { color: '#dc2626', bg: '#fef2f2', border: '#fecaca', badge: '#b91c1c' };
      case 'Hold & Pledge (e-NWR)':
      default:
        return { color: '#d97706', bg: '#fffbeb', border: '#fde68a', badge: '#b45309' };
    }
  }, [analysis.verdict]);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', paddingBottom: '3rem' }}>
      <PageHeader
        icon={Radar}
        title="MSP Gap Radar"
        subtitle="Official CCEA Statutory Benchmarks vs Real-Time Mandi & Village Farmgate Arbitrage"
        gradient="linear-gradient(145deg, #0284c7, #1e40af)"
      />
      <GeminiStatus />

      {/* Input & Control Deck */}
      <div style={{
        background: 'white',
        borderRadius: '1.25rem',
        padding: '1.25rem 1.5rem',
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)',
        marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.375rem' }}>
              CCEA Mandated Crop
            </label>
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              style={{
                width: '100%',
                padding: '0.55rem 0.75rem',
                borderRadius: '0.75rem',
                border: '1px solid #cbd5e1',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: '#0f172a'
              }}
            >
              {MSP_CROPS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <IndiaLocationSelect
              value={place}
              onChange={setPlace}
              label="State / Mandi Market Hub"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.375rem' }}>
              Harvest Lot Size (Quintals)
            </label>
            <input
              type="number"
              min={1}
              value={lotQuantityQtl}
              onChange={(e) => setLotQuantityQtl(Math.max(1, Number(e.target.value) || 1))}
              style={{
                width: '100%',
                padding: '0.55rem 0.75rem',
                borderRadius: '0.75rem',
                border: '1px solid #cbd5e1',
                fontSize: '0.8125rem',
                fontWeight: 700,
                color: '#0f172a'
              }}
            />
          </div>

          <div>
            <button
              type="button"
              onClick={runAiSynthesis}
              disabled={loading}
              style={{
                width: '100%',
                background: loading ? '#94a3b8' : 'linear-gradient(135deg, #0284c7, #0369a1)',
                color: 'white',
                border: 'none',
                padding: '0.625rem 1rem',
                borderRadius: '0.75rem',
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 10px rgba(2, 132, 199, 0.25)'
              }}
            >
              {loading ? (
                <>
                  <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} />
                  Analyzing Procurement Channels...
                </>
              ) : (
                <>
                  <Radar style={{ width: 16, height: 16 }} />
                  Scan Arbitrage & AI Advice
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '1rem', padding: '1rem', marginBottom: '1.25rem', color: '#991b1b', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}

      {/* Hero Arbitrage Verdict Banner */}
      <div style={{
        background: verdictTheme.bg,
        border: `2px solid ${verdictTheme.border}`,
        borderRadius: '1.25rem',
        padding: '1.5rem',
        marginBottom: '1.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.04)'
      }}>
        <div style={{ flex: 1, minWidth: '280px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
            <span style={{
              background: verdictTheme.badge,
              color: 'white',
              fontSize: '0.6875rem',
              fontWeight: 800,
              padding: '0.2rem 0.6rem',
              borderRadius: '9999px',
              letterSpacing: '0.04em'
            }}>
              RECOMMENDED STRATEGY
            </span>
            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
              {analysis.crop} · {analysis.season}
            </span>
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: verdictTheme.color, margin: '0.25rem 0' }}>
            {analysis.verdict.toUpperCase()}
          </h2>

          <p style={{ fontSize: '0.875rem', color: '#334155', lineHeight: 1.5, margin: '0.5rem 0 0' }}>
            {analysis.verdictDetail}
          </p>
        </div>

        {/* Financial Leakage or Gain Pill */}
        <div style={{
          background: 'white',
          borderRadius: '1rem',
          padding: '1rem 1.25rem',
          border: '1px solid #e2e8f0',
          textAlign: 'right',
          minWidth: '200px'
        }}>
          <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#64748b', letterSpacing: '0.04em' }}>
            {analysis.rupeeLeakageTotalRs > 0 ? 'VILLAGE TRADER LEAKAGE' : 'PRICE REALIZATION STATUS'}
          </div>
          <div style={{
            fontSize: '1.75rem',
            fontWeight: 900,
            color: analysis.rupeeLeakageTotalRs > 0 ? '#dc2626' : '#16a34a',
            marginTop: '0.25rem'
          }}>
            {analysis.rupeeLeakageTotalRs > 0 ? `-₹${analysis.rupeeLeakageTotalRs.toLocaleString('en-IN')}` : 'Fair Market Trade'}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
            Calculated on <strong>{lotQuantityQtl} quintals</strong>
          </div>

          <div style={{ marginTop: '0.75rem' }}>
            <PdfReportButton
              title="MSP Gap & Procurement Arbitrage Report"
              subtitle={`${analysis.crop} at ${analysis.location}`}
              filename={`AgroLens-MSP-Arbitrage-${analysis.crop}`}
              {...mspGapReport(analysis, { Location: analysis.location, Crop: analysis.crop })}
            />
          </div>
        </div>
      </div>

      {/* Visual Price Arbitrage Spectrum Gauge */}
      <div style={{
        background: 'white',
        borderRadius: '1.25rem',
        padding: '1.25rem 1.5rem',
        border: '1px solid #e2e8f0',
        marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Price Arbitrage Spectrum (₹/Quintal)
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Comparison of Local Farmgate vs APMC Mandi Auction vs Official CCEA MSP
            </span>
          </div>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', fontWeight: 700 }}>
            <span style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              ● Farmgate: ₹{analysis.estFarmgateRs}
            </span>
            <span style={{ color: '#0284c7', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              ● APMC Mandi: ₹{analysis.estMandiModalRs}
            </span>
            <span style={{ color: '#16a34a', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              ◆ CCEA MSP: ₹{analysis.officialMspRs}
            </span>
          </div>
        </div>

        {/* Visual Gradient Track with Needles */}
        <div style={{ position: 'relative', height: '24px', margin: '2.5rem 0 1.5rem' }}>
          {/* Gradient Track */}
          <div style={{
            width: '100%',
            height: '12px',
            borderRadius: '6px',
            background: 'linear-gradient(to right, #ef4444 0%, #f59e0b 45%, #10b981 100%)',
            boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)'
          }} />

          {/* Farmgate Marker */}
          <div style={{
            position: 'absolute',
            left: `${analysis.arbitrageSpectrum.farmgatePosPct}%`,
            top: '-24px',
            transform: 'translateX(-50%)',
            textAlign: 'center'
          }}>
            <span style={{
              background: '#ef4444',
              color: 'white',
              fontSize: '0.625rem',
              fontWeight: 800,
              padding: '0.15rem 0.4rem',
              borderRadius: '0.375rem',
              whiteSpace: 'nowrap'
            }}>
              Farmgate ₹{analysis.estFarmgateRs}
            </span>
            <div style={{ width: '2px', height: '14px', background: '#ef4444', margin: '2px auto 0' }} />
          </div>

          {/* Mandi Modal Marker */}
          <div style={{
            position: 'absolute',
            left: `${analysis.arbitrageSpectrum.mandiPosPct}%`,
            top: '16px',
            transform: 'translateX(-50%)',
            textAlign: 'center'
          }}>
            <div style={{ width: '2px', height: '14px', background: '#0284c7', margin: '0 auto 2px' }} />
            <span style={{
              background: '#0284c7',
              color: 'white',
              fontSize: '0.625rem',
              fontWeight: 800,
              padding: '0.15rem 0.4rem',
              borderRadius: '0.375rem',
              whiteSpace: 'nowrap'
            }}>
              Mandi ₹{analysis.estMandiModalRs}
            </span>
          </div>

          {/* MSP Benchmark Diamond Marker */}
          <div style={{
            position: 'absolute',
            left: `${analysis.arbitrageSpectrum.mspPosPct}%`,
            top: '-24px',
            transform: 'translateX(-50%)',
            textAlign: 'center'
          }}>
            <span style={{
              background: '#16a34a',
              color: 'white',
              fontSize: '0.625rem',
              fontWeight: 800,
              padding: '0.15rem 0.4rem',
              borderRadius: '0.375rem',
              whiteSpace: 'nowrap'
            }}>
              CCEA MSP ₹{analysis.officialMspRs}
            </span>
            <div style={{ width: '2px', height: '14px', background: '#16a34a', margin: '2px auto 0' }} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6875rem', color: '#94a3b8' }}>
          <span>Severe Below-MSP Leak (Village Distress Zone)</span>
          <span>Competitive APMC Auction Band</span>
          <span>Procurement Price Floor Guaranteed</span>
        </div>
      </div>

      {/* 3-Channel Side-by-Side Comparison Ledger */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Layers style={{ width: 18, height: 18, color: '#0284c7' }} />
          3-Channel Realization Ledger for {lotQuantityQtl} Quintals
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
          {analysis.channels.map((ch) => (
            <div
              key={ch.id}
              style={{
                background: 'white',
                borderRadius: '1.25rem',
                padding: '1.25rem',
                border: ch.isRecommended ? '2px solid #16a34a' : '1px solid #e2e8f0',
                position: 'relative',
                boxShadow: ch.isRecommended ? '0 8px 20px rgba(22, 163, 74, 0.08)' : '0 2px 6px rgba(0,0,0,0.02)'
              }}
            >
              {ch.isRecommended && (
                <div style={{
                  position: 'absolute',
                  top: '-10px',
                  right: '16px',
                  background: '#16a34a',
                  color: 'white',
                  fontSize: '0.625rem',
                  fontWeight: 800,
                  padding: '0.2rem 0.5rem',
                  borderRadius: '9999px',
                  letterSpacing: '0.04em'
                }}>
                  OPTIMAL REALIZATION
                </div>
              )}

              <h4 style={{ fontSize: '0.9375rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.5rem' }}>
                {ch.name}
              </h4>

              <div style={{
                background: '#f8fafc',
                borderRadius: '0.75rem',
                padding: '0.75rem 1rem',
                marginBottom: '0.75rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Gross Rate:</span>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#0f172a' }}>₹{ch.pricePerQtlRs.toLocaleString('en-IN')}/qtl</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Transit & Mandi Cess:</span>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#dc2626' }}>-₹{ch.transportAndHandlingPerQtlRs}/qtl</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #cbd5e1', paddingTop: '0.375rem', marginTop: '0.25rem' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: '#0f172a' }}>Net Realization:</span>
                  <span style={{ fontSize: '0.9375rem', fontWeight: 800, color: ch.isRecommended ? '#16a34a' : '#0f172a' }}>
                    ₹{ch.netRealizationPerQtlRs.toLocaleString('en-IN')}/qtl
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: '#475569' }}>Total Lot Payout:</span>
                  <span style={{ fontSize: '1.125rem', fontWeight: 900, color: ch.isRecommended ? '#16a34a' : '#0f172a' }}>
                    ₹{ch.netLotTotalRs.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div style={{ fontSize: '0.75rem', color: '#475569', marginBottom: '0.5rem' }}>
                <strong>Payment Terms:</strong> {ch.paymentTimeline}
              </div>

              <div style={{ fontSize: '0.75rem', color: '#15803d', marginBottom: '0.375rem', lineHeight: 1.4 }}>
                <strong>Advantage:</strong> {ch.pros}
              </div>

              <div style={{ fontSize: '0.75rem', color: '#991b1b', lineHeight: 1.4 }}>
                <strong>Drawback:</strong> {ch.cons}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Statutory Procurement Machinery & State Portal */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1.25rem',
        marginBottom: '1.5rem'
      }}>
        {/* State Procurement Portal Card */}
        <div style={{
          background: 'white',
          borderRadius: '1.25rem',
          padding: '1.25rem 1.5rem',
          border: '1px solid #e2e8f0',
          borderLeft: '5px solid #0284c7'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Landmark style={{ width: 18, height: 18, color: '#0284c7' }} />
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Official State Procurement Agency
            </h4>
          </div>

          <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem' }}>
            {analysis.primaryAgency}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.75rem' }}>
            Operating Portal: <strong>{analysis.portal.portalName}</strong> ({analysis.portal.stateName})
          </div>

          <div style={{ background: '#f8fafc', padding: '0.625rem 0.875rem', borderRadius: '0.75rem', fontSize: '0.75rem', color: '#475569', marginBottom: '0.875rem' }}>
            <div><strong>Toll-Free Helpline:</strong> {analysis.portal.helpline}</div>
            <div><strong>Procurement Calendar:</strong> {analysis.portal.timeline}</div>
          </div>

          <a
            href={analysis.portal.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.375rem',
              background: '#f0f9ff',
              color: '#0284c7',
              border: '1px solid #bae6fd',
              padding: '0.5rem 0.875rem',
              borderRadius: '0.625rem',
              fontSize: '0.75rem',
              fontWeight: 700,
              textDecoration: 'none'
            }}
          >
            Visit State Portal: {analysis.portal.portalName}
            <ExternalLink style={{ width: 12, height: 12 }} />
          </a>
        </div>

        {/* FCI / NAFED FAQ Quality Criteria */}
        <div style={{
          background: 'white',
          borderRadius: '1.25rem',
          padding: '1.25rem 1.5rem',
          border: '1px solid #e2e8f0',
          borderLeft: '5px solid #16a34a'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <ShieldCheck style={{ width: 18, height: 18, color: '#16a34a' }} />
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              FCI / NAFED FAQ Quality Standards
            </h4>
          </div>

          <p style={{ fontSize: '0.75rem', color: '#475569', margin: '0 0 0.5rem' }}>
            {analysis.faq.advisoryNote}
          </p>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <span style={{ background: '#f1f5f9', color: '#1e293b', fontSize: '0.6875rem', fontWeight: 700, padding: '0.2rem 0.5rem', borderRadius: '0.375rem' }}>
              Max Moisture: {analysis.faq.maxMoisturePct}%
            </span>
            <span style={{ background: '#f1f5f9', color: '#1e293b', fontSize: '0.6875rem', fontWeight: 700, padding: '0.2rem 0.5rem', borderRadius: '0.375rem' }}>
              Foreign Matter: ≤ {analysis.faq.maxForeignMatterPct}%
            </span>
            <span style={{ background: '#f1f5f9', color: '#1e293b', fontSize: '0.6875rem', fontWeight: 700, padding: '0.2rem 0.5rem', borderRadius: '0.375rem' }}>
              Damaged Grain: ≤ {analysis.faq.maxDamagedPct}%
            </span>
          </div>

          <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.75rem', color: '#334155', lineHeight: 1.5 }}>
            {analysis.faq.gradingChecklist.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Gemini AI Strategic Decision Directives */}
      {ai && (
        <AiBlock
          headline={ai.headline || 'Gemini Procurement Intelligence'}
          verdict={ai.verdict || analysis.verdict}
          insights={ai.insights || []}
          actions={ai.actions || analysis.strategicActions}
        />
      )}

      {/* Indicative MSP Reference Table */}
      <div style={{
        background: 'white',
        borderRadius: '1.25rem',
        padding: '1.25rem 1.5rem',
        border: '1px solid #e2e8f0',
        marginTop: '1.5rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              CCEA Gazette Approved MSP Table (23 Commodities)
            </h4>
            <span style={{ fontSize: '0.6875rem', color: '#64748b' }}>
              {MSP_DISCLAIMER}
            </span>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '0.5rem' }}>Mandated Commodity</th>
                <th style={{ padding: '0.5rem' }}>Season</th>
                <th style={{ padding: '0.5rem' }}>CCEA MSP (₹/Qtl)</th>
                <th style={{ padding: '0.5rem' }}>Procuring Agency / Note</th>
              </tr>
            </thead>
            <tbody>
              {INDICATIVE_MSP.map((r) => {
                const isSelected = r.crop === crop;
                return (
                  <tr
                    key={r.crop}
                    style={{
                      background: isSelected ? '#f0fdf4' : 'transparent',
                      borderBottom: '1px solid #f1f5f9',
                      fontWeight: isSelected ? 800 : 500
                    }}
                  >
                    <td style={{ padding: '0.5rem', color: isSelected ? '#15803d' : '#0f172a' }}>{r.crop}</td>
                    <td style={{ padding: '0.5rem', color: '#64748b' }}>{r.season}</td>
                    <td style={{ padding: '0.5rem', color: isSelected ? '#15803d' : '#0f172a', fontWeight: 800 }}>
                      ₹{r.mspRsQtl.toLocaleString('en-IN')}
                    </td>
                    <td style={{ padding: '0.5rem', color: '#64748b' }}>{r.note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const SellStoreBrain: React.FC = () => {
  const { language } = useLanguage();
  const p = useMemo(() => profile(), []);
  const [crop, setCrop] = useState(p.primaryCrops?.[0] || 'Wheat');
  const [acres, setAcres] = useState(Number(p.acres || 2) || 2);
  const [qtl, setQtl] = useState(() => Math.round(Number(p.acres || 2) * typicalYieldQtlAcre(p.primaryCrops?.[0] || 'Wheat')));
  const [storageType, setStorageType] = useState<StorageType>('wdra_scientific');
  const [userSpot, setUserSpot] = useState<number>(0);
  const [place, setPlace] = useState(() => p.location || readSavedIndiaLocation());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<EnhancedSellStoreResult | null>(null);
  const [ai, setAi] = useState<any>(null);

  const onAcres = (n: number) => {
    setAcres(n);
    setQtl(Math.round(n * typicalYieldQtlAcre(crop)));
  };

  const runAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await calculateSellStoreIntelligence(crop, acres, qtl, place, storageType, userSpot > 500 ? userSpot : undefined);
      setAnalysis(res);
      saveLastAnalysis(FEATURE_KEYS.sellStore, res);
      // Run AI synthesis
      try {
        const aiRes = await analyzeSellStoreAi(JSON.stringify({
          crop: res.crop,
          productionQtl: res.productionQtl,
          spotPriceRs: res.spotPriceRs,
          storageType: res.storageType,
          moldRiskIndex: res.moldRiskIndex,
          optimalHorizon: res.optimalHorizon,
          netExtraGainOverSpotRs: res.netExtraGainOverSpotRs,
          eligibleLoanAmountRs: res.enwrPledge.eligibleLoanAmountRs,
          verdict: res.verdict,
        }), language);
        setAi(aiRes);
      } catch { /* non-blocking */ }
    } catch (e: any) {
      setError(e?.message || 'Storage intelligence calculation failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runAnalysis();
  }, [crop, acres, qtl, place, storageType]);

  const riskColor = (idx: number) => (idx >= 65 ? '#dc2626' : idx >= 35 ? '#d97706' : '#16a34a');

  return (
    <div>
      <PageHeader
        icon={Warehouse}
        title="Sell vs Store Brain"
        subtitle="WDRA storage economics, e-NWR pledge loan liquidity, carrying costs, and 7-day weather mold risk."
        gradient="linear-gradient(145deg, #d97706, #b45309)"
        action={
          analysis ? (
            <div style={{ minWidth: 260 }}>
              <PdfReportButton
                title="Post-Harvest Sell vs Store Realization Dossier"
                subtitle={`${analysis.crop} — Optimal: ${analysis.optimalHorizon}`}
                filename={`AgroLens-Storage-${analysis.crop}`}
                {...sellStoreReport(analysis)}
              />
            </div>
          ) : undefined
        }
      />

      {/* Input Controls */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, margin: '1rem 0' }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
          Crop
          <select value={crop} onChange={(e) => { setCrop(e.target.value); setQtl(Math.round(acres * typicalYieldQtlAcre(e.target.value))); }} style={fieldStyle}>
            {['Wheat', 'Paddy (Common)', 'Paddy (Grade A)', 'Mustard', 'Gram (Chana)', 'Cotton', 'Soybean', 'Maize', 'Groundnut', 'Moong', 'Bajra', 'Jowar'].map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
          Acres
          <input type="number" min={0.25} step={0.25} value={acres} onChange={(e) => onAcres(Number(e.target.value))} style={fieldStyle} />
        </label>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
          Harvest Lot (qtl)
          <input type="number" min={1} step={1} value={qtl} onChange={(e) => setQtl(Number(e.target.value))} style={fieldStyle} />
        </label>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
          Storage Facility
          <select value={storageType} onChange={(e) => setStorageType(e.target.value as StorageType)} style={fieldStyle}>
            <option value="wdra_scientific">WDRA Scientific Godown (₹16/qtl/mo)</option>
            <option value="on_farm_hermetic">On-Farm Hermetic Silo/Bag (₹5/qtl/mo)</option>
          </select>
        </label>
        <IndiaLocationSelect value={place} onChange={setPlace} label="Place (blank = GPS)" />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button className="al-btn al-btn-primary" onClick={runAnalysis} disabled={loading}>
          {loading ? <Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> : <Warehouse style={{ width: 14, height: 14 }} />}
          Recompute Storage Economics
        </button>
      </div>

      {error && <div className="al-card" style={{ padding: 12, color: '#991b1b', background: '#fef2f2', marginTop: 12 }}>{error}</div>}

      {analysis && (
        <>
          {/* Hero Strategic Verdict Card */}
          <div
            className="al-card"
            style={{
              padding: '1.25rem',
              marginTop: '1rem',
              background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
              borderColor: '#fde68a',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#b45309', letterSpacing: '0.05em' }}>STORAGE ARBITRAGE VERDICT</span>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#92400e', marginTop: 2, marginBottom: 4 }}>
                  {analysis.verdict}
                </h3>
                <p style={{ fontSize: 13, color: '#78350f', lineHeight: 1.5, maxWidth: 650 }}>
                  {analysis.verdictDetail}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#92400e' }}>PROJECTED EXTRA GAIN</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: analysis.netExtraGainOverSpotRs > 0 ? '#15803d' : '#dc2626' }}>
                  +₹{analysis.netExtraGainOverSpotRs.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: 11, color: '#b45309' }}>on {analysis.productionQtl} qtl lot</div>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8, marginTop: 12 }}>
            {[
              { l: 'HARVEST SPOT', v: `₹${analysis.spotPriceRs.toLocaleString('en-IN')}/qtl` },
              { l: 'OFFICIAL MSP', v: `₹${analysis.officialMspRs.toLocaleString('en-IN')}/qtl` },
              { l: 'SAFE MOISTURE', v: `≤ ${analysis.storageNorms.safeMoisturePct}%` },
              { l: '7-DAY RAIN', v: `${analysis.rainNext7Mm} mm` },
              { l: 'MOLD SPOILAGE RISK', v: `${analysis.moldRiskIndex}% (${analysis.moldRiskLabel})`, c: riskColor(analysis.moldRiskIndex) },
              { l: 'SUN DRYING', v: analysis.dryingFeasible ? 'Feasible' : 'Restricted', c: analysis.dryingFeasible ? '#15803d' : '#dc2626' },
            ].map((s) => (
              <div key={s.l} className="al-stat">
                <div className="al-stat-l">{s.l}</div>
                <div className="al-stat-v" style={{ fontSize: 14, color: s.c }}>{s.v}</div>
              </div>
            ))}
          </div>

          {/* Multi-Horizon Realization & Carrying Cost Matrix */}
          <div style={{ marginTop: 16 }}>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
              Multi-Horizon Payoff Matrix (Projected Mandi Price vs Carrying Costs)
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
              {analysis.horizons.map((h) => {
                const isOptimal = h.horizonLabel === analysis.optimalHorizon;
                return (
                  <div
                    key={h.horizonMonths}
                    className="al-card"
                    style={{
                      padding: '1rem',
                      borderColor: isOptimal ? '#15803d' : '#e2e8f0',
                      borderWidth: isOptimal ? 2 : 1,
                      background: isOptimal ? '#f0fdf4' : 'white',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontSize: 12, fontWeight: 800, color: isOptimal ? '#15803d' : '#0f172a' }}>
                        {h.horizonLabel}
                      </span>
                      {isOptimal && (
                        <span style={{ fontSize: 10, fontWeight: 800, background: '#dcfce7', color: '#15803d', padding: '2px 6px', borderRadius: 4 }}>
                          OPTIMAL
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize: 18, fontWeight: 900, color: '#0f172a', marginBottom: 2 }}>
                      ₹{h.projectedPriceRs.toLocaleString('en-IN')}/qtl
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#15803d', marginLeft: 4 }}>
                        (+{h.expectedAppreciationPct}%)
                      </span>
                    </div>

                    <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.5, marginTop: 6, borderTop: '1px solid #f1f5f9', paddingTop: 6 }}>
                      <div>Carrying Cost: ₹{h.totalCarryingCostRs}/qtl</div>
                      <div style={{ fontSize: 10, color: '#94a3b8' }}>
                        (Rent ₹{h.storageRentRs} · Int ₹{h.capitalInterestRs} · Driage ₹{h.shrinkageLossRs})
                      </div>
                      <div>Break-Even Price: <b>₹{h.breakEvenPriceRs.toLocaleString('en-IN')}/qtl</b></div>
                    </div>

                    <div style={{ marginTop: 8, paddingTop: 6, borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>Lot Realization:</span>
                      <span style={{ fontSize: 13, fontWeight: 900, color: h.totalNetGainRs >= 0 ? '#15803d' : '#dc2626' }}>
                        {h.totalNetGainRs >= 0 ? `+₹${h.totalNetGainRs.toLocaleString('en-IN')}` : `-₹${Math.abs(h.totalNetGainRs).toLocaleString('en-IN')}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* e-NWR Pledge Financing Card */}
          <div
            className="al-card"
            style={{
              padding: '1.25rem',
              marginTop: 16,
              background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
              borderColor: '#bfdbfe',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#1d4ed8', letterSpacing: '0.05em' }}>
                  ELECTRONIC NEGOTIABLE WAREHOUSE RECEIPT (e-NWR) PLEDGE LOAN
                </span>
                <h4 style={{ fontSize: 17, fontWeight: 800, color: '#1e40af', marginTop: 2 }}>
                  Unlock ₹{analysis.enwrPledge.eligibleLoanAmountRs.toLocaleString('en-IN')} Cash Without Distress Selling
                </h4>
                <p style={{ fontSize: 12, color: '#1e3a8a', lineHeight: 1.5, marginTop: 4, maxWidth: 650 }}>
                  Deposit your produce in a WDRA-registered warehouse. Banks provide instant pledge credit up to 75% LTV at {analysis.enwrPledge.interestRatePct}% p.a. Monthly interest: ₹{analysis.enwrPledge.monthlyInterestCostRs.toLocaleString('en-IN')}. Stock sells automatically on e-NAM when lean season prices peak.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {analysis.warehouseLinks.map((wl) => (
                  <a
                    key={wl.label}
                    href={wl.url}
                    target="_blank"
                    rel="noreferrer"
                    className="al-btn"
                    style={{ fontSize: 11, padding: '4px 8px', background: 'white', color: '#1d4ed8', borderColor: '#bfdbfe' }}
                  >
                    <ExternalLink style={{ width: 11, height: 11 }} /> {wl.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* 7-Day Weather & Spoilage Timeline */}
          <div style={{ marginTop: 16 }}>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
              7-Day Spoilage Weather Forecast ({analysis.dryingHint})
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 8 }}>
              {analysis.days.map((d) => (
                <div key={d.date} className="al-stat">
                  <div className="al-stat-l">{d.weekday}</div>
                  <div className="al-stat-v" style={{ fontSize: 15 }}>{d.rainMm} mm</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{d.rh}% RH · {d.tMax}°C</div>
                </div>
              ))}
            </div>
          </div>

          {/* Safe Storage Protocol */}
          <div className="al-card" style={{ padding: '1rem', marginTop: 16 }}>
            <h4 style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', marginBottom: 6 }}>
              Safe Storage & Fumigation Protocols
            </h4>
            {analysis.storageProtocol.map((sp, idx) => (
              <div key={idx} style={{ fontSize: 12, color: '#475569', lineHeight: 1.5, display: 'flex', gap: 6, marginTop: 4 }}>
                <CheckCircle2 style={{ width: 14, height: 14, color: '#16a34a', flexShrink: 0, marginTop: 2 }} />
                <span>{sp}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {ai && <AiBlock headline={ai.headline} verdict={ai.verdict} insights={ai.insights} actions={ai.actions} />}
    </div>
  );
};

export const KccPack: React.FC = () => {
  const { language } = useLanguage();
  const p = useMemo(() => profile(), []);
  const [crop, setCrop] = useState(p.primaryCrops?.[0] || 'Wheat');
  const [acres, setAcres] = useState(Number(p.acres || 2) || 2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<EnhancedKccResult | null>(null);
  const [ai, setAi] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const runAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await calculateKccAppraisal(crop, acres);
      setAnalysis(res);
      saveLastAnalysis(FEATURE_KEYS.kccPack, res);
      try {
        const aiRes = await analyzeKccPackAi(JSON.stringify({
          farmerName: res.farmerName,
          acres: res.profileAcres || res.gpsAcres,
          crop: res.crops?.[0],
          totalYear1LimitRs: res.totalYear1LimitRs,
          collateralFree: res.collateralFree,
          score: res.readiness.totalScore,
          tier: res.readiness.tier,
          missingDocs: res.missing,
        }), language);
        setAi(aiRes);
      } catch { /* non-blocking */ }
    } catch (e: any) {
      setError(e?.message || 'KCC loan appraisal failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runAnalysis();
  }, [crop, acres]);

  const copyTalkingPoints = () => {
    if (!analysis) return;
    navigator.clipboard.writeText(analysis.talkingPoints.join('\n\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <PageHeader
        icon={Landmark}
        title="KCC / Loan Readiness Pack"
        subtitle="Official RBI/NABARD Scale of Finance credit limit calculus, 5-year progressive schedules, 4% GoI subvention, and 100-point loan audit."
        gradient="linear-gradient(145deg, #6366f1, #4338ca)"
        action={
          analysis ? (
            <div style={{ minWidth: 260 }}>
              <PdfReportButton
                title="Statutory KCC / Agricultural Credit Appraisal Dossier"
                subtitle={`${analysis.farmerName || 'Farmer'} — ₹${analysis.totalYear1LimitRs.toLocaleString('en-IN')} Limit`}
                filename={`AgroLens-KCC-${analysis.farmerName || 'Appraisal'}`}
                {...kccPackReport(analysis)}
              />
            </div>
          ) : undefined
        }
      />

      {/* Input Controls */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, margin: '1rem 0' }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
          Crop Financed
          <select value={crop} onChange={(e) => setCrop(e.target.value)} style={fieldStyle}>
            {['Wheat', 'Paddy (Common)', 'Paddy (Grade A)', 'Cotton', 'Sugarcane', 'Mustard', 'Gram (Chana)', 'Soybean', 'Groundnut', 'Maize', 'Moong', 'Potato', 'Onion'].map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
          Cultivated Land (Acres)
          <input type="number" min={0.25} step={0.25} value={acres} onChange={(e) => setAcres(Number(e.target.value))} style={fieldStyle} />
        </label>
      </div>

      <button className="al-btn al-btn-primary" onClick={runAnalysis} disabled={loading}>
        {loading ? <Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> : <Landmark style={{ width: 14, height: 14 }} />}
        Recompute Loan Appraisal
      </button>

      {error && <div className="al-card" style={{ padding: 12, color: '#991b1b', background: '#fef2f2', marginTop: 12 }}>{error}</div>}

      {analysis && (
        <>
          {/* Hero Credit Appraisal Card */}
          <div
            className="al-card"
            style={{
              padding: '1.25rem',
              marginTop: '1rem',
              background: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)',
              borderColor: '#c7d2fe',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#4338ca', letterSpacing: '0.05em' }}>
                  STATUTORY YEAR 1 CASH CREDIT LIMIT (DLTC/SLBC SOF)
                </span>
                <h3 style={{ fontSize: 28, fontWeight: 900, color: '#312e81', marginTop: 2, marginBottom: 4 }}>
                  ₹{analysis.totalYear1LimitRs.toLocaleString('en-IN')}
                </h3>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{
                    fontSize: 11,
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: 6,
                    background: analysis.collateralFree ? '#dcfce7' : '#fef3c7',
                    color: analysis.collateralFree ? '#15803d' : '#92400e',
                  }}>
                    {analysis.collateralFree ? '100% COLLATERAL-FREE (≤ ₹1.60L)' : 'LAND CHARGE REQUIRED (> ₹1.60L)'}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 6, background: '#dbeafe', color: '#1e40af' }}>
                    4.0% NET EFFECTIVE INTEREST RATE
                  </span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#4338ca' }}>LOAN READINESS SCORE</div>
                <div style={{ fontSize: 26, fontWeight: 900, color: analysis.readiness.totalScore >= 80 ? '#15803d' : '#d97706' }}>
                  {analysis.readiness.totalScore}/100
                </div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#4338ca' }}>[{analysis.readiness.tier}]</div>
              </div>
            </div>
          </div>

          {/* Quick Demographics Bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8, marginTop: 12 }}>
            {[
              { l: 'FARMER', v: analysis.farmerName || 'Profile Name' },
              { l: 'LOCATION', v: analysis.locationLabel || 'GPS Area' },
              { l: 'GIS ACRES', v: `${analysis.profileAcres || analysis.gpsAcres} ac (${analysis.plotPoints} pts)` },
              { l: 'SOIL CARD', v: analysis.soil.present ? `pH ${analysis.soil.ph}` : 'Missing' },
              { l: 'ANNUAL SAVINGS', v: `₹${analysis.subvention.annualSavingsRs.toLocaleString('en-IN')}`, c: '#15803d' },
              { l: 'YEAR 5 CEILING', v: `₹${analysis.fiveYearSchedule.year5Rs.toLocaleString('en-IN')}` },
            ].map((s) => (
              <div key={s.l} className="al-stat">
                <div className="al-stat-l">{s.l}</div>
                <div className="al-stat-v" style={{ fontSize: 13, color: s.c }}>{s.v}</div>
              </div>
            ))}
          </div>

          {/* Scale of Finance Breakdown (Components A, B, C) */}
          <div className="al-card" style={{ padding: '1rem', marginTop: 16 }}>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
              Statutory Scale of Finance (SoF) Breakdown
            </h4>
            {analysis.cropFinance.map((cf) => (
              <div key={cf.crop} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8, background: '#f8fafc', padding: 10, borderRadius: 8 }}>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Crop & Scale of Finance</div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{cf.crop} @ ₹{cf.sofPerAcreRs}/ac</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Component A (Crop Cultivation)</div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>₹{cf.componentA_Rs.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Component B (10% Household)</div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>₹{cf.componentB_Rs.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Component C (20% Maint & Ins)</div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>₹{cf.componentC_Rs.toLocaleString('en-IN')}</div>
                </div>
              </div>
            ))}
          </div>

          {/* 5-Year Progressive Revolving Limit Schedule */}
          <div className="al-card" style={{ padding: '1rem', marginTop: 16 }}>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
              5-Year Progressive Drawing Limit Schedule (10% Annual Step-up per NABARD)
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, textAlign: 'center' }}>
              {[
                { y: 'Year 1', a: analysis.fiveYearSchedule.year1Rs, p: 'Base' },
                { y: 'Year 2', a: analysis.fiveYearSchedule.year2Rs, p: '+10%' },
                { y: 'Year 3', a: analysis.fiveYearSchedule.year3Rs, p: '+21%' },
                { y: 'Year 4', a: analysis.fiveYearSchedule.year4Rs, p: '+33.1%' },
                { y: 'Year 5 (Ceiling)', a: analysis.fiveYearSchedule.year5Rs, p: '+46.4%' },
              ].map((s) => (
                <div key={s.y} style={{ background: '#f8fafc', padding: 8, borderRadius: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>{s.y}</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', margin: '2px 0' }}>₹{s.a.toLocaleString('en-IN')}</div>
                  <div style={{ fontSize: 10, color: '#15803d' }}>{s.p}</div>
                </div>
              ))}
            </div>
          </div>

          {/* State Land Record Portal Button */}
          <div className="al-card" style={{ padding: '1rem', marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b' }}>OFFICIAL STATE LAND REGISTRY</div>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>{analysis.landPortal.name} ({analysis.landPortal.state})</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>Print official RoR / 7-12 / Khatauni required by the bank credit officer.</div>
            </div>
            <a href={analysis.landPortal.url} target="_blank" rel="noreferrer" className="al-btn al-btn-primary">
              <ExternalLink style={{ width: 14, height: 14 }} /> Open {analysis.landPortal.name}
            </a>
          </div>

          {/* Document Verification Audit */}
          <div style={{ marginTop: 16 }}>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
              100-Point Document Readiness Audit ({analysis.missing.length} item(s) pending)
            </h4>
            <div style={{ display: 'grid', gap: 6 }}>
              {analysis.docs.map((d) => (
                <div
                  key={d.id}
                  className="al-card"
                  style={{
                    padding: '0.6rem 0.85rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderColor: d.ready ? '#bbf7d0' : '#fecaca',
                    background: d.ready ? '#f0fdf4' : '#fff',
                  }}
                >
                  <span style={{ fontSize: 12 }}>
                    {d.label} <span style={{ color: '#94a3b8' }}>({d.source === 'app' ? 'Verified in App' : 'Bring to Bank'})</span>
                  </span>
                  <b style={{ fontSize: 11, color: d.ready ? '#15803d' : '#b91c1c' }}>
                    {d.ready ? 'VERIFIED' : 'PENDING'}
                  </b>
                </div>
              ))}
            </div>
          </div>

          {/* Banker Negotiation Talking Points */}
          <div className="al-card" style={{ padding: '1rem', marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h4 style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Branch Manager Briefing Directives
              </h4>
              <button className="al-btn" onClick={copyTalkingPoints} style={{ fontSize: 11, padding: '4px 8px' }}>
                {copied ? <Check style={{ width: 12, height: 12, color: '#15803d' }} /> : <Copy style={{ width: 12, height: 12 }} />}
                {copied ? 'Copied' : 'Copy Points'}
              </button>
            </div>
            {analysis.talkingPoints.map((tp, idx) => (
              <p key={idx} style={{ fontSize: 12, color: '#334155', lineHeight: 1.5, marginTop: 4 }}>
                {idx + 1}. {tp}
              </p>
            ))}
          </div>
        </>
      )}

      {ai && <AiBlock headline={ai.headline} verdict={ai.verdict} insights={ai.insights} actions={ai.actions} />}
    </div>
  );
};

export const AgriPowerSlot: React.FC = () => {
  const { language } = useLanguage();
  const p = useMemo(() => profile(), []);
  const [powerType, setPowerType] = useState<PowerSupplyType>('grid_feeder');
  const [discomId, setDiscomId] = useState('pspcl_pb');
  const [motorHp, setMotorHp] = useState(5);
  const [headM, setHeadM] = useState(45);
  const [acres, setAcres] = useState(Number(p.acres || 2) || 2);
  const [crop, setCrop] = useState(p.primaryCrops?.[0] || 'Wheat');
  const [place, setPlace] = useState(() => p.location || readSavedIndiaLocation());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<EnhancedPowerSlotResult | null>(null);
  const [ai, setAi] = useState<any>(null);

  const runAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await calculateEnhancedPowerSlot({
        powerType,
        discomPresetId: discomId,
        motorHp,
        headM,
        acres,
        crop,
        placeHint: place,
      });
      setAnalysis(res);
      saveLastAnalysis(FEATURE_KEYS.powerSlot, res);
      try {
        const aiRes = await analyzePowerSlotAi(JSON.stringify({
          place: res.location.label,
          powerType: res.powerType,
          pumpHp: res.pumpSpec.motorHp,
          pumpHours: res.pumpableHours,
          skipHours: res.skippedHours,
          rainNext48Mm: res.totalRainNext48Mm,
          litresDelivered: res.totalLitresDelivered,
          moneySavedRs: res.moneySavedRs,
        }), language);
        setAi(aiRes);
      } catch { /* non-blocking */ }
    } catch (e: any) {
      setError(e?.message || 'Power slot analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runAnalysis();
  }, [powerType, discomId, motorHp, headM, acres, crop, place]);

  const statusColor = (st: string) => {
    if (st === 'PUMP_OPTIMAL') return '#16a34a';
    if (st === 'SKIP_RAIN') return '#dc2626';
    if (st === 'SOLAR_LOW') return '#d97706';
    return '#94a3b8';
  };

  return (
    <div>
      <PageHeader
        icon={Zap}
        title="Agri Power Slot"
        subtitle="DISCOM 3-phase rural rosters, PM-KUSUM solar irradiance pumping, and hydraulic flow scheduling."
        gradient="linear-gradient(145deg, #eab308, #ca8a04)"
        action={
          analysis ? (
            <div style={{ minWidth: 260 }}>
              <PdfReportButton
                title="Agri Power & Irrigation Dispatch Schedule"
                subtitle={`${analysis.crop} on ${analysis.acres} ac — ${analysis.pumpableHours}h Pumping`}
                filename={`AgroLens-Power-Slot-${analysis.crop}`}
                {...powerSlotReport(analysis)}
              />
            </div>
          ) : undefined
        }
      />

      {/* Power Regime Toggle */}
      <div style={{ display: 'flex', gap: 6, margin: '1rem 0', flexWrap: 'wrap' }}>
        {[
          { id: 'grid_feeder', label: 'Grid Feeder (DISCOM)', icon: Zap },
          { id: 'pm_kusum_solar', label: 'PM-KUSUM Solar Pump', icon: Sun },
          { id: 'diesel_pump', label: 'Diesel Engine / Genset', icon: Droplets },
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => setPowerType(btn.id as PowerSupplyType)}
            className="al-btn"
            style={{
              background: powerType === btn.id ? '#0f172a' : '#f8fafc',
              color: powerType === btn.id ? '#fff' : '#475569',
              borderColor: powerType === btn.id ? '#0f172a' : '#e2e8f0',
            }}
          >
            <btn.icon style={{ width: 14, height: 14 }} /> {btn.label}
          </button>
        ))}
      </div>

      {/* Input Controls */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 12 }}>
        {powerType === 'grid_feeder' && (
          <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
            State DISCOM Roster
            <select value={discomId} onChange={(e) => setDiscomId(e.target.value)} style={fieldStyle}>
              {DISCOM_PRESETS.map((dp) => (
                <option key={dp.id} value={dp.id}>
                  {dp.discomName} ({dp.typicalHours}h roster)
                </option>
              ))}
            </select>
          </label>
        )}
        <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
          Motor Rating (HP)
          <select value={motorHp} onChange={(e) => setMotorHp(Number(e.target.value))} style={fieldStyle}>
            {[3, 5, 7.5, 10, 15].map((hp) => <option key={hp} value={hp}>{hp} HP Submersible</option>)}
          </select>
        </label>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
          Total Dynamic Head (m)
          <input type="number" min={10} max={150} value={headM} onChange={(e) => setHeadM(Number(e.target.value))} style={fieldStyle} />
        </label>
        <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
          Irrigated Land (Acres)
          <input type="number" min={0.25} step={0.25} value={acres} onChange={(e) => setAcres(Number(e.target.value))} style={fieldStyle} />
        </label>
        <IndiaLocationSelect value={place} onChange={setPlace} label="Place (blank = GPS)" />
      </div>

      <button className="al-btn al-btn-primary" onClick={runAnalysis} disabled={loading}>
        {loading ? <Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> : <Zap style={{ width: 14, height: 14 }} />}
        Recompute Power Dispatch
      </button>

      {error && <div className="al-card" style={{ padding: 12, color: '#991b1b', background: '#fef2f2', marginTop: 12 }}>{error}</div>}

      {analysis && (
        <>
          {/* Hero Power Dispatch Banner */}
          <div
            className="al-card"
            style={{
              padding: '1.25rem',
              marginTop: '1rem',
              background: 'linear-gradient(135deg, #fefce8 0%, #fef08a 100%)',
              borderColor: '#fde047',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#854d0e', letterSpacing: '0.05em' }}>
                  48-HOUR DISPATCH & RAIN AVOIDANCE STATUS
                </span>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#713f12', marginTop: 2, marginBottom: 4 }}>
                  {analysis.pumpableHours > 0 ? `${analysis.pumpableHours} Optimal Pumping Hours Scheduled` : 'No Pumping Recommended Today'}
                </h3>
                <p style={{ fontSize: 13, color: '#854d0e', lineHeight: 1.5, maxWidth: 650 }}>
                  {analysis.note}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#854d0e' }}>MONEY SAVED (RAIN SKIPPED)</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#15803d' }}>
                  ₹{analysis.moneySavedRs.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: 11, color: '#854d0e' }}>{analysis.skippedHours} hrs skipped before rain</div>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8, marginTop: 12 }}>
            {[
              { l: 'DISCHARGE CAPACITY', v: `${analysis.pumpSpec.dischargeLpm} LPM (${analysis.pumpSpec.dischargeM3PerHour} m³/h)` },
              { l: 'DELIVERED VOLUME', v: `${analysis.totalLitresDelivered.toLocaleString('en-IN')} L` },
              { l: '48H RAIN TOTAL', v: `${analysis.totalRainNext48Mm} mm` },
              { l: 'SOIL DEFICIT REMAINING', v: `${analysis.irrigationDeficitMm} mm` },
              { l: 'POWER DRAW', v: `${analysis.pumpSpec.powerDrawKw} kW (${analysis.totalPowerKwh} kWh)` },
              { l: 'PEAK SOLAR', v: `${analysis.peakSolarWm2} W/m²` },
            ].map((s) => (
              <div key={s.l} className="al-stat">
                <div className="al-stat-l">{s.l}</div>
                <div className="al-stat-v" style={{ fontSize: 13 }}>{s.v}</div>
              </div>
            ))}
          </div>

          {/* 48-Hour Chronological Timeline */}
          <div style={{ marginTop: 16 }}>
            <h4 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
              48-Hour Chronological Power & Pumping Schedule
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
              {analysis.hours.slice(0, 24).map((h) => (
                <div
                  key={h.time}
                  className="al-stat"
                  style={{
                    borderColor: `${statusColor(h.status)}44`,
                    background: h.status === 'PUMP_OPTIMAL' ? '#f0fdf4' : h.status === 'SKIP_RAIN' ? '#fef2f2' : '#f8fafc',
                  }}
                >
                  <div className="al-stat-l">{h.hourLabel}</div>
                  <div className="al-stat-v" style={{ fontSize: 13, color: statusColor(h.status) }}>
                    {h.verdictLabel}
                  </div>
                  <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>
                    {h.rainMm > 0 ? `${h.rainMm} mm rain` : h.solarWm2 > 0 ? `${h.solarWm2} W/m²` : 'Dry'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Motor Protection Checklist */}
          <div className="al-card" style={{ padding: '1rem', marginTop: 16 }}>
            <h4 style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', marginBottom: 6 }}>
              Submersible Motor Protection & Electrical Safety Directives
            </h4>
            {analysis.safetyChecklist.map((sc, idx) => (
              <div key={idx} style={{ fontSize: 12, color: '#475569', lineHeight: 1.5, display: 'flex', gap: 6, marginTop: 4 }}>
                <CheckCircle2 style={{ width: 14, height: 14, color: '#16a34a', flexShrink: 0, marginTop: 2 }} />
                <span>{sc}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {ai && <AiBlock headline={ai.headline} verdict={ai.verdict} insights={ai.insights} actions={ai.actions} />}
    </div>
  );
};

