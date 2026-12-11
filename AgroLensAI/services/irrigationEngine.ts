import {
  fetchLiveWeather,
  resolvePresentLocation,
  type GpsFix,
  type LiveWeatherNow,
} from './locationService';

export interface IrrigationHour {
  time: string;
  precipMm: number;
  temp: number;
}

export interface IrrigationDayPlan {
  date: string;
  weekday: string;
  et0Mm: number;
  kc: number;
  etcMm: number;
  rainMm: number;
  effectiveRainMm: number;
  irrigateMm: number;
  litresPerAcre: number;
  nKgPerAcre: number;
  pKgPerAcre: number;
  kKgPerAcre: number;
  ureaKg: number;
  dapKg: number;
  mopKg: number;
  wsfGrade?: string;
  wsfKgPerAcre?: number;
  pumpHours: string;
  depletionPct?: number;
  skipIrrigation: boolean;
  delayUrea: boolean;
  note: string;
}

export interface CropStageInfo {
  name: string;
  kc: number;
  das: number;
  gdd: number;
  gddTarget: number;
  progressPct: number;
  nShare: number;
  pShare: number;
  kShare: number;
  rootDepthCm: number;
}

export interface UreaAlert {
  active: boolean;
  severity: 'critical' | 'warning' | 'ok';
  title: string;
  detail: string;
  rainNext48Mm: number;
}

export interface SoilWaterBalance {
  fieldCapacityPct: number;
  wiltingPointPct: number;
  currentMoisturePct: number | null;
  depletionPct: number;
  moistureStatus: 'Saturated (Hold Water)' | 'Optimal (Replenishment Zone)' | 'Stress Warning (Depletion > 50%)' | 'Dry (Immediate Irrigation)';
  rootDepthCm: number;
  tawMm: number;
  rawMm: number;
}

export interface PumpAction {
  systemType: string;
  hoursToday: string;
  operatingWindow: string;
  dripFlushProtocol?: string;
}

export interface DripFertigationInfo {
  isDrip: boolean;
  recommendedWsf: string;
  wsfKgPerAcre: number;
  venturiRatio: string;
  flushingGuide: string;
}

export interface IrrigationEngineResult {
  location: GpsFix;
  current: LiveWeatherNow;
  soilMoistureM3: number | null;
  soilWaterBalance: SoilWaterBalance;
  pumpAction: PumpAction;
  dripFertigation: DripFertigationInfo;
  crop: string;
  acres: number;
  soilType: string;
  irrigationType: string;
  sowingDate: string;
  stage: CropStageInfo;
  soil: {
    source: string;
    ph: string;
    nitrogen: string;
    phosphorus: string;
    potassium: string;
    organicMatter: string;
    soilType: string;
  };
  rainNext48Mm: number;
  ureaAlert: UreaAlert;
  today: IrrigationDayPlan;
  week: IrrigationDayPlan[];
  weekTotals: {
    irrigateMm: number;
    litres: number;
    ureaKg: number;
    dapKg: number;
    mopKg: number;
    wsfKg: number;
  };
  fetchedAt: number;
}

export interface IrrigationInputs {
  crop: string;
  acres: number;
  soilType: string;
  irrigationType: string;
  sowingDate: string;
  locationHint?: string;
}

type CropModel = {
  tBase: number;
  gddMaturity: number;
  seasonDays: number;
  nKgAcre: number;
  pKgAcre: number;
  kKgAcre: number;
  stages: { name: string; gddEnd: number; kc: number; nShare: number; pShare: number; kShare: number; rootDepthCm: number; wsfGrade: string }[];
};

export const CROP_MODELS: Record<string, CropModel> = {
  Wheat: {
    tBase: 5, gddMaturity: 1650, seasonDays: 130, nKgAcre: 50, pKgAcre: 25, kKgAcre: 20,
    stages: [
      { name: 'Germination / CRI', gddEnd: 180, kc: 0.35, nShare: 0.08, pShare: 0.35, kShare: 0.10, rootDepthCm: 30, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Tillering', gddEnd: 480, kc: 0.70, nShare: 0.28, pShare: 0.20, kShare: 0.15, rootDepthCm: 50, wsfGrade: '19-19-19' },
      { name: 'Stem elongation', gddEnd: 820, kc: 1.05, nShare: 0.22, pShare: 0.15, kShare: 0.25, rootDepthCm: 75, wsfGrade: '19-19-19' },
      { name: 'Heading / flowering', gddEnd: 1120, kc: 1.15, nShare: 0.18, pShare: 0.15, kShare: 0.25, rootDepthCm: 90, wsfGrade: '0-52-34 (MKP)' },
      { name: 'Grain filling', gddEnd: 1450, kc: 0.70, nShare: 0.20, pShare: 0.10, kShare: 0.20, rootDepthCm: 90, wsfGrade: '13-0-45 (Potassium Nitrate)' },
      { name: 'Maturity', gddEnd: 1650, kc: 0.30, nShare: 0.04, pShare: 0.05, kShare: 0.05, rootDepthCm: 90, wsfGrade: 'None needed' },
    ],
  },
  Rice: {
    tBase: 10, gddMaturity: 2100, seasonDays: 140, nKgAcre: 48, pKgAcre: 24, kKgAcre: 24,
    stages: [
      { name: 'Nursery', gddEnd: 280, kc: 1.05, nShare: 0.10, pShare: 0.30, kShare: 0.10, rootDepthCm: 20, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Transplanting / tillering', gddEnd: 800, kc: 1.10, nShare: 0.35, pShare: 0.25, kShare: 0.20, rootDepthCm: 35, wsfGrade: '19-19-19' },
      { name: 'Panicle initiation', gddEnd: 1300, kc: 1.20, nShare: 0.30, pShare: 0.20, kShare: 0.30, rootDepthCm: 50, wsfGrade: '19-19-19' },
      { name: 'Flowering', gddEnd: 1650, kc: 1.15, nShare: 0.15, pShare: 0.15, kShare: 0.25, rootDepthCm: 50, wsfGrade: '0-52-34 (MKP)' },
      { name: 'Grain fill / maturity', gddEnd: 2100, kc: 0.90, nShare: 0.10, pShare: 0.10, kShare: 0.15, rootDepthCm: 50, wsfGrade: '13-0-45 (Potassium Nitrate)' },
    ],
  },
  Cotton: {
    tBase: 15.5, gddMaturity: 2200, seasonDays: 180, nKgAcre: 40, pKgAcre: 20, kKgAcre: 20,
    stages: [
      { name: 'Emergence', gddEnd: 220, kc: 0.35, nShare: 0.10, pShare: 0.30, kShare: 0.10, rootDepthCm: 25, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Vegetative', gddEnd: 700, kc: 0.70, nShare: 0.25, pShare: 0.20, kShare: 0.15, rootDepthCm: 60, wsfGrade: '19-19-19' },
      { name: 'Square formation', gddEnd: 1100, kc: 0.95, nShare: 0.25, pShare: 0.20, kShare: 0.25, rootDepthCm: 90, wsfGrade: '19-19-19' },
      { name: 'Flowering / boll set', gddEnd: 1650, kc: 1.15, nShare: 0.25, pShare: 0.20, kShare: 0.30, rootDepthCm: 110, wsfGrade: '0-52-34 (MKP)' },
      { name: 'Boll fill / picking', gddEnd: 2200, kc: 0.70, nShare: 0.15, pShare: 0.10, kShare: 0.20, rootDepthCm: 110, wsfGrade: '13-0-45 (Potassium Nitrate)' },
    ],
  },
  Maize: {
    tBase: 10, gddMaturity: 1550, seasonDays: 110, nKgAcre: 60, pKgAcre: 24, kKgAcre: 24,
    stages: [
      { name: 'Emergence (VE)', gddEnd: 140, kc: 0.30, nShare: 0.08, pShare: 0.30, kShare: 0.10, rootDepthCm: 25, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Vegetative (V3–V8)', gddEnd: 520, kc: 0.80, nShare: 0.30, pShare: 0.25, kShare: 0.20, rootDepthCm: 60, wsfGrade: '19-19-19' },
      { name: 'Tasseling / silking', gddEnd: 900, kc: 1.20, nShare: 0.32, pShare: 0.20, kShare: 0.35, rootDepthCm: 90, wsfGrade: '19-19-19' },
      { name: 'Grain fill', gddEnd: 1300, kc: 0.80, nShare: 0.22, pShare: 0.15, kShare: 0.25, rootDepthCm: 100, wsfGrade: '13-0-45 (Potassium Nitrate)' },
      { name: 'Maturity', gddEnd: 1550, kc: 0.55, nShare: 0.08, pShare: 0.10, kShare: 0.10, rootDepthCm: 100, wsfGrade: 'None needed' },
    ],
  },
  Sugarcane: {
    tBase: 12, gddMaturity: 4000, seasonDays: 330, nKgAcre: 100, pKgAcre: 40, kKgAcre: 50,
    stages: [
      { name: 'Germination', gddEnd: 500, kc: 0.40, nShare: 0.15, pShare: 0.30, kShare: 0.10, rootDepthCm: 35, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Tillering', gddEnd: 1400, kc: 0.80, nShare: 0.30, pShare: 0.25, kShare: 0.20, rootDepthCm: 70, wsfGrade: '19-19-19' },
      { name: 'Grand growth', gddEnd: 2800, kc: 1.25, nShare: 0.35, pShare: 0.25, kShare: 0.40, rootDepthCm: 120, wsfGrade: '19-19-19' },
      { name: 'Ripening', gddEnd: 4000, kc: 0.75, nShare: 0.20, pShare: 0.20, kShare: 0.30, rootDepthCm: 120, wsfGrade: '0-0-50 (SOP)' },
    ],
  },
  Soybean: {
    tBase: 10, gddMaturity: 1400, seasonDays: 110, nKgAcre: 20, pKgAcre: 32, kKgAcre: 20,
    stages: [
      { name: 'Emergence', gddEnd: 160, kc: 0.40, nShare: 0.10, pShare: 0.25, kShare: 0.10, rootDepthCm: 25, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Vegetative', gddEnd: 500, kc: 0.80, nShare: 0.25, pShare: 0.25, kShare: 0.20, rootDepthCm: 50, wsfGrade: '19-19-19' },
      { name: 'Flowering / pod', gddEnd: 950, kc: 1.15, nShare: 0.40, pShare: 0.30, kShare: 0.40, rootDepthCm: 80, wsfGrade: '0-52-34 (MKP)' },
      { name: 'Seed fill / maturity', gddEnd: 1400, kc: 0.70, nShare: 0.25, pShare: 0.20, kShare: 0.30, rootDepthCm: 80, wsfGrade: '13-0-45 (Potassium Nitrate)' },
    ],
  },
  Mustard: {
    tBase: 5, gddMaturity: 1300, seasonDays: 120, nKgAcre: 32, pKgAcre: 16, kKgAcre: 16,
    stages: [
      { name: 'Rosette', gddEnd: 250, kc: 0.35, nShare: 0.20, pShare: 0.30, kShare: 0.15, rootDepthCm: 30, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Stem elongation', gddEnd: 550, kc: 0.80, nShare: 0.30, pShare: 0.25, kShare: 0.25, rootDepthCm: 60, wsfGrade: '19-19-19' },
      { name: 'Flowering', gddEnd: 900, kc: 1.05, nShare: 0.30, pShare: 0.25, kShare: 0.35, rootDepthCm: 80, wsfGrade: '0-52-34 (MKP)' },
      { name: 'Pod fill / maturity', gddEnd: 1300, kc: 0.55, nShare: 0.20, pShare: 0.20, kShare: 0.25, rootDepthCm: 80, wsfGrade: '13-0-45 (Potassium Nitrate)' },
    ],
  },
  Tomato: {
    tBase: 10, gddMaturity: 1600, seasonDays: 120, nKgAcre: 50, pKgAcre: 30, kKgAcre: 50,
    stages: [
      { name: 'Establishment', gddEnd: 220, kc: 0.50, nShare: 0.15, pShare: 0.25, kShare: 0.10, rootDepthCm: 25, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Vegetative', gddEnd: 550, kc: 0.80, nShare: 0.25, pShare: 0.20, kShare: 0.20, rootDepthCm: 50, wsfGrade: '19-19-19' },
      { name: 'Flowering / fruit set', gddEnd: 1000, kc: 1.15, nShare: 0.30, pShare: 0.30, kShare: 0.35, rootDepthCm: 70, wsfGrade: '0-52-34 (MKP)' },
      { name: 'Fruit fill / harvest', gddEnd: 1600, kc: 0.90, nShare: 0.30, pShare: 0.25, kShare: 0.35, rootDepthCm: 70, wsfGrade: '13-0-45 (Potassium Nitrate)' },
    ],
  },
  Onion: {
    tBase: 7, gddMaturity: 1500, seasonDays: 130, nKgAcre: 40, pKgAcre: 20, kKgAcre: 30,
    stages: [
      { name: 'Establishment', gddEnd: 250, kc: 0.50, nShare: 0.15, pShare: 0.30, kShare: 0.10, rootDepthCm: 20, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Bulb initiation', gddEnd: 700, kc: 0.85, nShare: 0.35, pShare: 0.30, kShare: 0.30, rootDepthCm: 35, wsfGrade: '19-19-19' },
      { name: 'Bulb development', gddEnd: 1200, kc: 1.05, nShare: 0.35, pShare: 0.25, kShare: 0.40, rootDepthCm: 45, wsfGrade: '13-0-45 (Potassium Nitrate)' },
      { name: 'Maturity', gddEnd: 1500, kc: 0.65, nShare: 0.15, pShare: 0.15, kShare: 0.20, rootDepthCm: 45, wsfGrade: 'None needed' },
    ],
  },
  Potato: {
    tBase: 7, gddMaturity: 1400, seasonDays: 110, nKgAcre: 60, pKgAcre: 40, kKgAcre: 60,
    stages: [
      { name: 'Emergence', gddEnd: 180, kc: 0.45, nShare: 0.15, pShare: 0.30, kShare: 0.10, rootDepthCm: 20, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Tuber initiation', gddEnd: 520, kc: 0.85, nShare: 0.25, pShare: 0.25, kShare: 0.25, rootDepthCm: 40, wsfGrade: '19-19-19' },
      { name: 'Tuber bulking', gddEnd: 1100, kc: 1.15, nShare: 0.40, pShare: 0.30, kShare: 0.45, rootDepthCm: 60, wsfGrade: '13-0-45 (Potassium Nitrate)' },
      { name: 'Maturity', gddEnd: 1400, kc: 0.70, nShare: 0.20, pShare: 0.15, kShare: 0.20, rootDepthCm: 60, wsfGrade: 'None needed' },
    ],
  },
  Chilli: {
    tBase: 10, gddMaturity: 1800, seasonDays: 150, nKgAcre: 45, pKgAcre: 25, kKgAcre: 35,
    stages: [
      { name: 'Establishment', gddEnd: 250, kc: 0.40, nShare: 0.15, pShare: 0.30, kShare: 0.10, rootDepthCm: 25, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Vegetative', gddEnd: 700, kc: 0.75, nShare: 0.25, pShare: 0.25, kShare: 0.20, rootDepthCm: 50, wsfGrade: '19-19-19' },
      { name: 'Flowering & Fruit set', gddEnd: 1250, kc: 1.10, nShare: 0.35, pShare: 0.25, kShare: 0.35, rootDepthCm: 70, wsfGrade: '0-52-34 (MKP)' },
      { name: 'Fruit bulking / pickings', gddEnd: 1800, kc: 0.85, nShare: 0.25, pShare: 0.20, kShare: 0.35, rootDepthCm: 70, wsfGrade: '13-0-45 (Potassium Nitrate)' },
    ],
  },
  Groundnut: {
    tBase: 10, gddMaturity: 1500, seasonDays: 120, nKgAcre: 15, pKgAcre: 25, kKgAcre: 20,
    stages: [
      { name: 'Emergence', gddEnd: 200, kc: 0.40, nShare: 0.15, pShare: 0.30, kShare: 0.10, rootDepthCm: 25, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Vegetative & Pegging', gddEnd: 650, kc: 0.80, nShare: 0.35, pShare: 0.30, kShare: 0.30, rootDepthCm: 50, wsfGrade: '19-19-19' },
      { name: 'Pod formation', gddEnd: 1100, kc: 1.15, nShare: 0.35, pShare: 0.25, kShare: 0.35, rootDepthCm: 75, wsfGrade: '0-52-34 (MKP)' },
      { name: 'Pod fill & maturity', gddEnd: 1500, kc: 0.60, nShare: 0.15, pShare: 0.15, kShare: 0.25, rootDepthCm: 75, wsfGrade: '0-0-50 (SOP)' },
    ],
  },
  'Chickpea / Gram': {
    tBase: 5, gddMaturity: 1350, seasonDays: 115, nKgAcre: 12, pKgAcre: 24, kKgAcre: 15,
    stages: [
      { name: 'Seedling', gddEnd: 220, kc: 0.35, nShare: 0.15, pShare: 0.30, kShare: 0.15, rootDepthCm: 25, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Branching', gddEnd: 550, kc: 0.70, nShare: 0.35, pShare: 0.30, kShare: 0.25, rootDepthCm: 50, wsfGrade: '19-19-19' },
      { name: 'Flowering & Podding', gddEnd: 1000, kc: 1.05, nShare: 0.35, pShare: 0.25, kShare: 0.35, rootDepthCm: 80, wsfGrade: '0-52-34 (MKP)' },
      { name: 'Pod filling & Maturity', gddEnd: 1350, kc: 0.40, nShare: 0.15, pShare: 0.15, kShare: 0.25, rootDepthCm: 80, wsfGrade: 'None needed' },
    ],
  },
  Banana: {
    tBase: 14, gddMaturity: 3600, seasonDays: 340, nKgAcre: 110, pKgAcre: 30, kKgAcre: 140,
    stages: [
      { name: 'Establishment', gddEnd: 450, kc: 0.50, nShare: 0.15, pShare: 0.30, kShare: 0.10, rootDepthCm: 30, wsfGrade: '12-61-0 (MAP)' },
      { name: 'Rapid Vegetative', gddEnd: 1600, kc: 0.90, nShare: 0.40, pShare: 0.30, kShare: 0.30, rootDepthCm: 60, wsfGrade: '19-19-19' },
      { name: 'Shooting & Bunching', gddEnd: 2600, kc: 1.20, nShare: 0.30, pShare: 0.25, kShare: 0.40, rootDepthCm: 80, wsfGrade: '0-52-34 (MKP)' },
      { name: 'Fruit Development', gddEnd: 3600, kc: 1.05, nShare: 0.15, pShare: 0.15, kShare: 0.20, rootDepthCm: 80, wsfGrade: '13-0-45 (Potassium Nitrate)' },
    ],
  },
};

const SOIL_HYDRAULICS: Record<string, { fc: number; wp: number; awcMmPerM: number }> = {
  'Alluvial Loam': { fc: 0.28, wp: 0.13, awcMmPerM: 150 },
  'Black Cotton Soil': { fc: 0.40, wp: 0.22, awcMmPerM: 180 },
  'Red Laterite': { fc: 0.22, wp: 0.10, awcMmPerM: 120 },
  'Sandy Loam': { fc: 0.18, wp: 0.08, awcMmPerM: 100 },
  'Clayey Soil': { fc: 0.36, wp: 0.20, awcMmPerM: 160 },
  'Saline Soil': { fc: 0.24, wp: 0.12, awcMmPerM: 120 },
};

const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const round1 = (n: number) => Math.round(n * 10) / 10;
const round0 = (n: number) => Math.round(n);

const nutrientFactor = (level: string | undefined) => {
  const v = String(level || '').toLowerCase();
  if (v.includes('very low') || v.includes('deficient')) return 1.35;
  if (v.includes('low')) return 1.2;
  if (v.includes('high') || v.includes('excess')) return 0.55;
  return 1;
};

const resolveSoilHydraulics = (soilType: string) => {
  const clean = soilType.trim();
  for (const [key, val] of Object.entries(SOIL_HYDRAULICS)) {
    if (clean.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(clean.toLowerCase())) {
      return val;
    }
  }
  return SOIL_HYDRAULICS['Alluvial Loam'];
};

const irrigationEfficiency = (type: string) => {
  const v = type.toLowerCase();
  if (v.includes('drip')) return 0.90;
  if (v.includes('sprinkler')) return 0.75;
  if (v.includes('rain')) return 1.0;
  return 0.60;
};

const effectiveRain = (rainMm: number) => {
  if (rainMm <= 0) return 0;
  if (rainMm < 5) return rainMm * 0.5;
  return Math.min(rainMm * 0.8, rainMm - 2);
};

const formatPumpTime = (hoursDecimal: number): string => {
  if (hoursDecimal <= 0) return '0h 00m';
  const totalMinutes = Math.round(hoursDecimal * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
};

const resolveCropModel = (crop: string): CropModel => {
  const match = Object.keys(CROP_MODELS).find(
    (k) => k.toLowerCase() === crop.toLowerCase() || crop.toLowerCase().includes(k.toLowerCase())
  );
  return match ? CROP_MODELS[match] : CROP_MODELS.Wheat;
};

const stageFromGdd = (model: CropModel, gdd: number): CropStageInfo => {
  const capped = Math.max(0, Math.min(gdd, model.gddMaturity));
  for (const stage of model.stages) {
    if (capped <= stage.gddEnd) {
      return {
        name: stage.name,
        kc: stage.kc,
        das: 0,
        gdd: round1(gdd),
        gddTarget: model.gddMaturity,
        progressPct: round1((capped / model.gddMaturity) * 100),
        nShare: stage.nShare,
        pShare: stage.pShare,
        kShare: stage.kShare,
        rootDepthCm: stage.rootDepthCm,
      };
    }
  }
  const last = model.stages[model.stages.length - 1];
  return {
    name: last.name,
    kc: last.kc,
    das: 0,
    gdd: round1(gdd),
    gddTarget: model.gddMaturity,
    progressPct: 100,
    nShare: last.nShare,
    pShare: last.pShare,
    kShare: last.kShare,
    rootDepthCm: last.rootDepthCm,
  };
};

const dailyGdd = (tmax: number, tmin: number, tBase: number) =>
  Math.max(0, (tmax + tmin) / 2 - tBase);

const fetchArchiveGdd = async (lat: number, lon: number, sowing: string, tBase: number): Promise<number> => {
  const start = new Date(`${sowing}T00:00:00`);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (Number.isNaN(start.getTime()) || start > yesterday) return 0;
  const spanMs = yesterday.getTime() - start.getTime();
  const startUse = spanMs > 400 * 86400000 ? new Date(yesterday.getTime() - 400 * 86400000) : start;
  const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${isoDate(startUse)}&end_date=${isoDate(yesterday)}&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) return 0;
  const data = await res.json();
  const max = data?.daily?.temperature_2m_max || [];
  const min = data?.daily?.temperature_2m_min || [];
  let gdd = 0;
  for (let i = 0; i < max.length; i++) {
    gdd += dailyGdd(Number(max[i] || 0), Number(min[i] || 0), tBase);
  }
  return gdd;
};

const fetchIrrigationClimate = async (lat: number, lon: number) => {
  const build = (withSoil: boolean) => {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      current: withSoil
        ? 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation,cloud_cover,et0_fao_evapotranspiration,soil_moisture_3_to_9cm'
        : 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation,cloud_cover,et0_fao_evapotranspiration',
      hourly: 'precipitation,temperature_2m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,relative_humidity_2m_mean,precipitation_sum,et0_fao_evapotranspiration,precipitation_probability_max',
      timezone: 'auto',
      forecast_days: '7',
      wind_speed_unit: 'kmh',
    });
    return `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  };
  let res = await fetch(build(true));
  if (!res.ok) res = await fetch(build(false));
  if (!res.ok) throw new Error('Live irrigation climate feed is unavailable.');
  return res.json();
};

const resolveLocation = async (hint?: string): Promise<GpsFix> => {
  const clean = `${hint || ''}`.trim();
  const place = !clean || /^punjab,?\s*india$/i.test(clean) ? undefined : clean;
  return resolvePresentLocation(place);
};

const readSoilSnapshot = (fallbackType: string) => {
  let saved: { at: number; payload: any } | null = null;
  try {
    const raw = localStorage.getItem('agrolens_last_soil');
    saved = raw ? JSON.parse(raw) : null;
  } catch { /* ignore */ }
  const d = saved?.payload;
  if (!d) {
    return {
      source: 'Default baseline NPK — run Soil Analysis for exact card integration',
      ph: '6.8 (Neutral)',
      nitrogen: 'Medium',
      phosphorus: 'Medium',
      potassium: 'Medium',
      organicMatter: '0.55%',
      soilType: fallbackType,
    };
  }
  return {
    source: `Soil Health Card from ${new Date(saved.at).toLocaleDateString('en-IN')}`,
    ph: String(d.ph ?? '6.8'),
    nitrogen: String(d.nitrogen || 'Medium'),
    phosphorus: String(d.phosphorus || 'Medium'),
    potassium: String(d.potassium || 'Medium'),
    organicMatter: String(d.organicMatter || '0.55%'),
    soilType: String(d.soilType || fallbackType),
  };
};

export const defaultIrrigationInputs = (): IrrigationInputs => {
  let profile: any = {};
  try { profile = JSON.parse(localStorage.getItem('agrolens_farmer_profile') || '{}'); } catch { /* ignore */ }
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem('agrolens_irrigation_inputs') || 'null'); } catch { return null; }
  })();
  const sowing = saved?.sowingDate || isoDate(new Date(Date.now() - 35 * 86400000));
  return {
    crop: saved?.crop || profile.primaryCrops?.[0] || 'Wheat',
    acres: Number(saved?.acres || profile.acres || 5) || 5,
    soilType: saved?.soilType || profile.soilType || 'Alluvial Loam',
    irrigationType: saved?.irrigationType || profile.irrigationType || 'Drip',
    sowingDate: sowing,
    locationHint: profile.location,
  };
};

export const persistIrrigationInputs = (inputs: IrrigationInputs) => {
  try { localStorage.setItem('agrolens_irrigation_inputs', JSON.stringify(inputs)); } catch { /* ignore */ }
};

export const runIrrigationEngine = async (inputs: IrrigationInputs): Promise<IrrigationEngineResult> => {
  persistIrrigationInputs(inputs);
  const location = await resolveLocation(inputs.locationHint);
  const climate = await fetchIrrigationClimate(location.lat, location.lon);
  const weather = await fetchLiveWeather(location.lat, location.lon);

  const model = resolveCropModel(inputs.crop);
  const sowing = new Date(`${inputs.sowingDate}T00:00:00`);
  const das = Math.max(0, Math.round((Date.now() - sowing.getTime()) / 86400000));
  let gdd = 0;
  try {
    gdd = await fetchArchiveGdd(location.lat, location.lon, inputs.sowingDate, model.tBase);
  } catch { /* forecast fallback */ }
  if (gdd === 0 && das > 0) {
    gdd = das * dailyGdd(weather.current.temp + 3, weather.current.temp - 5, model.tBase);
  }
  const stage = stageFromGdd(model, gdd);
  stage.das = das;

  const hourlyTimes: string[] = climate.hourly?.time || [];
  const hourlyPrecip: number[] = climate.hourly?.precipitation || [];
  const now = Date.now();
  let rainNext48Mm = 0;
  hourlyTimes.forEach((t, i) => {
    const ts = new Date(t).getTime();
    if (ts >= now && ts <= now + 48 * 3600000) {
      rainNext48Mm += Number(hourlyPrecip[i] || 0);
    }
  });
  if (rainNext48Mm === 0) {
    rainNext48Mm = Number(climate.daily?.precipitation_sum?.[0] || 0) + Number(climate.daily?.precipitation_sum?.[1] || 0);
  }
  rainNext48Mm = round1(rainNext48Mm);

  const soil = readSoilSnapshot(inputs.soilType);
  const nF = nutrientFactor(soil.nitrogen);
  const pF = nutrientFactor(soil.phosphorus);
  const kF = nutrientFactor(soil.potassium);
  const hydraulics = resolveSoilHydraulics(soil.soilType || inputs.soilType);
  const rootDepthM = (stage.rootDepthCm || 50) / 100;
  const tawMm = round1(hydraulics.awcMmPerM * rootDepthM);
  const rawMm = round1(tawMm * 0.50); // Management Allowed Depletion (MAD) p = 0.50
  const eff = irrigationEfficiency(inputs.irrigationType);
  const isDrip = inputs.irrigationType.toLowerCase().includes('drip');
  const isSprinkler = inputs.irrigationType.toLowerCase().includes('sprinkler');
  const rainfed = inputs.irrigationType.toLowerCase().includes('rain');

  // Evaluate Live Satellite / Reanalysis Soil Moisture
  const rawSm = climate.current?.soil_moisture_3_to_9cm ?? null;
  const soilMoistureM3 = rawSm == null ? null : round1(Number(rawSm));
  let depletionPct = 35; // default moderate depletion
  let isSoilSaturated = false;

  if (soilMoistureM3 != null) {
    const smFrac = soilMoistureM3;
    if (smFrac >= hydraulics.fc) {
      isSoilSaturated = true;
      depletionPct = 0;
    } else if (smFrac <= hydraulics.wp) {
      depletionPct = 100;
    } else {
      depletionPct = round0(((hydraulics.fc - smFrac) / (hydraulics.fc - hydraulics.wp)) * 100);
      depletionPct = Math.max(0, Math.min(100, depletionPct));
    }
  }

  const delayUrea = rainNext48Mm >= 15;
  const skipIrrig = rainNext48Mm >= 20 || rainfed || isSoilSaturated;
  const cutIrrig = (rainNext48Mm >= 8 && rainNext48Mm < 20) || (depletionPct < 25 && !isSoilSaturated);

  // Active WSF Recipe based on phenological stage
  const currentStageModel = model.stages.find((s) => s.name === stage.name) || model.stages[0];
  const activeWsf = currentStageModel.wsfGrade || '19-19-19';

  const days: string[] = climate.daily?.time || [];
  const week: IrrigationDayPlan[] = days.map((date, i) => {
    const et0 = Number(climate.daily.et0_fao_evapotranspiration?.[i] ?? 4);
    const rain = Number(climate.daily.precipitation_sum?.[i] || 0);
    const pe = effectiveRain(rain);
    const etc = et0 * stage.kc;
    let irrigateMm = Math.max(0, etc - pe);

    if (i === 0 && skipIrrig) irrigateMm = 0;
    else if (i === 0 && cutIrrig) irrigateMm *= 0.40;
    else if (i > 0 && rain >= 20) irrigateMm = 0;

    irrigateMm = rainfed ? 0 : irrigateMm / eff;
    irrigateMm = Math.min(irrigateMm, rawMm * 1.25);
    const litresPerAcre = irrigateMm * 4046.86;

    // Commercial Nutrient Budget
    const nKg = (model.nKgAcre * stage.nShare * nF) / Math.max(10, model.seasonDays * 0.22);
    const pKg = (model.pKgAcre * stage.pShare * pF) / Math.max(10, model.seasonDays * 0.22);
    const kKg = (model.kKgAcre * stage.kShare * kF) / Math.max(10, model.seasonDays * 0.22);

    const applyN = i === 0 && delayUrea ? 0 : nKg;
    const ureaKg = applyN / 0.46;
    const dapKg = pKg / 0.46;
    const mopKg = kKg / 0.60;
    const wsfKg = isDrip ? (nKg + pKg + kKg) * 1.15 : 0;

    // Pump Operating Hours
    let pumpHoursDec = 0;
    if (irrigateMm > 0) {
      if (isDrip) {
        pumpHoursDec = irrigateMm / 4.16; // ~4.16 mm/hr for 2 LPH inline drippers
      } else if (isSprinkler) {
        pumpHoursDec = irrigateMm / 8.0; // ~8.0 mm/hr
      } else {
        pumpHoursDec = (litresPerAcre * inputs.acres) / 30000; // 5 HP tubewell ~30,000 L/hr
      }
    }
    const pumpHoursStr = formatPumpTime(pumpHoursDec);

    const thisDelay = i === 0 && delayUrea;
    const thisSkip = i === 0 ? skipIrrig : rain >= 20;

    let note = 'Normal scheduled irrigation.';
    if (isSoilSaturated && i === 0) note = 'Hold irrigation — soil moisture is at Field Capacity.';
    else if (thisDelay) note = 'Delay urea — 48h rain will cause root leaching.';
    else if (thisSkip) note = 'Skip irrigation — precipitation covers crop demand.';
    else if (i === 0 && cutIrrig) note = 'Cut irrigation by 60% — rain in 48h window.';
    else if (stage.name.toLowerCase().includes('maturity')) note = 'Taper water & N; allow field dry-down toward harvest.';

    const weekday = new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'short' });
    return {
      date,
      weekday,
      et0Mm: round1(et0),
      kc: round1(stage.kc),
      etcMm: round1(etc),
      rainMm: round1(rain),
      effectiveRainMm: round1(pe),
      irrigateMm: round1(irrigateMm),
      litresPerAcre: round0(litresPerAcre),
      nKgPerAcre: round1(applyN),
      pKgPerAcre: round1(pKg),
      kKgPerAcre: round1(kKg),
      ureaKg: round1(ureaKg),
      dapKg: round1(dapKg),
      mopKg: round1(mopKg),
      wsfGrade: activeWsf,
      wsfKgPerAcre: round1(wsfKg),
      pumpHours: pumpHoursStr,
      depletionPct: i === 0 ? depletionPct : undefined,
      skipIrrigation: thisSkip,
      delayUrea: thisDelay,
      note,
    };
  });

  const today = week[0];

  const ureaAlert: UreaAlert = delayUrea
    ? {
        active: true,
        severity: rainNext48Mm >= 40 ? 'critical' : 'warning',
        title: 'Delay Urea Application (Runoff Alert)',
        detail: `${rainNext48Mm} mm rainfall is forecast in the next 48 hours at ${location.label}. Applying nitrogen now will leach nitrate beyond the crop root zone and pollute water tables. Hold nitrogen fertilizer until 24 hours after rain ceases.`,
        rainNext48Mm,
      }
    : rainNext48Mm >= 8
      ? {
          active: true,
          severity: 'warning',
          title: 'Rain in 48-Hour Window',
          detail: `${rainNext48Mm} mm rainfall forecast. Irrigation application is throttled to prevent waterlogging.`,
          rainNext48Mm,
        }
      : {
          active: false,
          severity: 'ok',
          title: 'Nitrogen & Irrigation Window Open',
          detail: `Next 48h rainfall is low (${rainNext48Mm} mm). Water and fertilizer application can proceed as scheduled.`,
          rainNext48Mm,
        };

  const weekTotals = week.reduce(
    (acc, d) => ({
      irrigateMm: acc.irrigateMm + d.irrigateMm,
      litres: acc.litres + d.litresPerAcre * inputs.acres,
      ureaKg: acc.ureaKg + d.ureaKg * inputs.acres,
      dapKg: acc.dapKg + d.dapKg * inputs.acres,
      mopKg: acc.mopKg + d.mopKg * inputs.acres,
      wsfKg: acc.wsfKg + (d.wsfKgPerAcre || 0) * inputs.acres,
    }),
    { irrigateMm: 0, litres: 0, ureaKg: 0, dapKg: 0, mopKg: 0, wsfKg: 0 }
  );

  const soilWaterBalance: SoilWaterBalance = {
    fieldCapacityPct: round0(hydraulics.fc * 100),
    wiltingPointPct: round0(hydraulics.wp * 100),
    currentMoisturePct: soilMoistureM3 == null ? null : round0(soilMoistureM3 * 100),
    depletionPct,
    moistureStatus: isSoilSaturated
      ? 'Saturated (Hold Water)'
      : depletionPct > 50
        ? 'Stress Warning (Depletion > 50%)'
        : depletionPct > 80
          ? 'Dry (Immediate Irrigation)'
          : 'Optimal (Replenishment Zone)',
    rootDepthCm: stage.rootDepthCm,
    tawMm,
    rawMm,
  };

  const pumpAction: PumpAction = {
    systemType: inputs.irrigationType,
    hoursToday: today.pumpHours,
    operatingWindow: 'Early Morning (6:00 AM – 9:00 AM) or Late Afternoon (after 4:30 PM) to avoid solar evaporation.',
    dripFlushProtocol: isDrip
      ? 'Follow the 20-60-20 rule: 20% initial pressurization with clean water, 60% Venturi fertigation injection, 20% final flush with clean water to prevent dripper salt clogging.'
      : undefined,
  };

  const dripFertigation: DripFertigationInfo = {
    isDrip,
    recommendedWsf: activeWsf,
    wsfKgPerAcre: today.wsfKgPerAcre || 0,
    venturiRatio: '1.2 to 1.5 grams/Litre (keep injection EC below 1.8 dS/m)',
    flushingGuide: 'Flush sub-mains and lateral flush valves once every 14 days with 0.1% technical acid if hard water precipitates calcium.',
  };

  return {
    location,
    current: weather.current,
    soilMoistureM3,
    soilWaterBalance,
    pumpAction,
    dripFertigation,
    crop: inputs.crop,
    acres: inputs.acres,
    soilType: soil.soilType || inputs.soilType,
    irrigationType: inputs.irrigationType,
    sowingDate: inputs.sowingDate,
    stage,
    soil,
    rainNext48Mm,
    ureaAlert,
    today,
    week,
    weekTotals: {
      irrigateMm: round1(weekTotals.irrigateMm),
      litres: round0(weekTotals.litres),
      ureaKg: round1(weekTotals.ureaKg),
      dapKg: round1(weekTotals.dapKg),
      mopKg: round1(weekTotals.mopKg),
      wsfKg: round1(weekTotals.wsfKg),
    },
    fetchedAt: Date.now(),
  };
};

export const irrigationReport = (result: IrrigationEngineResult, aiNotes?: string[]) => ({
  meta: {
    Feature: 'Irrigation & Fertigation Engine (FAO-56 Protocol)',
    Location: result.location.label,
    Crop: result.crop,
    Stage: result.stage.name,
    GDD: `${result.stage.gdd} / ${result.stage.gddTarget} Target`,
    'Rain 48h (mm)': `${result.rainNext48Mm} mm`,
    'Pump Run Today': result.today.pumpHours,
    'Root Depletion': `${result.soilWaterBalance.depletionPct}% (${result.soilWaterBalance.moistureStatus})`,
  },
  sections: [
    { heading: 'Urea & Runoff Protection Alert', body: result.ureaAlert.detail },
    {
      heading: 'Daily Water Budget (FAO-56 Penman-Monteith)',
      body: [
        `Reference Evapotranspiration (ET0): ${result.today.et0Mm} mm/day · Crop Coefficient (Kc): ${result.today.kc}`,
        `Crop Water Requirement (ETc): ${result.today.etcMm} mm/day`,
        `Effective Rainfall (Pe): ${result.today.effectiveRainMm} mm (Total Rain: ${result.today.rainMm} mm)`,
        `Net Irrigation Requirement: ${result.today.irrigateMm} mm = ${result.today.litresPerAcre.toLocaleString('en-IN')} Litres/acre`,
        `Total Plot Volume: ${(result.today.litresPerAcre * result.acres).toLocaleString('en-IN')} Litres for ${result.acres} acres`,
        `Pump Run-Time: ${result.today.pumpHours} (${result.pumpAction.operatingWindow})`,
      ],
    },
    {
      heading: result.dripFertigation.isDrip ? 'Drip Fertigation Recipe (Water-Soluble WSF)' : 'Soil Fertigation Application (kg/acre)',
      body: result.dripFertigation.isDrip
        ? [
            `Recommended WSF Grade: ${result.dripFertigation.recommendedWsf}`,
            `Application Rate: ${result.dripFertigation.wsfKgPerAcre} kg/acre today`,
            `Venturi Suction Concentration: ${result.dripFertigation.venturiRatio}`,
            `3-Phase Injection Protocol: ${result.pumpAction.dripFlushProtocol || '20% clean water -> 60% injection -> 20% clean water flush'}`,
          ]
        : [
            `Neem Coated Urea: ${result.today.ureaKg} kg/acre · DAP: ${result.today.dapKg} kg/acre · MOP: ${result.today.mopKg} kg/acre`,
            `Elemental Nutrients: N ${result.today.nKgPerAcre} kg · P ${result.today.pKgPerAcre} kg · K ${result.today.kKgPerAcre} kg/acre`,
            result.today.delayUrea ? 'Urea application delayed due to 48h rain runoff risk.' : 'Nitrogen application window is clear.',
          ],
    },
    {
      heading: 'Soil Moisture & Root Zone Water Balance',
      body: [
        `Soil Classification: ${result.soilType} (AWC: ${result.soilWaterBalance.tawMm} mm, RAW: ${result.soilWaterBalance.rawMm} mm)`,
        `Effective Root Depth: ${result.soilWaterBalance.rootDepthCm} cm`,
        `Soil Moisture Status: ${result.soilWaterBalance.moistureStatus} (Field Capacity: ${result.soilWaterBalance.fieldCapacityPct}%, Current Depletion: ${result.soilWaterBalance.depletionPct}%)`,
      ],
    },
    {
      heading: '7-Day Irrigation & Nutrition Schedule',
      body: result.week.map(
        (d) => `${d.weekday} (${d.date}): Irrigate ${d.irrigateMm} mm (${d.pumpHours}) · N-P-K: ${d.ureaKg}kg Urea, ${d.dapKg}kg DAP, ${d.mopKg}kg MOP — ${d.note}`
      ),
    },
    {
      heading: 'Agronomic Field Sequence',
      body: aiNotes?.length ? aiNotes : ['Follow FAO-56 Penman-Monteith daily water replenishment schedule.'],
    },
  ],
});
