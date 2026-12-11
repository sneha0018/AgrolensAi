# -*- coding: utf-8 -*-
r"""
50-Page Dissertation: Chapter 10 (Software Engineering, Implementation & Component Walkthrough)
Department of Computer Science and Engineering (AIML), AMC Engineering College
"""

CHAPTER_10_HTML = r"""
<h2>10. Complete Software Engineering &amp; Component Walkthrough</h2>
<p>
This chapter presents a granular engineering walkthrough of the production software architecture of AgroLensAI, detailing the client-side component hierarchy, reactive state management paradigms, server-side middleware chains, TypeScript data models, and RESTful API request/response contracts.
</p>

<h3>10.1 Frontend Component Architecture &amp; Glassmorphic Interface Design</h3>
<p>
The user-facing client is organized into modular React 18 functional components adhering to single-responsibility design principles. The primary operational modules encompass:
</p>
<ul>
    <li><b>DiseaseDetector Component (<code>components/DiseaseDetector.tsx</code>):</b> Manages dual image capture pathways (hardware camera stream access and filesystem gallery selection), executes client-side WebP image compression to minimize cellular bandwidth, renders the interactive <b>False Information Detected Shield</b> upon out-of-domain rejection, and displays the <b>Clinical Truth &amp; Anti-Hallucination Verified Badge</b> featuring active ingredient safety metrics.</li>
    <li><b>SoilAnalysis Component (<code>components/SoilAnalysis.tsx</code>):</b> Features an interactive electrochemical data entry console accepting laboratory soil test parameters (pH, EC, Organic Carbon, available N-P-K), executes real-time client-side bounds verification, displays the <b>Soil Chemistry &amp; Lab Truth Verified Card</b>, and computes site-specific Agricultural Gypsum ($GR$) and Limestone ($LR$) dosages.</li>
    <li><b>YieldForecaster Component (<code>components/YieldForecaster.tsx</code>):</b> Interacts with micro-climatic APIs and user parcel acreage inputs, executes hydrological moisture stress simulations, displays the <b>ICAR Agronomic Ground-Truth Guardrail Badge</b>, and renders dynamic Recharts visualizations partitioning potential, water-limited, and actual yields.</li>
    <li><b>MarketPredictor Component (<code>components/MarketPredictor.tsx</code>):</b> Visualizes real-time APMC wholesale Mandi price trends, executes Haversine transport friction calculations, plots 15-day forward price forecasts with confidence intervals, and provides direct clickable source verification links.</li>
    <li><b>AgriEarth3D Component (<code>components/AgriEarth3D.tsx</code>):</b> Harnesses WebGL and MapLibre GL to render 3D digital elevation models and satellite ortho-mosaics, allowing farmers to inspect field slope contours, drainage runoff vectors, and micro-watershed boundaries.</li>
</ul>

<h3>10.2 TypeScript Data Models &amp; Strong Typing Interfaces</h3>
<p>
To guarantee complete compile-time safety and eliminate runtime type errors across both frontend and backend tiers, AgroLensAI formalizes its data contracts into comprehensive TypeScript interfaces (<code>types.ts</code>):
</p>

<div class="algorithm-box">
<div class="alg-title">Listing 10.1: Core TypeScript Data Interfaces (types.ts)</div>
<div class="alg-code">
<b>export interface</b> DiseaseAnalysisResult {<br>
&nbsp;&nbsp;diseaseName: string;<br>
&nbsp;&nbsp;scientificName: string;<br>
&nbsp;&nbsp;confidence: number; <span style="color:#6e7781;">// Normalized scale [0.0 - 1.0]</span><br>
&nbsp;&nbsp;severity: string; <span style="color:#6e7781;">// "Low" | "Moderate" | "Severe" | "Healthy"</span><br>
&nbsp;&nbsp;severityScore: number; <span style="color:#6e7781;">// Percentage [0.0 - 100.0]</span><br>
&nbsp;&nbsp;symptoms: string[];<br>
&nbsp;&nbsp;chemicalTreatments: ChemicalTreatment[];<br>
&nbsp;&nbsp;organicTreatments: string[];<br>
&nbsp;&nbsp;preventativeMeasures: string[];<br>
&nbsp;&nbsp;isPlant: boolean;<br>
&nbsp;&nbsp;plantType?: string;<br>
&nbsp;&nbsp;botanicalFamily?: string;<br>
&nbsp;&nbsp;falseInformationDetected: boolean;<br>
&nbsp;&nbsp;falseInformationReason?: string;<br>
&nbsp;&nbsp;truthVerification: TruthVerificationMetadata;<br>
}<br>
<br>
<b>export interface</b> ChemicalTreatment {<br>
&nbsp;&nbsp;name: string;<br>
&nbsp;&nbsp;activeIngredient: string;<br>
&nbsp;&nbsp;dosagePerHectare: string; <span style="color:#6e7781;">// CIBRC Clamped</span><br>
&nbsp;&nbsp;knapsackTankDosage: string; <span style="color:#6e7781;">// Calibrated for 15L tank</span><br>
&nbsp;&nbsp;dilutionRatio: string; <span style="color:#6e7781;">// e.g., "2.0 g / Litre"</span><br>
&nbsp;&nbsp;preHarvestIntervalDays: number; <span style="color:#6e7781;">// Statutory PHI</span><br>
&nbsp;&nbsp;safetyInstructions: string[];<br>
&nbsp;&nbsp;hazardClass: "Class U" | "Class III" | "Class II";<br>
}<br>
<br>
<b>export interface</b> TruthVerificationMetadata {<br>
&nbsp;&nbsp;isClinicallyVerified: boolean;<br>
&nbsp;&nbsp;icarProtocolCompliant: boolean;<br>
&nbsp;&nbsp;cibrcDosageClamped: boolean;<br>
&nbsp;&nbsp;zeroSprayProtected: boolean;<br>
&nbsp;&nbsp;botanicalConfidenceScore: number; <span style="color:#6e7781;">// [0 - 100]</span><br>
&nbsp;&nbsp;verificationTimestamp: string;<br>
}
</div>
</div>

<h3>10.3 REST API Endpoints &amp; Request/Response Contracts</h3>
<p>
The backend Express gateway exposes a suite of hardened REST endpoints secured by Zod boundary validators and rate-limiting middleware:
</p>

<div class="table-container">
<div class="table-caption"><b>Table 10.2:</b> AgroLensAI Express Application Gateway REST API Route Catalog, Zod Schema Validators &amp; Caching Policies.</div>
<table class="academic-table">
<thead>
<tr>
    <th>HTTP Method &amp; Endpoint</th>
    <th>Request Payload Schema</th>
    <th>Zod Runtime Validator &amp; Guardrails</th>
    <th>Caching &amp; Failover Policy</th>
</tr>
</thead>
<tbody>
<tr>
    <td><code>POST /api/ai/disease-detect</code></td>
    <td><code>{ base64Image, mimeType, userDescription, crop, location }</code></td>
    <td><code>DiseaseDetectSchema</code>: MIME whitelist, payload size, 5-Gate Clinical Clamping</td>
    <td>Real-Time RPC (22s Timeout $\rightarrow$ Flash-Lite)</td>
</tr>
<tr>
    <td><code>POST /api/ai/soil-analyze</code></td>
    <td><code>{ base64Image?, mimeType?, inputs: { ph, n, p, k, oc } }</code></td>
    <td><code>SoilAnalyzeSchema</code>: $3.0 \le \text{pH} \le 11.0$, non-negative NPK, Gypsum/Lime stoichiometry</td>
    <td><code>aiCache</code> (1h TTL) + Client IndexedDB</td>
</tr>
<tr>
    <td><code>POST /api/ai/yield-forecast</code></td>
    <td><code>{ crop, landSize, soilType, location, irrigation, seedVariety }</code></td>
    <td><code>YieldForecastSchema</code>: $\text{landSize} \gt 0.0$, valid crop/irrigation/sowing parameters</td>
    <td><code>aiCache</code> (1h TTL, Keyed by Parcel Config)</td>
</tr>
<tr>
    <td><code>POST /api/ai/market-predict</code></td>
    <td><code>{ crop, location, language }</code></td>
    <td><code>MarketPredictSchema</code>: Sanitized commodity &amp; APMC market strings ($\le 100$ chars)</td>
    <td><code>marketCache</code> (6h TTL, Sub-10ms Hit Rate)</td>
</tr>
<tr>
    <td><code>POST /api/ai/cost-estimate</code></td>
    <td><code>{ crop, landSize, location, language }</code></td>
    <td><code>CostEstimateSchema</code>: Positive acreage, localized input &amp; labor rate bounds</td>
    <td><code>aiCache</code> (1h TTL)</td>
</tr>
<tr>
    <td><code>POST /api/ai/dashboard-insights</code></td>
    <td><code>{ location, language, extraCrops, weatherFacts }</code></td>
    <td><code>DashboardInsightsSchema</code>: 10-crop Mandi ticker &amp; hyper-local advisory validation</td>
    <td><code>tipsCache</code> (24h Daily Rotation Key)</td>
</tr>
<tr>
    <td><code>POST /api/ai/semantic-faq</code></td>
    <td><code>{ question, context, language }</code></td>
    <td><code>SemanticFaqSchema</code>: Non-empty query string, 11-language context grounding</td>
    <td><code>aiCache</code> (Normalized Question Hash)</td>
</tr>
<tr>
    <td><code>POST /api/ai/farming-tips</code></td>
    <td><code>{ location, season, language }</code></td>
    <td><code>FarmingTipsSchema</code>: Kharif/Rabi/Zaid seasonal &amp; regional validation</td>
    <td><code>tipsCache</code> (24h Daily TTL)</td>
</tr>
<tr>
    <td><code>POST /api/elevation</code></td>
    <td><code>{ lats: number[], lons: number[] }</code></td>
    <td>Equal array lengths, chunked into batches of $\le 70$ coordinates per Open-Meteo call</td>
    <td><code>elevationCache</code> (24h TTL + Micro-Topo Fallback)</td>
</tr>
<tr>
    <td><code>GET /api/weather</code> &amp; <code>/api/health</code></td>
    <td><code>?lat=&amp;lon=</code> / Probe</td>
    <td>Coordinate range validation ($[-90, 90], [-180, 180]$); Gemini API key readiness probe</td>
    <td><code>weatherCache</code> (30m TTL) / Live Probe</td>
</tr>
</tbody>
</table>
</div>
"""
