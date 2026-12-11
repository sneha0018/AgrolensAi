# -*- coding: utf-8 -*-
r"""
Academic Research Paper Sections 1 to 5
Department of Computer Science and Engineering (AIML), AMC Engineering College
"""

SECTION_1_INTRO = r"""
<h2>1. Introduction &amp; Problem Landscape</h2>
<p>
Agriculture represents the foundational socioeconomic pillar of developing economies across the Global South. In the Republic of India, the agrarian ecosystem engages approximately 54.6% of the national workforce and contributes significantly to Gross Value Added (GVA). However, national agricultural operational holdings are characterized by extreme land fragmentation: according to the Agriculture Census of India, small and marginal farmers (operational landholdings below 2.0 hectares, with a national average of 1.08 hectares) constitute 86.2% of total farming households. These smallholders operate under severe resource constraints, high exposure to biotic and abiotic stresses, and severe institutional asymmetries in accessing scientific extension advisory services.
</p>
<p>
Crop losses resulting from phytopathogenic infections (fungal, bacterial, viral, and phytoplasmal agents) and insect pest infestations account for an estimated 15% to 25% of annual crop yield depletion nationwide, translating to recurring economic losses exceeding USD 29 billion per annum. In conventional farming practices, when symptoms such as chlorosis, necrosis, vascular wilting, powdery mildew, or foliar blighting manifest on crop canopies, smallholders rarely have immediate access to certified agronomists or Krishi Vigyan Kendras (KVKs). Instead, the vast majority rely on informal local agrochemical input dealers. This supply-chain dynamic creates an inherent conflict of interest: retail input dealers frequently recommend broad-spectrum synthetic chemical fungicides and insecticides with excessive active ingredient concentrations, incorrect tank-mix combinations, and uncalibrated knapsack sprayer dilution ratios. Consequently, smallholders experience rapid escalation in cultivation input expenditures, accelerated chemical resistance development in target pathogens (such as <i>Magnaporthe oryzae</i> in rice or <i>Bemisia tabaci</i> in cotton), devastating environmental runoff into shallow aquifers, and contamination of food produce exceeding statutory Maximum Residue Limits (MRLs).
</p>
<p>
Simultaneously, smallholders are besieged by compounding abiotic and market vulnerabilities. Soil chemical degradation—manifesting as extreme soil acidity in humid tropical zones (pH &lt; 5.5, accompanied by aluminum and manganese toxicity) and extensive sodicity/alkalinity in semi-arid canal command zones (pH &gt; 8.5, characterized by excessive Exchangeable Sodium Percentage [ESP &gt; 15%] and structural soil dispersion)—severely restricts nutrient uptake efficiency. Furthermore, localized wholesale market ("Mandi") transactions regulated under the Agricultural Produce Market Committee (APMC) framework exhibit severe spatial price dispersion and temporal volatility. Lacking access to verified, real-time market arrivals and price forecasting grounded in spatial transport friction, smallholders systematically succumb to distress selling at farm-gate prices significantly below Fair Average Quality (FAQ) spot valuations.
</p>
<p>
While recent breakthroughs in Computer Vision (CV) and Multimodal Large Language Models (LMMs) have demonstrated remarkable capabilities in multimodal reasoning, attempting to deploy standard foundation models (such as unconstrained zero-shot Gemini, GPT-4V, or Claude) directly into rural agronomic workflows introduces catastrophic failure modes:
</p>
<ul>
    <li><b>Out-of-Domain Pathological Hallucinations:</b> Naive vision-language pipelines lack hard botanical domain boundaries. When presented with out-of-domain images (such as animal dermis, human facial lesions, mechanical engine components, or indoor furniture), standard LMMs routinely hallucinate foliar blights, rusts, or nutrient deficiencies, generating high-confidence diagnoses and prescribing severe synthetic agrochemicals for non-existent crops.</li>
    <li><b>Healthy-Leaf Over-Prescription:</b> When presented with healthy, disease-free crop foliage displaying benign physiological traits (e.g., natural trichomes, physiological anthocyanin pigmentation, or non-pathogenic mechanical abrasions), unconstrained models exhibit a strong positive-predictive bias, hallucinating micro-infections and recommending toxic chemical fungicide sprays where zero intervention is clinically indicated.</li>
    <li><b>Chemical Toxicity and Dosage Violations:</b> Unconstrained models lack grounding in national regulatory statutes, such as the Central Insecticides Board &amp; Registration Committee (CIBRC) schedules under the Insecticides Act of 1968. They frequently hallucinate banned formulations, generate lethal chemical cocktails, or propose volume concentrations that violate Maximum Permissible Knapsack Sprayer Limits, endangering farmer health and agro-ecosystems.</li>
    <li><b>Total Operational Fragility in Rural Connectivity Dead-Zones:</b> Cloud-tethered deep learning architectures require high-bandwidth cellular uplinks to transmit multi-megabyte imagery. In remote rural villages and farm fields characterized by 2G/EDGE or complete cellular blackouts, cloud-only systems become entirely inoperable.</li>
</ul>
<p>
To resolve this multidimensional crisis, this paper presents <b>AgroLensAI</b>, an enterprise-grade, fault-tolerant edge-cloud progressive web framework engineered to deliver clinical-grade, zero-hallucination digital agronomy for smallholder farming ecosystems. AgroLensAI decouples probabilistic multimodal inference from deterministic regulatory validation through a multi-gate clinical safety pipeline.
</p>

<h3>1.1 Primary Research Contributions</h3>
<p>The primary architectural, mathematical, and empirical contributions of this work are summarized as follows:</p>
<ol>
    <li><b>Multi-Gate Botanical Verification &amp; Anti-Hallucination Pipeline:</b> We formulate a 5-tier Bayesian domain-verification architecture that deterministically rejects out-of-domain non-plant inputs, enforces a healthy-leaf zero-spray shield, validates clinical phenology against Indian Council of Agricultural Research (ICAR) guidelines, and clamps agrochemical recommendations strictly within CIBRC statutory knapsack dosage bounds.</li>
    <li><b>Closed-Loop Soil Physicochemical Stoichiometric Engine:</b> We develop a deterministic soil remediation subsystem that models Shoemaker-McLean-Pratt (SMP) buffer equilibrium for lime requirement ($LR$) calculation in acidic soils, Exchangeable Sodium Percentage (ESP) mass-balance kinetics for gypsum requirement ($GR$) in sodic soils, and target-yield stoichiometric N-P-K fertilizer balancing.</li>
    <li><b>Agro-Hydrological Yield Forecasting Engine:</b> We formalize a dynamic crop yield prediction engine that couples real-time FAO-56 Penman-Monteith reference evapotranspiration ($ET_0$) with thermal Growing Degree Day (GDD) summations and water-stress yield response factors ($K_y$) across distinct crop growth stages.</li>
    <li><b>Spatial Mandi Econometrics &amp; Search-Grounded Engine:</b> We implement a spatial market intelligence engine that integrates live APMC market data with search-grounded temporal trend extraction, Haversine transport friction modeling, and in-memory TTL caching to eliminate latency bottlenecks.</li>
    <li><b>Edge-Native Heuristic Fallback Engine:</b> We construct an offline-resilient architecture utilizing a 50MB client-side IndexedDB database and regex-driven token-matching engine that provides sub-15ms disease scanning for 150+ crop diseases under absolute network disconnection.</li>
    <li><b>Extensive Field Trials and Empirical Benchmarking:</b> We evaluate AgroLensAI across 8,298 real-world crop specimens, an adversarial benchmark of 1,200 non-crop distractors, and a multi-season field trial spanning 140 smallholder farming plots across Karnataka, proving superior diagnostic accuracy, zero chemical hallucination, and substantial cost savings.</li>
</ol>
"""

SECTION_2_RELATED = r"""
<h2>2. Related Work &amp; Comparative Analysis</h2>

<h3>2.1 Computer Vision in Phytopathology</h3>
<p>
Early automated plant disease recognition relied on handcrafted feature descriptors, such as Color Co-occurrence Matrices (CCM), Scale-Invariant Feature Transform (SIFT), and Gray-Level Co-occurrence Matrices (GLCM) coupled with Support Vector Machines (SVM) or Random Forests. The transition to deep convolutional neural networks (CNNs), catalyzed by Mohanty et al. (2016) utilizing AlexNet and GoogLeNet on the laboratory-curated PlantVillage dataset, demonstrated laboratory classification accuracies exceeding 99%. Subsequent advancements leveraged deeper architectures including ResNet-50, DenseNet-121, and EfficientNet-B4.
</p>
<p>
However, as demonstrated by Singh et al. (2020) and Barbedo (2019), CNN classifiers trained on uniform, laboratory-conditioned backgrounds fail catastrophically when deployed under real-world agricultural conditions. In open-field environments, complex foliar occlusions, dynamic solar irradiance, background soil clutter, dew droplets, and co-occurring insect pest damage degrade convolutional model accuracy by up to 38%. More critically, closed-set softmax classifiers inevitably assign high-confidence pathogen labels to out-of-domain images (such as weeds, human hands, or mechanical equipment) because their hypothesis space is fundamentally closed to the negative class.
</p>

<h3>2.2 Large Multimodal Models (LMMs) and the Grounding Problem</h3>
<p>
The advent of Vision-Language Models (VLMs) and Multimodal Foundation Models (e.g., GPT-4V, Gemini 1.5/2.0/3.0, LLaVA) has introduced zero-shot contextual reasoning to agricultural diagnostics. Unlike isolated classification heads, LMMs can ingest high-resolution foliar imagery alongside unstructured textual symptom descriptions provided by farmers in natural language.
</p>
<p>
Nevertheless, research by Ji et al. (2023) and Bender et al. (2021) underscores the pervasive hazard of hallucination in autoregressive transformers. In phytosanitary applications, hallucination is not merely an inconvenience; it represents an active biosafety hazard. Large models trained on broad internet corpora frequently assimilate speculative agronomic blogs, resulting in dangerous recommendations such as spraying organophosphates at ten times the lethal threshold or prescribing fungicides for physiological disorders caused by boron deficiency. AgroLensAI resolves this grounding failure by interposing a deterministic clinical verification layer between the multimodal LLM output and the end user.
</p>

<h3>2.3 Soil Stoichiometry and Yield Estimation Models</h3>
<p>
Classical crop modeling frameworks, such as DSSAT (Decision Support System for Agrotechnology Transfer) and APSIM (Agricultural Production Systems sIMulator), simulate daily physiological crop growth, carbon assimilation, and nitrogen leaching via complex differential equations. While biologically comprehensive, these mechanistic models require dozens of calibrated soil profile parameters (e.g., hydraulic conductivity curves, volumetric water content at wilting point, root distribution coefficients) that are unobtainable for smallholders operating without precision soil cores. Conversely, purely empirical statistical yield models fail to capture non-linear drought stress shocks. AgroLensAI adopts a parsimonious, semi-empirical formulation based on FAO-56 Penman-Monteith potential evapotranspiration and the Stewart water-yield production function, providing high predictive fidelity with minimal input overhead.
</p>

<h3>2.4 Agricultural Market Price Forecasting and Spatial Arbitrage</h3>
<p>
Econometric modeling of wholesale Mandi prices in developing nations has traditionally utilized Autoregressive Integrated Moving Average (ARIMA), Seasonal ARIMA (SARIMA), and generalized autoregressive conditional heteroskedasticity (GARCH) frameworks to model price volatility. While modern recurrent architectures (LSTM, GRU, Temporal Fusion Transformers) improve sequence forecasting, they universally suffer from data latency: official government agricultural portals (such as Agmarknet) experience data ingestion lags ranging from 24 to 72 hours. Furthermore, smallholders cannot exploit theoretical price differentials across regional markets without factoring in physical freight logistics costs. AgroLensAI bridges this gap by coupling search-grounded live price retrieval with Haversine transport friction modeling.
</p>
"""

SECTION_3_MATH = r"""
<h2>3. Mathematical Formulations &amp; Theoretical Agronomic Models</h2>
<p>
To ensure absolute mathematical rigour and deterministic reproducibility, AgroLensAI formalizes its biological, physicochemical, hydrological, and econometric intelligence into five analytical formulations.
</p>

<h3>3.1 Multi-Gate Bayesian Botanical Verification</h3>
<p>
Let $I \in \mathbb{R}^{H \times W \times C}$ denote the input visual sensor payload, and let $\mathbf{x}_{\text{sym}} \in \mathcal{X}$ represent the natural-language symptom description provided by the farmer. We define the agricultural domain as a composite hypothesis space $\Omega = \Omega_{\text{crop}} \cup \Omega_{\text{weed}} \cup \Omega_{\text{OOD}}$, where $\Omega_{\text{crop}}$ represents valid cultivated botanical taxa, and $\Omega_{\text{OOD}}$ represents out-of-domain distractors.
</p>
<p>
The posterior probability that image $I$ constitutes a valid botanical crop specimen is conditioned on multi-gate feature representations:
</p>
<div class="equation-box">
$$\mathcal{P}(\text{Plant} \mid I) = \frac{\mathcal{P}(I \mid \text{Plant}) \mathcal{P}(\text{Plant})}{\mathcal{P}(I \mid \text{Plant})\mathcal{P}(\text{Plant}) + \mathcal{P}(I \mid \text{OOD})\mathcal{P}(\text{OOD})}$$
<span class="eq-num">(1)</span>
</div>
<p>
To compute the Botanical Verification Score $\mathcal{S}_{\text{bot}} \in [0, 100]$, the vision-language diagnostic pipeline extracts latent botanical taxonomic indicators, foliar venation patterns, and chlorophyll reflectance signatures:
</p>
<div class="equation-box">
$$\mathcal{S}_{\text{bot}} = 100 \times \left[ \omega_1 \cdot \mathbb{I}(\text{Taxon}(I) \in \Omega_{\text{crop}}) + \omega_2 \cdot (1 - \mathcal{H}_{\text{norm}}(P_{\text{path}})) + \omega_3 \cdot \Phi_{\text{texture}}(I) \right]$$
<span class="eq-num">(2)</span>
</div>
<p>
where $\mathcal{H}_{\text{norm}}(P_{\text{path}}) = -\frac{1}{\log_2 K} \sum_{k=1}^K P_k \log_2 P_k$ is the normalized Shannon entropy across candidate pathogen classes, $\Phi_{\text{texture}}(I) \in [0, 1]$ represents the density of biological venation structures, and $\sum_{i=1}^3 \omega_i = 1.0$ (calibrated to $\omega_1=0.50, \omega_2=0.30, \omega_3=0.20$). If $\mathcal{S}_{\text{bot}} \lt  \tau_{\text{plant}}$ (where $\tau_{\text{plant}} = 65.0$), the system triggers an immediate <b>Gate-1 Hard Rejection</b>, suppressing all pathogen classification heads.
</p>

<h3>3.2 CIBRC Statutory Knapsack Safety Clamping</h3>
<p>
Let $D_{\text{raw}}$ denote the raw active ingredient (a.i.) chemical dosage proposed by the probabilistic foundation model for a confirmed fungal or insect pathogen. Let $D_{\text{CIBRC}}^{\max}$ represent the statutory maximum permissible active ingredient application rate per hectare (g a.i./ha or mL a.i./ha) ratified under the Insecticides Act of 1968 for the specific crop-pathogen pair $(c, p)$.
</p>
<p>
Standard smallholder knapsack sprayers utilize manual hand-pumped lever systems with tank volume $V_{\text{knapsack}} = 15.0\text{ Litres}$, operated at standard hydraulic pressure ($2.5\text{--}3.5\text{ bar}$) with calibrated hollow cone nozzles delivering standard spray volume $V_{\text{dilution-ha}} = 500.0\text{ L/ha}$. The deterministic clamped knapsack formulation dosage $D_{\text{knapsack}}$ is computed as:
</p>
<div class="equation-box">
$$D_{\text{knapsack}} = \min \left( D_{\text{raw}}, \; D_{\text{CIBRC}}^{\max} \right) \times \left( \frac{V_{\text{knapsack}}}{V_{\text{dilution-ha}}} \right) \times \frac{1}{\text{Purity}_{\text{commercial}}}$$
<span class="eq-num">(3)</span>
</div>
<p>
Furthermore, if the model classifies the leaf tissue as healthy ($\text{Severity} = 0.0$ or $\text{Pathogen} = \text{"None"}$), the <b>Gate-2 Zero-Spray Shield</b> enforces an absolute chemical nullification:
</p>
<div class="equation-box">
$$\forall c \in \text{Chemicals}: \quad \text{Prescription}(c) \equiv \emptyset, \quad D_{\text{knapsack}} \equiv 0.0, \quad \text{Advisory} \equiv \text{"Cultural / Zero-Spray Maintenance"}$$
<span class="eq-num">(4)</span>
</div>

<h3>3.3 Soil Physicochemical Equilibrium Stoichiometry</h3>
<p>
Soil chemical health is governed by ionic exchange equilibrium across the soil colloid complex. AgroLensAI models soil remediation through two distinct boundary condition equations:
</p>
<p>
<b>1. Sodic Soil Gypsum Requirement ($GR$):</b> For alkaline and sodic soils displaying pH  >  8.5 and Exchangeable Sodium Percentage ($\text{ESP} \gt  15\%$), structural deflocculation impairs hydraulic conductivity. The stoichiometric requirement of agricultural gypsum ($\text{CaSO}_4 \cdot 2\text{H}_2\text{O}$, 85% commercial purity) required to displace exchangeable $\text{Na}^+$ with $\text{Ca}^{2+}$ down to a safe target threshold ($\text{ESP}_{\text{target}} = 10\%$) in the active root zone ($D_{\text{soil}} = 0.15\text{ m}$) is formalized as:
</p>
<div class="equation-box">
$$GR \; (\text{tonnes/ha}) = \left( \frac{\text{ESP}_{\text{initial}} - \text{ESP}_{\text{target}}}{100} \right) \times \text{CEC} \times 0.086 \times \left( D_{\text{soil}} \times 10^4 \times \rho_b \right) \times \frac{1}{\eta_{\text{gypsum}}}$$
<span class="eq-num">(5)</span>
</div>
<p>
where $\text{CEC}$ is Cation Exchange Capacity in $\text{cmol}(+)\text{kg}^{-1}$, $\rho_b$ is soil bulk density ($\approx 1.35\text{ Mg m}^{-3}$), and $\eta_{\text{gypsum}} = 0.85$.
</p>
<p>
<b>2. Acid Soil Lime Requirement ($LR$):</b> For acidic soils displaying pH  <  5.5, phytotoxic trivalent aluminum ($\text{Al}^{3+}$) dominates the exchange complex. The agricultural limestone requirement ($\text{CaCO}_3$ equivalent, 90% Effective Neutralizing Value) is calculated via the Shoemaker-McLean-Pratt (SMP) buffer equilibrium:
</p>
<div class="equation-box">
$$LR \; (\text{tonnes/ha}) = \left[ 1.6 \times (7.0 - \text{pH}_{\text{SMP-buffer}}) - 0.4 \right] \times \left(\frac{\text{CEC}_{\text{effective}}}{15.0}\right) \times \frac{1}{\text{ENV}_{\text{lime}}}$$
<span class="eq-num">(6)</span>
</div>

<h3>3.4 Agro-Hydrological Evapotranspiration & Yield Production Function</h3>
<p>
Yield modeling couples phenological thermal time with crop water-stress depletion. Reference evapotranspiration $ET_0$ is modeled dynamically using the standardized FAO-56 Penman-Monteith aerodynamic and surface resistance equation:
</p>
<div class="equation-box">
$$ET_0 = \frac{0.408 \Delta (R_n - G) + \gamma \left( \frac{900}{T_{\text{mean}} + 273} \right) u_2 (e_s - e_a)}{\Delta + \gamma (1 + 0.34 u_2)}$$
<span class="eq-num">(7)</span>
</div>
<p>
where $R_n$ is net canopy radiation ($\text{MJ m}^{-2}\text{day}^{-1}$), $G$ is soil heat flux density, $T_{\text{mean}}$ is daily mean temperature at 2.0 m height ($^\circ\text{C}$), $u_2$ is wind speed at 2.0 m ($ \text{m s}^{-1}$), $(e_s - e_a)$ represents vapor pressure deficit ($\text{kPa}$), $\Delta$ is the slope of the saturation vapor pressure curve, and $\gamma$ is the psychrometric constant.
</p>
<p>
Actual crop evapotranspiration $ET_a$ is derived as $ET_a = K_s \cdot K_c \cdot ET_0$, where $K_c$ is the phenological crop coefficient driven by accumulated Growing Degree Days:
</p>
<div class="equation-box">
$$\text{GDD} = \sum_{t=1}^{N_{\text{days}}} \max \left( 0, \; \frac{T_{\max, t} + T_{\min, t}}{2} - T_{\text{base}} \right)$$
<span class="eq-num">(8)</span>
</div>
<p>
Yield depletion under abiotic moisture deficit is governed by the empirical Stewart water-yield production function across phenological growth stages $s \in \{ \text{vegetative}, \text{flowering}, \text{yield-formation}, \text{ripening} \}$:
</p>
<div class="equation-box">
$$\left( 1 - \frac{Y_{\text{actual}}}{Y_{\text{potential}}} \right) = \sum_{s=1}^S K_{y, s} \left( 1 - \frac{ET_{a, s}}{ET_{c, s}} \right)$$
<span class="eq-num">(9)</span>
</div>
<p>
where $K_{y, s}$ is the empirical yield response factor corresponding to crop growth stage $s$.
</p>

<h3>3.5 Spatial Mandi Econometrics & Spatial Price Transmission</h3>
<p>
To model spatial market equilibrium across regional APMC trading yards, the farm-gate net realization price $P_{i, t}^{\text{net}}$ for a smallholder located at geographic coordinates (lat₀, lon₀) marketing commodity $m$ at target Mandi $j$ at time $t$ is modeled as:
</p>
<div class="equation-box">
$$P_{j, t}^{\text{net}} = P_{j, t}^{\text{modal}} - \left[ \kappa_{\text{fuel}} \cdot \mathcal{D}_{\text{Haversine}}(i, j) + \mu_{\text{handling}} + \tau_{\text{market-cess}} \right] - \sigma_j(t) \cdot \Phi^{-1}(1 - \alpha)$$
<span class="eq-num">(10)</span>
</div>
<p>
where $P_{j, t}^{\text{modal}}$ is the observed modal APMC price, $\kappa_{\text{fuel}}$ is the per-kilometer freight tariff ($\text{INR/km/quintal}$), $\mathcal{D}_{\text{Haversine}}(i, j)$ represents great-circle transport distance, and $\sigma_j(t)$ represents local market volatility estimated via a $\text{GARCH}(1, 1)$ process:
</p>
<div class="equation-box">
$$\sigma_{j, t}^2 = \omega_0 + \alpha_1 \epsilon_{j, t-1}^2 + \beta_1 \sigma_{j, t-1}^2$$
<span class="eq-num">(11)</span>
</div>
"""
