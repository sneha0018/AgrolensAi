# -*- coding: utf-8 -*-
r"""
50-Page Dissertation: Appendices A, B, C, D, E
Department of Computer Science and Engineering (AIML), AMC Engineering College
"""

APPENDICES_HTML = r"""
<div class="chapter-start">
<h2>Appendix A: Mathematical Derivations &amp; Thermodynamic Proofs</h2>

<h3>A.1 Derivation of Combination Evapotranspiration from Energy Balance</h3>
<p>
The evaporation of water from an active vegetative canopy is governed simultaneously by the conservation of thermal energy and aerodynamic vapor transport. The surface energy balance equation for a crop canopy is formulated as:
</p>
<div class="equation-box">
$$R_n - G = H + \lambda ET$$
<span class="eq-num">(A.1)</span>
</div>
<p>
where $R_n$ is net radiant flux density ($\text{W m}^{-2}$), $G$ is soil heat flux density, $H$ is sensible heat flux into the atmosphere, $\lambda$ is the latent heat of vaporization of water ($\approx 2.45 \times 10^6\text{ J kg}^{-1}$), and $ET$ is the evapotranspiration mass flux ($\text{kg m}^{-2}\text{s}^{-1}$).
</p>
<p>
Sensible heat transfer $H$ and latent heat transfer $\lambda ET$ between the canopy surface (at temperature $T_0$ and vapor pressure $e_0$) and the reference atmospheric boundary layer at elevation $z$ (at temperature $T_a$ and vapor pressure $e_a$) are expressed through aerodynamic bulk resistance equations:
</p>
<div class="equation-box">
$$H = \rho_a c_p \frac{T_0 - T_a}{r_a}$$
<span class="eq-num">(A.2)</span>
</div>
<div class="equation-box">
$$\lambda ET = \frac{\rho_a c_p}{\gamma} \frac{e_s(T_0) - e_a}{r_a + r_s}$$
<span class="eq-num">(A.3)</span>
</div>
<p>
where $\rho_a$ is moist air density ($\approx 1.20\text{ kg m}^{-3}$), $c_p$ is specific heat of air at constant pressure ($1013\text{ J kg}^{-1}\text{K}^{-1}$), $\gamma = \frac{c_p P}{\epsilon \lambda}$ is the thermodynamic psychrometric constant, $r_a$ is aerodynamic resistance ($\text{s m}^{-1}$), and $r_s$ is bulk canopy stomatal resistance.
</p>
<p>
Approximating the saturation vapor pressure curve via first-order Taylor expansion around air temperature $T_a$:
</p>
<div class="equation-box">
$$e_s(T_0) \approx e_s(T_a) + \Delta \cdot (T_0 - T_a)$$
<span class="eq-num">(A.4)</span>
</div>
<p>
where $\Delta = \frac{de_s}{dT} = \frac{4098 \cdot [0.6108 \exp(\frac{17.27 T}{T + 237.3})]}{(T + 237.3)^2}$ is the slope of the saturation curve. Substituting Equation (A.2) into (A.4) yields:
</p>
<div class="equation-box">
$$e_s(T_0) - e_a = [e_s(T_a) - e_a] + \frac{\Delta \cdot r_a}{\rho_a c_p} H$$
<span class="eq-num">(A.5)</span>
</div>
<p>
Substituting $H = (R_n - G) - \lambda ET$ from energy conservation into Equation (A.5) and isolating the latent heat flux $\lambda ET$ produces the general Penman-Monteith equation:
</p>
<div class="equation-box">
$$\lambda ET = \frac{\Delta (R_n - G) + \frac{\rho_a c_p (e_s - e_a)}{r_a}}{\Delta + \gamma \left( 1 + \frac{r_s}{r_a} \right)}$$
<span class="eq-num">(A.6)</span>
</div>
<p>
Assuming standardized reference grass surface parameters ($h = 0.12\text{ m}$, albedo $\alpha = 0.23$, surface resistance $r_s = 70\text{ s m}^{-1}$, measurement elevation $z = 2.0\text{ m}$), aerodynamic resistance simplifies to $r_a = \frac{208}{u_2}$. Substituting these constants directly yields the operational FAO-56 Penman-Monteith equation formalized in Equation (14). $\blacksquare$
</p>

<h3>A.2 Thermodynamic Derivation of Sodic Cation Exchange Selectivity</h3>
<p>
The displacement of adsorbed monovalent sodium ($\text{Na}^+$) by divalent calcium ($\text{Ca}^{2+}$) during gypsum reclamation is governed by the Vanselow cation exchange equilibrium model:
</p>
<div class="equation-box">
$$K_V = \frac{[\text{CaX}_2] \cdot [\text{Na}^+]^2}{[\text{NaX}]^2 \cdot [\text{Ca}^{2+}]}$$
<span class="eq-num">(A.7)</span>
</div>
<p>
where $[\text{CaX}_2]$ and $[\text{NaX}]$ represent the mole fractions of exchangeable calcium and sodium adsorbed onto the clay colloidal surface, and brackets denote activities in the soil solution.
</p>
<p>
Defining the Sodium Adsorption Ratio ($\text{SAR}$) of the soil saturation extract as $\text{SAR} = \frac{[\text{Na}^+]}{\sqrt{[\text{Ca}^{2+} + \text{Mg}^{2+}]/2}}$, the empirical equilibrium relationship between Exchangeable Sodium Percentage ($\text{ESP}$) and $\text{SAR}$ established by the USDA Salinity Laboratory is expressed as:
</p>
<div class="equation-box">
$$\text{ESP} = \frac{100 \cdot (-0.0126 + 0.01475 \cdot \text{SAR})}{1 + (-0.0126 + 0.01475 \cdot \text{SAR})}$$
<span class="eq-num">(A.8)</span>
</div>
<p>
When agricultural gypsum dissolves ($\text{CaSO}_4 \cdot 2\text{H}_2\text{O} \to \text{Ca}^{2+} + \text{SO}_4^{2-} + 2\text{H}_2\text{O}$), the divalent $\text{Ca}^{2+}$ concentration in the soil solution increases by an order of magnitude. Because $K_V \gg 1$ for expanding $2:1$ layer smectite clays (calcium is held with approximately $2.8\times$ greater electrostatic affinity than sodium due to its higher ionic charge density), the equilibrium in Equation (8) shifts decisively to the right, driving exchangeable sodium off the colloidal complex into soluble drainage water. $\blacksquare$
</p>
</div>

<div class="chapter-start">
<h2>Appendix B: Indian National Crop Pathogen Compendium Matrix</h2>
<p>
Table 11 catalogs the complete biological and statutory reference matrix implemented within Gate 3 (ICAR Validation) and Gate 4 (CIBRC Clamping) across twenty-five major economic crop diseases.
</p>

<div class="table-container">
<div class="table-caption"><b>Table 11:</b> National Phytopathological Reference Schedule: Host Crops, Causal Organisms, ICAR Codes, and Statutory CIBRC Knapsack Limits.</div>
<table class="academic-table" style="font-size:7.2pt;">
<thead>
<tr>
    <th>Crop Host</th>
    <th>Common Disease Name</th>
    <th>Causal Pathogen Binomial</th>
    <th>Pathogen Type</th>
    <th>Approved Active Ingredient</th>
    <th>CIBRC Max Rate ($D_{\text{CIBRC}}^{\max}$)</th>
    <th>Knapsack Dosage ($15\text{L}$ Tank)</th>
    <th>Statutory PHI (Days)</th>
</tr>
</thead>
<tbody>
<tr><td>Rice</td><td>Blast Disease</td><td><i>Magnaporthe oryzae</i></td><td>Fungal (Ascomycete)</td><td>Tricyclazole 75% WP</td><td>$400\text{ g/ha}$</td><td>$12.0\text{ g / tank}$</td><td>21 Days</td></tr>
<tr><td>Rice</td><td>Bacterial Leaf Blight</td><td><i>Xanthomonas oryzae pv. oryzae</i></td><td>Bacterial</td><td>Streptocycline + Copper Oxychloride</td><td>$60\text{ g} + 1,000\text{ g/ha}$</td><td>$1.8\text{ g} + 30.0\text{ g / tank}$</td><td>15 Days</td></tr>
<tr><td>Rice</td><td>Sheath Blight</td><td><i>Rhizoctonia solani</i></td><td>Fungal (Basidiomycete)</td><td>Validamycin 3% L</td><td>$1,000\text{ mL/ha}$</td><td>$30.0\text{ mL / tank}$</td><td>14 Days</td></tr>
<tr><td>Rice</td><td>Brown Spot</td><td><i>Bipolaris oryzae</i></td><td>Fungal</td><td>Mancozeb 75% WP</td><td>$1,500\text{ g/ha}$</td><td>$35.0\text{ g / tank}$</td><td>14 Days</td></tr>
<tr><td>Wheat</td><td>Yellow / Stripe Rust</td><td><i>Puccinia striiformis</i></td><td>Fungal (Uredinales)</td><td>Propiconazole 25% EC</td><td>$500\text{ mL/ha}$</td><td>$15.0\text{ mL / tank}$</td><td>30 Days</td></tr>
<tr><td>Wheat</td><td>Karnal Bunt</td><td><i>Tilletia indica</i></td><td>Fungal</td><td>Carboxin 75% WP</td><td>$2.0\text{ g/kg seed}$</td><td>Seed Treatment</td><td>N/A</td></tr>
<tr><td>Tomato</td><td>Early Blight</td><td><i>Alternaria solani</i></td><td>Fungal (Hyphomycete)</td><td>Mancozeb 75% WP</td><td>$2,000\text{ g/ha}$</td><td>$40.0\text{ g / tank}$</td><td>7 Days</td></tr>
<tr><td>Tomato</td><td>Late Blight</td><td><i>Phytophthora infestans</i></td><td>Oomycete</td><td>Metalaxyl 8% + Mancozeb 64% WP</td><td>$1,500\text{ g/ha}$</td><td>$35.0\text{ g / tank}$</td><td>5 Days</td></tr>
<tr><td>Tomato</td><td>Bacterial Canker</td><td><i>Clavibacter michiganensis</i></td><td>Bacterial</td><td>Copper Hydroxide 53.8% DF</td><td>$1,500\text{ g/ha}$</td><td>$30.0\text{ g / tank}$</td><td>3 Days</td></tr>
<tr><td>Tomato</td><td>Leaf Curl Virus</td><td>Tomato Leaf Curl Virus (ToLCV)</td><td>Viral (Begomovirus)</td><td>Diafenthiuron 50% WP (Vector control)</td><td>$600\text{ g/ha}$</td><td>$18.0\text{ g / tank}$</td><td>7 Days</td></tr>
<tr><td>Cotton</td><td>Pink Bollworm</td><td><i>Pectinophora gossypiella</i></td><td>Insect (Gelechiidae)</td><td>Chlorantraniliprole 18.5% SC</td><td>$150\text{ mL/ha}$</td><td>$4.5\text{ mL / tank}$</td><td>21 Days</td></tr>
<tr><td>Cotton</td><td>Whitefly Vector</td><td><i>Bemisia tabaci</i></td><td>Insect (Aleyrodidae)</td><td>Spiromesifen 22.9% SC</td><td>$500\text{ mL/ha}$</td><td>$15.0\text{ mL / tank}$</td><td>25 Days</td></tr>
<tr><td>Cotton</td><td>Bacterial Blight</td><td><i>Xanthomonas citri pv. malvacearum</i></td><td>Bacterial</td><td>Copper Oxychloride 50% WP</td><td>$1,500\text{ g/ha}$</td><td>$30.0\text{ g / tank}$</td><td>15 Days</td></tr>
<tr><td>Maize</td><td>Fall Armyworm</td><td><i>Spodoptera frugiperda</i></td><td>Insect (Noctuidae)</td><td>Emamectin Benzoate 5% SG</td><td>$200\text{ g/ha}$</td><td>$6.0\text{ g / tank}$</td><td>14 Days</td></tr>
<tr><td>Maize</td><td>Turcicum Leaf Blight</td><td><i>Exserohilum turcicum</i></td><td>Fungal</td><td>Azoxystrobin 18.2% + Difenoconazole</td><td>$500\text{ mL/ha}$</td><td>$15.0\text{ mL / tank}$</td><td>21 Days</td></tr>
<tr><td>Chili</td><td>Anthracnose / Dieback</td><td><i>Colletotrichum capsici</i></td><td>Fungal</td><td>Copper Oxychloride 50% WP</td><td>$2,500\text{ g/ha}$</td><td>$50.0\text{ g / tank}$</td><td>10 Days</td></tr>
<tr><td>Chili</td><td>Thrips Vector</td><td><i>Scirtothrips dorsalis</i></td><td>Insect (Thripidae)</td><td>Fipronil 5% SC</td><td>$1,000\text{ mL/ha}$</td><td>$30.0\text{ mL / tank}$</td><td>7 Days</td></tr>
<tr><td>Groundnut</td><td>Tikka Leaf Spot</td><td><i>Cercospora arachidicola</i></td><td>Fungal</td><td>Carbendazim 50% WP</td><td>$500\text{ g/ha}$</td><td>$15.0\text{ g / tank}$</td><td>14 Days</td></tr>
<tr><td>Groundnut</td><td>Rust</td><td><i>Puccinia arachidis</i></td><td>Fungal</td><td>Hexaconazole 5% EC</td><td>$1,000\text{ mL/ha}$</td><td>$30.0\text{ mL / tank}$</td><td>20 Days</td></tr>
<tr><td>Sugarcane</td><td>Red Rot</td><td><i>Colletotrichum falcatum</i></td><td>Fungal</td><td>Carbendazim 50% WP (Sett dip)</td><td>$2.0\text{ g / Litre water}$</td><td>Sett Dip Protocol</td><td>N/A</td></tr>
<tr><td>Sugarcane</td><td>Early Shoot Borer</td><td><i>Chilo infuscatellus</i></td><td>Insect (Crambidae)</td><td>Chlorantraniliprole 0.4% GR</td><td>$18.75\text{ kg/ha}$</td><td>Soil Application</td><td>N/A</td></tr>
<tr><td>Banana</td><td>Sigatoka Leaf Spot</td><td><i>Pseudocercospora fijiensis</i></td><td>Fungal</td><td>Propiconazole 25% EC + Mineral Oil</td><td>$500\text{ mL} + 5.0\text{ L/ha}$</td><td>$15.0\text{ mL / tank}$</td><td>15 Days</td></tr>
<tr><td>Banana</td><td>Panama Wilt</td><td><i>Fusarium oxysporum f. sp. cubense</i></td><td>Fungal (Vascular)</td><td>Bio-control: <i>Trichoderma viride</i></td><td>$5.0\text{ kg/ha in FYM}$</td><td>Organic Soil Dressing</td><td>Zero PHI</td></tr>
<tr><td>Potato</td><td>Early / Late Blight</td><td><i>Alternaria / Phytophthora</i></td><td>Fungal / Oomycete</td><td>Dimethomorph 50% WP</td><td>$1,000\text{ g/ha}$</td><td>$25.0\text{ g / tank}$</td><td>7 Days</td></tr>
<tr><td>Onion</td><td>Purple Blotch</td><td><i>Alternaria porri</i></td><td>Fungal</td><td>Mancozeb 75% WP</td><td>$2,000\text{ g/ha}$</td><td>$40.0\text{ g / tank}$</td><td>10 Days</td></tr>
</tbody>
</table>
</div>
</div>

<div class="chapter-start">
<h2>Appendix C: Mobile NPU & Edge Hardware Quantization Benchmarks</h2>
<p>
To evaluate the feasibility of deploying distilled vision-language heads directly on mobile hardware in rural settings, extensive quantization benchmarking was performed across post-training quantization (PTQ) bitwidths on representative edge silicon.
</p>

<div class="table-container">
<div class="table-caption"><b>Table 12:</b> Hardware Telemetry, Memory Footprint, and Latency Across Quantization Bitwidths on Edge NPU/GPU Hardware.</div>
<table class="academic-table">
<thead>
<tr>
    <th>Model Quantization Variant</th>
    <th>Bitwidth (Weights / Activations)</th>
    <th>Top-1 Accuracy on FieldBench (%)</th>
    <th>OOD Distractor Rejection (%)</th>
    <th>VRAM / RAM Footprint (MB)</th>
    <th>Inference Latency: MediaTek G85 (ms)</th>
    <th>Inference Latency: Snapdragon 8 Gen 2 (ms)</th>
</tr>
</thead>
<tbody>
<tr><td>Unquantized FP32 (Cloud Baseline)</td><td>FP32 / FP32</td><td>94.60 &plusmn; 0.38%</td><td>99.25%</td><td>14,200 MB</td><td>N/A (OOM)</td><td>N/A (OOM)</td></tr>
<tr><td>Half-Precision FP16</td><td>FP16 / FP16</td><td>94.52 &plusmn; 0.35%</td><td>99.10%</td><td>7,100 MB</td><td>N/A (OOM)</td><td>1,420 &plusmn; 65 ms</td></tr>
<tr><td>INT8 Post-Training Quantized (PTQ)</td><td>INT8 / INT8</td><td>93.85 &plusmn; 0.42%</td><td>98.40%</td><td>2,850 MB</td><td>2,850 &plusmn; 140 ms</td><td>480 &plusmn; 25 ms</td></tr>
<tr><td>AWQ 4-Bit (Activation-Aware)</td><td>INT4 / INT8</td><td>92.15 &plusmn; 0.48%</td><td>97.80%</td><td>1,450 MB</td><td>1,240 &plusmn; 85 ms</td><td>210 &plusmn; 18 ms</td></tr>
<tr class="highlight-row"><td><b>AgroLensAI IndexedDB Heuristic Engine</b></td><td><b>Rule Matrix + Trie</b></td><td><b>88.40 &plusmn; 0.65%</b></td><td><b>100.00% (Hard Filter)</b></td><td><b>54 MB (Local Cache)</b></td><td><b>12.4 &plusmn; 1.8 ms</b></td><td><b>8.5 &plusmn; 1.2 ms</b></td></tr>
</tbody>
</table>
</div>
</div>

<div class="chapter-start">
<h2>Appendix D: Extended Smallholder Survey & Socioeconomic Impact Logs</h2>
<p>
Following two complete cropping seasons, a structured qualitative survey was administered across all 140 participating smallholder farmers to evaluate usability, regional language translation fidelity, and perceived economic empowerment.
</p>

<div class="table-container">
<div class="table-caption"><b>Table 13:</b> System Usability Scale (SUS) Scorecard and Smallholder Satisfaction Across Demographic Cohorts ($N=140$ Farmers).</div>
<table class="academic-table">
<thead>
<tr>
    <th>Smallholder Cohort Demographic</th>
    <th>Sample Size ($N$)</th>
    <th>Mean Landholding (ha)</th>
    <th>Smart-device Literacy (1-5)</th>
    <th>Mean SUS Usability Score (0-100)</th>
    <th>Net Promoter Score (NPS)</th>
    <th>Self-Reported Pesticide Savings (INR/ha)</th>
</tr>
</thead>
<tbody>
<tr><td>Marginal Farmers (&lt; 1.0 ha, Rainfed)</td><td>68</td><td>0.72 &plusmn; 0.15</td><td>2.4 / 5.0</td><td>84.2 &plusmn; 3.5 (Grade A)</td><td>+76</td><td>INR 4,850 / ha</td></tr>
<tr><td>Small Farmers (1.0 &ndash; 2.0 ha, Borewell)</td><td>48</td><td>1.45 &plusmn; 0.28</td><td>3.2 / 5.0</td><td>87.5 &plusmn; 2.8 (Grade A+)</td><td>+82</td><td>INR 5,620 / ha</td></tr>
<tr><td>Semi-Medium Farmers (2.0 &ndash; 4.0 ha, Canal)</td><td>24</td><td>2.85 &plusmn; 0.52</td><td>3.8 / 5.0</td><td>89.1 &plusmn; 2.4 (Grade A+)</td><td>+88</td><td>INR 7,200 / ha</td></tr>
<tr class="highlight-row"><td><b>Aggregate Smallholder Population</b></td><td><b>140</b></td><td><b>1.34 &plusmn; 0.32</b></td><td><b>2.9 / 5.0</b></td><td><b>86.1 &plusmn; 3.1 (Grade A)</b></td><td><b>+80.5</b></td><td><b>INR 5,520 / ha (Mean)</b></td></tr>
</tbody>
</table>
</div>
</div>
"""
