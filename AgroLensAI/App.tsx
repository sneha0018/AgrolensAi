import React, { useState, useEffect, lazy, Suspense } from 'react';
import {
  Leaf, Activity, TrendingUp, Calculator, Mic, LayoutDashboard, HelpCircle,
  WifiOff, Globe, Compass, Radio, User, Plane, Sprout, Building2,
  ShieldAlert, Users, Stethoscope, Droplets, Grid2x2, Wind, Clock, Flame, ShieldCheck,
  Radar, Warehouse, Landmark, Zap, Search
} from 'lucide-react';
import { AppView, FarmerProfile } from './types';
import ErrorBoundary from './components/ErrorBoundary';
import { useLanguage, Language } from './contexts/LanguageContext';
import FarmerProfilePage from './components/FarmerProfile';
import Dashboard from './components/Dashboard';
import DiseaseDetector from './components/DiseaseDetector';
import YieldForecaster from './components/YieldForecaster';
import MarketPrices from './components/MarketPrices';
import CostCalculator from './components/CostCalculator';
import VoiceAssistant from './components/VoiceAssistant';
import HelpSection from './components/HelpSection';
import SoilAnalysis from './components/SoilAnalysis';
import IoTDroneTelemetry from './components/IoTDroneTelemetry';
import FieldGISMapper from './components/FieldGISMapper';
import CropGrowthSimulator from './components/CropGrowthSimulator';
import GovSchemesWizard from './components/GovSchemesWizard';
import AgroRadar from './components/AgroRadar';
import CommunityHub from './components/CommunityHub';
import IrrigationEngine from './components/IrrigationEngine';
import ExpertConsultation from './components/ExpertConsultation';
import { SprayWindowGuard, HarvestClock, StubbleCommand, ClaimKit } from './components/WorkFieldProducts';
import { MspGapRadar, SellStoreBrain, KccPack, AgriPowerSlot } from './components/DecideAiProducts';

const AgriEarth3D = lazy(() => import('./components/AgriEarth3D'));

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.DASHBOARD);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [navQ, setNavQ] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [farmerProfile, setFarmerProfile] = useState<FarmerProfile | null>(() => {
    const saved = localStorage.getItem('agrolens_farmer_profile');
    if (saved) {
      try { return JSON.parse(saved); } catch { return null; }
    }
    return null;
  });

  const { language, setLanguage, t } = useLanguage();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const go = (view: AppView) => {
    setActiveView(view);
    setMoreOpen(false);
  };

  const renderContent = () => (
    <ErrorBoundary key={activeView}>
      {(() => {
        switch (activeView) {
          case AppView.DASHBOARD: return <Dashboard onNavigate={go} />;
          case AppView.DISEASE_DETECTION: return <DiseaseDetector />;
          case AppView.SOIL_ANALYSIS: return <SoilAnalysis />;
          case AppView.YIELD_FORECAST: return <YieldForecaster />;
          case AppView.MARKET_PRICES: return <MarketPrices />;
          case AppView.COST_CALCULATOR: return <CostCalculator />;
          case AppView.IOT_DRONE: return <IoTDroneTelemetry />;
          case AppView.GIS_MAPPER: return <FieldGISMapper />;
          case AppView.EARTH_3D:
            return (
              <Suspense fallback={<div className="al-card" style={{ padding: '2rem', color: '#64748b' }}>Loading 3D Agri Earth…</div>}>
                <AgriEarth3D />
              </Suspense>
            );
          case AppView.COMMUNITY_HUB: return <CommunityHub />;
          case AppView.EXPERT_CONSULTATION: return <ExpertConsultation />;
          case AppView.GROWTH_SIMULATOR: return <CropGrowthSimulator />;
          case AppView.GOV_SCHEMES: return <GovSchemesWizard />;
          case AppView.AGRO_RADAR: return <AgroRadar />;
          case AppView.IRRIGATION: return <IrrigationEngine />;
          case AppView.SPRAY_WINDOW: return <SprayWindowGuard />;
          case AppView.HARVEST_CLOCK: return <HarvestClock />;
          case AppView.STUBBLE_COMMAND: return <StubbleCommand />;
          case AppView.CLAIM_KIT: return <ClaimKit />;
          case AppView.MSP_GAP: return <MspGapRadar />;
          case AppView.SELL_STORE: return <SellStoreBrain />;
          case AppView.KCC_PACK: return <KccPack />;
          case AppView.POWER_SLOT: return <AgriPowerSlot />;
          case AppView.FARMER_PROFILE: return <FarmerProfilePage onSaved={setFarmerProfile} />;
          case AppView.HELP: return <HelpSection onNavigate={go} />;
          default: return <Dashboard onNavigate={go} />;
        }
      })()}
    </ErrorBoundary>
  );

  const navGroups = [
    {
      title: 'Field',
      items: [
        { id: AppView.DASHBOARD, label: t('nav.dashboard'), icon: LayoutDashboard },
        { id: AppView.DISEASE_DETECTION, label: t('nav.scan'), icon: Leaf },
        { id: AppView.SOIL_ANALYSIS, label: t('nav.soil'), icon: Compass },
        { id: AppView.IRRIGATION, label: t('nav.irrigation'), icon: Droplets },
        { id: AppView.SPRAY_WINDOW, label: t('nav.spray_window'), icon: Wind },
        { id: AppView.HARVEST_CLOCK, label: t('nav.harvest_clock'), icon: Clock },
        { id: AppView.STUBBLE_COMMAND, label: t('nav.stubble'), icon: Flame },
        { id: AppView.CLAIM_KIT, label: t('nav.claim_kit'), icon: ShieldCheck },
        { id: AppView.GIS_MAPPER, label: t('nav.gis_mapper'), icon: Plane },
        { id: AppView.EARTH_3D, label: t('nav.earth_3d'), icon: Globe },
      ],
    },
    {
      title: 'Intelligence',
      items: [
        { id: AppView.YIELD_FORECAST, label: t('nav.yield'), icon: Activity },
        { id: AppView.MARKET_PRICES, label: t('nav.market'), icon: TrendingUp },
        { id: AppView.COST_CALCULATOR, label: t('nav.costs'), icon: Calculator },
        { id: AppView.AGRO_RADAR, label: t('nav.agro_radar'), icon: ShieldAlert },
        { id: AppView.MSP_GAP, label: t('nav.msp_gap'), icon: Radar },
        { id: AppView.SELL_STORE, label: t('nav.sell_store'), icon: Warehouse },
        { id: AppView.KCC_PACK, label: t('nav.kcc_pack'), icon: Landmark },
        { id: AppView.POWER_SLOT, label: t('nav.power_slot'), icon: Zap },
        { id: AppView.GROWTH_SIMULATOR, label: t('nav.growth_simulator'), icon: Sprout },
        { id: AppView.IOT_DRONE, label: t('nav.iot_drone'), icon: Radio },
      ],
    },
    {
      title: 'Network',
      items: [
        { id: AppView.COMMUNITY_HUB, label: t('nav.community_hub'), icon: Users },
        { id: AppView.EXPERT_CONSULTATION, label: t('nav.expert_consultation'), icon: Stethoscope },
        { id: AppView.GOV_SCHEMES, label: t('nav.gov_schemes'), icon: Building2 },
        { id: AppView.HELP, label: t('nav.help'), icon: HelpCircle },
      ],
    },
  ];

  const allItems = navGroups.flatMap((g) => g.items);
  const mobileDock = [
    { id: AppView.DASHBOARD, label: 'Home', icon: LayoutDashboard },
    { id: AppView.DISEASE_DETECTION, label: 'Scan', icon: Leaf },
    { id: AppView.IRRIGATION, label: 'Water', icon: Droplets },
    { id: AppView.MARKET_PRICES, label: 'Mandi', icon: TrendingUp },
  ];
  const dockIds = new Set(mobileDock.map((i) => i.id));
  const moreActive = !dockIds.has(activeView);

  const LanguageSelector = () => (
    <div className="relative group flex items-center">
      <div className="al-chip" style={{ cursor: 'pointer' }}>
        <Globe className="w-3 h-3" />
        <span className="uppercase">{language}</span>
      </div>
      <div className="absolute top-full right-0 mt-2 w-32 bg-white rounded-xl shadow-xl border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 overflow-hidden">
        {(['en', 'hi', 'mr', 'te', 'kn'] as Language[]).map((lang) => (
          <button
            key={lang}
            onClick={() => setLanguage(lang)}
            className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 transition-colors ${language === lang ? 'text-green-600 font-bold bg-green-50/50' : 'text-slate-600'}`}
          >
            {lang === 'en' ? 'English' : lang === 'hi' ? 'हिंदी' : lang === 'mr' ? 'मराठी' : lang === 'te' ? 'తెలుగు' : 'ಕನ್ನಡ'}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="al-shell min-h-screen flex flex-col md:flex-row font-sans">
      {!isOnline && (
        <div className="fixed top-0 left-0 w-full bg-amber-500 text-white py-1 px-4 text-center text-xs font-bold z-[100] flex items-center justify-center gap-2">
          <WifiOff className="w-3 h-3" />
          {t('offline.banner')}
        </div>
      )}

      <aside className={`al-sidebar hidden md:flex flex-col fixed h-full z-20 overflow-y-auto ${!isOnline ? 'pt-6' : ''}`}>
        <div className="p-5 pb-4 flex items-center gap-3 border-b border-slate-100">
          <div className="al-brand-mark">
            <Leaf className="text-white w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold text-slate-800 tracking-tight block leading-none">{t('app.name')}</span>
            <span className="text-[10px] font-semibold text-green-600 tracking-widest uppercase">{t('app.subtitle')}</span>
          </div>
        </div>

        <div className="px-3 pt-3">
          <button
            onClick={() => go(AppView.FARMER_PROFILE)}
            className={`w-full text-left p-2.5 rounded-2xl border transition-all flex items-center justify-between ${
              activeView === AppView.FARMER_PROFILE ? 'bg-green-50 border-green-200' : 'bg-white hover:bg-green-50/60 border-slate-200/80'
            }`}
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-xl bg-green-100 text-green-700 flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="truncate">
                <span className="font-bold text-xs text-slate-800 block truncate">{farmerProfile?.name || 'Your farm profile'}</span>
                <span className="text-[10px] text-slate-500 truncate block">
                  {farmerProfile?.farmName ? `${farmerProfile.farmName}${farmerProfile.acres ? ` · ${farmerProfile.acres} ac` : ''}` : 'Add name, farm, location'}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-bold text-green-700 shrink-0">Edit</span>
          </button>
        </div>

        <nav className="flex-1 px-2 pb-2">
          <div className="px-3 pt-3 pb-1 flex items-center justify-between">
            <p className="al-nav-label" style={{ margin: 0 }}>{t('menu')}</p>
            <LanguageSelector />
          </div>
          <div className="px-2 pb-1">
            <div style={{ position: 'relative' }}>
              <Search style={{ width: 13, height: 13, position: 'absolute', left: 10, top: 9, color: '#94a3b8' }} />
              <input
                className="al-search"
                style={{ paddingLeft: 28 }}
                placeholder="Jump to a tool…"
                value={navQ}
                onChange={(e) => setNavQ(e.target.value)}
              />
            </div>
          </div>
          {navGroups.map((group) => {
            const q = navQ.trim().toLowerCase();
            const items = q ? group.items.filter((i) => i.label.toLowerCase().includes(q)) : group.items;
            if (!items.length) return null;
            return (
            <div key={group.title} className="al-nav-group">
              <p className="al-nav-label">{group.title}</p>
              {items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  className={`al-nav-btn ${activeView === item.id ? 'is-active' : ''}`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-100">
          <button
            type="button"
            disabled={!isOnline}
            onClick={() => isOnline && setIsVoiceActive(true)}
            className="al-btn al-btn-primary w-full"
          >
            <Mic className="w-3.5 h-3.5" /> {isOnline ? t('voice.activate') : t('voice.unavailable')}
          </button>
        </div>
      </aside>

      <div className={`md:hidden bg-white/80 backdrop-blur-md px-4 py-3 flex items-center justify-between sticky top-0 z-30 border-b border-slate-100 ${!isOnline ? 'mt-6' : ''}`}>
        <div className="flex items-center gap-2">
          <div className="al-brand-mark" style={{ width: '2rem', height: '2rem', borderRadius: '0.7rem' }}>
            <Leaf className="text-white w-4 h-4" />
          </div>
          <span className="font-bold text-slate-800 text-base">{t('app.name')}</span>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSelector />
          <button onClick={() => go(AppView.FARMER_PROFILE)} className="p-2 rounded-lg bg-slate-100 text-slate-700" aria-label="Farmer Profile">
            <User className="w-4 h-4" />
          </button>
          <button onClick={() => isOnline && setIsVoiceActive(true)} disabled={!isOnline} className={`p-2 rounded-lg text-white ${isOnline ? 'bg-slate-900' : 'bg-slate-400'}`}>
            <Mic className="w-4 h-4" />
          </button>
        </div>
      </div>

      <main className="flex-1 md:ml-64 p-4 md:p-8 overflow-y-auto min-h-[calc(100vh-80px)] md:min-h-screen pb-24 md:pb-10">
        <div className="max-w-6xl mx-auto al-page">
          {renderContent()}
        </div>
      </main>

      <div className="al-dock md:hidden">
        {mobileDock.map((item) => (
          <button key={item.id} onClick={() => go(item.id)} className={activeView === item.id ? 'is-active' : ''}>
            <item.icon className="w-5 h-5" />
            {item.label}
          </button>
        ))}
        <button onClick={() => setMoreOpen(true)} className={moreActive ? 'is-active' : ''}>
          <Grid2x2 className="w-5 h-5" />
          More
        </button>
      </div>

      {moreOpen && (
        <div className="al-more md:hidden" onClick={() => setMoreOpen(false)}>
          <div className="al-more-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ width: 40, height: 4, borderRadius: 99, background: '#e2e8f0', margin: '0 auto 0.85rem' }} />
            <h3 style={{ fontWeight: 800, marginBottom: '0.75rem' }}>All tools</h3>
            <div className="al-more-grid">
              {allItems.filter((i) => i.id !== AppView.DASHBOARD).map((item) => (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  className="al-tool"
                  style={{ background: activeView === item.id ? '#f0fdf4' : '#f8fafc', alignItems: 'center', padding: '0.85rem 0.4rem' }}
                >
                  <item.icon className="w-5 h-5" style={{ color: '#16a34a' }} />
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#334155', textAlign: 'center' }}>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {isVoiceActive && <VoiceAssistant onClose={() => setIsVoiceActive(false)} />}
    </div>
  );
};

export default App;
