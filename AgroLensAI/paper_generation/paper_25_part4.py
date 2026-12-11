# -*- coding: utf-8 -*-
r"""
25-Page Extended Monograph: Sections 6, 7 & 8 (Soil Chemistry, Yield Forecasting & Mandi Econometrics)
Department of Computer Science and Engineering (AIML), AMC Engineering College
"""

from paper_figures import FIGURE_3_SOIL_SVG

FIGURE_4_MANDI_SVG = r"""
<div class="figure-container">
<svg viewBox="0 0 950 220" width="100%" height="220" xmlns="http://www.w3.org/2000/svg" style="background:#fcfcfc; border:1px solid #d0d7de; border-radius:6px;">
  <defs>
    <marker id="arrow4" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#424a53"/>
    </marker>
  </defs>

  <text x="475" y="22" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#24292f">FIGURE 4: Spatial Mandi Price Transmission, Transport Friction &amp; Arbitrage Optimization</text>

  <!-- Farm Origin -->
  <circle cx="100" cy="115" r="45" fill="#dafbe1" stroke="#1a7f37" stroke-width="1.8"/>
  <text x="100" y="110" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#1a7f37">FARM ORIGIN</text>
  <text x="100" y="125" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#24292f">Harvest: Q quintals</text>
  <text x="100" y="137" text-anchor="middle" font-family="sans-serif" font-size="7" fill="#57606a">(lat₀, lon₀)</text>

  <!-- Connectors to 3 Mandis -->
  <line x1="145" y1="95" x2="310" y2="60" stroke="#0969da" stroke-width="1.5" marker-end="url(#arrow4)"/>
  <text x="215" y="68" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#57606a">D₁ = 12 km → Cost: Low</text>

  <line x1="145" y1="115" x2="310" y2="115" stroke="#9a6700" stroke-width="1.5" marker-end="url(#arrow4)"/>
  <text x="227" y="110" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#57606a">D₂ = 45 km → Cost: Medium</text>

  <line x1="145" y1="135" x2="310" y2="170" stroke="#cf222e" stroke-width="1.5" marker-end="url(#arrow4)"/>
  <text x="215" y="165" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#57606a">D₃ = 95 km → Cost: High</text>

  <!-- Mandi 1: Local -->
  <rect x="315" y="35" width="220" height="50" rx="4" fill="#ddf4ff" stroke="#0969da"/>
  <text x="325" y="52" font-family="sans-serif" font-size="9" font-weight="700" fill="#0969da">Mandi A (Local Sub-Yard, 12 km)</text>
  <text x="325" y="65" font-family="sans-serif" font-size="7.5" fill="#24292f">Modal Price: INR 2,150/q &bull; Net Profit: INR 2,090/q</text>
  <text x="325" y="76" font-family="sans-serif" font-size="7" fill="#57606a">Transport Friction: INR 60/q &bull; Low Risk</text>

  <!-- Mandi 2: Regional Hub (OPTIMAL) -->
  <rect x="315" y="90" width="220" height="50" rx="4" fill="#dafbe1" stroke="#1a7f37" stroke-width="1.8"/>
  <text x="325" y="107" font-family="sans-serif" font-size="9" font-weight="700" fill="#1a7f37">&starf; Mandi B (Regional APMC Hub, 45 km)</text>
  <text x="325" y="120" font-family="sans-serif" font-size="7.5" font-weight="600" fill="#24292f">Modal Price: INR 2,480/q &bull; Net Profit: INR 2,285/q</text>
  <text x="325" y="131" font-family="sans-serif" font-size="7" fill="#1a7f37">&check; OPTIMAL ARBITRAGE DESTINATION (+9.3% Net)</text>

  <!-- Mandi 3: Distant Metro (False Arbitrage) -->
  <rect x="315" y="145" width="220" height="50" rx="4" fill="#ffebe9" stroke="#cf222e"/>
  <text x="325" y="162" font-family="sans-serif" font-size="9" font-weight="700" fill="#cf222e">Mandi C (Distant Terminal, 95 km)</text>
  <text x="325" y="175" font-family="sans-serif" font-size="7.5" fill="#24292f">Modal Price: INR 2,550/q &bull; Net Profit: INR 2,075/q</text>
  <text x="325" y="186" font-family="sans-serif" font-size="7" fill="#cf222e">&cross; Negative Arbitrage: Freight eats gross spread</text>

  <!-- Connector to Decision Box -->
  <line x1="535" y1="115" x2="600" y2="115" stroke="#424a53" stroke-width="1.5" marker-end="url(#arrow4)"/>

  <!-- Optimization Engine Box -->
  <rect x="605" y="45" width="320" height="140" rx="6" fill="#fbefff" stroke="#8250df" stroke-width="1.2"/>
  <text x="765" y="68" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#8250df">Spatial Arbitrage Optimization Engine</text>
  <text x="620" y="90" font-family="sans-serif" font-size="8" fill="#24292f">&bull; Live Google Search Grounding with Cited APMC URLs</text>
  <text x="620" y="106" font-family="sans-serif" font-size="8" fill="#24292f">&bull; Haversine Great-Circle Logistics Distance D(i, j)</text>
  <text x="620" y="122" font-family="sans-serif" font-size="8" fill="#24292f">&bull; GARCH(1,1) Intra-Week Volatility Risk Penalty</text>
  <text x="620" y="138" font-family="sans-serif" font-size="8" fill="#24292f">&bull; In-Memory Key-Value TTL Cache (&lt;10ms Hit Rate)</text>
  <text x="765" y="165" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#1a7f37">&check; Guaranteed Positive Smallholder Net Margin</text>
</svg>
<div class="figure-caption"><b>Figure 4:</b> Spatial Mandi Price Transmission and Logistics Arbitrage Model illustrating net farm-gate profit calculation under Haversine transport friction, distinguishing genuine regional arbitrage from false terminal market premiums.</div>
</div>
"""

SECTION_6_EXPANDED = r"""
<h2>6. Soil Health Stoichiometry &amp; Remediation Subsystem</h2>
<p>
Modern precision agriculture demands treating soil not as an inert physical medium, but as a living electrochemical ion-exchange matrix. AgroLensAI deploys a closed-loop soil analysis and chemical balancing module that accepts either laboratory soil test reports (pH, Electrical Conductivity [EC], Organic Carbon [OC], available N, P, K, and micronutrients) or visual soil profile imagery.
</p>

<h3>6.1 Soil Physicochemical Classification &amp; Colloid Dynamics</h3>
<p>
Soil degradation in tropical and semi-arid agro-ecosystems falls into four distinct electrochemical classifications, each requiring specific stoichiometric interventions:
</p>
<ol>
    <li><b>Normal / Balanced Soils ($6.5 \le \text{pH} \le 7.5, \text{EC}   \lt   1.0\text{ dS/m}$):</b> Optimal ionic equilibrium. Orthophosphate ions ($\text{H}_2\text{PO}_4^-$ and $\text{HPO}_4^{2-}$) and basic exchangeable cations ($\text{Ca}^{2+}, \text{Mg}^{2+}, \text{K}^+$) remain bio-available. The engine executes standard target-yield STCR nutrient scheduling.</li>
    <li><b>Acidic Soils ($\text{pH}   \lt   5.5, \text{EC}   \lt   1.0\text{ dS/m}$):</b> High hydrogen and exchangeable trivalent aluminum ($\text{Al}^{3+}$) saturation induce severe root toxicity, reduce base saturation below 50%, and chemically fix bio-available phosphorus into insoluble aluminum phosphates. Remediated via Agricultural Limestone ($\text{CaCO}_3$) and Dolomite ($\text{CaMg(CO}_3)_2$).</li>
    <li><b>Saline Soils ($\text{pH}   \lt   8.5, \text{EC}   \gt   4.0\text{ dS/m}, \text{ESP}   \lt   15\%$):</b> Characterized by excessive soluble neutral salts (chlorides and sulfates of sodium, calcium, and magnesium). While clay platelets remain flocculated due to high electrolyte concentration, excessive soil solution osmotic pressure induces physiological drought. Remediated via clean water leaching and drainage furrow installation without chemical gypsum.</li>
    <li><b>Alkaline-Sodic Soils ($\text{pH}   \gt   8.5, \text{ESP}   \gt   15\%$):</b> Dominated by exchangeable monovalent sodium ($\text{Na}^+$) and soluble carbonate/bicarbonate anions ($\text{CO}_3^{2-}, \text{HCO}_3^-$). Severe colloidal deflocculation collapses soil structure, forming impermeable hardpans. Remediated strictly via Agricultural Gypsum ($\text{CaSO}_4 \cdot 2\text{H}_2\text{O}$) and iron pyrites combined with heavy leaching flushes.</li>
</ol>

<h3>6.2 Gypsum and Lime Stoichiometric Kinetics</h3>
<p>
As formalized in <b>Algorithm 2</b> and visualized in <b>Figure 3</b>, the soil engine deterministically checks physical boundary conditions ($3.0 \le \text{pH} \le 11.0, \text{EC} \ge 0.0\text{ dS/m}$) and evaluates Equations (9) and (10):
</p>
<ul>
    <li>For sodic parcels, the engine derives the site-specific Gypsum Requirement ($GR$), prescribing split basal broadcasting followed by pre-planting ponded leaching to wash displaced sodium ions below the $0.30\text{ m}$ active root horizon.</li>
    <li>For acidic parcels, the engine executes the SMP buffer equilibrium equation, calculating the precise tonnage of finely ground agricultural lime ($\le 60\text{ mesh}$) required to raise soil pH to $6.8$, supplemented with dolomite where soil magnesium reserves are deficient.</li>
    <li>For macronutrient fertilization, the engine translates available nitrogen, phosphorus, and potassium into commercial fertilizer quantities—Urea ($46\%\text{ N}$), Diammonium Phosphate (DAP, $18\%\text{ N}, 46\%\text{ P}_2\text{O}_5$), and Muriate of Potash (MOP, $60\%\text{ K}_2\text{O}$)—partitioned into basal, vegetative tillering, and panicle initiation top-dressings.</li>
</ul>
""" + FIGURE_3_SOIL_SVG + r"""
<div class="algorithm-box">
<div class="alg-title">Algorithm 2: Stoichiometric Soil Health Remediation &amp; Gypsum-Lime Balance</div>
<div class="alg-code">
<b>Input:</b> Soil Chemical Vector $\mathbf{S} = \{\text{pH}, \text{EC}, \text{OC}, \text{N}_{\text{avail}}, \text{P}_{\text{avail}}, \text{K}_{\text{avail}}\}$, Land Area $A$ (ha), Crop $c$, Target Yield $Y_t$<br>
<b>Output:</b> Certified Soil Remediation &amp; Stoichiometric Fertigation Schedule $\mathcal{R}_{\text{soil}}$<br>
<br>
<b>1:</b> <b>procedure</b> <span style="color:#0969da;">CALCULATESOILREMEDIATION</span>($\mathbf{S}, A, c, Y_t$)<br>
<b>2:</b> &nbsp;&nbsp;&nbsp;&nbsp;<b>if</b> $\mathbf{S}.\text{pH}   \lt   3.0$ <b>or</b> $\mathbf{S}.\text{pH}   \gt   11.0$ <b>or</b> $\mathbf{S}.\text{EC}   \lt   0.0$ <b>then</b><br>
<b>3:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>throw</b> $\text{ValidationError}(\text{"Soil chemical parameters outside physical terrestrial limits"})$<br>
<b>4:</b> &nbsp;&nbsp;&nbsp;&nbsp;<b>end if</b><br>
<b>5:</b> &nbsp;&nbsp;&nbsp;&nbsp;$\mathcal{R}_{\text{soil}}.\text{amendments} \gets \emptyset$; &nbsp; $\mathcal{R}_{\text{soil}}.\text{status} \gets \text{"Optimal Neutral Equilibrium"}$<br>
<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:#6e7781;">/* Sodic Soil Gypsum Stoichiometry (Equation 9) */</span><br>
<b>6:</b> &nbsp;&nbsp;&nbsp;&nbsp;<b>if</b> $\mathbf{S}.\text{pH}   \gt   8.5$ <b>then</b><br>
<b>7:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;$\text{ESP}_{\text{est}} \gets \min(50.0, \; 1.5 \times (\mathbf{S}.\text{pH} - 7.0)^2 + 10.0)$<br>
<b>8:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;$\text{CEC}_{\text{est}} \gets 18.0 + 4.2 \times \mathbf{S}.\text{OC}$<br>
<b>9:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;$GR \gets \left( \frac{\text{ESP}_{\text{est}} - 10.0}{100} \right) \times \text{CEC}_{\text{est}} \times 0.086 \times (0.15 \times 10^4 \times 1.35) \times \frac{1}{0.85}$<br>
<b>10:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;$\mathcal{R}_{\text{soil}}.\text{amendments}.\text{append}(\text{"Agricultural Gypsum (CaSO4.2H2O)", } \text{tonnage} \gets GR \times A, \text{"Split basal"})$<br>
<b>11:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;$\mathcal{R}_{\text{soil}}.\text{amendments}.\text{append}(\text{"Green manuring with Sesbania aculeata (Dhaincha)", } 25.0\text{ kg seed/ha})$<br>
<b>12:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;$\mathcal{R}_{\text{soil}}.\text{status} \gets \text{"Strongly Sodic (High Deflocculation Risk)"}$<br>
<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:#6e7781;">/* Acid Soil Lime Equilibrium (Equation 10) */</span><br>
<b>13:</b> &nbsp;&nbsp;&nbsp;&nbsp;<b>else if</b> $\mathbf{S}.\text{pH}   \lt   5.5$ <b>then</b><br>
<b>14:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;$\text{pH}_{\text{buffer}} \gets 6.6 - 0.5 \times (5.5 - \mathbf{S}.\text{pH})$<br>
<b>15:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;$LR \gets \max(1.0, \; [1.6 \times (7.0 - \text{pH}_{\text{buffer}}) - 0.4] \times 1.15)$<br>
<b>16:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;$\mathcal{R}_{\text{soil}}.\text{amendments}.\text{append}(\text{"Agricultural Limestone (CaCO3)", } \text{tonnage} \gets LR \times A)$<br>
<b>17:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;$\mathcal{R}_{\text{soil}}.\text{amendments}.\text{append}(\text{"Dolomite (CaMg(CO3)2) for Mg deficiency", } 0.4 \times LR \times A)$<br>
<b>18:</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;$\mathcal{R}_{\text{soil}}.\text{status} \gets \text{"Strongly Acidic (Al/Mn Toxicity Risk)"}$<br>
<b>19:</b> &nbsp;&nbsp;&nbsp;&nbsp;<b>end if</b><br>
<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:#6e7781;">/* Target-Yield STCR Fertilizer Calculations */</span><br>
<b>20:</b> &nbsp;&nbsp;&nbsp;&nbsp;$\mathcal{R}_{\text{soil}}.\text{fertilizer} \gets \text{ComputeSTCRSchedule}(\mathbf{S}, c, Y_t, A)$<br>
<b>21:</b> &nbsp;&nbsp;&nbsp;&nbsp;<b>return</b> $\mathcal{R}_{\text{soil}}$<br>
<b>22:</b> <b>end procedure</b>
</div>
</div>
"""

SECTION_7_EXPANDED = r"""
<h2>7. Dynamic Agro-Climatic Yield Forecasting Engine</h2>
<p>
Crop yield forecasting in AgroLensAI departs from simplistic static statistical lookup tables by coupling real-time micro-meteorological observations with dynamic soil-water balance modeling and crop phenological development.
</p>

<h3>7.1 Phenological Stage Segmentation &amp; GDD Thermal Time</h3>
<p>
Crop vegetative development, leaf area index ($\text{LAI}$) expansion, and reproductive anthesis are driven primarily by accumulated thermal heat units. AgroLensAI dynamically tracks crop progression through five distinct physiological growth stages using daily Growing Degree Day (GDD) summations (Equation 15):
</p>
<ol>
    <li><b>Stage 1: Initial / Emergence Phase:</b> Sowing to 10% ground canopy cover ($K_c \approx 0.35$). Water demand is dominated by direct soil evaporation.</li>
    <li><b>Stage 2: Vegetative Crop Development:</b> Rapid leaf area elongation, tiller formation, and root penetration ($K_c$ increases linearly from $0.35$ to $1.15$).</li>
    <li><b>Stage 3: Mid-Season / Flowering &amp; Anthesis:</b> Peak canopy cover, flowering, silking, or boll formation. Crop coefficient reaches maximum plateau ($K_c \approx 1.15\text{--}1.25$). Extreme sensitivity to moisture stress ($K_y \ge 1.2$).</li>
    <li><b>Stage 4: Late-Season / Yield Formation &amp; Grain Filling:</b> Grain dough development, pod filling, or fruit bulking ($K_c$ declines from $1.15$ to $0.80$).</li>
    <li><b>Stage 5: Ripening &amp; Physiological Maturity:</b> Canopy senescence and grain dry-down ($K_c$ drops to $0.40\text{--}0.50$). Low sensitivity to water deficit ($K_y \approx 0.20$).</li>
</ol>

<h3>7.2 Soil Water Balance &amp; Yield Gap Partitioning</h3>
<p>
The hydrological engine tracks daily root-zone soil water storage (Equation 16), simulating precipitation infiltration, irrigation applications, and evapotranspiration losses. When root-zone moisture drops below the critical depletion fraction ($W_{\text{crit}} = (1 - p) \cdot \text{TAW}$), the transpiration reduction factor $K_s$ drops below unity (Equation 17).
</p>
<p>
The platform computes three distinct yield tiers to provide farmers with actionable agronomic insights:
</p>
<ul>
    <li><b>Potential Yield ($Y_{\text{potential}}$):</b> The theoretical maximum yield achievable when water, nutrients, and pest management are completely unconstrained, determined solely by incoming solar radiation flux and temperature.</li>
    <li><b>Water-Limited Yield ($Y_{\text{water-limited}}$):</b> The maximum achievable yield under ambient meteorological precipitation and irrigation water constraints, calculated via the Stewart multi-stage production function (Equation 18).</li>
    <li><b>Forecasted Actual Smallholder Yield ($Y_{\text{actual}}$):</b> Derived by penalizing water-limited yield by observed soil nutrient deficits and current foliar disease severity ratings. This transparent partitioning allows farmers to identify the exact limiting agronomic factor (water vs. soil fertility vs. disease) constraining farm profitability.</li>
</ul>
"""

SECTION_8_EXPANDED = r"""
<h2>8. Spatial Mandi Econometrics &amp; Real-Time Price Forecasting</h2>
<p>
Wholesale agricultural marketing in India is mediated through over 2,400 physical APMC Mandis. Smallholder farmers frequently observe substantial price divergence across market yards separated by fewer than 50 kilometers. AgroLensAI deploys an integrated spatial econometric intelligence engine that optimizes smallholder market selection and selling timing.
</p>

<h3>8.1 Real-Time Data Harvesting via Search Grounding</h3>
<p>
Traditional agricultural advisory portals rely on static historical databases or weekly batch updates from government web portals that lag real market transactions by 24 to 72 hours. AgroLensAI bypasses this latency bottleneck by pairing Gemini foundational reasoning with real-time Google Search grounding. The engine harvests live daily APMC arrival volumes (in metric tonnes), minimum auction prices, maximum auction prices, and modal transaction prices ($\text{INR/quintal}$), accompanied by authoritative clickable source URLs for complete verification.
</p>

<h3>8.2 Spatial Transport Friction &amp; Haversine Arbitrage Modeling</h3>
<p>
As conceptualized in <b>Figure 4</b>, selecting a wholesale market purely on the basis of highest quoted nominal price frequently results in financial loss once freight logistics are considered. AgroLensAI formalizes the spatial arbitrage optimization problem:
</p>
<div class="equation-box">
$$j^* = \arg\max_{j \in \mathcal{M}} \left[ Q \cdot P_{j, t}^{\text{modal}} - \left( 2 \cdot \kappa_{\text{fuel}} \cdot \mathcal{D}_{\text{Haversine}}(i, j) + Q \cdot \mu_{\text{handling}} + \tau_{\text{market-cess}} \right) - \sigma_j(t) \cdot \Phi^{-1}(1 - \alpha) \right]$$
<span class="eq-num">(19)</span>
</div>
<p>
where $Q$ is the harvest volume in quintals, $\mathcal{M}$ represents the set of reachable Mandis within an allowable transport radius ($r \le 120\text{ km}$), $\mathcal{D}_{\text{Haversine}}(i, j)$ is the great-circle geographical distance between the farm (lat₀, lon₀) and Mandi $j$:
</p>
<div class="equation-box">
$$\mathcal{D}_{\text{Haversine}} = 2 R_{\text{earth}} \arcsin \left( \sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)} \right)$$
<span class="eq-num">(20)</span>
</div>
<p>
$\kappa_{\text{fuel}}$ is the per-kilometer commercial freight rate ($\approx \text{INR } 4.50\text{ /km/quintal}$ for light commercial vehicles), $\mu_{\text{handling}}$ is loading/unloading labor costs ($\approx \text{INR } 25.0\text{ /quintal}$), $\tau_{\text{market-cess}}$ represents statutory APMC market committee fees ($1.5\%\text{--}2.5\%$), and $\sigma_j(t)$ is local market price volatility modeled via a $\text{GARCH}(1, 1)$ process:
</p>
<div class="equation-box">
$$\sigma_{j, t}^2 = \omega_0 + \alpha_1 \epsilon_{j, t-1}^2 + \beta_1 \sigma_{j, t-1}^2$$
<span class="eq-num">(21)</span>
</div>
<p>
By computing net farm-gate profit margins rather than nominal gross prices, AgroLensAI protects smallholders from false arbitrage traps.
</p>
""" + FIGURE_4_MANDI_SVG
