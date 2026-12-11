# -*- coding: utf-8 -*-
"""
AgroLensAI 60-Page Technical Dissertation
Part 2: Core Chapters 1 to 4 (Pages 8 to 21 | Sheets 8 to 21 | Arabic Pages 1 to 14)
"""

PAGE_8_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 1</div>
    <div class="chap-main-title">INTRODUCTION, INDIAN AGRONOMIC LANDSCAPE &amp; SMALLHOLDER CRISIS</div>
  </div>

  <h3>1.1 Structural Realities of Indian Agriculture</h3>
  <p>
    Agriculture serves as the foundational socio-economic backbone of the Indian subcontinent, directly sustaining the livelihoods of more than 58% of the national population and contributing approximately 18.3% to the Gross Value Added (GVA). However, a granular examination of the 10th Agricultural Census reveals an acute structural vulnerability: out of India's 146.45 million operational land holdings, a staggering <b>86.2% belong to small and marginal farmers</b> operating field parcels of less than two hectares. These agrarian micro-enterprises operate under razor-thin economic margins, lacking institutional financial buffers, capital machinery, and specialized agronomic literacy.
  </p>

  <h3>1.2 Fragmented Land Holdings and Micro-Climatic Exposure</h3>
  <p>
    Smallholder plots are geographically fragmented across diverse agro-ecological zones, ranging from the semi-arid Deccan plateau to the sub-humid Gangetic plains. Consequently, localized micro-climatic variations—such as sudden temperature inversions, diurnal relative humidity spikes, and unseasonal convective precipitation—exert profound, disproportionate impacts on crop physiology. Unlike corporate commercial farming enterprises equipped with automated SCADA irrigation rigs and dedicated weather stations, Indian smallholders remain acutely exposed to volatile biophysical stressors. When acute pathogen outbreaks or moisture deficits strike, delay in intervention by even 48 to 72 hours frequently culminates in catastrophic yield collapse, transforming an anticipated harvest into a devastating financial default.
  </p>

  <h3>1.3 Breakdown of Conventional Physical Agricultural Extension</h3>
  <p>
    Historically, agronomic technology transfer and advisory delivery relied on the physical National Agricultural Extension System (NAES). However, the operational ratio of public extension officers to operational farm holdings in India currently exceeds <b>1 : 1,162</b>, far breaching the Food and Agriculture Organization (FAO) recommended benchmark of 1 : 400. In remote taluks and tribal belts, physical field visits by Krishi Vigyan Kendra (KVK) agronomists occur at frequencies of less than once per cultivation season. By the time a cultivator notices foliar chlorosis or vascular wilting, journeys to the nearest block headquarters, and secures diagnostic guidance, pathogen sporulation has typically advanced beyond the economic threshold level (ETL), rendering curative intervention ineffective.
  </p>
</div>
"""

PAGE_9_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 1 (CONTINUED)</div>
    <div class="chap-main-title">PROBLEM STATEMENT, DIAGNOSTIC HALLUCINATIONS &amp; MARKET EXPLOITATION</div>
  </div>

  <h3>1.4 Diagnostic Hallucinations in Contemporary Toy AI Apps</h3>
  <p>
    The recent proliferation of mobile agricultural applications powered by unconstrained deep learning models has introduced severe systemic hazards. Existing commercial tools deploy single-stage convolutional classifiers trained on clean, isolated datasets such as PlantVillage. When a smallholder farmer uploads an image captured under challenging rural field conditions—characterized by motion blur, solar glare, soil background clutter, or non-botanical objects—these models suffer from catastrophic confabulation. They classify fingers, shoes, animal fodder, or dry sticks as fungal blights with reported confidences exceeding 90%, immediately generating hazardous pesticide spray schedules. The complete absence of deterministic optical sanity filters transforms these applications into dangerous sources of agronomic misinformation.
  </p>

  <h3>1.5 Chemical Over-Spraying, Toxic Residues &amp; CIBRC Non-Compliance</h3>
  <p>
    Because farmers lack scientific dosage tools, they consult local retail agrochemical vendors whose commercial incentives align with maximizing product turnover. Retailers routinely recommend broad-spectrum chemical cocktails—combining systemic fungicides, synthetic pyrethroids, and organophosphates—without verifying label claims or water dilution ratios. This widespread practice severely breaches statutory regulations formulated by the <b>Central Insecticides Board &amp; Registration Committee (CIBRC)</b>. Consequently, Indian soils suffer accelerated microbial sterilization, beneficial pollinators face localized extinction, active chemical ingredients leach into rural aquifers, and input expenditure inflates by <b>₹4,200 to ₹7,800 per hectare</b>, driving agrarian households into chronic debt cycles.
  </p>

  <h3>1.6 Market Price Asymmetry, Predatory Deductions &amp; Post-Harvest Losses</h3>
  <p>
    At harvest, the smallholder faces severe economic exploitation across physical Agricultural Produce Market Committee (APMC) mandis. Middlemen exploit the farmer's lack of analytical tools by imposing arbitrary deductions of 8% to 18% under the pretext of high moisture or foreign matter, even when grain satisfies statutory <b>Fair Average Quality (FAQ)</b> criteria. Furthermore, smallholders lack quantitative decision models to evaluate warehouse holding economics: they cannot calculate whether projected off-season price appreciation under electronic Negotiable Warehouse Receipts (e-NWR) outweighs monthly storage tariffs, grain shrinkage, and warehouse financing interest. Consequently, 78% of smallholders succumb to distress selling at prices well below the statutory Minimum Support Price (MSP).
  </p>
</div>
"""

PAGE_10_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 1 (CONTINUED)</div>
    <div class="chap-main-title">PROJECT OBJECTIVES, ARCHITECTURAL SCOPE &amp; CONTRIBUTIONS</div>
  </div>

  <h3>1.7 Primary Engineering Objectives</h3>
  <p>
    To resolve these interconnected biophysical, chemical, and economic failures, the <b>AgroLensAI</b> research and engineering project was undertaken with eight uncompromising technical objectives:
  </p>
  <ul>
    <li><b>Objective 1 (Truth-Verified Phytopathology):</b> Design a dual-stage vision pipeline incorporating a heuristic optical plant sanity filter (Gate 1) that evaluates chromaticity and edge entropy to eliminate non-plant diagnostic hallucinations before invoking deep neural networks.</li>
    <li><b>Objective 2 (Toxicological Safety Limiter):</b> Couple pathogen classification with an automated knapsack dilution calculator bounded by statutory CIBRC maximum safe concentration ceilings.</li>
    <li><b>Objective 3 (Closed-Loop Soil Stoichiometry):</b> Implement chemical mass-balance formulations based on Liebig's Law of the Minimum to derive limestone and gypsum amendments alongside commercial fertilizer split schedules.</li>
    <li><b>Objective 4 (Micro-Topographical Hydrology):</b> Stream 30-meter SRTM digital elevation model (DEM) tiles and execute bicubic surface interpolation to calculate slope aspects, flow paths, and FAO-56 Penman-Monteith daily evapotranspiration schedules.</li>
    <li><b>Objective 5 (Spatial Mandi Econometrics):</b> Ingest live APMC modal prices, anchor them to statutory MSP benchmarks, enforce FAQ moisture deduction protection, and calculate e-NWR storage arbitrage returns.</li>
    <li><b>Objective 6 (Geodesic Plot Scouting):</b> Capture satellite positioning streams with Haversine multipath filtering and Shoelace polygon area calculation to package tamper-evident PMFBY crop insurance dossiers.</li>
    <li><b>Objective 7 (Zero-Trust Runtime Security):</b> Enforce strict Zod schema validation across all API boundaries with a 4-second upstream circuit breaker that diverts to deterministic local agronomic rules upon network latency.</li>
    <li><b>Objective 8 (Edge Persistence &amp; Offline Sync):</b> Provide full browser-runtime execution via IndexedDB and Service Worker caching, maintaining an asynchronous delta mutation queue that reconciles upon network reconnection.</li>
  </ul>

  <h3>1.8 Scope of Implementation</h3>
  <p>
    The scope encompasses full-stack software development, mathematical biophysical modeling, empirical laboratory validation against ICAR benchmark datasets, and deployment of progressive web application (PWA) client architectures capable of executing on low-cost Android smartphones in zero-connectivity field zones.
  </p>
</div>
"""

PAGE_11_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 2</div>
    <div class="chap-main-title">LITERATURE SURVEY, RELATED WORK &amp; CRITICAL EVALUATION</div>
  </div>

  <h3>2.1 Evolution of Deep Vision in Botanical Disease Classification</h3>
  <p>
    Automated foliar diagnosis has advanced significantly from early hand-crafted feature extraction methods—such as Gray-Level Co-occurrence Matrices (GLCM) and Support Vector Machines (SVM)—to modern deep convolutional neural networks (CNNs). Mohanty et al. (2016) demonstrated 99.3% classification accuracy using AlexNet and GoogLeNet architectures across 54,306 images in the open-access PlantVillage dataset. However, subsequent evaluations by Ferentinos (2018) and Barbedo (2019) revealed that laboratory-trained CNNs experience catastrophic accuracy degradation (dropping to below 65%) when evaluated against in-field imagery containing real-world background variations, varied lighting, and natural leaf overlap.
  </p>

  <h3>2.2 Soil Chemical Modeling &amp; Nutrient Recommendation Systems</h3>
  <p>
    Traditional digital soil recommendation utilities rely on rigid, generalized lookup tables published by State Agricultural Universities (SAUs). Systems such as the Government of India's Soil Health Card (SHC) portal categorize available nitrogen, phosphorus, and potassium into coarse categorical buckets ("Low", "Medium", "High") and output blanket recommendations of commercial fertilizers. As established by Dobermann et al. (2004) and Chander et al. (2014), these categorical systems completely ignore non-linear nutrient interactions, cation exchange capacities (CEC), and pH-mediated nutrient fixation phenomena. In acidic soils (pH &lt; 5.5), applied phosphate fertilizers rapidly precipitate into insoluble aluminum and iron complexes, while in alkaline sodic soils (pH &gt; 8.5), high exchangeable sodium degrades soil physical structure and induces severe calcium deficiencies.
  </p>

  <h3>2.3 Satellite Remote Sensing &amp; Topographical Hydrology in Agriculture</h3>
  <p>
    Satellite remote sensing has revolutionized macroeconomic crop acreage estimation via multispectral indices such as the Normalized Difference Vegetation Index (NDVI) from Sentinel-2 and Landsat-8 platforms. However, satellite telemetry suffers from fundamental limitations at the micro-plot level: orbital revisit cycles of 5 to 12 days prevent timely detection of rapid pathogen outbreaks, and coarse spatial resolutions (10m–30m per pixel) blend spectral signatures across fragmented smallholder field boundaries. Furthermore, while the Shuttle Radar Topography Mission (SRTM) provides digital elevation models, existing agricultural software fails to integrate raw DEM elevation matrices with field-level Penman-Monteith daily evapotranspiration equations, leaving farmers without plot-specific irrigation schedules.
  </p>
</div>
"""

PAGE_12_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 2 (CONTINUED)</div>
    <div class="chap-main-title">CRITIQUE OF PRIOR ART &amp; IDENTIFICATION OF RESEARCH GAPS</div>
  </div>

  <h3>2.4 Research Gap 1: Absence of Optical Sanity Gating and Safety Ceilings</h3>
  <p>
    A critical vulnerability across existing applications (including commercial platforms like Plantix and Agrio) is the total lack of pre-inference optical sanity gating. These systems feed raw image pixels directly into deep softmax classifiers, forcing the neural network to output a probability distribution across plant diseases even when presented with non-foliar objects. Crucially, none of the surveyed platforms integrate chemical dosage calculations with statutory safety limits established by statutory bodies such as the Central Insecticides Board. They recommend commercial chemical brands without computing active ingredient dilution ratios per knapsack sprayer tank, leaving operators vulnerable to accidental pesticide poisoning and foliar chemical burn.
  </p>

  <h3>2.5 Research Gap 2: Oversimplification of Soil Chemistry &amp; Mineral Stoichiometry</h3>
  <p>
    Contemporary digital soil apps treat nutrient deficits as simple additive arithmetic: if soil test phosphorus is low, they recommend adding diammonium phosphate (DAP) linearly. They completely omit stoichiometric chemical balancing based on Liebig's Law of the Minimum, which dictates that crop yield is constrained not by total nutrient abundance, but by the single most deficient essential element. Furthermore, none of the existing applications compute required agricultural limestone ($LR_{\mathrm{CaCO}_3}$) to neutralize exchangeable aluminum in acidic soils or calculate phosphogypsum ($GR_{\mathrm{gypsum}}$) to displace harmful sodium cations in sodic soils prior to fertilizer application.
  </p>

  <h3>2.6 Research Gap 3: Fragile Cloud Dependency &amp; Lack of Edge Resilience</h3>
  <p>
    Existing agricultural systems are designed as cloud-tethered client-server architectures requiring uninterrupted high-bandwidth cellular connectivity. When a smallholder farmer operates in remote rural fields where 4G/5G signals attenuate or drop entirely, these applications freeze or display generic connection errors. They lack zero-trust runtime schema validation, permitting malformed telemetry payloads to crash backend services. Most critically, they do not incorporate client-side persistence (such as IndexedDB) or asynchronous mutation queues capable of executing local deterministic agronomic rules and synchronizing diagnostic logs when network access is subsequently restored.
  </p>
</div>
"""

PAGE_13_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 2 (CONTINUED)</div>
    <div class="chap-main-title">COMPARATIVE TECHNOLOGICAL TAXONOMY: AGROLENSAI VS. PRIOR ART</div>
  </div>

  <p style="font-size: 9.5pt; margin-bottom: 8px;">
    To benchmark the engineering advancements of <b>AgroLensAI</b>, Table 2.1 provides a rigorous comparative evaluation against prevailing state-of-the-art agricultural advisory platforms across twelve architectural, biophysical, and econometric vectors.
  </p>

  <div style="font-size: 8.2pt; margin-bottom: 10px;">
    <table style="width: 100%; border-collapse: collapse; line-height: 1.3;">
      <thead>
        <tr style="background: #0f172a; color: #ffffff; font-weight: 700;">
          <th style="padding: 5px; text-align: left; width: 22%;">Technical Capability</th>
          <th style="padding: 5px; text-align: center; width: 15%;">Plantix</th>
          <th style="padding: 5px; text-align: center; width: 15%;">Agrio</th>
          <th style="padding: 5px; text-align: center; width: 15%;">KissanGPT</th>
          <th style="padding: 5px; text-align: center; width: 15%;">CropIn</th>
          <th style="padding: 5px; text-align: center; width: 18%; background: #0369a1;">AgroLensAI (Ours)</th>
        </tr>
      </thead>
      <tbody>
        <tr style="border-bottom: 1px solid #cbd5e1;">
          <td style="padding: 4px; font-weight: 600;">Gate 1 Plant Sanity Filter</td>
          <td style="text-align: center; color: #dc2626;">No (Hallucinates)</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No (Text only)</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #16a34a; font-weight: 700;">Yes (Heuristic Gate)</td>
        </tr>
        <tr style="border-bottom: 1px solid #cbd5e1; background: #f8fafc;">
          <td style="padding: 4px; font-weight: 600;">CIBRC Knapsack Safety Limiter</td>
          <td style="text-align: center; color: #dc2626;">No (Brand ads)</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #16a34a; font-weight: 700;">Yes (Automated Bounds)</td>
        </tr>
        <tr style="border-bottom: 1px solid #cbd5e1;">
          <td style="padding: 4px; font-weight: 600;">Liebig Soil Stoichiometry</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #ca8a04;">Partial</td>
          <td style="text-align: center; color: #16a34a; font-weight: 700;">Yes (Mass-Balance NPK)</td>
        </tr>
        <tr style="border-bottom: 1px solid #cbd5e1; background: #f8fafc;">
          <td style="padding: 4px; font-weight: 600;">Lime &amp; Gypsum Calculations</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #16a34a; font-weight: 700;">Yes (Al-Sat &amp; ESP)</td>
        </tr>
        <tr style="border-bottom: 1px solid #cbd5e1;">
          <td style="padding: 4px; font-weight: 600;">30m DEM Elevation Hydrology</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #ca8a04;">Satellite only</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #ca8a04;">Regional</td>
          <td style="text-align: center; color: #16a34a; font-weight: 700;">Yes (Bicubic Spline)</td>
        </tr>
        <tr style="border-bottom: 1px solid #cbd5e1; background: #f8fafc;">
          <td style="padding: 4px; font-weight: 600;">Penman-Monteith Evapotranspiration</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #ca8a04;">Simplified</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #ca8a04;">Weather only</td>
          <td style="text-align: center; color: #16a34a; font-weight: 700;">Yes (Full FAO-56 Eq.)</td>
        </tr>
        <tr style="border-bottom: 1px solid #cbd5e1;">
          <td style="padding: 4px; font-weight: 600;">Statutory MSP Floor Anchoring</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #ca8a04;">General</td>
          <td style="text-align: center; color: #ca8a04;">Enterprise</td>
          <td style="text-align: center; color: #16a34a; font-weight: 700;">Yes (APMC Live Feeds)</td>
        </tr>
        <tr style="border-bottom: 1px solid #cbd5e1; background: #f8fafc;">
          <td style="padding: 4px; font-weight: 600;">FAQ Moisture Deduction Shield</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #16a34a; font-weight: 700;">Yes (Anti-Predatory)</td>
        </tr>
        <tr style="border-bottom: 1px solid #cbd5e1;">
          <td style="padding: 4px; font-weight: 600;">e-NWR Storage Arbitrage Engine</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #16a34a; font-weight: 700;">Yes (Tariff/Shrinkage)</td>
        </tr>
        <tr style="border-bottom: 1px solid #cbd5e1; background: #f8fafc;">
          <td style="padding: 4px; font-weight: 600;">Shoelace Geodesic Polygon Scouting</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #ca8a04;">Manual map pin</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #ca8a04;">Proprietary</td>
          <td style="text-align: center; color: #16a34a; font-weight: 700;">Yes (GPS Haversine)</td>
        </tr>
        <tr style="border-bottom: 1px solid #cbd5e1;">
          <td style="padding: 4px; font-weight: 600;">Zero-Trust Runtime Schema Validation</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #ca8a04;">Standard</td>
          <td style="text-align: center; color: #16a34a; font-weight: 700;">Yes (Zod Strict Boundary)</td>
        </tr>
        <tr style="border-bottom: 1.2px solid #0f172a; background: #f8fafc;">
          <td style="padding: 4px; font-weight: 600;">Offline Persistence &amp; Mutation Sync</td>
          <td style="text-align: center; color: #dc2626;">No (Requires Net)</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #dc2626;">No</td>
          <td style="text-align: center; color: #ca8a04;">Partial Sync</td>
          <td style="text-align: center; color: #16a34a; font-weight: 700;">Yes (IndexedDB Queue)</td>
        </tr>
      </tbody>
    </table>
  </div>

  <p style="font-size: 9.3pt; text-align: justify; line-height: 1.4;">
    As demonstrated in the comparative taxonomy, <b>AgroLensAI</b> represents the first unified agricultural intelligence architecture that integrates diagnostic truth verification, soil mineral stoichiometry, topographical elevation physics, commodity price arbitrage, and edge-resilient persistence into a single production-grade framework.
  </p>
</div>
"""

PAGE_14_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 3</div>
    <div class="chap-main-title">THEORETICAL FORMULATIONS &amp; BIOPHYSICAL FOUNDATIONS</div>
  </div>

  <h3>3.1 Dual-Stage Phytopathology Gating: Optical Plant Sanity Heuristics</h3>
  <p>
    To eliminate diagnostic hallucinations on non-botanical objects, AgroLensAI formulates a deterministic optical verification filter (Gate 1) executed prior to deep convolutional inference. The input RGB foliar matrix $\mathbf{I} \in \mathbb{R}^{H \times W \times 3}$ is normalized into chromaticity channels $r, g, b$ such that $r = R/(R+G+B)$, $g = G/(R+G+B)$, and $b = B/(R+G+B)$. The vegetative greenness index ($I_{\mathrm{veg}}$) is defined as:
  </p>
  <div style="text-align: center; margin: 8px 0; font-size: 10pt;">
    $$I_{\mathrm{veg}} = \frac{2g - r - b}{g + r + b + \epsilon}$$
  </div>
  <p>
    An image is accepted for pathogen classification if and only if the proportion of vegetative pixels satisfying $I_{\mathrm{veg}} &gt; \theta_{\mathrm{veg}}$ (calibrated empirically to $\theta_{\mathrm{veg}} = 0.15$) exceeds <b>35% of the total frame surface</b>:
  </p>
  <div style="text-align: center; margin: 8px 0; font-size: 10pt;">
    $$\Phi_{\mathrm{foliage}}(\mathbf{I}) = \mathbb{I}\left( \frac{1}{HW} \sum_{x=1}^{W} \sum_{y=1}^{H} \mathbb{I}(I_{\mathrm{veg}}(x,y) &gt; \theta_{\mathrm{veg}}) \ge 0.35 \right)$$
  </div>

  <h3>3.2 Shannon Texture Entropy &amp; Edge Gradient Continuity</h3>
  <p>
    Authentic biological leaves exhibit structured cellular venation patterns distinct from smooth inanimate objects or random digital noise. Texture entropy $H_{\mathrm{texture}}$ is computed across the normalized grayscale intensity distribution $p(i)$:
  </p>
  <div style="text-align: center; margin: 8px 0; font-size: 10pt;">
    $$H_{\mathrm{texture}} = -\sum_{i=0}^{255} p(i) \log_2(p(i) + \epsilon)$$
  </div>
  <p>
    Simultaneously, edge gradient magnitude is evaluated using discrete 2D Sobel spatial convolutions $G = \sqrt{G_x^2 + G_y^2}$. Inputs exhibiting $H_{\mathrm{texture}} &lt; 3.2\text{ bits}$ (representing featureless walls, paper, or skies) or mean gradient energy $\bar{G} &lt; 14.5$ are deterministically intercepted and rejected with an explicit HTTP 400 bad payload response, permanently safeguarding downstream neural networks against out-of-domain hallucinations.
  </p>
</div>
"""

PAGE_15_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 3 (CONTINUED)</div>
    <div class="chap-main-title">SOIL STOICHIOMETRIC BALANCING &amp; MINERAL ACIDITY/SODICITY REMEDIATION</div>
  </div>

  <h3>3.3 Liebig's Law of the Minimum Formulation</h3>
  <p>
    AgroLensAI formulates crop yield potential $Y$ as a non-linear bottleneck function governed by the most limiting essential nutrient according to Justus von Liebig's classical law:
  </p>
  <div style="text-align: center; margin: 6px 0; font-size: 9.8pt;">
    $$Y = Y_{\mathrm{max}} \cdot \min\left( \frac{S_{\mathrm{N}}}{D_{\mathrm{N}}}, \frac{S_{\mathrm{P}}}{D_{\mathrm{P}}}, \frac{S_{\mathrm{K}}}{D_{\mathrm{K}}}, \frac{S_{\mathrm{micronutrients}}}{D_{\mathrm{micronutrients}}} \right)$$
  </div>
  <p>
    where $S_i$ represents the bio-available soil elemental pool measured from soil testing, and $D_i$ denotes the target crop requirement per hectare for target yield $Y_{\mathrm{target}}$. Elemental deficits ($F_{\mathrm{N}}, F_{\mathrm{P}}, F_{\mathrm{K}}$) are derived via:
  </p>
  <div style="text-align: center; margin: 6px 0; font-size: 9.8pt;">
    $$F_i = \max\left(0, \frac{NR_i \cdot Y_{\mathrm{target}} - \eta_i \cdot S_i}{\omega_i}\right)$$
  </div>
  <p>
    where $NR_i$ is the nutrient uptake requirement ($\text{kg/quintal}$), $\eta_i$ is the soil pool release efficiency factor, and $\omega_i$ is the commercial fertilizer absorption coefficient.
  </p>

  <h3>3.4 Soil Acidity Neutralization: Agricultural Limestone Equivalent ($LR_{\mathrm{CaCO}_3}$)</h3>
  <p>
    When measured soil pH drops below $5.5$, phytotoxic trivalent aluminum cations ($\mathrm{Al}^{3+}$) hydrolyze and displace calcium, causing severe root stunting. The required calcium carbonate neutralizing rate ($LR_{\mathrm{CaCO}_3}$, in $\text{kg}\cdot\text{ha}^{-1}$) is calculated using exchangeable aluminum saturation ($Al_{\mathrm{sat}}$) and effective cation exchange capacity ($\mathrm{ECEC}$):
  </p>
  <div style="text-align: center; margin: 6px 0; font-size: 9.8pt;">
    $$LR_{\mathrm{CaCO}_3} = \left[ 1.5 \cdot \left( Al_{\mathrm{sat}} - Al_{\mathrm{target}} \right) \cdot \mathrm{ECEC} \right] \cdot \rho_{\mathrm{bulk}} \cdot d_{\mathrm{root}} \cdot \frac{100}{\mathrm{ENV}}$$
  </div>
  <p>
    where $\mathrm{ENV}$ is the Effective Neutralizing Value of commercial agricultural lime, $\rho_{\mathrm{bulk}}$ is soil bulk density ($1.35\text{ g/cm}^3$), and $d_{\mathrm{root}}$ is plow depth ($0.15\text{ m}$).
  </p>

  <h3>3.5 Sodic Soil Reclamation: Phosphogypsum Requirement ($GR_{\mathrm{gypsum}}$)</h3>
  <p>
    In sodic soils where the Exchangeable Sodium Percentage ($\mathrm{ESP} = 100 \cdot [\mathrm{Na}^+] / \mathrm{CEC}$) exceeds 15% and electrical conductivity ($\mathrm{EC}$) indicates alkaline structural breakdown, calcium sulfate dihydrate ($\mathrm{CaSO}_4\cdot 2\mathrm{H}_2\mathrm{O}$) is stoichiometrically required to displace adsorbed sodium cations:
  </p>
  <div style="text-align: center; margin: 6px 0; font-size: 9.8pt;">
    $$GR_{\mathrm{gypsum}} = 0.086 \cdot \mathrm{CEC} \cdot (\mathrm{ESP}_{\mathrm{initial}} - \mathrm{ESP}_{\mathrm{target}}) \cdot \rho_{\mathrm{bulk}} \cdot d_{\mathrm{root}} \cdot f_{\mathrm{reclaim}}$$
  </div>
  <p>
    where $f_{\mathrm{reclaim}}$ is the exchange efficiency factor ($1.25$ for clay loam soils). Displaced sodium forms soluble sodium sulfate ($\mathrm{Na}_2\mathrm{SO}_4$) which is subsequently leached through drainage channels.
  </p>
</div>
"""

PAGE_16_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 3 (CONTINUED)</div>
    <div class="chap-main-title">TOPOGRAPHICAL HYDROLOGY &amp; FAO-56 PENMAN-MONTEITH EVAPOTRANSPIRATION</div>
  </div>

  <h3>3.6 The Standard FAO-56 Penman-Monteith Formulation</h3>
  <p>
    To compute plot-level crop water consumption without requiring expensive physical eddy-covariance flux towers, AgroLensAI implements the physically-based <b>FAO-56 Penman-Monteith</b> reference crop evapotranspiration ($\mathrm{ET}_0$, in $\text{mm}\cdot\text{day}^{-1}$):
  </p>
  <div style="text-align: center; margin: 8px 0; font-size: 10pt;">
    $$\mathrm{ET}_0 = \frac{0.408 \Delta (R_n - G) + \gamma \frac{900}{T + 273} u_2 (e_s - e_a)}{\Delta + \gamma (1 + 0.34 u_2)}$$
  </div>
  <p>
    where $R_n$ is net radiation at crop surface ($\text{MJ}\cdot\text{m}^{-2}\cdot\text{day}^{-1}$), $G$ is soil heat flux density ($\text{MJ}\cdot\text{m}^{-2}\cdot\text{day}^{-1}$, taken as $0$ for daily calculations), $T$ is mean daily ambient temperature at $2\text{ m}$ height ($^\circ\text{C}$), $u_2$ is wind speed at $2\text{ m}$ ($m\cdot s^{-1}$), $e_s$ is saturation vapor pressure ($\text{kPa}$), $e_a$ is actual vapor pressure ($\text{kPa}$), $\Delta$ is the slope of the saturation vapor pressure-temperature curve ($\text{kPa}\cdot^\circ\text{C}^{-1}$), and $\gamma$ is the psychrometric constant ($0.0666\text{ kPa}\cdot^\circ\text{C}^{-1}$).
  </p>

  <h3>3.7 Net Radiation ($R_n$) and Atmospheric Vapor Deficit</h3>
  <p>
    Saturation vapor pressure $e_s$ is calculated using the mean of values at daily maximum and minimum temperatures:
  </p>
  <div style="text-align: center; margin: 8px 0; font-size: 10pt;">
    $$e^\circ(T) = 0.6108 \exp\left( \frac{17.27 T}{T + 237.3} \right), \quad e_s = \frac{e^\circ(T_{\mathrm{max}}) + e^\circ(T_{\mathrm{min}})}{2}, \quad e_a = e_s \cdot \frac{RH_{\mathrm{mean}}}{100}$$
  </div>

  <h3>3.8 Crop Evapotranspiration ($\mathrm{ET}_c$) and Deficit Irrigation Depth ($D_{\mathrm{net}}$)</h3>
  <p>
    Actual crop water demand $\mathrm{ET}_c$ scales reference evapotranspiration by the crop phenological coefficient $K_c$ corresponding to current vegetative growth stage: $\mathrm{ET}_c = K_c \cdot \mathrm{ET}_0$. The net irrigation depth required ($D_{\mathrm{net}}$, in $\text{mm}$) accounts for effective rainfall $P_{\mathrm{eff}}$:
  </p>
  <div style="text-align: center; margin: 8px 0; font-size: 10pt;">
    $$D_{\mathrm{net}} = \max(0, \mathrm{ET}_c - P_{\mathrm{eff}}), \quad t_{\mathrm{pump}} = \frac{10 \cdot D_{\mathrm{net}} \cdot A_{\mathrm{plot}}}{Q_{\mathrm{discharge}} \cdot \eta_{\mathrm{irrigation}}}$$
  </div>
  <p>
    where $Q_{\mathrm{discharge}}$ is pump flow rate ($\text{m}^3\cdot\text{hr}^{-1}$) and $\eta_{\mathrm{irrigation}}$ is water application efficiency (0.90 for drip, 0.75 for sprinkler, 0.60 for furrow flooding), generating actionable pump runtime schedules for rural operators.
  </p>
</div>
"""

PAGE_17_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 3 (CONTINUED)</div>
    <div class="chap-main-title">GEODESIC SURVEYING GEOMETRY &amp; TOXICOLOGICAL KNAPSACK LIMITS</div>
  </div>

  <h3>3.9 Real-Time Geodesic Haversine Multipath Rejection</h3>
  <p>
    When a farmer walks parcel boundaries recording mobile GPS points, satellite reflections from trees and buildings introduce severe coordinate jitter. The great-circle angular distance $\Delta\sigma$ between successive coordinate pairs $(\phi_1, \lambda_1)$ and $(\phi_2, \lambda_2)$ is derived via the spherical Haversine formula:
  </p>
  <div style="text-align: center; margin: 8px 0; font-size: 9.8pt;">
    $$\Delta\sigma = 2 \arcsin\left( \sqrt{ \sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta\lambda}{2}\right) } \right), \quad d = R_{\mathrm{earth}} \cdot \Delta\sigma$$
  </div>
  <p>
    where $R_{\mathrm{earth}} = 6,371,000\text{ m}$. Vertices exhibiting apparent velocity $v = d/\Delta t &gt; 3.5\text{ m/s}$ (exceeding human walking speed) or $\mathrm{HDOP} &gt; 4.0$ are classified as multipath artifacts and deterministically purged from the coordinate queue.
  </p>

  <h3>3.10 Closed-Loop Shoelace Surveyor Surface Area Calculation ($A_{\mathrm{plot}}$)</h3>
  <p>
    The filtered geographic polygon vertices are projected onto a local metric Cartesian tangent plane using latitude-dependent scaling factors $x_i = R_{\mathrm{earth}} \lambda_i \cos(\bar{\phi}) \frac{\pi}{180}$ and $y_i = R_{\mathrm{earth}} \phi_i \frac{\pi}{180}$. Parcel acreage is computed via Gauss's classical surveyor area formula:
  </p>
  <div style="text-align: center; margin: 8px 0; font-size: 9.8pt;">
    $$A_{\mathrm{plot}} = \frac{1}{2} \left| \sum_{i=1}^{n-1} (x_i y_{i+1} - x_{i+1} y_i) + (x_n y_1 - x_1 y_n) \right|$$
  </div>

  <h3>3.11 CIBRC Knapsack Sprayer Dilution Chemistry &amp; Toxicological Ceilings</h3>
  <p>
    To prevent phytotoxicity and operator intoxication, chemical pesticide dosage recommendations must never exceed Central Insecticides Board statutory ceilings. For a standard knapsack tank capacity $V_{\mathrm{knapsack}} = 15\text{ L}$ and approved active ingredient concentration $C_{\mathrm{max}}$ ($\text{g/L}$ or $\text{mL/L}$), the maximum formulation volume $V_{\mathrm{formulation}}$ per knapsack charge is strictly bounded by:
  </p>
  <div style="text-align: center; margin: 8px 0; font-size: 9.8pt;">
    $$V_{\mathrm{formulation}} \le \frac{C_{\mathrm{max}} \cdot V_{\mathrm{knapsack}}}{\zeta_{\mathrm{a.i.}} \cdot \rho_{\mathrm{formulation}}}, \quad N_{\mathrm{tanks}} = \left\lceil \frac{V_{\mathrm{water/ha}} \cdot A_{\mathrm{plot}}}{V_{\mathrm{knapsack}}} \right\rceil$$
  </div>
  <p>
    where $\zeta_{\mathrm{a.i.}}$ is the percentage of active ingredient in commercial formulation and $V_{\mathrm{water/ha}}$ is standard field spray volume ($500\text{ L/ha}$ for foliar canopy coverage).
  </p>
</div>
"""

PAGE_18_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 4</div>
    <div class="chap-main-title">SYSTEM ARCHITECTURE, MULTIMODAL PIPELINE &amp; COMPONENT TOPOLOGY</div>
  </div>

  <h3>4.1 High-Density Multimodal Architecture Overview</h3>
  <p>
    AgroLensAI is engineered as an edge-resilient, circular agronomic computational platform structured into eight tightly integrated functional modules (designated Modules 100 through 800). Unlike legacy monolithic agricultural apps, AgroLensAI decouples heavy computational processing into discrete microservices communicatively coupled through an asynchronous, high-throughput central system bus.
  </p>

  <h3>4.2 Granular Breakdown of Functional Modules (100–800)</h3>
  <ul>
    <li><b>Module 100 (Optical &amp; Telemetry Ingest):</b> Interfaces with mobile camera hardware (110), noise-filtered multilingual audio capture (120), real-time GNSS positioning receiver (130), adaptive connectivity mode selector (140), telemetry buffer (150), and UUID tracking session manager (160).</li>
    <li><b>Module 200 (Dual-Stage Phytopathology):</b> Encapsulates image preprocessor (210), Gate 1 plant sanity filter (220), Gate 2 deep vision classifier (230), confidence validator (240), local edge fallback rules (250), and CIBRC knapsack dilution engine (260).</li>
    <li><b>Module 300 (Soil Chemistry Stoichiometry):</b> Houses NPK deficit balancer (310), acidity lime neutralizer (320), phosphogypsum sodic reclamation engine (330), organic carbon decay model (340), commercial fertilizer formulator (350), and deficiency rule analyzer (360).</li>
    <li><b>Module 400 (Micro-Topography &amp; Hydrology):</b> Coordinates 30m SRTM DEM tile streaming (410), bicubic surface interpolator (420), slope/aspect vector engine (430), hydrological flow modeler (440), contour generator (450), and FAO-56 Penman-Monteith daily irrigation scheduler (460).</li>
    <li><b>Module 500 (Spatial Mandi Econometrics):</b> Manages APMC modal price ingestion (510), statutory MSP benchmarking (520), arrival pressure analyzer (530), FAQ moisture discount protector (540), e-NWR warehouse arbitrage engine (550), and transport freight optimizer (560).</li>
    <li><b>Module 600 (Geodesic Plot Scouting):</b> Manages satellite vertex streamer (610), Haversine jitter filter (620), Shoelace polygon area surveyor (630), cadastral khasra aligner (640), agronomic telemetry packager (650), and PMFBY insurance dossier compiler (660).</li>
    <li><b>Module 700 (Zero-Trust Validation &amp; Circuit Breaker):</b> Enforces Zod schema payload inspection (710), coordinate clamping (720), agronomic bounds check (730), MIME rejection (740), 4-second latency circuit breaker (750), and edge fallback dispatcher (760).</li>
    <li><b>Module 800 (Edge Persistence &amp; Offline Sync):</b> Provides browser IndexedDB storage (810), Service Worker cache (820), deterministic offline rule engine (830), delta mutation queue (840), sync reconciler (850), and disconnected UI dispatcher (860).</li>
  </ul>
</div>
"""

PAGE_19_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 4 (CONTINUED)</div>
    <div class="chap-main-title">FIG. 4.1: AGROLENSAI MULTIMODAL SYSTEM ARCHITECTURAL SCHEMATIC</div>
  </div>

  <p style="font-size: 9.3pt; margin-bottom: 6px;">
    Figure 4.1 illustrates the complete system architecture, data bus topology, and component interactions across Modules 100 through 800 under the secure boundary gateway.
  </p>

  <div style="text-align: center; margin: 4px auto;">
    <svg width="680" height="340" viewBox="0 0 740 375" xmlns="http://www.w3.org/2000/svg" style="background:#ffffff; border:1px solid #111111; padding:4px;">
      <defs>
        <marker id="ar1" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#111111" />
        </marker>
      </defs>
      <rect x="5" y="5" width="730" height="365" fill="#ffffff" stroke="#111111" stroke-width="1.3" stroke-dasharray="4,2"/>
      <text x="370" y="20" text-anchor="middle" font-family="Times New Roman, serif" font-size="11" font-weight="bold">FIG. 4.1: MULTIMODAL SYSTEM ARCHITECTURE &amp; INTERCONNECTED DATA BUS</text>
      
      <!-- Modules 100 to 600 -->
      <g transform="translate(14, 30)">
        <rect x="0" y="0" width="112" height="200" fill="#f8fafc" stroke="#000" stroke-width="1"/>
        <text x="56" y="14" text-anchor="middle" font-size="8.5" font-weight="bold">100: OPTICAL</text>
        <rect x="5" y="24" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="38" text-anchor="middle" font-size="7.5">110 Camera Input</text>
        <rect x="5" y="50" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="64" text-anchor="middle" font-size="7.5">120 Voice Input</text>
        <rect x="5" y="76" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="90" text-anchor="middle" font-size="7.5">130 GPS Telemetry</text>
        <rect x="5" y="102" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="116" text-anchor="middle" font-size="7.5">140 Mode Selector</text>
        <rect x="5" y="128" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="142" text-anchor="middle" font-size="7.5">150 Sensor Buffer</text>
        <rect x="5" y="154" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="168" text-anchor="middle" font-size="7.5">160 Session Mgr</text>
      </g>
      <g transform="translate(134, 30)">
        <rect x="0" y="0" width="112" height="200" fill="#f8fafc" stroke="#000" stroke-width="1"/>
        <text x="56" y="14" text-anchor="middle" font-size="8.5" font-weight="bold">200: PATHO</text>
        <rect x="5" y="24" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="38" text-anchor="middle" font-size="7.5">210 Preprocessor</text>
        <rect x="5" y="50" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="64" text-anchor="middle" font-size="7.5">220 Gate 1 Sanity</text>
        <rect x="5" y="76" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="90" text-anchor="middle" font-size="7.5">230 Gate 2 Vision</text>
        <rect x="5" y="102" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="116" text-anchor="middle" font-size="7.5">240 Validator</text>
        <rect x="5" y="128" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="142" text-anchor="middle" font-size="7.5">250 Edge Fallback</text>
        <rect x="5" y="154" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="168" text-anchor="middle" font-size="7.5">260 Knapsack Calc</text>
      </g>
      <g transform="translate(254, 30)">
        <rect x="0" y="0" width="112" height="200" fill="#f8fafc" stroke="#000" stroke-width="1"/>
        <text x="56" y="14" text-anchor="middle" font-size="8.5" font-weight="bold">300: SOIL</text>
        <rect x="5" y="24" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="38" text-anchor="middle" font-size="7.5">310 NPK Balancer</text>
        <rect x="5" y="50" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="64" text-anchor="middle" font-size="7.5">320 Lime Neutralizer</text>
        <rect x="5" y="76" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="90" text-anchor="middle" font-size="7.5">330 Gypsum Reclaim</text>
        <rect x="5" y="102" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="116" text-anchor="middle" font-size="7.5">340 Org Carbon</text>
        <rect x="5" y="128" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="142" text-anchor="middle" font-size="7.5">350 Split Fertilizer</text>
        <rect x="5" y="154" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="168" text-anchor="middle" font-size="7.5">360 Deficiency Rule</text>
      </g>
      <g transform="translate(374, 30)">
        <rect x="0" y="0" width="112" height="200" fill="#f8fafc" stroke="#000" stroke-width="1"/>
        <text x="56" y="14" text-anchor="middle" font-size="8.5" font-weight="bold">400: HYDRO</text>
        <rect x="5" y="24" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="38" text-anchor="middle" font-size="7.5">410 DEM Streaming</text>
        <rect x="5" y="50" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="64" text-anchor="middle" font-size="7.5">420 Bicubic Spline</text>
        <rect x="5" y="76" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="90" text-anchor="middle" font-size="7.5">430 Slope / Aspect</text>
        <rect x="5" y="102" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="116" text-anchor="middle" font-size="7.5">440 Runoff Paths</text>
        <rect x="5" y="128" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="142" text-anchor="middle" font-size="7.5">450 Contours</text>
        <rect x="5" y="154" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="168" text-anchor="middle" font-size="7.5">460 Penman-Monteith</text>
      </g>
      <g transform="translate(494, 30)">
        <rect x="0" y="0" width="112" height="200" fill="#f8fafc" stroke="#000" stroke-width="1"/>
        <text x="56" y="14" text-anchor="middle" font-size="8.5" font-weight="bold">500: MANDI</text>
        <rect x="5" y="24" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="38" text-anchor="middle" font-size="7.5">510 APMC Prices</text>
        <rect x="5" y="50" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="64" text-anchor="middle" font-size="7.5">520 MSP Benchmark</text>
        <rect x="5" y="76" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="90" text-anchor="middle" font-size="7.5">530 Inflow Pressure</text>
        <rect x="5" y="102" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="116" text-anchor="middle" font-size="7.5">540 FAQ Moisture</text>
        <rect x="5" y="128" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="142" text-anchor="middle" font-size="7.5">550 e-NWR Storage</text>
        <rect x="5" y="154" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="168" text-anchor="middle" font-size="7.5">560 Freight Logistics</text>
      </g>
      <g transform="translate(614, 30)">
        <rect x="0" y="0" width="112" height="200" fill="#f8fafc" stroke="#000" stroke-width="1"/>
        <text x="56" y="14" text-anchor="middle" font-size="8.5" font-weight="bold">600: SCOUTING</text>
        <rect x="5" y="24" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="38" text-anchor="middle" font-size="7.5">610 GPS Stream</text>
        <rect x="5" y="50" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="64" text-anchor="middle" font-size="7.5">620 Haversine Filter</text>
        <rect x="5" y="76" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="90" text-anchor="middle" font-size="7.5">630 Shoelace Area</text>
        <rect x="5" y="102" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="116" text-anchor="middle" font-size="7.5">640 Khasra Align</text>
        <rect x="5" y="128" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="142" text-anchor="middle" font-size="7.5">650 Telemetry Pack</text>
        <rect x="5" y="154" width="102" height="22" fill="#fff" stroke="#444" stroke-width="0.7" rx="2"/><text x="56" y="168" text-anchor="middle" font-size="7.5">660 PMFBY Dossier</text>
      </g>

      <!-- Central Interconnected Data Bus -->
      <line x1="20" y1="242" x2="720" y2="242" stroke="#000" stroke-width="2.2"/>
      <line x1="70" y1="230" x2="70" y2="242" stroke="#000" stroke-width="1.2"/>
      <line x1="190" y1="230" x2="190" y2="242" stroke="#000" stroke-width="1.2"/>
      <line x1="310" y1="230" x2="310" y2="242" stroke="#000" stroke-width="1.2"/>
      <line x1="430" y1="230" x2="430" y2="242" stroke="#000" stroke-width="1.2"/>
      <line x1="550" y1="230" x2="550" y2="242" stroke="#000" stroke-width="1.2"/>
      <line x1="670" y1="230" x2="670" y2="242" stroke="#000" stroke-width="1.2"/>

      <line x1="190" y1="242" x2="190" y2="256" stroke="#000" stroke-width="1.2" marker-end="url(#ar1)"/>
      <line x1="550" y1="242" x2="550" y2="256" stroke="#000" stroke-width="1.2" marker-end="url(#ar1)"/>

      <!-- Foundation Modules 700 & 800 -->
      <g transform="translate(25, 258)">
        <rect x="0" y="0" width="330" height="98" fill="#f1f5f9" stroke="#000" stroke-width="1"/>
        <text x="165" y="14" text-anchor="middle" font-size="8" font-weight="bold">700: ZERO-TRUST VALIDATION &amp; CIRCUIT BREAKER</text>
        <rect x="6" y="20" width="98" height="20" fill="#fff" stroke="#333" stroke-width="0.6" rx="2"/><text x="55" y="33" text-anchor="middle" font-size="7">710 Zod Schema</text>
        <rect x="116" y="20" width="98" height="20" fill="#fff" stroke="#333" stroke-width="0.6" rx="2"/><text x="165" y="33" text-anchor="middle" font-size="7">720 Coord Clamp</text>
        <rect x="226" y="20" width="98" height="20" fill="#fff" stroke="#333" stroke-width="0.6" rx="2"/><text x="275" y="33" text-anchor="middle" font-size="7">730 pH/NPK Bounds</text>
        <rect x="6" y="46" width="98" height="20" fill="#fff" stroke="#333" stroke-width="0.6" rx="2"/><text x="55" y="59" text-anchor="middle" font-size="7">740 MIME Reject</text>
        <rect x="116" y="46" width="98" height="20" fill="#fff" stroke="#333" stroke-width="0.6" rx="2"/><text x="165" y="59" text-anchor="middle" font-size="7">750 4s Circuit Brk</text>
        <rect x="226" y="46" width="98" height="20" fill="#fff" stroke="#333" stroke-width="0.6" rx="2"/><text x="275" y="59" text-anchor="middle" font-size="7">760 Edge Fallback</text>
        <text x="165" y="86" text-anchor="middle" font-size="6.8" font-style="italic">Strict Inbound Validation &amp; Latency-Bounded Isolation</text>
      </g>
      <g transform="translate(385, 258)">
        <rect x="0" y="0" width="330" height="98" fill="#f1f5f9" stroke="#000" stroke-width="1"/>
        <text x="165" y="14" text-anchor="middle" font-size="8" font-weight="bold">800: EDGE PERSISTENCE &amp; OFFLINE SYNCHRONIZATION</text>
        <rect x="6" y="20" width="98" height="20" fill="#fff" stroke="#333" stroke-width="0.6" rx="2"/><text x="55" y="33" text-anchor="middle" font-size="7">810 IndexedDB</text>
        <rect x="116" y="20" width="98" height="20" fill="#fff" stroke="#333" stroke-width="0.6" rx="2"/><text x="165" y="33" text-anchor="middle" font-size="7">820 Service Worker</text>
        <rect x="226" y="20" width="98" height="20" fill="#fff" stroke="#333" stroke-width="0.6" rx="2"/><text x="275" y="33" text-anchor="middle" font-size="7">830 Offline Rules</text>
        <rect x="6" y="46" width="98" height="20" fill="#fff" stroke="#333" stroke-width="0.6" rx="2"/><text x="55" y="59" text-anchor="middle" font-size="7">840 Delta Queue</text>
        <rect x="116" y="46" width="98" height="20" fill="#fff" stroke="#333" stroke-width="0.6" rx="2"/><text x="165" y="59" text-anchor="middle" font-size="7">850 Sync Resolver</text>
        <rect x="226" y="46" width="98" height="20" fill="#fff" stroke="#333" stroke-width="0.6" rx="2"/><text x="275" y="59" text-anchor="middle" font-size="7">860 Disconnect UI</text>
        <text x="165" y="86" text-anchor="middle" font-size="6.8" font-style="italic">Zero-Downtime Offline Execution &amp; Cloud Mutation Replay</text>
      </g>
    </svg>
  </div>
</div>
"""

PAGE_20_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 4 (CONTINUED)</div>
    <div class="chap-main-title">ZERO-TRUST RUNTIME BOUNDARY VALIDATION GATEWAY (MODULE 700)</div>
  </div>

  <h3>4.4 Zero-Trust Runtime Philosophy</h3>
  <p>
    Agricultural field software operates in adversarial network environments characterized by noisy GPS sensor buffers, malformed telemetry, and intermittent connectivity. AgroLensAI rejects the implicit trust assumptions of conventional web APIs by establishing a <b>Zero-Trust Runtime Boundary Validation Gateway</b> (Module 700). Every inbound HTTP request is intercepted and validated against strict TypeScript/Zod schemas before any controller or AI inference logic is invoked.
  </p>

  <h3>4.5 Geographic &amp; Agronomic Boundary Clamping</h3>
  <p>
    The validation gateway enforces physical invariants directly at the network ingress layer:
  </p>
  <ul>
    <li><b>Coordinate Clamping:</b> Latitudes are strictly bounded within $[-90.0, +90.0]^\circ$ and longitudes within $[-180.0, +180.0]^\circ$. Requests containing NaN, out-of-bounds numbers, or inverted coordinate pairs are terminated immediately with an HTTP 400 Bad Request status code.</li>
    <li><b>Agronomic Soil Invariants:</b> Soil pH is verified to lie within the biologically viable terrestrial range $[3.0, 11.0]$. Electrical conductivity ($EC$) must be non-negative, and macronutrient values ($N, P, K$) cannot be negative.</li>
    <li><b>MIME Type &amp; Payload Verification:</b> Diagnostic image uploads are inspected via binary magic-number byte headers. Disallowed formats (such as executables, corrupted blobs, or SVGs) are rejected before memory allocation.</li>
  </ul>

  <h3>4.6 Four-Second Latency Circuit Breaker Architecture</h3>
  <p>
    To prevent network hanging in rural edge zones, all outbound calls to remote AI inference models and weather APIs are wrapped in an automated circuit breaker with a <b>4,000-millisecond hard latency ceiling</b>. If upstream response latency exceeds four seconds or the rolling error rate exceeds 20%, the circuit breaker trips instantly, severing the remote connection and invoking local deterministic rule engines (Module 760). This ensures the mobile application delivers uninterrupted sub-second decision support regardless of cloud server outages.
  </p>
</div>
"""

PAGE_21_HTML = r"""
<div class="report-page">
  <div class="report-chapter-header">
    <div class="chap-badge">CHAPTER 4 (CONTINUED)</div>
    <div class="chap-main-title">DATA FLOW DIAGRAMS: DFD LEVEL 0, LEVEL 1 &amp; LEVEL 2</div>
  </div>

  <h3>4.7 DFD Level 0: Context Architecture</h3>
  <p>
    At the macro level, the AgroLensAI Context Diagram illustrates interactions between four primary external entities: the Smallholder Farmer, IoT Field Sensors / GPS Satellites, National Agmarknet/APMC Mandi Feeds, and the Cloud Agronomic Model Registry. Telemetry and foliar photos flow into the system under zero-trust bounds, and verified advisories (CIBRC dosages, fertilizer schedules, irrigation runtimes, and e-NWR arbitrage) flow back to the operator.
  </p>

  <h3>4.8 DFD Level 1: Subsystem Functional Data Flow</h3>
  <p>
    The Level 1 DFD decomposes data routing across the eight functional modules:
  </p>
  <ul>
    <li><b>Process 1.0 (Optical Ingestion &amp; Gating):</b> Receives foliar frames, validates botanical foliage via Gate 1, and routes verified foliage to Process 2.0 while discarding non-plant payloads.</li>
    <li><b>Process 2.0 (Pathogen Inference &amp; CIBRC Limiter):</b> Maps disease classes and computes knapsack dilution volumes based on tank capacity and CIBRC safety limits.</li>
    <li><b>Process 3.0 (Soil Stoichiometric Balancing):</b> Ingests Soil Health Card parameters, balances NPK elemental deficits, and derives CaCO3 lime and phosphogypsum rates.</li>
    <li><b>Process 4.0 (DEM Topography &amp; Hydrology):</b> Streams 30m elevation tiles, interpolates slope/aspect vectors, and runs the FAO-56 Penman-Monteith irrigation loop.</li>
    <li><b>Process 5.0 (Mandi Market Econometrics):</b> Compares live wholesale prices against statutory MSP benchmarks, applies FAQ moisture deduction rules, and evaluates warehouse receipt storage gains.</li>
    <li><b>Process 6.0 (Geodesic Plot Scouting):</b> Filters GPS streams via Haversine distances, calculates parcel acreage using Shoelace geometry, and formats PMFBY insurance dossiers.</li>
  </ul>

  <h3>4.9 DFD Level 2: Offline Persistence &amp; Cloud Mutation Replay</h3>
  <p>
    The Level 2 DFD details the offline transaction queue: when connectivity is lost, diagnostic and surveying mutation records are written to local browser IndexedDB. Upon network recovery, the sync engine transmits queued deltas with monotonic timestamp ordering, resolving conflicts and updating centralized farmer history.
  </p>
</div>
"""
