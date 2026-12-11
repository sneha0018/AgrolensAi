# -*- coding: utf-8 -*-
r"""
Publication-Quality Vector SVG Figures for AgroLensAI Research Paper
"""

FIGURE_1_ARCH_SVG = r"""
<div class="figure-container">
<svg viewBox="0 0 950 310" width="100%" height="310" xmlns="http://www.w3.org/2000/svg" style="background:#fcfcfc; border:1px solid #d0d7de; border-radius:6px;">
  <defs>
    <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0969da" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#0969da" stop-opacity="0.02"/>
    </linearGradient>
    <linearGradient id="greenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1a7f37" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#1a7f37" stop-opacity="0.02"/>
    </linearGradient>
    <linearGradient id="purpleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8250df" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#8250df" stop-opacity="0.02"/>
    </linearGradient>
    <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#424a53"/>
    </marker>
  </defs>

  <text x="475" y="20" text-anchor="middle" font-family="sans-serif" font-size="11.5" font-weight="700" fill="#24292f">FIGURE 1: AgroLensAI Full-Stack 4-Tier System Architecture, 22-Module Ecosystem &amp; Zero-Trust Data Engineering Flow</text>

  <!-- TIER 1: EDGE CLIENT & OFFLINE TIER -->
  <rect x="15" y="32" width="305" height="266" rx="7" fill="url(#blueGrad)" stroke="#0969da" stroke-width="1.5"/>
  <rect x="15" y="32" width="305" height="24" rx="7" fill="#0969da"/>
  <text x="167" y="48" text-anchor="middle" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#ffffff">TIER 1 &amp; 2: REACT 18 PWA (22 MODULES) &amp; EDGE DB</text>

  <rect x="25" y="62" width="285" height="46" rx="4" fill="#ffffff" stroke="#0969da"/>
  <text x="33" y="76" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#0969da">A. Core Clinical &amp; Agronomic Suite (6 Modules)</text>
  <text x="33" y="89" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; DiseaseDetector &bull; SoilAnalysis &bull; YieldForecaster</text>
  <text x="33" y="101" font-family="sans-serif" font-size="7.3" fill="#57606a">&bull; MarketPrices &bull; IrrigationEngine &bull; AgroRadar (Pest/Spore)</text>

  <rect x="25" y="113" width="285" height="46" rx="4" fill="#ffffff" stroke="#0969da"/>
  <text x="33" y="127" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#0969da">B. Decide-AI &amp; Farm Economics Suite (6 Modules)</text>
  <text x="33" y="140" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; MSP Gap Radar &bull; Sell vs. Store Brain &bull; KCC Loan Appraisal</text>
  <text x="33" y="152" font-family="sans-serif" font-size="7.3" fill="#57606a">&bull; Agri Power Slot &bull; CostCalculator &bull; WorkFieldProducts</text>

  <rect x="25" y="164" width="285" height="46" rx="4" fill="#ffffff" stroke="#0969da"/>
  <text x="33" y="178" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#0969da">C. 3D GIS, IoT/UAV &amp; Multilingual Suite (10 Modules)</text>
  <text x="33" y="191" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; AgriEarth3D &bull; FieldGISMapper &bull; FieldPlotScout &bull; IoTDroneTelemetry</text>
  <text x="33" y="203" font-family="sans-serif" font-size="7.3" fill="#57606a">&bull; CropGrowthSimulator &bull; VoiceAssistant (11 Langs) &bull; GovSchemes &bull; KVK</text>

  <rect x="25" y="216" width="285" height="56" rx="4" fill="#ffebe9" stroke="#cf222e" stroke-width="1.2"/>
  <text x="33" y="231" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#cf222e">D. Autonomous Offline Engine (indexedDB.ts + Service Worker)</text>
  <text x="33" y="244" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; 50MB Local Encrypted IndexedDB &bull; 150+ Disease Inverted Index</text>
  <text x="33" y="256" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; Jaccard-Dice Regex Scorer (12.4 ms) &bull; Combined PDF Report Engine</text>
  <text x="167" y="288" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="700" fill="#0969da">&check; 14 Client Service Engines + AES-GCM-256 Local Storage</text>

  <!-- Arrow 1 -> 2 -->
  <line x1="320" y1="145" x2="355" y2="145" stroke="#424a53" stroke-width="1.6" marker-end="url(#arrow)"/>
  <text x="337" y="137" text-anchor="middle" font-family="sans-serif" font-size="7" font-weight="600" fill="#24292f">HTTPS</text>
  <text x="337" y="157" text-anchor="middle" font-family="sans-serif" font-size="6.8" fill="#57606a">Gzip/JSON</text>

  <!-- TIER 3: EXPRESS GATEWAY & DATA ENGINEERING -->
  <rect x="360" y="32" width="295" height="266" rx="7" fill="url(#greenGrad)" stroke="#1a7f37" stroke-width="1.5"/>
  <rect x="360" y="32" width="295" height="24" rx="7" fill="#1a7f37"/>
  <text x="507" y="48" text-anchor="middle" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#ffffff">TIER 3: EXPRESS GATEWAY &amp; DATA ENGINEERING</text>

  <rect x="370" y="62" width="275" height="46" rx="4" fill="#ffffff" stroke="#1a7f37"/>
  <text x="378" y="76" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#1a7f37">1. Security &amp; Zero-Trust Zod Boundary (validators.ts)</text>
  <text x="378" y="89" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; Helmet CSP + Rate-Limiter (60 req/m API, 20 req/m AI Proxy)</text>
  <text x="378" y="101" font-family="sans-serif" font-size="7.3" fill="#57606a">&bull; Physical Bounds: 3.0 &le; pH &le; 11.0, Land &gt; 0, MIME Whitelist</text>

  <rect x="370" y="113" width="275" height="46" rx="4" fill="#ffffff" stroke="#1a7f37"/>
  <text x="378" y="127" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#1a7f37">2. 11 Hardened REST API Proxy Routes (server.ts)</text>
  <text x="378" y="140" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; /api/ai/disease-detect, /soil-analyze, /yield-forecast, /market-predict</text>
  <text x="378" y="152" font-family="sans-serif" font-size="7.3" fill="#57606a">&bull; /cost-estimate, /dashboard-insights, /semantic-faq, /farming-tips</text>

  <rect x="370" y="164" width="275" height="46" rx="4" fill="#ffffff" stroke="#1a7f37"/>
  <text x="378" y="178" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#1a7f37">3. 5-Partition NodeCache &amp; SRTM Batcher (cache.ts)</text>
  <text x="378" y="191" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; marketCache (6h) &bull; aiCache (1h) &bull; tipsCache (24h) &bull; weatherCache (30m)</text>
  <text x="378" y="203" font-family="sans-serif" font-size="7.3" fill="#57606a">&bull; elevationCache (24h TTL) + &le;70-Point Coordinate Chunking</text>

  <rect x="370" y="216" width="275" height="56" rx="4" fill="#dafbe1" stroke="#1a7f37" stroke-width="1.2"/>
  <text x="378" y="231" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#1a7f37">4. 5-Gate Clinical Guardrail &amp; Stoichiometry Post-Processor</text>
  <text x="378" y="244" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; Gate 1 Non-Plant Filter (S_bot &ge; 65) &bull; Gate 2 Zero-Spray Shield</text>
  <text x="378" y="256" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; Gate 3 ICAR Matrix &bull; Gate 4 CIBRC 15L Clamp &bull; Gate 5 Recovery</text>
  <text x="507" y="288" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="700" fill="#1a7f37">&check; Deterministic Regulatory &amp; Chemical Compliance</text>

  <!-- Arrow 2 -> 3 -->
  <line x1="655" y1="145" x2="690" y2="145" stroke="#424a53" stroke-width="1.6" marker-end="url(#arrow)"/>
  <text x="672" y="137" text-anchor="middle" font-family="sans-serif" font-size="7" font-weight="600" fill="#24292f">22s RPC</text>
  <text x="672" y="157" text-anchor="middle" font-family="sans-serif" font-size="6.8" fill="#57606a">Failover</text>

  <!-- TIER 4: CLOUD AI & TELEMETRY -->
  <rect x="695" y="32" width="240" height="266" rx="7" fill="url(#purpleGrad)" stroke="#8250df" stroke-width="1.5"/>
  <rect x="695" y="32" width="240" height="24" rx="7" fill="#8250df"/>
  <text x="815" y="48" text-anchor="middle" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#ffffff">TIER 4: FOUNDATION AI &amp; GEO APIS</text>

  <rect x="705" y="62" width="220" height="52" rx="4" fill="#ffffff" stroke="#8250df" stroke-width="1.2"/>
  <text x="713" y="77" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#8250df">Primary: Gemini 3.8 Flash</text>
  <text x="713" y="90" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; Multimodal Leaf &amp; Soil Vision Tensor</text>
  <text x="713" y="102" font-family="sans-serif" font-size="7.3" fill="#57606a">&bull; Structured JSON Schema Enforcement</text>

  <rect x="705" y="120" width="220" height="46" rx="4" fill="#ffffff" stroke="#8250df"/>
  <text x="713" y="134" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#8250df">Fallback: Gemini 3.5 Flash-Lite</text>
  <text x="713" y="147" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; Automatic 22.0s Timeout Interceptor</text>
  <text x="713" y="159" font-family="sans-serif" font-size="7.3" fill="#57606a">&bull; 99.95% Cloud RPC High Availability</text>

  <rect x="705" y="172" width="220" height="46" rx="4" fill="#ffffff" stroke="#8250df"/>
  <text x="713" y="186" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#8250df">Google Search RAG Grounding</text>
  <text x="713" y="199" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; Intra-Day APMC Mandi Modal Prices</text>
  <text x="713" y="211" font-family="sans-serif" font-size="7.3" fill="#57606a">&bull; Verified Clickable Citation URLs</text>

  <rect x="705" y="224" width="220" height="48" rx="4" fill="#ffffff" stroke="#8250df"/>
  <text x="713" y="238" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#8250df">Open-Meteo &amp; NASA SRTM DEM</text>
  <text x="713" y="251" font-family="sans-serif" font-size="7.3" fill="#24292f">&bull; Live FAO-56 ET₀, Wind, RH &amp; Dew Point</text>
  <text x="713" y="263" font-family="sans-serif" font-size="7.3" fill="#57606a">&bull; 3D Watershed Elevation &amp; Slope Mesh</text>
  <text x="815" y="288" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="700" fill="#8250df">&check; Grounded Multi-Source Telemetry</text>
</svg>
<div class="figure-caption"><b>Figure 1:</b> Complete 4-Tier System Architecture and Data Engineering Topology of AgroLensAI showing all 22 client modules, 14 service engines, 50MB IndexedDB offline engine, Express gateway, Zod boundary validators, 5-partition NodeCache, 5-Gate clinical pipeline, and dual-model cloud failover.</div>
</div>
"""

FIGURE_2_PIPELINE_SVG = r"""
<div class="figure-container">
<svg viewBox="0 0 950 240" width="100%" height="240" xmlns="http://www.w3.org/2000/svg" style="background:#fcfcfc; border:1px solid #d0d7de; border-radius:6px;">
  <defs>
    <marker id="arrow2" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#424a53"/>
    </marker>
  </defs>

  <text x="475" y="22" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#24292f">FIGURE 2: 5-Tier Deterministic Clinical Verification &amp; Anti-Hallucination Pipeline</text>

  <!-- Stage 0: Input -->
  <rect x="20" y="45" width="130" height="75" rx="6" fill="#f6f8fa" stroke="#d0d7de" stroke-width="1.2"/>
  <text x="85" y="68" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#24292f">Multimodal Input</text>
  <text x="85" y="85" text-anchor="middle" font-family="sans-serif" font-size="8" fill="#57606a">Leaf Image (I) +</text>
  <text x="85" y="98" text-anchor="middle" font-family="sans-serif" font-size="8" fill="#57606a">Symptoms (x_sym)</text>

  <line x1="150" y1="82" x2="185" y2="82" stroke="#424a53" stroke-width="1.5" marker-end="url(#arrow2)"/>

  <!-- Gate 1: Non-Plant Rejection -->
  <rect x="190" y="45" width="135" height="75" rx="6" fill="#ddf4ff" stroke="#0969da" stroke-width="1.2"/>
  <text x="257" y="65" text-anchor="middle" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#0969da">GATE 1: BOTANICAL</text>
  <text x="257" y="78" text-anchor="middle" font-family="sans-serif" font-size="8" fill="#24292f">Domain Classifier</text>
  <text x="257" y="94" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#57606a">Score S_bot &ge; 65.0 ?</text>
  <text x="257" y="107" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#57606a">Taxonomic Validation</text>

  <line x1="325" y1="82" x2="360" y2="82" stroke="#424a53" stroke-width="1.5" marker-end="url(#arrow2)"/>

  <!-- Gate 2: Healthy Leaf Zero-Spray Shield -->
  <rect x="365" y="45" width="135" height="75" rx="6" fill="#dafbe1" stroke="#1a7f37" stroke-width="1.2"/>
  <text x="432" y="65" text-anchor="middle" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#1a7f37">GATE 2: ZERO-SPRAY</text>
  <text x="432" y="78" text-anchor="middle" font-family="sans-serif" font-size="8" fill="#24292f">Healthy Leaf Shield</text>
  <text x="432" y="94" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#57606a">Severity == 0.0 ?</text>
  <text x="432" y="107" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#57606a">Nullify Chemical Prescriptions</text>

  <line x1="500" y1="82" x2="535" y2="82" stroke="#424a53" stroke-width="1.5" marker-end="url(#arrow2)"/>

  <!-- Gate 3: ICAR Validation -->
  <rect x="540" y="45" width="135" height="75" rx="6" fill="#fff8c5" stroke="#9a6700" stroke-width="1.2"/>
  <text x="607" y="65" text-anchor="middle" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#9a6700">GATE 3: ICAR VALIDATION</text>
  <text x="607" y="78" text-anchor="middle" font-family="sans-serif" font-size="8" fill="#24292f">Phenological Matrix</text>
  <text x="607" y="94" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#57606a">Pathogen-Crop Match</text>
  <text x="607" y="107" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#57606a">Contradiction Filter</text>

  <line x1="675" y1="82" x2="710" y2="82" stroke="#424a53" stroke-width="1.5" marker-end="url(#arrow2)"/>

  <!-- Gate 4 & 5: CIBRC Clamping & Output -->
  <rect x="715" y="45" width="215" height="75" rx="6" fill="#fbefff" stroke="#8250df" stroke-width="1.2"/>
  <text x="822" y="65" text-anchor="middle" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#8250df">GATE 4 &amp; 5: CIBRC CLAMPING</text>
  <text x="822" y="78" text-anchor="middle" font-family="sans-serif" font-size="8" fill="#24292f">Statutory Knapsack Dosage Clamping</text>
  <text x="822" y="94" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#57606a">D &le; D_CIBRC_max &bull; 15L Knapsack Ratio</text>
  <text x="822" y="107" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#57606a">Unprocessable Image Handler</text>

  <!-- Downward Rejections -->
  <line x1="257" y1="120" x2="257" y2="160" stroke="#cf222e" stroke-width="1.5" marker-end="url(#arrow2)"/>
  <rect x="180" y="165" width="155" height="50" rx="4" fill="#ffebe9" stroke="#cf222e"/>
  <text x="257" y="183" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#cf222e">FALSE INFO DETECTED</text>
  <text x="257" y="198" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#24292f">Interactive Shield Shown</text>
  <text x="257" y="209" text-anchor="middle" font-family="sans-serif" font-size="7" fill="#57606a">Zero Hallucinated Spray</text>

  <line x1="432" y1="120" x2="432" y2="160" stroke="#1a7f37" stroke-width="1.5" marker-end="url(#arrow2)"/>
  <rect x="365" y="165" width="135" height="50" rx="4" fill="#dafbe1" stroke="#1a7f37"/>
  <text x="432" y="183" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#1a7f37">ZERO CHEMICAL SPRAY</text>
  <text x="432" y="198" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#24292f">100% Organic Prophylactic</text>
  <text x="432" y="209" text-anchor="middle" font-family="sans-serif" font-size="7" fill="#57606a">Zero Input Expenditure</text>

  <!-- Output Success -->
  <line x1="822" y1="120" x2="822" y2="160" stroke="#8250df" stroke-width="1.5" marker-end="url(#arrow2)"/>
  <rect x="735" y="165" width="175" height="50" rx="4" fill="#ffffff" stroke="#8250df" stroke-width="1.2"/>
  <text x="822" y="183" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#8250df">CERTIFIED CLINICAL RECORD</text>
  <text x="822" y="198" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#24292f">Truth-Verified Badge Displayed</text>
  <text x="822" y="209" text-anchor="middle" font-family="sans-serif" font-size="7" fill="#57606a">Calibrated Knapsack Prescriptions</text>
</svg>
<div class="figure-caption"><b>Figure 2:</b> Multi-Gate Clinical Anti-Hallucination Pipeline detailing botanical domain filtering, healthy leaf zero-spray shielding, ICAR phenological verification, and statutory CIBRC knapsack dosage clamping.</div>
</div>
"""

FIGURE_3_SOIL_SVG = r"""
<div class="figure-container">
<svg viewBox="0 0 950 200" width="100%" height="200" xmlns="http://www.w3.org/2000/svg" style="background:#fcfcfc; border:1px solid #d0d7de; border-radius:6px;">
  <defs>
    <marker id="arrow3" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#424a53"/>
    </marker>
  </defs>

  <text x="475" y="22" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#24292f">FIGURE 3: Closed-Loop Soil Physicochemical Stoichiometry &amp; Remediation Decision Tree</text>

  <!-- Input Vector -->
  <rect x="25" y="45" width="170" height="135" rx="6" fill="#f6f8fa" stroke="#d0d7de" stroke-width="1.2"/>
  <text x="110" y="68" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#24292f">Soil Sensor / Lab Vector</text>
  <text x="40" y="90" font-family="sans-serif" font-size="8" fill="#57606a">&bull; Potentiometric pH (1:2.5)</text>
  <text x="40" y="106" font-family="sans-serif" font-size="8" fill="#57606a">&bull; Electrical Conductivity (EC)</text>
  <text x="40" y="122" font-family="sans-serif" font-size="8" fill="#57606a">&bull; Walkley-Black Organic Carbon</text>
  <text x="40" y="138" font-family="sans-serif" font-size="8" fill="#57606a">&bull; Available N, P, K &amp; Micronutrients</text>
  <text x="40" y="154" font-family="sans-serif" font-size="8" fill="#57606a">&bull; Land Area (A) &amp; Target Yield (Y_t)</text>

  <line x1="195" y1="112" x2="245" y2="112" stroke="#424a53" stroke-width="1.5" marker-end="url(#arrow3)"/>

  <!-- Decision Fork: pH -->
  <polygon points="310,75 375,112 310,149 245,112" fill="#fff8c5" stroke="#9a6700" stroke-width="1.2"/>
  <text x="310" y="110" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#9a6700">Soil pH</text>
  <text x="310" y="122" text-anchor="middle" font-family="sans-serif" font-size="8" fill="#24292f">Boundary?</text>

  <!-- Branch 1: Acidic -->
  <line x1="310" y1="75" x2="310" y2="45" stroke="#cf222e" stroke-width="1.5"/>
  <line x1="310" y1="45" x2="430" y2="45" stroke="#cf222e" stroke-width="1.5" marker-end="url(#arrow3)"/>
  <text x="360" y="40" text-anchor="middle" font-family="sans-serif" font-size="7.5" font-weight="600" fill="#cf222e">pH &lt; 5.5 (Acidic)</text>

  <rect x="435" y="25" width="240" height="50" rx="4" fill="#ffebe9" stroke="#cf222e"/>
  <text x="445" y="42" font-family="sans-serif" font-size="9" font-weight="700" fill="#cf222e">SMP Buffer Lime Equilibrium (Eq. 6)</text>
  <text x="445" y="56" font-family="sans-serif" font-size="7.5" fill="#24292f">Neutralize Al&#179;&#8314; &bull; Agricultural Lime (CaCO&#8323;)</text>
  <text x="445" y="68" font-family="sans-serif" font-size="7.5" fill="#57606a">Dolomite (CaMg(CO&#8323;)&#8322;) for Mg/Ca balance</text>

  <!-- Branch 2: Neutral -->
  <line x1="375" y1="112" x2="430" y2="112" stroke="#1a7f37" stroke-width="1.5" marker-end="url(#arrow3)"/>
  <text x="402" y="106" text-anchor="middle" font-family="sans-serif" font-size="7.5" font-weight="600" fill="#1a7f37">Optimal</text>

  <rect x="435" y="87" width="240" height="50" rx="4" fill="#dafbe1" stroke="#1a7f37"/>
  <text x="445" y="104" font-family="sans-serif" font-size="9" font-weight="700" fill="#1a7f37">STCR N-P-K Stoichiometry</text>
  <text x="445" y="118" font-family="sans-serif" font-size="7.5" fill="#24292f">Olsen-P &amp; Ammonium Acetate K calibration</text>
  <text x="445" y="130" font-family="sans-serif" font-size="7.5" fill="#57606a">Urea, DAP, MOP split basal + top-dressing</text>

  <!-- Branch 3: Alkaline / Sodic -->
  <line x1="310" y1="149" x2="310" y2="180" stroke="#8250df" stroke-width="1.5"/>
  <line x1="310" y1="180" x2="430" y2="180" stroke="#8250df" stroke-width="1.5" marker-end="url(#arrow3)"/>
  <text x="360" y="175" text-anchor="middle" font-family="sans-serif" font-size="7.5" font-weight="600" fill="#8250df">pH &gt; 8.5 (Sodic)</text>

  <rect x="435" y="155" width="240" height="40" rx="4" fill="#fbefff" stroke="#8250df"/>
  <text x="445" y="170" font-family="sans-serif" font-size="9" font-weight="700" fill="#8250df">ESP Gypsum Mass-Balance (Eq. 5)</text>
  <text x="445" y="184" font-family="sans-serif" font-size="7.5" fill="#24292f">Displace Na&#8314; &bull; Agricultural Gypsum (CaSO&#8324;)</text>

  <!-- Aggregated Output Schedule -->
  <line x1="675" y1="112" x2="725" y2="112" stroke="#424a53" stroke-width="1.5" marker-end="url(#arrow3)"/>
  <rect x="730" y="45" width="195" height="135" rx="6" fill="#ddf4ff" stroke="#0969da" stroke-width="1.2"/>
  <text x="827" y="68" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#0969da">Targeted Soil Schedule</text>
  <text x="745" y="90" font-family="sans-serif" font-size="8" fill="#24292f">&bull; Exact Basal Tonnage (t/ha)</text>
  <text x="745" y="106" font-family="sans-serif" font-size="8" fill="#24292f">&bull; Pre-Planting Leaching Flush</text>
  <text x="745" y="122" font-family="sans-serif" font-size="8" fill="#24292f">&bull; Organic Carbon Restoration</text>
  <text x="745" y="138" font-family="sans-serif" font-size="8" fill="#24292f">&bull; Chelated Micronutrient Schedule</text>
  <text x="745" y="154" font-family="sans-serif" font-size="8" fill="#1a7f37">&check; Lab Chemistry Verified</text>
</svg>
<div class="figure-caption"><b>Figure 3:</b> Closed-loop stoichiometric soil remediation decision tree illustrating Shoemaker-McLean-Pratt lime kinetics, ESP-driven gypsum kinetics, and target-yield STCR macronutrient balancing.</div>
</div>
"""
