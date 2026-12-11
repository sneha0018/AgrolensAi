import React, { useState, useEffect, useMemo } from 'react';
import {
  Radio, Wifi, WifiOff, Battery, BatteryLow, BatteryWarning, Thermometer,
  Droplets, Zap, Activity, Sun, Wind, MapPin, RefreshCw, CheckCircle,
  AlertTriangle, XCircle, ChevronDown, ChevronUp, Signal, Gauge, Clock,
  Plane, Eye, ShieldCheck, Download, Layers, Sparkles
} from 'lucide-react';
import { PageHeader } from './PageHeader';
import { useLanguage } from '../contexts/LanguageContext';
import { getLiveWeatherForPresentLocation, type LiveWeatherBundle } from '../services/locationService';
import {
  generateFieldSensorMesh,
  generateDroneFlightMissionLogs,
} from '../services/decideIntelligence';
import { iotDroneReport, FEATURE_KEYS, saveLastAnalysis } from '../services/pdfReport';
import PdfReportButton from './PdfReportButton';
import type {
  EnhancedSensorNode,
  EnhancedDroneFlightLog,
  UavFlightStatus,
  IoTDronePlatformData,
} from '../types';

const statusConfig = {
  optimal: { color: '#22c55e', bg: '#f0fdf4', border: '#bbf7d0', icon: CheckCircle, label: 'Optimal' },
  warning: { color: '#f59e0b', bg: '#fffbeb', border: '#fde68a', icon: AlertTriangle, label: 'Warning' },
  critical: { color: '#ef4444', bg: '#fef2f2', border: '#fecaca', icon: XCircle, label: 'Critical' },
};

const ndviColor = (ndvi: number) => (ndvi >= 0.7 ? '#22c55e' : ndvi >= 0.5 ? '#f59e0b' : '#ef4444');

const IoTDroneTelemetry: React.FC = () => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'sensors' | 'drones'>('sensors');
  const [expandedSensor, setExpandedSensor] = useState<string | null>('AGR-SN-01');
  const [expandedFlight, setExpandedFlight] = useState<string | null>('UAV-MS-881');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [liveWx, setLiveWx] = useState<LiveWeatherBundle | null>(null);
  const [nodes, setNodes] = useState<EnhancedSensorNode[]>([]);
  const [flights, setFlights] = useState<EnhancedDroneFlightLog[]>([]);
  const [flightSafety, setFlightSafety] = useState<{ status: UavFlightStatus; reason: string }>({
    status: 'GO_FLIGHT_OPTIMAL',
    reason: 'Clear weather window',
  });
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [livePulse, setLivePulse] = useState(true);

  // Load Farmer Profile and Walked GPS Plot
  const profile = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('agrolens_farmer_profile') || '{}');
    } catch {
      return {};
    }
  }, []);

  const loadData = async () => {
    setIsRefreshing(true);
    try {
      const wx = await getLiveWeatherForPresentLocation();
      setLiveWx(wx);
      const generatedNodes = generateFieldSensorMesh(profile, undefined, wx);
      const generatedFlights = generateDroneFlightMissionLogs(profile, wx);
      setNodes(generatedNodes);
      setFlights(generatedFlights.logs);
      setFlightSafety({ status: generatedFlights.status, reason: generatedFlights.reason });

      // Persist for centralized Project Report
      const platformData: IoTDronePlatformData = {
        nodes: generatedNodes,
        flights: generatedFlights.logs,
        flightStatus: generatedFlights.status,
        flightStatusReason: generatedFlights.reason,
        networkHealthPct: 94,
        liveWeatherLabel: wx.location.label,
      };
      saveLastAnalysis(FEATURE_KEYS.iotDrone, platformData);
    } catch {
      // Fallback defaults
      const generatedNodes = generateFieldSensorMesh(profile);
      const generatedFlights = generateDroneFlightMissionLogs(profile);
      setNodes(generatedNodes);
      setFlights(generatedFlights.logs);
      setFlightSafety({ status: generatedFlights.status, reason: generatedFlights.reason });
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  // Periodic heartbeat animation
  useEffect(() => {
    if (!livePulse) return;
    const timer = setInterval(() => {
      setNodes((prev) =>
        prev.map((n) => ({
          ...n,
          soilMoisture10cmPct: Math.max(12, Math.min(85, n.soilMoisture10cmPct + (Math.random() > 0.5 ? 0.2 : -0.2))),
          solarIrradianceLux: Math.max(10000, n.solarIrradianceLux + Math.round((Math.random() - 0.5) * 500)),
        }))
      );
    }, 6000);
    return () => clearInterval(timer);
  }, [livePulse]);

  const filteredNodes = useMemo(() => {
    if (selectedZone === 'all') return nodes;
    return nodes.filter((n) => n.zone.toLowerCase().includes(selectedZone.toLowerCase()));
  }, [nodes, selectedZone]);

  const totalSensors = nodes.length;
  const onlineSensors = nodes.filter((s) => s.healthTier !== 'critical').length;
  const criticalAlerts = nodes.filter((s) => s.healthTier === 'critical').length;
  const avgBattery = nodes.length ? Math.round(nodes.reduce((s, n) => s + n.batteryPct, 0) / nodes.length) : 85;

  const currentReportData = {
    nodes,
    flights,
    flightStatus: flightSafety.status,
    flightStatusReason: flightSafety.reason,
    networkHealthPct: 94,
    liveWeatherLabel: liveWx?.location?.label || 'Farm Location',
  };

  return (
    <div>
      <PageHeader
        icon={Radio}
        title="IoT & Drone Telemetry"
        subtitle="In-situ LoRaWAN soil moisture/NPK mesh and multispectral UAV aerial analytics (NDVI, NDRE, CWSI)."
        gradient="linear-gradient(145deg, #06b6d4, #0891b2)"
        action={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              onClick={loadData}
              disabled={isRefreshing}
              className="al-btn"
              style={{ background: 'white' }}
            >
              <RefreshCw style={{ width: 14, height: 14, animation: isRefreshing ? 'spin 1s linear infinite' : 'none' }} />
              Sync Sensors
            </button>
            <div style={{ minWidth: 260 }}>
              <PdfReportButton
                title="IoT & Drone Telemetry Intelligence Dossier"
                subtitle={`${liveWx?.location?.label || 'Field Holding'} — ${nodes.length} Nodes Connected`}
                filename="AgroLens-IoT-Drone-Telemetry"
                {...iotDroneReport(currentReportData, {
                  Farm: profile.farmName || 'Registered Farm',
                  Location: liveWx?.location?.label || 'Present Location',
                })}
              />
            </div>
          </div>
        }
      />

      {/* GPS Weather & Telemetry Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #ecfeff 0%, #cffafe 100%)',
          border: '1px solid #a5f3fc',
          borderRadius: '0.9rem',
          padding: '0.85rem 1.1rem',
          marginBottom: '1rem',
          fontSize: '0.8125rem',
          color: '#155e75',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div>
          <strong>Live Telemetry Uplink:</strong>{' '}
          {liveWx
            ? `${liveWx.location.label} · Ambient ${liveWx.current.temp}°C · Wind ${liveWx.current.windKmh} km/h · Rain 24h ${liveWx.rainTodayMm.toFixed(1)} mm.`
            : 'Synchronizing with Open-Meteo GPS weather...'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: livePulse ? '#16a34a' : '#94a3b8',
              boxShadow: livePulse ? '0 0 8px #16a34a' : 'none',
            }}
          />
          <span style={{ fontSize: 11, fontWeight: 700, color: '#0e7490' }}>
            {livePulse ? 'LoRa Heartbeat: Active' : 'Live Polling: Paused'}
          </span>
          <button
            onClick={() => setLivePulse(!livePulse)}
            style={{
              fontSize: 10,
              padding: '2px 6px',
              borderRadius: 4,
              border: '1px solid #67e8f9',
              background: 'white',
              cursor: 'pointer',
              color: '#0e7490',
            }}
          >
            {livePulse ? 'Pause' : 'Resume'}
          </button>
        </div>
      </div>

      {/* Status Overview Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '0.75rem',
          marginBottom: '1.25rem',
        }}
      >
        {[
          { label: 'Total Nodes', value: `${totalSensors} Active`, icon: Radio, color: '#06b6d4' },
          { label: 'Mesh Uplink', value: `${onlineSensors}/${totalSensors}`, icon: Wifi, color: '#22c55e' },
          { label: 'Critical Alerts', value: criticalAlerts, icon: AlertTriangle, color: criticalAlerts > 0 ? '#ef4444' : '#22c55e' },
          { label: 'Avg Battery', value: `${avgBattery}%`, icon: Battery, color: avgBattery > 50 ? '#22c55e' : '#f59e0b' },
          {
            label: 'DGCA Flight Safety',
            value: flightSafety.status === 'GO_FLIGHT_OPTIMAL' ? 'GO (Optimal)' : flightSafety.status === 'CAUTION_MARGINAL_WIND' ? 'CAUTION' : 'NO-GO',
            icon: Plane,
            color: flightSafety.status === 'GO_FLIGHT_OPTIMAL' ? '#22c55e' : flightSafety.status === 'CAUTION_MARGINAL_WIND' ? '#f59e0b' : '#ef4444',
          },
          { label: 'UAV Missions', value: `${flights.length} Logged`, icon: Activity, color: '#8b5cf6' },
        ].map((stat, i) => (
          <div
            key={i}
            style={{
              background: 'white',
              borderRadius: '1rem',
              padding: '0.875rem',
              border: '1px solid #e2e8f0',
            }}
          >
            <stat.icon style={{ width: 16, height: 16, color: stat.color, marginBottom: '0.375rem' }} />
            <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{stat.value}</div>
            <div style={{ fontSize: '0.625rem', color: '#94a3b8', fontWeight: 600 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs & Zone Filter */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {(['sensors', 'drones'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '0.625rem 1.25rem',
                borderRadius: '0.75rem',
                fontWeight: 700,
                fontSize: '0.8125rem',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s',
                background: activeTab === tab ? '#0f172a' : '#f1f5f9',
                color: activeTab === tab ? 'white' : '#64748b',
              }}
            >
              {tab === 'sensors' ? `🔌 Soil & Climate Mesh (${nodes.length})` : `🛸 Multispectral UAV Aerial Flights (${flights.length})`}
            </button>
          ))}
        </div>

        {activeTab === 'sensors' && (
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>Filter Zone:</span>
            {['all', 'Zone A', 'Zone B', 'Zone C', 'Zone D'].map((z) => (
              <button
                key={z}
                onClick={() => setSelectedZone(z)}
                style={{
                  fontSize: 11,
                  padding: '3px 8px',
                  borderRadius: 6,
                  border: '1px solid',
                  borderColor: selectedZone === z ? '#0f172a' : '#e2e8f0',
                  background: selectedZone === z ? '#0f172a' : 'white',
                  color: selectedZone === z ? 'white' : '#475569',
                  cursor: 'pointer',
                }}
              >
                {z === 'all' ? 'All' : z}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Sensor Array Tab */}
      {activeTab === 'sensors' && (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {filteredNodes.map((sensor) => {
            const sc = statusConfig[sensor.healthTier];
            const isExpanded = expandedSensor === sensor.nodeId;
            const BattIcon = sensor.batteryPct > 60 ? Battery : sensor.batteryPct > 30 ? BatteryWarning : BatteryLow;

            return (
              <div
                key={sensor.nodeId}
                style={{
                  background: 'white',
                  borderRadius: '1rem',
                  border: `1px solid ${sc.border}`,
                  borderLeft: `5px solid ${sc.color}`,
                  overflow: 'hidden',
                  transition: 'all 0.2s',
                }}
              >
                <div
                  onClick={() => setExpandedSensor(isExpanded ? null : sensor.nodeId)}
                  style={{ padding: '1.1rem', cursor: 'pointer' }}
                >
                  {/* Top row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                        <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.9375rem' }}>{sensor.zone}</span>
                        <span
                          style={{
                            background: sc.bg,
                            color: sc.color,
                            padding: '0.125rem 0.5rem',
                            borderRadius: '0.375rem',
                            fontSize: '0.625rem',
                            fontWeight: 800,
                            border: `1px solid ${sc.border}`,
                          }}
                        >
                          {sc.label.toUpperCase()}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>({sensor.crop})</span>
                      </div>
                      <div style={{ fontSize: '0.6875rem', color: '#94a3b8' }}>
                        Node ID: {sensor.nodeId} · Lat {sensor.lat.toFixed(4)}, Lon {sensor.lon.toFixed(4)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: '#64748b' }}>
                        <Signal style={{ width: 13, height: 13, color: '#06b6d4' }} /> {sensor.loraRssiDbm} dBm
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: sensor.batteryPct > 50 ? '#16a34a' : '#f59e0b' }}>
                        <BattIcon style={{ width: 14, height: 14 }} /> {sensor.batteryPct}%
                      </div>
                      {isExpanded ? <ChevronUp style={{ width: 16, height: 16, color: '#94a3b8' }} /> : <ChevronDown style={{ width: 16, height: 16, color: '#94a3b8' }} />}
                    </div>
                  </div>

                  {/* Quick Stat Bar */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 6, marginTop: 8 }}>
                    <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: 8 }}>
                      <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700 }}>MOISTURE (10CM)</div>
                      <div style={{ fontSize: 15, fontWeight: 900, color: sensor.soilMoisture10cmPct < 30 ? '#dc2626' : '#15803d' }}>
                        {sensor.soilMoisture10cmPct.toFixed(1)}%
                      </div>
                      <div style={{ fontSize: 9, color: '#94a3b8' }}>FC: {sensor.fieldCapacityPct}% · PWP: {sensor.wiltingPointPct}%</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: 8 }}>
                      <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700 }}>SOIL TEMP</div>
                      <div style={{ fontSize: 15, fontWeight: 900, color: '#0f172a' }}>{sensor.soilTemperatureC}°C</div>
                      <div style={{ fontSize: 9, color: '#94a3b8' }}>Air: {sensor.ambientTempC}°C</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: 8 }}>
                      <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700 }}>EC SALINITY</div>
                      <div style={{ fontSize: 15, fontWeight: 900, color: sensor.ecSalinityDsm > 2.0 ? '#d97706' : '#15803d' }}>
                        {sensor.ecSalinityDsm} dS/m
                      </div>
                      <div style={{ fontSize: 9, color: '#94a3b8' }}>{sensor.ecSalinityDsm > 2.0 ? 'Salt hazard' : 'Sweet soil'}</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: 8 }}>
                      <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700 }}>SOIL DEFICIT</div>
                      <div style={{ fontSize: 15, fontWeight: 900, color: sensor.soilWaterDeficitMm > 15 ? '#dc2626' : '#0f172a' }}>
                        {sensor.soilWaterDeficitMm} mm
                      </div>
                      <div style={{ fontSize: 9, color: '#94a3b8' }}>Net irrigation req</div>
                    </div>
                  </div>

                  {sensor.activeAlerts.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      {sensor.activeAlerts.map((alt, idx) => (
                        <div key={idx} style={{ fontSize: 11, color: '#b91c1c', display: 'flex', gap: 4, alignItems: 'center' }}>
                          <AlertTriangle style={{ width: 12, height: 12, flexShrink: 0 }} /> {alt}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div style={{ padding: '0 1.25rem 1.25rem', borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                      {/* Dual-Depth Moisture Progress */}
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>
                          Dual-Depth Root Zone Moisture
                        </div>
                        <div style={{ marginBottom: 6 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#64748b' }}>
                            <span>10cm Surface Horizon</span>
                            <span>{sensor.soilMoisture10cmPct.toFixed(1)}%</span>
                          </div>
                          <div style={{ width: '100%', height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${Math.min(100, (sensor.soilMoisture10cmPct / 70) * 100)}%`,
                                height: '100%',
                                background: sensor.soilMoisture10cmPct < 30 ? '#ef4444' : '#06b6d4',
                              }}
                            />
                          </div>
                        </div>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#64748b' }}>
                            <span>30cm Deep Root Horizon</span>
                            <span>{sensor.soilMoisture30cmPct.toFixed(1)}%</span>
                          </div>
                          <div style={{ width: '100%', height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${Math.min(100, (sensor.soilMoisture30cmPct / 70) * 100)}%`,
                                height: '100%',
                                background: '#3b82f6',
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* NPK Macronutrient Bars */}
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>
                          Available Soil NPK Reserves (kg/ha)
                        </div>
                        <div style={{ display: 'flex', gap: 8, textAlign: 'center' }}>
                          <div style={{ flex: 1, background: '#f8fafc', padding: 6, borderRadius: 6 }}>
                            <div style={{ fontSize: 10, color: '#64748b' }}>Nitrogen (N)</div>
                            <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{sensor.npkKgHa.n}</div>
                            <div style={{ fontSize: 9, color: sensor.npkKgHa.n < 200 ? '#ef4444' : '#15803d' }}>
                              {sensor.npkKgHa.n < 200 ? 'Low' : 'Adequate'}
                            </div>
                          </div>
                          <div style={{ flex: 1, background: '#f8fafc', padding: 6, borderRadius: 6 }}>
                            <div style={{ fontSize: 10, color: '#64748b' }}>Phosphorus (P)</div>
                            <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{sensor.npkKgHa.p}</div>
                            <div style={{ fontSize: 9, color: '#15803d' }}>Medium</div>
                          </div>
                          <div style={{ flex: 1, background: '#f8fafc', padding: 6, borderRadius: 6 }}>
                            <div style={{ fontSize: 10, color: '#64748b' }}>Potassium (K)</div>
                            <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{sensor.npkKgHa.k}</div>
                            <div style={{ fontSize: 9, color: '#15803d' }}>High</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Drone Aerial Analytics Tab */}
      {activeTab === 'drones' && (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {/* DGCA Flight Safety Card */}
          <div
            className="al-card"
            style={{
              padding: '1rem',
              background: flightSafety.status === 'GO_FLIGHT_OPTIMAL' ? '#f0fdf4' : '#fffbeb',
              borderColor: flightSafety.status === 'GO_FLIGHT_OPTIMAL' ? '#bbf7d0' : '#fde68a',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <span style={{ fontSize: 10, fontWeight: 800, color: flightSafety.status === 'GO_FLIGHT_OPTIMAL' ? '#15803d' : '#b45309' }}>
                  DGCA SOP WEATHER FLIGHT ENVELOPE
                </span>
                <h4 style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', margin: '2px 0' }}>
                  Status: {flightSafety.status === 'GO_FLIGHT_OPTIMAL' ? 'GO (Optimal Aerial Survey Window)' : flightSafety.status}
                </h4>
                <p style={{ fontSize: 12, color: '#475569', margin: 0 }}>{flightSafety.reason}</p>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <span style={{ fontSize: 11, background: 'white', padding: '3px 8px', borderRadius: 6, border: '1px solid #cbd5e1' }}>
                  Wind: {liveWx?.current?.windKmh || 8} km/h (Limit: 18 km/h)
                </span>
                <span style={{ fontSize: 11, background: 'white', padding: '3px 8px', borderRadius: 6, border: '1px solid #cbd5e1' }}>
                  Precip: {liveWx?.rainTodayMm || 0} mm
                </span>
              </div>
            </div>
          </div>

          {/* Flight Mission Cards */}
          {flights.map((flight) => {
            const isExpanded = expandedFlight === flight.id;
            return (
              <div
                key={flight.id}
                className="al-card"
                style={{ padding: '1.25rem', borderColor: flight.anomaliesDetected > 3 ? '#fecaca' : '#e2e8f0' }}
              >
                <div
                  onClick={() => setExpandedFlight(isExpanded ? null : flight.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>{flight.zone}</span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 800,
                            padding: '2px 8px',
                            borderRadius: 6,
                            background: '#eff6ff',
                            color: '#1d4ed8',
                          }}
                        >
                          {flight.missionType}
                        </span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 800,
                            padding: '2px 8px',
                            borderRadius: 6,
                            background: flight.indices.vigorClass === 'Vigorous' ? '#dcfce7' : '#fef3c7',
                            color: flight.indices.vigorClass === 'Vigorous' ? '#15803d' : '#b45309',
                          }}
                        >
                          {flight.indices.vigorClass.toUpperCase()}
                        </span>
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                        Flight ID: {flight.id} · Logged: {flight.flightDate} · Coverage: {flight.coverageAcres} ac in {flight.durationMinutes} min
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp style={{ width: 16, height: 16, color: '#94a3b8' }} /> : <ChevronDown style={{ width: 16, height: 16, color: '#94a3b8' }} />}
                  </div>

                  {/* 4-Band Multispectral Indices Strip */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 10 }}>
                    <div style={{ background: '#f8fafc', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700 }}>NDVI (VIGOR)</div>
                      <div style={{ fontSize: 16, fontWeight: 900, color: ndviColor(flight.indices.ndviAvg) }}>
                        {flight.indices.ndviAvg}
                      </div>
                      <div style={{ fontSize: 9, color: '#94a3b8' }}>Canopy biomass</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700 }}>NDRE (RED-EDGE)</div>
                      <div style={{ fontSize: 16, fontWeight: 900, color: '#0f172a' }}>{flight.indices.ndreAvg}</div>
                      <div style={{ fontSize: 9, color: '#94a3b8' }}>Chlorophyll N</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700 }}>MSAVI (SOIL ADJ)</div>
                      <div style={{ fontSize: 16, fontWeight: 900, color: '#0f172a' }}>{flight.indices.msaviAvg}</div>
                      <div style={{ fontSize: 9, color: '#94a3b8' }}>Early stand count</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: '#64748b', fontWeight: 700 }}>CWSI (WATER STRESS)</div>
                      <div style={{ fontSize: 16, fontWeight: 900, color: flight.indices.cwsiAvg > 0.5 ? '#dc2626' : '#15803d' }}>
                        {flight.indices.cwsiAvg}
                      </div>
                      <div style={{ fontSize: 9, color: '#94a3b8' }}>{flight.indices.cwsiAvg > 0.5 ? 'Deficit stress' : 'Normal'}</div>
                    </div>
                  </div>
                </div>

                {/* Expanded AI Prescriptions */}
                {isExpanded && (
                  <div style={{ marginTop: 12, borderTop: '1px solid #f1f5f9', paddingTop: 10 }}>
                    <h5 style={{ fontSize: 12, fontWeight: 800, color: '#0f172a', marginBottom: 6 }}>
                      UAV Aerial Anomalies & AI Precision Prescriptions ({flight.anomaliesDetected} anomaly detected)
                    </h5>
                    {flight.aiPrescriptions.map((p, idx) => (
                      <div key={idx} style={{ fontSize: 12, color: '#334155', lineHeight: 1.5, display: 'flex', gap: 6, marginTop: 4 }}>
                        <Sparkles style={{ width: 13, height: 13, color: '#0891b2', flexShrink: 0, marginTop: 2 }} />
                        <span>{p}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default IoTDroneTelemetry;
