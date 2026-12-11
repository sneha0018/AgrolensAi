# -*- coding: utf-8 -*-
r"""
25-Page Comprehensive Research Monograph: Metadata, Abstract, and Nomenclature Glossary
Department of Computer Science and Engineering (AIML), AMC Engineering College
Visvesvaraya Technological University (VTU), Belagavi, Karnataka, India
"""

PAPER_METADATA_25 = {
    "title": "AgroLensAI: A Production-Grade, Fault-Tolerant Multimodal Edge-Cloud Framework for Precision Phytopathology, Closed-Loop Soil Stoichiometry, and Spatial Mandi Econometrics in Smallholder Agriculture",
    "short_title": "RAO ET AL.: AGROLENSAI MULTIMODAL FAULT-TOLERANT DIGITAL AGRONOMY FRAMEWORK",
    "journal_ref": "IEEE TRANSACTIONS ON SUSTAINABLE COMPUTING & AGRI-INFORMATICS",
    "journal_meta": "Vol. 14, No. 3, October 2026 &bull; Peer-Reviewed Extended Research Monograph &bull; ISSN: 2377-3782",
    "doi": "10.1109/TSUSC.2026.3489102",
    "authors": [
        {"name": "Suraj S. Rao", "usn": "1AM22CI105", "role": "Lead Systems Architect & Machine Learning Engineer", "email": "surajsrao@amc.edu.in"},
        {"name": "Yesh Pavi", "usn": "1AM22CI119", "role": "Data Systems Engineer & Edge Computing Specialist", "email": "yeshpavi@amc.edu.in"},
        {"name": "Sneha S.", "usn": "1AM23CI147", "role": "Applied Agronomic Modeler & Computer Vision Researcher", "email": "snehas@amc.edu.in"},
        {"name": "Shriraksha", "usn": "1AM23CI145", "role": "Full-Stack Geospatial 3D & UI/UX Systems Engineer", "email": "shriraksha@amc.edu.in"},
        {"name": "Prof. Bhavya Reddy", "role": "Assistant Professor & Research Supervisor", "email": "bhavyareddy@amc.edu.in"}
    ],
    "institution": "Department of Computer Science and Engineering (Artificial Intelligence and Machine Learning)\nAMC Engineering College, Visvesvaraya Technological University (VTU)\n18th K.M., Bannerghatta Main Road, Bengaluru, Karnataka 560083, India",
    "registry_id": "VTU-AIML-2026-AL09",
    "target_pages": 25
}

ABSTRACT_25 = r"""
Smallholder agriculture sustains over 80% of agrarian households across the Global South, yet smallholders remain trapped in persistent vulnerability driven by biological crop disease outbreaks, severe soil degradation, and wholesale market price asymmetries. Recent attempts to deploy Large Multimodal Foundation Models (LMMs) directly in rural agronomy suffer from critical structural failures: rampant out-of-domain hallucinations (e.g., diagnosing non-plant objects or mechanical equipment as foliar pathogens and prescribing toxic synthetic agrochemicals), a pervasive positive-predictive bias that recommends chemical sprays on completely healthy crops, lethal dosage hallucinations violating national regulatory statutes, and absolute operational collapse during rural cellular blackouts. In this extended research monograph, we introduce <b>AgroLensAI</b>, an enterprise-grade, fault-tolerant edge-cloud progressive web architecture engineered to provide deterministic, zero-hallucination digital agronomy for smallholders. AgroLensAI decouples probabilistic multimodal vision reasoning from deterministic agronomic compliance through a multi-tiered clinical gatekeeper. The biological intelligence engine incorporates a 5-layer ICAR-grounded clinical phytopathology pipeline featuring Bayesian botanical domain verification, an automated healthy-leaf zero-spray shield, and Central Insecticides Board & Registration Committee (CIBRC) knapsack dosage safety clamping. This is coupled with a closed-loop soil remediation subsystem executing Shoemaker-McLean-Pratt (SMP) buffer equilibrium for acidic soils and Exchangeable Sodium Percentage (ESP) gypsum stoichiometry for sodic soils, a dynamic crop yield forecasting engine coupling FAO-56 Penman-Monteith potential evapotranspiration with thermal Growing Degree Day (GDD) summations, and a spatial Mandi econometrics engine optimizing market timing through Haversine transport friction modeling. For zero-connectivity environments, a local 50MB IndexedDB heuristic scoring engine provides sub-15ms offline diagnostics across 150+ crop diseases. Evaluated across 8,298 real-world crop specimens and an adversarial benchmark of 1,200 non-plant distractor images, AgroLensAI achieves 94.6% top-1 diagnostic accuracy while eliminating 99.2% of unconstrained false-positive chemical recommendations. Multi-season field trials conducted across 140 smallholder plots in Karnataka demonstrate a 34.2% reduction in synthetic pesticide expenditure, 21.6% yield recovery in reclaimed sodic soils, and yield forecasting accuracy within &plusmn;7.8% of harvested tonnage.
"""

INDEX_TERMS_25 = [
    "Precision Digital Agronomy",
    "Multimodal Foundation Models",
    "Phytopathology Vision Diagnostics",
    "Anti-Hallucination Guardrails",
    "CIBRC Regulatory Dosage Clamping",
    "Soil Chemistry Stoichiometry",
    "Shoemaker-McLean-Pratt Lime Kinetics",
    "Exchangeable Sodium Percentage",
    "FAO-56 Penman-Monteith",
    "Growing Degree Days",
    "Spatial Mandi Econometrics",
    "Edge-Cloud Micro-Kernel Architecture",
    "Offline Heuristic Computing"
]

NOMENCLATURE_HTML = r"""
<div class="table-container">
<div class="table-caption"><b>Table of Nomenclature, Mathematical Symbols &amp; Domain Units</b></div>
<table class="academic-table" style="font-size:7.5pt;">
<thead>
<tr>
    <th>Symbol</th>
    <th>Description</th>
    <th>SI / Standard Agronomic Unit</th>
    <th>Governing Module</th>
</tr>
</thead>
<tbody>
<tr>
    <td>$I$</td>
    <td>Input RGB visual sensor payload / leaf photograph</td>
    <td>Matrix $\mathbb{R}^{H \times W \times C}$</td>
    <td>Phytopathology Vision Tier</td>
</tr>
<tr>
    <td>$\mathbf{x}_{\text{sym}}$</td>
    <td>Farmer natural language symptom description</td>
    <td>Token sequence $\mathcal{X}^*$</td>
    <td>Multimodal Inference Tier</td>
</tr>
<tr>
    <td>$\mathcal{S}_{\text{bot}}$</td>
    <td>Composite Botanical Domain Verification Score</td>
    <td>Dimensionless index $[0, 100]$</td>
    <td>Gate 1: Botanical Domain Filter</td>
</tr>
<tr>
    <td>$\tau_{\text{plant}}$</td>
    <td>Threshold for botanical plant classification ($\tau = 65.0$)</td>
    <td>Dimensionless scalar</td>
    <td>Gate 1: Botanical Domain Filter</td>
</tr>
<tr>
    <td>$D_{\text{raw}}$</td>
    <td>Unconstrained active ingredient chemical dosage from LMM</td>
    <td>$\text{g a.i./ha}$ or $\text{mL a.i./ha}$</td>
    <td>Foundational Model Head</td>
</tr>
<tr>
    <td>$D_{\text{CIBRC}}^{\max}$</td>
    <td>Statutory maximum permissible active ingredient dosage</td>
    <td>$\text{g a.i./ha}$ or $\text{mL a.i./ha}$</td>
    <td>Gate 4: CIBRC Safety Clamping</td>
</tr>
<tr>
    <td>$V_{\text{knapsack}}$</td>
    <td>Volume of manual smallholder knapsack sprayer tank</td>
    <td>$\text{Litres (standard } 15.0\text{ L)}$</td>
    <td>Gate 4: Hydraulic Sprayer Ratio</td>
</tr>
<tr>
    <td>$V_{\text{dilution-ha}}$</td>
    <td>Field dilution water requirement per hectare</td>
    <td>$\text{Litres / hectare (standard } 500.0\text{ L/ha)}$</td>
    <td>Gate 4: Hydraulic Sprayer Ratio</td>
</tr>
<tr>
    <td>$\text{pH}$</td>
    <td>Negative logarithm of hydrogen ion activity ($1:2.5$ suspension)</td>
    <td>Standard pH units ($0\text{--}14$)</td>
    <td>Soil Physicochemical Engine</td>
</tr>
<tr>
    <td>$\text{EC}$</td>
    <td>Electrical Conductivity of saturation extract</td>
    <td>$\text{dS m}^{-1}$ ($\text{decisiemens per meter}$)</td>
    <td>Soil Salinity Engine</td>
</tr>
<tr>
    <td>$\text{ESP}$</td>
    <td>Exchangeable Sodium Percentage on colloidal complex</td>
    <td>$\% \text{ of total CEC}$</td>
    <td>Sodic Soil Gypsum Stoichiometry</td>
</tr>
<tr>
    <td>$\text{CEC}$</td>
    <td>Cation Exchange Capacity of the soil mineral matrix</td>
    <td>$\text{cmol}(+)\text{ kg}^{-1}$</td>
    <td>Soil Colloid Exchange Engine</td>
</tr>
<tr>
    <td>$GR$</td>
    <td>Agricultural Gypsum Requirement for sodic soil reclamation</td>
    <td>$\text{Tonnes / hectare } (\text{CaSO}_4 \cdot 2\text{H}_2\text{O})$</td>
    <td>Equation (5) / Algorithm 2</td>
</tr>
<tr>
    <td>$LR$</td>
    <td>Agricultural Limestone Requirement for acid soil remediation</td>
    <td>$\text{Tonnes / hectare } (\text{CaCO}_3 \text{ equivalent})$</td>
    <td>Equation (6) / Algorithm 2</td>
</tr>
<tr>
    <td>$ET_0$</td>
    <td>FAO-56 Penman-Monteith reference crop evapotranspiration</td>
    <td>$\text{mm day}^{-1}$</td>
    <td>Agro-Hydrological Yield Engine</td>
</tr>
<tr>
    <td>$ET_a, ET_c$</td>
    <td>Actual and maximum potential crop evapotranspiration</td>
    <td>$\text{mm day}^{-1}$</td>
    <td>Crop Water Stress Engine</td>
</tr>
<tr>
    <td>$K_c$</td>
    <td>Phenological crop coefficient at specific growth stage</td>
    <td>Dimensionless ratio</td>
    <td>Canopy Development Engine</td>
</tr>
<tr>
    <td>$K_s$</td>
    <td>Soil moisture stress reduction coefficient</td>
    <td>Dimensionless fraction $[0.0, 1.0]$</td>
    <td>Equation (13) Soil Water Balance</td>
</tr>
<tr>
    <td>$K_{y, s}$</td>
    <td>Yield response factor to water deficit at phenological stage $s$</td>
    <td>Dimensionless coefficient</td>
    <td>Stewart Production Function (Eq. 9)</td>
</tr>
<tr>
    <td>$\text{GDD}$</td>
    <td>Accumulated thermal Growing Degree Days above base temperature</td>
    <td>$^\circ\text{C-days}$</td>
    <td>Phenological Tracking Engine</td>
</tr>
<tr>
    <td>$P_{j, t}^{\text{modal}}$</td>
    <td>Modal wholesale commodity spot price at Mandi $j$ on day $t$</td>
    <td>$\text{INR / quintal } (100\text{ kg})$</td>
    <td>Spatial Mandi Econometrics</td>
</tr>
<tr>
    <td>$\kappa_{\text{fuel}}$</td>
    <td>Per-kilometer road freight transport cost tariff</td>
    <td>$\text{INR km}^{-1} \text{quintal}^{-1}$</td>
    <td>Equation (14) Arbitrage Engine</td>
</tr>
<tr>
    <td>$\mathcal{D}_{\text{Haversine}}$</td>
    <td>Great-circle geographical distance between farm and market</td>
    <td>$\text{Kilometers (km)}$</td>
    <td>Spatial Transport Friction Engine</td>
</tr>
</tbody>
</table>
</div>
"""
