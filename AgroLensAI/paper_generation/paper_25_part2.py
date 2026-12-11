# -*- coding: utf-8 -*-
r"""
25-Page Extended Monograph: Section 3 (Mathematical Formulations & Derivations)
Department of Computer Science and Engineering (AIML), AMC Engineering College
"""

SECTION_3_EXPANDED = r"""
<h2>3. Mathematical Formulations &amp; Theoretical Agronomic Models</h2>
<p>
To ensure absolute mathematical rigour, algorithmic reproducibility, and auditability, AgroLensAI formalizes its biological, physicochemical, hydrological, and econometric intelligence into eighteen analytical equations.
</p>

<h3>3.1 Multi-Gate Bayesian Botanical Domain Verification</h3>
<p>
Let $I \in \mathbb{R}^{H \times W \times C}$ denote the input visual sensor payload, and let $\mathbf{x}_{\text{sym}} \in \mathcal{X}^*$ represent the natural language symptom description provided by the farmer. We define the domain of all conceivable digital imagery as a partitioned hypothesis space:
</p>
<div class="equation-box">
$$\Omega = \Omega_{\text{crop}} \cup \Omega_{\text{weed}} \cup \Omega_{\text{OOD}}$$
<span class="eq-num">(1)</span>
</div>
<p>
where $\Omega_{\text{crop}}$ denotes cultivated agricultural crop foliage, $\Omega_{\text{weed}}$ denotes adventitious non-crop vegetation, and $\Omega_{\text{OOD}}$ denotes arbitrary out-of-domain distraction imagery (e.g., human dermatological lesions, machinery, domestic animals, furniture, or synthetic noise).
</p>
<p>
By Bayes' theorem, the posterior probability that an observed multimodal visual representation $\mathbf{z} = \mathbf{f}_{\text{visual}}(I) \in \mathbb{R}^D$ corresponds to an authentic agricultural crop specimen is formalized as:
</p>
<div class="equation-box">
$$P(\text{Crop} \mid \mathbf{z}) = \frac{p(\mathbf{z} \mid \text{Crop}) \cdot P(\text{Crop})}{p(\mathbf{z} \mid \text{Crop}) \cdot P(\text{Crop}) + p(\mathbf{z} \mid \text{OOD}) \cdot P(\text{OOD})}$$
<span class="eq-num">(2)</span>
</div>
<p>
Because computing the true continuous density $p(\mathbf{z} \mid \text{OOD})$ over the unbounded space of all natural imagery is intractable, AgroLensAI evaluates an operational proxy metric—the <b>Botanical Domain Verification Score</b> $\mathcal{S}_{\text{bot}} \in [0, 100]$—constructed as a weighted linear combination of three latent geometric and information-theoretic indicators:
</p>
<div class="equation-box">
$$\mathcal{S}_{\text{bot}} = 100 \times \left[ \omega_1 \cdot \mathbb{I}(\text{Taxon}(I) \in \mathcal{T}_{\text{angiosperm}}) + \omega_2 \cdot \left(1 - \frac{\mathcal{H}(P_{\text{path}})}{\log_2 K}\right) + \omega_3 \cdot \Phi_{\text{chlorophyll}}(I) \right]$$
<span class="eq-num">(3)</span>
</div>
<p>
where $\mathbb{I}(\cdot)$ is the indicator function evaluating whether the identified plant family belongs to verified crop orders ($\mathcal{T}_{\text{angiosperm}}$), $\mathcal{H}(P_{\text{path}}) = -\sum_{k=1}^K P_k \log_2 P_k$ denotes the predictive Shannon entropy across $K$ candidate pathogen heads, $\Phi_{\text{chlorophyll}}(I) \in [0, 1]$ measures the normalized excess green vegetation index ($\text{ExG} = 2G - R - B$) across segmented canopy clusters, and the weighting coefficients satisfy $\sum_{i=1}^3 \omega_i = 1.0$ (calibrated via empirical grid search to $\omega_1 = 0.50, \omega_2 = 0.30, \omega_3 = 0.20$).
</p>
<p>
The system enforces a strict mathematical decision rule:
</p>
<div class="equation-box">
$$\text{Decision}(I) = \begin{cases} 
\text{Accept} \implies \text{Proceed to Pathological Diagnostic Pipeline}, & \text{if } \mathcal{S}_{\text{bot}} \ge \tau_{\text{plant}} \\
\text{Reject} \implies \text{Trigger Gate-1 False Information Shield}, & \text{if } \mathcal{S}_{\text{bot}}   \lt   \tau_{\text{plant}}
\end{cases}$$
<span class="eq-num">(4)</span>
</div>
<p>
where $\tau_{\text{plant}} = 65.0$. If rejected, all downstream disease classification heads and chemical prescription generators are deterministically nullified.
</p>

<h3>3.2 Phytosanitary Chemical Safety Clamping & Knapsack Hydraulics</h3>
<p>
Let $D_{\text{raw}}$ denote the raw active ingredient (a.i.) chemical dosage proposed by the probabilistic foundation model for an accepted crop-pathogen pair $(c, p)$. Let $D_{\text{CIBRC}}^{\max}$ represent the statutory maximum permissible active ingredient application rate per hectare ($\text{g a.i./ha}$ or $\text{mL a.i./ha}$) ratified under the Insecticides Act (1968) by the Central Insecticides Board & Registration Committee (CIBRC), Government of India.
</p>
<p>
In smallholder agriculture, chemical application is executed predominantly utilizing manual, hand-lever knapsack sprayers equipped with hydraulic pressure chambers operating at gauge pressures between $2.5\text{ and }3.5\text{ bar}$. The liquid discharge through a standard hollow cone nozzle is governed by Torricelli's orifice hydraulic equation:
</p>
<div class="equation-box">
$$q = C_d \cdot A_n \cdot \sqrt{\frac{2 \Delta P}{\rho_l}}$$
<span class="eq-num">(5)</span>
</div>
<p>
where $q$ is the volumetric nozzle discharge rate ($\text{m}^3 \text{ s}^{-1}$), $C_d$ is the dimensionless orifice discharge coefficient ($\approx 0.62$), $A_n$ is the nozzle orifice cross-sectional area ($\text{m}^2$), $\Delta P$ is operating hydraulic pressure ($\text{Pa}$), and $\rho_l$ is liquid spray solution density ($\approx 1,000\text{ kg m}^{-3}$).
</p>
<p>
Given standard smallholder field walking speeds ($v_w \approx 1.0\text{ m s}^{-1}$) and effective spray swath width ($w_s \approx 0.75\text{ m}$), smallholder knapsack operations require a field dilution water volume of $V_{\text{dilution-ha}} = 500.0\text{ Litres/hectare}$. The standard knapsack sprayer tank has a volumetric capacity of $V_{\text{knapsack}} = 15.0\text{ Litres}$.
</p>
<p>
To ensure absolute toxicological safety and prevent active ingredient chemical scorch, AgroLensAI applies deterministic boundary clamping to derive the knapsack formulation dosage $D_{\text{knapsack}}$:
</p>
<div class="equation-box">
$$D_{\text{knapsack}} = \min \left( D_{\text{raw}}, \; D_{\text{CIBRC}}^{\max}(c, p) \right) \times \left( \frac{V_{\text{knapsack}}}{V_{\text{dilution-ha}}} \right) \times \frac{1}{\text{Purity}_{\text{commercial}}}$$
<span class="eq-num">(6)</span>
</div>
<p>
where $\text{Purity}_{\text{commercial}}$ represents the active ingredient concentration percentage in the registered commercial formulation (e.g., $0.75$ for Mancozeb 75% WP, or $0.185$ for Chlorantraniliprole 18.5% SC).
</p>
<p>
Furthermore, if the vision diagnostic engine classifies the canopy tissue as healthy ($\text{Severity} = 0.0$ or $\text{Disease} = \text{"None"}$), the <b>Gate-2 Zero-Spray Shield</b> enforces an absolute chemical nullification:
</p>
<div class="equation-box">
$$\forall c \in \text{ChemicalFormulations}: \quad \text{Prescription}(c) \equiv \emptyset, \quad D_{\text{knapsack}} \equiv 0.0, \quad \text{Advisory} \equiv \text{"Cultural / Zero-Chemical Maintenance"}$$
<span class="eq-num">(7)</span>
</div>

<h3>3.3 Soil Physicochemical Equilibrium Kinetics & Stoichiometric Remediation</h3>
<p>
Soil chemical remediation is formulated through ionic mass-balance equilibrium across the soil mineral colloidal complex.
</p>

<h4>1. Sodic Soil Gypsum Requirement ($GR$):</h4>
<p>
In sodic soils ($\text{pH} \gt  8.5, \text{ESP} \gt  15\%$), high exchangeable sodium ($\text{Na}^+$) causes swelling and severe deflocculation of expanding $2:1$ layer clay minerals (montmorillonite/smectite), destroying soil macropores. Reclamation requires exchanging monovalent adsorbed $\text{Na}^+$ with divalent calcium ($\text{Ca}^{2+}$) provided by Agricultural Gypsum ($\text{CaSO}_4 \cdot 2\text{H}_2\text{O}$):
</p>
<div class="equation-box">
$$2\text{Na}^+_{\text{colloid}} + \text{Ca}^{2+}_{\text{solution}} + \text{SO}_4^{2-} \rightleftharpoons \text{Ca}^{2+}_{\text{colloid}} + 2\text{Na}^+_{\text{solution}} + \text{SO}_4^{2-}$$
<span class="eq-num">(8)</span>
</div>
<p>
Displaced $\text{Na}^+$ ions are subsequently leached below the root zone via pre-planting irrigation flushes. The stoichiometric gypsum requirement ($GR$, in metric tonnes per hectare) required to reduce the initial Exchangeable Sodium Percentage ($\text{ESP}_{\text{initial}}$) to a safe agronomically viable target threshold ($\text{ESP}_{\text{target}} = 10\%$) in the active cultivation root zone ($D_{\text{soil}} = 0.15\text{ m}$) is derived as:
</p>
<div class="equation-box">
$$GR \; (\text{t/ha}) = \left( \frac{\text{ESP}_{\text{initial}} - \text{ESP}_{\text{target}}}{100} \right) \times \text{CEC} \times 0.086 \times \left( D_{\text{soil}} \times 10^4 \times \rho_b \right) \times \frac{1}{\eta_{\text{gypsum}}}$$
<span class="eq-num">(9)</span>
</div>
<p>
where $\text{CEC}$ is Cation Exchange Capacity in $\text{cmol}(+)\text{kg}^{-1}$ (or $\text{meq}/100\text{g}$), $0.086$ is the milliequivalent mass conversion factor for pure gypsum ($\text{g meq}^{-1}$), $\rho_b$ is dry soil bulk density ($\approx 1.35\text{ Mg m}^{-3}$), and $\eta_{\text{gypsum}} = 0.85$ is the commercial mineral purity coefficient.
</p>

<h4>2. Acid Soil Lime Requirement ($LR$):</h4>
<p>
In strongly acidic soils ($\text{pH} \lt  5.5$), phytotoxic trivalent aluminum ($\text{Al}^{3+}$) hydrolyzes, generating toxic hydrogen ions ($\text{Al}^{3+} + \text{H}_2\text{O} \rightleftharpoons \text{Al(OH)}^{2+} + \text{H}^+$) and precipitating soluble orthophosphates into insoluble variscite. Neutralization via Agricultural Limestone ($\text{CaCO}_3$, 90% Effective Neutralizing Value) is modeled using the Shoemaker-McLean-Pratt (SMP) buffer equilibrium equation:
</p>
<div class="equation-box">
$$LR \; (\text{t/ha}) = \left[ 1.6 \times (7.0 - \text{pH}_{\text{SMP-buffer}}) - 0.4 \right] \times \left( \frac{\text{CEC}_{\text{effective}}}{15.0} \right) \times \frac{1}{\text{ENV}_{\text{lime}}}$$
<span class="eq-num">(10)</span>
</div>

<h4>3. Target-Yield STCR Fertilizer Stoichiometry:</h4>
<p>
Rather than blanket fertilizer recommendations, macronutrient replenishment is calculated using the Indian Council of Agricultural Research (ICAR) Soil Test Crop Response (STCR) quadratic calibration models:
</p>
<div class="equation-box">
$$F_{\text{N}} = \frac{NR \cdot Y_{\text{target}} - c_{\text{soil, N}} \cdot S_{\text{N}}}{c_{\text{fert, N}}}$$
<span class="eq-num">(11)</span>
</div>
<div class="equation-box">
$$F_{\text{P}_2\text{O}_5} = \frac{PR \cdot Y_{\text{target}} - c_{\text{soil, P}} \cdot S_{\text{P}}}{c_{\text{fert, P}}}$$
<span class="eq-num">(12)</span>
</div>
<div class="equation-box">
$$F_{\text{K}_2\text{O}} = \frac{KR \cdot Y_{\text{target}} - c_{\text{soil, K}} \cdot S_{\text{K}}}{c_{\text{fert, K}}}$$
<span class="eq-num">(13)</span>
</div>
<p>
where $F$ is fertilizer nutrient application rate ($\text{kg/ha}$), $Y_{\text{target}}$ is target crop yield ($\text{t/ha}$), $S_{\text{N}}, S_{\text{P}}, S_{\text{K}}$ denote available soil test nutrient values ($\text{kg/ha}$), and $NR, PR, KR, c_{\text{soil}}, c_{\text{fert}}$ represent crop-specific nutrient requirement and efficiency coefficients.
</p>

<h3>3.4 Agro-Hydrological Evapotranspiration & Yield Production Function</h3>
<p>
Crop water demand and yield response under moisture stress are simulated by coupling physical micrometeorology with physiological water production functions.
</p>

<h4>1. FAO-56 Penman-Monteith Reference Evapotranspiration ($ET_0$):</h4>
<p>
Reference evapotranspiration from an idealized, well-watered, extensive grass canopy ($h = 0.12\text{ m}$, albedo $\alpha = 0.23$, surface resistance $r_s = 70\text{ s m}^{-1}$) is computed daily using the standardized FAO-56 Penman-Monteith formulation (Allen et al., 1998):
</p>
<div class="equation-box">
$$ET_0 = \frac{0.408 \Delta (R_n - G) + \gamma \left( \frac{900}{T_{\text{mean}} + 273} \right) u_2 (e_s - e_a)}{\Delta + \gamma (1 + 0.34 u_2)}$$
<span class="eq-num">(14)</span>
</div>
<p>
where $R_n$ is net canopy radiation flux ($\text{MJ m}^{-2} \text{day}^{-1}$), $G$ is soil heat flux density ($\text{MJ m}^{-2} \text{day}^{-1}$), $T_{\text{mean}}$ is daily mean air temperature at $2.0\text{ m}$ height ($^\circ\text{C}$), $u_2$ is wind speed at $2.0\text{ m}$ elevation ($\text{m s}^{-1}$), $(e_s - e_a)$ represents the vapor pressure deficit of the atmosphere ($\text{kPa}$), $\Delta$ is the slope of the saturation vapor pressure curve ($\text{kPa } ^\circ\text{C}^{-1}$), and $\gamma$ is the psychrometric constant ($\approx 0.067\text{ kPa } ^\circ\text{C}^{-1}$).
</p>

<h4>2. Phenological Thermal Time Integration (Growing Degree Days):</h4>
<p>
Crop phenological stage progression and canopy leaf area development are driven by thermal time summation:
</p>
<div class="equation-box">
$$\text{GDD}_t = \sum_{i=1}^t \max \left( 0, \; \frac{T_{\max, i} + T_{\min, i}}{2} - T_{\text{base}} \right)$$
<span class="eq-num">(15)</span>
</div>
<p>
where $T_{\text{base}}$ is the physiological base temperature below which vegetative cell division ceases ($10.0^\circ\text{C}$ for tomato, maize, and cotton; $4.5^\circ\text{C}$ for wheat; $10.5^\circ\text{C}$ for rice).
</p>

<h4>3. Dynamic Root-Zone Water Balance:</h4>
<p>
The root-zone soil water storage $W_{r, t}$ (mm) is updated daily through the hydrological conservation mass balance:
</p>
<div class="equation-box">
$$W_{r, t} = W_{r, t-1} + P_t + I_t - ET_{a, t} - RO_t - DP_t$$
<span class="eq-num">(16)</span>
</div>
<p>
where $P_t$ is precipitation, $I_t$ is net irrigation depth, $ET_{a, t}$ is actual crop evapotranspiration, $RO_t$ is surface runoff calculated via the USDA-NRCS Curve Number method, and $DP_t$ is deep drainage percolation below the rooting depth $Z_r(t)$.
</p>
<p>
When root-zone water content falls below the readily available water threshold $W_{\text{crit}} = (1 - p) \cdot \text{TAW}$, the actual transpiration coefficient $K_s$ decreases linearly:
</p>
<div class="equation-box">
$$K_s = \begin{cases} 
1.0, & \text{if } W_{r, t} \ge (1 - p) \cdot \text{TAW} \\
\frac{W_{r, t}}{(1 - p) \cdot \text{TAW}}, & \text{if } W_{r, t}   \lt   (1 - p) \cdot \text{TAW}
\end{cases}$$
<span class="eq-num">(17)</span>
</div>
<p>
where $\text{TAW} = 1000 \cdot (\theta_{\text{FC}} - \theta_{\text{WP}}) \cdot Z_r$ is Total Available Water (mm), and $p$ is the crop-specific soil water depletion fraction.
</p>

<h4>4. Stewart Multi-Stage Yield Response Production Function:</h4>
<p>
The cumulative impact of moisture deficit shocks across $S$ distinct phenological growth stages ($s \in \{ \text{vegetative}, \text{flowering}, \text{yield-formation}, \text{ripening} \}$) on harvested crop yield is calculated using the Stewart water-yield production function:
</p>
<div class="equation-box">
$$\left( 1 - \frac{Y_{\text{actual}}}{Y_{\text{potential}}} \right) = \sum_{s=1}^S K_{y, s} \left( 1 - \frac{ET_{a, s}}{ET_{c, s}} \right)$$
<span class="eq-num">(18)</span>
</div>
<p>
where $K_{y, s}$ is the empirical yield response factor corresponding to crop growth stage $s$, capturing the severe sensitivity of flowering and pollination to water stress ($K_y \gt  1.0$) relative to the ripening phase ($K_y \approx 0.2$).
</p>
"""
