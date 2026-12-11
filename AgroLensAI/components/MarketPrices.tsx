import React, { useState } from 'react';
import { PageHeader } from './PageHeader';
import {
    TrendingUp,
    Loader2,
    ArrowUpRight,
    ArrowDownRight,
    ExternalLink,
    ShieldCheck,
    AlertCircle,
    IndianRupee,
    Scale,
    Warehouse,
    CheckCircle2,
    Info,
    Building2,
    Sparkles,
    BarChart2,
    Droplets
} from 'lucide-react';
import {
    ResponsiveContainer,
    ComposedChart,
    Area,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ReferenceLine
} from 'recharts';
import { GeminiStatus } from './GeminiStatus';
import { getMarketPrediction, MANDI_CROPS } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';
import { IndiaLocationSelect } from './IndiaLocationSelect';
import { readSavedIndiaLocation } from '../data/indiaLocations';
import PdfReportButton from './PdfReportButton';
import { FEATURE_KEYS, marketReport, saveLastAnalysis } from '../services/pdfReport';

const MarketPrices: React.FC = () => {
    const { language } = useLanguage();
    const [crop, setCrop] = useState('Wheat');
    const [location, setLocation] = useState(readSavedIndiaLocation);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const applyPreset = (presetCrop: string, presetLoc: string) => {
        setCrop(presetCrop);
        setLocation(presetLoc);
    };

    const handleFetch = async () => {
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const data = await getMarketPrediction(crop, location, language);
            setResult(data);
            saveLastAnalysis(FEATURE_KEYS.market, { ...data, _crop: crop, _location: location });
        } catch (err: any) {
            setError(err.message || 'Failed to fetch market data.');
        } finally {
            setIsLoading(false);
        }
    };

    const spotPrice = result?.currentSpotPrice || result?.trends?.[2]?.price || 0;
    const mspPrice = result?.mspBenchmark || null;
    const minToday = result?.minPriceToday || (spotPrice ? Math.round(spotPrice * 0.94) : 0);
    const maxToday = result?.maxPriceToday || (spotPrice ? Math.round(spotPrice * 1.06) : 0);
    const rec = result?.recommendedAction;
    const faq = result?.faqQualityStandards;
    const drivers = Array.isArray(result?.policyAndDrivers) ? result.policyAndDrivers : [];
    const mandis = Array.isArray(result?.primaryMandis) ? result.primaryMandis : [];

    // Format chart data for Recharts
    const chartData = (result?.trends || []).map((t: any) => ({
        month: t.month,
        ModalPrice: t.price,
        MinPrice: t.minPrice || Math.round(t.price * 0.94),
        MaxPrice: t.maxPrice || Math.round(t.price * 1.06),
        Phase: t.phase || 'Forecast',
        ChangePct: t.projectedChangePct || 0
    }));

    // Trade status banner color config
    const isAboveMsp = result?.tradeStatus === 'ABOVE_MSP' || (mspPrice && spotPrice > mspPrice);
    const isNearMsp = result?.tradeStatus === 'NEAR_MSP' || (mspPrice && Math.abs(spotPrice - mspPrice) <= 50);
    const isBelowMsp = result?.tradeStatus === 'BELOW_MSP_DISTRESS' || (mspPrice && spotPrice < mspPrice - 50);

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '3rem' }}>
            <PageHeader
                icon={TrendingUp}
                title="Mandi Market Intelligence & APMC Forecaster"
                subtitle="Live Agmarknet wholesale benchmark corridors, CACP Minimum Support Prices (MSP), and trading advisory grounded in trade fundamentals."
                gradient="linear-gradient(145deg, #d97706, #b45309)"
            />
            <GeminiStatus />

            {/* Quick Mandi Presets */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Quick Presets:
                </span>
                <button
                    type="button"
                    onClick={() => applyPreset('Wheat', 'Khanna, Ludhiana, Punjab')}
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', borderRadius: '9999px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#334155', cursor: 'pointer', fontWeight: 600 }}
                >
                    🌾 Khanna Wheat (PB)
                </button>
                <button
                    type="button"
                    onClick={() => applyPreset('Paddy (Common)', 'Karnal, Haryana')}
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', borderRadius: '9999px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#334155', cursor: 'pointer', fontWeight: 600 }}
                >
                    🍚 Karnal Paddy (HR)
                </button>
                <button
                    type="button"
                    onClick={() => applyPreset('Mustard', 'Bharatpur, Rajasthan')}
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', borderRadius: '9999px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#334155', cursor: 'pointer', fontWeight: 600 }}
                >
                    🌼 Bharatpur Mustard (RJ)
                </button>
                <button
                    type="button"
                    onClick={() => applyPreset('Soybean', 'Ujjain, Madhya Pradesh')}
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', borderRadius: '9999px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#334155', cursor: 'pointer', fontWeight: 600 }}
                >
                    🌿 Ujjain Soybean (MP)
                </button>
                <button
                    type="button"
                    onClick={() => applyPreset('Cotton', 'Rajkot, Gujarat')}
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', borderRadius: '9999px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#334155', cursor: 'pointer', fontWeight: 600 }}
                >
                    🌱 Rajkot Cotton (GJ)
                </button>
                <button
                    type="button"
                    onClick={() => applyPreset('Chana', 'Bikaner, Rajasthan')}
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', borderRadius: '9999px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#334155', cursor: 'pointer', fontWeight: 600 }}
                >
                    🌰 Bikaner Chana (RJ)
                </button>
                <button
                    type="button"
                    onClick={() => applyPreset('Onion', 'Lasalgaon, Nashik, Maharashtra')}
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', borderRadius: '9999px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#334155', cursor: 'pointer', fontWeight: 600 }}
                >
                    🧅 Lasalgaon Onion (MH)
                </button>
            </div>

            {/* Selection Card */}
            <div style={{ background: 'white', borderRadius: '1.25rem', padding: '1.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', marginBottom: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.35rem' }}>
                            Commodity / Agricultural Crop
                        </label>
                        <select
                            value={crop}
                            onChange={e => setCrop(e.target.value)}
                            style={{ width: '100%', padding: '0.65rem 0.75rem', borderRadius: '0.75rem', border: '1px solid #cbd5e1', fontSize: '0.875rem', background: '#f8fafc', fontWeight: 500 }}
                        >
                            {MANDI_CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <IndiaLocationSelect value={location} onChange={setLocation} label="APMC Mandi / Trading District (Auto-Syncs with Agmarknet)" />
                    </div>
                </div>

                <button
                    onClick={handleFetch}
                    disabled={isLoading}
                    style={{
                        width: '100%',
                        background: isLoading ? '#94a3b8' : 'linear-gradient(135deg, #d97706, #b45309)',
                        color: 'white',
                        border: 'none',
                        padding: '0.875rem 1.5rem',
                        borderRadius: '0.75rem',
                        fontWeight: 700,
                        fontSize: '0.95rem',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.6rem',
                        boxShadow: '0 4px 12px rgba(217, 119, 6, 0.25)',
                        transition: 'all 0.2s ease'
                    }}
                >
                    {isLoading ? (
                        <>
                            <Loader2 style={{ width: 20, height: 20, animation: 'spin 1s linear infinite' }} />
                            Querying Agmarknet & Synthesizing APMC Price Trajectories...
                        </>
                    ) : (
                        <>
                            <TrendingUp style={{ width: 20, height: 20 }} />
                            Generate Mandi Intelligence & Price Forecast
                        </>
                    )}
                </button>
            </div>

            {error && (
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <AlertCircle style={{ width: 20, height: 20, color: '#dc2626', flexShrink: 0 }} />
                    <p style={{ color: '#991b1b', fontSize: '0.875rem', margin: 0 }}>{error}</p>
                </div>
            )}

            {result && (
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                    {result.isCached && (
                        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '0.75rem', padding: '0.75rem 1rem', fontSize: '0.8125rem', color: '#92400e', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Info style={{ width: 16, height: 16, flexShrink: 0 }} />
                            Showing cached mandi benchmark. Values refreshed from local database.
                        </div>
                    )}

                    {/* Current Spot & Valuation Banner */}
                    <div style={{
                        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                        borderRadius: '1.25rem',
                        padding: '1.75rem',
                        color: 'white',
                        boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.3)',
                        position: 'relative'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem' }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                                    <span style={{ background: 'rgba(255, 255, 255, 0.15)', padding: '0.2rem 0.6rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700 }}>
                                        {crop}
                                    </span>
                                    <span style={{ background: 'rgba(217, 119, 6, 0.3)', color: '#fbbf24', padding: '0.2rem 0.6rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600 }}>
                                        {location || 'National APMC Index'}
                                    </span>
                                </div>
                                <div style={{ fontSize: '0.8125rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                                    Current Wholesale Modal Price
                                </div>
                                <div style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15, marginTop: '0.25rem', color: '#34d399' }}>
                                    ₹{spotPrice.toLocaleString('en-IN')}{' '}
                                    <span style={{ fontSize: '1rem', fontWeight: 600, color: '#94a3b8' }}>/ Quintal</span>
                                </div>
                                <div style={{ fontSize: '0.875rem', opacity: 0.9, marginTop: '0.35rem', color: '#cbd5e1' }}>
                                    Daily Bidding Range: <strong>₹{minToday.toLocaleString('en-IN')} – ₹{maxToday.toLocaleString('en-IN')}</strong> / Qtl
                                </div>
                            </div>

                            {/* MSP Trade Status & Badges */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
                                {mspPrice ? (
                                    <div style={{
                                        background: isAboveMsp ? 'rgba(34, 197, 94, 0.15)' : isNearMsp ? 'rgba(59, 130, 246, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                        border: `1px solid ${isAboveMsp ? '#22c55e' : isNearMsp ? '#3b82f6' : '#ef4444'}`,
                                        padding: '0.5rem 1rem',
                                        borderRadius: '0.75rem',
                                        textAlign: 'right'
                                    }}>
                                        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700, color: isAboveMsp ? '#86efac' : isNearMsp ? '#93c5fd' : '#fca5a5' }}>
                                            Govt CACP MSP: ₹{mspPrice.toLocaleString('en-IN')} / Qtl
                                        </div>
                                        <div style={{ fontSize: '0.95rem', fontWeight: 800, color: isAboveMsp ? '#4ade80' : isNearMsp ? '#60a5fa' : '#f87171', marginTop: '0.15rem' }}>
                                            {result.mspDiffRs >= 0
                                                ? `+₹${result.mspDiffRs.toLocaleString('en-IN')} (+${result.mspDiffPercent}%) Above MSP`
                                                : `-₹${Math.abs(result.mspDiffRs).toLocaleString('en-IN')} (${result.mspDiffPercent}%) Below MSP`}
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ background: 'rgba(168, 85, 247, 0.15)', border: '1px solid #a855f7', padding: '0.5rem 1rem', borderRadius: '0.75rem', textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700, color: '#d8b4fe' }}>
                                            Market Regime
                                        </div>
                                        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#c084fc', marginTop: '0.15rem' }}>
                                            Free Horticultural / Open Auction
                                        </div>
                                    </div>
                                )}

                                {result.arrivalPressure && (
                                    <span style={{
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '9999px',
                                        background: result.arrivalPressure === 'PEAK_HARVEST_GLUT' ? '#78350f' : '#064e3b',
                                        color: result.arrivalPressure === 'PEAK_HARVEST_GLUT' ? '#fde68a' : '#6ee7b7',
                                        border: `1px solid ${result.arrivalPressure === 'PEAK_HARVEST_GLUT' ? '#b45309' : '#047857'}`
                                    }}>
                                        Arrivals: {String(result.arrivalPressure).replace(/_/g, ' ')}
                                    </span>
                                )}
                            </div>
                        </div>

                        {mandis.length > 0 && (
                            <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255, 255, 255, 0.15)', fontSize: '0.75rem', color: '#94a3b8' }}>
                                🏛 Benchmark APMCs: <span style={{ color: '#e2e8f0' }}>{mandis.join(' · ')}</span>
                            </div>
                        )}
                    </div>

                    {/* Trader Recommendation & Selling Strategy Card */}
                    {rec && (
                        <div style={{ background: 'white', borderRadius: '1.25rem', padding: '1.5rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid #f1f5f9' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Warehouse style={{ width: 18, height: 18, color: '#d97706' }} />
                                    <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>
                                        Farmer Selling Strategy & Storage Recommendation
                                    </h4>
                                </div>
                                <span style={{
                                    fontSize: '0.75rem',
                                    fontWeight: 800,
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '0.5rem',
                                    background: rec.strategy === 'STRONG_HOLD' ? '#dcfce7' : rec.strategy === 'PROCURE_AT_MSP' ? '#fee2e2' : '#fef3c7',
                                    color: rec.strategy === 'STRONG_HOLD' ? '#166534' : rec.strategy === 'PROCURE_AT_MSP' ? '#991b1b' : '#92400e',
                                    border: `1px solid ${rec.strategy === 'STRONG_HOLD' ? '#86efac' : rec.strategy === 'PROCURE_AT_MSP' ? '#fca5a5' : '#fde68a'}`
                                }}>
                                    {rec.strategy.replace(/_/g, ' ')}
                                </span>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Suggested Action</div>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', marginTop: '0.25rem' }}>
                                        {rec.headline}
                                    </div>
                                    <div style={{ fontSize: '0.8125rem', color: '#475569', marginTop: '0.5rem', lineHeight: 1.45 }}>
                                        {rec.rationale}
                                    </div>
                                </div>

                                <div style={{ background: '#f0fdf4', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #bbf7d0', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534' }}>Recommended Holding Window</span>
                                        <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#166534' }}>{rec.holdingPeriodDays} Days</span>
                                    </div>
                                    {rec.projectedNetGainRsPerQtl > 0 && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534' }}>Projected Net Economic Gain</span>
                                            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#15803d' }}>
                                                +₹{rec.projectedNetGainRsPerQtl} / Qtl
                                            </span>
                                        </div>
                                    )}
                                    <div style={{ fontSize: '0.7rem', color: '#166534', opacity: 0.85 }}>
                                        Calculated after deducting WDRA accredited warehouse storage & handling fees (~₹18–₹25/qtl/mo).
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Interactive 6-Month Price Trajectory Chart */}
                    {chartData.length > 0 && (
                        <div style={{ background: 'white', borderRadius: '1.25rem', padding: '1.5rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <BarChart2 style={{ width: 18, height: 18, color: '#2563eb' }} />
                                    <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>
                                        6-Month APMC Wholesale Trajectory & Corridor (₹/Quintal)
                                    </h4>
                                </div>
                                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
                                    Shaded band represents min-max daily auction spread
                                </span>
                            </div>

                            {/* Recharts Trajectory */}
                            <div style={{ width: '100%', height: '320px', marginBottom: '1.25rem' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                                        <defs>
                                            <linearGradient id="mandiCorridor" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.03} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis
                                            dataKey="month"
                                            stroke="#64748b"
                                            fontSize={12}
                                            tickLine={false}
                                            dy={8}
                                        />
                                        <YAxis
                                            stroke="#64748b"
                                            fontSize={12}
                                            tickLine={false}
                                            domain={['dataMin - 150', 'dataMax + 150']}
                                            tickFormatter={(val) => `₹${val}`}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                background: '#0f172a',
                                                border: 'none',
                                                borderRadius: '0.75rem',
                                                color: 'white',
                                                fontSize: '0.8rem',
                                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                                            }}
                                            formatter={(value: any, name: any) => [`₹${Number(value).toLocaleString('en-IN')}`, name]}
                                        />
                                        <Legend verticalAlign="top" height={36} />

                                        {mspPrice && (
                                            <ReferenceLine
                                                y={mspPrice}
                                                stroke="#f59e0b"
                                                strokeDasharray="4 4"
                                                strokeWidth={2}
                                                label={{ value: `MSP ₹${mspPrice}`, fill: '#b45309', fontSize: 11, position: 'right' }}
                                            />
                                        )}

                                        <Area
                                            type="monotone"
                                            dataKey="MaxPrice"
                                            stroke="none"
                                            fill="url(#mandiCorridor)"
                                            name="Max Daily Bid"
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="ModalPrice"
                                            stroke="#10b981"
                                            strokeWidth={3}
                                            dot={{ r: 5, fill: '#059669', strokeWidth: 2, stroke: '#ffffff' }}
                                            activeDot={{ r: 8 }}
                                            name="Modal Wholesale Price"
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="MinPrice"
                                            stroke="#94a3b8"
                                            strokeWidth={1.5}
                                            strokeDasharray="2 2"
                                            dot={false}
                                            name="Min Floor Bid"
                                        />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Monthly Breakdown Grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem' }}>
                                {chartData.map((t: any, i: number) => {
                                    const isCurrent = t.Phase === 'Current Spot';
                                    return (
                                        <div
                                            key={i}
                                            style={{
                                                padding: '0.75rem',
                                                borderRadius: '0.75rem',
                                                background: isCurrent ? '#f0fdf4' : '#f8fafc',
                                                border: isCurrent ? '2px solid #86efac' : '1px solid #e2e8f0',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '0.2rem'
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isCurrent ? '#166534' : '#475569' }}>
                                                    {t.month}
                                                </span>
                                                <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '0.1rem 0.4rem', borderRadius: '0.25rem', background: isCurrent ? '#bbf7d0' : '#e2e8f0', color: isCurrent ? '#14532d' : '#64748b' }}>
                                                    {t.Phase}
                                                </span>
                                            </div>
                                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                                                ₹{t.ModalPrice.toLocaleString('en-IN')}
                                            </div>
                                            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                                                Band: ₹{t.MinPrice} – ₹{t.MaxPrice}
                                            </div>
                                            {i > 0 && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.15rem', fontSize: '0.7rem', fontWeight: 700, color: t.ChangePct >= 0 ? '#16a34a' : '#dc2626' }}>
                                                    {t.ChangePct >= 0 ? <ArrowUpRight style={{ width: 12, height: 12 }} /> : <ArrowDownRight style={{ width: 12, height: 12 }} />}
                                                    {Math.abs(t.ChangePct)}%
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* e-NAM & APMC Fair Average Quality (FAQ) Standards */}
                    {faq && (
                        <div style={{ background: 'white', borderRadius: '1.25rem', padding: '1.5rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid #f1f5f9' }}>
                                <ShieldCheck style={{ width: 18, height: 18, color: '#059669' }} />
                                <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>
                                    e-NAM & APMC Fair Average Quality (FAQ) Standards
                                </h4>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Max Permissible Moisture</div>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginTop: '0.2rem' }}>
                                        {faq.maxMoisturePct}%
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.2rem' }}>Ceiling for zero deductions</div>
                                </div>

                                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Foreign Matter / Inerts Ceiling</div>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginTop: '0.2rem' }}>
                                        {faq.maxForeignMatterPct}%
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.2rem' }}>Straw, dirt & non-grain parts</div>
                                </div>

                                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Damaged / Shriveled Limit</div>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginTop: '0.2rem' }}>
                                        {faq.maxDamagedPct}%
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.2rem' }}>Insect/fungal infected grains</div>
                                </div>
                            </div>

                            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '0.75rem', padding: '0.875rem 1rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                                <AlertCircle style={{ width: 16, height: 16, color: '#b45309', flexShrink: 0, marginTop: 2 }} />
                                <div style={{ fontSize: '0.8125rem', color: '#78350f', lineHeight: 1.45 }}>
                                    <strong>Commission Agent (Arhtiya) Protection Advisory:</strong> {faq.advisoryNote}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Market Fundamentals & Government Policy Drivers */}
                    {drivers.length > 0 && (
                        <div style={{ background: 'white', borderRadius: '1.25rem', padding: '1.5rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid #f1f5f9' }}>
                                <Sparkles style={{ width: 18, height: 18, color: '#d97706' }} />
                                <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>
                                    Market Fundamentals & Policy Watch
                                </h4>
                            </div>

                            <div style={{ display: 'grid', gap: '0.5rem' }}>
                                {drivers.map((d: string, i: number) => (
                                    <div key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', padding: '0.25rem 0' }}>
                                        <CheckCircle2 style={{ width: 15, height: 15, color: '#d97706', flexShrink: 0, marginTop: 3 }} />
                                        <p style={{ margin: 0, fontSize: '0.8125rem', color: '#334155', lineHeight: 1.45 }}>{d}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Data Sources */}
                    {result.sources?.length > 0 && (
                        <div style={{ background: 'white', borderRadius: '1rem', padding: '1rem', border: '1px solid #e2e8f0' }}>
                            <h4 style={{ fontWeight: 700, color: '#334155', fontSize: '0.8125rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <Building2 style={{ width: 14, height: 14, color: '#64748b' }} /> Verified Mandi & Regulatory Authorities
                            </h4>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                                {result.sources.map((s: any, i: number) => (
                                    <a
                                        key={i}
                                        href={s.uri}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: '#2563eb', textDecoration: 'none', background: '#f1f5f9', padding: '0.35rem 0.65rem', borderRadius: '9999px', fontWeight: 600 }}
                                    >
                                        <ExternalLink style={{ width: 12, height: 12 }} /> {s.title}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Downloadable PDF Report */}
                    <PdfReportButton
                        title="AgroLens APMC Mandi Intelligence & Price Forecast"
                        subtitle={`${crop} · ${location}`}
                        filename={`AgroLens-Mandi-Report-${crop.replace(/\s+/g, '_')}`}
                        {...marketReport(result, crop, location)}
                    />
                </div>
            )}
        </div>
    );
};

export default MarketPrices;
