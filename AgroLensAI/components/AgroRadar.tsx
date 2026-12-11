import React, { useEffect, useState, useMemo } from 'react';
import {
    ShieldAlert, AlertTriangle, CloudRain, Bug, Thermometer, MapPin, Loader2, Navigation,
    Wind, Droplets, Compass, Crosshair, RefreshCw, CheckCircle2, ChevronRight, Zap,
    CloudLightning, Activity, ExternalLink, ShieldCheck, Filter
} from 'lucide-react';
import { PageHeader } from './PageHeader';
import { getLiveWeatherForPresentLocation, LiveWeatherBundle } from '../services/locationService';
import { analyzeAgroRadarThreats } from '../services/geminiService';
import { AgroRadarScanResult, AgroRadarThreat, AgroRadarThreatSeverity } from '../types';
import { IndiaLocationSelect } from './IndiaLocationSelect';
import { readSavedIndiaLocation } from '../data/indiaLocations';
import PdfReportButton from './PdfReportButton';
import { radarReport, FEATURE_KEYS, saveLastAnalysis } from '../services/pdfReport';
import { useLanguage } from '../contexts/LanguageContext';

const CROP_OPTIONS = [
    'All Crops',
    'Wheat',
    'Rice / Paddy',
    'Cotton',
    'Potato',
    'Tomato',
    'Sugarcane',
    'Maize',
    'Mustard',
    'Gram / Chickpea',
    'Onion',
    'Groundnut',
    'Bajra'
];

const STAGE_OPTIONS = [
    'All Stages',
    'Vegetative / Tillering',
    'Flowering / Anthesis',
    'Grain Filling / Tuber Bulking',
    'Maturity / Pre-Harvest'
];

const AgroRadar: React.FC = () => {
    const { language } = useLanguage();
    const [weather, setWeather] = useState<LiveWeatherBundle | null>(null);
    const [scanResult, setScanResult] = useState<AgroRadarScanResult | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filter controls
    const [locationMode, setLocationMode] = useState<'gps' | 'custom'>('gps');
    const [customLocation, setCustomLocation] = useState(readSavedIndiaLocation);
    const [selectedCrop, setSelectedCrop] = useState<string>('All Crops');
    const [selectedStage, setSelectedStage] = useState<string>('All Stages');
    const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
    const [focusedThreatId, setFocusedThreatId] = useState<string | null>(null);

    const loadRadar = async () => {
        setLoading(true);
        setError(null);
        try {
            const fallbackPlace = locationMode === 'custom' ? customLocation : undefined;
            const live = await getLiveWeatherForPresentLocation(fallbackPlace);
            setWeather(live);

            const analysis = await analyzeAgroRadarThreats(live, selectedCrop, selectedStage, language);
            setScanResult(analysis);
            saveLastAnalysis(FEATURE_KEYS.radar, analysis);
        } catch (err: any) {
            setError(err?.message || 'Could not load atmospheric radar telemetry.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRadar();
    }, [locationMode, customLocation, selectedCrop, selectedStage, language]);

    const filteredThreats = useMemo(() => {
        if (!scanResult) return [];
        if (selectedCategory === 'ALL') return scanResult.threats;
        return scanResult.threats.filter(t => t.category === selectedCategory);
    }, [scanResult, selectedCategory]);

    const threatColor = (severity: AgroRadarThreatSeverity) => {
        switch (severity) {
            case 'CRITICAL': return '#ef4444';
            case 'WARNING': return '#f59e0b';
            case 'ADVISORY': return '#0284c7';
            case 'NORMAL': return '#10b981';
            default: return '#64748b';
        }
    };

    const threatBg = (severity: AgroRadarThreatSeverity) => {
        switch (severity) {
            case 'CRITICAL': return '#fef2f2';
            case 'WARNING': return '#fffbeb';
            case 'ADVISORY': return '#f0f9ff';
            case 'NORMAL': return '#ecfdf5';
            default: return '#f8fafc';
        }
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '3rem' }}>
            <style>{`
                @keyframes radarSweep {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                @keyframes radarPing {
                    0% { transform: scale(0.8); opacity: 0.9; }
                    50% { transform: scale(2.2); opacity: 0.3; }
                    100% { transform: scale(3.0); opacity: 0; }
                }
                @keyframes pulseGlow {
                    0%, 100% { opacity: 0.8; }
                    50% { opacity: 0.3; }
                }
                .radar-blip-hover:hover {
                    cursor: pointer;
                    filter: drop-shadow(0 0 8px #ffffff);
                }
            `}</style>

            <PageHeader
                icon={ShieldAlert}
                title="Agro Radar"
                subtitle="IMD Extreme Weather & ICAR Epidemiological Threat Intelligence"
                gradient="linear-gradient(145deg, #db2777, #9333ea)"
                action={
                    <button
                        type="button"
                        onClick={loadRadar}
                        disabled={loading}
                        className="al-btn"
                        style={{
                            background: 'white',
                            color: '#7e22ce',
                            border: '1px solid #d8b4fe',
                            borderRadius: '0.75rem',
                            padding: '0.625rem 1rem',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            cursor: loading ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {loading ? <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} /> : <RefreshCw style={{ width: 16, height: 16 }} />}
                        Scan 360° Radar
                    </button>
                }
            />

            {/* Location & Crop Control Deck */}
            <div style={{
                background: 'white',
                borderRadius: '1.25rem',
                padding: '1.25rem 1.5rem',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)',
                marginBottom: '1.5rem'
            }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', alignItems: 'end' }}>
                    {/* Location Mode Switch */}
                    <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.375rem' }}>
                            Location Feed
                        </label>
                        <div style={{ display: 'flex', gap: '0.375rem', background: '#f1f5f9', padding: '0.25rem', borderRadius: '0.75rem' }}>
                            <button
                                type="button"
                                onClick={() => setLocationMode('gps')}
                                style={{
                                    flex: 1,
                                    padding: '0.45rem',
                                    borderRadius: '0.5rem',
                                    border: 'none',
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    background: locationMode === 'gps' ? '#7e22ce' : 'transparent',
                                    color: locationMode === 'gps' ? 'white' : '#64748b',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.375rem'
                                }}
                            >
                                <Navigation style={{ width: 14, height: 14 }} /> Live GPS
                            </button>
                            <button
                                type="button"
                                onClick={() => setLocationMode('custom')}
                                style={{
                                    flex: 1,
                                    padding: '0.45rem',
                                    borderRadius: '0.5rem',
                                    border: 'none',
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    background: locationMode === 'custom' ? '#7e22ce' : 'transparent',
                                    color: locationMode === 'custom' ? 'white' : '#64748b',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.375rem'
                                }}
                            >
                                <MapPin style={{ width: 14, height: 14 }} /> District / Mandal
                            </button>
                        </div>
                    </div>

                    {/* Custom Location Selector */}
                    {locationMode === 'custom' && (
                        <div>
                            <IndiaLocationSelect
                                value={customLocation}
                                onChange={setCustomLocation}
                                label="Target District / Mandi"
                            />
                        </div>
                    )}

                    {/* Crop Filter */}
                    <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.375rem' }}>
                            Standing Crop Filter
                        </label>
                        <select
                            value={selectedCrop}
                            onChange={(e) => setSelectedCrop(e.target.value)}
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
                            {CROP_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    {/* Growth Stage Filter */}
                    <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.375rem' }}>
                            Crop Growth Stage
                        </label>
                        <select
                            value={selectedStage}
                            onChange={(e) => setSelectedStage(e.target.value)}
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
                            {STAGE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>

                {/* Location Banner */}
                {weather && (
                    <div style={{
                        marginTop: '1rem',
                        padding: '0.75rem 1rem',
                        background: '#f8fafc',
                        borderRadius: '0.75rem',
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.75rem',
                        border: '1px solid #e2e8f0'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <MapPin style={{ width: 18, height: 18, color: '#9333ea' }} />
                            <div>
                                <span style={{ fontWeight: 800, fontSize: '0.875rem', color: '#0f172a' }}>{weather.location.label}</span>
                                <span style={{ fontSize: '0.75rem', color: '#64748b', marginLeft: '0.5rem' }}>
                                    ({weather.location.lat.toFixed(4)}°N, {weather.location.lon.toFixed(4)}°E)
                                </span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.8125rem', fontWeight: 600 }}>
                            <span style={{ color: '#0284c7', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Thermometer style={{ width: 14, height: 14 }} /> {weather.current.temp}°C ({weather.current.condition})
                            </span>
                            <span style={{ color: '#059669', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Droplets style={{ width: 14, height: 14 }} /> RH {weather.current.humidity}%
                            </span>
                            <span style={{ color: '#d97706', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Wind style={{ width: 14, height: 14 }} /> {weather.current.windKmh} km/h
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {error && (
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '1rem', padding: '1rem', marginBottom: '1.5rem', color: '#991b1b', fontSize: '0.875rem' }}>
                    {error} Check device location or switch to District / Mandal mode.
                </div>
            )}

            {/* Radar Scope & Threat Summary Layout */}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 420px) 1fr', gap: '1.5rem', marginBottom: '1.5rem', alignItems: 'start' }}>
                {/* Visual Doppler Radar Scope */}
                <div style={{
                    background: 'radial-gradient(circle at center, #0f172a 0%, #030712 100%)',
                    borderRadius: '1.5rem',
                    padding: '1.5rem',
                    color: 'white',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.4)',
                    border: '1px solid #1e293b',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    position: 'relative'
                }}>
                    <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                            <span style={{ fontSize: '0.6875rem', fontWeight: 800, letterSpacing: '0.08em', color: '#38bdf8' }}>
                                DOPPLER RADAR 360°
                            </span>
                        </div>
                        <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#94a3b8' }}>
                            100 KM HORIZON
                        </span>
                    </div>

                    {/* SVG Radar Display */}
                    <div style={{ position: 'relative', width: '320px', height: '320px', margin: '0.5rem 0' }}>
                        <svg
                            viewBox="0 0 360 360"
                            style={{ width: '100%', height: '100%', overflow: 'visible' }}
                        >
                            <defs>
                                <radialGradient id="radarBeamGlow" cx="50%" cy="50%" r="50%">
                                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                                    <stop offset="60%" stopColor="#06b6d4" stopOpacity="0.1" />
                                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
                                </radialGradient>
                                <linearGradient id="sweepGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="rgba(16, 185, 129, 0.6)" />
                                    <stop offset="100%" stopColor="rgba(16, 185, 129, 0)" />
                                </linearGradient>
                            </defs>

                            {/* Outer Radar Rim */}
                            <circle cx="180" cy="180" r="160" fill="none" stroke="#334155" strokeWidth="2" />
                            <circle cx="180" cy="180" r="162" fill="none" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />

                            {/* Concentric Range Rings */}
                            {/* 10 km */}
                            <circle cx="180" cy="180" r="32" fill="none" stroke="rgba(56, 189, 248, 0.25)" strokeWidth="1" strokeDasharray="2 2" />
                            {/* 25 km */}
                            <circle cx="180" cy="180" r="68" fill="none" stroke="rgba(56, 189, 248, 0.25)" strokeWidth="1" strokeDasharray="2 2" />
                            {/* 50 km */}
                            <circle cx="180" cy="180" r="110" fill="none" stroke="rgba(56, 189, 248, 0.25)" strokeWidth="1" strokeDasharray="2 2" />
                            {/* 100 km */}
                            <circle cx="180" cy="180" r="150" fill="none" stroke="rgba(56, 189, 248, 0.35)" strokeWidth="1.2" />

                            {/* Crosshair Lines */}
                            <line x1="180" y1="20" x2="180" y2="340" stroke="rgba(71, 85, 105, 0.4)" strokeWidth="1" />
                            <line x1="20" y1="180" x2="340" y2="180" stroke="rgba(71, 85, 105, 0.4)" strokeWidth="1" />
                            <line x1="67" y1="67" x2="293" y2="293" stroke="rgba(71, 85, 105, 0.25)" strokeWidth="1" strokeDasharray="2 4" />
                            <line x1="67" y1="293" x2="293" y2="67" stroke="rgba(71, 85, 105, 0.25)" strokeWidth="1" strokeDasharray="2 4" />

                            {/* Cardinal Labels */}
                            <text x="180" y="14" fill="#38bdf8" fontSize="10" fontWeight="800" textAnchor="middle">N (0°)</text>
                            <text x="352" y="184" fill="#38bdf8" fontSize="10" fontWeight="800" textAnchor="start">E (90°)</text>
                            <text x="180" y="356" fill="#38bdf8" fontSize="10" fontWeight="800" textAnchor="middle">S (180°)</text>
                            <text x="8" y="184" fill="#38bdf8" fontSize="10" fontWeight="800" textAnchor="end">W (270°)</text>

                            {/* Range Ring Labels */}
                            <text x="184" y="152" fill="#64748b" fontSize="8" fontWeight="700">10 KM</text>
                            <text x="184" y="116" fill="#64748b" fontSize="8" fontWeight="700">25 KM</text>
                            <text x="184" y="74" fill="#64748b" fontSize="8" fontWeight="700">50 KM</text>
                            <text x="184" y="36" fill="#64748b" fontSize="8" fontWeight="700">100 KM</text>

                            {/* Rotating Doppler Sweep Beam */}
                            <g style={{
                                transformOrigin: '180px 180px',
                                animation: 'radarSweep 5s linear infinite'
                            }}>
                                {/* Sweep Cone Wedge */}
                                <path
                                    d="M 180 180 L 180 30 A 150 150 0 0 1 286 74 Z"
                                    fill="url(#sweepGradient)"
                                    opacity="0.35"
                                />
                                {/* Leading Sweep Line */}
                                <line x1="180" y1="180" x2="286" y2="74" stroke="#10b981" strokeWidth="2" opacity="0.9" />
                            </g>

                            {/* Farm Center Beacon */}
                            <circle cx="180" cy="180" r="10" fill="rgba(14, 165, 233, 0.2)" />
                            <circle cx="180" cy="180" r="4" fill="#38bdf8" />
                            <text x="180" y="196" fill="#7dd3fc" fontSize="7" fontWeight="800" textAnchor="middle">FARM CENTER</text>

                            {/* Threat Blips plotted on Polar Coordinates */}
                            {scanResult?.threats.map((threat) => {
                                if (threat.severity === 'NORMAL') return null;
                                // Convert Distance km (0-100) to svg radius (0-145)
                                const radius = Math.min(145, Math.max(22, (threat.radarDistanceKm / 100) * 135 + 15));
                                const rad = (threat.radarAngleDeg - 90) * (Math.PI / 180);
                                const cx = 180 + radius * Math.cos(rad);
                                const cy = 180 + radius * Math.sin(rad);
                                const isFocused = focusedThreatId === threat.id;

                                return (
                                    <g
                                        key={threat.id}
                                        className="radar-blip-hover"
                                        onClick={() => setFocusedThreatId(threat.id)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        {/* Pulsing Target Ring */}
                                        <circle
                                            cx={cx}
                                            cy={cy}
                                            r="8"
                                            fill="none"
                                            stroke={threat.color}
                                            strokeWidth="1.5"
                                            style={{
                                                transformOrigin: `${cx}px ${cy}px`,
                                                animation: 'radarPing 2.2s ease-out infinite'
                                            }}
                                        />
                                        {/* Core Marker */}
                                        <circle
                                            cx={cx}
                                            cy={cy}
                                            r={isFocused ? 6 : 4.5}
                                            fill={threat.color}
                                            stroke="#ffffff"
                                            strokeWidth={isFocused ? 2 : 1}
                                        />
                                        {/* Threat Tag */}
                                        <rect
                                            x={cx + 6}
                                            y={cy - 9}
                                            width="42"
                                            height="13"
                                            rx="3"
                                            fill="#020617"
                                            stroke={threat.color}
                                            strokeWidth="0.8"
                                            opacity="0.9"
                                        />
                                        <text
                                            x={cx + 8}
                                            y={cy}
                                            fill="#ffffff"
                                            fontSize="7.5"
                                            fontWeight="800"
                                        >
                                            {threat.code.replace('IMD-', '').replace('ICAR-', '')}
                                        </text>
                                    </g>
                                );
                            })}
                        </svg>
                    </div>

                    {/* Radar Status Bar */}
                    <div style={{
                        width: '100%',
                        background: 'rgba(15, 23, 42, 0.8)',
                        borderRadius: '0.75rem',
                        padding: '0.625rem 0.875rem',
                        border: '1px solid #1e293b',
                        fontSize: '0.6875rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: '#94a3b8' }}>
                            <Crosshair style={{ width: 12, height: 12, color: '#38bdf8' }} />
                            <span>Target: {focusedThreatId ? scanResult?.threats.find(t => t.id === focusedThreatId)?.code : 'All Sectors'}</span>
                        </div>
                        <div style={{ color: '#10b981', fontWeight: 700 }}>
                            LIVE IMD TELEMETRY
                        </div>
                    </div>
                </div>

                {/* Threat KPI Cards & Telemetry Deck */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {/* Overall Threat Status Banner */}
                    <div style={{
                        background: scanResult ? threatBg(scanResult.overallThreatLevel) : '#f8fafc',
                        border: `1.5px solid ${scanResult ? threatColor(scanResult.overallThreatLevel) : '#e2e8f0'}`,
                        borderRadius: '1.25rem',
                        padding: '1.25rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '1rem'
                    }}>
                        <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', letterSpacing: '0.05em' }}>
                                AGRO RADAR RISK POSTURE
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                                <span style={{
                                    fontSize: '1.5rem',
                                    fontWeight: 900,
                                    color: scanResult ? threatColor(scanResult.overallThreatLevel) : '#0f172a'
                                }}>
                                    {scanResult?.overallThreatLevel || 'SCANNING...'}
                                </span>
                                <span style={{
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    background: scanResult ? `${threatColor(scanResult.overallThreatLevel)}20` : '#e2e8f0',
                                    color: scanResult ? threatColor(scanResult.overallThreatLevel) : '#64748b',
                                    padding: '0.2rem 0.6rem',
                                    borderRadius: '9999px'
                                }}>
                                    {scanResult?.criticalCount || 0} Critical · {scanResult?.warningCount || 0} Warning
                                </span>
                            </div>
                            <div style={{ fontSize: '0.8125rem', color: '#475569', marginTop: '0.375rem' }}>
                                Active for <strong>{selectedCrop}</strong> ({selectedStage}) in 100km radius
                            </div>
                        </div>

                        {/* PDF Report Export Button */}
                        {scanResult && (
                            <PdfReportButton
                                title="Agro Radar — Threat Intelligence Report"
                                subtitle={`${scanResult.locationLabel} · ${selectedCrop}`}
                                filename={`AgroRadar-${scanResult.locationLabel.replace(/[^a-zA-Z0-9]/g, '_')}`}
                                {...radarReport(scanResult, {
                                    Location: scanResult.locationLabel,
                                    Crop: selectedCrop,
                                    Stage: selectedStage
                                })}
                            />
                        )}
                    </div>

                    {/* Regional Synoptic Outlook */}
                    {scanResult?.synopticOutlook && (
                        <div style={{
                            background: 'white',
                            borderRadius: '1rem',
                            padding: '1rem 1.25rem',
                            border: '1px solid #e2e8f0',
                            borderLeft: '4px solid #7e22ce'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
                                <Activity style={{ width: 16, height: 16, color: '#7e22ce' }} />
                                <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: '#0f172a' }}>
                                    IMD Synoptic Radar Assessment
                                </span>
                            </div>
                            <p style={{ fontSize: '0.8125rem', color: '#475569', lineHeight: 1.5, margin: 0 }}>
                                {scanResult.synopticOutlook}
                            </p>
                        </div>
                    )}

                    {/* Atmospheric Microclimate Telemetry Grid */}
                    {scanResult && (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                            gap: '0.75rem'
                        }}>
                            <div style={{ background: 'white', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '0.6875rem', color: '#64748b', fontWeight: 700 }}>PEAK / MIN TEMP</div>
                                <div style={{ fontSize: '1.125rem', fontWeight: 800, color: '#0f172a', marginTop: '0.125rem' }}>
                                    {scanResult.metrics.maxTempC}°C / {scanResult.metrics.minTempC}°C
                                </div>
                            </div>
                            <div style={{ background: 'white', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '0.6875rem', color: '#64748b', fontWeight: 700 }}>DEW POINT</div>
                                <div style={{ fontSize: '1.125rem', fontWeight: 800, color: '#0284c7', marginTop: '0.125rem' }}>
                                    {scanResult.metrics.dewPointC}°C
                                </div>
                            </div>
                            <div style={{ background: 'white', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '0.6875rem', color: '#64748b', fontWeight: 700 }}>VPD DEFICIT</div>
                                <div style={{ fontSize: '1.125rem', fontWeight: 800, color: '#7c3aed', marginTop: '0.125rem' }}>
                                    {scanResult.metrics.vpdKpa} kPa
                                </div>
                            </div>
                            <div style={{ background: 'white', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '0.6875rem', color: '#64748b', fontWeight: 700 }}>48H RAIN TOTAL</div>
                                <div style={{ fontSize: '1.125rem', fontWeight: 800, color: '#059669', marginTop: '0.125rem' }}>
                                    {scanResult.metrics.precipitation48hMm} mm
                                </div>
                            </div>
                            <div style={{ background: 'white', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '0.6875rem', color: '#64748b', fontWeight: 700 }}>WIND VELOCITY</div>
                                <div style={{ fontSize: '1.125rem', fontWeight: 800, color: '#d97706', marginTop: '0.125rem' }}>
                                    {scanResult.metrics.windSpeedKmh} km/h
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Category Filter Tabs */}
            <div style={{
                display: 'flex',
                gap: '0.5rem',
                overflowX: 'auto',
                paddingBottom: '0.5rem',
                marginBottom: '1rem',
                borderBottom: '1px solid #e2e8f0'
            }}>
                {[
                    { id: 'ALL', label: 'All Threats' },
                    { id: 'METEOROLOGICAL', label: 'Extreme Weather (IMD)' },
                    { id: 'PATHOLOGICAL', label: 'Crop Diseases (ICAR)' },
                    { id: 'ENTOMOLOGICAL', label: 'Pest Surge' },
                    { id: 'OPERATIONAL', label: 'Field Operations' }
                ].map(tab => {
                    const count = scanResult
                        ? (tab.id === 'ALL' ? scanResult.threats.length : scanResult.threats.filter(t => t.category === tab.id).length)
                        : null;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setSelectedCategory(tab.id)}
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: '0.625rem',
                                border: 'none',
                                fontSize: '0.8125rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                background: selectedCategory === tab.id ? '#0f172a' : '#f1f5f9',
                                color: selectedCategory === tab.id ? 'white' : '#64748b'
                            }}
                        >
                            {tab.label}{count !== null ? ` (${count})` : ''}
                        </button>
                    );
                })}
            </div>

            {/* Threat Dossiers List */}
            {loading && !scanResult ? (
                <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                    <Loader2 style={{ width: 28, height: 28, animation: 'spin 1s linear infinite', margin: '0 auto 0.75rem' }} />
                    <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>Scanning Doppler atmospheric feed across 100km radius...</p>
                </div>
            ) : error && !scanResult ? (
                <div style={{ padding: '2rem', textAlign: 'center', background: '#fef2f2', borderRadius: '1rem', border: '1px solid #fecaca', color: '#991b1b' }}>
                    <AlertTriangle style={{ width: 28, height: 28, margin: '0 auto 0.5rem' }} />
                    <p style={{ fontWeight: 700, fontSize: '0.9rem', margin: '0 0 0.5rem' }}>{error}</p>
                    <button type="button" onClick={loadRadar} className="al-btn" style={{ background: '#dc2626', color: 'white', border: 'none', borderRadius: '0.5rem', padding: '0.5rem 1rem', fontWeight: 700, cursor: 'pointer' }}>
                        Retry Doppler Scan
                    </button>
                </div>
            ) : filteredThreats.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', background: '#f8fafc', borderRadius: '1rem', border: '1px solid #e2e8f0', color: '#475569' }}>
                    <CheckCircle2 style={{ width: 28, height: 28, color: '#10b981', margin: '0 auto 0.5rem' }} />
                    <p style={{ fontWeight: 700, fontSize: '0.9rem', margin: 0 }}>No active alerts in this category — microclimate within safe thresholds.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {filteredThreats.map((threat) => {
                        const isFocused = focusedThreatId === threat.id;

                        return (
                            <div
                                key={threat.id}
                                style={{
                                    background: 'white',
                                    borderRadius: '1.25rem',
                                    padding: '1.5rem',
                                    border: isFocused ? `2px solid ${threat.color}` : '1px solid #e2e8f0',
                                    borderLeft: `6px solid ${threat.color}`,
                                    boxShadow: isFocused ? '0 8px 24px rgba(0, 0, 0, 0.08)' : '0 2px 6px rgba(0,0,0,0.02)',
                                    transition: 'all 0.2s ease-in-out'
                                }}
                            >
                                {/* Header Row */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                            <span style={{
                                                fontSize: '0.6875rem',
                                                fontWeight: 800,
                                                background: '#0f172a',
                                                color: 'white',
                                                padding: '0.15rem 0.5rem',
                                                borderRadius: '0.375rem'
                                            }}>
                                                {threat.code}
                                            </span>
                                            <span style={{
                                                fontSize: '0.6875rem',
                                                fontWeight: 800,
                                                color: threat.color,
                                                background: `${threat.color}15`,
                                                padding: '0.15rem 0.5rem',
                                                borderRadius: '0.375rem'
                                            }}>
                                                {threat.severity}
                                            </span>
                                            <span style={{ fontSize: '0.6875rem', color: '#64748b', fontWeight: 600 }}>
                                                {threat.category} VECTOR
                                            </span>
                                        </div>
                                        <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                                            {threat.title}
                                        </h3>
                                    </div>

                                    {/* Distance & ETA Badges */}
                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <span style={{
                                            background: '#f8fafc',
                                            border: '1px solid #e2e8f0',
                                            padding: '0.375rem 0.625rem',
                                            borderRadius: '0.5rem',
                                            fontSize: '0.75rem',
                                            fontWeight: 700,
                                            color: '#0f172a',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.25rem'
                                        }}>
                                            <Crosshair style={{ width: 12, height: 12, color: threat.color }} />
                                            {threat.radarDistanceKm} km ({threat.radarQuadrant})
                                        </span>
                                        <span style={{
                                            background: '#fdf2f8',
                                            border: '1px solid #fbcfe8',
                                            padding: '0.375rem 0.625rem',
                                            borderRadius: '0.5rem',
                                            fontSize: '0.75rem',
                                            fontWeight: 700,
                                            color: '#db2777'
                                        }}>
                                            {threat.timeToImpact}
                                        </span>
                                    </div>
                                </div>

                                {/* Summary & Telemetry */}
                                <p style={{ fontSize: '0.875rem', color: '#334155', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                                    {threat.summary}
                                </p>

                                <div style={{
                                    background: '#f8fafc',
                                    borderRadius: '0.75rem',
                                    padding: '0.625rem 0.875rem',
                                    fontSize: '0.75rem',
                                    color: '#475569',
                                    marginBottom: '0.875rem',
                                    border: '1px solid #e2e8f0',
                                    fontFamily: 'monospace'
                                }}>
                                    <strong>Microclimate Telemetry:</strong> {threat.microclimateTelemetry}
                                </div>

                                {/* Affected Crops & Potential Yield Impact */}
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                                    <div>
                                        <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#64748b', marginRight: '0.375rem' }}>AFFECTED CROPS:</span>
                                        {threat.affectedCrops.map(c => (
                                            <span key={c} style={{
                                                background: '#f1f5f9',
                                                color: '#1e293b',
                                                padding: '0.15rem 0.5rem',
                                                borderRadius: '0.375rem',
                                                fontSize: '0.6875rem',
                                                fontWeight: 700,
                                                marginRight: '0.25rem'
                                            }}>
                                                {c}
                                            </span>
                                        ))}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: '#dc2626', fontWeight: 700 }}>
                                        Yield Exposure: {threat.economicRiskLossPct}
                                    </div>
                                </div>

                                {/* ICAR Step-by-Step Emergency Mitigation Protocol */}
                                <div style={{
                                    background: `${threat.color}08`,
                                    border: `1px solid ${threat.color}30`,
                                    borderRadius: '0.875rem',
                                    padding: '1rem 1.25rem'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '0.5rem' }}>
                                        <ShieldCheck style={{ width: 16, height: 16, color: threat.color }} />
                                        <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: '#0f172a' }}>
                                            ICAR Actionable Mitigation Protocol
                                        </span>
                                    </div>
                                    <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.8125rem', color: '#334155', lineHeight: 1.6 }}>
                                        {threat.mitigationProtocol.map((step, idx) => (
                                            <li key={idx} style={{ marginBottom: '0.25rem' }}>
                                                {step}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {scanResult && (
                <div style={{ marginTop: '1rem' }}>
                    <PdfReportButton
                        title="AgroLensAI Agro Radar Threat Dossier"
                        subtitle={`${scanResult.locationLabel} · Crop: ${scanResult.selectedCrop} · Stage: ${scanResult.selectedStage}`}
                        filename={`AgroRadar_${scanResult.locationLabel.replace(/[^a-zA-Z0-9]+/g, '_')}.pdf`}
                        {...radarReport(scanResult)}
                    />
                </div>
            )}
        </div>
    );
};

export default AgroRadar;
