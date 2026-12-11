import React, { useState, useEffect } from 'react';
import { Leaf, Activity, TrendingUp, Calculator, Compass, Radio, Plane, Sprout, Building2, ShieldAlert, Users, Stethoscope, Sun, CloudRain, Droplets, Thermometer, Cloud, CloudLightning, Loader2, ArrowUpRight, ArrowDownRight, Minus, MapPin, Navigation, Wind, Globe, Clock, Flame, ShieldCheck, Radar, Warehouse, Landmark, Zap } from 'lucide-react';
import { AppView, FarmingTipResult } from '../types';
import { getLiveDashboardInsights } from '../services/geminiService';
import { getLiveWeatherForPresentLocation, LiveWeatherBundle } from '../services/locationService';
import { useLanguage } from '../contexts/LanguageContext';

interface DashboardProps {
    onNavigate: (view: AppView) => void;
}

const weatherIcons: Record<string, React.FC<any>> = {
    'Sunny': Sun, 'Rainy': CloudRain, 'Cloudy': Cloud,
    'Partly Cloudy': Cloud, 'Stormy': CloudLightning,
};

const DEFAULT_MANDI_TICKER = [
    { name: 'Wheat', price: '₹2,585/Qtl', trend: 'up' },
    { name: 'Paddy (Common)', price: '₹2,441/Qtl', trend: 'up' },
    { name: 'Maize', price: '₹2,410/Qtl', trend: 'up' },
    { name: 'Cotton', price: '₹8,267/Qtl', trend: 'up' },
    { name: 'Soybean', price: '₹5,708/Qtl', trend: 'up' },
    { name: 'Mustard', price: '₹6,200/Qtl', trend: 'up' },
    { name: 'Onion', price: '₹1,850/Qtl', trend: 'down' },
    { name: 'Tomato', price: '₹2,100/Qtl', trend: 'up' },
    { name: 'Potato', price: '₹1,450/Qtl', trend: 'stable' },
    { name: 'Chilli', price: '₹14,200/Qtl', trend: 'up' },
];

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
    const { language } = useLanguage();
    const [weather, setWeather] = useState<LiveWeatherBundle | null>(null);
    const [weatherLoading, setWeatherLoading] = useState(true);
    const [gpsError, setGpsError] = useState<string | null>(null);
    const [gpsRefreshing, setGpsRefreshing] = useState(false);
    const [tips, setTips] = useState<FarmingTipResult | null>(null);
    const [tipsLoading, setTipsLoading] = useState(true);
    const [aiError, setAiError] = useState<string | null>(null);
    const [ticker, setTicker] = useState<any[]>(DEFAULT_MANDI_TICKER);

    const farmerProfile = (() => {
        try { return JSON.parse(localStorage.getItem('agrolens_farmer_profile') || '{}'); } catch { return {}; }
    })();
    const profileLocation = `${farmerProfile?.location || ''}`.trim();
    const weatherPlaceHint = !profileLocation || /^punjab,?\s*india$/i.test(profileLocation) ? undefined : profileLocation;
    const location = weather?.location.label || weatherPlaceHint || 'Your GPS field';
    const cropsKey = Array.isArray(farmerProfile?.primaryCrops) ? farmerProfile.primaryCrops.join(',') : '';
    const firstName = `${farmerProfile?.name || ''}`.trim().split(' ')[0] || 'Farmer';

    const loadGpsWeather = async () => {
        setGpsRefreshing(true);
        setGpsError(null);
        try {
            const live = await getLiveWeatherForPresentLocation(weatherPlaceHint);
            setWeather(live);
        } catch (err: any) {
            setGpsError(err?.message || 'GPS weather unavailable.');
        } finally {
            setWeatherLoading(false);
            setGpsRefreshing(false);
        }
    };

    useEffect(() => {
        loadGpsWeather();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const CACHE_TTL = 2 * 60 * 60 * 1000;
        const place = weather?.location.label || weatherPlaceHint || 'gps';
        const loadWithCache = async (key: string, fetcher: () => Promise<any>) => {
            try {
                const cached = localStorage.getItem(key);
                if (cached) {
                    const { data, ts } = JSON.parse(cached);
                    if (Date.now() - ts < CACHE_TTL) return data;
                }
            } catch { }
            const data = await fetcher();
            try { localStorage.setItem(key, JSON.stringify({ data, ts: Date.now() })); } catch { }
            return data;
        };
        (async () => {
            setAiError(null);
            try {
                const live = await loadWithCache(
                    `agrolens_live_dash_v5_${place}_${language}_${cropsKey}`,
                    () => getLiveDashboardInsights(
                      place,
                      language,
                      farmerProfile?.primaryCrops || [],
                      weather
                        ? `Now ${weather.current.temp}°C ${weather.current.condition}, RH ${weather.current.humidity}%, wind ${weather.current.windKmh} km/h, rain today ${weather.rainTodayMm} mm, next 48h ${weather.rainNext48Mm} mm. Next days: ${weather.forecast.slice(0, 3).map((d) => `${d.day} ${d.temp}° ${d.precipitationMm}mm ${d.condition}`).join('; ')}`
                        : undefined
                    )
                );
                if (Array.isArray(live.ticker) && live.ticker.length >= 5) {
                    setTicker(live.ticker);
                }
                setTips(live.tips || null);
            } catch (err: any) {
                const msg = err?.message || 'Gemini advisory failed. Other tools still work — tap Yield or Help.';
                console.error('Dashboard advisory error:', msg, err);
                setAiError(msg);
            }
            finally { setTipsLoading(false); }
        })();
    }, [weather?.location.label, weather?.current.temp, weatherPlaceHint, language, cropsKey]);

    const groups = [
        {
            title: 'Work the field',
            tools: [
                { view: AppView.DISEASE_DETECTION, label: 'Scan disease', hint: 'Photo diagnosis', icon: Leaf, color: '#16a34a', bg: '#f0fdf4' },
                { view: AppView.SOIL_ANALYSIS, label: 'Soil test', hint: 'NPK & pH', icon: Compass, color: '#7c3aed', bg: '#f5f3ff' },
                { view: AppView.IRRIGATION, label: 'Irrigation', hint: 'ET0 + rain', icon: Droplets, color: '#0284c7', bg: '#ecfeff' },
                { view: AppView.SPRAY_WINDOW, label: 'Spray Guard', hint: 'GO / no-spray clock', icon: Wind, color: '#0f766e', bg: '#f0fdfa' },
                { view: AppView.HARVEST_CLOCK, label: 'Harvest Clock', hint: 'Cut or hold', icon: Clock, color: '#b45309', bg: '#fffbeb' },
                { view: AppView.STUBBLE_COMMAND, label: 'Stubble OS', hint: 'No-burn residue', icon: Flame, color: '#c2410c', bg: '#fff7ed' },
                { view: AppView.CLAIM_KIT, label: 'Claim Pack', hint: 'PMFBY evidence', icon: ShieldCheck, color: '#1d4ed8', bg: '#eff6ff' },
                { view: AppView.GIS_MAPPER, label: 'GIS plot', hint: 'Walk the bund', icon: Plane, color: '#4f46e5', bg: '#eef2ff' },
                { view: AppView.EARTH_3D, label: '3D Earth', hint: 'Slope & floods', icon: Globe, color: '#0369a1', bg: '#e0f2fe' },
            ],
        },
        {
            title: 'Decide with AI',
            tools: [
                { view: AppView.YIELD_FORECAST, label: 'Yield', hint: 'Season outlook', icon: Activity, color: '#2563eb', bg: '#eff6ff' },
                { view: AppView.MARKET_PRICES, label: 'Mandi', hint: 'Indicative prices', icon: TrendingUp, color: '#d97706', bg: '#fffbeb' },
                { view: AppView.COST_CALCULATOR, label: 'Costs', hint: 'Per acre', icon: Calculator, color: '#dc2626', bg: '#fef2f2' },
                { view: AppView.AGRO_RADAR, label: 'Radar', hint: 'Pest & weather', icon: ShieldAlert, color: '#db2777', bg: '#fdf2f8' },
                { view: AppView.MSP_GAP, label: 'MSP Gap', hint: 'MSP vs farmgate', icon: Radar, color: '#047857', bg: '#ecfdf5' },
                { view: AppView.SELL_STORE, label: 'Sell vs Store', hint: 'Hold, dry or sell', icon: Warehouse, color: '#7c3aed', bg: '#f5f3ff' },
                { view: AppView.KCC_PACK, label: 'KCC Pack', hint: 'Bank/CSC papers', icon: Landmark, color: '#1d4ed8', bg: '#eff6ff' },
                { view: AppView.POWER_SLOT, label: 'Power Slot', hint: 'Night PUMP hours', icon: Zap, color: '#ca8a04', bg: '#fefce8' },
            ],
        },
        {
            title: 'Support',
            tools: [
                { view: AppView.COMMUNITY_HUB, label: 'Community', hint: 'Join a pool', icon: Users, color: '#0f766e', bg: '#f0fdfa' },
                { view: AppView.EXPERT_CONSULTATION, label: 'Expert', hint: 'ICAR advice', icon: Stethoscope, color: '#ea580c', bg: '#fff7ed' },
                { view: AppView.GOV_SCHEMES, label: 'Schemes', hint: 'Govt help', icon: Building2, color: '#4f46e5', bg: '#eef2ff' },
                { view: AppView.GROWTH_SIMULATOR, label: 'Growth', hint: 'Crop stages', icon: Sprout, color: '#059669', bg: '#ecfdf5' },
                { view: AppView.IOT_DRONE, label: 'IoT', hint: 'Sensors', icon: Radio, color: '#0891b2', bg: '#ecfeff' },
            ],
        },
    ];

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                <div>
                    <h1 className="al-h1">Namaste, {firstName}</h1>
                    <p className="al-sub">One tap to scan, irrigate, or check mandi — GPS weather is already on your field.</p>
                </div>
                <button className="al-btn" onClick={loadGpsWeather} disabled={gpsRefreshing}>
                    {gpsRefreshing ? <Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> : <Navigation style={{ width: 14, height: 14 }} />}
                    Refresh GPS
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.15rem' }}>
                <div style={{
                    background: 'linear-gradient(145deg, #0f766e 0%, #0369a1 55%, #1d4ed8 100%)',
                    borderRadius: '1.25rem', padding: '1.2rem', color: 'white', minHeight: 220
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}>
                        <div>
                            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', opacity: 0.85 }}>FIELD WEATHER</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                                <MapPin style={{ width: 14, height: 14 }} />
                                <span style={{ fontWeight: 700, fontSize: 14 }}>{weather?.location.label || location}</span>
                            </div>
                            {weather && (
                                <div style={{ fontSize: 11, opacity: 0.88, marginTop: 4, lineHeight: 1.4 }}>
                                    {weather.location.lat.toFixed(5)}, {weather.location.lon.toFixed(5)}
                                    {weather.location.accuracyM ? ` · ±${weather.location.accuracyM} m` : ''}
                                    {' · '}
                                    {weather.location.source === 'gps' ? 'Live GPS' : weather.location.source === 'saved-gps' ? 'Recent GPS' : weather.location.source === 'profile' ? 'Profile place' : 'GPS'}
                                </div>
                            )}
                        </div>
                    </div>
                    {weatherLoading ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '1.5rem 0' }}>
                            <Loader2 style={{ width: 20, height: 20, animation: 'spin 1s linear infinite' }} /> Reading GPS…
                        </div>
                    ) : weather ? (
                        <>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 12 }}>
                                {[
                                    { icon: Thermometer, v: `${weather.current.temp}°`, l: weather.current.condition },
                                    { icon: Droplets, v: `${weather.current.humidity}%`, l: 'Humidity' },
                                    { icon: Wind, v: `${weather.current.windKmh}`, l: 'km/h' },
                                    { icon: CloudRain, v: `${weather.rainTodayMm.toFixed(1)}`, l: 'mm today' },
                                ].map((s) => (
                                    <div key={s.l} style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 12, padding: '0.65rem 0.45rem' }}>
                                        <s.icon style={{ width: 14, height: 14, marginBottom: 4 }} />
                                        <div style={{ fontWeight: 800, fontSize: 16 }}>{s.v}</div>
                                        <div style={{ fontSize: 10, opacity: 0.8 }}>{s.l}</div>
                                    </div>
                                ))}
                            </div>
                            <div style={{ fontSize: 11, opacity: 0.9, marginBottom: 10 }}>
                                Next 48h rain {weather.rainNext48Mm.toFixed(1)} mm · now {weather.current.precipitationMm} mm
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(weather.forecast.length, 7)}, 1fr)`, gap: 6 }}>
                                {weather.forecast.slice(0, 7).map((day, i) => {
                                    const Icon = weatherIcons[day.condition] || Cloud;
                                    return (
                                        <div key={i} style={{ textAlign: 'center', background: 'rgba(255,255,255,0.1)', borderRadius: 10, padding: '0.45rem 0.15rem' }}>
                                            <div style={{ fontSize: 10, fontWeight: 700, opacity: 0.8 }}>{day.day}</div>
                                            <Icon style={{ width: 16, height: 16, margin: '4px auto' }} />
                                            <div style={{ fontWeight: 800, fontSize: 12 }}>{day.temp}°</div>
                                            <div style={{ fontSize: 9, opacity: 0.8 }}>{day.precipitationMm.toFixed(0)}mm</div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    ) : (
                        <p style={{ fontSize: 14, opacity: 0.9 }}>{gpsError || 'Allow location to load live weather.'}</p>
                    )}
                </div>

                <div className="al-card" style={{ padding: '1.15rem' }}>
                    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', color: '#94a3b8', marginBottom: 10 }}>TODAY ON YOUR FARM</div>
                    {tipsLoading && <div style={{ display: 'flex', gap: 8, color: '#64748b', fontSize: 13 }}><Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} /> Loading advisory…</div>}
                    {tips && (
                        <>
                            <h3 style={{ fontWeight: 800, fontSize: 16, marginBottom: 6 }}>{tips.headline || "Today's advisory"}</h3>
                            <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.5, marginBottom: 10 }}>{tips.summary}</p>
                            {tips.pestWarning && (
                                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '0.7rem', color: '#991b1b', fontSize: 13 }}>
                                    {tips.pestWarning}
                                </div>
                            )}
                        </>
                    )}
                    {!tipsLoading && !tips && <p style={{ color: '#64748b', fontSize: 13 }}>Advisory will appear here after Gemini loads.</p>}
                    {aiError && <p style={{ color: '#991b1b', fontSize: 13, marginTop: 8 }}>{aiError}</p>}
                </div>
            </div>

            {ticker.length > 0 && (
                <div className="al-card al-ticker" style={{ padding: '0.75rem 1rem', marginBottom: '1.15rem' }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: '#16a34a', letterSpacing: '0.1em', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', display: 'inline-block', boxShadow: '0 0 8px #22c55e' }} />
                        INDICATIVE MANDI · {ticker.length} CROPS LIVE BASKET
                    </span>
                    {ticker.map((item: any, i: number) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
                            <span style={{ fontSize: 13, fontWeight: 700 }}>{item.name}</span>
                            <span style={{ fontSize: 13, color: '#64748b' }}>{item.price}</span>
                            {item.trend === 'up' ? <ArrowUpRight style={{ width: 14, height: 14, color: '#16a34a' }} /> :
                                item.trend === 'down' ? <ArrowDownRight style={{ width: 14, height: 14, color: '#ef4444' }} /> :
                                    <Minus style={{ width: 14, height: 14, color: '#94a3b8' }} />}
                        </div>
                    ))}
                </div>
            )}

            {groups.map((group) => (
                <div key={group.title} style={{ marginBottom: '1.25rem' }}>
                    <h3 style={{ fontSize: 13, fontWeight: 800, color: '#64748b', letterSpacing: '0.04em', marginBottom: 8 }}>{group.title}</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
                        {group.tools.map((action) => (
                            <button key={action.view} onClick={() => onNavigate(action.view)} className="al-tool" style={{ background: action.bg, borderColor: `${action.color}22` }}>
                                <action.icon style={{ width: 22, height: 22, color: action.color }} />
                                <span style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{action.label}</span>
                                <span style={{ fontSize: 11, color: '#64748b' }}>{action.hint}</span>
                            </button>
                        ))}
                    </div>
                </div>
            ))}

            {tips?.seasonalAdvice?.length ? (
                <div className="al-card" style={{ padding: '1.15rem' }}>
                    <h3 style={{ fontWeight: 800, marginBottom: 10 }}>Season actions</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 10 }}>
                        {tips.seasonalAdvice.map((advice, i) => (
                            <div key={i} style={{ background: '#f8fafc', borderRadius: 12, padding: '0.9rem', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{advice.title}</div>
                                <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.5 }}>{advice.description}</div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : null}
        </div>
    );
};

export default Dashboard;
