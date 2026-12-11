import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Plane, MapPin, Maximize2, ZoomIn, ZoomOut, Layers, Target, Navigation, PlusCircle, Trash2, Eye, Droplets, Thermometer, Bug, Leaf, ChevronDown, ChevronUp, Download, FileCode, Sparkles } from 'lucide-react';
import { PageHeader } from './PageHeader';
import FieldPlotScout, { VraCalculatorData } from './FieldPlotScout';
import { PlotVertex, polygonAcres, projectPlot, zonePathsFromShares, convertLandArea, plotToGeoJson, plotToKml } from '../services/plotScout';
import { PlotZoneAction } from '../services/geminiService';

interface FieldZone {
    id: string;
    name: string;
    crop: string;
    area: number; // acres
    health: 'Excellent' | 'Good' | 'Fair' | 'Stressed';
    ndvi: number;
    soilMoisture: number;
    path: { x: number; y: number }[]; // normalized 0-1 coordinates
    color: string;
    notes: string;
    action?: string;
    inputDosage?: string;
    sharePct?: number;
    priority?: string;
}

interface MapMarker {
    id: string;
    x: number;
    y: number;
    type: 'well' | 'sensor' | 'pest' | 'observation';
    label: string;
}

const healthConfig = {
    'Excellent': { color: '#22c55e', bg: '#f0fdf4', border: '#bbf7d0' },
    'Good': { color: '#3b82f6', bg: '#eff6ff', border: '#bfdbfe' },
    'Fair': { color: '#f59e0b', bg: '#fffbeb', border: '#fde68a' },
    'Stressed': { color: '#ef4444', bg: '#fef2f2', border: '#fecaca' },
};

const markerIcons: Record<string, { icon: typeof MapPin; color: string }> = {
    well: { icon: Droplets, color: '#3b82f6' },
    sensor: { icon: Target, color: '#8b5cf6' },
    pest: { icon: Bug, color: '#ef4444' },
    observation: { icon: Eye, color: '#f59e0b' },
};

const initialZones: FieldZone[] = [
    {
        id: 'z1', name: 'North Block — Wheat', crop: 'Wheat', area: 8.5, health: 'Excellent', ndvi: 0.82, soilMoisture: 64,
        path: [{ x: 0.08, y: 0.06 }, { x: 0.48, y: 0.04 }, { x: 0.50, y: 0.44 }, { x: 0.06, y: 0.46 }],
        color: '#22c55e', notes: 'Excellent canopy coverage. Ready for 4th irrigation.',
        action: 'irrigate', inputDosage: '4.5 hrs tubewell run', sharePct: 37, priority: 'this_week'
    },
    {
        id: 'z2', name: 'East Block — Rice Paddy', crop: 'Rice', area: 6.0, health: 'Good', ndvi: 0.71, soilMoisture: 85,
        path: [{ x: 0.52, y: 0.04 }, { x: 0.94, y: 0.06 }, { x: 0.92, y: 0.42 }, { x: 0.50, y: 0.44 }],
        color: '#3b82f6', notes: 'Transplanted 3 weeks ago. Tillering phase. Hold nitrogen.',
        action: 'hold_urea', inputDosage: 'Hold top-dress 48h (rain-fast)', sharePct: 26, priority: 'today'
    },
    {
        id: 'z3', name: 'South-West — Cotton', crop: 'Cotton', area: 5.2, health: 'Fair', ndvi: 0.58, soilMoisture: 38,
        path: [{ x: 0.06, y: 0.50 }, { x: 0.46, y: 0.48 }, { x: 0.44, y: 0.78 }, { x: 0.08, y: 0.80 }],
        color: '#f59e0b', notes: 'Moisture stress detected. Schedule irrigation within 48 hours.',
        action: 'irrigate', inputDosage: '3.0 hrs tubewell soaking', sharePct: 23, priority: 'today'
    },
    {
        id: 'z4', name: 'South-East — Vegetables', crop: 'Mixed Vegetables', area: 3.3, health: 'Stressed', ndvi: 0.42, soilMoisture: 28,
        path: [{ x: 0.50, y: 0.48 }, { x: 0.92, y: 0.46 }, { x: 0.94, y: 0.80 }, { x: 0.48, y: 0.78 }],
        color: '#ef4444', notes: 'Severe water stress. Aphid infestation detected on tomato rows.',
        action: 'spray', inputDosage: '3 knapsack tanks Neem/Flonicamid', sharePct: 14, priority: 'today'
    },
];

const initialMarkers: MapMarker[] = [
    { id: 'm1', x: 0.25, y: 0.25, type: 'well', label: 'Tubewell #1' },
    { id: 'm2', x: 0.72, y: 0.22, type: 'sensor', label: 'IoT Node S-02' },
    { id: 'm3', x: 0.35, y: 0.65, type: 'pest', label: 'Bollworm Trap' },
    { id: 'm4', x: 0.78, y: 0.62, type: 'observation', label: 'Leaf curl spotted' },
    { id: 'm5', x: 0.15, y: 0.72, type: 'sensor', label: 'IoT Node S-03' },
];

const layerOptions = [
    { id: 'ndvi', label: 'NDVI Vegetation', color: '#22c55e' },
    { id: 'moisture', label: 'Soil Moisture', color: '#3b82f6' },
    { id: 'health', label: 'Crop Health', color: '#f59e0b' },
    { id: 'vra', label: 'VRA Prescriptions', color: '#8b5cf6' },
    { id: 'satellite', label: 'Satellite View', color: '#0284c7' },
];

const FieldGISMapper: React.FC = () => {
    const [zones, setZones] = useState<FieldZone[]>(initialZones);
    const [aiMode, setAiMode] = useState(false);
    const [markers] = useState<MapMarker[]>(initialMarkers);
    const [selectedZone, setSelectedZone] = useState<FieldZone | null>(null);
    const [hoveredZone, setHoveredZone] = useState<string | null>(null);
    const [activeLayer, setActiveLayer] = useState('ndvi');
    const [zoom, setZoom] = useState(1);
    const [showMarkers, setShowMarkers] = useState(true);
    const [expandedPanel, setExpandedPanel] = useState(true);
    const [gpsVertices, setGpsVertices] = useState<PlotVertex[]>([]);
    const [inputCalc, setInputCalc] = useState<VraCalculatorData | null>(null);
    const [activeCrop, setActiveCrop] = useState<string>('Wheat');
    const mapRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const totalArea = zones.reduce((s, z) => s + z.area, 0);
    const avgNDVI = (zones.reduce((s, z) => s + z.ndvi, 0) / zones.length).toFixed(2);
    const avgMoisture = Math.round(zones.reduce((s, z) => s + z.soilMoisture, 0) / zones.length);
    const cadastralUnits = convertLandArea(totalArea);

    const drawMap = useCallback(() => {
        const canvas = mapRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
        const W = rect.width;
        const H = rect.height;

        // Background
        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, '#e8f5e9');
        bgGrad.addColorStop(0.5, '#e0f2e1');
        bgGrad.addColorStop(1, '#d4edda');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Grid lines
        ctx.strokeStyle = 'rgba(34,139,34,0.08)';
        ctx.lineWidth = 0.5;
        for (let i = 0; i < W; i += 30) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke();
        }
        for (let i = 0; i < H; i += 30) {
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke();
        }

        // Field paths (random texture for farmland feel)
        ctx.strokeStyle = 'rgba(139,119,42,0.15)';
        ctx.lineWidth = 0.3;
        for (let i = 0; i < 25; i++) {
            const y = (Math.random() * 0.6 + 0.2) * H;
            ctx.beginPath();
            ctx.moveTo(0, y);
            for (let x = 0; x < W; x += 20) {
                ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 4);
            }
            ctx.stroke();
        }

        // Draw zones
        zones.forEach(zone => {
            const isHovered = hoveredZone === zone.id;
            const isSelected = selectedZone?.id === zone.id;

            ctx.beginPath();
            zone.path.forEach((pt, i) => {
                const px = pt.x * W;
                const py = pt.y * H;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            });
            ctx.closePath();

            // Fill
            let fillColor = zone.color;
            if (activeLayer === 'ndvi') {
                const g = Math.round(zone.ndvi * 200 + 55);
                fillColor = `rgba(${255 - g}, ${g}, 50, 0.35)`;
            } else if (activeLayer === 'moisture') {
                const b = Math.round(zone.soilMoisture * 2.55);
                fillColor = `rgba(50, 100, ${b}, 0.35)`;
            } else if (activeLayer === 'health') {
                fillColor = healthConfig[zone.health].color + '44';
            } else if (activeLayer === 'vra') {
                const vraColors: Record<string, string> = {
                    irrigate: 'rgba(2, 132, 199, 0.45)',
                    spray: 'rgba(22, 163, 74, 0.45)',
                    hold_urea: 'rgba(234, 88, 12, 0.45)',
                    scout: 'rgba(202, 138, 4, 0.45)',
                    skip: 'rgba(100, 116, 139, 0.35)',
                };
                fillColor = vraColors[zone.action || ''] || (zone.color + '40');
            } else {
                fillColor = zone.color + '30';
            }

            ctx.fillStyle = fillColor;
            ctx.fill();

            // Border
            ctx.strokeStyle = isSelected ? '#0f172a' : isHovered ? zone.color : `${zone.color}88`;
            ctx.lineWidth = isSelected ? 3 : isHovered ? 2.5 : 1.5;
            ctx.setLineDash(isSelected ? [] : []);
            ctx.stroke();
            ctx.setLineDash([]);

            // Selected glow
            if (isSelected) {
                ctx.shadowColor = zone.color;
                ctx.shadowBlur = 15;
                ctx.strokeStyle = zone.color;
                ctx.lineWidth = 1;
                ctx.stroke();
                ctx.shadowBlur = 0;
            }

            // Zone label
            const cx = zone.path.reduce((s, p) => s + p.x, 0) / zone.path.length * W;
            const cy = zone.path.reduce((s, p) => s + p.y, 0) / zone.path.length * H;

            ctx.fillStyle = 'rgba(255,255,255,0.94)';
            const labelW = activeLayer === 'vra' ? 130 : 110;
            const labelH = 40;
            const rx = cx - labelW / 2;
            const ry = cy - labelH / 2;
            ctx.beginPath();
            ctx.roundRect(rx, ry, labelW, labelH, 8);
            ctx.fill();
            ctx.strokeStyle = zone.color + '66';
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.font = 'bold 10px Inter, system-ui, sans-serif';
            ctx.fillStyle = '#0f172a';
            ctx.textAlign = 'center';
            ctx.fillText(zone.crop, cx, cy - 4);
            ctx.font = '9px Inter, system-ui, sans-serif';
            if (activeLayer === 'vra' && zone.action) {
                const actText = zone.action === 'hold_urea' ? 'HOLD UREA' : zone.action.toUpperCase();
                ctx.fillStyle = zone.action === 'hold_urea' ? '#ea580c' : zone.action === 'irrigate' ? '#0284c7' : zone.action === 'spray' ? '#16a34a' : '#ca8a04';
                ctx.fillText(`${actText} • ${zone.area} ac`, cx, cy + 10);
            } else {
                ctx.fillStyle = '#64748b';
                ctx.fillText(`NDVI: ${zone.ndvi} • ${zone.area} ac`, cx, cy + 10);
            }
        });

        // Draw markers
        if (showMarkers) {
            markers.forEach(m => {
                const px = m.x * W;
                const py = m.y * H;
                const config = markerIcons[m.type];

                // Marker dot
                ctx.beginPath();
                ctx.arc(px, py, 8, 0, Math.PI * 2);
                ctx.fillStyle = config.color;
                ctx.fill();
                ctx.strokeStyle = 'white';
                ctx.lineWidth = 2;
                ctx.stroke();

                // Outer ring
                ctx.beginPath();
                ctx.arc(px, py, 12, 0, Math.PI * 2);
                ctx.strokeStyle = config.color + '44';
                ctx.lineWidth = 1;
                ctx.stroke();

                // Label
                ctx.font = 'bold 8px Inter, system-ui, sans-serif';
                ctx.fillStyle = '#0f172a';
                ctx.textAlign = 'center';
                ctx.fillText(m.label, px, py - 16);
            });
        }

        // Compass rose
        const compassX = W - 35;
        const compassY = 35;
        ctx.beginPath();
        ctx.arc(compassX, compassY, 18, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fill();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.font = 'bold 10px Inter, system-ui, sans-serif';
        ctx.fillStyle = '#ef4444';
        ctx.textAlign = 'center';
        ctx.fillText('N', compassX, compassY - 6);
        ctx.fillStyle = '#64748b';
        ctx.font = '8px Inter, system-ui, sans-serif';
        ctx.fillText('S', compassX, compassY + 14);
        ctx.fillText('E', compassX + 10, compassY + 4);
        ctx.fillText('W', compassX - 10, compassY + 4);

        // Scale bar
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(15, H - 25, 60, 2);
        ctx.fillRect(15, H - 30, 1, 10);
        ctx.fillRect(75, H - 30, 1, 10);
        ctx.font = '8px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('100m', 45, H - 12);

        const gpsPath = projectPlot(gpsVertices);
        if (gpsPath.length >= 2) {
            ctx.beginPath();
            gpsPath.forEach((pt, i) => {
                const px = pt.x * W;
                const py = pt.y * H;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            });
            if (gpsPath.length >= 3) ctx.closePath();
            ctx.fillStyle = 'rgba(109, 40, 217, 0.22)';
            if (gpsPath.length >= 3) ctx.fill();
            ctx.strokeStyle = '#6d28d9';
            ctx.lineWidth = 3;
            ctx.stroke();
            gpsPath.forEach((pt) => {
                ctx.beginPath();
                ctx.arc(pt.x * W, pt.y * H, 4, 0, Math.PI * 2);
                ctx.fillStyle = '#7c3aed';
                ctx.fill();
                ctx.strokeStyle = 'white';
                ctx.lineWidth = 1;
                ctx.stroke();
            });
            ctx.font = 'bold 11px Inter, system-ui, sans-serif';
            ctx.fillStyle = '#4c1d95';
            ctx.textAlign = 'left';
            ctx.fillText(`Your plot · ${polygonAcres(gpsVertices).toFixed(2)} acres`, 15, 22);
        }
    }, [zones, markers, hoveredZone, selectedZone, activeLayer, showMarkers, gpsVertices]);

    useEffect(() => {
        drawMap();
        const handleResize = () => drawMap();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [drawMap]);

    const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = mapRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        // Check if click is inside any zone using ray casting
        for (const zone of zones) {
            if (isPointInPolygon(x, y, zone.path)) {
                setSelectedZone(zone);
                setExpandedPanel(true);
                return;
            }
        }
        setSelectedZone(null);
    };

    const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = mapRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        for (const zone of zones) {
            if (isPointInPolygon(x, y, zone.path)) {
                setHoveredZone(zone.id);
                canvas.style.cursor = 'pointer';
                return;
            }
        }
        setHoveredZone(null);
        canvas.style.cursor = 'crosshair';
    };

    const isPointInPolygon = (px: number, py: number, path: { x: number; y: number }[]) => {
        let inside = false;
        for (let i = 0, j = path.length - 1; i < path.length; j = i++) {
            const xi = path[i].x, yi = path[i].y;
            const xj = path[j].x, yj = path[j].y;
            const intersect = ((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi);
            if (intersect) inside = !inside;
        }
        return inside;
    };

    return (
        <div>
            {/* Header */}
            <PageHeader icon={Plane} title="Field GIS Mapper" subtitle="Walk your bund for real acres, then AI splits the plot into irrigate / spray / hold-urea zones" gradient="linear-gradient(145deg, #8b5cf6, #6d28d9)" />

            <div style={{
                background: aiMode ? '#f0fdf4' : '#fff7ed',
                border: `1px solid ${aiMode ? '#bbf7d0' : '#fed7aa'}`,
                borderRadius: '0.9rem', padding: '0.7rem 1rem', marginBottom: '1rem',
                fontSize: '0.8rem', color: aiMode ? '#166534' : '#9a3412'
            }}>
                {aiMode
                    ? 'Map zones below are from your walked GPS plot and Gemini split — not a canned Punjab sample.'
                    : 'The coloured blocks are a sample layout until you walk the bund (or drop a GPS farm pin) and run AI zones. NDVI/moisture on the sample are illustrative only.'}
            </div>

            <FieldPlotScout
                vertices={gpsVertices}
                onVerticesChange={setGpsVertices}
                onAiZones={(ai: PlotZoneAction[], acres: number, crop: string, ring: PlotVertex[], inputCalcData?: VraCalculatorData) => {
                    const colors: Record<string, string> = {
                        irrigate: '#0284c7', spray: '#16a34a', hold_urea: '#ea580c', scout: '#ca8a04', skip: '#64748b',
                    };
                    const healthOf = (a: string): FieldZone['health'] => {
                        if (a === 'spray' || a === 'irrigate') return 'Good';
                        if (a === 'hold_urea' || a === 'scout') return 'Fair';
                        return 'Stressed';
                    };
                    const paths = zonePathsFromShares(ring, ai.map((z) => z.sharePct));
                    setZones(ai.map((z, i) => ({
                        id: `ai-${i}`,
                        name: z.name,
                        crop,
                        area: Math.round((acres * (z.sharePct || 0) / 100) * 100) / 100,
                        health: z.cropHealthStatus || healthOf(z.action),
                        ndvi: z.estimatedNdvi || (z.action === 'skip' ? 0.38 : z.action === 'hold_urea' ? 0.52 : z.action === 'scout' ? 0.58 : 0.74),
                        soilMoisture: z.estimatedMoisturePct || (z.action === 'irrigate' ? 32 : z.action === 'hold_urea' ? 72 : 48),
                        path: paths[i] || [{ x: 0.1, y: 0.1 }, { x: 0.9, y: 0.1 }, { x: 0.9, y: 0.9 }, { x: 0.1, y: 0.9 }],
                        color: colors[z.action] || '#7c3aed',
                        notes: `${z.action.replace('_', ' ')} · ${z.priority}: ${z.farmerTask}`,
                        action: z.action,
                        inputDosage: z.inputDosage,
                        sharePct: z.sharePct,
                        priority: z.priority,
                    })));
                    if (inputCalcData) setInputCalc(inputCalcData);
                    setActiveCrop(crop);
                    setAiMode(true);
                    setSelectedZone(null);
                    setShowMarkers(false);
                }}
            />

            {/* Stats strip */}
            <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '0.75rem', marginBottom: '0.75rem'
            }}>
                {[
                    { label: 'Total Area', value: `${totalArea.toFixed(1)} acres`, icon: Maximize2, color: '#8b5cf6' },
                    { label: 'Zones Mapped', value: `${zones.length} ${aiMode ? 'AI zones' : 'zones'}`, icon: Layers, color: '#3b82f6' },
                    { label: 'Avg NDVI', value: avgNDVI, icon: Leaf, color: '#22c55e' },
                    { label: 'Avg Moisture', value: `${avgMoisture}%`, icon: Droplets, color: '#0ea5e9' },
                ].map((stat, i) => (
                    <div key={i} style={{
                        background: 'white', borderRadius: '1rem', padding: '1rem',
                        border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.75rem'
                    }}>
                        <div style={{ background: `${stat.color}15`, borderRadius: '0.75rem', padding: '0.5rem' }}>
                            <stat.icon style={{ width: 18, height: 18, color: stat.color }} />
                        </div>
                        <div>
                            <div style={{ fontSize: '0.625rem', color: '#94a3b8', fontWeight: 600 }}>{stat.label}</div>
                            <div style={{ fontSize: '1.0625rem', fontWeight: 800, color: '#0f172a' }}>{stat.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Cadastral Revenue Land Unit Equivalents */}
            <div style={{
                background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '0.85rem',
                padding: '0.65rem 1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.72rem'
            }}>
                <span style={{ fontWeight: 800, color: '#475569' }}>Cadastral Conversions:</span>
                <span style={{ color: '#334155' }}><strong>{cadastralUnits.hectares}</strong> Hectares ({cadastralUnits.squareMeters.toLocaleString()} m²)</span>
                <span style={{ color: '#334155' }}><strong>{cadastralUnits.bighaPucca}</strong> Pucca Bigha</span>
                <span style={{ color: '#334155' }}><strong>{cadastralUnits.kanal}</strong> Kanal ({cadastralUnits.marla} Marla)</span>
                <span style={{ color: '#334155' }}><strong>{cadastralUnits.guntha}</strong> Guntha (MH/KA)</span>
                <span style={{ color: '#334155' }}><strong>{cadastralUnits.biswa}</strong> Biswa</span>
            </div>

            {/* Map Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                    {layerOptions.map(layer => (
                        <button key={layer.id} onClick={() => setActiveLayer(layer.id)} style={{
                            background: activeLayer === layer.id ? '#0f172a' : 'white',
                            color: activeLayer === layer.id ? 'white' : '#64748b',
                            border: `1px solid ${activeLayer === layer.id ? '#0f172a' : '#e2e8f0'}`,
                            borderRadius: '0.5rem', padding: '0.375rem 0.75rem', cursor: 'pointer',
                            fontSize: '0.6875rem', fontWeight: 700, transition: 'all 0.2s',
                            display: 'flex', alignItems: 'center', gap: '0.25rem'
                        }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: activeLayer === layer.id ? layer.color : '#cbd5e1', display: 'inline-block' }} />
                            {layer.label}
                        </button>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                    <button onClick={() => setShowMarkers(!showMarkers)} style={{
                        background: showMarkers ? '#f0fdf4' : '#f1f5f9',
                        color: showMarkers ? '#16a34a' : '#94a3b8',
                        border: `1px solid ${showMarkers ? '#bbf7d0' : '#e2e8f0'}`,
                        borderRadius: '0.5rem', padding: '0.375rem 0.75rem', cursor: 'pointer',
                        fontSize: '0.6875rem', fontWeight: 700
                    }}>
                        <MapPin style={{ width: 12, height: 12, display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                        Markers {showMarkers ? 'ON' : 'OFF'}
                    </button>
                    {gpsVertices.length >= 3 && (
                        <>
                            <button onClick={() => {
                                const geojson = plotToGeoJson(gpsVertices, `${activeCrop} Cadastral Plot`);
                                if (geojson) {
                                    const blob = new Blob([geojson], { type: 'application/geo+json' });
                                    const url = URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = `agrolens_cadastral_${Date.now()}.geojson`;
                                    a.click();
                                    URL.revokeObjectURL(url);
                                }
                            }} style={{
                                background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0',
                                borderRadius: '0.5rem', padding: '0.375rem 0.75rem', cursor: 'pointer',
                                fontSize: '0.6875rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem'
                            }}>
                                <FileCode style={{ width: 12, height: 12 }} /> GeoJSON
                            </button>
                            <button onClick={() => {
                                const kml = plotToKml(gpsVertices, `${activeCrop} Revenue Survey`);
                                if (kml) {
                                    const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' });
                                    const url = URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = `agrolens_revenue_${Date.now()}.kml`;
                                    a.click();
                                    URL.revokeObjectURL(url);
                                }
                            }} style={{
                                background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe',
                                borderRadius: '0.5rem', padding: '0.375rem 0.75rem', cursor: 'pointer',
                                fontSize: '0.6875rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem'
                            }}>
                                <Download style={{ width: 12, height: 12 }} /> KML
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Map Canvas */}
            <div ref={containerRef} style={{
                position: 'relative', borderRadius: '1.25rem', overflow: 'hidden',
                border: '1px solid #e2e8f0', marginBottom: '1.25rem',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)'
            }}>
                <canvas
                    ref={mapRef}
                    onClick={handleCanvasClick}
                    onMouseMove={handleCanvasMouseMove}
                    onMouseLeave={() => setHoveredZone(null)}
                    style={{
                        width: '100%', height: 420, display: 'block',
                        transform: `scale(${zoom})`, transformOrigin: 'center center',
                        transition: 'transform 0.2s'
                    }}
                />

                {/* Zoom controls overlay */}
                <div style={{
                    position: 'absolute', top: 12, left: 12,
                    display: 'flex', flexDirection: 'column', gap: '0.25rem'
                }}>
                    <button onClick={() => setZoom(z => Math.min(z + 0.2, 2))} style={{
                        width: 32, height: 32, borderRadius: '0.5rem',
                        background: 'rgba(255,255,255,0.9)', border: '1px solid #e2e8f0',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                    }}>
                        <ZoomIn style={{ width: 16, height: 16, color: '#475569' }} />
                    </button>
                    <button onClick={() => setZoom(z => Math.max(z - 0.2, 0.6))} style={{
                        width: 32, height: 32, borderRadius: '0.5rem',
                        background: 'rgba(255,255,255,0.9)', border: '1px solid #e2e8f0',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                    }}>
                        <ZoomOut style={{ width: 16, height: 16, color: '#475569' }} />
                    </button>
                    <button onClick={() => setZoom(1)} style={{
                        width: 32, height: 32, borderRadius: '0.5rem',
                        background: 'rgba(255,255,255,0.9)', border: '1px solid #e2e8f0',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                    }}>
                        <Navigation style={{ width: 16, height: 16, color: '#475569' }} />
                    </button>
                </div>

                {/* Active layer badge */}
                <div style={{
                    position: 'absolute', bottom: 12, left: 12,
                    background: 'rgba(15,23,42,0.85)', color: 'white',
                    padding: '0.375rem 0.75rem', borderRadius: '0.5rem',
                    fontSize: '0.625rem', fontWeight: 700, backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', gap: '0.375rem'
                }}>
                    <Layers style={{ width: 12, height: 12 }} />
                    Layer: {layerOptions.find(l => l.id === activeLayer)?.label}
                </div>
            </div>

            {/* Zone Details Panel */}
            <div style={{ marginBottom: '0.75rem' }}>
                <button onClick={() => setExpandedPanel(!expandedPanel)} style={{
                    width: '100%', background: 'white', border: '1px solid #e2e8f0',
                    borderRadius: expandedPanel ? '1rem 1rem 0 0' : '1rem',
                    padding: '1rem 1.25rem', cursor: 'pointer', display: 'flex',
                    justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s'
                }}>
                    <span style={{ fontWeight: 700, color: '#334155', fontSize: '0.875rem' }}>
                        Zone Details ({zones.length} zones)
                    </span>
                    {expandedPanel ? <ChevronUp style={{ width: 16, height: 16, color: '#94a3b8' }} /> : <ChevronDown style={{ width: 16, height: 16, color: '#94a3b8' }} />}
                </button>
            </div>

            {expandedPanel && (
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {zones.map(zone => {
                        const hc = healthConfig[zone.health];
                        const isSelected = selectedZone?.id === zone.id;
                        return (
                            <div key={zone.id}
                                onClick={() => setSelectedZone(isSelected ? null : zone)}
                                style={{
                                    background: isSelected ? `${hc.bg}` : 'white',
                                    borderRadius: '1rem', padding: '1.25rem',
                                    border: `1px solid ${isSelected ? hc.color : '#e2e8f0'}`,
                                    borderLeft: `4px solid ${zone.color}`,
                                    cursor: 'pointer', transition: 'all 0.2s'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                    <div>
                                        <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9375rem' }}>{zone.name}</div>
                                        <div style={{ fontSize: '0.6875rem', color: '#94a3b8' }}>{zone.area} acres • {zone.crop}</div>
                                    </div>
                                    <span style={{
                                        background: hc.bg, color: hc.color, border: `1px solid ${hc.border}`,
                                        padding: '0.125rem 0.625rem', borderRadius: '0.5rem',
                                        fontSize: '0.625rem', fontWeight: 800
                                    }}>{zone.health}</span>
                                </div>

                                {/* Metrics bar */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                            <span style={{ fontSize: '0.625rem', fontWeight: 600, color: '#64748b' }}>NDVI Index</span>
                                            <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: zone.ndvi >= 0.7 ? '#16a34a' : zone.ndvi >= 0.5 ? '#f59e0b' : '#ef4444' }}>{zone.ndvi}</span>
                                        </div>
                                        <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3, overflow: 'hidden' }}>
                                            <div style={{
                                                height: '100%', borderRadius: 3, transition: 'width 0.5s ease',
                                                width: `${zone.ndvi * 100}%`,
                                                background: zone.ndvi >= 0.7 ? 'linear-gradient(90deg, #22c55e, #16a34a)' : zone.ndvi >= 0.5 ? 'linear-gradient(90deg, #f59e0b, #d97706)' : 'linear-gradient(90deg, #ef4444, #dc2626)'
                                            }} />
                                        </div>
                                    </div>
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                            <span style={{ fontSize: '0.625rem', fontWeight: 600, color: '#64748b' }}>Soil Moisture</span>
                                            <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: zone.soilMoisture >= 60 ? '#3b82f6' : zone.soilMoisture >= 40 ? '#f59e0b' : '#ef4444' }}>{zone.soilMoisture}%</span>
                                        </div>
                                        <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3, overflow: 'hidden' }}>
                                            <div style={{
                                                height: '100%', borderRadius: 3, transition: 'width 0.5s ease',
                                                width: `${zone.soilMoisture}%`,
                                                background: zone.soilMoisture >= 60 ? 'linear-gradient(90deg, #3b82f6, #2563eb)' : zone.soilMoisture >= 40 ? 'linear-gradient(90deg, #f59e0b, #d97706)' : 'linear-gradient(90deg, #ef4444, #dc2626)'
                                            }} />
                                        </div>
                                    </div>
                                </div>

                                {/* Notes & Dosage */}
                                <div style={{
                                    background: hc.bg, borderRadius: '0.5rem', padding: '0.625rem',
                                    border: `1px solid ${hc.border}`, fontSize: '0.75rem', color: '#475569', lineHeight: 1.5
                                }}>
                                    <div>📝 {zone.notes}</div>
                                    {zone.inputDosage && (
                                        <div style={{ marginTop: '0.4rem', paddingTop: '0.4rem', borderTop: `1px dashed ${hc.border}`, fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                            <span style={{ color: '#7c3aed' }}>🎯 VRA Prescribed Input:</span> {zone.inputDosage}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default FieldGISMapper;
