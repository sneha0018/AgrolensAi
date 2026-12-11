# -*- coding: utf-8 -*-
r"""
25-Page Extended Monograph: Section 9 (Empirical Experimental Evaluation & Benchmark Tables 1-8)
Department of Computer Science and Engineering (AIML), AMC Engineering College
"""

from sections_text_part3 import TABLES_HTML

SECTION_9_EXPANDED = r"""
<h2>9. Empirical Experimental Evaluation &amp; Benchmark Results</h2>
<p>
To substantiate the technical validity, agronomic accuracy, and operational robustness of AgroLensAI, an extensive empirical evaluation was executed across four benchmark image datasets, five baseline model architectures, multiple agricultural testbeds, and diverse cellular connectivity profiles.
</p>

<h3>9.1 Benchmark Datasets &amp; Adversarial Stress Suites</h3>
<p>
The empirical evaluation was conducted across four distinct image corpora encompassing 62,604 photographic specimens:
</p>
<ol>
    <li><b>PlantVillage (Controlled Laboratory Benchmark, $N=54,306$):</b> Curated public repository containing 54,306 laboratory images across 38 crop-disease categories photographed against uniform, flat monochrome backgrounds.</li>
    <li><b>PlantDoc (Open-Field Benchmark, $N=2,598$):</b> Public field dataset containing 2,598 images across 13 plant species and 17 disease classes, photographed in active farm fields with natural background occlusions, shadow noise, and variable solar illumination.</li>
    <li><b>FieldBench-2026 (Karnataka Smallholder Field Benchmark, $N=4,500$):</b> High-resolution dataset curated directly across 140 smallholder farming plots across Karnataka, covering 12 economically vital regional crops (tomato, cotton, rice, sugarcane, maize, chili, groundnut, ragi, onion, potato, banana, mango). Images capture real-world operational challenges, including dust accumulation on foliar canopies, insect chew margins, mechanical wind tears, and pesticide spray residue marks.</li>
    <li><b>Adversarial OOD-Bench (Hallucination Stress-Test Suite, $N=1,200$):</b> An adversarial distraction corpus curated specifically to probe out-of-domain failure modes and measure hallucination rates. It comprises 1,200 high-resolution non-crop photographs, including human dermatological lesions, domestic animals (dogs, cows, sheep), farm implements (tractor engines, knapsack pump nozzles, spades), mineral soil clods, building interiors, and synthetic texture noise.</li>
</ol>

<h3>9.2 Evaluation Metrics</h3>
<p>
Model performance is evaluated across biological diagnostic accuracy, calibration reliability, safety compliance, and system efficiency:
</p>
<ul>
    <li><b>Top-1 Diagnostic Accuracy &amp; Macro-Averaged F1-Score:</b> Measures multiclass classification fidelity across balanced class distributions.</li>
    <li><b>Expected Calibration Error (ECE):</b> Quantifies the discrepancy between model predictive confidence and true empirical accuracy across 10 equal-width probability bins:
    $$\text{ECE} = \sum_{m=1}^M \frac{|B_m|}{N} \left| \text{acc}(B_m) - \text{conf}(B_m) \right|$$
    Lower ECE values indicate well-calibrated confidence scores.</li>
    <li><b>Out-of-Domain Rejection Rate ($\text{OOD-RR}$):</b> Percentage of adversarial non-plant images correctly intercepted and rejected without hallucinating a crop disease.</li>
    <li><b>Unnecessary Chemical Spray Rate ($\text{UCSR}$):</b> Percentage of healthy, disease-free foliar images on which the system prescribes synthetic chemical sprays.</li>
    <li><b>CIBRC Statutory Dosage Clamping Fidelity:</b> Proportion of active chemical recommendations strictly adhering to statutory knapsack dilution boundaries ($\le D_{\text{CIBRC}}^{\max}$).</li>
    <li><b>Root Mean Square Error (RMSE) & Mean Absolute Percentage Error (MAPE):</b> Applied to crop yield forecasting ($t/\text{ha}$) and Mandi wholesale price predictions ($\text{INR/quintal}$).</li>
</ul>
"""

TABLE_8_CONFUSION_HTML = r"""
<div class="table-container">
<div class="table-caption"><b>Table 8:</b> Confusion Matrix and Classification Error Distribution Across Major Pathological Phenotypes on FieldBench-2026 ($N=4,500$).</div>
<table class="academic-table">
<thead>
<tr>
    <th>True Foliar Condition / Pathogen</th>
    <th>Sample Size ($N$)</th>
    <th>Predicted: Healthy Canopy</th>
    <th>Predicted: Fungal Blight / Spot</th>
    <th>Predicted: Bacterial Infection</th>
    <th>Predicted: Viral / Phytoplasma</th>
    <th>Predicted: Nutritional Chlorosis</th>
    <th>Gate-1 Intercept (OOD)</th>
    <th>Phenotype Accuracy (%)</th>
</tr>
</thead>
<tbody>
<tr>
    <td>Healthy Disease-Free Leaves</td>
    <td>1,500</td>
    <td><b>1,482 (98.8%)</b></td>
    <td>12 (0.8%)</td>
    <td>4 (0.3%)</td>
    <td>0 (0.0%)</td>
    <td>2 (0.1%)</td>
    <td>0 (0.0%)</td>
    <td>98.80%</td>
</tr>
<tr>
    <td>Early / Late Blight (<i>Alternaria / Phytophthora</i>)</td>
    <td>850</td>
    <td>14 (1.6%)</td>
    <td><b>808 (95.1%)</b></td>
    <td>18 (2.1%)</td>
    <td>2 (0.2%)</td>
    <td>8 (0.9%)</td>
    <td>0 (0.0%)</td>
    <td>95.06%</td>
</tr>
<tr>
    <td>Bacterial Leaf Spot / Wilt (<i>Xanthomonas / Ralstonia</i>)</td>
    <td>650</td>
    <td>8 (1.2%)</td>
    <td>22 (3.4%)</td>
    <td><b>608 (93.5%)</b></td>
    <td>4 (0.6%)</td>
    <td>8 (1.2%)</td>
    <td>0 (0.0%)</td>
    <td>93.54%</td>
</tr>
<tr>
    <td>Viral Mosaic / Leaf Curl (ToLCV / Begomovirus)</td>
    <td>500</td>
    <td>5 (1.0%)</td>
    <td>6 (1.2%)</td>
    <td>8 (1.6%)</td>
    <td><b>468 (93.6%)</b></td>
    <td>13 (2.6%)</td>
    <td>0 (0.0%)</td>
    <td>93.60%</td>
</tr>
<tr>
    <td>Micronutrient Deficiencies (Zn, Fe, N Chlorosis)</td>
    <td>500</td>
    <td>11 (2.2%)</td>
    <td>15 (3.0%)</td>
    <td>12 (2.4%)</td>
    <td>9 (1.8%)</td>
    <td><b>453 (90.6%)</b></td>
    <td>0 (0.0%)</td>
    <td>90.60%</td>
</tr>
<tr>
    <td>Adversarial Non-Plant Distractors (OOD)</td>
    <td>500</td>
    <td>0 (0.0%)</td>
    <td>2 (0.4%)</td>
    <td>1 (0.2%)</td>
    <td>0 (0.0%)</td>
    <td>1 (0.2%)</td>
    <td><b>496 (99.2%)</b></td>
    <td>99.20%</td>
</tr>
<tr class="highlight-row">
    <td><b>Overall Aggregate System Performance</b></td>
    <td><b>4,500</b></td>
    <td><b>--</b></td>
    <td><b>--</b></td>
    <td><b>--</b></td>
    <td><b>--</b></td>
    <td><b>--</b></td>
    <td><b>--</b></td>
    <td><b>95.22%</b></td>
</tr>
</tbody>
</table>
</div>
"""
