
const BASE_URL = 'http://localhost:3000';

async function runTestSuite() {
  console.log('====================================================');
  console.log('   AGROLENS AI - FULL SYSTEM AUDIT & INTEGRITY CHECK');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(name: string, fn: () => Promise<void>) {
    process.stdout.write(`[TEST] ${name} ... `);
    try {
      await fn();
      console.log('PASSED ✓');
      passed++;
    } catch (e: any) {
      console.log(`FAILED ✗\n  Error: ${e.message}\n`);
      failed++;
    }
  }

  // 1. Health Endpoint
  await test('GET /api/health', async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (data.status !== 'ok' || !data.geminiConfigured) {
      throw new Error(`Unexpected health payload: ${JSON.stringify(data)}`);
    }
  });

  // 2. Cache Stats Endpoint
  await test('GET /api/cache-stats', async () => {
    const res = await fetch(`${BASE_URL}/api/cache-stats`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (!data.weather || !data.market || !data.ai) {
      throw new Error(`Missing cache metrics: ${JSON.stringify(data)}`);
    }
  });

  // 3. Weather Alerts Endpoint (Punjab coordinates)
  await test('POST /api/weather-alerts (Punjab coordinates)', async () => {
    const res = await fetch(`${BASE_URL}/api/weather-alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lat: 30.9010, lon: 75.8573 }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (typeof data.temp !== 'number' || typeof data.rain48 !== 'number') {
      throw new Error(`Invalid weather response: ${JSON.stringify(data)}`);
    }
  });

  // 4. Elevation Mesh API
  await test('POST /api/elevation (Topography grid)', async () => {
    const res = await fetch(`${BASE_URL}/api/elevation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lats: [30.901, 30.902, 30.903],
        lons: [75.857, 75.858, 75.859],
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (!Array.isArray(data.elevation) || data.elevation.length !== 3) {
      throw new Error(`Invalid elevation payload: ${JSON.stringify(data)}`);
    }
  });

  // 5. Input Validation Rejection (Negative test)
  await test('Validation Boundary Check (Invalid Coordinates)', async () => {
    const res = await fetch(`${BASE_URL}/api/weather-alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lat: 999, lon: 999 }),
    });
    if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    const data: any = await res.json();
    if (data.success !== false) throw new Error(`Expected success: false`);
  });

  // 6. Semantic FAQ AI
  await test('POST /api/ai/semantic-faq (Agronomy Knowledge)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/semantic-faq`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'What is the optimal sowing depth for wheat in Punjab?',
        language: 'en',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (!data.success || !data.data?.answer) {
      throw new Error(`Invalid FAQ response: ${JSON.stringify(data)}`);
    }
  });

  // 7. Daily Farming Tips AI
  await test('POST /api/ai/farming-tips (Regional Advisory)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/farming-tips`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: 'Ludhiana, Punjab',
        season: 'Rabi',
        language: 'en',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (!data.success || !Array.isArray(data.data?.seasonalAdvice)) {
      throw new Error(`Invalid tips payload: ${JSON.stringify(data)}`);
    }
  });

  // 8. Market Price Predictor AI
  await test('POST /api/ai/market-predict (Wheat APMC)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/market-predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        crop: 'Wheat',
        location: 'Punjab',
        language: 'en',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (!data.success || !Array.isArray(data.data?.trends)) {
      throw new Error(`Invalid market prediction: ${JSON.stringify(data)}`);
    }
  });

  // 9. Cost Estimation AI
  await test('POST /api/ai/cost-estimate (1 Acre Paddy)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/cost-estimate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        crop: 'Paddy',
        landSize: '1',
        location: 'Haryana',
        language: 'en',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (!data.success || !Array.isArray(data.data?.items)) {
      throw new Error(`Invalid cost estimate: ${JSON.stringify(data)}`);
    }
  });

  // 10. Soil Analysis with Truth Verification
  await test('POST /api/ai/soil-analyze (SHC & Truth Verification Check)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/soil-analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inputs: {
          crop: 'Wheat',
          ph: 7.2,
          nitrogen: 'Medium (310 kg/ha)',
          phosphorus: 'Low (18 kg/ha)',
          potassium: 'High (340 kg/ha)',
          soilType: 'Alluvial Loam',
          location: 'Punjab',
        },
        language: 'en',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (!data.success || !data.data?.truthVerification) {
      throw new Error(`Missing truthVerification in soil analysis: ${JSON.stringify(data)}`);
    }
    if (data.data.truthVerification.hallucinationRisk !== 'ZERO') {
      throw new Error(`Expected ZERO hallucination risk for verified input`);
    }
  });

  // 11. Yield Forecaster with ICAR Ground Truth
  await test('POST /api/ai/yield-forecast (ICAR Ground Truth Check)', async () => {
    const res = await fetch(`${BASE_URL}/api/ai/yield-forecast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        crop: 'Wheat',
        landSize: '2',
        soilType: 'Alluvial Loam',
        location: 'Punjab',
        language: 'en',
        irrigation: 'Assured Tubewell / Canal',
        sowingWindow: 'Timely Sown',
        seedVariety: 'Certified HYV / Hybrid',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (!data.success || !data.data?.yieldDistribution) {
      throw new Error(`Invalid yield forecast response: ${JSON.stringify(data)}`);
    }
  });

  // 12. Disease Detector False Information Guardrail Test (Non-plant image)
  await test('POST /api/ai/disease-detect (False Information / Non-Plant Image Guardrail)', async () => {
    const solidColorPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
    const res = await fetch(`${BASE_URL}/api/ai/disease-detect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base64Image: solidColorPng,
        mimeType: 'image/png',
        crop: 'Wheat',
        language: 'en',
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data: any = await res.json();
    if (!data.success || !data.data?.truthVerification) {
      throw new Error(`Invalid disease detection response: ${JSON.stringify(data)}`);
    }
    // Must successfully identify as non-plant
    if (data.data.isPlant !== false || !data.data.truthVerification.falseInformationDetected) {
      throw new Error(`Expected non-plant safe rejection, got: ${JSON.stringify(data.data)}`);
    }
  });

  console.log('\n====================================================');
  console.log(`TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================');

  if (failed > 0) process.exit(1);
}

runTestSuite().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
