# -*- coding: utf-8 -*-
r"""
Appendices E and F: OpenAPI 3.1 Specs & Soil Testing Laboratory Analytical Protocols
Department of Computer Science and Engineering (AIML), AMC Engineering College
"""

APPENDICES_EXTRA_HTML = r"""
<div class="chapter-start">
<h2>Appendix E: OpenAPI 3.1 Architecture &amp; REST Schema Specifications</h2>
<p>
AgroLensAI enforces strict API contracts across all distributed edge-cloud boundaries. This appendix documents the core OpenAPI 3.1 JSON Schema definitions governing client-gateway communication.
</p>

<div class="algorithm-box">
<div class="alg-title">Listing E.1: OpenAPI 3.1 JSON Schema for /api/disease/analyze Endpoint</div>
<div class="alg-code">
{<br>
&nbsp;&nbsp;"openapi": "3.1.0",<br>
&nbsp;&nbsp;"paths": {<br>
&nbsp;&nbsp;&nbsp;&nbsp;"/api/disease/analyze": {<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"post": {<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"summary": "Clinical Multimodal Phytopathology Diagnostic Engine",<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"requestBody": {<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"required": true,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"content": {<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"application/json": {<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"schema": {<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"type": "object",<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"required": ["imageBase64"],<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"properties": {<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"imageBase64": { "type": "string", "contentMediaType": "image/jpeg" },<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"symptoms": { "type": "string", "maxLength": 1000 },<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"mimeType": { "type": "string", "enum": ["image/jpeg", "image/png", "image/webp"] }<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;}<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;}<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;}<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;}<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;},<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"responses": {<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"200": { "description": "Verified Clinical Record Output" },<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"400": { "description": "Validation Error (Zod Boundary Intercept)" },<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"500": { "description": "Internal Server Error" }<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;}<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;}<br>
&nbsp;&nbsp;&nbsp;&nbsp;}<br>
&nbsp;&nbsp;}<br>
}
</div>
</div>

<h3>E.2 End-to-End Request Pipeline State Transitions</h3>
<p>
Incoming HTTP requests transition through an explicit deterministic lifecycle:
</p>
<ol>
    <li><b>Transport Ingestion &amp; Decompression:</b> The Express gateway receives the encrypted TLS connection, applies Brotli/Gzip stream decompression, and verifies that the payload volume adheres to the 10MB ceiling.</li>
    <li><b>Zod Schema Boundary Verification:</b> The raw JSON body is mapped against the Zod schema. If type assertions or boundary predicates fail, execution terminates with an immediate HTTP 400 Bad Request.</li>
    <li><b>In-Memory Cache Lookup:</b> For idempotent read endpoints (Mandi predictions, elevation arrays), the key-value cache is interrogated. On a cache hit, the cached payload is returned within 10ms.</li>
    <li><b>Multimodal RPC Dispatch with Circuit Breaker:</b> For inference requests, the gateway dispatches an asynchronous RPC to Gemini 3.8 Flash bounded by a 22.0-second timeout circuit breaker.</li>
    <li><b>Multi-Gate Post-Processing &amp; Sanitization:</b> The raw generative response is intercepted by the 5-layer gatekeeper (Algorithm 1), validated against ICAR and CIBRC schedules, clamped, and formatted into the certified client schema.</li>
</ol>
</div>

<div class="chapter-start">
<h2>Appendix F: Soil Health Card Analytical Laboratory Testing Protocols</h2>
<p>
To ensure seamless interoperability with national soil testing infrastructure, AgroLensAI standardizes its electrochemical inputs against recognized standard laboratory analytical methodologies endorsed by the Indian Council of Agricultural Research (ICAR).
</p>

<h3>F.1 Standard Wet-Chemistry Analytical Methods</h3>
<ul>
    <li><b>Soil Reaction (pH):</b> Measured potentiometrically in a $1:2.5$ soil-to-deionized-water suspension using a calibrated glass electrode pH meter with automated temperature compensation ($25^\circ\text{C}$).</li>
    <li><b>Electrical Conductivity (EC):</b> Measured conductometrically in the supernatant of the $1:2.5$ soil-water suspension using a standardized conductivity cell with platinum electrodes, expressed in $\text{dS m}^{-1}$ at $25^\circ\text{C}$.</li>
    <li><b>Soil Organic Carbon (SOC):</b> Quantified via the Walkley-Black chromic acid wet oxidation method (Walkley &amp; Black, 1934). Soil organic matter is oxidized by $1\text{N K}_2\text{Cr}_2\text{O}_7$ in concentrated sulfuric acid ($\text{H}_2\text{SO}_4$), and excess unreacted dichromate is titrated against $0.5\text{N}$ ferrous ammonium sulfate using diphenylamine indicator.</li>
    <li><b>Available Nitrogen ($\text{N}$):</b> Estimated via the Subbiah &amp; Asija (1956) alkaline permanganate distillation method. Soil organic nitrogen is hydrolyzed into ammonia by $0.32\%\text{ KMnO}_4$ and $2.5\%\text{ NaOH}$, distilled into $2\%$ boric acid solution containing mixed indicator, and titrated against $0.02\text{N H}_2\text{SO}_4$.</li>
    <li><b>Available Phosphorus ($\text{P}_2\text{O}_5$):</b> In neutral to alkaline soils ($\text{pH} \ge 6.5$), extracted via the Olsen method (Olsen et al., 1954) utilizing $0.5\text{M NaHCO}_3$ buffered at $\text{pH } 8.5$. Blue phosphomolybdate complex intensity is measured spectrophotometrically at $882\text{ nm}$. In acidic soils ($\text{pH}   \lt   6.5$), extracted via the Bray &amp; Kurtz No. 1 method ($0.03\text{N NH}_4\text{F} + 0.025\text{N HCl}$).</li>
    <li><b>Available Potassium ($\text{K}_2\text{O}$):</b> Extracted by shaking soil with neutral normal ammonium acetate ($1\text{N NH}_4\text{OAc}$, $\text{pH } 7.0$) at a $1:5$ ratio for 5 minutes (Hanway &amp; Heidel, 1952), followed by direct flame photometric atomization at $766.5\text{ nm}$.</li>
    <li><b>Available Micronutrients (Zn, Fe, Cu, Mn):</b> Extracted utilizing $0.005\text{M DTPA}$ (Diethylenetriaminepentaacetic acid), $0.01\text{M CaCl}_2$, and $0.1\text{M TEA}$ (triethanolamine) buffered at $\text{pH } 7.3$, followed by Atomic Absorption Spectrophotometry (AAS).</li>
</ul>

<div class="table-container">
<div class="table-caption"><b>Table 14:</b> ICAR Critical Soil Health Interpretation Thresholds and Remediation Trigger Benchmarks.</div>
<table class="academic-table" style="font-size:7.5pt;">
<thead>
<tr>
    <th>Soil Chemical Parameter</th>
    <th>Deficient / Low Range</th>
    <th>Optimal / Medium Range</th>
    <th>Excessive / High Range</th>
    <th>Remediation Trigger Threshold</th>
    <th>Target Corrective Amendment</th>
</tr>
</thead>
<tbody>
<tr><td>Soil Reaction (pH)</td><td>$  \lt   5.5$ (Strongly Acidic)</td><td>$6.5\text{ -- }7.5$ (Neutral)</td><td>$  \gt   8.5$ (Alkaline / Sodic)</td><td>$\text{pH}   \lt   5.5$ or $\text{pH}   \gt   8.5$</td><td>Limestone ($LR$) or Gypsum ($GR$)</td></tr>
<tr><td>Electrical Conductivity (EC)</td><td>$  \lt   0.8\text{ dS/m}$</td><td>$0.8\text{ -- }2.0\text{ dS/m}$</td><td>$  \gt   4.0\text{ dS/m}$ (Saline)</td><td>$\text{EC}   \gt   2.5\text{ dS/m}$</td><td>Clean water leaching flushes</td></tr>
<tr><td>Organic Carbon (OC)</td><td>$  \lt   0.50\%$</td><td>$0.50\%\text{ -- }0.75\%$</td><td>$  \gt   0.75\%$</td><td>$\text{OC}   \lt   0.40\%$</td><td>FYM (10 t/ha) + Green manuring</td></tr>
<tr><td>Available Nitrogen (N)</td><td>$  \lt   280\text{ kg/ha}$</td><td>$280\text{ -- }560\text{ kg/ha}$</td><td>$  \gt   560\text{ kg/ha}$</td><td>$\text{N}   \lt   200\text{ kg/ha}$</td><td>Urea split top-dressing</td></tr>
<tr><td>Available Phosphorus (P)</td><td>$  \lt   10.0\text{ kg/ha}$</td><td>$10.0\text{ -- }24.6\text{ kg/ha}$</td><td>$  \gt   24.6\text{ kg/ha}$</td><td>$\text{P}   \lt   10.0\text{ kg/ha}$</td><td>DAP / Single Superphosphate</td></tr>
<tr><td>Available Potassium (K)</td><td>$  \lt   108\text{ kg/ha}$</td><td>$108\text{ -- }280\text{ kg/ha}$</td><td>$  \gt   280\text{ kg/ha}$</td><td>$\text{K}   \lt   120\text{ kg/ha}$</td><td>Muriate of Potash (MOP)</td></tr>
<tr><td>Available Zinc (Zn)</td><td>$  \lt   0.60\text{ mg/kg}$</td><td>$0.60\text{ -- }1.20\text{ mg/kg}$</td><td>$  \gt   2.50\text{ mg/kg}$</td><td>$\text{Zn}   \lt   0.60\text{ mg/kg}$</td><td>$\text{ZnSO}_4 \cdot 7\text{H}_2\text{O}$ (25 kg/ha)</td></tr>
<tr><td>Available Boron (B)</td><td>$  \lt   0.50\text{ mg/kg}$</td><td>$0.50\text{ -- }1.00\text{ mg/kg}$</td><td>$  \gt   2.00\text{ mg/kg}$</td><td>$\text{B}   \lt   0.50\text{ mg/kg}$</td><td>Agricultural Borax (10 kg/ha)</td></tr>
</tbody>
</table>
</div>
</div>
"""
