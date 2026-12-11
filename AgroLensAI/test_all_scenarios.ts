const BASE_URL = 'http://localhost:3000';

// Helpers
const solidWhitePng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

// 48x48 truecolor PNG representing a healthy green foliage specimen
const greenLeafPng = 'iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAIAAADYYG7QAAAAQUlEQVR4nO3OQQ0AIAwAsWmZXUzjguPRpAI6e/Yrkw+EhISE6oGQkJBQPRASEhKqB0JCQkL1QEhISKgeCAkJPXYBD21Ham8bvfMAAAAASUVORK5CYII=';

interface TestResult {
  category: string;
  scenario: string;
  status: 'PASSED' | 'FAILED';
  details?: string;
  durationMs: number;
}

const results: TestResult[] = [];

async function recordTest(category: string, scenario: string, fn: () => Promise<void>) {
  const t0 = Date.now();
  process.stdout.write(`[${category}] ${scenario} ... `);
  try {
    await fn();
    const durationMs = Date.now() - t0;
    console.log(`PASSED ✓ (${durationMs}ms)`);
    results.push({ category, scenario, status: 'PASSED', durationMs });
  } catch (err: any) {
    const durationMs = Date.now() - t0;
    console.log(`FAILED ✗ (${durationMs}ms)\n  -> ${err.message}`);
    results.push({ category, scenario, status: 'FAILED', details: err.message, durationMs });
  }
}

async function runScenarioEvaluations() {
  console.log('================================================================');
  console.log('   AGROLENS AI - DEEP EXHAUSTIVE SCENARIO AUDIT & VERIFICATION');
  console.log('================================================================\n');

  // =================================================================
  // CATEGORY 1: PLANT DISEASE DETECTION & FALSE INFORMATION SHIELD
  // =================================================================
  console.log('--- 1. Plant Disease Diagnostic Scenarios ---');

  await recordTest('Disease Scanner', 'Scenario 1A: Non-plant image rejection (False Info Guard)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/disease-detect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base64Image: solidWhitePng,
        mimeType: 'image/png',
        crop: 'Wheat',
        language: 'en',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    if (!body.success) throw new Error('API returned success=false');
    const d = body.data;
    if (d.isPlant !== false) throw new Error(`Expected isPlant=false, got ${d.isPlant}`);
    if (!d.truthVerification?.falseInformationDetected) throw new Error('Expected falseInformationDetected=true');
    if (d.truthVerification?.hallucinationRisk !== 'HIGH') throw new Error(`Expected hallucinationRisk=HIGH, got ${d.truthVerification?.hallucinationRisk}`);
    if (d.confidence !== 0) throw new Error(`Expected confidence=0 on non-plant, got ${d.confidence}`);
  });

  await recordTest('Disease Scanner', 'Scenario 1B: Healthy leaf detection (Zero unnecessary chemical spray)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/disease-detect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base64Image: greenLeafPng,
        mimeType: 'image/png',
        crop: 'Tomato',
        userDescription: 'Completely green, healthy vegetative leaf with no spots',
        language: 'en',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    if (!body.success) throw new Error('API returned success=false');
    const d = body.data;
    if (!d.truthVerification) throw new Error('Missing truthVerification metadata');
    // If identified as plant, chemical control must be null or zero needed
    if (d.isPlant) {
      if (d.chemicalControl !== null && d.chemicalControl?.molecule !== 'None needed') {
        throw new Error(`Healthy/small sample should not prescribe aggressive chemicals: ${JSON.stringify(d.chemicalControl)}`);
      }
    }
  });

  await recordTest('Disease Scanner', 'Scenario 1C: Input Validation Error on missing image payload', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/disease-detect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base64Image: 'too_short',
        mimeType: 'image/png',
      }),
    });
    if (res.status !== 400) throw new Error(`Expected HTTP 400 on invalid payload, got ${res.status}`);
    const body: any = await res.json();
    if (body.success !== false) throw new Error('Expected success=false');
  });

  await recordTest('Disease Scanner', 'Scenario 1D: Unsupported MIME type rejection', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/disease-detect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base64Image: solidWhitePng,
        mimeType: 'application/pdf',
      }),
    });
    if (res.status !== 400) throw new Error(`Expected HTTP 400 for application/pdf, got ${res.status}`);
  });

  // =================================================================
  // CATEGORY 2: SOIL CHEMISTRY & HEALTH CARD (SHC) SCENARIOS
  // =================================================================
  console.log('\n--- 2. Soil Health & Chemistry Scenarios ---');

  await recordTest('Soil Analysis', 'Scenario 2A: Balanced Neutral Soil (pH 7.2 Optimal)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/soil-analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inputs: {
          crop: 'Wheat',
          ph: 7.2,
          ec: '0.45 dS/m',
          nitrogen: 'Medium (320 kg/ha)',
          phosphorus: 'Medium (35 kg/ha)',
          potassium: 'High (340 kg/ha)',
          organicMatter: '0.62%',
          soilType: 'Alluvial Loam',
          location: 'Punjab, India',
        },
        language: 'en',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    const d = body.data;
    if (d.ph !== 7.2) throw new Error(`Expected pH 7.2, got ${d.ph}`);
    if (!d.truthVerification || d.truthVerification.hallucinationRisk !== 'ZERO') {
      throw new Error(`Expected ZERO hallucination risk on optimal soil`);
    }
    if (!Array.isArray(d.fertilizerPlan) || d.fertilizerPlan.length === 0) {
      throw new Error('Expected fertilizer split plan');
    }
  });

  await recordTest('Soil Analysis', 'Scenario 2B: Strongly Acidic Soil (pH 4.8 Lime/Dolomite Requirement)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/soil-analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inputs: {
          crop: 'Paddy',
          ph: 4.8,
          nitrogen: 'Low (190 kg/ha)',
          phosphorus: 'Low (12 kg/ha)',
          potassium: 'Medium (160 kg/ha)',
          soilType: 'Laterite Soil',
          location: 'Assam, India',
        },
        language: 'en',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    const d = body.data;
    if (d.ph !== 4.8) throw new Error(`Expected pH 4.8, got ${d.ph}`);
    const hasLime = d.soilAmendments?.some((a: any) => 
      a.amendment.toLowerCase().includes('lime') || a.amendment.toLowerCase().includes('dolomite')
    ) || d.recommendations?.some((r: string) => r.toLowerCase().includes('lime'));
    if (!hasLime) throw new Error('Acidic soil must prescribe Agricultural Lime/Dolomite');
  });

  await recordTest('Soil Analysis', 'Scenario 2C: Strongly Alkaline Sodic Soil (pH 9.1 Gypsum Requirement)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/soil-analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inputs: {
          crop: 'Mustard',
          ph: 9.1,
          nitrogen: 'Low (150 kg/ha)',
          phosphorus: 'Medium (28 kg/ha)',
          potassium: 'High (360 kg/ha)',
          soilType: 'Saline Sodic Soil',
          location: 'Haryana, India',
        },
        language: 'en',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    const d = body.data;
    if (d.ph !== 9.1) throw new Error(`Expected pH 9.1, got ${d.ph}`);
    const hasGypsum = d.soilAmendments?.some((a: any) => 
      a.amendment.toLowerCase().includes('gypsum')
    ) || d.recommendations?.some((r: string) => r.toLowerCase().includes('gypsum'));
    if (!hasGypsum) throw new Error('Sodic soil must prescribe Agricultural Gypsum (CaSO4)');
  });

  await recordTest('Soil Analysis', 'Scenario 2D: Extreme pH Rejection (<3.0 or >11.0 Boundary Check)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/soil-analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inputs: {
          ph: 1.5, // Biologically impossible for soil
          crop: 'Wheat',
        },
        language: 'en',
      }),
    });
    if (res.status !== 400) throw new Error(`Expected HTTP 400 for extreme pH 1.5, got ${res.status}`);
  });

  // =================================================================
  // CATEGORY 3: YIELD FORECASTER SCENARIOS
  // =================================================================
  console.log('\n--- 3. Yield Forecasting Scenarios ---');

  await recordTest('Yield Forecaster', 'Scenario 3A: Assured Irrigation High-Yield Potential', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/yield-forecast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        crop: 'Wheat',
        landSize: '3',
        soilType: 'Alluvial Loam',
        location: 'Punjab',
        language: 'en',
        irrigation: 'Assured Tubewell / Canal',
        sowingWindow: 'Timely Sown',
        seedVariety: 'Certified HYV / Hybrid',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    const d = body.data;
    const yd = d.yieldDistribution;
    if (!yd) throw new Error('Missing yieldDistribution');
    if (yd.p90OptimumTotalQtl <= yd.p10UnfavorableTotalQtl) {
      throw new Error(`Inverted distribution: P90 (${yd.p90OptimumTotalQtl}) <= P10 (${yd.p10UnfavorableTotalQtl})`);
    }
    if (yd.p50PerAcreQtl < 14 || yd.p50PerAcreQtl > 30) {
      throw new Error(`P50 per acre yield out of ICAR wheat bounds (14-30 qtl/acre): got ${yd.p50PerAcreQtl}`);
    }
  });

  await recordTest('Yield Forecaster', 'Scenario 3B: Rainfed / Dryland Water-Stress Penalization', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/yield-forecast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        crop: 'Bajra',
        landSize: '2',
        soilType: 'Sandy Loam',
        location: 'Rajasthan',
        language: 'en',
        irrigation: 'Rainfed / Dryland',
        sowingWindow: 'Late Sown',
        seedVariety: 'Desi / Farmer Saved',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    const d = body.data;
    if (!d.yieldDistribution) throw new Error('Missing yield distribution in dryland scenario');
    // Late sown + rainfed should have lower yield than assured
    if (d.yieldDistribution.p50PerAcreQtl > 25) {
      throw new Error(`Rainfed late Bajra yield unreasonably high: ${d.yieldDistribution.p50PerAcreQtl}`);
    }
  });

  await recordTest('Yield Forecaster', 'Scenario 3C: Invalid Negative/Zero Land Size Rejection', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/yield-forecast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        crop: 'Wheat',
        landSize: '-5',
        soilType: 'Clay',
      }),
    });
    if (res.status !== 400) throw new Error(`Expected HTTP 400 for negative land size, got ${res.status}`);
  });

  // =================================================================
  // CATEGORY 4: MARKET PREDICTOR & WHOLESALE MANDI TRENDS
  // =================================================================
  console.log('\n--- 4. Market & Wholesale Mandi Scenarios ---');

  await recordTest('Market Predictor', 'Scenario 4A: Grains (Wheat in Punjab Mandis)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/market-predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ crop: 'Wheat', location: 'Punjab', language: 'en' }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    if (!body.success || !Array.isArray(body.data?.trends) || body.data.trends.length < 3) {
      throw new Error(`Insufficient market trend months: ${JSON.stringify(body.data)}`);
    }
  });

  await recordTest('Market Predictor', 'Scenario 4B: Cash Crop (Cotton in Gujarat Mandis)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/market-predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ crop: 'Cotton', location: 'Gujarat', language: 'en' }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    if (!body.success) throw new Error('Failed cotton market trend prediction');
  });

  await recordTest('Market Predictor', 'Scenario 4C: 6-Hour In-Memory Cache Verification', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/market-predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ crop: 'Wheat', location: 'Punjab', language: 'en' }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    if (body.cached !== true) {
      throw new Error(`Expected cached=true on immediate duplicate call, got ${body.cached}`);
    }
  });

  // =================================================================
  // CATEGORY 5: WEATHER ALERTS & 3D ELEVATION TOPOGRAPHY
  // =================================================================
  console.log('\n--- 5. Meteorological & Spatial Scenarios ---');

  await recordTest('Weather Alerts', 'Scenario 5A: Arid High-Heat Zone (Thar Desert, Rajasthan)', async () => {
    const res = await fetch(`${BASE_URL}/api/weather-alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lat: 26.9157, lon: 70.9083 }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (typeof data.temp !== 'number') throw new Error('Expected numeric temp');
  });

  await recordTest('Weather Alerts', 'Scenario 5B: Heavy Monsoon Coastal Zone (Kochi, Kerala)', async () => {
    const res = await fetch(`${BASE_URL}/api/weather-alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lat: 9.9312, lon: 76.2673 }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (typeof data.temp !== 'number' || typeof data.rain48 !== 'number') {
      throw new Error('Invalid meteorological metrics');
    }
  });

  await recordTest('Elevation API', 'Scenario 5C: Sub-70 Coordinate Batching & Altitude Interpolation', async () => {
    const lats = [31.1048, 31.1052, 31.1056, 31.1060];
    const lons = [77.1734, 77.1738, 77.1742, 77.1746];
    const res = await fetch(`${BASE_URL}/api/elevation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lats, lons }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (!Array.isArray(data.elevation) || data.elevation.length !== 4) {
      throw new Error(`Expected 4 altitude points, got ${data.elevation?.length}`);
    }
    // Shimla elevations should be > 1500 meters
    const avgElev = data.elevation.reduce((a: number, b: number) => a + b, 0) / 4;
    if (avgElev < 1000) throw new Error(`Unexpected low elevation for Shimla: ${avgElev}m`);
  });

  // =================================================================
  // CATEGORY 6: SEMANTIC FAQ & MULTILINGUAL AGRONOMY ADVISORY
  // =================================================================
  console.log('\n--- 6. Agronomy Knowledge & Advisory Scenarios ---');

  await recordTest('Semantic FAQ', 'Scenario 6A: Pest Crisis Advisory (Pink Bollworm in Cotton)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/semantic-faq`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'How to manage pink bollworm attack in Bt cotton during square formation stage?',
        language: 'en',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    if (!body.data?.answer || body.data.answer.length < 50) {
      throw new Error('Expected thorough clinical answer on pink bollworm management');
    }
  });

  await recordTest('Semantic FAQ', 'Scenario 6B: Multilingual Regional Query (Hindi)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/semantic-faq`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'गेहूं की बुवाई के समय डीएपी और यूरिया की सही मात्रा क्या होनी चाहिए?',
        language: 'hi',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    if (!body.data?.answer) throw new Error('Expected Hindi answer');
  });

  // =================================================================
  // CATEGORY 7: LIVE DASHBOARD INSIGHTS & MANDI TICKER
  // =================================================================
  console.log('\n--- 7. Live Dashboard Insights & Mandi Ticker Scenarios ---');

  await recordTest('Dashboard Insights', 'Scenario 7A: Multi-Crop Mandi Ticker & Daily Intelligence', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/dashboard-insights`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: 'Punjab, India',
        language: 'en',
        extraCrops: ['Wheat', 'Paddy', 'Mustard', 'Potato'],
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const body: any = await res.json();
    if (!body.success || !body.data?.ticker || !Array.isArray(body.data.ticker)) {
      throw new Error('Missing ticker array in dashboard insights');
    }
  });

  console.log('\n================================================================');
  const passedCount = results.filter(r => r.status === 'PASSED').length;
  const failedCount = results.filter(r => r.status === 'FAILED').length;
  console.log(`TOTAL SCENARIOS EVALUATED: ${results.length}`);
  console.log(`PASSED: ${passedCount} ✓ | FAILED: ${failedCount} ✗`);
  console.log('================================================================\n');

  if (failedCount > 0) {
    console.error('Audit failed with errors.');
    process.exit(1);
  } else {
    console.log('ALL SCENARIOS PASSED WITH 100% SUCCESS AND CALIBRATED ACCURACY.');
  }
}

runScenarioEvaluations().catch((err) => {
  console.error('Fatal audit failure:', err);
  process.exit(1);
});
