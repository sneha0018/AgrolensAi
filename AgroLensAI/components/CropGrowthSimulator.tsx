import React, { useState, useEffect, useRef } from 'react';
import { Sprout, Calendar, Droplets, Sun, Thermometer, Wind, ChevronRight, Loader2, TrendingUp, AlertTriangle, CheckCircle, Zap, Clock, Leaf, ArrowRight } from 'lucide-react';
import { PageHeader } from './PageHeader';
import { useLanguage } from '../contexts/LanguageContext';

interface GrowthStage {
    name: string;
    dayRange: [number, number];
    color: string;
    gradient: string;
    icon: string;
    description: string;
    keyActivities: string[];
    waterNeeds: string;
    nutrientFocus: string;
    risks: string[];
}

interface CropProfile {
    name: string;
    emoji: string;
    totalDays: number;
    stages: GrowthStage[];
    optimalTemp: string;
    waterPerAcre: string;
    soilType: string;
}

const cropProfiles: Record<string, CropProfile> = {
    'Wheat': {
        name: 'Wheat', emoji: '🌾', totalDays: 130, soilType: 'Alluvial Loam', optimalTemp: '15–25°C', waterPerAcre: '18–22 inches',
        stages: [
            { name: 'Germination', dayRange: [0, 10], color: '#84cc16', gradient: 'linear-gradient(135deg,#84cc16,#65a30d)', icon: '🌱', description: 'Seed absorbs moisture, radicle and coleoptile emerge from the seed coat.', keyActivities: ['Ensure proper seed depth (4–5 cm)', 'Maintain field moisture at field capacity', 'Monitor birds and rodents'], waterNeeds: 'Light irrigation after sowing', nutrientFocus: 'Phosphorus (basal dose)', risks: ['Seed rot if waterlogged', 'Frost damage to young radicles'] },
            { name: 'Seedling', dayRange: [10, 25], color: '#22c55e', gradient: 'linear-gradient(135deg,#22c55e,#16a34a)', icon: '🌿', description: 'First true leaves unfurl, photosynthesis begins. Crown root system starts development.', keyActivities: ['First irrigation at 21 DAS (CRI stage)', 'Hand weeding or pre-emergent herbicide', 'Gap filling if emergence is uneven'], waterNeeds: 'CRI irrigation (most critical)', nutrientFocus: 'Nitrogen (1st split dose)', risks: ['Weed competition', 'Cutworm and termite attack'] },
            { name: 'Tillering', dayRange: [25, 50], color: '#16a34a', gradient: 'linear-gradient(135deg,#16a34a,#15803d)', icon: '🪴', description: 'Multiple shoots (tillers) emerge from the base. Plant density and yield potential are defined here.', keyActivities: ['Apply 2nd irrigation at tillering', 'Top-dress with Urea (nitrogen split)', 'Scout for aphids and yellow rust'], waterNeeds: 'Regular irrigation every 15–20 days', nutrientFocus: 'Nitrogen + micronutrients (Zinc)', risks: ['Lodging if excess nitrogen', 'Yellow rust in humid conditions'] },
            { name: 'Stem Elongation', dayRange: [50, 70], color: '#0ea5e9', gradient: 'linear-gradient(135deg,#0ea5e9,#0284c7)', icon: '📏', description: 'Internodes extend, the plant gains height rapidly. The flag leaf emerges, which contributes 70% of grain fill energy.', keyActivities: ['Third irrigation at jointing', 'Monitor for Karnal Bunt', 'Avoid mechanical damage (no walking through crop)'], waterNeeds: 'Critical irrigation at jointing', nutrientFocus: 'Potassium for stem strength', risks: ['Lodging in windy conditions', 'Brown rust on leaves'] },
            { name: 'Heading & Flowering', dayRange: [70, 90], color: '#f59e0b', gradient: 'linear-gradient(135deg,#f59e0b,#d97706)', icon: '🌸', description: 'Ear head emerges from the boot, anthers shed pollen. This is the most sensitive stage for grain number determination.', keyActivities: ['Fourth irrigation at heading', 'Foliar spray of micronutrients', 'No pesticide spraying during anthesis'], waterNeeds: 'High — maintain adequate moisture', nutrientFocus: 'Boron + Zinc foliar spray', risks: ['Heat stress above 30°C causes sterility', 'Head blight fungal infection'] },
            { name: 'Grain Filling', dayRange: [90, 115], color: '#d97706', gradient: 'linear-gradient(135deg,#d97706,#b45309)', icon: '🫘', description: 'Starch accumulates in the grain. The dough stage transitions from milk → soft dough → hard dough.', keyActivities: ['Fifth irrigation during milking stage', 'Monitor for ear head caterpillar', 'No excess nitrogen at this stage'], waterNeeds: 'Moderate — avoid water stress', nutrientFocus: 'None — rely on stored nutrients', risks: ['Shrivelled grain if water stressed', 'Aphid colonies on ear heads'] },
            { name: 'Harvest Maturity', dayRange: [115, 130], color: '#b45309', gradient: 'linear-gradient(135deg,#b45309,#92400e)', icon: '🚜', description: 'Grain is hard and dry (14% moisture). The entire plant turns golden yellow. No more irrigation needed.', keyActivities: ['Stop irrigation 15 days before harvest', 'Arrange harvesting machinery', 'Prepare storage with fumigation'], waterNeeds: 'None — field should dry', nutrientFocus: 'None', risks: ['Unseasonal rain causes shattering', 'Delayed harvest reduces quality'] },
        ]
    },
    'Rice': {
        name: 'Rice', emoji: '🍚', totalDays: 140, soilType: 'Clayey/Alluvial', optimalTemp: '25–35°C', waterPerAcre: '48–60 inches',
        stages: [
            { name: 'Nursery', dayRange: [0, 25], color: '#22c55e', gradient: 'linear-gradient(135deg,#22c55e,#16a34a)', icon: '🌱', description: 'Seeds germinate in nursery beds. Seedlings grow to 15–20 cm before transplanting.', keyActivities: ['Prepare nursery bed with FYM', 'Seed treatment with carbendazim', 'Maintain thin film of water'], waterNeeds: 'Thin film (2–3 cm)', nutrientFocus: 'Nursery bed nutrition', risks: ['Blast disease in nursery', 'Seedling blight'] },
            { name: 'Transplanting', dayRange: [25, 35], color: '#16a34a', gradient: 'linear-gradient(135deg,#16a34a,#15803d)', icon: '🪴', description: 'Seedlings transplanted to puddled main field at 2–3 per hill.', keyActivities: ['Puddle field before transplanting', 'Plant 2–3 seedlings per hill', 'Apply basal dose of fertilizer'], waterNeeds: 'Standing water 5 cm', nutrientFocus: 'P & K (basal)', risks: ['Transplanting shock', 'Iron toxicity'] },
            { name: 'Vegetative (Tillering)', dayRange: [35, 65], color: '#0ea5e9', gradient: 'linear-gradient(135deg,#0ea5e9,#0284c7)', icon: '🌿', description: 'Rapid tiller production. Plant establishes canopy and root system.', keyActivities: ['First top-dressing of Urea', 'Weed management (manual or herbicide)', 'Maintain 5 cm water level'], waterNeeds: 'Continuous flooding 5 cm', nutrientFocus: 'Nitrogen (split dose #1)', risks: ['BPH (Brown Plant Hopper)', 'Stem borer attack'] },
            { name: 'Panicle Initiation', dayRange: [65, 85], color: '#f59e0b', gradient: 'linear-gradient(135deg,#f59e0b,#d97706)', icon: '🌾', description: 'Panicle primordia form inside the flag leaf sheath. Critical stage for yield.', keyActivities: ['Second top-dressing of Urea', 'Drain field briefly for root aeration', 'Scout for leaf folder and gall midge'], waterNeeds: 'Alternate wetting & drying', nutrientFocus: 'Nitrogen (split dose #2)', risks: ['Blast during humid weather', 'Gall midge'] },
            { name: 'Flowering', dayRange: [85, 100], color: '#ec4899', gradient: 'linear-gradient(135deg,#ec4899,#db2777)', icon: '🌸', description: 'Panicle emerges, florets open for pollination. Most sensitive to temperature stress.', keyActivities: ['Maintain thin film of water', 'No pesticide spraying', 'Monitor for false smut'], waterNeeds: 'Thin standing water', nutrientFocus: 'None', risks: ['Cold stress below 20°C', 'False smut disease'] },
            { name: 'Grain Filling & Maturity', dayRange: [100, 140], color: '#d97706', gradient: 'linear-gradient(135deg,#d97706,#b45309)', icon: '🚜', description: 'Grains fill and mature from milk to hard dough stage. Field is drained before harvest.', keyActivities: ['Drain field 10 days before harvest', 'Monitor grain moisture (20–22%)', 'Arrange combine harvester'], waterNeeds: 'Drain before harvest', nutrientFocus: 'None', risks: ['Shattering if delayed', 'Grain discoloration from rain'] },
        ]
    },
    'Cotton': {
        name: 'Cotton', emoji: '🧶', totalDays: 180, soilType: 'Black Cotton Soil', optimalTemp: '25–35°C', waterPerAcre: '28–32 inches',
        stages: [
            { name: 'Germination', dayRange: [0, 12], color: '#84cc16', gradient: 'linear-gradient(135deg,#84cc16,#65a30d)', icon: '🌱', description: 'Seed cotyledons emerge. Requires warm soil (>18°C).', keyActivities: ['Seed treatment with Thiram', 'Ensure soil temp above 18°C', 'Light irrigation after sowing'], waterNeeds: 'Light pre-sow irrigation', nutrientFocus: 'Phosphorus (basal)', risks: ['Poor emergence in cold soil', 'Damping off disease'] },
            { name: 'Vegetative', dayRange: [12, 50], color: '#22c55e', gradient: 'linear-gradient(135deg,#22c55e,#16a34a)', icon: '🌿', description: 'Rapid leaf and branch development. Monopodial and sympodial branches form.', keyActivities: ['Thinning to optimal plant spacing', 'First nitrogen application', 'Intercultivation for weed control'], waterNeeds: 'Regular furrow irrigation', nutrientFocus: 'Nitrogen (60 kg/acre)', risks: ['Jassid and whitefly infestation', 'Wilt disease'] },
            { name: 'Square Formation', dayRange: [50, 75], color: '#0ea5e9', gradient: 'linear-gradient(135deg,#0ea5e9,#0284c7)', icon: '🕸️', description: 'Flower buds (squares) appear. Plant architecture is set.', keyActivities: ['Second nitrogen application', 'Install pheromone traps for bollworm', 'IPM scouting (10 plants/spot)'], waterNeeds: 'Moderate regular irrigation', nutrientFocus: 'Nitrogen + Potassium', risks: ['American bollworm', 'Spotted bollworm'] },
            { name: 'Flowering & Boll Setting', dayRange: [75, 120], color: '#f59e0b', gradient: 'linear-gradient(135deg,#f59e0b,#d97706)', icon: '🌸', description: 'Creamy white flowers appear, turn pink next day. Bolls begin to form.', keyActivities: ['Third irrigation at peak flowering', 'Foliar spray of KNO₃ (2%)', 'Monitor boll shedding percentage'], waterNeeds: 'High — critical period', nutrientFocus: 'Potassium for boll retention', risks: ['Pink bollworm', 'Boll rot in rain'] },
            { name: 'Boll Development', dayRange: [120, 155], color: '#ec4899', gradient: 'linear-gradient(135deg,#ec4899,#db2777)', icon: '🫧', description: 'Bolls mature, fibre develops inside. Boll weight determines yield.', keyActivities: ['Reduce irrigation frequency', 'Defoliant application if needed', 'Monitor for mealybug'], waterNeeds: 'Reduced — moderate', nutrientFocus: 'None', risks: ['Mealybug clusters', 'Late-season whitefly'] },
            { name: 'Harvest (Picking)', dayRange: [155, 180], color: '#b45309', gradient: 'linear-gradient(135deg,#b45309,#92400e)', icon: '🚜', description: 'Bolls burst open revealing white lint. Multiple pickings (2–3) at 15-day intervals.', keyActivities: ['First picking when 60% bolls open', 'Sun-dry cotton before ginning', 'Destroy crop residue after last picking'], waterNeeds: 'None — field should be dry', nutrientFocus: 'None', risks: ['Lint contamination', 'Price volatility at harvest'] },
        ]
    },
    'Maize': {
        name: 'Maize', emoji: '🌽', totalDays: 110, soilType: 'Well-drained Loam', optimalTemp: '21–30°C', waterPerAcre: '20–24 inches',
        stages: [
            { name: 'Emergence (VE)', dayRange: [0, 10], color: '#84cc16', gradient: 'linear-gradient(135deg,#84cc16,#65a30d)', icon: '🌱', description: 'Coleoptile pushes through the soil surface. Seminal roots support early growth.', keyActivities: ['Ensure seed depth 5–7 cm', 'Apply pre-emergence herbicide', 'Light irrigation if soil is dry'], waterNeeds: 'Irrigation at sowing', nutrientFocus: 'Phosphorus (basal)', risks: ['Cutworm attack', 'Seed rot in wet soil'] },
            { name: 'Early Vegetative (V3–V6)', dayRange: [10, 30], color: '#22c55e', gradient: 'linear-gradient(135deg,#22c55e,#16a34a)', icon: '🌿', description: 'Leaf collar visible. Growing point is below soil surface — very resilient to damage.', keyActivities: ['First nitrogen side-dressing', 'Inter-row cultivation', 'Scout for Fall Armyworm (FAW)'], waterNeeds: 'Regular light irrigation', nutrientFocus: 'Nitrogen (1st split)', risks: ['Fall Armyworm in whorl', 'Nutrient deficiency'] },
            { name: 'Late Vegetative (V8–VT)', dayRange: [30, 55], color: '#16a34a', gradient: 'linear-gradient(135deg,#16a34a,#15803d)', icon: '🪴', description: 'Rapid stem elongation. Tassel begins to form inside the plant. Ear shoots initiate.', keyActivities: ['Second nitrogen side-dressing', 'Maintain soil moisture', 'Install bird scarers'], waterNeeds: 'Increasing demand', nutrientFocus: 'Nitrogen (2nd split) + Zinc', risks: ['Stem borer', 'Leaf blight'] },
            { name: 'Tasseling & Silking (VT–R1)', dayRange: [55, 70], color: '#f59e0b', gradient: 'linear-gradient(135deg,#f59e0b,#d97706)', icon: '🌾', description: 'Tassel sheds pollen, silks emerge for pollination. Most critical water-sensitive stage.', keyActivities: ['Ensure adequate irrigation', 'Never let field dry out', 'Avoid pesticide during pollination'], waterNeeds: 'Maximum — critical stage', nutrientFocus: 'Potassium', risks: ['Drought = barren ears', 'Aphids on tassel'] },
            { name: 'Grain Fill (R2–R5)', dayRange: [70, 95], color: '#d97706', gradient: 'linear-gradient(135deg,#d97706,#b45309)', icon: '🫘', description: 'Kernels fill with starch. Progresses from blister → milk → dough → dent stages.', keyActivities: ['Monitor for ear rot', 'Maintain moderate irrigation', 'Check grain moisture weekly'], waterNeeds: 'Moderate but consistent', nutrientFocus: 'None — stored nutrients', risks: ['Ear rot in humid weather', 'Bird damage'] },
            { name: 'Physiological Maturity (R6)', dayRange: [95, 110], color: '#b45309', gradient: 'linear-gradient(135deg,#b45309,#92400e)', icon: '🚜', description: 'Black layer forms at kernel base indicating maturity. Grain moisture ~30%, allow to field dry.', keyActivities: ['Stop irrigation', 'Let grain field-dry to 14% moisture', 'Harvest with combine or manual'], waterNeeds: 'None', nutrientFocus: 'None', risks: ['Aflatoxin in delayed harvest', 'Stalk lodging'] },
        ]
    },
};

const CropGrowthSimulator: React.FC = () => {
    const { language } = useLanguage();
    const [selectedCrop, setSelectedCrop] = useState<string>('Wheat');
    const [currentDay, setCurrentDay] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [expandedStage, setExpandedStage] = useState<number | null>(null);
    const [playSpeed, setPlaySpeed] = useState(1);
    const timelineRef = useRef<HTMLDivElement>(null);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const crop = cropProfiles[selectedCrop];
    const currentStageIdx = crop.stages.findIndex(s => currentDay >= s.dayRange[0] && currentDay < s.dayRange[1]);
    const activeStage = crop.stages[Math.max(0, currentStageIdx)];
    const progress = (currentDay / crop.totalDays) * 100;

    useEffect(() => {
        if (isPlaying) {
            intervalRef.current = setInterval(() => {
                setCurrentDay(prev => {
                    if (prev >= crop.totalDays) {
                        setIsPlaying(false);
                        return crop.totalDays;
                    }
                    return prev + 1;
                });
            }, 200 / playSpeed);
        }
        return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }, [isPlaying, playSpeed, crop.totalDays]);

    const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!timelineRef.current) return;
        const rect = timelineRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percent = x / rect.width;
        const day = Math.round(percent * crop.totalDays);
        setCurrentDay(Math.max(0, Math.min(crop.totalDays, day)));
        setIsPlaying(false);
    };

    const handleCropChange = (cropName: string) => {
        setSelectedCrop(cropName);
        setCurrentDay(0);
        setIsPlaying(false);
        setExpandedStage(null);
    };

    return (
        <div>
            {/* Header */}
            <PageHeader icon={Sprout} title="Crop Growth Simulator" subtitle="Phenological timeline with agronomic stage insights" />

            {/* Crop Selector */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                {Object.values(cropProfiles).map(c => (
                    <button key={c.name} onClick={() => handleCropChange(c.name)} style={{
                        background: selectedCrop === c.name ? '#0f172a' : 'white',
                        color: selectedCrop === c.name ? 'white' : '#475569',
                        border: `1px solid ${selectedCrop === c.name ? '#0f172a' : '#e2e8f0'}`,
                        borderRadius: '0.75rem', padding: '0.5rem 1rem', cursor: 'pointer',
                        fontWeight: 700, fontSize: '0.8125rem', transition: 'all 0.2s',
                        display: 'flex', alignItems: 'center', gap: '0.375rem'
                    }}>
                        <span>{c.emoji}</span> {c.name}
                    </button>
                ))}
            </div>

            {/* Crop Info Strip */}
            <div style={{
                background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)', borderRadius: '1rem',
                padding: '1rem', marginBottom: '1.25rem', border: '1px solid #bbf7d0',
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.75rem'
            }}>
                {[
                    { icon: Calendar, label: 'Duration', value: `${crop.totalDays} days` },
                    { icon: Thermometer, label: 'Optimal Temp', value: crop.optimalTemp },
                    { icon: Droplets, label: 'Water Needs', value: crop.waterPerAcre },
                    { icon: Leaf, label: 'Soil Type', value: crop.soilType },
                ].map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <item.icon style={{ width: 16, height: 16, color: '#16a34a', flexShrink: 0 }} />
                        <div>
                            <div style={{ fontSize: '0.625rem', color: '#64748b', fontWeight: 600 }}>{item.label}</div>
                            <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#0f172a' }}>{item.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Interactive Timeline */}
            <div style={{
                background: 'white', borderRadius: '1.25rem', padding: '1.5rem',
                border: '1px solid #e2e8f0', marginBottom: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div>
                        <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: '#94a3b8', letterSpacing: '0.05em' }}>GROWTH TIMELINE</span>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.375rem' }}>
                            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>Day {currentDay}</span>
                            <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>/ {crop.totalDays}</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {/* Speed control */}
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                            {[1, 2, 4].map(speed => (
                                <button key={speed} onClick={() => setPlaySpeed(speed)} style={{
                                    width: 28, height: 28, borderRadius: '0.375rem',
                                    background: playSpeed === speed ? '#0f172a' : '#f1f5f9',
                                    color: playSpeed === speed ? 'white' : '#64748b',
                                    border: 'none', cursor: 'pointer', fontSize: '0.625rem', fontWeight: 700
                                }}>{speed}x</button>
                            ))}
                        </div>
                        <button onClick={() => { setIsPlaying(!isPlaying); if (currentDay >= crop.totalDays) setCurrentDay(0); }} style={{
                            background: isPlaying ? '#ef4444' : 'linear-gradient(135deg, #22c55e, #16a34a)',
                            color: 'white', border: 'none', borderRadius: '0.5rem',
                            padding: '0.5rem 1rem', cursor: 'pointer', fontWeight: 700, fontSize: '0.75rem',
                            display: 'flex', alignItems: 'center', gap: '0.375rem',
                            boxShadow: isPlaying ? '0 2px 8px rgba(239,68,68,0.3)' : '0 2px 8px rgba(34,197,94,0.3)'
                        }}>
                            <Zap style={{ width: 14, height: 14 }} /> {isPlaying ? 'Pause' : 'Simulate'}
                        </button>
                        <button onClick={() => { setCurrentDay(0); setIsPlaying(false); }} style={{
                            background: '#f1f5f9', color: '#64748b', border: 'none',
                            borderRadius: '0.5rem', padding: '0.5rem 0.75rem', cursor: 'pointer',
                            fontSize: '0.75rem', fontWeight: 700
                        }}>Reset</button>
                    </div>
                </div>

                {/* Timeline bar */}
                <div
                    ref={timelineRef}
                    onClick={handleTimelineClick}
                    style={{
                        position: 'relative', height: 48, borderRadius: '0.75rem',
                        background: '#f1f5f9', cursor: 'pointer', overflow: 'hidden', marginBottom: '0.75rem'
                    }}
                >
                    {/* Stage segments */}
                    {crop.stages.map((stage, i) => {
                        const left = (stage.dayRange[0] / crop.totalDays) * 100;
                        const width = ((stage.dayRange[1] - stage.dayRange[0]) / crop.totalDays) * 100;
                        const isActive = currentStageIdx === i;
                        return (
                            <div key={i} style={{
                                position: 'absolute', left: `${left}%`, width: `${width}%`,
                                height: '100%', background: isActive ? stage.gradient : `${stage.color}25`,
                                transition: 'background 0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                borderRight: i < crop.stages.length - 1 ? '1px solid rgba(255,255,255,0.5)' : 'none'
                            }}>
                                <span style={{
                                    fontSize: '0.5625rem', fontWeight: 700,
                                    color: isActive ? 'white' : stage.color,
                                    textTransform: 'uppercase', letterSpacing: '0.03em',
                                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                                    padding: '0 4px'
                                }}>{stage.icon} {stage.name}</span>
                            </div>
                        );
                    })}
                    {/* Progress indicator */}
                    <div style={{
                        position: 'absolute', left: `${progress}%`, top: 0, bottom: 0,
                        width: 3, background: '#0f172a', transform: 'translateX(-50%)', zIndex: 5,
                        boxShadow: '0 0 6px rgba(0,0,0,0.3)', transition: isPlaying ? 'none' : 'left 0.15s ease'
                    }} />
                    <div style={{
                        position: 'absolute', left: `${progress}%`, top: -6,
                        width: 14, height: 14, borderRadius: '50%',
                        background: '#0f172a', border: '2px solid white',
                        transform: 'translateX(-50%)', zIndex: 6,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)', transition: isPlaying ? 'none' : 'left 0.15s ease'
                    }} />
                </div>

                {/* Day slider */}
                <input
                    type="range" min={0} max={crop.totalDays} value={currentDay}
                    onChange={e => { setCurrentDay(parseInt(e.target.value)); setIsPlaying(false); }}
                    style={{ width: '100%', accentColor: activeStage?.color || '#22c55e' }}
                />

                {/* Current stage info card */}
                {activeStage && (
                    <div style={{
                        background: `${activeStage.color}08`, borderRadius: '1rem',
                        padding: '1.25rem', border: `1px solid ${activeStage.color}25`, marginTop: '0.75rem'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ fontSize: '1.5rem' }}>{activeStage.icon}</span>
                                <div>
                                    <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.0625rem' }}>
                                        {activeStage.name}
                                    </div>
                                    <div style={{ fontSize: '0.6875rem', color: activeStage.color, fontWeight: 700 }}>
                                        Day {activeStage.dayRange[0]}–{activeStage.dayRange[1]}
                                    </div>
                                </div>
                            </div>
                            <span style={{
                                background: activeStage.gradient, color: 'white',
                                padding: '0.25rem 0.75rem', borderRadius: '1rem',
                                fontSize: '0.6875rem', fontWeight: 800
                            }}>Active Stage</span>
                        </div>
                        <p style={{ fontSize: '0.8125rem', color: '#475569', lineHeight: 1.6, marginBottom: '1rem' }}>
                            {activeStage.description}
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                            <div style={{ background: 'white', borderRadius: '0.75rem', padding: '0.75rem', border: '1px solid #e2e8f0' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '0.375rem' }}>
                                    <Droplets style={{ width: 14, height: 14, color: '#3b82f6' }} />
                                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#334155' }}>Water Needs</span>
                                </div>
                                <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{activeStage.waterNeeds}</p>
                            </div>
                            <div style={{ background: 'white', borderRadius: '0.75rem', padding: '0.75rem', border: '1px solid #e2e8f0' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '0.375rem' }}>
                                    <TrendingUp style={{ width: 14, height: 14, color: '#22c55e' }} />
                                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#334155' }}>Nutrient Focus</span>
                                </div>
                                <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{activeStage.nutrientFocus}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* All Stages Detail Grid */}
            <div style={{ display: 'grid', gap: '0.75rem' }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock style={{ width: 16, height: 16, color: '#64748b' }} /> Complete Growth Roadmap
                </h3>
                {crop.stages.map((stage, i) => {
                    const isActive = currentStageIdx === i;
                    const isPast = currentDay >= stage.dayRange[1];
                    const isExpanded = expandedStage === i;
                    return (
                        <div key={i} onClick={() => setExpandedStage(isExpanded ? null : i)}
                            style={{
                                background: isActive ? `${stage.color}08` : isPast ? '#f8faf8' : 'white',
                                borderRadius: '1rem', border: `1px solid ${isActive ? stage.color : '#e2e8f0'}`,
                                borderLeft: `4px solid ${stage.color}`,
                                cursor: 'pointer', transition: 'all 0.2s', overflow: 'hidden',
                                opacity: isPast ? 0.7 : 1
                            }}
                        >
                            <div style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    {isPast ? (
                                        <CheckCircle style={{ width: 22, height: 22, color: '#22c55e' }} />
                                    ) : (
                                        <span style={{ fontSize: '1.25rem' }}>{stage.icon}</span>
                                    )}
                                    <div>
                                        <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9375rem' }}>
                                            {stage.name}
                                        </div>
                                        <div style={{ fontSize: '0.6875rem', color: '#94a3b8' }}>
                                            Day {stage.dayRange[0]}–{stage.dayRange[1]} ({stage.dayRange[1] - stage.dayRange[0]} days)
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    {isActive && (
                                        <span style={{
                                            background: stage.gradient, color: 'white',
                                            padding: '0.125rem 0.625rem', borderRadius: '1rem',
                                            fontSize: '0.5625rem', fontWeight: 800, letterSpacing: '0.05em'
                                        }}>CURRENT</span>
                                    )}
                                    <ChevronRight style={{
                                        width: 16, height: 16, color: '#94a3b8',
                                        transform: isExpanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s'
                                    }} />
                                </div>
                            </div>
                            {isExpanded && (
                                <div style={{ padding: '0 1.25rem 1.25rem', borderTop: '1px solid #f1f5f9' }}>
                                    <p style={{ fontSize: '0.8125rem', color: '#475569', lineHeight: 1.6, margin: '0.75rem 0' }}>
                                        {stage.description}
                                    </p>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                        <div style={{ background: '#eff6ff', borderRadius: '0.75rem', padding: '0.75rem' }}>
                                            <div style={{ fontSize: '0.625rem', fontWeight: 700, color: '#3b82f6', marginBottom: '0.25rem' }}>💧 WATER</div>
                                            <div style={{ fontSize: '0.75rem', color: '#1e40af' }}>{stage.waterNeeds}</div>
                                        </div>
                                        <div style={{ background: '#f0fdf4', borderRadius: '0.75rem', padding: '0.75rem' }}>
                                            <div style={{ fontSize: '0.625rem', fontWeight: 700, color: '#16a34a', marginBottom: '0.25rem' }}>🧪 NUTRIENTS</div>
                                            <div style={{ fontSize: '0.75rem', color: '#166534' }}>{stage.nutrientFocus}</div>
                                        </div>
                                    </div>
                                    <div style={{ marginBottom: '0.75rem' }}>
                                        <div style={{ fontSize: '0.625rem', fontWeight: 700, color: '#334155', marginBottom: '0.375rem' }}>KEY ACTIVITIES</div>
                                        {stage.keyActivities.map((act, j) => (
                                            <div key={j} style={{ display: 'flex', gap: '0.375rem', padding: '0.25rem 0', alignItems: 'flex-start' }}>
                                                <ArrowRight style={{ width: 12, height: 12, color: stage.color, flexShrink: 0, marginTop: 2 }} />
                                                <span style={{ fontSize: '0.75rem', color: '#475569' }}>{act}</span>
                                            </div>
                                        ))}
                                    </div>
                                    {stage.risks.length > 0 && (
                                        <div>
                                            <div style={{ fontSize: '0.625rem', fontWeight: 700, color: '#ef4444', marginBottom: '0.375rem' }}>⚠ RISKS</div>
                                            {stage.risks.map((risk, j) => (
                                                <div key={j} style={{ display: 'flex', gap: '0.375rem', padding: '0.125rem 0', alignItems: 'flex-start' }}>
                                                    <AlertTriangle style={{ width: 12, height: 12, color: '#f59e0b', flexShrink: 0, marginTop: 2 }} />
                                                    <span style={{ fontSize: '0.75rem', color: '#92400e' }}>{risk}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CropGrowthSimulator;
