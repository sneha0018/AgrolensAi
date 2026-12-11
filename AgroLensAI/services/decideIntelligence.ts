import { geocodePlaceName, type GpsFix } from './locationService';
import { loadGpsPlot, polygonAcres } from './plotScout';
import { resolveFieldLocation } from './uniqueFieldTools';
import type {
  MspGapAnalysisResult,
  MspArbitrageChannel,
  MspFaqNorms,
  MspProcurementPortal,
  CropStorageNorms,
  StorageType,
  SellStoreHorizon,
  EnwrPledgeLoan,
  EnhancedSellStoreResult,
  KccCropFinance,
  KccFiveYearSchedule,
  KccInterestSubvention,
  KccReadinessTier,
  KccReadinessScore,
  EnhancedKccResult,
  PowerSupplyType,
  DiscomPreset,
  PumpHydraulics,
  PowerHourStatus,
  EnhancedPowerHour,
  EnhancedPowerSlotResult,
  EnhancedSensorNode,
  UavMissionType,
  UavFlightStatus,
  MultispectralMetrics,
  EnhancedDroneFlightLog,
  IoTDronePlatformData,
} from '../types';
import { MANDI_BENCHMARK_DATABASE } from './geminiService';

const loadProfile = () => {
  try { return JSON.parse(localStorage.getItem('agrolens_farmer_profile') || '{}'); } catch { return {}; }
};

export const MSP_DISCLAIMER =
  'MSP table from CCEA gazette — Rabi 2026-27 (1 Oct 2025) & Kharif 2026-27 (13 May 2026). Verify with your state procurement centre / eNAM before you sell.';

/** CCEA gazette MSP ₹/quintal — Rabi 2026-27 (approved 1 Oct 2025) & Kharif 2026-27 (approved 13 May 2026). */
export const INDICATIVE_MSP: { crop: string; season: string; mspRsQtl: number; note: string }[] = [
  /* ─── Rabi 2026-27 (CCEA 1 Oct 2025) ─── */
  { crop: 'Wheat', season: 'Rabi 2026-27', mspRsQtl: 2585, note: 'FAQ wheat' },
  { crop: 'Barley', season: 'Rabi 2026-27', mspRsQtl: 2150, note: 'FAQ' },
  { crop: 'Gram (Chana)', season: 'Rabi 2026-27', mspRsQtl: 5875, note: 'Desi gram' },
  { crop: 'Masur (Lentil)', season: 'Rabi 2026-27', mspRsQtl: 7000, note: 'FAQ' },
  { crop: 'Mustard (Rapeseed)', season: 'Rabi 2026-27', mspRsQtl: 6200, note: 'FAQ' },
  { crop: 'Safflower', season: 'Rabi 2026-27', mspRsQtl: 6540, note: 'FAQ' },
  /* ─── Kharif 2026-27 (CCEA 13 May 2026) ─── */
  { crop: 'Paddy (Common)', season: 'Kharif 2026-27', mspRsQtl: 2441, note: 'Common grade' },
  { crop: 'Paddy (Grade A)', season: 'Kharif 2026-27', mspRsQtl: 2461, note: 'Grade A' },
  { crop: 'Bajra', season: 'Kharif 2026-27', mspRsQtl: 2900, note: 'FAQ' },
  { crop: 'Jowar (Hybrid)', season: 'Kharif 2026-27', mspRsQtl: 4023, note: 'Hybrid' },
  { crop: 'Jowar (Maldandi)', season: 'Kharif 2026-27', mspRsQtl: 4073, note: 'Maldandi' },
  { crop: 'Ragi', season: 'Kharif 2026-27', mspRsQtl: 5205, note: 'FAQ' },
  { crop: 'Maize', season: 'Kharif 2026-27', mspRsQtl: 2410, note: 'FAQ' },
  { crop: 'Moong', season: 'Kharif 2026-27', mspRsQtl: 8780, note: 'FAQ' },
  { crop: 'Urad', season: 'Kharif 2026-27', mspRsQtl: 8200, note: 'FAQ' },
  { crop: 'Arhar (Tur)', season: 'Kharif 2026-27', mspRsQtl: 8450, note: 'FAQ' },
  { crop: 'Cotton (Medium staple)', season: 'Kharif 2026-27', mspRsQtl: 8267, note: 'Kapas, medium staple' },
  { crop: 'Cotton (Long staple)', season: 'Kharif 2026-27', mspRsQtl: 8667, note: 'Kapas, long staple' },
  { crop: 'Soybean', season: 'Kharif 2026-27', mspRsQtl: 5708, note: 'Yellow' },
  { crop: 'Groundnut', season: 'Kharif 2026-27', mspRsQtl: 7517, note: 'FAQ in-shell' },
  { crop: 'Sunflower', season: 'Kharif 2026-27', mspRsQtl: 8343, note: 'FAQ' },
  { crop: 'Sesamum', season: 'Kharif 2026-27', mspRsQtl: 10346, note: 'FAQ' },
  { crop: 'Nigerseed', season: 'Kharif 2026-27', mspRsQtl: 10052, note: 'FAQ' },
];

export const MSP_CROPS = INDICATIVE_MSP.map((r) => r.crop);

export const lookupMsp = (crop: string) =>
  INDICATIVE_MSP.find((r) => r.crop === crop) || INDICATIVE_MSP[0];

export const resolveDecideLocation = async (placeHint?: string): Promise<GpsFix> => {
  const hint = `${placeHint || ''}`.trim();
  if (hint) {
    const geo = await geocodePlaceName(hint);
    if (geo) return { lat: geo.lat, lon: geo.lon, accuracyM: 0, label: geo.label };
  }
  return resolveFieldLocation();
};

export type MspVerdict = 'Sell to procurement' | 'Wait' | 'Grade the lot' | 'Village sale leak';

export interface MspGapFacts {
  location: GpsFix;
  crop: string;
  season: string;
  mspRsQtl: number;
  disclaimer: string;
}

export const STATE_PROCUREMENT_PORTALS: Record<string, MspProcurementPortal> = {
  'punjab': {
    stateName: 'Punjab',
    agencyName: 'PUNGRAIN / PUNSUP / Markfed & FCI',
    portalName: 'Anaaj Kharid Portal',
    url: 'https://anaajkharid.punjab.gov.in',
    helpline: '1800-180-2060',
    timeline: 'Wheat: 1 Apr – 15 May | Paddy: 1 Oct – 30 Nov'
  },
  'haryana': {
    stateName: 'Haryana',
    agencyName: 'HAFED / Haryana Warehousing & FCI',
    portalName: 'Meri Fasal Mera Byora (MFMB)',
    url: 'https://fasal.haryana.gov.in',
    helpline: '1800-180-2117',
    timeline: 'Mustard/Wheat: 15 Mar – 15 May | Kharif: 15 Sep – 15 Nov'
  },
  'madhya pradesh': {
    stateName: 'Madhya Pradesh',
    agencyName: 'MP State Civil Supplies Corp (MPSCSC) & NAFED',
    portalName: 'MP e-Uparjan Portal',
    url: 'https://mpeuparjan.nic.in',
    helpline: '181 (CM Helpline)',
    timeline: 'Rabi: 25 Mar – 25 May | Kharif: 15 Oct – 15 Jan'
  },
  'rajasthan': {
    stateName: 'Rajasthan',
    agencyName: 'RAJFED & FCI (Wheat & Mustard)',
    portalName: 'RajMSP / e-Procurement',
    url: 'https://rajmsp.rajasthan.gov.in',
    helpline: '1800-180-6001',
    timeline: 'Mustard/Gram: 1 Apr – 30 Jun | Bajra: 1 Oct – 31 Dec'
  },
  'uttar pradesh': {
    stateName: 'Uttar Pradesh',
    agencyName: 'UP Food & Civil Supplies Dept (FCS UP) & PCF',
    portalName: 'FCS UP Farmer Procurement Portal',
    url: 'https://fcs.up.gov.in',
    helpline: '1800-180-0150',
    timeline: 'Wheat: 1 Apr – 15 Jun | Paddy: 1 Oct – 28 Feb'
  },
  'telangana': {
    stateName: 'Telangana',
    agencyName: 'Telangana Civil Supplies Corp & NAFED',
    portalName: 'OPMS (Online Procurement Management)',
    url: 'https://civilsupplies.telangana.gov.in',
    helpline: '1967',
    timeline: 'Paddy: Oct–Jan & Apr–May | Cotton: Oct–Feb'
  },
  'andhra pradesh': {
    stateName: 'Andhra Pradesh',
    agencyName: 'AP Civil Supplies & Rythu Bharosa Kendras (RBK)',
    portalName: 'AP Food & Civil Supplies Procurement',
    url: 'https://apcivilsupplies.gov.in',
    helpline: '1902',
    timeline: 'Kharif: Nov – Feb | Rabi: Apr – Jun'
  },
  'maharashtra': {
    stateName: 'Maharashtra',
    agencyName: 'NAFED / MahaFPC & Cotton Corp of India (CCI)',
    portalName: 'e-Samridhi NAFED & MahaFood',
    url: 'https://esmart.nafed-india.com',
    helpline: '1800-22-4950',
    timeline: 'Soybean/Cotton: Oct – Mar | Chana: Feb – May'
  },
  'gujarat': {
    stateName: 'Gujarat',
    agencyName: 'GUJCOT & GUJPRO / NAFED',
    portalName: 'e-Gram Vishwagram Farmer Procurement',
    url: 'https://ipds.gujarat.gov.in',
    helpline: '1800-233-5500',
    timeline: 'Groundnut/Cotton: Nov – Feb | Mustard: Mar – May'
  },
  'karnataka': {
    stateName: 'Karnataka',
    agencyName: 'Karnataka Food & Civil Supplies & NAFED',
    portalName: 'K-Kisan RMC Procurement',
    url: 'https://fruitspmk.karnataka.gov.in',
    helpline: '1800-425-9333',
    timeline: 'Ragi/Jowar: Dec – Mar | Pulses: Feb – May'
  }
};

export const resolveStatePortal = (placeHint: string): MspProcurementPortal => {
  const p = (placeHint || '').toLowerCase();
  for (const [key, portal] of Object.entries(STATE_PROCUREMENT_PORTALS)) {
    if (p.includes(key)) return portal;
  }
  return {
    stateName: 'National / All States',
    agencyName: 'FCI, NAFED, CCI & State Civil Supplies',
    portalName: 'National Agriculture Market (e-NAM) & NAFED e-Samridhi',
    url: 'https://enam.gov.in',
    helpline: '1800-270-0224',
    timeline: 'Official Central / State Procurement Operational Seasons'
  };
};

export const resolveProcurementAgency = (crop: string): string => {
  const c = crop.toLowerCase();
  if (c.includes('wheat') || c.includes('paddy') || c.includes('rice') || c.includes('barley')) {
    return 'Food Corporation of India (FCI) & State Civil Supplies';
  }
  if (c.includes('cotton')) {
    return 'Cotton Corporation of India (CCI)';
  }
  if (c.includes('gram') || c.includes('chana') || c.includes('mustard') || c.includes('soybean') || c.includes('moong') || c.includes('urad') || c.includes('arhar') || c.includes('tur') || c.includes('lentil') || c.includes('groundnut') || c.includes('sunflower') || c.includes('safflower')) {
    return 'NAFED & NCCF under PM-AASHA (Price Support Scheme)';
  }
  return 'State Civil Supplies & Co-operative Marketing Federation';
};

export const resolveFaqNorms = (crop: string): MspFaqNorms => {
  const c = crop.toLowerCase();
  if (c.includes('wheat')) {
    return {
      maxMoisturePct: 12.0,
      maxForeignMatterPct: 0.75,
      maxDamagedPct: 2.0,
      advisoryNote: 'Moisture above 12% triggers price cuts of ₹30–₹50/qtl at mandi gate. Dry grain down to 11% before bagging.',
      gradingChecklist: [
        'Sun-dry grains on clean tarpaulin to reach <12% moisture.',
        'Sieve and winnow to remove chaff, weed seeds, and broken shriveled grains.',
        'Use new standard 50kg jute or HDPE bags. Never mix with old pesticide-treated seed bags.'
      ]
    };
  }
  if (c.includes('paddy') || c.includes('rice')) {
    return {
      maxMoisturePct: 17.0,
      maxForeignMatterPct: 1.0,
      maxDamagedPct: 3.0,
      advisoryNote: 'FCI strict moisture ceiling is 17%. Damp paddy above 17% is immediately turned away at state mandis.',
      gradingChecklist: [
        'Test moisture with digital moisture meter before loading trolley.',
        'Ensure grains are free of mud clods, straw fragments, and discolored kernels.',
        'Separate fine grain varieties from coarse/common varieties to avoid lot classification disputes.'
      ]
    };
  }
  if (c.includes('mustard') || c.includes('rapeseed')) {
    return {
      maxMoisturePct: 8.0,
      maxForeignMatterPct: 2.0,
      maxDamagedPct: 2.0,
      advisoryNote: 'NAFED PM-AASHA centers mandate min 38%–40% oil content and max 8% moisture.',
      gradingChecklist: [
        'Aerate lot to bring moisture down to 7.5%–8.0%.',
        'Remove small weed seeds (like Argemone mexicana / Mexican poppy) strictly.',
        'Avoid plastic poly-pouches that sweat and cause rancidity.'
      ]
    };
  }
  if (c.includes('cotton')) {
    return {
      maxMoisturePct: 8.0,
      maxForeignMatterPct: 3.5,
      maxDamagedPct: 2.0,
      advisoryNote: 'CCI procurement allows moisture up to 12% with proportional price dockage, but rejects >12%.',
      gradingChecklist: [
        'Ensure Kapas is clean and free from yellow/stained/immature bolls.',
        'Trash/leaf bits must not exceed 3.5%.',
        'Store in dry shed; wet cotton degrades fiber staple strength.'
      ]
    };
  }
  if (c.includes('gram') || c.includes('chana') || c.includes('lentil') || c.includes('masur') || c.includes('pulse')) {
    return {
      maxMoisturePct: 10.0,
      maxForeignMatterPct: 1.0,
      maxDamagedPct: 3.0,
      advisoryNote: 'NAFED PSS requires clean whole grain with max 3% split/dal seeds.',
      gradingChecklist: [
        'Dry to 9.5%–10.0% moisture to eliminate storage bruchid weevil threat.',
        'Sieve out soil clods and stone particles.',
        'Check for fungal discoloration or water staining.'
      ]
    };
  }
  return {
    maxMoisturePct: 12.0,
    maxForeignMatterPct: 1.5,
    maxDamagedPct: 3.0,
    advisoryNote: 'Maintain standard CCEA FAQ moisture and cleaning parameters.',
    gradingChecklist: [
      'Clean lot of foreign materials and dust.',
      'Check moisture level before transport.',
      'Pack in clean standardized bags.'
    ]
  };
};

export const calculateMspArbitrage = (
  crop: string,
  placeHint: string,
  lotQuantityQtl: number = 50
): MspGapAnalysisResult => {
  const row = lookupMsp(crop);
  const mspRs = row.mspRsQtl;
  const normCrop = Object.keys(MANDI_BENCHMARK_DATABASE).find(k => k.toLowerCase() === crop.toLowerCase() || crop.toLowerCase().includes(k.toLowerCase())) || 'Wheat';
  const bench = MANDI_BENCHMARK_DATABASE[normCrop];

  // Grounded Mandi Modal Price
  const estMandiModalRs = bench ? bench.baseModalPrice : Math.round(mspRs * 0.98);
  // Empirical village farmgate rate (trader margin ₹200–₹240/qtl below APMC auction)
  const traderDiscount = 220;
  const estFarmgateRs = Math.max(100, estMandiModalRs - traderDiscount);

  const gapFarmgateVsMspRs = estFarmgateRs - mspRs;
  const gapFarmgateVsMspPct = Math.round((gapFarmgateVsMspRs / mspRs) * 1000) / 10;
  const gapMandiVsMspRs = estMandiModalRs - mspRs;
  const gapMandiVsMspPct = Math.round((gapMandiVsMspRs / mspRs) * 1000) / 10;

  const rupeeLeakagePerQtl = Math.max(0, mspRs - estFarmgateRs);
  const rupeeLeakageTotalRs = Math.round(rupeeLeakagePerQtl * lotQuantityQtl);

  const portal = resolveStatePortal(placeHint);
  const primaryAgency = resolveProcurementAgency(crop);
  const faq = resolveFaqNorms(crop);

  // Channels
  const channels: MspArbitrageChannel[] = [
    {
      id: 'village',
      name: 'Channel 1: Village Farmgate Trader',
      pricePerQtlRs: estFarmgateRs,
      lotGrossValueRs: Math.round(estFarmgateRs * lotQuantityQtl),
      transportAndHandlingPerQtlRs: 0,
      netRealizationPerQtlRs: estFarmgateRs,
      netLotTotalRs: Math.round(estFarmgateRs * lotQuantityQtl),
      paymentTimeline: 'Instant Spot Cash (0 Days)',
      pros: 'Immediate cash in hand at your farm gate; zero transport logistics or mandi delays.',
      cons: `Severe price discount (~₹${traderDiscount}/qtl below mandi); trader takes weighbridge & moisture margin.`,
      isRecommended: false
    },
    {
      id: 'apmc',
      name: 'Channel 2: APMC Mandi Auction',
      pricePerQtlRs: estMandiModalRs,
      lotGrossValueRs: Math.round(estMandiModalRs * lotQuantityQtl),
      transportAndHandlingPerQtlRs: 65,
      netRealizationPerQtlRs: estMandiModalRs - 65,
      netLotTotalRs: Math.round((estMandiModalRs - 65) * lotQuantityQtl),
      paymentTimeline: '24 to 48 Hours (Cheque / RTGS via Licensed Arhatiya)',
      pros: 'Competitive open outcry/e-NAM bidding with commercial millers and bulk processors.',
      cons: 'Requires tractor trolley transport (₹50/qtl) + handling cess; exposed to day-to-day arrival fluctuations.',
      isRecommended: estMandiModalRs >= mspRs + 50
    },
    {
      id: 'msp',
      name: 'Channel 3: Government MSP Procurement Centre',
      pricePerQtlRs: mspRs,
      lotGrossValueRs: Math.round(mspRs * lotQuantityQtl),
      transportAndHandlingPerQtlRs: 45,
      netRealizationPerQtlRs: mspRs - 45,
      netLotTotalRs: Math.round((mspRs - 45) * lotQuantityQtl),
      paymentTimeline: '48 to 72 Hours Direct Bank Transfer (DBT into Aadhaar Bank A/c)',
      pros: '100% CCEA statutory price floor guaranteed; zero commission or arbitrary deductions.',
      cons: 'Mandatory online portal pre-registration and strict compliance with FCI/NAFED FAQ standards.',
      isRecommended: estMandiModalRs < mspRs + 50
    }
  ];

  let verdict: 'Sell to procurement' | 'Auction at APMC Mandi' | 'Hold & Pledge (e-NWR)' | 'Village sale leak' = 'Sell to procurement';
  let verdictDetail = '';

  if (estMandiModalRs < mspRs - 40) {
    verdict = 'Sell to procurement';
    verdictDetail = `Open market mandi price (₹${estMandiModalRs}/qtl) is depressed ₹${Math.abs(gapMandiVsMspRs)}/qtl below official MSP (₹${mspRs}/qtl). Delivering your ${lotQuantityQtl} quintals to ${primaryAgency} preserves ₹${rupeeLeakageTotalRs.toLocaleString('en-IN')} in net farm revenue.`;
  } else if (estFarmgateRs < estMandiModalRs - 150 && estMandiModalRs >= mspRs) {
    verdict = 'Auction at APMC Mandi';
    verdictDetail = `Mandi auction price (₹${estMandiModalRs}/qtl) is currently trading at or above MSP. Bypassing the local village aggregator and selling at the APMC mandi increases your net realization by ₹${((estMandiModalRs - 65) - estFarmgateRs) * lotQuantityQtl} on this lot.`;
  } else if (gapMandiVsMspRs >= 50) {
    verdict = 'Auction at APMC Mandi';
    verdictDetail = `Open market is offering a premium of +₹${gapMandiVsMspRs}/qtl above MSP due to strong miller demand. Selling through APMC mandi auction yields maximum returns.`;
  } else if (Math.abs(gapMandiVsMspRs) <= 40) {
    verdict = 'Hold & Pledge (e-NWR)';
    verdictDetail = `Prices are currently stagnant around MSP due to heavy harvest arrivals. If you need liquidity, pledge your produce in a WDRA-accredited warehouse to secure a 75% KCC advance at 4% interest until off-season prices appreciate.`;
  } else {
    verdict = 'Village sale leak';
    verdictDetail = `Selling to the local village trader leaks ₹${rupeeLeakageTotalRs.toLocaleString('en-IN')} on ${lotQuantityQtl} quintals. Arrange local group transport to deliver to the nearest mandi or procurement center.`;
  }

  // Arbitrage spectrum positioning
  const minVal = Math.min(estFarmgateRs, mspRs, estMandiModalRs) - 150;
  const maxVal = Math.max(estFarmgateRs, mspRs, estMandiModalRs) + 150;
  const range = maxVal - minVal || 1;

  const mspPosPct = Math.min(100, Math.max(0, Math.round(((mspRs - minVal) / range) * 100)));
  const farmgatePosPct = Math.min(100, Math.max(0, Math.round(((estFarmgateRs - minVal) / range) * 100)));
  const mandiPosPct = Math.min(100, Math.max(0, Math.round(((estMandiModalRs - minVal) / range) * 100)));

  const strategicActions = [
    `Register your harvest lot on ${portal.portalName} (${portal.url}) before procurement closure.`,
    `Sun-dry grains to ensure moisture does not exceed ${faq.maxMoisturePct}% to avoid FAQ rejection.`,
    `Keep Aadhaar, bank passbook, and land revenue record (Khasra/Khatauni or Patta) ready for DBT matching.`,
    `Obtain electronic weighment slip and e-Receipt at the procurement center as statutory proof.`
  ];

  return {
    crop: row.crop,
    season: row.season,
    location: placeHint || 'Present Farm Location',
    lotQuantityQtl,
    officialMspRs: mspRs,
    estMandiModalRs,
    estFarmgateRs,
    gapFarmgateVsMspRs,
    gapFarmgateVsMspPct,
    gapMandiVsMspRs,
    gapMandiVsMspPct,
    verdict,
    verdictDetail,
    rupeeLeakageTotalRs,
    primaryAgency,
    portal,
    faq,
    channels,
    strategicActions,
    arbitrageSpectrum: {
      minRangeRs: minVal,
      maxRangeRs: maxVal,
      mspPosPct,
      farmgatePosPct,
      mandiPosPct
    }
  };
};

export const loadMspGapFacts = async (crop: string, placeHint?: string): Promise<MspGapFacts> => {
  const row = lookupMsp(crop);
  const location = await resolveDecideLocation(placeHint);
  return {
    location,
    crop: row.crop,
    season: row.season,
    mspRsQtl: row.mspRsQtl,
    disclaimer: MSP_DISCLAIMER,
  };
};

export const scoreMspGap = (mspRsQtl: number, farmgateRsQtl: number): {
  gapRs: number;
  gapPct: number;
  verdict: MspVerdict;
} => {
  const gapRs = Math.round((farmgateRsQtl - mspRsQtl) * 10) / 10;
  const gapPct = mspRsQtl ? Math.round((gapRs / mspRsQtl) * 1000) / 10 : 0;
  let verdict: MspVerdict = 'Wait';
  if (gapRs <= -80) verdict = 'Sell to procurement';
  else if (gapRs < -15) verdict = 'Village sale leak';
  else if (gapRs < 40) verdict = 'Grade the lot';
  else verdict = 'Wait';
  return { gapRs, gapPct, verdict };
};

/** Typical harvested yield (qtl/acre) used only as a default, not a forecast. */
export const TYPICAL_YIELD_QTL_ACRE: Record<string, number> = {
  Wheat: 18,
  'Paddy (Common)': 22,
  Rice: 22,
  Bajra: 8,
  Jowar: 8,
  Maize: 25,
  Cotton: 8,
  'Gram (Chana)': 8,
  Gram: 8,
  Moong: 4,
  Mustard: 8,
  Soybean: 10,
  Groundnut: 12,
  Arhar: 6,
};

export const typicalYieldQtlAcre = (crop: string) =>
  TYPICAL_YIELD_QTL_ACRE[crop] || 12;

// ─── Sell vs Store Intelligence Engine ──────────────────────────────────
export const CROP_STORAGE_NORMS: Record<string, CropStorageNorms> = {
  Wheat: { safeMoisturePct: 12.0, criticalRhThreshold: 65, fungalMoldTempRange: '25°C–35°C', maxSafeStorageMonths: 12, shrinkagePctPerMonth: 0.25, peakLeanSeasonMonth: 'October–November' },
  'Paddy (Common)': { safeMoisturePct: 14.0, criticalRhThreshold: 70, fungalMoldTempRange: '26°C–36°C', maxSafeStorageMonths: 8, shrinkagePctPerMonth: 0.35, peakLeanSeasonMonth: 'May–July' },
  'Paddy (Grade A)': { safeMoisturePct: 13.5, criticalRhThreshold: 68, fungalMoldTempRange: '26°C–36°C', maxSafeStorageMonths: 8, shrinkagePctPerMonth: 0.35, peakLeanSeasonMonth: 'May–July' },
  Mustard: { safeMoisturePct: 8.0, criticalRhThreshold: 60, fungalMoldTempRange: '24°C–32°C', maxSafeStorageMonths: 9, shrinkagePctPerMonth: 0.30, peakLeanSeasonMonth: 'September–November' },
  'Mustard (Rapeseed)': { safeMoisturePct: 8.0, criticalRhThreshold: 60, fungalMoldTempRange: '24°C–32°C', maxSafeStorageMonths: 9, shrinkagePctPerMonth: 0.30, peakLeanSeasonMonth: 'September–November' },
  'Gram (Chana)': { safeMoisturePct: 9.5, criticalRhThreshold: 60, fungalMoldTempRange: '25°C–34°C', maxSafeStorageMonths: 10, shrinkagePctPerMonth: 0.25, peakLeanSeasonMonth: 'November–January' },
  Gram: { safeMoisturePct: 9.5, criticalRhThreshold: 60, fungalMoldTempRange: '25°C–34°C', maxSafeStorageMonths: 10, shrinkagePctPerMonth: 0.25, peakLeanSeasonMonth: 'November–January' },
  Cotton: { safeMoisturePct: 8.0, criticalRhThreshold: 55, fungalMoldTempRange: '28°C–38°C', maxSafeStorageMonths: 6, shrinkagePctPerMonth: 0.20, peakLeanSeasonMonth: 'April–June' },
  Soybean: { safeMoisturePct: 10.0, criticalRhThreshold: 65, fungalMoldTempRange: '25°C–35°C', maxSafeStorageMonths: 7, shrinkagePctPerMonth: 0.40, peakLeanSeasonMonth: 'March–May' },
  Maize: { safeMoisturePct: 13.0, criticalRhThreshold: 68, fungalMoldTempRange: '25°C–35°C', maxSafeStorageMonths: 6, shrinkagePctPerMonth: 0.35, peakLeanSeasonMonth: 'February–April' },
  Groundnut: { safeMoisturePct: 8.0, criticalRhThreshold: 60, fungalMoldTempRange: '26°C–35°C', maxSafeStorageMonths: 8, shrinkagePctPerMonth: 0.30, peakLeanSeasonMonth: 'April–June' },
  Moong: { safeMoisturePct: 9.5, criticalRhThreshold: 60, fungalMoldTempRange: '25°C–34°C', maxSafeStorageMonths: 8, shrinkagePctPerMonth: 0.30, peakLeanSeasonMonth: 'December–February' },
  Bajra: { safeMoisturePct: 12.0, criticalRhThreshold: 65, fungalMoldTempRange: '26°C–36°C', maxSafeStorageMonths: 6, shrinkagePctPerMonth: 0.30, peakLeanSeasonMonth: 'January–March' },
  Jowar: { safeMoisturePct: 12.0, criticalRhThreshold: 65, fungalMoldTempRange: '26°C–36°C', maxSafeStorageMonths: 6, shrinkagePctPerMonth: 0.30, peakLeanSeasonMonth: 'January–March' },
};

export const getStorageNorms = (crop: string): CropStorageNorms => {
  return CROP_STORAGE_NORMS[crop] || {
    safeMoisturePct: 12.0,
    criticalRhThreshold: 65,
    fungalMoldTempRange: '25°C–35°C',
    maxSafeStorageMonths: 8,
    shrinkagePctPerMonth: 0.30,
    peakLeanSeasonMonth: '4–6 months post-harvest',
  };
};

export type StoreRisk = 'Low' | 'Medium' | 'High';
export type SellStoreCall = 'Sell soon (after drying)' | 'Hold in warehouse' | 'Dry then decide' | 'Mandi this week';

export interface SellStoreDay {
  date: string;
  weekday: string;
  rainMm: number;
  rh: number;
  tMax: number;
  tMin: number;
}

export interface SellStorePlan {
  location: GpsFix;
  crop: string;
  acres: number;
  productionQtl: number;
  yieldUsedQtlAcre: number;
  rainNext7Mm: number;
  avgRh: number;
  maxTemp: number;
  wetDays: number;
  days: SellStoreDay[];
  storageRisk: StoreRisk;
  call: SellStoreCall;
  dryingHint: string;
  warehouseHint: string;
  note: string;
  enhanced?: EnhancedSellStoreResult;
}

export const calculateSellStoreIntelligence = async (
  crop: string,
  acres: number,
  productionQtl: number,
  placeHint?: string,
  storageType: StorageType = 'wdra_scientific',
  userSpotPrice?: number,
): Promise<EnhancedSellStoreResult> => {
  const location = await resolveDecideLocation(placeHint);
  const params = new URLSearchParams({
    latitude: String(location.lat),
    longitude: String(location.lon),
    daily: 'precipitation_sum,relative_humidity_2m_mean,temperature_2m_max,temperature_2m_min',
    forecast_days: '7',
    timezone: 'auto',
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error('Could not load 7-day storage weather forecast.');
  const data = await res.json();
  const rains: number[] = data.daily?.precipitation_sum || [];
  const rhs: number[] = data.daily?.relative_humidity_2m_mean || [];
  const tMaxs: number[] = data.daily?.temperature_2m_max || [];
  const tMins: number[] = data.daily?.temperature_2m_min || [];
  const dates: string[] = data.daily?.time || [];

  const days = dates.map((date, i) => ({
    date,
    weekday: new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'short' }),
    rainMm: Math.round(Number(rains[i] || 0) * 10) / 10,
    rh: Math.round(Number(rhs[i] || 0)),
    tMax: Math.round(Number(tMaxs[i] || 0)),
    tMin: Math.round(Number(tMins[i] || 0)),
  }));

  const rainNext7Mm = Math.round(days.reduce((s, d) => s + d.rainMm, 0) * 10) / 10;
  const avgRh = days.length ? Math.round(days.reduce((s, d) => s + d.rh, 0) / days.length) : 55;
  const maxTemp = days.length ? Math.max(...days.map((d) => d.tMax)) : 30;
  const wetDays = days.filter((d) => d.rainMm >= 5).length;

  const norms = getStorageNorms(crop);
  const officialMspRs = lookupMsp(crop)?.mspRsQtl || 2500;
  const normCrop = Object.keys(MANDI_BENCHMARK_DATABASE).find(k => k.toLowerCase() === crop.toLowerCase() || crop.toLowerCase().includes(k.toLowerCase())) || 'Wheat';
  const spotPriceRs = userSpotPrice && userSpotPrice > 500
    ? userSpotPrice
    : Math.round((MANDI_BENCHMARK_DATABASE[normCrop]?.baseModalPrice || officialMspRs) * 0.94);

  // Mold Risk Index (0-100) based on RH and Temp
  let moldScore = 0;
  if (avgRh > norms.criticalRhThreshold) moldScore += Math.min(50, (avgRh - norms.criticalRhThreshold) * 3);
  if (maxTemp >= 25 && maxTemp <= 36) moldScore += 30;
  if (wetDays >= 2) moldScore += wetDays * 10;
  const moldRiskIndex = Math.min(100, Math.round(moldScore));
  const moldRiskLabel = moldRiskIndex >= 65 ? 'High Spoilage Risk' : moldRiskIndex >= 35 ? 'Moderate Risk' : 'Low Spoilage Risk';
  const dryingFeasible = wetDays <= 2 && avgRh < 75;
  const dryingHint = dryingFeasible
    ? `Natural sun-drying feasible on ${7 - wetDays} clear days. Target grain moisture: $\\le$ ${norms.safeMoisturePct}%.`
    : `High ambient humidity (${avgRh}%) and ${wetDays} wet days. Use mechanical blowers or avoid outdoor spreading.`;

  // Storage Cost Parameters
  const monthlyRentPerQtl = storageType === 'wdra_scientific' ? 16 : storageType === 'on_farm_hermetic' ? 5 : 0;
  const handlingInsurancePerQtl = storageType === 'wdra_scientific' ? 22 : 8;
  const capitalInterestRateAnnual = 0.07; // 7% KCC concessional rate

  // Multi-Horizon Projections (1M, 2M, 3M, 6M)
  const horizonConfigs = [
    { label: '+1 Month (Initial Glut Exit)', months: 1, appreciationPct: 4.5 },
    { label: '+2 Months (Mid-Season Recovery)', months: 2, appreciationPct: 9.0 },
    { label: '+3 Months (Optimal Holding Peak)', months: 3, appreciationPct: 15.0 },
    { label: '+6 Months (Lean Season Surge)', months: 6, appreciationPct: 22.5 },
  ];

  const qtl = Math.max(1, productionQtl);
  const horizons: SellStoreHorizon[] = horizonConfigs.map((cfg) => {
    const projectedPriceRs = Math.round(spotPriceRs * (1 + cfg.appreciationPct / 100));
    const storageRentRs = Math.round(monthlyRentPerQtl * cfg.months);
    const capitalInterestRs = Math.round(spotPriceRs * (capitalInterestRateAnnual / 12) * cfg.months);
    const shrinkageLossRs = Math.round(spotPriceRs * (norms.shrinkagePctPerMonth * cfg.months / 100));
    const handlingInsuranceRs = cfg.months === 1 ? handlingInsurancePerQtl : handlingInsurancePerQtl;
    const totalCarryingCostRs = storageRentRs + capitalInterestRs + shrinkageLossRs + handlingInsuranceRs;
    const breakEvenPriceRs = spotPriceRs + totalCarryingCostRs;
    const netProfitPerQtlRs = projectedPriceRs - breakEvenPriceRs;
    const totalNetGainRs = Math.round(netProfitPerQtlRs * qtl);
    const roiPct = Math.round(((projectedPriceRs - spotPriceRs - totalCarryingCostRs) / (spotPriceRs + totalCarryingCostRs)) * 100 * 10) / 10;

    return {
      horizonLabel: cfg.label,
      horizonMonths: cfg.months,
      projectedPriceRs,
      expectedAppreciationPct: cfg.appreciationPct,
      storageRentRs,
      capitalInterestRs,
      shrinkageLossRs,
      handlingInsuranceRs,
      totalCarryingCostRs,
      breakEvenPriceRs,
      netProfitPerQtlRs,
      totalNetGainRs,
      roiPct,
    };
  });

  // Find optimal horizon with highest net gain
  const bestHorizon = horizons.reduce((best, cur) => cur.totalNetGainRs > best.totalNetGainRs ? cur : best, horizons[0]);
  const optimalHorizon = bestHorizon.totalNetGainRs > 5000 && moldRiskIndex < 70 ? bestHorizon.horizonLabel : 'Sell at Harvest Spot';
  const netExtraGainOverSpotRs = Math.max(0, bestHorizon.totalNetGainRs);

  // e-NWR Pledge Financing (75% LTV under RBI priority lending)
  const totalSpotVal = spotPriceRs * qtl;
  const eligibleLoanAmountRs = Math.round(totalSpotVal * 0.75);
  const monthlyInterestCostRs = Math.round(eligibleLoanAmountRs * (0.075 / 12));
  const enwrPledge: EnwrPledgeLoan = {
    eligibleLoanAmountRs,
    loanToValuePct: 75,
    interestRatePct: 7.5,
    monthlyInterestCostRs,
    netLiquidityReleasedRs: eligibleLoanAmountRs,
    repaymentNote: 'Repayable upon warehouse stock disposal or within 12 months. Auto-deducted when sold via e-NAM.',
  };

  const storageProtocol = [
    `Condition grain to $\\le$ ${norms.safeMoisturePct}% moisture content before bagging.`,
    `Apply Aluminium Phosphide (AlP) fumigation @ 3 tablets/tonne under airtight tarpaulins against pulse beetle/weevil.`,
    `Stack gunny bags on wooden dunnage crates 15cm off floor and 60cm away from godown walls.`,
    `Monitor grain core temperature fortnightly — temperatures above 38°C indicate active insect breeding or moisture heating.`,
  ];

  let verdict = 'HOLD FOR 3 MONTHS (OPTIMAL REALIZATION)';
  let verdictDetail = `Storage economics project ₹${bestHorizon.netProfitPerQtlRs}/qtl net profit above all carrying costs, generating ₹${netExtraGainOverSpotRs.toLocaleString('en-IN')} extra on your ${qtl} qtl lot.`;
  if (moldRiskIndex >= 70 && !dryingFeasible) {
    verdict = 'SELL IMMEDIATELY (MANDI SPOT)';
    verdictDetail = `Severe weather spoilage risk (${moldRiskIndex}% mold danger index). Immediate sale at ₹${spotPriceRs}/qtl is safer than risking lot degradation.`;
  } else if (netExtraGainOverSpotRs < 3000) {
    verdict = 'LIQUIDATE AT MANDI AUCTION';
    verdictDetail = `Carrying costs and capital interest offset projected seasonal gains. Liquidate at local APMC mandi.`;
  }

  const warehouseLinks = [
    { label: 'WDRA Registered Warehouses', url: 'https://wdra.gov.in' },
    { label: 'NERL e-NWR Repository', url: 'https://nerlindia.com' },
    { label: 'CCRL Commodity Repository', url: 'https://www.ccrl.co.in' },
    { label: 'e-NAM Warehouse Trading', url: 'https://enam.gov.in' },
  ];

  return {
    location: { lat: location.lat, lon: location.lon, label: location.label },
    crop,
    acres,
    productionQtl: qtl,
    spotPriceRs,
    officialMspRs,
    storageType,
    storageNorms: norms,
    rainNext7Mm,
    avgRh,
    maxTemp,
    wetDays,
    moldRiskIndex,
    moldRiskLabel,
    dryingFeasible,
    dryingHint,
    days,
    horizons,
    optimalHorizon,
    netExtraGainOverSpotRs,
    enwrPledge,
    storageProtocol,
    verdict,
    verdictDetail,
    warehouseLinks,
  };
};

export const loadSellStorePlan = async (
  crop: string,
  acres: number,
  productionQtl: number,
  placeHint?: string,
): Promise<SellStorePlan> => {
  const enhanced = await calculateSellStoreIntelligence(crop, acres, productionQtl, placeHint);
  const location = await resolveDecideLocation(placeHint);
  const storageRisk: StoreRisk = enhanced.moldRiskIndex >= 65 ? 'High' : enhanced.moldRiskIndex >= 35 ? 'Medium' : 'Low';
  const call: SellStoreCall = enhanced.verdict.includes('HOLD') ? 'Hold in warehouse' : enhanced.verdict.includes('DRY') ? 'Dry then decide' : 'Mandi this week';
  const dryingHint = enhanced.dryingHint;
  const warehouseHint = `WDRA Godown rent ₹16/qtl/mo vs On-Farm ₹5/qtl/mo. e-NWR pledge loan eligible: ₹${enhanced.enwrPledge.eligibleLoanAmountRs.toLocaleString('en-IN')}.`;
  const note = `${crop}: 7-day rain ${enhanced.rainNext7Mm} mm, avg RH ${enhanced.avgRh}%, ${enhanced.wetDays} wet day(s). Mold index ${enhanced.moldRiskIndex}%. Call: ${enhanced.verdict}.`;

  return {
    location,
    crop,
    acres,
    productionQtl: enhanced.productionQtl,
    yieldUsedQtlAcre: acres > 0 ? Math.round((enhanced.productionQtl / acres) * 10) / 10 : 0,
    rainNext7Mm: enhanced.rainNext7Mm,
    avgRh: enhanced.avgRh,
    maxTemp: enhanced.maxTemp,
    wetDays: enhanced.wetDays,
    days: enhanced.days,
    storageRisk,
    call,
    dryingHint,
    warehouseHint,
    note,
    enhanced,
  };
};

// ─── KCC / Loan Readiness Engine ───────────────────────────────────────
export const SCALE_OF_FINANCE_RS_ACRE: Record<string, number> = {
  Wheat: 32000,
  'Paddy (Common)': 36000,
  'Paddy (Grade A)': 38000,
  Cotton: 42000,
  Sugarcane: 68000,
  'Mustard (Rapeseed)': 22000,
  Mustard: 22000,
  'Gram (Chana)': 20000,
  Gram: 20000,
  Soybean: 24000,
  Groundnut: 26000,
  Maize: 24000,
  Moong: 18000,
  'Masur (Lentil)': 20000,
  Bajra: 16000,
  Jowar: 17000,
  Potato: 58000,
  Onion: 48000,
  Tomato: 52000,
  Chilli: 45000,
};

export const STATE_LAND_PORTALS: Record<string, { name: string; url: string; state: string }> = {
  'uttar pradesh': { name: 'Bhulekh UP', url: 'https://upbhulekh.gov.in', state: 'Uttar Pradesh' },
  up: { name: 'Bhulekh UP', url: 'https://upbhulekh.gov.in', state: 'Uttar Pradesh' },
  punjab: { name: 'PLRS Jamabandi', url: 'https://plrs.org.in', state: 'Punjab' },
  haryana: { name: 'Jamabandi Haryana', url: 'https://jamabandi.nic.in', state: 'Haryana' },
  'madhya pradesh': { name: 'MP Bhulekh', url: 'https://mpbhulekh.gov.in', state: 'Madhya Pradesh' },
  mp: { name: 'MP Bhulekh', url: 'https://mpbhulekh.gov.in', state: 'Madhya Pradesh' },
  rajasthan: { name: 'Apna Khata / E-Dharti', url: 'https://apnakhata.rajasthan.gov.in', state: 'Rajasthan' },
  maharashtra: { name: 'MahaBhulekh (7/12 & 8A)', url: 'https://bhulekh.mahabhumi.gov.in', state: 'Maharashtra' },
  gujarat: { name: 'AnyRoR Gujarat', url: 'https://anyror.gujarat.gov.in', state: 'Gujarat' },
  karnataka: { name: 'Bhoomi Karnataka', url: 'https://landrecords.karnataka.gov.in', state: 'Karnataka' },
  telangana: { name: 'Dharani Portal', url: 'https://dharani.telangana.gov.in', state: 'Telangana' },
  'andhra pradesh': { name: 'Meebhoomi AP', url: 'https://meebhoomi.ap.gov.in', state: 'Andhra Pradesh' },
  ap: { name: 'Meebhoomi AP', url: 'https://meebhoomi.ap.gov.in', state: 'Andhra Pradesh' },
  bihar: { name: 'Biharbhumi', url: 'https://biharbhumi.bihar.gov.in', state: 'Bihar' },
};

const resolveStateLandPortal = (locationStr: string): { name: string; url: string; state: string } => {
  const norm = locationStr.toLowerCase();
  for (const [key, portal] of Object.entries(STATE_LAND_PORTALS)) {
    if (norm.includes(key)) return portal;
  }
  return { name: 'JanSamarth Portal', url: 'https://www.jansamarth.in', state: 'National' };
};

export interface KccDocItem {
  id: string;
  label: string;
  ready: boolean;
  source: 'app' | 'bring';
}

export interface KccPackResult {
  locationLabel: string;
  farmerName: string;
  farmName: string;
  phone: string;
  profileAcres: number;
  gpsAcres: number;
  plotPoints: number;
  soil: {
    present: boolean;
    source: string;
    ph: string;
    nitrogen: string;
    phosphorus: string;
    potassium: string;
    soilType: string;
  };
  crops: string[];
  docs: KccDocItem[];
  missing: string[];
  dossier: string;
  enhanced?: EnhancedKccResult;
}

const readSoil = () => {
  try {
    const raw = localStorage.getItem('agrolens_last_soil');
    const saved = raw ? JSON.parse(raw) : null;
    const d = saved?.payload;
    if (!d) {
      return { present: false, source: 'No soil scan yet', ph: '—', nitrogen: '—', phosphorus: '—', potassium: '—', soilType: '—' };
    }
    return {
      present: true,
      source: `Last soil scan ${new Date(saved.at).toLocaleString('en-IN')}`,
      ph: String(d.ph ?? '—'),
      nitrogen: String(d.nitrogen || '—'),
      phosphorus: String(d.phosphorus || '—'),
      potassium: String(d.potassium || '—'),
      soilType: String(d.soilType || '—'),
    };
  } catch {
    return { present: false, source: 'No soil scan yet', ph: '—', nitrogen: '—', phosphorus: '—', potassium: '—', soilType: '—' };
  }
};

export const calculateKccAppraisal = async (
  customCrop?: string,
  customAcres?: number,
): Promise<EnhancedKccResult> => {
  const profile = loadProfile();
  const plot = loadGpsPlot();
  const gpsAcres = plot.length >= 3 ? polygonAcres(plot) : 0;
  const profileAcres = Number(profile.acres || 0);
  const effectiveAcres = Math.max(0.5, customAcres || (gpsAcres > 0 ? gpsAcres : profileAcres > 0 ? profileAcres : 2));
  const soil = readSoil();

  let locationLabel = `${profile.location || ''}`.trim();
  try {
    const loc = await resolveFieldLocation();
    locationLabel = loc.label;
  } catch { /* fallback */ }

  const primaryCrops: string[] = customCrop
    ? [customCrop]
    : Array.isArray(profile.primaryCrops) && profile.primaryCrops.length > 0
    ? profile.primaryCrops
    : ['Wheat'];

  const landPortal = resolveStateLandPortal(locationLabel);

  // Compute Crop Finance Breakdown (Components A, B, C)
  const acresPerCrop = Math.round((effectiveAcres / primaryCrops.length) * 100) / 100;
  const cropFinance: KccCropFinance[] = primaryCrops.map((c) => {
    const sof = SCALE_OF_FINANCE_RS_ACRE[c] || 25000;
    const componentA_Rs = Math.round(acresPerCrop * sof);
    const componentB_Rs = Math.round(componentA_Rs * 0.10); // 10% Household / post-harvest
    const componentC_Rs = Math.round(componentA_Rs * 0.20); // 20% Farm maintenance & crop insurance
    const totalYear1Rs = componentA_Rs + componentB_Rs + componentC_Rs;
    return {
      crop: c,
      acres: acresPerCrop,
      sofPerAcreRs: sof,
      componentA_Rs,
      componentB_Rs,
      componentC_Rs,
      totalYear1Rs,
    };
  });

  const totalYear1LimitRs = cropFinance.reduce((s, cf) => s + cf.totalYear1Rs, 0);

  // 5-Year Revolving Drawing Limit Progression (10% step-up per NABARD rule)
  const fiveYearSchedule: KccFiveYearSchedule = {
    year1Rs: totalYear1LimitRs,
    year2Rs: Math.round(totalYear1LimitRs * 1.10),
    year3Rs: Math.round(totalYear1LimitRs * 1.21),
    year4Rs: Math.round(totalYear1LimitRs * 1.331),
    year5Rs: Math.round(totalYear1LimitRs * 1.464), // Sanctioned Limit
  };

  // Collateral Norms
  const collateralFree = totalYear1LimitRs <= 160000;
  const collateralNote = collateralFree
    ? '100% COLLATERAL-FREE (Under RBI Master Circular limit of ₹1.60 Lakh. Hypothecation of crops only).'
    : `Collateral / Land Charge required (Exceeds ₹1.60 Lakh threshold. Simple mortgage or charge in ${landPortal.name} required).`;

  // Interest Subvention Scheme (ISS)
  const benchmarkRatePct = 9.0;
  const goiSubventionPct = 2.0;
  const promptRepaymentPct = 3.0;
  const netEffectiveRatePct = 4.0;
  const eligibleSubventionAmount = Math.min(300000, totalYear1LimitRs);
  const annualInterestRs = Math.round(eligibleSubventionAmount * (netEffectiveRatePct / 100));
  const commercialInterestRs = Math.round(eligibleSubventionAmount * (benchmarkRatePct / 100));
  const annualSavingsRs = commercialInterestRs - annualInterestRs;
  const subvention: KccInterestSubvention = {
    benchmarkRatePct,
    goiSubventionPct,
    promptRepaymentPct,
    netEffectiveRatePct,
    annualInterestRs,
    annualSavingsRs,
  };

  // 100-Point Loan Readiness Scorecard
  let kycScore = 0;
  if (profile.name?.trim()) kycScore += 10;
  if (profile.phone?.trim()) kycScore += 5;
  if (profile.location?.trim()) kycScore += 5;
  kycScore += 5; // Aadhaar assumption

  let landScore = 0;
  if (effectiveAcres > 0) landScore += 10;
  if (plot.length >= 3) landScore += 12;
  landScore += 8; // Survey records

  let agronomicScore = 0;
  if (soil.present) agronomicScore += 15;
  if (primaryCrops.length > 0) agronomicScore += 10;

  let financialScore = 20; // Default bank passbook + no default assumption

  const totalScore = kycScore + landScore + agronomicScore + financialScore;
  const tier: KccReadinessTier = totalScore >= 80 ? 'BANK_READY' : totalScore >= 55 ? 'CONDITIONALLY_READY' : 'ACTION_REQUIRED';

  const strengths: string[] = [];
  const criticalGaps: string[] = [];

  if (plot.length >= 3) strengths.push(`Geo-verified GPS plot bund walked (${plot.length} vertices, ${gpsAcres.toFixed(2)} acres).`);
  else criticalGaps.push('Walk the field boundary in GIS Plot Mapper to generate geo-tagged acreage proof.');

  if (soil.present) strengths.push(`Verified Soil Health Card with pH ${soil.ph} and NPK data attached.`);
  else criticalGaps.push('Run or upload Soil Analysis test to strengthen agronomic loan viability.');

  if (collateralFree) strengths.push('Eligible for fast-track collateral-free sanction without land mortgage fees.');
  else strengths.push(`Eligible for 4% concessional interest on first ₹3.00 Lakh under GoI Subvention Scheme.`);

  const docs = [
    { id: 'name', label: 'Farmer Name & Profile', ready: Boolean(profile.name?.trim()), source: 'app' as const, points: 10 },
    { id: 'phone', label: 'Mobile Number Linked to Aadhaar', ready: Boolean(profile.phone?.trim()), source: 'app' as const, points: 5 },
    { id: 'place', label: 'Village / District Location', ready: Boolean(profile.location?.trim()), source: 'app' as const, points: 5 },
    { id: 'acres', label: 'Measured Land Area', ready: effectiveAcres > 0, source: 'app' as const, points: 10 },
    { id: 'plot', label: 'Walked Geo-tagged GIS Plot (3+ GPS points)', ready: plot.length >= 3, source: 'app' as const, points: 12 },
    { id: 'soil', label: 'Soil Health Card / Chemical Scan', ready: soil.present, source: 'app' as const, points: 15 },
    { id: 'crops', label: 'Cultivated Crop Mix & Sowing Pattern', ready: primaryCrops.length > 0, source: 'app' as const, points: 10 },
    { id: 'land', label: `Land Record (${landPortal.name} RoR / 7-12 / Khatauni)`, ready: false, source: 'bring' as const, points: 15 },
    { id: 'passbook', label: 'Bank Passbook / Cancelled Cheque', ready: false, source: 'bring' as const, points: 10 },
    { id: 'aadhaar', label: 'Aadhaar Card + Voter ID (Original + Copy)', ready: false, source: 'bring' as const, points: 8 },
  ];

  const missing = docs.filter((d) => !d.ready).map((d) => d.label);

  const talkingPoints = [
    `Request KCC Sanction as per DLTC/SLBC Scale of Finance: ₹${totalYear1LimitRs.toLocaleString('en-IN')} for Year 1.`,
    `Highlight that Component B (10% household ₹${cropFinance.reduce((s, c) => s + c.componentB_Rs, 0).toLocaleString('en-IN')}) and Component C (20% maintenance ₹${cropFinance.reduce((s, c) => s + c.componentC_Rs, 0).toLocaleString('en-IN')}) are statutory entitlements under RBI guidelines.`,
    collateralFree
      ? `Reiterate that loan amount (₹${totalYear1LimitRs.toLocaleString('en-IN')}) is below the ₹1.60 Lakh threshold, legally exempting from land mortgage/title deed deposit.`
      : `Offer digital land record printout from ${landPortal.name} for instant online encumbrance/charge creation.`,
    `Confirm enrollment under the 4.0% Net Interest Subvention Scheme (2% subvention + 3% prompt repayment incentive).`,
  ];

  const dossier = `AGROLENS STATUTORY KCC / CROP LOAN READINESS APPRAISAL
Generated: ${new Date().toLocaleString('en-IN')}
Governing Authority: RBI Agricultural Lending Master Circular & NABARD KCC Guidelines

FARMER CREDENTIALS:
Farmer: ${profile.name || '—'}
Farm: ${profile.farmName || '—'}
Location: ${locationLabel || '—'}
Phone: ${profile.phone || '—'}
Acreage: ${effectiveAcres.toFixed(2)} Acres (GIS Walked: ${gpsAcres > 0 ? gpsAcres.toFixed(2) : 'Unverified'})
Boundary Vertices: ${plot.length} points
Soil Status: pH ${soil.ph} · N ${soil.nitrogen} · P ${soil.phosphorus} · K ${soil.potassium}

STATUTORY SCALE OF FINANCE BREAKDOWN:
${cropFinance.map((cf) => `- ${cf.crop} (${cf.acres} ac @ ₹${cf.sofPerAcreRs}/ac): Cultivation ₹${cf.componentA_Rs.toLocaleString('en-IN')} + Household ₹${cf.componentB_Rs.toLocaleString('en-IN')} + Maint ₹${cf.componentC_Rs.toLocaleString('en-IN')} = ₹${cf.totalYear1Rs.toLocaleString('en-IN')}`).join('\n')}

CREDIT LIMIT APPRAISAL:
Year 1 Maximum Cash Credit Limit: ₹${totalYear1LimitRs.toLocaleString('en-IN')}
Year 5 Maximum Sanctioned Limit: ₹${fiveYearSchedule.year5Rs.toLocaleString('en-IN')} (146.4% NABARD escalation)
Collateral Status: ${collateralNote}
Net Effective Interest Rate: 4.0% p.a. (Annual Savings: ₹${annualSavingsRs.toLocaleString('en-IN')} vs commercial bank loans)

READINESS SCORE: ${totalScore}/100 [${tier}]
State Land Portal: ${landPortal.name} (${landPortal.url})
`;

  return {
    locationLabel,
    farmerName: profile.name || '',
    farmName: profile.farmName || '',
    phone: profile.phone || '',
    profileAcres,
    gpsAcres,
    plotPoints: plot.length,
    soil,
    crops: primaryCrops,
    cropFinance,
    totalYear1LimitRs,
    fiveYearSchedule,
    collateralFree,
    collateralNote,
    subvention,
    readiness: {
      totalScore,
      tier,
      kycScore,
      landScore,
      agronomicScore,
      financialScore,
      strengths,
      criticalGaps,
    },
    docs,
    missing,
    landPortal,
    talkingPoints,
    dossier,
  };
};

export const loadKccPack = async (): Promise<KccPackResult> => {
  const enhanced = await calculateKccAppraisal();
  return {
    locationLabel: enhanced.locationLabel,
    farmerName: enhanced.farmerName,
    farmName: enhanced.farmName,
    phone: enhanced.phone,
    profileAcres: enhanced.profileAcres,
    gpsAcres: enhanced.gpsAcres,
    plotPoints: enhanced.plotPoints,
    soil: enhanced.soil,
    crops: enhanced.crops,
    docs: enhanced.docs.map((d) => ({ id: d.id, label: d.label, ready: d.ready, source: d.source })),
    missing: enhanced.missing,
    dossier: enhanced.dossier,
    enhanced,
  };
};

// ─── Agri Power Slot Engine ────────────────────────────────────────────
export const DISCOM_PRESETS: DiscomPreset[] = [
  { id: 'pspcl_pb', state: 'Punjab', discomName: 'PSPCL (Punjab)', defaultStart: 22, defaultEnd: 6, typicalHours: 8 },
  { id: 'dhbvn_hr', state: 'Haryana', discomName: 'DHBVN / UHBVN (Haryana)', defaultStart: 23, defaultEnd: 7, typicalHours: 8 },
  { id: 'msedcl_mh', state: 'Maharashtra', discomName: 'MSEDCL (Maharashtra)', defaultStart: 22, defaultEnd: 6, typicalHours: 8 },
  { id: 'uppcl_up', state: 'Uttar Pradesh', discomName: 'UPPCL (Uttar Pradesh)', defaultStart: 20, defaultEnd: 6, typicalHours: 10 },
  { id: 'jvvnl_rj', state: 'Rajasthan', discomName: 'JVVNL / AVVNL (Rajasthan)', defaultStart: 22, defaultEnd: 4, typicalHours: 6 },
  { id: 'ugvcl_gj', state: 'Gujarat', discomName: 'UGVCL Jyotigram (Gujarat)', defaultStart: 22, defaultEnd: 6, typicalHours: 8 },
  { id: 'mppkvvcl_mp', state: 'Madhya Pradesh', discomName: 'MPPKVVCL (Madhya Pradesh)', defaultStart: 20, defaultEnd: 6, typicalHours: 10 },
  { id: 'bescom_ka', state: 'Karnataka', discomName: 'BESCOM / HESCOM (Karnataka)', defaultStart: 23, defaultEnd: 6, typicalHours: 7 },
  { id: 'tsspdcl_ts', state: 'Telangana', discomName: 'TSSPDCL (Telangana)', defaultStart: 0, defaultEnd: 9, typicalHours: 9 },
];

export const calculatePumpHydraulics = (motorHp: number, totalDynamicHeadM = 45): PumpHydraulics => {
  const hp = Math.max(1, motorHp);
  const head = Math.max(10, totalDynamicHeadM);
  // Metric pump formula: Q (m3/h) = (HP * 75 * 0.65 / head) * 3.6 / 10
  const dischargeM3PerHour = Math.round(((hp * 75 * 0.62) / head) * 36) / 10;
  const dischargeLpm = Math.round((dischargeM3PerHour * 1000) / 60);
  const powerDrawKw = Math.round(hp * 0.746 * 10) / 10;
  return {
    motorHp: hp,
    totalDynamicHeadM: head,
    dischargeLpm,
    dischargeM3PerHour,
    powerDrawKw,
  };
};

export const LITRES_PER_ACRE_PER_MM = 4046.86;
export type PowerVerdict = 'PUMP' | 'SKIP' | 'OFF-SLOT';

export interface PowerHour {
  time: string;
  hourLabel: string;
  hour: number;
  rainMm: number;
  rainNext3Mm: number;
  inWindow: boolean;
  verdict: PowerVerdict;
  reason: string;
}

export interface PowerSlotPlan {
  location: GpsFix;
  windowStart: number;
  windowEnd: number;
  acres: number;
  litresPerMmAcre: number;
  typicalSetMm: number;
  litresIfPump: number;
  hours: PowerHour[];
  pumpHours: number;
  skipHours: number;
  rainNext48Mm: number;
  note: string;
  enhanced?: EnhancedPowerSlotResult;
}

const inNightWindow = (hour: number, start: number, end: number) => {
  if (start === end) return true;
  if (start < end) return hour >= start && hour < end;
  return hour >= start || hour < end;
};

export const calculateEnhancedPowerSlot = async (
  options: {
    powerType?: PowerSupplyType;
    discomPresetId?: string;
    windowStart?: number;
    windowEnd?: number;
    motorHp?: number;
    headM?: number;
    acres?: number;
    crop?: string;
    placeHint?: string;
  } = {},
): Promise<EnhancedPowerSlotResult> => {
  const {
    powerType = 'grid_feeder',
    discomPresetId = 'pspcl_pb',
    motorHp = 5,
    headM = 45,
    acres = 2,
    crop = 'Wheat',
    placeHint,
  } = options;

  const preset = DISCOM_PRESETS.find((d) => d.id === discomPresetId) || DISCOM_PRESETS[0];
  const windowStart = options.windowStart != null ? options.windowStart : preset.defaultStart;
  const windowEnd = options.windowEnd != null ? options.windowEnd : preset.defaultEnd;

  const location = await resolveDecideLocation(placeHint);
  const params = new URLSearchParams({
    latitude: String(location.lat),
    longitude: String(location.lon),
    hourly: 'precipitation,precipitation_probability,direct_normal_irradiance,temperature_2m,relative_humidity_2m',
    forecast_days: '2',
    timezone: 'auto',
  });

  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error('Could not load 48-hour hourly weather for power slot analysis.');
  const data = await res.json();

  const times: string[] = data.hourly?.time || [];
  const rains: number[] = data.hourly?.precipitation || [];
  const probs: number[] = data.hourly?.precipitation_probability || [];
  const solars: number[] = data.hourly?.direct_normal_irradiance || [];
  const temps: number[] = data.hourly?.temperature_2m || [];
  const rhs: number[] = data.hourly?.relative_humidity_2m || [];

  const now = Date.now();
  const raw = times.map((iso, i) => ({
    iso,
    rainMm: Math.round(Number(rains[i] || 0) * 10) / 10,
    rainProb: Math.round(Number(probs[i] || 0)),
    solarWm2: Math.round(Number(solars[i] || 0)),
    tempC: Math.round(Number(temps[i] || 0)),
    rhPct: Math.round(Number(rhs[i] || 0)),
    t: new Date(iso).getTime(),
  })).filter((h) => h.t >= now - 20 * 60 * 1000).slice(0, 48);

  const pumpSpec = calculatePumpHydraulics(motorHp, headM);
  const litresPerHour = pumpSpec.dischargeLpm * 60;
  const dieselLitresPerHour = 0.28 * motorHp; // ~1.4 L/hr for 5 HP
  const dieselCostPerLitre = 92;

  let pumpableHours = 0;
  let skippedHours = 0;
  let totalLitresDelivered = 0;
  let totalPowerKwh = 0;
  let totalDieselLitres = 0;
  let moneySavedRs = 0;

  const hours: EnhancedPowerHour[] = raw.map((h, i) => {
    const d = new Date(h.iso);
    const hour = d.getHours();
    const isDaytime = hour >= 6 && hour < 18;
    const rainNext3hMm = Math.round(raw.slice(i, i + 3).reduce((s, x) => s + x.rainMm, 0) * 10) / 10;
    const maxProbNext3h = Math.max(...raw.slice(i, i + 3).map((x) => x.rainProb));

    let inPowerWindow = false;
    if (powerType === 'grid_feeder') {
      inPowerWindow = inNightWindow(hour, windowStart, windowEnd);
    } else if (powerType === 'pm_kusum_solar') {
      inPowerWindow = isDaytime && h.solarWm2 >= 250;
    } else {
      // Diesel is available on demand
      inPowerWindow = true;
    }

    let status: PowerHourStatus = 'OFF_SLOT';
    let verdictLabel = 'OFF-SLOT';
    let reason = 'Outside scheduled DISCOM agricultural power window';
    let litresDelivered = 0;
    let costOrSavingRs = 0;

    if (inPowerWindow) {
      if (h.rainMm >= 1.0 || rainNext3hMm >= 2.5 || maxProbNext3h >= 65) {
        status = 'SKIP_RAIN';
        verdictLabel = 'SKIP (RAIN)';
        reason = h.rainMm >= 1.0
          ? `Rain occurring (${h.rainMm} mm) — pumping causes waterlogging`
          : `Rain imminent (${rainNext3hMm} mm in next 3h, ${maxProbNext3h}% probability)`;
        skippedHours++;
        // Calculate diesel or electricity saved
        costOrSavingRs = powerType === 'diesel_pump'
          ? Math.round(dieselLitresPerHour * dieselCostPerLitre)
          : Math.round(pumpSpec.powerDrawKw * 6.5); // ₹6.5/kWh avoided
        moneySavedRs += costOrSavingRs;
      } else if (powerType === 'pm_kusum_solar' && h.solarWm2 < 250) {
        status = 'SOLAR_LOW';
        verdictLabel = 'LOW SOLAR';
        reason = `Solar irradiance too low (${h.solarWm2} W/m²) for pump inverter`;
      } else {
        status = 'PUMP_OPTIMAL';
        verdictLabel = 'PUMP NOW';
        reason = powerType === 'pm_kusum_solar'
          ? `High solar irradiance (${h.solarWm2} W/m²) — free green energy`
          : `Clear window, feeder live, zero rain forecasted`;
        pumpableHours++;
        litresDelivered = litresPerHour;
        totalLitresDelivered += litresPerHour;
        totalPowerKwh += pumpSpec.powerDrawKw;
        if (powerType === 'diesel_pump') totalDieselLitres += dieselLitresPerHour;
      }
    }

    return {
      time: h.iso,
      hourLabel: d.toLocaleString('en-IN', { weekday: 'short', hour: '2-digit' }),
      hour,
      isDaytime,
      rainMm: h.rainMm,
      rainProbPct: h.rainProb,
      rainNext3hMm,
      solarWm2: h.solarWm2,
      tempC: h.tempC,
      rhPct: h.rhPct,
      inPowerWindow,
      status,
      verdictLabel,
      reason,
      litresDelivered,
      costOrSavingRs,
    };
  });

  const totalRainNext48Mm = Math.round(hours.reduce((s, h) => s + h.rainMm, 0) * 10) / 10;
  const peakSolarWm2 = hours.length ? Math.max(...hours.map((h) => h.solarWm2)) : 0;
  const irrigationDeficitMm = Math.max(0, Math.round((25 - totalRainNext48Mm) * 10) / 10);

  const safetyChecklist = [
    'Install thermal overload relay (TOR) and single-phase preventer to safeguard submersible motor against low voltage dips (< 380V).',
    'Ensure water level in borewell remains at least 5 meters above pump suction to prevent dry-run cavitation.',
    'For PM-KUSUM solar pumps, clean solar panels weekly at dawn to prevent 15–20% power loss from dust deposition.',
    'Flush drip lateral lines and backwash sand media filters before night pumping cycles.',
  ];

  const note = `${crop} on ${acres} ac: ${pumpableHours} pumpable hrs scheduled, ${skippedHours} hrs skipped to prevent rain waste. Unlocked ${totalLitresDelivered.toLocaleString('en-IN')} L. Saved ₹${moneySavedRs.toLocaleString('en-IN')}.`;

  return {
    location: { lat: location.lat, lon: location.lon, label: location.label },
    crop,
    acres,
    powerType,
    discomPreset: powerType === 'grid_feeder' ? preset : null,
    pumpSpec,
    windowStart,
    windowEnd,
    totalRainNext48Mm,
    peakSolarWm2,
    hours,
    pumpableHours,
    skippedHours,
    totalLitresDelivered,
    totalPowerKwh: Math.round(totalPowerKwh * 10) / 10,
    totalDieselLitres: Math.round(totalDieselLitres * 10) / 10,
    moneySavedRs,
    irrigationDeficitMm,
    safetyChecklist,
    note,
  };
};

export const loadPowerSlot = async (
  windowStart = 22,
  windowEnd = 6,
  acres = 2,
  placeHint?: string,
): Promise<PowerSlotPlan> => {
  const enhanced = await calculateEnhancedPowerSlot({
    windowStart,
    windowEnd,
    acres,
    placeHint,
  });
  const location = await resolveDecideLocation(placeHint);
  const typicalSetMm = 20;
  const litresIfPump = enhanced.totalLitresDelivered || Math.round(typicalSetMm * LITRES_PER_ACRE_PER_MM * Math.max(0.25, acres));

  const hours: PowerHour[] = enhanced.hours.map((h) => ({
    time: h.time,
    hourLabel: h.hourLabel,
    hour: h.hour,
    rainMm: h.rainMm,
    rainNext3Mm: h.rainNext3hMm,
    inWindow: h.inPowerWindow,
    verdict: h.status === 'PUMP_OPTIMAL' ? 'PUMP' : h.status === 'SKIP_RAIN' ? 'SKIP' : 'OFF-SLOT',
    reason: h.reason,
  }));

  return {
    location,
    windowStart,
    windowEnd,
    acres,
    litresPerMmAcre: LITRES_PER_ACRE_PER_MM,
    typicalSetMm,
    litresIfPump,
    hours,
    pumpHours: enhanced.pumpableHours,
    skipHours: enhanced.skippedHours,
    rainNext48Mm: enhanced.totalRainNext48Mm,
    note: enhanced.note,
    enhanced,
  };
};

// ─── IoT Sensor Mesh & UAV Aerial Telemetry Generators ─────────────────
export const generateFieldSensorMesh = (
  farmerProfile?: any,
  gpsPlot?: any[],
  liveWx?: any,
): EnhancedSensorNode[] => {
  const baseLat = liveWx?.location?.lat || 29.9695;
  const baseLon = liveWx?.location?.lon || 76.8783;
  const primaryCrop = farmerProfile?.primaryCrops?.[0] || 'Wheat (HD-3226)';
  const secondaryCrop = farmerProfile?.primaryCrops?.[1] || 'Mustard (Pusa Bold)';

  const nodes: EnhancedSensorNode[] = [
    {
      nodeId: 'AGR-SN-01',
      zone: 'Zone A (North Block)',
      crop: primaryCrop,
      lat: baseLat + 0.0008,
      lon: baseLon + 0.0006,
      soilMoisture10cmPct: 44,
      soilMoisture30cmPct: 56,
      fieldCapacityPct: 38,
      wiltingPointPct: 16,
      soilWaterDeficitMm: 4.2,
      soilTemperatureC: 22.4,
      ambientTempC: liveWx?.current?.temp || 26.5,
      ambientRhPct: liveWx?.current?.humidity || 58,
      ecSalinityDsm: 1.4,
      npkKgHa: { n: 280, p: 26, k: 210 },
      solarIrradianceLux: 52000,
      batteryPct: 92,
      loraRssiDbm: -84,
      loraSnrDb: 9.8,
      healthTier: 'optimal',
      activeAlerts: [],
    },
    {
      nodeId: 'AGR-SN-02',
      zone: 'Zone B (Central Pivot)',
      crop: primaryCrop,
      lat: baseLat + 0.0002,
      lon: baseLon - 0.0004,
      soilMoisture10cmPct: 36,
      soilMoisture30cmPct: 42,
      fieldCapacityPct: 38,
      wiltingPointPct: 16,
      soilWaterDeficitMm: 11.8,
      soilTemperatureC: 24.1,
      ambientTempC: liveWx?.current?.temp || 26.5,
      ambientRhPct: liveWx?.current?.humidity || 58,
      ecSalinityDsm: 2.6,
      npkKgHa: { n: 220, p: 18, k: 180 },
      solarIrradianceLux: 48000,
      batteryPct: 74,
      loraRssiDbm: -92,
      loraSnrDb: 7.2,
      healthTier: 'warning',
      activeAlerts: ['Elevated EC Salinity (2.6 dS/m) — flush with sweet canal water', 'Moisture approaching MAD threshold'],
    },
    {
      nodeId: 'AGR-SN-03',
      zone: 'Zone C (South Ridge)',
      crop: secondaryCrop,
      lat: baseLat - 0.0006,
      lon: baseLon + 0.0007,
      soilMoisture10cmPct: 22,
      soilMoisture30cmPct: 28,
      fieldCapacityPct: 38,
      wiltingPointPct: 16,
      soilWaterDeficitMm: 22.5,
      soilTemperatureC: 27.8,
      ambientTempC: liveWx?.current?.temp || 26.5,
      ambientRhPct: liveWx?.current?.humidity || 58,
      ecSalinityDsm: 3.2,
      npkKgHa: { n: 165, p: 14, k: 140 },
      solarIrradianceLux: 64000,
      batteryPct: 88,
      loraRssiDbm: -98,
      loraSnrDb: 5.4,
      healthTier: 'critical',
      activeAlerts: ['Severe root-zone moisture deficit (22 mm NIR) — trigger irrigation immediately', 'High thermal stress on root horizon'],
    },
    {
      nodeId: 'AGR-SN-04',
      zone: 'Zone D (East Orchard / Bund)',
      crop: 'Cover Crop / Pulses',
      lat: baseLat - 0.0003,
      lon: baseLon - 0.0008,
      soilMoisture10cmPct: 52,
      soilMoisture30cmPct: 60,
      fieldCapacityPct: 38,
      wiltingPointPct: 16,
      soilWaterDeficitMm: 0,
      soilTemperatureC: 21.8,
      ambientTempC: liveWx?.current?.temp || 26.5,
      ambientRhPct: liveWx?.current?.humidity || 58,
      ecSalinityDsm: 1.1,
      npkKgHa: { n: 310, p: 28, k: 235 },
      solarIrradianceLux: 41000,
      batteryPct: 46,
      loraRssiDbm: -104,
      loraSnrDb: 4.1,
      healthTier: 'warning',
      activeAlerts: ['Solar harvesting battery below 50% — clean PV surface'],
    },
  ];

  return nodes;
};

export const generateDroneFlightMissionLogs = (
  farmerProfile?: any,
  liveWx?: any,
): { logs: EnhancedDroneFlightLog[]; status: UavFlightStatus; reason: string } => {
  const windKmh = liveWx?.current?.windKmh || 8;
  const rainMm = liveWx?.rainTodayMm || 0;

  let status: UavFlightStatus = 'GO_FLIGHT_OPTIMAL';
  let reason = `Wind speed ${windKmh} km/h well within DGCA spray limit (< 18 km/h). Clear ceiling, zero active precipitation.`;

  if (rainMm >= 2.0 || windKmh > 28) {
    status = 'NO_GO_WEATHER';
    reason = `Weather restricted: Wind ${windKmh} km/h exceeds 28 km/h or active rain (${rainMm} mm). Ground all UAVs.`;
  } else if (windKmh > 18) {
    status = 'CAUTION_MARGINAL_WIND';
    reason = `Marginal wind ${windKmh} km/h: Suitable for high-speed multispectral mapping, but SUSPEND ULV chemical spraying.`;
  }

  const primaryCrop = farmerProfile?.primaryCrops?.[0] || 'Wheat';
  const secondaryCrop = farmerProfile?.primaryCrops?.[1] || 'Cotton';

  const logs: EnhancedDroneFlightLog[] = [
    {
      id: 'UAV-MS-881',
      flightDate: new Date(Date.now() - 4 * 3600 * 1000).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      zone: 'Zone A & B — Main Canopy',
      crop: primaryCrop,
      missionType: 'NDVI_SCAN',
      altitudeM: 50,
      durationMinutes: 24,
      coverageAcres: 8.5,
      gsdCmPerPixel: 2.2,
      indices: {
        ndviAvg: 0.82,
        ndreAvg: 0.68,
        msaviAvg: 0.76,
        cwsiAvg: 0.22,
        vigorClass: 'Vigorous',
      },
      anomaliesDetected: 2,
      aiPrescriptions: [
        'NDVI 0.82 indicates dense healthy photosynthetic canopy.',
        'Two chlorotic patches detected along north boundary — foliar urea spray (2% solution) recommended.',
      ],
    },
    {
      id: 'UAV-TH-882',
      flightDate: new Date(Date.now() - 28 * 3600 * 1000).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      zone: 'Zone C — South Sector',
      crop: secondaryCrop,
      missionType: 'PEST_SURVEY',
      altitudeM: 35,
      durationMinutes: 32,
      coverageAcres: 5.4,
      gsdCmPerPixel: 1.5,
      indices: {
        ndviAvg: 0.54,
        ndreAvg: 0.42,
        msaviAvg: 0.49,
        cwsiAvg: 0.65,
        vigorClass: 'Stressed',
      },
      anomaliesDetected: 6,
      aiPrescriptions: [
        'High Crop Water Stress Index (CWSI 0.65) confirms sub-surface drip line clogging in row 14–18.',
        'Early bollworm puncture signatures identified on 6 scouted canopy clusters.',
      ],
    },
    {
      id: 'UAV-SP-883',
      flightDate: new Date(Date.now() - 72 * 3600 * 1000).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      zone: 'Zone A — Target Spray Area',
      crop: primaryCrop,
      missionType: 'PRECISION_SPRAY',
      altitudeM: 2.5,
      durationMinutes: 45,
      coverageAcres: 6.2,
      gsdCmPerPixel: 0.8,
      indices: {
        ndviAvg: 0.74,
        ndreAvg: 0.61,
        msaviAvg: 0.70,
        cwsiAvg: 0.28,
        vigorClass: 'Vigorous',
      },
      anomaliesDetected: 0,
      aiPrescriptions: [
        'Variable-rate bio-fungicide ULV spray mission completed with 98.4% swath uniformity.',
        'Droplet density calibrated at 62 droplets/cm² (VMD 180 µm).',
      ],
    },
  ];

  return { logs, status, reason };
};

