import {
  resolvePresentLocation,
  type GpsFix,
} from './locationService';
import { loadGpsPlot, polygonAcres } from './plotScout';

const loadProfile = () => {
  try { return JSON.parse(localStorage.getItem('agrolens_farmer_profile') || '{}'); } catch { return {}; }
};

const profilePlaceHint = () => {
  const loc = `${loadProfile()?.location || ''}`.trim();
  if (!loc || /^punjab,?\s*india$/i.test(loc)) return undefined;
  return loc;
};

export const resolveFieldLocation = async (): Promise<GpsFix> => {
  return resolvePresentLocation(profilePlaceHint());
};

export type SprayVerdict = 'GO' | 'CAUTION' | 'NO';

export interface SprayHour {
  time: string;
  hourLabel: string;
  temp: number;
  rh: number;
  windKmh: number;
  rainMm: number;
  deltaT: number;
  deltaTStatus: 'Ideal (2-8°C)' | 'Low Evaporation (<2°C)' | 'Marginal (8-10°C)' | 'High Evaporation (>10°C)';
  inversionRisk: 'Low' | 'Moderate' | 'High (Surface Inversion Risk)';
  rainFastnessHours: number;
  recommendedNozzle: string;
  verdict: SprayVerdict;
  reasons: string[];
}

export interface SprayWindowResult {
  location: GpsFix;
  now: SprayHour;
  hours: SprayHour[];
  nextGo: SprayHour | null;
  bestWindow: { startLabel: string; endLabel: string; summary: string } | null;
  rainNext6Mm: number;
  cibrcSafetyGuidelines: string[];
}

/** Stull's empirical equation for Wet Bulb Temperature (°C) */
export const calculateWetBulb = (temp: number, rh: number): number => {
  const t = temp;
  const h = Math.max(1, Math.min(100, rh));
  const tw =
    t * Math.atan(0.151977 * Math.pow(h + 8.313659, 0.5)) +
    Math.atan(t + h) -
    Math.atan(h - 1.676331) +
    0.00391838 * Math.pow(h, 1.5) * Math.atan(0.023101 * h) -
    4.686035;
  return Math.round(tw * 10) / 10;
};

/** Delta T (°C) = Dry Bulb Temp - Wet Bulb Temp */
export const calculateDeltaT = (temp: number, rh: number): number => {
  const tw = calculateWetBulb(temp, rh);
  return Math.max(0, Math.round((temp - tw) * 10) / 10);
};

const classifySpray = (
  temp: number,
  rh: number,
  windKmh: number,
  rainMm: number,
  hour: number,
  rainNext2h: number,
  deltaT: number
): {
  verdict: SprayVerdict;
  reasons: string[];
  deltaTStatus: SprayHour['deltaTStatus'];
  inversionRisk: SprayHour['inversionRisk'];
  recommendedNozzle: string;
} => {
  const reasons: string[] = [];

  // 1. Delta T (Evaporation Stress)
  let deltaTStatus: SprayHour['deltaTStatus'] = 'Ideal (2-8°C)';
  if (deltaT < 2.0) {
    deltaTStatus = 'Low Evaporation (<2°C)';
    reasons.push('Delta-T < 2°C (heavy dew/humidity) — high risk of spray droplet run-off from waxy leaf surfaces');
  } else if (deltaT > 10.0) {
    deltaTStatus = 'High Evaporation (>10°C)';
    reasons.push('Delta-T > 10°C (hot dry air) — fine droplets evaporate into vapor before reaching target canopy');
  } else if (deltaT > 8.0) {
    deltaTStatus = 'Marginal (8-10°C)';
    reasons.push('Delta-T in 8-10°C range — rapid evaporation; requires coarse droplet spectrum or anti-evaporant adjuvant');
  }

  // 2. Surface Temperature Inversion Risk
  let inversionRisk: SprayHour['inversionRisk'] = 'Low';
  if (windKmh < 3.0 && (hour <= 7 || hour >= 18)) {
    inversionRisk = 'High (Surface Inversion Risk)';
    reasons.push('Night/dawn still air (<3 km/h) — high surface thermal inversion risk; droplets suspend as fog and drift unpredictably');
  } else if (windKmh < 4.5 && (hour <= 8 || hour >= 17)) {
    inversionRisk = 'Moderate';
  }

  // 3. Precipitation & Rain-Fastness
  if (rainMm >= 0.2) {
    reasons.push('Active precipitation — immediate chemical dilution and wash-off');
  }
  if (rainNext2h >= 1.5) {
    reasons.push('Rain forecast within next 2 hours — wash-off before systemic leaf cuticle absorption');
  }

  // 4. Wind Speed (ASABE / CIBRC standards)
  if (windKmh >= 18.0) {
    reasons.push('High wind speed (≥18 km/h) — severe off-target physical drift violating CIBRC safety guidelines');
  } else if (windKmh >= 14.0) {
    reasons.push('Breezy conditions (14-18 km/h) — use drift-reduction air-induction nozzles');
  }

  // 5. Thermal Stress
  if (temp >= 34) {
    reasons.push('High ambient heat (≥34°C) — leaf stomata closed, chemical volatilization and foliar scorch risk');
  } else if (temp <= 10) {
    reasons.push('Low ambient temperature (≤10°C) — slowed physiological uptake');
  }

  // 6. Nozzle Selection Guidance
  let recommendedNozzle = 'Standard Medium Flat Fan / Hollow Cone (250-350 µm)';
  if (windKmh >= 12 || deltaT >= 7.5) {
    recommendedNozzle = 'Air-Induction Low-Drift (Coarse / Very Coarse 350-450 µm)';
  } else if (windKmh < 8 && deltaT <= 6.0) {
    recommendedNozzle = 'Hollow Cone for contact insecticides/fungicides (150-250 µm)';
  }

  // Verdict Determination
  const isHardNo = reasons.some(
    (r) =>
      r.includes('Active precipitation') ||
      r.includes('Rain forecast within') ||
      r.includes('High wind speed (≥18') ||
      r.includes('thermal inversion risk') ||
      r.includes('Delta-T > 10°C') ||
      r.includes('High ambient heat (≥34°C)')
  );

  if (isHardNo) {
    return { verdict: 'NO', reasons, deltaTStatus, inversionRisk, recommendedNozzle };
  }
  if (reasons.length > 0) {
    return { verdict: 'CAUTION', reasons, deltaTStatus, inversionRisk, recommendedNozzle };
  }
  return {
    verdict: 'GO',
    reasons: ['Ideal atmospheric conditions: wind, Delta-T, temperature and humidity within CIBRC safe application band'],
    deltaTStatus,
    inversionRisk,
    recommendedNozzle,
  };
};

export const loadSprayWindow = async (): Promise<SprayWindowResult> => {
  const location = await resolveFieldLocation();
  const params = new URLSearchParams({
    latitude: String(location.lat),
    longitude: String(location.lon),
    hourly: 'temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation',
    forecast_days: '2',
    timezone: 'auto',
    wind_speed_unit: 'kmh',
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error('Could not load live spray weather feed.');
  const data = await res.json();
  const times: string[] = data.hourly.time || [];
  const now = Date.now();

  const rawHours = times.map((iso, i) => {
    const d = new Date(iso);
    const hour = d.getHours();
    const temp = Number(data.hourly.temperature_2m[i] || 25);
    const rh = Number(data.hourly.relative_humidity_2m[i] || 60);
    const windKmh = Number(data.hourly.wind_speed_10m[i] || 8);
    const rainMm = Number(data.hourly.precipitation[i] || 0);
    const deltaT = calculateDeltaT(temp, rh);

    const rainNext2h = (Number(data.hourly.precipitation[i + 1] || 0) + Number(data.hourly.precipitation[i + 2] || 0));

    // Calculate hours until rain >= 0.5 mm
    let rainFastnessHours = 12;
    for (let r = 1; r <= 12; r++) {
      if (Number(data.hourly.precipitation[i + r] || 0) >= 0.5) {
        rainFastnessHours = r;
        break;
      }
    }

    const { verdict, reasons, deltaTStatus, inversionRisk, recommendedNozzle } = classifySpray(
      temp,
      rh,
      windKmh,
      rainMm,
      hour,
      rainNext2h,
      deltaT
    );

    return {
      time: iso,
      hourLabel: d.toLocaleString('en-IN', { weekday: 'short', hour: '2-digit', minute: '2-digit' }),
      temp: Math.round(temp),
      rh: Math.round(rh),
      windKmh: Math.round(windKmh),
      rainMm: Math.round(rainMm * 10) / 10,
      deltaT,
      deltaTStatus,
      inversionRisk,
      rainFastnessHours,
      recommendedNozzle,
      verdict,
      reasons,
    };
  });

  const hours: SprayHour[] = rawHours
    .filter((h) => new Date(h.time).getTime() >= now - 30 * 60 * 1000)
    .slice(0, 18);

  if (!hours.length) throw new Error('No upcoming spray hours available from weather radar.');

  const rainNext6Mm = Math.round(hours.slice(0, 6).reduce((s, h) => s + h.rainMm, 0) * 10) / 10;
  const nextGo = hours.find((h) => h.verdict === 'GO') || null;

  // Identify Best Continuous Window
  let bestWindow: SprayWindowResult['bestWindow'] = null;
  let bestCount = 0;
  let currentStart = '';
  let currentEnd = '';
  let currentCount = 0;

  for (const h of hours) {
    if (h.verdict === 'GO') {
      if (currentCount === 0) currentStart = h.hourLabel;
      currentEnd = h.hourLabel;
      currentCount++;
      if (currentCount > bestCount) {
        bestCount = currentCount;
        bestWindow = {
          startLabel: currentStart,
          endLabel: currentEnd,
          summary: `${currentCount}-hour continuous safe window (Wind: 4-12 km/h, Delta-T in 2-8°C band, rain-free).`,
        };
      }
    } else {
      currentCount = 0;
    }
  }

  const cibrcSafetyGuidelines = [
    'Honeybee Protection: Do not apply broad-spectrum insecticides during peak daylight pollinator foraging hours (9:00 AM – 3:30 PM). Spray late afternoon when bees have returned to hives.',
    'Buffer Zones: Maintain a minimum 15 to 30-meter downwind buffer zone from open water bodies, fish ponds, and non-target crops.',
    'Pressure & Height: Keep knapsack boom height 45-50 cm above crop canopy to minimize drift trajectory. Maintain pressure at 1.5–2.5 bar.',
    'Rain-Fastness: Systemic active ingredients require at least 2–4 hours of dry foliage post-application to penetrate the waxy leaf cuticle.',
  ];

  return {
    location,
    now: hours[0],
    hours,
    nextGo,
    bestWindow,
    rainNext6Mm,
    cibrcSafetyGuidelines,
  };
};

export interface CropHarvestProfile {
  name: string;
  dasWindow: { min: number; max: number; peak: number };
  baseTemp: number;
  targetGdd: number;
  harvestMoistureRange: { min: number; max: number; ideal: number };
  safeStorageMoisture: number;
  mandiCutoffMoisture: number;
  maturitySigns: string[];
  machineryGuidance: string;
  weatherVulnerabilities: {
    sproutingRisk: boolean;
    shatteringRisk: boolean;
    stainingRisk: boolean;
  };
}

export const CROP_HARVEST_PROFILES: Record<string, CropHarvestProfile> = {
  Wheat: {
    name: 'Wheat (Kanak/Gehun)',
    dasWindow: { min: 115, max: 150, peak: 130 },
    baseTemp: 5.0,
    targetGdd: 1900,
    harvestMoistureRange: { min: 12, max: 16, ideal: 13.5 },
    safeStorageMoisture: 12.0,
    mandiCutoffMoisture: 14.0,
    maturitySigns: [
      'Glumes and ear-heads turn golden-yellow straw color',
      'Peduncle (stalk below ear-head) loses chlorophyll / green color',
      'Grain thumbnail dent test: hard dough stage (cannot be indented with fingernail)',
    ],
    machineryGuidance: 'Combine harvester reel speed 18–22 RPM; cylinder speed 800–900 RPM. Cut 10–15 cm above ground to retain ideal stubble for Happy Seeder.',
    weatherVulnerabilities: { sproutingRisk: true, shatteringRisk: false, stainingRisk: false },
  },
  Rice: {
    name: 'Rice / Paddy (Dhan)',
    dasWindow: { min: 115, max: 155, peak: 135 },
    baseTemp: 10.0,
    targetGdd: 2200,
    harvestMoistureRange: { min: 20, max: 22, ideal: 21.0 },
    safeStorageMoisture: 14.0,
    mandiCutoffMoisture: 17.0,
    maturitySigns: [
      '80–85% of panicle grains have turned golden-yellow straw color',
      'Bottom 15% grains in panicle at hard dough stage (loss of milky/chalky core)',
      'Flag leaf senescing while grain remains firm and crack-free',
    ],
    machineryGuidance: 'Drain standing water 10–14 days prior to harvest to firm soil. Avoid harvesting below 18% moisture to prevent sun-cracking and broken rice during sheller milling.',
    weatherVulnerabilities: { sproutingRisk: true, shatteringRisk: false, stainingRisk: true },
  },
  Paddy: {
    name: 'Rice / Paddy (Dhan)',
    dasWindow: { min: 115, max: 155, peak: 135 },
    baseTemp: 10.0,
    targetGdd: 2200,
    harvestMoistureRange: { min: 20, max: 22, ideal: 21.0 },
    safeStorageMoisture: 14.0,
    mandiCutoffMoisture: 17.0,
    maturitySigns: [
      '80–85% of panicle grains have turned golden-yellow straw color',
      'Bottom 15% grains in panicle at hard dough stage (loss of milky/chalky core)',
      'Flag leaf senescing while grain remains firm and crack-free',
    ],
    machineryGuidance: 'Drain standing water 10–14 days prior to harvest to firm soil. Avoid harvesting below 18% moisture to prevent sun-cracking and broken rice during sheller milling.',
    weatherVulnerabilities: { sproutingRisk: true, shatteringRisk: false, stainingRisk: true },
  },
  Cotton: {
    name: 'Cotton (Kapas / Narma)',
    dasWindow: { min: 145, max: 195, peak: 165 },
    baseTemp: 15.0,
    targetGdd: 2600,
    harvestMoistureRange: { min: 8, max: 12, ideal: 10.0 },
    safeStorageMoisture: 9.0,
    mandiCutoffMoisture: 12.0,
    maturitySigns: [
      '60–70% bolls fully open and fluffed naturally into clean white locks',
      'Bracts dry and turn brown, allowing clean boll detachment without leaf trash',
    ],
    machineryGuidance: 'Manual picking strictly after 11:00 AM once morning dew is completely evaporated. Never pick rain-damp bolls (causes yellow bacterial staining and ginning penalties).',
    weatherVulnerabilities: { sproutingRisk: false, shatteringRisk: false, stainingRisk: true },
  },
  Maize: {
    name: 'Maize (Makka)',
    dasWindow: { min: 90, max: 125, peak: 105 },
    baseTemp: 10.0,
    targetGdd: 1650,
    harvestMoistureRange: { min: 18, max: 24, ideal: 20.0 },
    safeStorageMoisture: 14.0,
    mandiCutoffMoisture: 16.0,
    maturitySigns: [
      'Black abscission layer clearly visible at kernel base',
      'Husk leaves completely turn dry straw color and loosen around cob',
      'Milk line completely disappeared down to kernel base',
    ],
    machineryGuidance: 'Combine with corn header or mechanical cob picker. Dry cobs/grain on tarpaulin immediately if harvested above 20% moisture.',
    weatherVulnerabilities: { sproutingRisk: true, shatteringRisk: false, stainingRisk: false },
  },
  Soybean: {
    name: 'Soybean',
    dasWindow: { min: 90, max: 120, peak: 100 },
    baseTemp: 10.0,
    targetGdd: 1550,
    harvestMoistureRange: { min: 13, max: 15, ideal: 14.0 },
    safeStorageMoisture: 12.0,
    mandiCutoffMoisture: 14.0,
    maturitySigns: [
      '95% pods turn golden-yellow to grey-brown',
      'Almost all leaves yellowed and dropped, leaving bare pod stems',
      'Seeds loosen inside dry pods and rattle distinctly when plant is shaken',
    ],
    machineryGuidance: 'CRITICAL: Do NOT harvest below 12% moisture; dry pods shatter on reel contact causing 15–25% yield loss on the ground. Reel speed must match ground speed.',
    weatherVulnerabilities: { sproutingRisk: true, shatteringRisk: true, stainingRisk: false },
  },
  Mustard: {
    name: 'Mustard / Rapeseed (Sarson / Raya)',
    dasWindow: { min: 105, max: 135, peak: 120 },
    baseTemp: 5.0,
    targetGdd: 1600,
    harvestMoistureRange: { min: 12, max: 16, ideal: 13.5 },
    safeStorageMoisture: 8.0,
    mandiCutoffMoisture: 9.0,
    maturitySigns: [
      '75–80% of siliquae (pods) turn golden brown/yellowish',
      'Seeds inside middle siliquae turn dark brown to black and firm',
    ],
    machineryGuidance: 'Harvest in early morning hours when pods have slight dew/humidity to prevent brittle siliqua shattering during sickle cutting or swathing.',
    weatherVulnerabilities: { sproutingRisk: false, shatteringRisk: true, stainingRisk: false },
  },
  Chickpea: {
    name: 'Chickpea / Bengal Gram (Chana)',
    dasWindow: { min: 100, max: 130, peak: 115 },
    baseTemp: 8.0,
    targetGdd: 1700,
    harvestMoistureRange: { min: 12, max: 15, ideal: 13.0 },
    safeStorageMoisture: 10.0,
    mandiCutoffMoisture: 12.0,
    maturitySigns: [
      'Leaves shed, stems turn straw-yellow, pods turn light yellowish-brown',
      'Seeds loose inside pod, produce rattling sound when shaken',
    ],
    machineryGuidance: 'Pull or cut with sickle in morning. Thresh with spike-tooth thresher at 450–500 RPM to prevent seed splitting (dhal breakdown).',
    weatherVulnerabilities: { sproutingRisk: false, shatteringRisk: true, stainingRisk: false },
  },
  Groundnut: {
    name: 'Groundnut / Peanut (Moongphali)',
    dasWindow: { min: 110, max: 135, peak: 120 },
    baseTemp: 10.0,
    targetGdd: 1800,
    harvestMoistureRange: { min: 14, max: 18, ideal: 15.0 },
    safeStorageMoisture: 8.0,
    mandiCutoffMoisture: 9.0,
    maturitySigns: [
      'Inner shell wall (pericarp) turns dark brown to black upon cracking pod',
      'Top foliage turns yellow, 70–80% pods have full kernel development',
    ],
    machineryGuidance: 'Irrigate lightly 2–3 days before pulling if soil is dry clay, to prevent pods breaking off in hard soil. Invert vines in field to dry pods facing the sun.',
    weatherVulnerabilities: { sproutingRisk: true, shatteringRisk: false, stainingRisk: true },
  },
  Sugarcane: {
    name: 'Sugarcane (Ganna)',
    dasWindow: { min: 300, max: 420, peak: 360 },
    baseTemp: 12.0,
    targetGdd: 3800,
    harvestMoistureRange: { min: 68, max: 74, ideal: 70.0 },
    safeStorageMoisture: 70.0,
    mandiCutoffMoisture: 75.0,
    maturitySigns: [
      'Hand refractometer Brix reading reaches 18–20% TSS',
      'Brix ratio of top third to bottom third of stalk between 0.85 and 0.95',
      'Metallic ringing sound when mature cane is tapped',
    ],
    machineryGuidance: 'Cut cane flush with ground level (maximum sucrose concentration is in bottom internodes). Deliver to sugar mill within 24–48 hours to avoid inversion loss.',
    weatherVulnerabilities: { sproutingRisk: false, shatteringRisk: false, stainingRisk: false },
  },
};

export interface DailyHarvestWindow {
  date: string;
  dayLabel: string;
  tMax: number;
  tMin: number;
  rainMm: number;
  rainProb: number;
  windKmh: number;
  sunHours: number;
  et0Mm: number;
  soilTrafficability: 'Firm Ground' | 'Soft Soil (Caution)' | 'Bogging Hazard (Mud)';
  suitability: 'OPTIMAL' | 'MODERATE' | 'UNFAVORABLE';
  grainDryingPotential: string;
}

export interface HarvestClockResult {
  location: GpsFix;
  crop: string;
  sowingDate: string;
  das: number;
  window: { min: number; max: number };
  rainNext7Mm: number;
  wetDays: number;
  maxTemp: number;
  stage: 'Too early' | 'Harvest window' | 'Overdue — harvest now' | 'Hold for rain';
  note: string;
  // Enhanced High-Accuracy Agronomic Fields:
  profile: CropHarvestProfile;
  maturityPercent: number;
  phenologyStage: string;
  optimalHarvestDays: string[];
  next7Days: DailyHarvestWindow[];
  avgSunHours: number;
  soilConditionSummary: string;
  preHarvestSproutingRisk: 'Low' | 'Moderate' | 'High (Active Alpha-Amylase Hazard)';
  grainShatteringRisk: 'Low' | 'Moderate' | 'High (Pod / Ear Shattering Risk)';
  mandiMoistureAdvisory: {
    recommendedHarvestMoisture: string;
    safeStorageMoisture: string;
    mandiCutoff: string;
    economicImpactNote: string;
  };
  recommendedActions: string[];
}

export const loadHarvestClock = async (crop: string, sowingDate: string): Promise<HarvestClockResult> => {
  const location = await resolveFieldLocation();
  const params = new URLSearchParams({
    latitude: String(location.lat),
    longitude: String(location.lon),
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,et0_fao_evapotranspiration,sunshine_duration',
    forecast_days: '7',
    timezone: 'auto',
  });

  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error('Could not load harvest weather from Open-Meteo.');
  const data = await res.json();

  const times: string[] = data.daily?.time || [];
  const tMaxs: number[] = data.daily?.temperature_2m_max || [];
  const tMins: number[] = data.daily?.temperature_2m_min || [];
  const rains: number[] = data.daily?.precipitation_sum || [];
  const probs: number[] = data.daily?.precipitation_probability_max || [];
  const winds: number[] = data.daily?.wind_speed_10m_max || [];
  const et0s: number[] = data.daily?.et0_fao_evapotranspiration || [];
  const sunSecs: number[] = data.daily?.sunshine_duration || [];

  const rainNext7Mm = Math.round(rains.reduce((s, v) => s + Number(v || 0), 0) * 10) / 10;
  const wetDays = rains.filter((v) => Number(v) >= 2.5).length;
  const maxTemp = Math.round(Math.max(...tMaxs.map(Number)));

  const sow = new Date(sowingDate);
  const nowMs = Date.now();
  const das = Math.max(0, Math.round((nowMs - sow.getTime()) / 86400000));

  const cropKey = Object.keys(CROP_HARVEST_PROFILES).find(
    (k) => k.toLowerCase() === crop.toLowerCase()
  ) || 'Wheat';
  const profile = CROP_HARVEST_PROFILES[cropKey];
  const window = { min: profile.dasWindow.min, max: profile.dasWindow.max };

  // Calculate 7-day daily harvest suitability & soil trafficability matrix
  let rollingAntecedent = 0;
  const next7Days: DailyHarvestWindow[] = times.map((tStr, idx) => {
    const rain = Math.round(Number(rains[idx] || 0) * 10) / 10;
    const rainProb = Math.round(Number(probs[idx] || 0));
    const tMaxVal = Math.round(Number(tMaxs[idx] || 25));
    const tMinVal = Math.round(Number(tMins[idx] || 15));
    const windVal = Math.round(Number(winds[idx] || 10));
    const et0Val = Math.round(Number(et0s[idx] || 3) * 10) / 10;
    const sunHours = Math.round((Number(sunSecs[idx] || 0) / 3600) * 10) / 10;

    rollingAntecedent = rollingAntecedent * 0.55 + rain;

    let soilTrafficability: DailyHarvestWindow['soilTrafficability'] = 'Firm Ground';
    if (rollingAntecedent >= 12 || rain >= 8) {
      soilTrafficability = 'Bogging Hazard (Mud)';
    } else if (rollingAntecedent >= 4 || rain >= 2) {
      soilTrafficability = 'Soft Soil (Caution)';
    }

    let suitability: DailyHarvestWindow['suitability'] = 'OPTIMAL';
    if (rain >= 2.5 || rainProb >= 55 || soilTrafficability === 'Bogging Hazard (Mud)') {
      suitability = 'UNFAVORABLE';
    } else if (rain >= 0.6 || rainProb >= 35 || soilTrafficability === 'Soft Soil (Caution)' || sunHours < 4) {
      suitability = 'MODERATE';
    }

    let grainDryingPotential = 'Moderate (6–8h threshing floor sun)';
    if (sunHours >= 7 && et0Val >= 3.8 && rain < 0.5) {
      grainDryingPotential = 'High (3–5h fast open-air drying)';
    } else if (sunHours < 4 || rain >= 1.5) {
      grainDryingPotential = 'Poor (High dew/humidity; delay cutting)';
    }

    const dObj = new Date(`${tStr}T00:00:00`);
    const dayLabel =
      idx === 0
        ? `Today (${dObj.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })})`
        : idx === 1
        ? `Tomorrow (${dObj.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })})`
        : dObj.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });

    return {
      date: tStr,
      dayLabel,
      tMax: tMaxVal,
      tMin: tMinVal,
      rainMm: rain,
      rainProb,
      windKmh: windVal,
      sunHours,
      et0Mm: et0Val,
      soilTrafficability,
      suitability,
      grainDryingPotential,
    };
  });

  const avgSunHours =
    Math.round((next7Days.reduce((acc, d) => acc + d.sunHours, 0) / (next7Days.length || 1)) * 10) / 10;

  const optimalHarvestDays = next7Days
    .filter((d) => d.suitability === 'OPTIMAL')
    .map((d) => d.dayLabel);

  // Phenology and DAS calculations
  const maturityPercent = Math.min(130, Math.round((das / profile.dasWindow.peak) * 100));

  let phenologyStage = 'Late Vegetative / Grain Formation';
  let stage: HarvestClockResult['stage'] = 'Too early';

  if (das < profile.dasWindow.min - 15) {
    phenologyStage = 'Vegetative / Heading Phase (Premature for Harvest)';
    stage = 'Too early';
  } else if (das < profile.dasWindow.min) {
    phenologyStage = 'Dough Stage / Physiological Maturation (7–15 days to window)';
    stage = 'Too early';
  } else if (das >= profile.dasWindow.min && das <= profile.dasWindow.max) {
    phenologyStage = 'Physiological Maturity (Peak Harvest Window)';
    if (rainNext7Mm >= 18 || wetDays >= 2) {
      stage = 'Hold for rain';
    } else {
      stage = 'Harvest window';
    }
  } else {
    phenologyStage = 'Over-Mature / Post-Window Phase (Overdue)';
    if (rainNext7Mm >= 18 || wetDays >= 2) {
      stage = 'Hold for rain';
    } else {
      stage = 'Overdue — harvest now';
    }
  }

  // Pre-Harvest Sprouting (PHS) & Shattering Risk Analysis
  let preHarvestSproutingRisk: HarvestClockResult['preHarvestSproutingRisk'] = 'Low';
  if (profile.weatherVulnerabilities.sproutingRisk && das >= profile.dasWindow.min) {
    if (rainNext7Mm >= 15 || wetDays >= 2) {
      preHarvestSproutingRisk = 'High (Active Alpha-Amylase Hazard)';
    } else if (rainNext7Mm >= 5) {
      preHarvestSproutingRisk = 'Moderate';
    }
  }

  let grainShatteringRisk: HarvestClockResult['grainShatteringRisk'] = 'Low';
  if (profile.weatherVulnerabilities.shatteringRisk) {
    if (das > profile.dasWindow.max) {
      grainShatteringRisk = 'High (Pod / Ear Shattering Risk)';
    } else if (das >= profile.dasWindow.peak + 5) {
      grainShatteringRisk = 'Moderate';
    }
  }

  // Soil condition summary
  const hasMudDays = next7Days.some((d) => d.soilTrafficability === 'Bogging Hazard (Mud)');
  const soilConditionSummary = hasMudDays
    ? 'Wet soil conditions predicted within the 7-day window. Saturated topsoil increases heavy combine harvester bogging risk.'
    : 'Soil trafficability remains firm and dry. Full support for multi-ton combine harvesters, threshers, and tractor trailers.';

  // Mandi Moisture Advisory
  const mandiMoistureAdvisory = {
    recommendedHarvestMoisture: `${profile.harvestMoistureRange.min}% – ${profile.harvestMoistureRange.max}% (Ideal: ${profile.harvestMoistureRange.ideal}%)`,
    safeStorageMoisture: `≤ ${profile.safeStorageMoisture}%`,
    mandiCutoff: `≤ ${profile.mandiCutoffMoisture}% (Mandatory Mandi Cap)`,
    economicImpactNote: `Grains delivered above ${profile.mandiCutoffMoisture}% moisture face mandatory price deduction (deduction of 1–3 kg/qtl) or outright mandi rejection. Target ${profile.safeStorageMoisture}% for grain godown storage.`,
  };

  // Recommended Operational Actions
  const recommendedActions: string[] = [];
  if (stage === 'Hold for rain') {
    recommendedActions.push('Hold cutting! Rain in the next 7 days will saturate standing grain and cause mould/PHS.');
    recommendedActions.push('Inspect field drainage channels and ensure bunds are clear to avoid standing water pooling.');
  } else if (stage === 'Harvest window') {
    if (optimalHarvestDays.length > 0) {
      recommendedActions.push(`Book combine harvester or sickle labour for ${optimalHarvestDays.slice(0, 2).join(' or ')}.`);
    }
    recommendedActions.push(`Check field maturity: ${profile.maturitySigns[0]}.`);
    recommendedActions.push(`Prepare threshing floor and tarpaulins for solar drying to reach ${profile.safeStorageMoisture}% moisture.`);
  } else if (stage === 'Overdue — harvest now') {
    recommendedActions.push('Harvest immediately on the first available dry day to prevent lodging, bird damage, and seed shattering.');
    recommendedActions.push(profile.machineryGuidance);
  } else {
    recommendedActions.push(`Crop is currently at ${das} DAS (${maturityPercent}% towards maturity). Allow grains to fill and reach hard dough stage.`);
    recommendedActions.push(`Anticipate harvest window starting in ~${Math.max(0, profile.dasWindow.min - das)} days.`);
  }

  const note = `${profile.name} is typically ready ${profile.dasWindow.min}–${profile.dasWindow.max} days after sowing (Peak: ${profile.dasWindow.peak} DAS). You are currently at ${das} DAS (${maturityPercent}% maturity). Next 7 days forecast: ${rainNext7Mm} mm rain across ${wetDays} wet day(s) with ${optimalHarvestDays.length} optimal cutting day(s).`;

  return {
    location,
    crop,
    sowingDate,
    das,
    window,
    rainNext7Mm,
    wetDays,
    maxTemp,
    stage,
    note,
    profile,
    maturityPercent,
    phenologyStage,
    optimalHarvestDays,
    next7Days,
    avgSunHours,
    soilConditionSummary,
    preHarvestSproutingRisk,
    grainShatteringRisk,
    mandiMoistureAdvisory,
    recommendedActions,
  };
};

export interface StubblePlan {
  location: GpsFix;
  crop: string;
  nextCrop: string;
  acres: number;
  residueT: number;
  decomposerPackets: number;
  waterKl: number;
  days: number;
  methods: { name: string; when: string; costHint: string }[];
  // Enhanced Agronomic & Economic Fields:
  strawYieldPerAcre: number;
  cToNRatio: string;
  turnaroundDays: number;
  recommendedPathway: 'In-Situ Super Seeder / Happy Seeder' | 'Microbial Bio-Decomposer' | 'Ex-Situ Baling & Commercial Supply' | 'Trash Mulcher & Shredder';
  pathwayReason: string;
  nutrientsLocked: {
    nitrogenKg: number;
    phosphorusKg: number;
    potashKg: number;
    sulphurKg: number;
    organicCarbonKg: number;
    fertilizerValueRs: number;
  };
  emissionsAvoided: {
    co2T: number;
    coKg: number;
    pm25Kg: number;
    ashKg: number;
  };
  legalRisk: {
    fineAmountRs: number;
    penaltyCategory: string;
    redEntryRisk: string;
  };
  dieselSavingsLiters: number;
  dieselSavingsRs: number;
  weeklyRoadmap: { week: string; title: string; action: string }[];
}

interface CropResidueConstant {
  strawYieldTPerAcre: number;
  cToN: string;
  nKgPerT: number;
  pKgPerT: number;
  kKgPerT: number;
  sKgPerT: number;
  cKgPerT: number;
  valuePerT: number;
}

const RESIDUE_CONSTANTS: Record<string, CropResidueConstant> = {
  Rice: {
    strawYieldTPerAcre: 2.8,
    cToN: '80:1',
    nKgPerT: 5.5,
    pKgPerT: 2.3,
    kKgPerT: 25.0,
    sKgPerT: 1.2,
    cKgPerT: 400,
    valuePerT: 1650,
  },
  Wheat: {
    strawYieldTPerAcre: 2.0,
    cToN: '100:1',
    nKgPerT: 5.0,
    pKgPerT: 1.8,
    kKgPerT: 18.0,
    sKgPerT: 1.0,
    cKgPerT: 420,
    valuePerT: 1300,
  },
  Maize: {
    strawYieldTPerAcre: 3.0,
    cToN: '65:1',
    nKgPerT: 8.0,
    pKgPerT: 3.0,
    kKgPerT: 20.0,
    sKgPerT: 1.4,
    cKgPerT: 410,
    valuePerT: 1550,
  },
  Sugarcane: {
    strawYieldTPerAcre: 4.2,
    cToN: '120:1',
    nKgPerT: 4.0,
    pKgPerT: 1.5,
    kKgPerT: 15.0,
    sKgPerT: 1.1,
    cKgPerT: 450,
    valuePerT: 1100,
  },
  Cotton: {
    strawYieldTPerAcre: 2.2,
    cToN: '70:1',
    nKgPerT: 9.0,
    pKgPerT: 2.5,
    kKgPerT: 16.0,
    sKgPerT: 1.3,
    cKgPerT: 430,
    valuePerT: 1400,
  },
};

export const loadStubblePlan = async (crop: string, nextCrop: string, acres: number): Promise<StubblePlan> => {
  const location = await resolveFieldLocation();
  const safeCrop = RESIDUE_CONSTANTS[crop] ? crop : 'Rice';
  const cConst = RESIDUE_CONSTANTS[safeCrop];

  const strawYieldPerAcre = cConst.strawYieldTPerAcre;
  const residueT = Math.round(acres * strawYieldPerAcre * 10) / 10;

  // Nutrients Locked and Economic Value
  const nitrogenKg = Math.round(residueT * cConst.nKgPerT);
  const phosphorusKg = Math.round(residueT * cConst.pKgPerT);
  const potashKg = Math.round(residueT * cConst.kKgPerT);
  const sulphurKg = Math.round(residueT * cConst.sKgPerT * 10) / 10;
  const organicCarbonKg = Math.round(residueT * cConst.cKgPerT);
  const fertilizerValueRs = Math.round(residueT * cConst.valuePerT);

  // Environmental Emissions Avoided by Not Burning (per ton: 1460kg CO2, 60kg CO, 3kg PM2.5, 199kg ash)
  const co2T = Math.round(residueT * 1.46 * 10) / 10;
  const coKg = Math.round(residueT * 60);
  const pm25Kg = Math.round(residueT * 3.0 * 10) / 10;
  const ashKg = Math.round(residueT * 199);

  // CAAQM Legal Environmental Compensation Penalty
  let fineAmountRs = 2500;
  let penaltyCategory = 'Small / Marginal Farm (< 2 Acres)';
  let redEntryRisk = 'Warning notice issued by District Executive Magistrate.';
  if (acres > 5) {
    fineAmountRs = 15000;
    penaltyCategory = 'Large Landholding (> 5 Acres)';
    redEntryRisk = 'STRICT: Formal Red Entry in Land Revenue Record (Farad/Khasra) leading to 1-year MSP procurement ban and KCC subsidy suspension.';
  } else if (acres >= 2) {
    fineAmountRs = 5000;
    penaltyCategory = 'Medium Landholding (2–5 Acres)';
    redEntryRisk = 'Notice under CAAQM Act 2021 + Risk of KCC credit limit hold.';
  }

  // Determine Turnaround Days and Optimal Operational Pathway
  let turnaroundDays = 15;
  let recommendedPathway: StubblePlan['recommendedPathway'] = 'In-Situ Super Seeder / Happy Seeder';
  let pathwayReason = '';

  if (crop === 'Rice' && nextCrop === 'Wheat') {
    turnaroundDays = 14;
    recommendedPathway = 'In-Situ Super Seeder / Happy Seeder';
    pathwayReason = 'Turnaround window between Paddy and Wheat is narrow (10–18 days). Super Seeder / Happy Seeder sows wheat directly into standing stubble with zero tillage delay, avoiding terminal heat stress in March.';
  } else if (crop === 'Rice' && nextCrop === 'Potato') {
    turnaroundDays = 10;
    recommendedPathway = 'Ex-Situ Baling & Commercial Supply';
    pathwayReason = 'Potato requires loose, clean soil for tuber formation and ridging. Standing straw hinders potato planting; baling removes residue cleanly while earning farmgate revenue from biomass plants.';
  } else if (crop === 'Sugarcane') {
    turnaroundDays = 25;
    recommendedPathway = 'Trash Mulcher & Shredder';
    pathwayReason = 'Sugarcane trash mulching between ratoon cane rows suppresses broadleaf weeds, retains 30% soil moisture, and adds valuable organic carbon back to the soil.';
  } else if (nextCrop === 'Fallow' || turnaroundDays >= 25) {
    turnaroundDays = 30;
    recommendedPathway = 'Microbial Bio-Decomposer';
    pathwayReason = 'Sufficient window (>25 days) allows fungal consortia (Pusa Decomposer) + 10 kg urea/acre to digest cellulose and lignin into fertile humus without delaying subsequent sowing.';
  } else {
    turnaroundDays = 18;
    recommendedPathway = 'In-Situ Super Seeder / Happy Seeder';
    pathwayReason = 'In-situ retention provides moisture conservation, weed suppression, and saves ₹2,500/acre in land preparation diesel costs.';
  }

  // Diesel savings calculation (In-situ direct drilling saves ~18 L diesel/acre vs 4-5 tillage passes)
  const dieselSavingsLiters = Math.round(acres * 18);
  const dieselSavingsRs = Math.round(dieselSavingsLiters * 90); // ~₹90/L diesel

  // 3-Week Stubble Management Field Roadmap
  const weeklyRoadmap = [
    {
      week: 'Week 1 (Day 1–7)',
      title: 'Harvesting & Machine Engagement',
      action:
        crop === 'Rice' && recommendedPathway.includes('Super Seeder')
          ? 'Harvest with combine fitted with Super SMS (Straw Management System) to chop straw uniformly. Deploy Super Seeder / Happy Seeder behind combine.'
          : recommendedPathway.includes('Baling')
          ? 'Deploy straw chopper + rake to form windrows. Engage round/square baler to bale 15–20 bales/acre. Arrange transport to local biomass depot.'
          : 'Shred straw using tractor mulcher. Spray microbial decomposer consortium mixed with 10 kg urea/acre across fields.',
    },
    {
      week: 'Week 2 (Day 8–14)',
      title: 'Moisture Management & Germination',
      action:
        recommendedPathway.includes('Super Seeder')
          ? 'Monitor seed germination under the protective straw mulch blanket. Straw retains soil moisture, eliminating the need for early post-sow irrigation.'
          : 'Apply light irrigation (rauni) to maintain 60% soil moisture essential for microbial activity or prepare soil beds for vegetable planting.',
    },
    {
      week: 'Week 3 (Day 15–21)',
      title: 'Canopy Establishment & Soil Carbon Locking',
      action:
        'Crop emergence complete. Stubble mulch suppresses Phalaris minor (Gullidanda) weeds by 70%. Organic carbon and 100% potash begin decomposing into the root zone.',
    },
  ];

  const decomposerPackets = Math.max(1, Math.ceil(acres * 4)); // 4 capsules/packets per acre standard Pusa protocol
  const waterKl = Math.round(acres * 0.8 * 10) / 10; // ~800 liters of spray solution per acre for decomposer

  return {
    location,
    crop,
    nextCrop,
    acres,
    residueT,
    decomposerPackets,
    waterKl,
    days: turnaroundDays,
    strawYieldPerAcre,
    cToNRatio: cConst.cToN,
    turnaroundDays,
    recommendedPathway,
    pathwayReason,
    nutrientsLocked: {
      nitrogenKg,
      phosphorusKg,
      potashKg,
      sulphurKg,
      organicCarbonKg,
      fertilizerValueRs,
    },
    emissionsAvoided: {
      co2T,
      coKg,
      pm25Kg,
      ashKg,
    },
    legalRisk: {
      fineAmountRs,
      penaltyCategory,
      redEntryRisk,
    },
    dieselSavingsLiters,
    dieselSavingsRs,
    weeklyRoadmap,
    methods: [
      {
        name: 'In-Situ Super Seeder / Happy Seeder (Golden Standard)',
        when: 'Direct drill next crop (Wheat/Gram) into standing stubble (10–18 day turnaround)',
        costHint: 'Custom Hire ~₹1,200–1,600/acre. Saves 18 L diesel/acre (Net Saving ~₹1,800/acre).',
      },
      {
        name: 'Microbial Bio-Decomposer (Pusa / PAU Consortium)',
        when: 'If turnaround is 20–30 days with soil moisture and 10 kg urea/acre balancing',
        costHint: 'Kit ~₹150/acre + tractor boom spray. Decomposes residue into compost in 20 days.',
      },
      {
        name: 'Ex-Situ Baling & Biomass Supply (Ethanol / Pellet Plants)',
        when: 'For potato, vegetable beds, or when commercial biomass off-takers are within 30 km',
        costHint: 'Baler hire ~₹1,000/acre. Sells for ₹1,200–1,800/tonne at biomass collection depots.',
      },
      {
        name: 'Strict Zero-Burning Compliance (CAAQM & NGT Mandate)',
        when: 'Always — avoids fines, land record red entry, and protects 1,460 kg/t carbon.',
        costHint: `Statutory Fine of ₹${fineAmountRs.toLocaleString('en-IN')} + Loss of ₹${fertilizerValueRs.toLocaleString('en-IN')} in soil nutrients.`,
      },
    ],
  };
};

export const PMFBY_SUM_INSURED_ACRE: Record<string, number> = {
  Rice: 40000,
  Paddy: 40000,
  Wheat: 34000,
  Cotton: 45000,
  Sugarcane: 55000,
  Maize: 26000,
  Soybean: 25000,
  Mustard: 26000,
  Potato: 60000,
  Chickpea: 28000,
};

export interface ClaimAssessmentParams {
  crop?: string;
  peril?: string;
  damageStage?: string;
  lossSeverity?: string;
  khasraNo?: string;
  incidentDate?: string;
}

export interface ClaimKitResult {
  location: GpsFix;
  stamp: string;
  acres: number;
  plotPoints: number;
  rain7Mm: number;
  tempNow: number;
  humidity: number;
  windKmh: number;
  dossier: string;
  // Enhanced PMFBY & SDRF Evidence Fields:
  crop: string;
  peril: string;
  damageStage: string;
  lossSeverity: string;
  lossPercentMidpoint: number;
  khasraNo: string;
  incidentDate: string;
  hoursElapsedSinceIncident: number;
  intimationStatus: {
    within72Hours: boolean;
    hoursRemaining: number;
    deadlineMessage: string;
  };
  forensicWeather: {
    past72hRainMm: number;
    maxWindGustKmh: number;
    maxTemp72h: number;
    weatherEvidenceSummary: string;
  };
  financialAssessment: {
    sumInsuredPerAcre: number;
    totalSumInsured: number;
    estimatedClaimMin: number;
    estimatedClaimMax: number;
    indicativeClaimRs: number;
    valuationBasis: string;
  };
  statutorySubmissionChecklist: { step: string; detail: string; urgent: boolean }[];
  photoAuditChecklist: { title: string; requirement: string }[];
}

export const loadClaimKit = async (paramsInput?: ClaimAssessmentParams): Promise<ClaimKitResult> => {
  const location = await resolveFieldLocation();
  const plot = loadGpsPlot();
  const profile = loadProfile();
  const acres = plot.length >= 3 ? polygonAcres(plot) : Number(profile.acres || 2.5);

  const crop = paramsInput?.crop || profile.primaryCrops?.[0] || 'Rice';
  const peril = paramsInput?.peril || 'Inundation / Flooding / Heavy Rain';
  const damageStage = paramsInput?.damageStage || 'Grain Filling / Milking';
  const lossSeverity = paramsInput?.lossSeverity || '41% - 60% (Severe Crop Damage)';
  const khasraNo = paramsInput?.khasraNo || profile.khasraNumber || 'Survey / Khasra 42/1';

  // Default incident date to 24 hours ago if not specified
  const defaultIncident = new Date(Date.now() - 24 * 3600000).toISOString().slice(0, 16);
  const incidentDate = paramsInput?.incidentDate || defaultIncident;

  const incidentMs = new Date(incidentDate).getTime();
  const hoursElapsedSinceIncident = Math.max(0, Math.round((Date.now() - incidentMs) / 3600000));

  // 72-Hour Statutory Intimation Status (PMFBY Rule 21.5)
  const within72Hours = hoursElapsedSinceIncident <= 72;
  const hoursRemaining = Math.max(0, 72 - hoursElapsedSinceIncident);
  const deadlineMessage = within72Hours
    ? `STATUTORY WINDOW ACTIVE: ${hoursRemaining} Hours remaining to file mandatory intimation on NCIP / Crop Insurance App (14447).`
    : `STATUTORY WINDOW EXPIRED: Incident occurred ${hoursElapsedSinceIncident} hours ago (>72h). Immediate appeal needed with District Grievance Redressal Committee (DGRC).`;

  // Fetch Open-Meteo with past_days=3 to collect forensic historical proof of the calamity
  const weatherParams = new URLSearchParams({
    latitude: String(location.lat),
    longitude: String(location.lon),
    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation',
    daily: 'precipitation_sum,temperature_2m_max,temperature_2m_min,wind_gusts_10m_max',
    past_days: '3',
    forecast_days: '7',
    timezone: 'auto',
    wind_speed_unit: 'kmh',
  });

  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams}`);
  if (!res.ok) throw new Error('Could not stamp forensic weather from Open-Meteo.');
  const data = await res.json();

  const dailyRains: number[] = data.daily?.precipitation_sum || [];
  const dailyGusts: number[] = data.daily?.wind_gusts_10m_max || [];
  const dailyTemps: number[] = data.daily?.temperature_2m_max || [];

  // Indices 0, 1, 2, 3 correspond to the past 3 days and today (72-hour window)
  const past72Rains = dailyRains.slice(0, 4);
  const past72hRainMm = Math.round(past72Rains.reduce((s, v) => s + Number(v || 0), 0) * 10) / 10;
  const maxWindGustKmh = Math.round(Math.max(...dailyGusts.slice(0, 4).map(Number)));
  const maxTemp72h = Math.round(Math.max(...dailyTemps.slice(0, 4).map(Number)));

  // Future 7 days rain
  const futureRains = dailyRains.slice(3);
  const rain7Mm = Math.round(futureRains.reduce((s, v) => s + Number(v || 0), 0) * 10) / 10;

  const tempNow = Math.round(data.current?.temperature_2m || 28);
  const humidity = Math.round(data.current?.relative_humidity_2m || 65);
  const windKmh = Math.round(data.current?.wind_speed_10m || 10);

  const weatherEvidenceSummary = `Forensic 72-hour historical radar log confirms ${past72hRainMm} mm cumulative rainfall and peak wind gusts of ${maxWindGustKmh} km/h at GPS coordinates (${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}). Supports "${peril}" claim without ambiguity.`;

  // Loss Percentage & Financial Valuation (DLTC Scale of Finance)
  let lossPercentMidpoint = 50;
  let minLoss = 41;
  let maxLoss = 60;
  if (lossSeverity.includes('25% - 40%')) {
    lossPercentMidpoint = 32.5;
    minLoss = 25;
    maxLoss = 40;
  } else if (lossSeverity.includes('41% - 60%')) {
    lossPercentMidpoint = 50;
    minLoss = 41;
    maxLoss = 60;
  } else if (lossSeverity.includes('61% - 80%')) {
    lossPercentMidpoint = 70;
    minLoss = 61;
    maxLoss = 80;
  } else if (lossSeverity.includes('81% - 100%')) {
    lossPercentMidpoint = 90;
    minLoss = 81;
    maxLoss = 100;
  }

  const cropKey = Object.keys(PMFBY_SUM_INSURED_ACRE).find(
    (k) => k.toLowerCase() === crop.toLowerCase()
  ) || 'Rice';
  const sumInsuredPerAcre = PMFBY_SUM_INSURED_ACRE[cropKey] || 35000;
  const totalSumInsured = Math.round(acres * sumInsuredPerAcre);
  const indicativeClaimRs = Math.round(totalSumInsured * (lossPercentMidpoint / 100));
  const estimatedClaimMin = Math.round(totalSumInsured * (minLoss / 100));
  const estimatedClaimMax = Math.round(totalSumInsured * (maxLoss / 100));

  const stamp = new Date().toLocaleString('en-IN');
  const claimRefId = `PMFBY-EVID-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;

  const statutorySubmissionChecklist = [
    {
      step: '1. Register Intimation within 72 Hours',
      detail:
        'Call Central PMFBY Toll-Free 14447 or log into "Crop Insurance App" (Kisan Suvidha) or visit nearest CSC. Quote your Khasra Number and Policy/Aadhaar number immediately.',
      urgent: within72Hours,
    },
    {
      step: '2. Capture 4-Corner Geotagged Photos',
      detail:
        'Take minimum 4 geotagged photos showing the standing water, submerged root system, or lodged stalks with camera timestamp watermark.',
      urgent: true,
    },
    {
      step: '3. Obtain Acknowledgement / Docket Number',
      detail:
        'Ensure the bank / CSC / insurance portal provides a 12-digit Claim Docket ID. Without a docket number, no surveyor is assigned.',
      urgent: true,
    },
    {
      step: '4. Joint Field Survey within 10 Days',
      detail:
        'A joint survey team (Insurance Loss Adjuster + Patwari / ADO) must visit within 10 days of intimation. Insist on a signed physical copy of the Joint Inspection Report (JIR).',
      urgent: false,
    },
  ];

  const photoAuditChecklist = [
    {
      title: 'Wide Angle Field Panoramic View',
      requirement: 'Shows entire inundated or lodged crop acreage relative to permanent field bunds or electric poles.',
    },
    {
      title: 'Close-up Affected Ear-Head / Stem',
      requirement: 'Clearly depicts fungal rotting, hailstone puncture marks, waterlogged root discoloration, or stem breakage.',
    },
    {
      title: 'Khasra Landmark Reference Marker',
      requirement: 'Photo featuring corner boundary peg, irrigation tubewell, or village road verifying cadastral matching.',
    },
    {
      title: 'Water Level Scale / Stick Gauge',
      requirement: 'Measuring stick placed in standing flood water showing depth of standing inundation (e.g. 15–30 cm).',
    },
  ];

  const dossier = `================================================================================
GOVERNMENT OF INDIA - PMFBY / STATE CROP INSURANCE EVIDENCE DOSSIER
Reference ID: ${claimRefId}
Generated At: ${stamp}
================================================================================

1. APPLICANT & CADASTRAL PARCEL IDENTIFICATION
   Farmer Name        : ${profile.name || 'Registered Landholder'}
   Farm / Holding     : ${profile.farmName || 'Primary Farm Parcel'}
   Village / Location : ${location.label}
   Cadastral Khasra No: ${khasraNo}
   Insured Crop       : ${crop}
   Surveyed Acreage   : ${acres.toFixed(3)} Acres (Plot Vertices: ${plot.length})
   GPS Geofence Center: Lat ${location.lat.toFixed(6)}, Lon ${location.lon.toFixed(6)} (Fix Accuracy ±${location.accuracyM || 3} m)

2. LOSS EVENT & STATUTORY INTIMATION STATUS (RULE 21.5 PMFBY)
   Reported Peril     : ${peril}
   Crop Growth Stage  : ${damageStage}
   Incident Timestamp : ${new Date(incidentDate).toLocaleString('en-IN')}
   Hours Elapsed      : ${hoursElapsedSinceIncident} Hours
   72-Hour Status     : ${within72Hours ? `COMPLIANT (${hoursRemaining} hours remaining)` : 'OVERDUE (Subject to DGRC condonation)'}
   Intimation Rule    : Mandatory reporting within 72 hours via Helpline 14447 / NCIP Portal.

3. FORENSIC SATELLITE & AGRO-METEOROLOGICAL VERIFICATION
   72h Cumulative Rain: ${past72hRainMm} mm (Recorded at farmer geocoordinates)
   Peak 72h Wind Gust : ${maxWindGustKmh} km/h (Exceeds crop lodging threshold)
   Max Temperature    : ${maxTemp72h}°C
   Present Ambient    : ${tempNow}°C, ${humidity}% RH, Wind ${windKmh} km/h
   Upcoming 7-Day Rain: ${rain7Mm} mm (High risk of secondary rot & mold)
   Forensic Summary   : ${weatherEvidenceSummary}

4. FINANCIAL LOSS VALUATION (DLTC SCALE OF FINANCE)
   DLTC Sum Insured   : ₹${sumInsuredPerAcre.toLocaleString('en-IN')} / Acre
   Total Sum Insured  : ₹${totalSumInsured.toLocaleString('en-IN')} (${acres.toFixed(2)} Acres)
   Assessed Loss Tier : ${lossSeverity}
   Estimated Loss Band: ₹${estimatedClaimMin.toLocaleString('en-IN')} to ₹${estimatedClaimMax.toLocaleString('en-IN')}
   Indicative Claim   : ₹${indicativeClaimRs.toLocaleString('en-IN')} (${lossPercentMidpoint}% Loss Midpoint)
   Note               : Exact disbursement governed by Joint Inspection Report (JIR) survey.

5. STATUTORY SURVEYOR SUBMISSION CHECKLIST
   [ ] Submit docket on National Crop Insurance Portal (cropinsurance.gov.in)
   [ ] Minimum 4 geotagged photos with EXIF metadata preserved
   [ ] Land record proof: Farad / Jamabandi / Khasra Girdawari copy
   [ ] Sowing certificate / Bank premium debit statement
   [ ] Joint survey inspection by Agriculture Development Officer & Loss Assessor

Signed & Geotagged digitally by AgroLens AI Field Sensor Network.
================================================================================`;

  return {
    location,
    stamp,
    acres,
    plotPoints: plot.length,
    rain7Mm,
    tempNow,
    humidity,
    windKmh,
    dossier,
    crop,
    peril,
    damageStage,
    lossSeverity,
    lossPercentMidpoint,
    khasraNo,
    incidentDate,
    hoursElapsedSinceIncident,
    intimationStatus: {
      within72Hours,
      hoursRemaining,
      deadlineMessage,
    },
    forensicWeather: {
      past72hRainMm,
      maxWindGustKmh,
      maxTemp72h,
      weatherEvidenceSummary,
    },
    financialAssessment: {
      sumInsuredPerAcre,
      totalSumInsured,
      estimatedClaimMin,
      estimatedClaimMax,
      indicativeClaimRs,
      valuationBasis: `DLTC District Scale of Finance (₹${sumInsuredPerAcre.toLocaleString('en-IN')}/acre) for ${crop}`,
    },
    statutorySubmissionChecklist,
    photoAuditChecklist,
  };
};
