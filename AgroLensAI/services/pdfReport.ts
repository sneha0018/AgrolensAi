export type ReportSection = {
  heading: string;
  body: string | string[];
};

const LAST_KEY = (feature: string) => `agrolens_last_${feature}`;

export const saveLastAnalysis = (feature: string, payload: unknown) => {
  try {
    localStorage.setItem(LAST_KEY(feature), JSON.stringify({ at: Date.now(), payload }));
  } catch { /* ignore quota */ }
};

export const getLastAnalysis = (feature: string): { at: number; payload: any } | null => {
  try {
    const raw = localStorage.getItem(LAST_KEY(feature));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const FEATURE_KEYS = {
  disease: 'disease',
  soil: 'soil',
  yield: 'yield',
  market: 'market',
  cost: 'cost',
  irrigation: 'irrigation',
  radar: 'radar',
  mspGap: 'mspGap',
  sellStore: 'sellStore',
  kccPack: 'kccPack',
  powerSlot: 'powerSlot',
  iotDrone: 'iotDrone',
  sprayWindow: 'sprayWindow',
  harvestClock: 'harvestClock',
  stubbleCommand: 'stubbleCommand',
  claimKit: 'claimKit',
  govSchemes: 'govSchemes',
  earth3d: 'earth3d',
} as const;

export const clearLastAnalyses = (keys?: string[]) => {
  const list = keys?.length ? keys : Object.values(FEATURE_KEYS);
  list.forEach((key) => {
    try { localStorage.removeItem(LAST_KEY(key)); } catch { /* ignore */ }
  });
};

const list = (value: unknown): string[] =>
  Array.isArray(value) ? value.map((item) => String(item)).filter(Boolean) : [];

export const diseaseReport = (data: any, extra?: { description?: string }): { sections: ReportSection[]; meta: Record<string, string> } => {
  const meta: Record<string, string> = {
    Feature: 'Disease Scanner (ICAR Protocol)',
    Diagnosis: data?.diagnosis || '—',
    Confidence: `${Math.round((data?.confidence || 0) * 100)}%`,
    Crop: data?.cropGuess || '—',
    Pathogen: data?.pathogenType || '—',
    Severity: data?.severity || '—',
    Urgency: data?.urgency || '—',
    Notes: extra?.description || 'None',
  };

  const sections: ReportSection[] = [
    {
      heading: 'Executive summary',
      body: `The crop scan identified “${data?.diagnosis || 'an unspecified condition'}”${data?.scientificName ? ` (${data.scientificName})` : ''} with ${Math.round((data?.confidence || 0) * 100)}% calibrated confidence. Plant status: ${data?.isHealthy ? 'Healthy & Vigorous' : data?.isPlant === false ? 'Non-Agricultural Image' : 'Pathological Symptoms Present'}. Pathogen class: ${data?.pathogenType || 'General'}, Severity: ${data?.severity || 'Assessed'}, Action urgency: ${data?.urgency || 'Routine'}.`,
    },
  ];

  if (data?.chemicalControl && data.chemicalControl.molecule && data.chemicalControl.molecule !== 'None needed') {
    sections.push({
      heading: 'CIBRC Chemical Control & 15L Knapsack Pump Dilution',
      body: [
        `Active Ingredient: ${data.chemicalControl.molecule}`,
        `15-Litre Knapsack Pump Dilution: ${data.chemicalControl.knapsackDose}`,
        `Per-Acre Application Rate: ${data.chemicalControl.acreDose}`,
        `Pre-Harvest Interval (PHI): ${data.chemicalControl.phiDays} days before safe harvest`,
      ],
    });
  }

  sections.push({
    heading: 'Symptoms identified',
    body: list(data?.symptoms).length ? list(data.symptoms) : 'No symptom list was returned.',
  });

  if (list(data?.differentials).length) {
    sections.push({
      heading: 'Differentials (Look-alikes ruled out)',
      body: list(data.differentials),
    });
  }

  if (list(data?.culturalControl).length) {
    sections.push({
      heading: 'Cultural & mechanical control',
      body: list(data.culturalControl),
    });
  }

  if (list(data?.biologicalControl).length) {
    sections.push({
      heading: 'Biological & organic control',
      body: list(data.biologicalControl),
    });
  }

  sections.push(
    { heading: 'Recommended treatment (IPM)', body: list(data?.treatment).length ? list(data.treatment) : 'No treatment steps were returned.' },
    { heading: 'Prevention plan', body: list(data?.preventativeMeasures).length ? list(data.preventativeMeasures) : 'No prevention steps were returned.' }
  );

  if (data?.weatherFactor) {
    sections.push({
      heading: 'Weather & epidemiological factors',
      body: data.weatherFactor,
    });
  }

  if (data?.caveat) {
    sections.push({
      heading: 'Mandatory advisory disclaimer',
      body: data.caveat,
    });
  }

  return { meta, sections };
};

export const soilReport = (data: any, location?: string): { sections: ReportSection[]; meta: Record<string, string> } => {
  const meta: Record<string, string> = {
    Feature: 'Soil Health Card (ICAR Protocol)',
    Location: location || '—',
    'Health Score': `${data?.healthScore ?? '—'}/100`,
    'Soil Type': data?.soilType || '—',
    'pH Level': `${data?.ph ?? '—'} (${data?.phRating || 'Assessed'})`,
    'Electrical Conductivity': data?.ec || 'Normal',
    'Organic Carbon': `${data?.organicMatter || '—'} (${data?.organicCarbonRating || 'Assessed'})`,
  };

  const sections: ReportSection[] = [
    {
      heading: 'Executive summary',
      body: `Soil health calibrated at ${data?.healthScore ?? 'n/a'}/100 (${data?.soilType || 'Soil sample'}). Assessment mode: ${data?.reportType === 'lab_report' ? 'Soil Health Card Lab Report (Verified)' : data?.reportType === 'field_soil_photo' ? 'Field Soil Physical Assessment' : 'Authoritative Farm Data'}. ${data?.targetCropAdvisory || ''}`,
    },
    {
      heading: 'Primary Nutrient & Chemical Profile (ICAR SHC Benchmarks)',
      body: [
        `Soil Reaction (pH): ${data?.ph ?? '—'} · Status: ${data?.phRating || 'Normal'}`,
        `Electrical Conductivity (EC): ${data?.ec ?? '—'} · Status: ${data?.ecRating || 'Normal'}`,
        `Organic Carbon (OC): ${data?.organicMatter ?? '—'} · Status: ${data?.organicCarbonRating || 'Medium'}`,
        `Available Nitrogen (N): ${data?.nitrogen ?? '—'} · Status: ${data?.nitrogenRating || 'Medium'}`,
        `Available Phosphorus (P2O5): ${data?.phosphorus ?? '—'} · Status: ${data?.phosphorusRating || 'Medium'}`,
        `Available Potassium (K2O): ${data?.potassium ?? '—'} · Status: ${data?.potassiumRating || 'Medium'}`,
      ],
    },
  ];

  if (Array.isArray(data?.soilAmendments) && data.soilAmendments.length > 0) {
    sections.push({
      heading: 'Soil Conditioning & Amendments (Pre-Sowing Corrective Steps)',
      body: data.soilAmendments.map((a: any) => `${a.amendment}: ${a.quantityPerAcre} — Reason: ${a.reason}`),
    });
  }

  if (Array.isArray(data?.fertilizerPlan) && data.fertilizerPlan.length > 0) {
    sections.push({
      heading: 'Targeted Crop Fertilizer Plan (Split Application Schedule)',
      body: data.fertilizerPlan.map((f: any) => `${f.splitStage ? `[${f.splitStage}] ` : ''}${f.fertilizer}: ${f.dosage} (${f.timing})`),
    });
  }

  if (Array.isArray(data?.micronutrients) && data.micronutrients.length > 0) {
    sections.push({
      heading: 'Micronutrient Status & Corrections',
      body: data.micronutrients.map((m: any) => `${m.name}: ${m.status}${m.correctionDose ? ` — Dose: ${m.correctionDose}` : ''}`),
    });
  }

  sections.push(
    { heading: 'Agronomic recommendations', body: list(data?.recommendations).length ? list(data.recommendations) : 'No recommendations returned.' },
    { heading: 'Biological & regenerative soil improvement', body: list(data?.improvementSteps).length ? list(data.improvementSteps) : 'No improvement steps returned.' }
  );

  if (data?.localStandardsCompliance) {
    sections.push({ heading: 'ICAR / University Standards Alignment', body: data.localStandardsCompliance });
  }

  if (data?.caveat) {
    sections.push({ heading: 'Advisory Disclaimer', body: data.caveat });
  }

  return { meta, sections };
};

export const yieldReport = (data: any, metaIn: Record<string, string>): { sections: ReportSection[]; meta: Record<string, string> } => {
  const yd = data?.yieldDistribution;
  const eco = data?.economics;
  const yg = data?.yieldGap;
  const stages = Array.isArray(data?.growthStageMilestones) ? data.growthStageMilestones : [];

  const meta: Record<string, string> = {
    Feature: 'Yield Forecaster (ICAR Benchmark)',
    ...metaIn,
    'Estimated yield': data?.estimatedYield || (yd?.p50ExpectedTotalQtl ? `${yd.p50ExpectedTotalQtl} Qtl (${yd.p50PerAcreQtl} qtl/ac)` : '—'),
    'MSP / Mandi Benchmark': eco?.mspOrMandiRatePerQtl ? `₹${eco.mspOrMandiRatePerQtl.toLocaleString('en-IN')}/qtl` : '—',
    'Projected Net Profit': eco?.netProfitP50Rs ? `₹${eco.netProfitP50Rs.toLocaleString('en-IN')}` : '—',
    Confidence: String(data?.confidenceScore || '—'),
  };

  const sections: ReportSection[] = [
    {
      heading: 'Executive Summary & 3-Tier Forecast',
      body: yd
        ? [
            `Expected Harvest (P50 Normal): ${yd.p50ExpectedTotalQtl} Quintals (${yd.p50PerAcreQtl} qtl/acre)`,
            `Downside Risk Floor (P10 Stress): ${yd.p10UnfavorableTotalQtl} Quintals (${yd.p10PerAcreQtl} qtl/acre)`,
            `Optimum ICAR Frontier (P90 Target): ${yd.p90OptimumTotalQtl} Quintals (${yd.p90PerAcreQtl} qtl/acre)`,
            `Confidence Rating: ${data?.confidenceScore || 'High (ICAR Grounded)'}`,
            data?.agroZone ? `Agro-Ecological Classification: ${data.agroZone}` : '',
          ].filter(Boolean)
        : `Predicted yield: ${data?.estimatedYield || 'n/a'} (confidence ${data?.confidenceScore || 'n/a'}).`,
    },
  ];

  if (eco) {
    sections.push({
      heading: 'MSP Economic Return Ledger',
      body: [
        `Govt CACP MSP / Market Benchmark: ₹${eco.mspOrMandiRatePerQtl?.toLocaleString('en-IN')}/quintal`,
        `Expected Gross Farm Revenue: ₹${eco.grossRevenueP50Rs?.toLocaleString('en-IN')}`,
        `Estimated Total Cultivation Cost: ₹${eco.estTotalCostRs?.toLocaleString('en-IN')}`,
        `Projected Net Farm Profit: ₹${eco.netProfitP50Rs?.toLocaleString('en-IN')}`,
        `Production Cost per Quintal (Breakeven): ₹${eco.breakevenCostPerQtl?.toLocaleString('en-IN')}/qtl`,
        `Benefit-to-Cost Ratio (B:C): ${eco.benefitCostRatio}:1`,
      ],
    });
  }

  if (yg) {
    sections.push({
      heading: 'Yield Gap Analysis & Limiting Factors',
      body: [
        `Research Demonstration Potential: ${yg.potentialYieldPerAcre} qtl/acre`,
        `Current Expected Harvest: ${yg.actualExpectedPerAcre} qtl/acre`,
        `Identified Yield Gap: ${yg.gapPercent}% below ICAR frontline frontier`,
        yg.limitingFactors?.length ? `Primary Limiting Factors: ${yg.limitingFactors.join(' | ')}` : '',
        yg.bridgingActions?.length ? `Gap Bridging Actions: ${yg.bridgingActions.join(' | ')}` : '',
      ].filter(Boolean),
    });
  }

  if (stages.length) {
    sections.push({
      heading: 'Critical Phenological Growth Stages',
      body: stages.map(
        (s: any) =>
          `• [${s.timingDas || 'Stage'}] ${s.stageName} (Sensitivity: ${s.stressSensitivity}): ${s.managementAction}`
      ),
    });
  }

  sections.push(
    { heading: 'Irrigation & Moisture Management', body: list(data?.irrigationTips).length ? list(data.irrigationTips) : 'None returned.' },
    { heading: 'Weather & Biological Risks', body: list(data?.potentialRisks).length ? list(data.potentialRisks) : 'None returned.' },
    { heading: 'Market Outlook & Disposal Strategy', body: data?.marketOutlook || 'Not provided.' }
  );

  return { sections, meta };
};


export const marketReport = (data: any, crop: string, location: string): { sections: ReportSection[]; meta: Record<string, string> } => {
  const msp = data?.mspBenchmark;
  const spot = data?.currentSpotPrice;
  const rec = data?.recommendedAction;
  const faq = data?.faqQualityStandards;
  const drivers = Array.isArray(data?.policyAndDrivers) ? data.policyAndDrivers : [];
  const mandis = Array.isArray(data?.primaryMandis) ? data.primaryMandis : [];

  const meta: Record<string, string> = {
    Feature: 'Mandi Market Intelligence & APMC Outlook',
    Crop: crop,
    Location: location || 'Regional APMC Hub',
    'Spot Modal Price': spot ? `₹${Number(spot).toLocaleString('en-IN')}/qtl` : '—',
    'CACP MSP Benchmark': msp ? `₹${Number(msp).toLocaleString('en-IN')}/qtl` : 'Non-MSP Commodity',
    'Trade Status': data?.tradeStatus ? String(data.tradeStatus).replace(/_/g, ' ') : 'Active Market Trade',
    Cached: data?.isCached ? 'Yes' : 'Live Verified',
  };

  const sections: ReportSection[] = [
    {
      heading: 'Current Mandi Valuation & Spot Summary',
      body: [
        `Today's Modal Price: ₹${Number(spot || data?.trends?.[2]?.price || 0).toLocaleString('en-IN')} / Quintal`,
        data?.minPriceToday && data?.maxPriceToday ? `Daily Bidding Spread: ₹${data.minPriceToday.toLocaleString('en-IN')} – ₹${data.maxPriceToday.toLocaleString('en-IN')} / Qtl` : '',
        msp ? `Govt Minimum Support Price (MSP): ₹${Number(msp).toLocaleString('en-IN')} / Qtl` : 'Free Market Horticultural / Commercial Pricing',
        data?.mspDiffRs != null
          ? (data.mspDiffRs >= 0
              ? `Market Premium: +₹${data.mspDiffRs.toLocaleString('en-IN')} / Qtl (+${data.mspDiffPercent}%) Above MSP`
              : `Market Discount: -₹${Math.abs(data.mspDiffRs).toLocaleString('en-IN')} / Qtl (${data.mspDiffPercent}%) Below MSP (FCI/NAFED procurement eligible)`)
          : '',
        data?.arrivalPressure ? `Mandi Arrival Velocity: ${String(data.arrivalPressure).replace(/_/g, ' ')}` : '',
        mandis.length ? `Benchmark Reference APMCs: ${mandis.join(', ')}` : '',
      ].filter(Boolean),
    },
  ];

  if (rec) {
    sections.push({
      heading: 'Agronomic Trader Recommendation & Selling Strategy',
      body: [
        `Recommended Directive: ${rec.headline || rec.strategy}`,
        `Optimal Holding Window: ${rec.holdingPeriodDays} Days`,
        rec.projectedNetGainRsPerQtl ? `Projected Net Economic Gain: +₹${rec.projectedNetGainRsPerQtl}/quintal after storage costs` : '',
        `Economic Rationale: ${rec.rationale}`,
      ].filter(Boolean),
    });
  }

  if (Array.isArray(data?.trends) && data.trends.length) {
    sections.push({
      heading: 'Six-Month APMC Wholesale Price Trajectory (₹/Quintal)',
      body: data.trends.map((t: any) => {
        const band = t.minPrice && t.maxPrice ? ` (Band: ₹${t.minPrice.toLocaleString('en-IN')} – ₹${t.maxPrice.toLocaleString('en-IN')})` : '';
        const phaseTag = t.phase ? ` [${t.phase}]` : '';
        const changeTag = t.projectedChangePct ? ` (${t.projectedChangePct >= 0 ? '+' : ''}${t.projectedChangePct}%)` : '';
        return `• ${t.month}${phaseTag}: ₹${Number(t.price || 0).toLocaleString('en-IN')}/qtl${band}${changeTag}`;
      }),
    });
  }

  if (faq) {
    sections.push({
      heading: 'e-NAM & APMC Fair Average Quality (FAQ) Standards',
      body: [
        `Maximum Permissible Moisture: ${faq.maxMoisturePct}% (Drying required if higher to avoid arhtiya cuts)`,
        `Foreign Matter / Inerts Ceiling: ${faq.maxForeignMatterPct}%`,
        `Damaged / Shriveled Grains Limit: ${faq.maxDamagedPct}%`,
        `Commission Agent Advisory: ${faq.advisoryNote}`,
      ],
    });
  }

  if (drivers.length) {
    sections.push({
      heading: 'Market Fundamentals & Government Policy Drivers',
      body: drivers.map((d: string) => `• ${d}`),
    });
  }

  sections.push({
    heading: 'Verified Statutory & Mandi Data Sources',
    body: Array.isArray(data?.sources) && data.sources.length
      ? data.sources.map((s: any) => `${s.title || 'Source'}: ${s.uri || ''}`)
      : ['Agmarknet (agmarknet.gov.in) — Directorate of Marketing & Inspection, MoA&FW'],
  });

  return { sections, meta };
};


export const costReport = (items: any[], total: number, metaIn: Record<string, string>): { sections: ReportSection[]; meta: Record<string, string> } => ({
  meta: { Feature: 'Cost Calculator', ...metaIn, 'Total (₹)': total.toLocaleString('en-IN'), 'Line items': String(items.length) },
  sections: [
    { heading: 'Executive summary', body: `Estimated production cost is ₹${total.toLocaleString('en-IN')} across ${items.length} line items.` },
    {
      heading: 'Cost breakdown',
      body: items.length
        ? items.map((item) => `${item.name || 'Item'} (${item.category || 'Other'}): ₹${Number(item.amount || 0).toLocaleString('en-IN')}`)
        : 'No cost items generated.',
    },
  ],
});

export const radarReport = (scan: any, metaIn?: Record<string, string>): { sections: ReportSection[]; meta: Record<string, string> } => {
  const threats = scan?.threats || [];
  const metrics = scan?.metrics;
  const meta: Record<string, string> = {
    Feature: 'Agro Radar Threat Intelligence',
    Location: scan?.locationLabel || metaIn?.Location || 'Present Location',
    'Overall Threat Level': scan?.overallThreatLevel || 'NORMAL',
    'Active Threats': String(threats.length),
    'Critical Risks': String(scan?.criticalCount ?? threats.filter((t: any) => t.severity === 'CRITICAL').length),
    ...(metaIn || {}),
  };

  const threatDetails = threats.length > 0
    ? threats.map((t: any, i: number) =>
        `[${t.severity}] ${t.title} (${t.code || `THREAT-${i + 1}`})
• Radar Distance: ${t.radarDistanceKm ?? '—'} km (${t.radarQuadrant ?? 'All'} quadrant) | ETA: ${t.timeToImpact || 'Active'}
• Microclimate: ${t.microclimateTelemetry || 'Monitored'}
• Potential Yield Impact: ${t.economicRiskLossPct || 'Variable'}
• Affected Crops: ${(t.affectedCrops || []).join(', ') || 'All crops'}
• ICAR Emergency Protocol:
${(t.mitigationProtocol || []).map((p: string) => `  - ${p}`).join('\n')}`
      ).join('\n\n')
    : 'No severe meteorological, pathological, or pest threats detected within 100km radar horizon.';

  const weatherSnapshot = metrics
    ? `Temperature: ${metrics.tempC}°C (Max ${metrics.maxTempC}°C, Min ${metrics.minTempC}°C)
Relative Humidity: ${metrics.humidityPct}%
Dew Point: ${metrics.dewPointC}°C
Vapor Pressure Deficit (VPD): ${metrics.vpdKpa} kPa
Wind Speed: ${metrics.windSpeedKmh} km/h
Rainfall: Today ${metrics.precipitationTodayMm} mm | 48h Outlook: ${metrics.precipitation48hMm} mm
Atmospheric Condition: ${metrics.condition}`
    : 'Live telemetry captured from IMD / Open-Meteo atmospheric radar feed.';

  const sections: ReportSection[] = [
    {
      heading: 'Executive Radar Threat Assessment',
      body: `Agro Radar 360° scan around ${scan?.locationLabel || 'field location'} identified ${threats.length} threat vectors (${scan?.criticalCount || 0} Critical, ${scan?.warningCount || 0} Warning, ${scan?.advisoryCount || 0} Advisory). Overall Alert Status: ${scan?.overallThreatLevel || 'NORMAL'}.${scan?.synopticOutlook ? ` Synoptic Outlook: ${scan.synopticOutlook}` : ''}`,
    },
    {
      heading: 'Microclimate & Atmospheric Telemetry',
      body: weatherSnapshot,
    },
    {
      heading: 'Detected Threat Dossiers & ICAR Mitigation Protocols',
      body: threatDetails,
    },
  ];

  return { sections, meta };
};

export const earth3dReport = (data: {
  farmCoords: { lat: number; lon: number };
  pinLabel?: string;
  solarSeason: string;
  solarTelemetry: {
    altitudeDeg: number;
    azimuthDeg: number;
    ppfdUmol: number;
    dailyParMol: number;
    slopeGainPct: number;
    dewDryoffTime: string;
    fungalShadeRisk: string;
    optimalPanelTiltDeg: number;
    timeFormatted: string;
  };
  stats?: any;
  headline?: string | null;
  insights?: string[];
  slopeCrops?: string[];
  pocketCrops?: string[];
  laserAdvice?: string | null;
  gravityAdvice?: string | null;
  tractorAdvice?: string | null;
  drainage?: string[];
  floodActions?: string[];
  plan?: string[];
}): { sections: ReportSection[]; meta: Record<string, string> } => {
  const { farmCoords, pinLabel, solarSeason, solarTelemetry, stats } = data;
  const meta: Record<string, string> = {
    Feature: '3D Agri Earth & Heliocentric Solar-Bio Twin',
    Location: stats?.place || pinLabel || `${farmCoords.lat.toFixed(5)}, ${farmCoords.lon.toFixed(5)}`,
    Coordinates: `${farmCoords.lat.toFixed(5)}°N, ${farmCoords.lon.toFixed(5)}°E`,
    Season: solarSeason.toUpperCase(),
    'Solar Time': `${solarTelemetry.timeFormatted} hrs`,
  };

  const sections: ReportSection[] = [
    {
      heading: '3D Heliocentric Solar-Bio & Canopy Dew-Dryoff Twin',
      body: [
        `Sun Altitude / Azimuth: ${solarTelemetry.altitudeDeg}° elevation at ${solarTelemetry.azimuthDeg}° bearing`,
        `Live Photosynthetic Photon Flux Density (PPFD): ${solarTelemetry.ppfdUmol} umol/m2/s`,
        `Daily Slope-Adjusted PAR: ${solarTelemetry.dailyParMol} mol/m2/day (${solarTelemetry.slopeGainPct >= 0 ? '+' : ''}${solarTelemetry.slopeGainPct}% topographic radiation delta)`,
        `Morning Dew Dry-Off Window: ${solarTelemetry.dewDryoffTime} (Fungal Shade Risk: ${solarTelemetry.fungalShadeRisk})`,
        `Optimal Solar-Pump / Agrivoltaic Panel Tilt: ${solarTelemetry.optimalPanelTiltDeg}° facing South`,
      ],
    },
  ];

  if (stats) {
    sections.push({
      heading: '3D DEM Topography & Flood-Pocket Telemetry',
      body: [
        `Elevation Range: ${stats.minElevM} m to ${stats.maxElevM} m (Total Relief: ${stats.reliefM} m)`,
        `Mean Terrain Slope: ${stats.meanSlopePct}% | Primary Drainage Flow Aspect: ${stats.aspect}`,
        `Detected Flood Pockets: ${stats.floodPocketCount} | Erosion Risk: ${stats.erosionRisk} | Waterlog Risk: ${stats.waterlogRisk}`,
        `Gravity Irrigation Head: ${stats.gravityPressureBar} bar (${Math.round(stats.gravityPressureBar * 100)} kPa) — ${stats.gravityHeadRating}`,
        `Laser Land Leveling (ICAR-CSSRI): ${stats.laserLeveling.recommended ? 'Recommended' : 'Optimal Grade'} | Earthwork: ${stats.laserLeveling.cutFillVolumeM3} m3 | Scraper Run: ${stats.laserLeveling.tractorHours} hrs | Water Saved: ~${stats.laserLeveling.waterSavingPct}%`,
        `Tractor Trafficability (${stats.tractorSafety.status}): ${stats.tractorSafety.message}`,
      ],
    });
  }

  if (data.headline) {
    sections.push({
      heading: `AI 3D Terrain Strategy: ${data.headline}`,
      body: (data.insights || []).length ? (data.insights as string[]) : 'AI terrain insights generated for farm coordinates.',
    });
  }

  if ((data.slopeCrops || []).length || (data.pocketCrops || []).length) {
    sections.push({
      heading: 'Topographic Crop Zoning (Ridge vs Flood Pocket)',
      body: [
        ...(data.slopeCrops || []).map((c) => `Ridge / Slope Crop: ${c}`),
        ...(data.pocketCrops || []).map((c) => `Flood Pocket Crop: ${c}`),
      ],
    });
  }

  const ops = [
    data.laserAdvice ? `Laser Leveling Strategy: ${data.laserAdvice}` : '',
    data.gravityAdvice ? `Gravity Mainline Alignment: ${data.gravityAdvice}` : '',
    data.tractorAdvice ? `Machinery Safety: ${data.tractorAdvice}` : '',
  ].filter(Boolean);
  if (ops.length) {
    sections.push({ heading: 'Engineering & Machinery Recommendations', body: ops });
  }

  if ((data.drainage || []).length || (data.floodActions || []).length || (data.plan || []).length) {
    sections.push({
      heading: 'Drainage Bunds & Field Execution Plan',
      body: [...(data.drainage || []), ...(data.floodActions || []), ...(data.plan || [])],
    });
  }

  return { sections, meta };
};

export const mspGapReport = (data: any, metaIn?: Record<string, string>): { sections: ReportSection[]; meta: Record<string, string> } => {
  const crop = data?.crop || 'Crop';
  const msp = Number(data?.officialMspRs || 0);
  const mandi = Number(data?.estMandiModalRs || 0);
  const farmgate = Number(data?.estFarmgateRs || 0);
  const lotQtl = Number(data?.lotQuantityQtl || 50);
  const leakage = Number(data?.rupeeLeakageTotalRs || 0);
  const verdict = data?.verdict || 'Assessed';

  const meta: Record<string, string> = {
    Feature: 'MSP Gap & Procurement Arbitrage Radar',
    Crop: crop,
    Location: data?.location || metaIn?.Location || 'Present Location',
    'Official CCEA MSP': `₹${msp.toLocaleString('en-IN')}/qtl`,
    'APMC Mandi Modal': `₹${mandi.toLocaleString('en-IN')}/qtl`,
    'Est. Farmgate Rate': `₹${farmgate.toLocaleString('en-IN')}/qtl`,
    'Arbitrage Verdict': verdict,
    'Potential Leakage': `₹${leakage.toLocaleString('en-IN')}`,
    'Lot Quantity': `${lotQtl} quintals`,
    ...(metaIn || {}),
  };

  const channelBreakdown = (data?.channels || []).map((ch: any) =>
    `• ${ch.name}:
  Gross Rate: ₹${Number(ch.pricePerQtlRs || 0).toLocaleString('en-IN')}/qtl | Deduction: ₹${ch.transportAndHandlingPerQtlRs || 0}/qtl
  Net Realization: ₹${Number(ch.netRealizationPerQtlRs || 0).toLocaleString('en-IN')}/qtl | Lot Total: ₹${Number(ch.netLotTotalRs || 0).toLocaleString('en-IN')}
  Timeline: ${ch.paymentTimeline || 'Immediate'}
  Pros: ${ch.pros} | Cons: ${ch.cons}`
  ).join('\n\n');

  const faqText = data?.faq
    ? `Max Permissible Moisture: ${data.faq.maxMoisturePct}%
Max Foreign Matter: ${data.faq.maxForeignMatterPct}%
Max Damaged Grains: ${data.faq.maxDamagedPct}%
Quality Note: ${data.faq.advisoryNote}
Grading Checklist:
${(data.faq.gradingChecklist || []).map((item: string) => `  - ${item}`).join('\n')}`
    : 'Standard CCEA FAQ standards apply.';

  const portalText = data?.portal
    ? `Procurement Agency: ${data.primaryAgency || data.portal.agencyName}
State Portal: ${data.portal.portalName} (${data.portal.url})
Toll-Free Helpline: ${data.portal.helpline}
Procurement Schedule: ${data.portal.timeline}`
    : 'Verify with your local District Agriculture / Civil Supplies Office.';

  const sections: ReportSection[] = [
    {
      heading: 'Arbitrage Executive Summary',
      body: `Arbitrage analysis for ${lotQtl} quintals of ${crop} in ${data?.location || 'your area'}. Official CCEA MSP is ₹${msp.toLocaleString('en-IN')}/qtl, APMC Mandi Modal auction price is ₹${mandi.toLocaleString('en-IN')}/qtl, and local village farmgate is ₹${farmgate.toLocaleString('en-IN')}/qtl. Recommended Directive: ${verdict}. Potential Financial Leakage if sold at farmgate: ₹${leakage.toLocaleString('en-IN')}.${data?.verdictDetail ? ` ${data.verdictDetail}` : ''}`,
    },
    {
      heading: '3-Channel Price & Net Realization Ledger',
      body: channelBreakdown || 'No channel data available.',
    },
    {
      heading: 'FCI / NAFED FAQ Quality Specifications',
      body: faqText,
    },
    {
      heading: 'State Procurement Portal & Statutory Machinery',
      body: portalText,
    },
    {
      heading: 'Strategic Action Directives',
      body: (data?.strategicActions || []).map((a: string, i: number) => `${i + 1}. ${a}`).join('\n') || 'Proceed with statutory verification.',
    },
  ];

  return { sections, meta };
};


export const sellStoreReport = (data: any, metaIn?: Record<string, string>): { sections: ReportSection[]; meta: Record<string, string> } => {
  const crop = data?.crop || metaIn?.Crop || 'Wheat';
  const lotQtl = data?.productionQtl || 100;
  const spotPrice = data?.spotPriceRs || 2200;
  const bestGain = data?.netExtraGainOverSpotRs || 0;
  const verdict = data?.verdict || 'Hold in Warehouse';

  const meta: Record<string, string> = {
    Feature: 'Sell vs Store Brain (Post-Harvest Realization)',
    Crop: crop,
    Location: data?.location?.label || metaIn?.Location || 'Present Location',
    'Lot Quantity': `${lotQtl} quintals`,
    'Harvest Spot Price': `₹${spotPrice.toLocaleString('en-IN')}/qtl`,
    'Storage Facility': data?.storageType === 'wdra_scientific' ? 'WDRA Scientific Godown' : 'On-Farm Hermetic',
    'Optimal Horizon': data?.optimalHorizon || '+3 Months',
    'Net Extra Gain': `₹${bestGain.toLocaleString('en-IN')}`,
    'e-NWR Loan Eligible': `₹${(data?.enwrPledge?.eligibleLoanAmountRs || 0).toLocaleString('en-IN')}`,
    'Storage Verdict': verdict,
    ...(metaIn || {}),
  };

  const horizonTable = (data?.horizons || []).map((h: any) =>
    `• ${h.horizonLabel}:
  Projected Price: ₹${h.projectedPriceRs.toLocaleString('en-IN')}/qtl (+${h.expectedAppreciationPct}%)
  Total Carrying Cost: ₹${h.totalCarryingCostRs}/qtl (Rent: ₹${h.storageRentRs}, Int: ₹${h.capitalInterestRs}, Shrinkage: ₹${h.shrinkageLossRs}, Handling: ₹${h.handlingInsuranceRs})
  Break-Even Price: ₹${h.breakEvenPriceRs.toLocaleString('en-IN')}/qtl
  Net Profit: ₹${h.netProfitPerQtlRs}/qtl | Lot Extra Realization: ₹${h.totalNetGainRs.toLocaleString('en-IN')} (ROI: ${h.roiPct}%)`
  ).join('\n\n');

  const enwrText = data?.enwrPledge
    ? `Eligible Loan Amount (75% LTV): ₹${data.enwrPledge.eligibleLoanAmountRs.toLocaleString('en-IN')}
Concessional Interest: ${data.enwrPledge.interestRatePct}% p.a. (Monthly Interest: ₹${data.enwrPledge.monthlyInterestCostRs.toLocaleString('en-IN')})
Net Immediate Cash Unlocked: ₹${data.enwrPledge.netLiquidityReleasedRs.toLocaleString('en-IN')}
Pledge Settlement: ${data.enwrPledge.repaymentNote}
Accredited Repositories: NERL (National E-Repository Limited) / CCRL (CDSL Commodity Repository)`
    : 'Deposit produce at a WDRA-registered godown to generate an e-NWR.';

  const weatherText = `7-Day Rain Total: ${data?.rainNext7Mm || 0} mm | Average Ambient RH: ${data?.avgRh || 0}% | Wet Days: ${data?.wetDays || 0}
Mold Spoilage Risk Index: ${data?.moldRiskIndex || 0}% (${data?.moldRiskLabel || 'Low'})
Solar Sun-Drying Feasibility: ${data?.dryingFeasible ? 'Feasible & Recommended' : 'Restricted — High Moisture Risk'}
Drying Advisory: ${data?.dryingHint || 'Sun-dry lot before bagging.'}`;

  const sections: ReportSection[] = [
    {
      heading: 'Storage Economics Executive Summary',
      body: `Post-harvest decision appraisal for ${lotQtl} quintals of ${crop}. Current spot price: ₹${spotPrice.toLocaleString('en-IN')}/qtl. Strategic Verdict: ${verdict}. Analysis projects an optimal window of ${data?.optimalHorizon || '+3 Months'} generating ₹${bestGain.toLocaleString('en-IN')} net profit above all carrying costs.${data?.verdictDetail ? ` ${data.verdictDetail}` : ''}`,
    },
    {
      heading: 'Multi-Horizon Realization & Carrying Cost Matrix',
      body: horizonTable || 'No horizon calculations available.',
    },
    {
      heading: 'e-NWR Pledge Financing & Instant Liquidity',
      body: enwrText,
    },
    {
      heading: 'Biophysical Spoilage & 7-Day Weather Mold Risk',
      body: weatherText,
    },
    {
      heading: 'Safe Storage Preservation Protocols',
      body: (data?.storageProtocol || []).map((p: string, i: number) => `${i + 1}. ${p}`).join('\n') || 'Condition grain to safe moisture limit before stacking.',
    },
  ];

  return { sections, meta };
};


export const kccPackReport = (data: any, metaIn?: Record<string, string>): { sections: ReportSection[]; meta: Record<string, string> } => {
  const farmer = data?.farmerName || 'Farmer';
  const limit = data?.totalYear1LimitRs || 0;
  const score = data?.readiness?.totalScore || 80;
  const tier = data?.readiness?.tier || 'BANK_READY';

  const meta: Record<string, string> = {
    Feature: 'KCC / Crop Loan Readiness Pack (RBI/NABARD Scale of Finance)',
    Farmer: farmer,
    Location: data?.locationLabel || metaIn?.Location || 'Present Location',
    'Verified Acreage': `${data?.profileAcres || data?.gpsAcres || 2} acres (GIS points: ${data?.plotPoints || 0})`,
    'Year 1 Credit Limit': `₹${limit.toLocaleString('en-IN')}`,
    'Year 5 Sanctioned Limit': `₹${(data?.fiveYearSchedule?.year5Rs || 0).toLocaleString('en-IN')}`,
    'Net Effective Interest Rate': '4.0% p.a. (GoI Subvention)',
    'Annual Interest Savings': `₹${(data?.subvention?.annualSavingsRs || 0).toLocaleString('en-IN')}`,
    'Collateral Requirement': data?.collateralFree ? '100% COLLATERAL-FREE (<= ₹1.60L)' : 'Simple Land Mortgage (> ₹1.60L)',
    'Loan Readiness Score': `${score}/100 [${tier}]`,
    ...(metaIn || {}),
  };

  const sofBreakdown = (data?.cropFinance || []).map((cf: any) =>
    `• ${cf.crop} (${cf.acres} acres @ ₹${cf.sofPerAcreRs.toLocaleString('en-IN')}/acre):
  Component A (Crop Cultivation): ₹${cf.componentA_Rs.toLocaleString('en-IN')}
  Component B (10% Household / Consumption): ₹${cf.componentB_Rs.toLocaleString('en-IN')}
  Component C (20% Asset Maint & Insurance): ₹${cf.componentC_Rs.toLocaleString('en-IN')}
  Year 1 Statutory Limit: ₹${cf.totalYear1Rs.toLocaleString('en-IN')}`
  ).join('\n\n');

  const fiveYearText = data?.fiveYearSchedule
    ? `Year 1 Drawing Limit: ₹${data.fiveYearSchedule.year1Rs.toLocaleString('en-IN')}
Year 2 Limit (+10% step-up): ₹${data.fiveYearSchedule.year2Rs.toLocaleString('en-IN')}
Year 3 Limit (+21% step-up): ₹${data.fiveYearSchedule.year3Rs.toLocaleString('en-IN')}
Year 4 Limit (+33.1% step-up): ₹${data.fiveYearSchedule.year4Rs.toLocaleString('en-IN')}
Year 5 Maximum Sanctioned Limit (+46.4% step-up): ₹${data.fiveYearSchedule.year5Rs.toLocaleString('en-IN')}
Note: Annual escalation is statutory under NABARD norms to protect farmer purchasing power against cost inflation.`
    : 'Standard 5-year revolving credit schedule applies.';

  const subventionText = data?.subvention
    ? `Commercial Benchmark Agricultural Lending Rate: ${data.subvention.benchmarkRatePct}% p.a.
Government of India Interest Subvention: -${data.subvention.goiSubventionPct}% p.a.
Prompt Repayment Incentive (PRI): -${data.subvention.promptRepaymentPct}% p.a.
NET EFFECTIVE INTEREST RATE: ${data.subvention.netEffectiveRatePct}% p.a. (up to ₹3.00 Lakh limit)
Annual Interest at Concessional 4%: ₹${data.subvention.annualInterestRs.toLocaleString('en-IN')}
Annual ₹ Cash Savings vs Commercial Lending: ₹${data.subvention.annualSavingsRs.toLocaleString('en-IN')}`
    : 'Eligible for 4.0% concessional interest rate.';

  const docsAudit = (data?.docs || []).map((d: any) =>
    `• ${d.label} [${d.source === 'app' ? 'Verified from AgroLens' : 'Physical Copy Required'}]: ${d.ready ? 'READY / VERIFIED' : 'PENDING'}`
  ).join('\n');

  const talkingPoints = (data?.talkingPoints || []).map((t: string, i: number) => `${i + 1}. ${t}`).join('\n');

  const sections: ReportSection[] = [
    {
      heading: 'Credit Appraisal Executive Summary',
      body: `Formal agricultural credit appraisal for ${farmer} operating ${data?.profileAcres || data?.gpsAcres || 2} acres. Under official RBI/NABARD Scale of Finance norms, the statutory Year 1 Cash Credit Limit is ₹${limit.toLocaleString('en-IN')}, progressing to a Year 5 sanctioned ceiling of ₹${(data?.fiveYearSchedule?.year5Rs || 0).toLocaleString('en-IN')}. Loan Readiness Score: ${score}/100 (${tier}). Collateral Status: ${data?.collateralNote || 'Hypothecation of crop only.'}`,
    },
    {
      heading: 'Statutory Scale of Finance (Components A, B, C) Breakdown',
      body: sofBreakdown || 'Scale of finance breakdown not calculated.',
    },
    {
      heading: '5-Year Progressive Revolving Limit Schedule',
      body: fiveYearText,
    },
    {
      heading: 'Interest Subvention Scheme (4% Net) & ₹ Savings',
      body: subventionText,
    },
    {
      heading: '100-Point Loan Readiness Scorecard & Document Audit',
      body: `Total Score: ${score}/100 | Tier: ${tier}\nKYC Verification: ${data?.readiness?.kycScore || 0}/25 | Land Cadastral: ${data?.readiness?.landScore || 0}/30 | Agronomic Viability: ${data?.readiness?.agronomicScore || 0}/25 | Financial Compliance: ${data?.readiness?.financialScore || 0}/20\n\nDocument Checklist:\n${docsAudit}`,
    },
    {
      heading: 'Banker Negotiation Talking Points & State Portal Links',
      body: `State Land Record Portal: ${data?.landPortal?.name || 'JanSamarth'} (${data?.landPortal?.url || 'https://www.jansamarth.in'})\n\nBranch Manager Briefing Directives:\n${talkingPoints}`,
    },
  ];

  return { sections, meta };
};


export const powerSlotReport = (data: any, metaIn?: Record<string, string>): { sections: ReportSection[]; meta: Record<string, string> } => {
  const crop = data?.crop || metaIn?.Crop || 'Wheat';
  const acres = data?.acres || 2;
  const powerType = data?.powerType === 'pm_kusum_solar' ? 'PM-KUSUM Solar' : data?.powerType === 'diesel_pump' ? 'Diesel Genset' : 'Grid Feeder (DISCOM)';
  const pumpable = data?.pumpableHours || 0;
  const skipped = data?.skippedHours || 0;
  const delivered = data?.totalLitresDelivered || 0;
  const saved = data?.moneySavedRs || 0;

  const meta: Record<string, string> = {
    Feature: 'Agri Power Slot (Feeder & Solar Irrigation Optimization)',
    Crop: crop,
    Location: data?.location?.label || metaIn?.Location || 'Present Location',
    'Acreage Financed': `${acres} acres`,
    'Power Supply Mode': powerType,
    'Pump Motor Rating': `${data?.pumpSpec?.motorHp || 5} HP Submersible (Head: ${data?.pumpSpec?.totalDynamicHeadM || 45}m)`,
    'Discharge Capacity': `${data?.pumpSpec?.dischargeLpm || 325} LPM (${data?.pumpSpec?.dischargeM3PerHour || 19.5} m³/hr)`,
    '48h Scheduled Pumping': `${pumpable} Hours (${delivered.toLocaleString('en-IN')} Litres)`,
    'Rain-Avoided Skipped Hours': `${skipped} Hours`,
    'Money Saved (Power/Diesel)': `₹${saved.toLocaleString('en-IN')}`,
    '48h Rain Forecast': `${data?.totalRainNext48Mm || 0} mm`,
    ...(metaIn || {}),
  };

  const scheduleBreakdown = (data?.hours || []).filter((h: any) => h.inPowerWindow).slice(0, 16).map((h: any) =>
    `• ${h.hourLabel} [${h.verdictLabel}]: Rain: ${h.rainMm} mm (Prob ${h.rainProbPct}%) | Solar: ${h.solarWm2} W/m² | Delivered: ${h.litresDelivered.toLocaleString('en-IN')} L | ${h.reason}`
  ).join('\n');

  const safetyDirectives = (data?.safetyChecklist || []).map((s: string, i: number) => `${i + 1}. ${s}`).join('\n');

  const sections: ReportSection[] = [
    {
      heading: 'Power Dispatch Executive Summary',
      body: `48-hour irrigation and power dispatch order for ${acres} acres of ${crop}. Power Source: ${powerType}. Pump Specs: ${data?.pumpSpec?.motorHp || 5} HP submersible delivering ${data?.pumpSpec?.dischargeLpm || 325} litres/min. Optimization Engine scheduled ${pumpable} pumpable hours delivering ${delivered.toLocaleString('en-IN')} litres of water, and strategically SKIPPED ${skipped} hours ahead of upcoming rain, saving ₹${saved.toLocaleString('en-IN')} in avoided power/diesel costs and preventing root waterlogging.`,
    },
    {
      heading: 'Chronological Power Window & Pumping Ledger',
      body: scheduleBreakdown || 'No active power window hours logged.',
    },
    {
      heading: 'Avoided Waste & Diesel / Electricity Savings',
      body: `Total Skipped Hours: ${skipped} hrs
Rain Total Next 48h: ${data?.totalRainNext48Mm || 0} mm
Estimated Power/Diesel Cost Avoidance: ₹${saved.toLocaleString('en-IN')}
Irrigation Soil Deficit Remaining: ${data?.irrigationDeficitMm || 0} mm
Net Irrigation Energy Consumed: ${data?.totalPowerKwh || 0} kWh${data?.totalDieselLitres ? ` | Diesel: ${data.totalDieselLitres} L` : ''}`,
    },
    {
      heading: 'Submersible Motor & Electrical Safety Directives',
      body: safetyDirectives || 'Install thermal overload protection.',
    },
  ];

  return { sections, meta };
};


export const iotDroneReport = (data: any, metaIn?: Record<string, string>): { sections: ReportSection[]; meta: Record<string, string> } => {
  const nodes = data?.nodes || [];
  const flights = data?.flights || [];
  const status = data?.flightStatus || 'GO_FLIGHT_OPTIMAL';

  const meta: Record<string, string> = {
    Feature: 'IoT & Drone Telemetry (Precision Sensor Mesh & UAV Analytics)',
    Farm: metaIn?.Farm || 'Farm Holding',
    Location: data?.liveWeatherLabel || metaIn?.Location || 'Present Location',
    'Active IoT Sensor Nodes': `${nodes.length} Nodes Online`,
    'Network Mesh Health': `${data?.networkHealthPct || 92}%`,
    'UAV Flight Safety Status': status === 'GO_FLIGHT_OPTIMAL' ? 'GO (Optimal Flight Window)' : status === 'CAUTION_MARGINAL_WIND' ? 'CAUTION (Marginal Wind)' : 'NO-GO (Weather Restricted)',
    'Logged UAV Missions': `${flights.length} Completed Flights`,
    ...(metaIn || {}),
  };

  const nodeBreakdown = nodes.map((n: any) =>
    `• ${n.nodeId} — ${n.zone} [${n.crop}] (${n.healthTier.toUpperCase()}):
  Soil Moisture (10cm Root): ${n.soilMoisture10cmPct}% | Subsurface (30cm): ${n.soilMoisture30cmPct}% (Field Capacity: ${n.fieldCapacityPct}%, PWP: ${n.wiltingPointPct}%)
  EC Salinity: ${n.ecSalinityDsm} dS/m | Soil Temp: ${n.soilTemperatureC}°C | Soil Water Deficit: ${n.soilWaterDeficitMm} mm
  NPK Active Balance: N ${n.npkKgHa?.n} · P ${n.npkKgHa?.p} · K ${n.npkKgHa?.k} kg/ha
  Telemetry Link: LoRaWAN RSSI ${n.loraRssiDbm} dBm · SNR ${n.loraSnrDb} dB · Battery ${n.batteryPct}%
  ${n.activeAlerts?.length ? `Alerts: ${n.activeAlerts.join('; ')}` : 'Status: Optimal'}`
  ).join('\n\n');

  const flightBreakdown = flights.map((f: any) =>
    `• Mission ${f.id} [${f.missionType}] — ${f.zone} (${f.flightDate}):
  Coverage: ${f.coverageAcres} acres in ${f.durationMinutes} min @ ${f.altitudeM}m AGL (GSD ${f.gsdCmPerPixel} cm/px)
  Multispectral Indices: NDVI ${f.indices?.ndviAvg} · NDRE ${f.indices?.ndreAvg} · MSAVI ${f.indices?.msaviAvg} · CWSI ${f.indices?.cwsiAvg} [${f.indices?.vigorClass}]
  Anomalies Detected: ${f.anomaliesDetected}
  AI Prescriptions:
  ${(f.aiPrescriptions || []).map((p: string) => `  - ${p}`).join('\n')}`
  ).join('\n\n');

  const sections: ReportSection[] = [
    {
      heading: 'IoT Telemetry & UAV Flight Operations Summary',
      body: `Precision agronomic telemetry dossier from ${nodes.length} in-situ LoRaWAN sensor nodes and ${flights.length} multispectral UAV aerial missions. DGCA Flight Window Status: ${status} (${data?.flightStatusReason || 'Wind and ceiling within limits'}). Average canopy vigor: NDVI ${flights[0]?.indices?.ndviAvg || 0.82} (${flights[0]?.indices?.vigorClass || 'Vigorous'}).`,
    },
    {
      heading: 'In-Situ IoT Sensor Mesh Telemetry (Root Water & NPK)',
      body: nodeBreakdown || 'No active sensor nodes logged.',
    },
    {
      heading: 'Multispectral UAV Aerial Mission Analytics',
      body: flightBreakdown || 'No drone flight missions logged.',
    },
    {
      heading: 'DGCA Weather Safety & Flight Envelope Assessment',
      body: `Operational Status: ${status}\nMeteorological Reason: ${data?.flightStatusReason || 'Clear weather window.'}\nSafety Protocols:\n- Wind speed must remain below 18 km/h for centrifugal ULV spray operations.\n- Maintain minimum 30% battery reserve for automated RTH (Return-To-Home) fail-safe.\n- Verify clear visual line of sight (BVLOS permitted only with DGCA Type Certification).`,
    },
  ];

  return { sections, meta };
};


export const sprayWindowReport = (data: any, metaIn?: Record<string, string>): { sections: ReportSection[]; meta: Record<string, string> } => {
  const verdict = data?.now?.verdict || 'CAUTION';
  const meta: Record<string, string> = {
    Feature: 'Spray Window Guard (CIBRC Drift & Weather Safety)',
    Location: data?.location?.label || metaIn?.Location || 'Present Location',
    'Current Window Verdict': verdict === 'GO' ? 'GO (Optimal Spray Conditions)' : verdict === 'NO' ? 'NO-GO (High Drift/Rain Hazard)' : 'CAUTION (Marginal Weather)',
    'Current Wind Speed': `${data?.now?.windKmh ?? 8} km/h`,
    'Delta-T Evaporation Index': `${data?.now?.deltaT ?? 4}°C (${data?.now?.deltaTStatus || 'Ideal'})`,
    'Rain Next 6 Hours': `${data?.now?.rainNext6Mm ?? data?.rainNext6Mm ?? 0} mm`,
    'Recommended Nozzle': data?.now?.recommendedNozzle || 'Air-Induction Low-Drift (AI)',
    'Best Upcoming Slot': data?.bestWindow || data?.nextGo || 'Next 24h',
    ...(metaIn || {}),
  };

  const scheduleText = (data?.hours || []).slice(0, 12).map((h: any) =>
    `• ${h.hourLabel} [${h.verdict}]: Wind: ${h.windKmh} km/h | Rain: ${h.rainMm} mm | Delta-T: ${h.deltaT}°C (${h.deltaTStatus}) | Nozzle: ${h.recommendedNozzle}`
  ).join('\n');

  const guidelines = (data?.cibrcSafetyGuidelines || []).map((g: string, i: number) => `${i + 1}. ${g}`).join('\n');

  const sections: ReportSection[] = [
    {
      heading: 'Agro-Chemical Spray Safety Executive Summary',
      body: `Spray window evaluation for ${data?.location?.label || 'your field'}. Present verdict: ${verdict}. Current wind speed is ${data?.now?.windKmh ?? 8} km/h and Delta-T is ${data?.now?.deltaT ?? 4}°C. Recommended upcoming optimal window: ${data?.bestWindow || data?.nextGo || 'Next daylight slot'}.`,
    },
    {
      heading: 'Delta-T & Atmospheric Inversion Biophysics',
      body: `Delta-T reading: ${data?.now?.deltaT ?? 4}°C (${data?.now?.deltaTStatus || 'Ideal'})\nInversion Risk: ${data?.now?.inversionRisk || 'Low'}\nGuidance: Delta-T between 2°C and 8°C provides optimal droplet survival without rapid evaporation or high drift. Avoid spraying during temperature inversions (still air with smoke trapped low).`,
    },
    {
      heading: '12-Hour Chronological Spray Window Ledger',
      body: scheduleText || 'No chronological hours logged.',
    },
    {
      heading: 'CIBRC Statutory Chemical Safety Directives',
      body: guidelines || 'Follow manufacturer label rates and wear PPE.',
    },
  ];

  return { sections, meta };
};


export const harvestClockReport = (data: any, metaIn?: Record<string, string>): { sections: ReportSection[]; meta: Record<string, string> } => {
  const crop = data?.crop || metaIn?.Crop || 'Wheat';
  const meta: Record<string, string> = {
    Feature: 'Harvest Clock (Crop Maturity & Rain Avoidance)',
    Crop: crop,
    Location: data?.location?.label || metaIn?.Location || 'Present Location',
    'Sowing Date': data?.sowingDate || 'N/A',
    'Days After Sowing (DAS)': `${data?.das || 0} days`,
    'Maturity Percentage': `${data?.maturityPercent || 0}%`,
    'Phenology Stage': data?.phenologyStage || data?.stage || 'Ripening',
    'Harvest Window Advisory': data?.window || 'Hold Harvest',
    '7-Day Rain Total': `${data?.rainNext7Mm || 0} mm (${data?.wetDays || 0} wet days)`,
    'Pre-Harvest Sprouting Risk': data?.preHarvestSproutingRisk || 'Low',
    ...(metaIn || {}),
  };

  const matrixText = (data?.next7Days || []).map((d: any) =>
    `• ${d.dayLabel} [${d.suitability}]: Rain: ${d.rainMm} mm (Prob ${d.rainProb}%) | Sun: ${d.sunHours} hrs | Soil Trafficability: ${d.soilTrafficability} | Drying: ${d.grainDryingPotential}`
  ).join('\n');

  const sections: ReportSection[] = [
    {
      heading: 'Harvest Readiness Executive Summary',
      body: `Harvest timing evaluation for ${crop} at ${data?.location?.label || 'your field'}. Plant development is at ${data?.maturityPercent || 0}% maturity (${data?.phenologyStage || 'Maturity'}). Operational Directive: ${data?.window || 'Plan Combine Harvesting'}. 7-day weather indicates ${data?.rainNext7Mm || 0} mm rain across ${data?.wetDays || 0} wet days.`,
    },
    {
      heading: '7-Day Combine Harvester Trafficability Matrix',
      body: matrixText || 'Daily suitability matrix not generated.',
    },
    {
      heading: 'Pre-Harvest Grain Sprouting & Shattering Risks',
      body: `Pre-Harvest Sprouting Risk: ${data?.preHarvestSproutingRisk || 'Low'}\nGrain Shattering Vulnerability: ${data?.grainShatteringRisk || 'Low'}\nMandi Moisture Advisory: ${data?.mandiMoistureAdvisory || 'Ensure grain moisture is below 12% before APMC auction delivery.'}`,
    },
  ];

  return { sections, meta };
};


export const stubbleCommandReport = (data: any, metaIn?: Record<string, string>): { sections: ReportSection[]; meta: Record<string, string> } => {
  const crop = data?.crop || 'Rice';
  const nextCrop = data?.nextCrop || 'Wheat';
  const acres = data?.acres || 2;
  const meta: Record<string, string> = {
    Feature: 'Stubble Command (Zero-Burn Residue Management)',
    'Harvested Crop': crop,
    'Next Rotation Crop': nextCrop,
    Location: data?.location?.label || metaIn?.Location || 'Present Location',
    'Field Area': `${acres} acres`,
    'Stubble Biomass': `${data?.residueT || Math.round(acres * 2.8)} Metric Tonnes`,
    'Sowing Turnaround Window': `${data?.turnaroundDays || 14} days`,
    'Recommended Pathway': data?.recommendedPathway || 'In-Situ Super Seeder',
    ...(metaIn || {}),
  };

  const machineryText = (data?.machineryOptions || []).map((m: any) =>
    `• ${m.name}: Cost: ₹${m.costPerAcre}/acre | Capacity: ${m.capacityAcresPerDay} ac/day | Subsidy: ${m.subsidyPct}% | ${m.bestUse}`
  ).join('\n');

  const sections: ReportSection[] = [
    {
      heading: 'Zero-Burn Stubble Command Summary',
      body: `Stubble management operational plan for ${acres} acres of ${crop} residue preceding ${nextCrop}. Estimated biomass: ${data?.residueT || Math.round(acres * 2.8)} MT. Turnaround window: ${data?.turnaroundDays || 14} days. Recommended Pathway: ${data?.recommendedPathway || 'In-Situ Super Seeder'}.`,
    },
    {
      heading: 'Custom Hiring Centre (CHC) Machinery Matrix',
      body: machineryText || 'In-situ machinery: Happy Seeder / Super Seeder / Smart Seeder with 50-80% CRM subsidy.',
    },
    {
      heading: 'Soil Carbon & Bio-Decomposer Dynamics',
      body: `Residue C:N Ratio: ${data?.cToNRatio || '80:1'}\nIn-situ mulching adds ~1.2% organic carbon over 3 seasons and saves ₹1,800/acre in basal DAP/Potash fertilizers.`,
    },
  ];

  return { sections, meta };
};


export const claimKitReport = (data: any, metaIn?: Record<string, string>): { sections: ReportSection[]; meta: Record<string, string> } => {
  const crop = data?.crop || 'Wheat';
  const acres = data?.acres || 2;
  const farmer = data?.farmerName || 'Farmer';
  const meta: Record<string, string> = {
    Feature: 'PMFBY Crop Insurance Evidence Claim Pack',
    'Insured Farmer': farmer,
    'Insured Crop': crop,
    Location: data?.location?.label || metaIn?.Location || 'Present Location',
    'Acreage Affected': `${acres} acres`,
    'Calamity Type': data?.calamityType || 'Inundation / Hailstorm',
    '72h Mandatory Intimation': data?.intimationStatus?.within72Hours ? 'VALID (Within 72 Hours)' : 'EXPIRED / URGENT ACTION',
    'Estimated Claim Band': `₹${(data?.financialAssessment?.estimatedClaimMin || 0).toLocaleString('en-IN')} – ₹${(data?.financialAssessment?.estimatedClaimMax || 0).toLocaleString('en-IN')}`,
    ...(metaIn || {}),
  };

  const photoChecklist = (data?.photoAuditChecklist || []).map((p: any) =>
    `• ${p.title}: ${p.requirement}`
  ).join('\n');

  const stepsText = (data?.statutorySubmissionChecklist || []).map((s: any, i: number) =>
    `Step ${i + 1} [${s.step}]: ${s.detail}`
  ).join('\n');

  const sections: ReportSection[] = [
    {
      heading: 'PMFBY Legal Claim Affidavit Summary',
      body: `Formal crop insurance evidence pack for ${farmer} operating ${acres} acres of ${crop} impacted by ${data?.calamityType || 'natural calamity'}. 72-Hour Status: ${data?.intimationStatus?.deadlineMessage || 'File intimation immediately'}. Estimated Claim Valuation: ₹${(data?.financialAssessment?.estimatedClaimMin || 0).toLocaleString('en-IN')} – ₹${(data?.financialAssessment?.estimatedClaimMax || 0).toLocaleString('en-IN')} under DLTC Scale of Finance.`,
    },
    {
      heading: 'Forensic Satellite & Meteorological Proof',
      body: `Past 72h Rain: ${data?.forensicWeather?.past72hRainMm || 0} mm | Max Wind Gust: ${data?.forensicWeather?.maxWindGustKmh || 0} km/h\nEvidence Defense Summary: ${data?.forensicWeather?.weatherEvidenceSummary || 'Recorded extreme precipitation exceeding loss threshold.'}`,
    },
    {
      heading: 'Mandatory 5-Point Geotagged Photo Audit Protocol',
      body: photoChecklist || 'Capture timestamped geotagged photos of damaged crop and standing water.',
    },
    {
      heading: 'Statutory 4-Step Claim Intimation Workflow',
      body: stepsText || '1. Toll-free 14447 intimation -> 2. Bank intimation -> 3. Joint loss survey -> 4. DBT settlement.',
    },
  ];

  return { sections, meta };
};


const headline = (value: unknown) => String(value ?? 'n/a');

export const combinedFarmReport = () => {
  const sections: ReportSection[] = [];
  const present: string[] = [];
  const highlights: string[] = [];
  const disease = getLastAnalysis(FEATURE_KEYS.disease);
  const soil = getLastAnalysis(FEATURE_KEYS.soil);
  const yieldData = getLastAnalysis(FEATURE_KEYS.yield);
  const market = getLastAnalysis(FEATURE_KEYS.market);
  const cost = getLastAnalysis(FEATURE_KEYS.cost);
  const irrigation = getLastAnalysis(FEATURE_KEYS.irrigation);
  const radar = getLastAnalysis(FEATURE_KEYS.radar);
  const mspGap = getLastAnalysis(FEATURE_KEYS.mspGap);
  const sellStore = getLastAnalysis(FEATURE_KEYS.sellStore);
  const kccPack = getLastAnalysis(FEATURE_KEYS.kccPack);
  const powerSlot = getLastAnalysis(FEATURE_KEYS.powerSlot);
  const iotDrone = getLastAnalysis(FEATURE_KEYS.iotDrone);
  const sprayWindow = getLastAnalysis(FEATURE_KEYS.sprayWindow);
  const harvestClock = getLastAnalysis(FEATURE_KEYS.harvestClock);
  const stubbleCommand = getLastAnalysis(FEATURE_KEYS.stubbleCommand);
  const claimKit = getLastAnalysis(FEATURE_KEYS.claimKit);

  if (disease?.payload) {
    present.push('Disease Scanner');
    const d = disease.payload;
    highlights.push(`Disease Scanner: ${headline(d.diagnosis)} (${Math.round((d.confidence || 0) * 100)}% confidence).`);
    sections.push(...diseaseReport(d).sections.map((s) => ({ ...s, heading: `Disease Scanner — ${s.heading}` })));
  }
  if (soil?.payload) {
    present.push('Soil Analysis');
    const d = soil.payload;
    highlights.push(`Soil Analysis: health ${headline(d.healthScore)}/100, type ${headline(d.soilType)} at ${headline(d._location)}.`);
    sections.push(...soilReport(d, d._location).sections.map((s) => ({ ...s, heading: `Soil Analysis — ${s.heading}` })));
  }
  if (yieldData?.payload) {
    present.push('Yield Forecaster');
    const d = yieldData.payload;
    highlights.push(`Yield Forecaster: ${headline(d.estimatedYield)} for ${headline(d._crop)} on ${headline(d._area)} acres at ${headline(d._location)}.`);
    sections.push(...yieldReport(d, {
      Crop: headline(d._crop),
      Area: headline(d._area),
      'Soil type': headline(d._soilType),
      Location: headline(d._location),
    }).sections.map((s) => ({ ...s, heading: `Yield Forecaster — ${s.heading}` })));
  }
  if (market?.payload) {
    present.push('Market Prices');
    const d = market.payload;
    const latest = Array.isArray(d.trends) && d.trends[0] ? `${d.trends[0].month}: Rs. ${Number(d.trends[0].price || 0).toLocaleString('en-IN')}/qtl` : 'no price series';
    highlights.push(`Market Prices: ${headline(d._crop)} at ${headline(d._location)} — ${latest}.`);
    sections.push(...marketReport(d, d._crop || 'Crop', d._location || '—').sections.map((s) => ({ ...s, heading: `Market Prices — ${s.heading}` })));
  }
  if (cost?.payload) {
    present.push('Cost Calculator');
    const items = cost.payload.items || [];
    const total = items.reduce((sum: number, i: any) => sum + (i.amount || 0), 0);
    highlights.push(`Cost Calculator: Rs. ${total.toLocaleString('en-IN')} for ${headline(cost.payload.crop)} on ${headline(cost.payload.landSize)} acres at ${headline(cost.payload.location)}.`);
    sections.push(...costReport(items, total, {
      Crop: headline(cost.payload.crop),
      Area: `${headline(cost.payload.landSize)} acres`,
      Location: headline(cost.payload.location),
    }).sections.map((s) => ({ ...s, heading: `Cost Calculator — ${s.heading}` })));
  }
  if (irrigation?.payload) {
    present.push('Irrigation Engine');
    const d = irrigation.payload;
    highlights.push(`Irrigation: ${headline(d.crop)} at ${headline(d.location?.label)} — irrigate ${headline(d.today?.irrigateMm)} mm today, 48h rain ${headline(d.rainNext48Mm)} mm, urea ${d.ureaAlert?.active ? 'DELAYED' : 'clear'}.`);
    sections.push(
      { heading: 'Irrigation Engine — urea alert', body: headline(d.ureaAlert?.detail) },
      { heading: 'Irrigation Engine — today', body: `Irrigate ${headline(d.today?.irrigateMm)} mm, urea ${headline(d.today?.ureaKg)} kg/acre, stage ${headline(d.stage?.name)} (${headline(d.stage?.gdd)} GDD).` },
    );
  }
  if (radar?.payload) {
    present.push('Agro Radar');
    const r = radar.payload;
    highlights.push(`Agro Radar: ${headline(r.overallThreatLevel)} alert level at ${headline(r.locationLabel)} (${r.criticalCount || 0} critical, ${r.threats?.length || 0} total threats).`);
    sections.push(...radarReport(r).sections.map((s) => ({ ...s, heading: `Agro Radar — ${s.heading}` })));
  }
  if (mspGap?.payload) {
    present.push('MSP Gap Radar');
    const m = mspGap.payload;
    highlights.push(`MSP Gap Radar: ${headline(m.verdict)} for ${headline(m.crop)} — MSP Rs. ${m.officialMspRs}/qtl vs Farmgate Rs. ${m.estFarmgateRs}/qtl (Leakage: Rs. ${(m.rupeeLeakageTotalRs || 0).toLocaleString('en-IN')}).`);
    sections.push(...mspGapReport(m).sections.map((s) => ({ ...s, heading: `MSP Gap Radar — ${s.heading}` })));
  }
  if (sellStore?.payload) {
    present.push('Sell vs Store Brain');
    const s = sellStore.payload;
    highlights.push(`Sell vs Store: ${headline(s.verdict)} for ${headline(s.crop)} — Optimal window ${headline(s.optimalHorizon)} (Extra Gain: Rs. ${(s.netExtraGainOverSpotRs || 0).toLocaleString('en-IN')}).`);
    sections.push(...sellStoreReport(s).sections.map((sec) => ({ ...sec, heading: `Sell vs Store — ${sec.heading}` })));
  }
  if (kccPack?.payload) {
    present.push('KCC / Loan Readiness Pack');
    const k = kccPack.payload;
    highlights.push(`KCC Readiness: Rs. ${(k.totalYear1LimitRs || 0).toLocaleString('en-IN')} limit, Score ${k.readiness?.totalScore || 0}/100 [${headline(k.readiness?.tier)}], 4% GoI subvention.`);
    sections.push(...kccPackReport(k).sections.map((sec) => ({ ...sec, heading: `KCC Loan Pack — ${sec.heading}` })));
  }
  if (powerSlot?.payload) {
    present.push('Agri Power Slot');
    const p = powerSlot.payload;
    highlights.push(`Agri Power Slot: ${p.pumpableHours || 0} pump hrs, ${p.skippedHours || 0} skipped hrs ahead of rain (Saved Rs. ${(p.moneySavedRs || 0).toLocaleString('en-IN')}).`);
    sections.push(...powerSlotReport(p).sections.map((sec) => ({ ...sec, heading: `Agri Power Slot — ${sec.heading}` })));
  }
  if (iotDrone?.payload) {
    present.push('IoT & Drone Telemetry');
    const io = iotDrone.payload;
    highlights.push(`IoT & Drone: ${io.nodes?.length || 0} sensor nodes online (${io.networkHealthPct || 92}% mesh health), UAV status ${headline(io.flightStatus)}.`);
    sections.push(...iotDroneReport(io).sections.map((sec) => ({ ...sec, heading: `IoT & Drone — ${sec.heading}` })));
  }
  if (sprayWindow?.payload) {
    present.push('Spray Window Guard');
    const sp = sprayWindow.payload;
    highlights.push(`Spray Window: ${headline(sp.now?.verdict)} at ${headline(sp.location?.label)} — Wind ${sp.now?.windKmh ?? 8} km/h, Delta-T ${sp.now?.deltaT ?? 4}°C.`);
    sections.push(...sprayWindowReport(sp).sections.map((sec) => ({ ...sec, heading: `Spray Window — ${sec.heading}` })));
  }
  if (harvestClock?.payload) {
    present.push('Harvest Clock');
    const hc = harvestClock.payload;
    highlights.push(`Harvest Clock: ${headline(hc.crop)} at ${headline(hc.maturityPercent)}% maturity (${headline(hc.window)}).`);
    sections.push(...harvestClockReport(hc).sections.map((sec) => ({ ...sec, heading: `Harvest Clock — ${sec.heading}` })));
  }
  if (stubbleCommand?.payload) {
    present.push('Stubble Command');
    const st = stubbleCommand.payload;
    highlights.push(`Stubble Command: ${headline(st.crop)} (${st.acres} ac, ~${st.residueT} MT) -> ${headline(st.recommendedPathway)}.`);
    sections.push(...stubbleCommandReport(st).sections.map((sec) => ({ ...sec, heading: `Stubble Command — ${sec.heading}` })));
  }
  if (claimKit?.payload) {
    present.push('Claim Pack (PMFBY)');
    const ck = claimKit.payload;
    highlights.push(`PMFBY Claim: ${headline(ck.crop)} (${ck.calamityType}) — Claim Est Rs. ${(ck.financialAssessment?.estimatedClaimMin || 0).toLocaleString('en-IN')}-${(ck.financialAssessment?.estimatedClaimMax || 0).toLocaleString('en-IN')}.`);
    sections.push(...claimKitReport(ck).sections.map((sec) => ({ ...sec, heading: `PMFBY Claim — ${sec.heading}` })));
  }

  return { present, sections, highlights };
};

const toPdfText = (value: string) =>
  value
    .replace(/₹/g, 'Rs.')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, '-')
    .replace(/•/g, '-')
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '?');

const pdfEscape = (value: string) =>
  toPdfText(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

const wrapLine = (text: string, maxChars: number): string[] => {
  const words = toPdfText(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
};

type PdfLine = { text: string; size: number; gap?: number };

const buildPdfBytes = (lines: PdfLine[]): Uint8Array => {
  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 48;
  const usable = pageWidth - margin * 2;
  const objects: string[] = [];
  const pageStreams: string[] = [];
  let y = pageHeight - margin;
  let stream = 'BT\n/F1 11 Tf\n';

  const flushPage = () => {
    stream += 'ET\n';
    pageStreams.push(stream);
    stream = 'BT\n/F1 11 Tf\n';
    y = pageHeight - margin;
  };

  for (const line of lines) {
    const maxChars = Math.max(24, Math.floor(usable / (line.size * 0.5)));
    const wrapped = wrapLine(line.text, maxChars);
    const lineH = line.size + 4;
    for (const part of wrapped) {
      if (y < margin + 24) flushPage();
      stream += `/F1 ${line.size} Tf\n1 0 0 1 ${margin} ${y.toFixed(1)} Tm\n(${pdfEscape(part)}) Tj\n`;
      y -= lineH;
    }
    y -= line.gap ?? 2;
  }
  flushPage();

  const fontObj = 3;
  const firstPageObj = 4;
  const kids = pageStreams.map((_, i) => `${firstPageObj + i * 2} 0 R`).join(' ');
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${kids}] /Count ${pageStreams.length} >>`;
  objects[fontObj] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';

  pageStreams.forEach((content, i) => {
    const pageObj = firstPageObj + i * 2;
    const contentObj = pageObj + 1;
    objects[pageObj] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontObj} 0 R >> >> /Contents ${contentObj} 0 R >>`;
    objects[contentObj] = `<< /Length ${content.length} >>\nstream\n${content}endstream`;
  });

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 1; i < objects.length; i++) {
    if (!objects[i]) continue;
    offsets[i] = pdf.length;
    pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xref = pdf.length;
  const maxObj = objects.length - 1;
  pdf += `xref\n0 ${maxObj + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= maxObj; i++) {
    pdf += `${String(offsets[i] || 0).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${maxObj + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(pdf);
};

export const downloadPdfReport = (opts: {
  title: string;
  subtitle?: string;
  meta?: Record<string, string>;
  sections: ReportSection[];
  filename: string;
}) => {
  const generatedAt = new Date().toLocaleString('en-IN');
  const lines: PdfLine[] = [
    { text: 'AGROLENS AI  -  PRECISION FARMING REPORT', size: 10, gap: 6 },
    { text: opts.title, size: 18, gap: 6 },
    { text: opts.subtitle || 'Detailed summation of AI analysis', size: 11, gap: 8 },
    { text: `Generated: ${generatedAt}`, size: 10, gap: 12 },
  ];

  Object.entries(opts.meta || {}).forEach(([key, value]) => {
    lines.push({ text: `${key}: ${value}`, size: 11, gap: 2 });
  });
  lines.push({ text: ' ', size: 8, gap: 8 });

  opts.sections.forEach((section) => {
    lines.push({ text: section.heading, size: 13, gap: 6 });
    const body = Array.isArray(section.body) ? section.body : [section.body];
    body.forEach((item) => {
      lines.push({ text: `- ${item}`, size: 11, gap: 3 });
    });
    lines.push({ text: ' ', size: 8, gap: 8 });
  });

  lines.push({
    text: 'Advisory only. Confirm chemical dosages with a local agronomist / KVK before field application.',
    size: 9,
    gap: 4,
  });

  const bytes = buildPdfBytes(lines);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${opts.filename.replace(/\.pdf$/i, '')}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
};
