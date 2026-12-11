---
title: AgroLens AI — Comprehensive Project Report
subtitle: Technical architecture, product design, farmer workflows, and institutional briefing
version: 1.0
date: 21 August 2026
classification: Internal project documentation
pages: Approximately 50 when printed (A4, 11 pt, 1.15 line spacing, 2.5 cm margins)
---

<style>
@media print {
  @page { size: A4; margin: 2.2cm 2cm; }
  h1 { page-break-before: always; }
  h1:first-of-type { page-break-before: avoid; }
  h2, h3 { page-break-after: avoid; }
  table { page-break-inside: avoid; }
  p, li { orphans: 3; widows: 3; }
}
body { font-family: "Segoe UI", Georgia, serif; line-height: 1.45; max-width: 820px; margin: 0 auto; padding: 2rem; color: #0f172a; }
h1 { font-size: 1.75rem; border-bottom: 2px solid #16a34a; padding-bottom: 0.35rem; }
h2 { font-size: 1.35rem; color: #14532d; margin-top: 2rem; }
h3 { font-size: 1.1rem; color: #166534; }
table { border-collapse: collapse; width: 100%; font-size: 0.92rem; margin: 1rem 0; }
th, td { border: 1px solid #cbd5e1; padding: 0.4rem 0.55rem; text-align: left; vertical-align: top; }
th { background: #ecfdf5; }
.cover { text-align: center; padding: 4rem 1rem 3rem; }
.cover h1 { border: none; font-size: 2.2rem; }
.muted { color: #475569; }
</style>

<div class="cover">

# AgroLens AI

## Comprehensive Project Report  
### Technical · Product · Farmer Operations · Institutional Briefing

**Product:** AgroLens AI (`agrolensai` v0.0.0)  
**Domain:** Precision agronomy decision support for Indian smallholders  
**Stack:** React 19 · TypeScript · Vite 6 · Google Gemini · Open-Meteo · MapLibre · Firebase (optional)  
**Document date:** 21 August 2026  
**Intended readers:** Founders, engineers, agronomists, investors, KVKs, FPO managers, and student evaluators

*Print this file from a browser (Ctrl+P) as A4 PDF for a ~50-page bound report.*

</div>

---

# Document control

| Item | Detail |
|------|--------|
| Title | AgroLens AI Comprehensive Project Report |
| Scope | Entire current workspace application: UI, AI services, GIS, irrigation, markets, reports |
| Source of truth | Live source tree `agrolensai new` (components, services, App.tsx, geminiService.ts) |
| Not in scope | Uncommitted secrets, production cloud bills, unpublished legal opinions |
| Accuracy stance | Features are described as they are implemented. Demo modules and Gemini-estimated prices are labelled honestly. |
| Languages in product | English, Hindi, Marathi, Telugu, Kannada |
| Recommended print | A4, 11 pt body, colour optional, double-sided |

### How to read this report

**Part A (Chapters 1–5)** is non-technical: problem, users, value, journeys, economics.  
**Part B (Chapters 6–12)** is technical: architecture, AI, data, GIS, security, operations.  
**Part C (Chapters 13–16)** is institutional: schemes, insurance, limitations, roadmap, glossary.

A district officer can stop after Part A. An engineer should read Parts B and C. A farmer trainer should use Chapters 3, 4 and 15.

---

# Table of contents

1. Executive summary  
2. The Indian farm problem AgroLens is built for  
3. Product vision, principles, and positioning  
4. Users, personas, and jobs-to-be-done  
5. End-to-end farmer journeys  
6. Feature catalogue (every screen)  
7. System architecture  
8. Artificial intelligence design  
9. Live data, location, and agronomic engines  
10. Field GIS, plot scout, and 3D terrain  
11. User experience, language, and accessibility  
12. Data, privacy, security, and compliance posture  
13. Government schemes, credit, insurance, and markets  
14. Known limitations and honest claims  
15. Deployment, operations, and training  
16. Roadmap, impact metrics, glossary, and annexes  

---

# 1. Executive summary

AgroLens AI is a **browser-based agronomy cockpit** for Indian farmers. It is not a social network first, and it is not a generic chatbot with a green theme. It is a set of **field tools** that combine:

- a **phone camera** (disease and soil-report photos),
- **GPS and weather** (Open-Meteo: temperature, rain, humidity, wind, ET0-related irrigation),
- **Gemini large-language models** (diagnosis, advisory, indicative mandi bands, zone prescriptions),
- **measured plot geometry** (walk-the-bund GPS ring and acreage),
- and **decision packs** that match how Indian smallholders actually lose money: urea washed by rain, spray wasted in wind, grain cut into a wet week, stubble burning, PMFBY evidence gaps, village-trader leak versus MSP, night agri-feeder pumping into rain, and KCC paperwork chaos.

The product runs as a **single-page React application** (Vite, port 3000 in development). Optional Express (`server.ts`) serves health and a placeholder weather-alert API. Firebase Auth/Firestore are wired but **the app remains usable if Firebase fails**. Farmer profile, last analyses, GPS plots, and language live in **browser localStorage**.

The strategic claim of AgroLens is modest and important: **put the next 48-hour farm action in the farmer’s language, on the farmer’s field, with numbers that came from weather and GPS rather than from a hallucinated “live mandi”**. Where Gemini must estimate (wholesale bands, yield ranges, chemical doses), the UI is required to say **indicative** and to tell the farmer to confirm with APMC, eNAM, CIBRC label, or KVK.

### One-paragraph product definition

AgroLens AI is an India-first, multilingual, GPS-aware decision-support web app that turns a smallholder’s photo, soil test, plot walk, and live weather into concrete field orders (irrigate, spray, hold urea, harvest, store, claim, or visit the bank), plus a combined PDF report that can be cleared after download.

### Snapshot of capabilities (as implemented)

| Cluster | Tools | Primary data |
|---------|--------|----------------|
| Home | Dashboard, profile, voice, help | GPS weather + Gemini tips + indicative ticker |
| Diagnose | Disease scanner, soil analysis | Photo + optional lab numbers + Gemini |
| Water & nutrients | Irrigation & fertigation engine | Open-Meteo + soil last-scan + GDD stage |
| Work the field | Spray Guard, Harvest Clock, Stubble Command, Claim Pack | Hourly weather + DAS + acres |
| Place | Field GIS Mapper, AI Plot Scout, 3D Agri Earth | GPS ring, Esri imagery, DEM, Gemini zones |
| Decide | Yield, Mandi, Cost, MSP Gap, Sell vs Store, KCC Pack, Power Slot | Profile + Gemini + weather + MSP table |
| Network | Community hub, expert consult, schemes, IoT/drone, growth sim | Mix of live, seeded, and demo |
| Record | Project Report PDF | Last analyses in localStorage |

### What this report will not pretend

It will not claim AgroLens is a licensed diagnostic laboratory, a live eNAM ticker, a sanctioned KCC, or a substitute for a plant pathologist. Those claims would be false. The report is written so a serious reader can **fund, use, or challenge** the product on facts.

---

# 2. The Indian farm problem AgroLens is built for

## 2.1 Structure of the user, not the myth

India’s agricultural workforce is large, fragmented, and time-poor. The typical AgroLens user is not a corporate farm manager with a Variable Rate Application tractor. The typical user is:

- operating **1–10 acres**, often split khasras;
- making decisions in **Hindi or a state language**, not in agronomy English;
- buying urea, DAP, and spray from a **village retailer** whose incentive is volume;
- selling to a **village aggregator** whose incentive is margin, not MSP;
- facing **night-only agri power** in many states;
- holding **PMFBY** or state insurance that fails when photos and weather are not time-stamped;
- under pressure to **burn residue** because the next sowing window is short.

National averages hide this. Punjab wheat–rice, Vidarbha cotton, Andhra chilli, and Karnataka ragi are different worlds. AgroLens therefore stores **place** (100 India locations plus GPS reverse-geocode), **crop**, **acres**, **irrigation type**, and **primary crops** on the farmer profile, and it threads those facts into Gemini prompts.

## 2.2 The money leaks AgroLens targets

1. **Wrong spray day.** Wind drift, rain wash-off, heat evaporation, and inversion at dawn. Chemical is spent; neighbour’s crop is hit; residue risk rises. Spray Window Guard is the product answer.  
2. **Urea before rain.** Nitrogen leaches or runs off. Irrigation Engine urea alert and GIS `hold_urea` zones are the product answer.  
3. **Guessed acres.** Seed, drip subsidy, KCC limit, and insurance sum insured all depend on area. GPS bund walk is the product answer.  
4. **Late blight treated as nutrient burn** (or the reverse). Photo diagnosis with crop hint and look-alikes is the product answer — with a KVK caveat.  
5. **Harvest into a wet week.** Harvest Clock uses days-after-sowing plus 7-day rain.  
6. **Stubble fire.** Stubble Command ranks decomposer, Happy Seeder, and baling; it does not romanticise burning.  
7. **Village price below MSP without the farmer noticing.** MSP Gap Radar compares an in-app indicative GoI MSP table to Gemini farmgate/mandi estimates.  
8. **Grain spoils in store.** Sell vs Store uses humidity and rain, not a promised price.  
9. **KCC file bounced.** KCC Pack is a **checklist**, not a sanction letter.  
10. **Pumping into rain on night power.** Agri Power Slot maps feeder hours to hourly rain.

These are not “AI features” invented for a pitch deck. They are **operations** that already exist on Indian farms. AgroLens digitises the decision, not the tractor.

## 2.3 Why a web app, not only an Android APK

The current codebase is a **Vite SPA**. That choice matches:

- rapid iteration in Cursor/IDE,
- one codebase for laptop trainers and phone Chrome,
- GPS and camera via browser APIs,
- no Play Store delay for weekly prompt changes.

The cost is real: service-worker complexity was reduced (SW unregistered at boot after blank-screen issues); offline is **best-effort** (IndexedDB for some disease/market cache, localStorage for profile). A future Capacitor/PWA wrap is a product decision, not a rewrite of the agronomy engines.

## 2.4 Institutional context

ICAR institutes, KVKs, state agri universities, CSC operators, PACS, and FPOs already give advice. They cannot stand in every field at 6 a.m. AgroLens is designed as a **front-line filter**: the farmer tries a scan and a spray window first; the expert consult and schemes pages are the escalation path. Seeded expert tickets exist in `expertConsultationService.ts`; Firestore can hold live tickets when configured.

---

# 3. Product vision, principles, and positioning

## 3.1 Vision

**Every smallholder in India should know, this morning, whether to pump, spray, hold nitrogen, cut, store, or walk to procurement — using their own field’s rain and acres, in their language.**

## 3.2 Design principles (encoded in code, not posters)

1. **Authoritative numbers beat eloquent models.** Open-Meteo rain and GPS acres are not rewritten by Gemini. Prompts say so (`accuracyRules()` in `geminiService.ts`).  
2. **If you cannot know it, say unknown.** Soil must not invent a lab pH. Disease must set `isUncertain` when confidence is low.  
3. **Indicative ≠ live.** Mandi ticker, yield, cost, and MSP farmgate are estimates. UI copy was corrected away from “Google Search grounding” and fake live eNAM.  
4. **Knapsack, not VRA.** Zone tasks assume drip, canal, and knapsack, not a ₹40 lakh sprayer.  
5. **Burning is illegal and agronomically stupid.** Stubble Command is explicit.  
6. **No fake loan.** KCC Pack never invents a sanctioned limit.  
7. **One farmer profile.** Location and crops flow into dashboard, mandi, GIS, and decide tools.  
8. **Fail open.** If Firebase or satellite fetch dies, the rest of the app still runs.  
9. **Error boundaries per view.** A crash in 3D Earth must not white-screen the dashboard.  
10. **After a combined PDF, wipe the analysis cache** so the next report is not a stale mix (`clearLastAnalyses`).

## 3.3 Positioning versus alternatives

| Alternative | What it is good at | What AgroLens adds |
|-------------|--------------------|--------------------|
| WhatsApp agronomist group | Trust, local dialect | Structured GPS + weather + PDF pack |
| KVK camp | Scientific authority | 24×7 first-pass, on the bund |
| Generic ChatGPT | Fluent answers | Field facts injected; JSON schemas; India units |
| Agri-input dealer app | SKU catalogue | Conflict-aware advice (hold urea if rain) |
| Government portals | Entitlement, MSP gazette | Farmer-facing “what do I do today” |
| Drone NDVI vendors | Pretty maps | Walked acres + today-task, not only colour |

AgroLens does **not** currently replace a licensed soil lab, a licensed pesticide recommendation on letterhead, or a bank CBS system.

## 3.4 Brand and tone

The UI uses a green–slate agricultural visual system (`.al-shell`, `.al-card`, `.al-btn`, `.al-h1` in `index.css`). Copy is farmer-direct: “Namaste, {firstName}”, “GO / WAIT / NO”, “PUMP / SKIP”. English remains the engineering language; Hindi/Marathi/Telugu/Kannada cover navigation and Gemini output language.

---

# 4. Users, personas, and jobs-to-be-done

## 4.1 Primary persona — “Ranjit, 8 acres, Ludhiana”

Ranjit grows wheat and paddy, has a tube well, a smartphone, and a son who installed Chrome. He does not read research PDFs. He needs: spray yes/no tonight; urea after this rain or not; how many acres the bund actually is; a PDF for the cooperative.

**Jobs:** Diagnose leaf photo; check irrigation mm; walk bund before KCC; download report for manager.

## 4.2 Secondary persona — “Lakshmi, 3 acres, Guntur chilli”

High-value crop, residue anxiety, labour scarce. She needs disease look-alikes, power slot for drip, sell-versus-store if rain is coming on harvested produce.

## 4.3 Tertiary persona — “FPO bookkeeper”

Needs acres, cost sheet, and a combined PDF. Uses Project Report refresh then download. After download, cache clears so the next farmer on the shared phone starts clean.

## 4.4 Quaternary persona — “KVK SMS (subject matter specialist)”

Uses expert consult list, wants to see what the farmer already ran. Today the expert module is partly seeded; the SMS is a future power user, not fully served.

## 4.5 Anti-persona

A commodity trader wanting millisecond eNAM ticks. AgroLens will disappoint them on purpose.

## 4.6 Jobs-to-be-done table

| When I… | I want to… | So I can… |
|---------|------------|-----------|
| See spots on leaves | Photograph and get a named issue + dose | Spray the right chemical once |
| Hear rain in the forecast | Know whether to skip urea | Not waste a bag |
| Argue with a trader | See MSP vs typical farmgate | Walk to procurement or wait |
| Apply for KCC | Know which papers I lack | Not get sent home from the branch |
| Night power comes | Know if rain will do the irrigation | Sleep instead of pumping |
| Claim crop loss | Have GPS weather + acres note | Talk to CSC with evidence |
| Finish a season file | Download one PDF then clear | Hand the phone to the next farmer |

---

# 5. End-to-end farmer journeys

## 5.1 First-run journey (10 minutes)

1. Open `http://127.0.0.1:3000/` (Windows: prefer 127.0.0.1 over localhost IPv6).  
2. Allow location when asked. Dashboard loads Open-Meteo weather.  
3. Open **Farmer Profile**: name, farm, India location dropdown (100 places), acres, crops, irrigation. Save (localStorage `agrolens_farmer_profile`).  
4. Pick language EN/HI/MR/TE/KN.  
5. Return to dashboard: greeting uses first name; ticker uses primary crops when Gemini runs.

## 5.2 Disease morning

Photo of leaf → optional crop dropdown (Auto-detect or Wheat/Rice/…) → optional symptom text → Analyze. Gemini returns diagnosis, confidence, uncertainty flag, look-alikes, treatment, caveat. Result saved for PDF.

## 5.3 Irrigation afternoon

Set crop, acres, sowing date, irrigation type, location. Engine computes ET0-driven mm, litres/acre, urea/DAP/MOP kg, 48h rain urea hold. Gemini only narrates; it must not change the millimetres.

## 5.4 Plot for the bank

Field GIS Mapper → Walk the bund (or Drop plot at farm GPS) → Run AI zone prescription. Gemini splits irrigate/spray/hold_urea/scout/skip. Zones paint on the map. Acres feed KCC Pack and Claim Pack.

## 5.5 Season close

Run Yield, Market, Cost, Soil (if not done). Project Report → Refresh analyses → Download PDF → **saved analyses deleted**. Profile remains.

## 5.6 Failure journeys (designed)

- No Gemini key: disease/market fail with a clear “add GEMINI_API_KEY and restart”.  
- GPS denied: weather falls back to profile location geocode; GIS can still drop a pin ring.  
- Satellite still fails: plot AI continues on weather + soil only.  
- Firebase down: community/experts degrade; core tools continue.

---

# 6. Feature catalogue

This chapter is the product bible. Each subsection states **purpose, farmer action, data, AI role, and honesty**.

## 6.1 Dashboard

**Purpose.** One screen: weather on *this* field, today’s advisory, indicative mandi strip, grouped tools (Work the field / Decide with AI / Support).

**Data.** `getLiveWeatherForPresentLocation` (GPS or profile). Gemini `getLiveDashboardInsights` receives that weather as **facts** and must not invent a different forecast. Ticker is labelled **INDICATIVE MANDI**.

**UX.** Refresh GPS button. Crop-aware cache key `agrolens_live_dash_v4_*`.

## 6.2 Farmer profile

Editable name, email, farm, location (`IndiaLocationSelect`), acres, soil type, primary crops, irrigation, phone. All fields writable. Used as default crop/place across tools.

## 6.3 Disease Scanner

Vision model (Gemini Flash) with JSON schema: cropGuess, diagnosis, scientificName, confidence, isUncertain, differentials, symptoms, treatment, preventativeMeasures, caveat. Confidence clamped 0–1; below 0.55 marked uncertain. Manual inputs override nothing except crop/location hints. **Not a lab.**

## 6.4 Soil Analysis

Photo of heap or lab report **or** typed pH/NPK. Farmer-typed values **override** model output after parse. Empty form with no photo is rejected. Fertilizer plan should cut urea if N is already high.

## 6.5 Irrigation & Fertigation Engine

Deterministic engine (`irrigationEngine.ts`): crop GDD models, Kc stages, ET0 and rain from Open-Meteo, split NPK as urea/DAP/MOP kg per acre, skip irrigation if rain covers ETc, urea delay if 48h rain ≥ threshold. Gemini `getFertigationNarrative` explains only.

## 6.6 Agro Radar

GPS threat strip: heat, rain, implied pest pressure from weather — not a satellite pest model. Refresh GPS.

## 6.7 Spray Window Guard

Hourly GO / CAUTION / NO from wind, rain, RH, temperature, inversion heuristics (`uniqueFieldTools.ts`). Gemini writes a field plan that must not recommend spray in NO hours.

## 6.8 Harvest Clock

Days after sowing + 7-day rain grid → harvest / hold / dry. Gemini logistics language (labour, mud, grain moisture) without inventing DAS.

## 6.9 Stubble Command

Acres, residue crop, next crop → decomposer vs Happy Seeder vs bale. Burning rejected. Three-week calendar.

## 6.10 Claim Pack (PMFBY)

GPS-stamped weather + plot acres downloaded as a text evidence pack. **No invented claim amount.**

## 6.11 Field GIS Mapper + AI Plot Scout

Canvas zones (demo until AI runs). Plot Scout: walk bund (≥3–4 points, 3 m spacing, accuracy filter), spherical polygon acres, perimeter, Esri export still (8 s timeout). Gemini `analyzeGpsPlot` returns plotVerdict, acreageNote, insurancePack, zones. Zones drawn as share-% strips. Button works without a walk by dropping a farm-GPS rectangle.

## 6.12 3D Agri Earth

Lazy-loaded MapLibre globe, Esri imagery, terrarium DEM, hillshade. `terrainIntelligence.ts` samples elevation, slope, flood pockets. Gemini `analyzeFarmTerrain3D` must not invent elevations. MapLibre is **not** imported at App boot (blank-screen fix).

## 6.13 Yield Forecaster

Crop, acres, soil, India place → planning yield **range** (qtl/acre typical bands) + risks + disclaimer. Not a guarantee.

## 6.14 Market Prices

`MANDI_CROPS` (~28). Six-month indicative wholesale ₹/qtl series. Offline cache via IndexedDB when present.

## 6.15 Cost Calculator

Typical 2025–26 India rate bands scaled to acres. Editable line items. Not a tender quote.

## 6.16 MSP Gap Radar

Static `INDICATIVE_MSP` table (typical recent GoI ₹/qtl) vs Gemini farmgate/mandi. Verdicts: sell to procurement / wait / grade / village sale leak. Schema **requires** farmgate and mandi numbers. Always: verify at state procurement.

## 6.17 Sell vs Store Brain

7-day RH/rain/temp + acres/quintals → hold / dry / sell. No promised price.

## 6.18 KCC / Loan Readiness Pack

Profile + walked acres + last soil → missing papers. **Not a loan approval.**

## 6.19 Agri Power Slot

Editable night feeder window vs hourly rain: PUMP or SKIP.

## 6.20 Community Hub

Topics, expert-flagged replies, FPO buying pools, join-pool localStorage `agrolens_joined_pools`.

## 6.21 Expert Consultation

Directory + tickets; Firestore when `db` is non-null; otherwise seed data. Audio summary via speech service.

## 6.22 Govt Schemes

Static cards: PM-KISAN, PMFBY, KCC, Soil Health Card, eNAM, PMKSY. Links out. Not an eligibility engine.

## 6.23 IoT & Drone Telemetry

**Demo sensor array** (moisture, EC, NPK, battery, drone NDVI). Refresh randomises demo. Not live hardware unless later integrated.

## 6.24 Crop Growth Simulator

Phenological stages for selected crops; educational timeline, not a DSSAT replacement.

## 6.25 Help & Voice

`askSemanticFaq` — agronomy answers, no invented scheme rupees. Voice uses Web Speech API + same FAQ. Failures surface real Gemini errors, not marketing copy.

## 6.26 Project Report

Lists last Disease, Soil, Yield, Market, Cost, Irrigation. **Refresh** re-runs AI/engine from last inputs (disease excluded). **Download PDF** (jsPDF Helvetica; Hindi may show `?`). **Then `clearLastAnalyses()`** so the list is empty.

---

# 7. System architecture

## 7.1 Logical view

```
[Browser SPA]
   ├─ App.tsx (view switch, sidebar, mobile dock, language, profile)
   ├─ components/* (one primary screen per AppView)
   ├─ contexts/LanguageContext.tsx
   ├─ services/geminiService.ts      ← all Gemini
   ├─ services/locationService.ts    ← GPS, geocode, Open-Meteo
   ├─ services/irrigationEngine.ts
   ├─ services/plotScout.ts / terrainIntelligence.ts / uniqueFieldTools.ts / decideIntelligence.ts
   ├─ services/pdfReport.ts
   ├─ services/firebase.ts           ← optional
   ├─ data/indiaLocations.ts
   └─ localStorage / IndexedDB

[Optional Node]
   └─ server.ts  Express + Vite middleware, /api/health, /api/weather-alerts (placeholder)

[External]
   ├─ Google Gemini (generateContent, JSON schema)
   ├─ Open-Meteo forecast / geocoding / elevation-related usage
   ├─ Esri World Imagery (map tiles + export)
   ├─ OSM tiles / AWS terrarium DEM (3D)
   └─ BigDataCloud reverse geocode
```

## 7.2 Runtime and build

| Piece | Choice | Why |
|-------|--------|-----|
| UI | React 19 | Concurrent-friendly SPA |
| Language | TypeScript 5.8 | AppView enum, engine types |
| Bundler | Vite 6 | Fast HMR; `define` injects Gemini key |
| Port | 3000, `host: true`, `strictPort`, `ipv4first` | Windows localhost/IPv6 blank tab |
| Lint | `tsc --noEmit` | No ESLint-first gate in scripts |
| 3D | maplibre-gl 6, lazy | Avoid startup crash |
| Charts | recharts / d3 available | Market series |
| Icons | lucide-react | Consistent nav |

`vite.config.ts` copies `GEMINI_API_KEY` / `API_KEY` / `GOOGLE_API_KEY` / `VITE_GEMINI_API_KEY` into `process.env.*` for the browser. **The key is therefore in the client bundle in this architecture.** That is a documented security limitation (Chapter 12).

## 7.3 Navigation information architecture

**Desktop sidebar** groups: Field (scan, soil, water, GIS, 3D, spray, harvest, stubble, claim), Intelligence (yield, mandi, cost, MSP, store, KCC, power, radar), Network (community, expert, schemes, IoT, growth, report, help). Jump-to-tool search (`navQ`).

**Mobile dock:** Home · Scan · Water · Mandi · More (sheet).

Voice is an overlay, not a route.

## 7.4 State management

There is **no Redux**. State is:

- React `useState` per screen,
- `LanguageContext`,
- `localStorage` for profile, language, GPS plot, last analyses, joined pools, dashboard cache,
- IndexedDB via `localDB` for some disease/market history.

This is appropriate for a farmer SPA. It is **not** appropriate for multi-device sync without Firebase/Auth (unused for login today).

## 7.5 Error isolation

`ErrorBoundary` wraps each `activeView`. 3D Earth is `React.lazy` + `Suspense`. Gemini calls go through a **global queue** (`enqueueGemini`) so dashboard + market do not stampede the API. Models retry: preferred → `gemini-3-flash-preview` → `gemini-3.6-flash` → `gemini-3.1-flash-lite-preview`, with 429 backoff.

## 7.6 Optional backend

`server.ts`: JSON body parser; `GET /api/health` reports whether a server-side Gemini env var exists; `POST /api/weather-alerts` is a **random placeholder**, not production meteorology. Production static: `vite build` + esbuild bundle of server.

---

# 8. Artificial intelligence design

## 8.1 Provider and models

Package: `@google/genai`. Models (as named in code):

- `gemini-3.6-flash` — default Flash for diagnosis, dashboard, decide/field ops  
- `gemini-3-flash-preview` — fallback  
- `gemini-3.1-flash-lite-preview` — lite / last fallback; fertigation narrative prefers lite  

Temperature is set to **0.2** for more stable JSON. Search/grounding **tools are stripped** (`delete config.tools`) because Search quota caused 429s historically.

## 8.2 Contract: JSON schemas

Almost every Gemini call uses `responseMimeType: application/json` and a `Type.OBJECT` schema. Parsers accept fenced JSON. Empty or non-JSON throws a farmer-readable error.

## 8.3 Accuracy rules injected into prompts

`accuracyRules()` stamps **IST date and India season** (Kharif / Rabi / Zaid) and forbids inventing GPS, lab numbers, MSP gazette edits, sanctioned loans, or live eNAM. Chemicals must include realistic g/L or ml/L and a CIBRC/KVK confirm line.

## 8.4 What Gemini is allowed to do vs not

| Allowed | Forbidden |
|---------|-----------|
| Name a likely disease from a photo | Invent lesions not in the image |
| Explain ET0 millimetres | Change the engine’s mm or kg |
| Indicative ₹/qtl bands | Claim live tick |
| Split plot into 2–4 management zones | Invent a different acreage than GPS |
| List missing KCC papers | Print a sanction amount |
| Rank residue options | Recommend burning |

## 8.5 Disease pipeline (technical)

1. Client reads file as data URL; splits base64; keeps MIME.  
2. Prompt includes crop hint, location from profile, farmer notes, season.  
3. Schema requires caveat and uncertainty.  
4. Post-process: clamp confidence; `isUncertain ||= confidence < 0.55`.  
5. Persist `agrolens_last_disease` and IndexedDB history.

## 8.6 Queue, rate limits, and farmer copy

`formatGeminiError` maps 429 / 503 / 404 to short instructions (“wait 20–30 seconds”). Overloaded models rotate. This is operations, not agronomy, but it determines whether the farmer trusts the button.

## 8.7 Indicative markets and yields

Prompts include typical India bands (e.g. wheat wholesale roughly ₹2200–2800/qtl as a sanity rail — not a live quote). Yield uses typical qtl/acre by crop (irrigated Punjab wheat vs rainfed). These rails reduce catastrophic hallucination; they do **not** create a statistical model.

## 8.8 What “perfect AI” cannot mean

A 2 MB leaf photo cannot replace microscopy. A language model cannot see tomorrow’s APMC compound. AgroLens’ quality bar is: **right class of action, right units, right caveats, numbers that match weather/GPS when those exist.**

---

# 9. Live data, location, and agronomic engines

## 9.1 GPS

`getGpsPosition` / `watchGpsTrack`: `enableHighAccuracy`, timeouts, permission errors in farmer English. Saved fix: `agrolens_gps_fix`. Reverse geocode: BigDataCloud. Forward geocode: Open-Meteo search. `resolveFieldLocation` chain: GPS → saved fix → profile place name → last-resort Ludhiana pin (GIS drop).

## 9.2 Weather

Open-Meteo `forecast` current + daily 7-day: temp, humidity, wind km/h, precipitation, weather codes mapped to Sunny/Rainy/Cloudy/Partly Cloudy/Stormy. **Gemini weather functions were redirected to this API** so dashboards do not invent climate.

Hourly series used by spray, power slot, irrigation.

## 9.3 Irrigation engine (domain logic)

Crop models in code (Wheat, Rice, Cotton, etc.): base temperature, GDD to maturity, stage Kc, NPK totals and stage shares. GDD from archive daily Tmax/Tmin when sowing date is in the past. ETc = ET0 × Kc. Effective rain deducted. Output: mm, L/acre, urea/DAP/MOP, skip flags, urea alert object.

This is the scientific heart that does **not** depend on an LLM.

## 9.4 India locations

`data/indiaLocations.ts`: 100 agri/mandi places covering states and UTs. Saved selection reused. Dropdown avoids free-text “India” that geocodes poorly.

## 9.5 MSP table

`INDICATIVE_MSP` in `decideIntelligence.ts`: wheat, paddy grades, pulses, oilseeds, cotton staples, with season labels. **Not a live gazette.** Score function: gap ₹ and % vs farmgate/mandi estimate.

## 9.6 Plot geometry

Haversine distance; spherical polygon area → acres (÷ 4046.8564224). `shouldKeepVertex`: skip if accuracy > 35 m or move < 3 m. `farmRectangle` builds a square of given acres around a lat/lon for desktop users.

---

# 10. Field GIS, plot scout, and 3D terrain

## 10.1 Why GIS in a farmer app

Subsidy, insurance, and input quantity are **area functions**. A 20% acreage error on 5 acres is a bag of urea and a wrong premium. Walking the bund is the cheapest cadastral act a farmer can perform with a phone.

## 10.2 Mapper UX

Header: Field GIS Mapper. Scout card: measured acres, GPS points, perimeter. Buttons: Run AI zone prescription (always enabled), Drop plot at farm GPS, Walk the bund, Clear. Status line during weather → satellite → Gemini. Zone cards: share %, action colour, farmerTask.

After AI, parent mapper replaces demo NDVI blocks with AI zones (health/colour derived from action). Demo markers hide.

## 10.3 Satellite still

Esri MapServer export JPEG of bbox. CORS/timeouts tolerated. Attached to Gemini as inline image when present; **retry without image** on failure.

## 10.4 3D Earth

MapLibre style: raster satellite + optional raster-DEM terrarium encoding, hillshade, terrain exaggeration. GeoJSON overlays for plot, flow, flood pockets. Analysis uses Open-Meteo elevation grid via `terrainIntelligence` (slope max bug was a `ReferenceError` on undefined `maxSlopePct` — fixed to `slopeMax`). AI chip: configured vs missing key.

## 10.5 Performance lesson

Importing MapLibre at App top-level contributed to **blank UI**. Fix: dynamic import inside AgriEarth3D `useEffect`, CSS overrides for canvas, `optimizeDeps.include: ['maplibre-gl']`, unregister service worker.

---

# 11. User experience, language, and accessibility

## 11.1 Design system

CSS classes: shell, sidebar, nav buttons, cards, chips, dock, more-sheet, search, ticker, brand mark. `PageHeader` unifies icon, title, subtitle, optional action (refresh). Mobile-first dock. Colour: green actions, amber caution, red no-spray, cyan water.

## 11.2 Language

Five languages for **chrome**. Gemini `language` parameter for **body text**. PDF Helvetica cannot render Hindi — known gap (transliteration or Noto font future).

## 11.3 Efficiency

Sidebar search. Grouped dashboard tools. Refresh on irrigation, radar, IoT, project report. Lazy 3D. Gemini queue.

## 11.4 Accessibility (current vs needed)

Current: large tap targets on dock, contrast generally WCAG-ish on white cards, labels on inputs. Gaps: canvas GIS is not screen-reader mapped; some contrast on gradient weather card; no full keyboard map for canvas. Voice is an alternative input.

## 11.5 Empty and error states

Disabled Analyze until photo. Soil requires values or photo. Plot AI auto-drops a ring. FAQ no longer returns a fake marketing paragraph on failure.

---

# 12. Data, privacy, security, and compliance posture

## 12.1 Data stored in the browser

| Key / store | Content |
|-------------|---------|
| `agrolens_farmer_profile` | PII-ish: name, phone, email, farm |
| `agrolens_last_*` | Last AI payloads (cleared after combined PDF) |
| `agrolens_gps_plot` | Vertex ring |
| `agrolens_gps_fix` | Last GPS |
| `agrolens_joined_pools` | Community |
| `agrolens_live_dash_v4_*` | Cached ticker/tips |
| IndexedDB | Disease/market cache |

No formal consent SDK. Training materials should tell FPOs this is **on-device profile**, not a national farmer database.

## 12.2 Data sent off-device

- Gemini: prompts + images (disease, soil, satellite stills).  
- Open-Meteo / Esri / OSM / geocode: coordinates and place names.  
- Firebase: if configured, expert tickets / ticker cache.

## 12.3 Secrets

**Gemini API key is injected into the frontend bundle** by Vite `define`. Anyone who can view the JS can extract it. Mitigations for production: proxy `/api/gemini` on Express, restrict key by HTTP referrer (weak), quota alerts, separate browser vs server keys. **Do this before a public launch.**

## 12.4 Auth

Firebase Auth is imported and unused for login. There is no multi-user isolation. Shared-phone FPOs should use PDF-clear (implemented) and avoid saving Aadhaar photos in disease scans.

## 12.5 Agronomic liability

Treatments are advisory. Caveat strings tell farmers to confirm CIBRC labels and officers. Do not market as “prescription”. Expert module’s “prescription” objects are **clinical-style seed data**, not a legal Rx.

## 12.6 Regulatory notes (not legal advice)

Pesticide recommendations, insurance evidence, and MSP communication can attract state agri and IRDAI-adjacent scrutiny. Keep “indicative” language. PMFBY pack must not fabricate loss amounts (code forbids it).

---

# 13. Government schemes, credit, insurance, and markets

## 13.1 Schemes page

Educational list with amounts as commonly known (PM-KISAN ₹6,000/year, etc.). Apply on official portals. “Consult now” style CTAs must not be mistaken for a filed application.

## 13.2 KCC Pack

Inputs: profile completeness, GPS acres if walked, soil scan presence. Output: talking points for CSC/branch. Interest rates in the model are **not** approved terms.

## 13.3 PMFBY Claim Pack

Evidence: when/where it rained, plot acres, what photos to take, what not to edit. CSC still decides.

## 13.4 MSP and mandi

MSP table is a convenience copy of typical announcements. State bonuses and quality cuts exist in real life and are **not** fully modelled. eNAM is mentioned as verify-elsewhere, not as an API.

## 13.5 Cost of cultivation

Useful for KCC discussion and FPO planning. Labour wage variance by district is large; treat as order-of-magnitude.

---

# 14. Known limitations and honest claims

| Area | Status |
|------|--------|
| Live eNAM / AGMARKNET API | Not connected |
| Hardware IoT / drone | Demo telemetry |
| Default GIS NDVI blocks | Demo until AI zones |
| Firebase Auth | Unused |
| Tests | No automated test suite in package.json |
| Hindi PDF | Helvetica replacement characters |
| Weather-alerts API | Random placeholder on Express |
| Eligibility engines (PM-KISAN) | Not implemented |
| Multi-plot farms | One GPS ring stored |
| Key in browser | Launch blocker for public internet |
| Model names | Tied to Google preview IDs; 404 fallback exists |
| Community | Local + seed, not a national network |
| 3D flood pockets | DEM-derived, not a hydrodynamic model |

---

# 15. Deployment, operations, and training

## 15.1 Local development

```
npm install
# create .env with GEMINI_API_KEY=...
npm run dev
# open http://127.0.0.1:3000/
npm run lint
```

Windows: avoid `localhost` if it resolves to `::1` only.

## 15.2 Production sketch

`npm run build` → static `dist/` + `dist/server.cjs`. Put Gemini behind a server. Set Firebase config only if you intend Auth/Firestore. HTTPS required for camera/GPS on non-localhost.

## 15.3 Training a village facilitator (one page)

1. Profile first.  
2. Allow GPS outdoors.  
3. Disease: crop + close photo of **both** healthy and sick leaf if possible.  
4. Irrigation: correct sowing date.  
5. GIS: walk slowly; or drop pin then walk later for bank.  
6. Report: refresh, download, expect cache clear.  
7. Never screenshot API keys.  
8. Confirm spray with label.

## 15.4 Support playbook

Blank screen: hard refresh, 127.0.0.1, check MapLibre not blocking boot, unregister SW (already in `index.tsx`). 429: wait, queue is global. Wrong language: check language chip. Empty report: run tools first.

---

# 16. Roadmap, impact metrics, glossary, annexes

## 16.1 Near-term engineering

1. Server-side Gemini proxy.  
2. Real AGMARKNET/eNAM where licensed.  
3. Unicode PDF font.  
4. Automated tests for irrigation GDD and polygon acres.  
5. Auth + cloud profile optional.  
6. Live IoT MQTT.  
7. Replace placeholder `/api/weather-alerts`.  
8. Accessibility pass on canvas.  
9. Multi-plot khasra list.  
10. Capacitor Android wrap.

## 16.2 Impact metrics (suggested, not yet instrumented)

- % of spray checks that returned NO (drift avoided)  
- Urea holds when 48h rain ≥ 15 mm  
- GPS acres vs farmer-stated acres (humility metric)  
- PDFs downloaded per FPO week  
- Time-to-first-diagnosis  
- Language split  
- Gemini 429 rate  

## 16.3 Glossary

| Term | Meaning |
|------|---------|
| ET0 | Reference evapotranspiration (mm) |
| ETc | Crop ET = ET0 × Kc |
| Kc | Crop coefficient by stage |
| GDD | Growing degree days |
| DAS | Days after sowing |
| APMC | Agricultural Produce Market Committee |
| MSP | Minimum Support Price |
| PMFBY | Pradhan Mantri Fasal Bima Yojana |
| KCC | Kisan Credit Card |
| CIBRC | Central Insecticides Board & Registration Committee |
| KVK | Krishi Vigyan Kendra |
| NDVI | Greenness index (demo in IoT/GIS until real imagery pipeline) |
| PHI | Pre-harvest interval |
| FPO | Farmer Producer Organisation |
| CSC | Common Service Centre |
| DEM | Digital elevation model |

## 16.4 Module map (source)

| Path | Role |
|------|------|
| `App.tsx` | Shell, routing-by-enum, nav |
| `types.ts` | AppView and domain types |
| `services/geminiService.ts` | All LLM |
| `services/locationService.ts` | GPS/weather |
| `services/irrigationEngine.ts` | Water/fertiliser maths |
| `services/plotScout.ts` | Geometry + satellite |
| `services/terrainIntelligence.ts` | 3D stats |
| `services/uniqueFieldTools.ts` | Spray/harvest/stubble/claim facts |
| `services/decideIntelligence.ts` | MSP/store/KCC/power facts |
| `services/pdfReport.ts` | PDF + last-analysis cache |
| `components/*` | Screens |
| `server.ts` | Optional Express |
| `vite.config.ts` | Port 3000, key inject |

## 16.5 Closing statement

AgroLens AI is a **working agronomy cockpit** for Indian smallholders: weather-true irrigation, GPS-true acres, photo-first diagnosis, and decision packs that match real cash leaks. It is **not** a live commodity exchange, a soil laboratory, or a bank. Used with that humility — KVK confirmation, CIBRC labels, APMC verification — it can still change the morning on eight acres: pump or sleep, spray or wait, hold urea, walk the bund, and leave with a PDF.

The correct success metric is not “more AI.” It is **fewer wasted bags, fewer illegal fires, fewer rejected claims, and fewer silent sales below MSP** because the farmer saw the gap in time.

---

# Annex A — Non-technical briefing (standalone two pages)

**What is it?** A website on the phone that helps farmers decide today’s work using GPS weather and photos.

**What do I open?** Chrome → `http://127.0.0.1:3000/` on the training laptop, or the hosted URL in the village.

**What must I allow?** Location (for rain on *your* field) and camera (for leaves).

**What is free vs paid?** The app is a project build. Gemini API usage is billed to the project owner’s Google key. Weather tiles are third-party services with their own terms.

**Will it tell me the exact mandi rate at 11:02 a.m.?** No. It shows a typical band. Confirm at the yard.

**Will it sanction my KCC?** No. It lists papers.

**Can it replace the agri officer?** No. It prepares you for the officer.

**What if the screen is white?** Use 127.0.0.1, restart `npm run dev`, check the API key in `.env`.

**What happens after PDF download?** The saved scans on that phone are erased so the next farmer starts clean. Your name/farm in Profile stays until you edit it.

**Is my photo sent to Google?** Yes, if you tap Analyze — that is how diagnosis works. Do not photograph Aadhaar or children’s faces.

---

# Annex B — Technical briefing (standalone)

- SPA, React 19, TS, Vite 6, port 3000.  
- Gemini via `@google/genai`, JSON schemas, temp 0.2, queued, multi-model fallback.  
- Open-Meteo for weather; Esri/OSM/DEM for maps.  
- Irrigation and polygon acres are deterministic TypeScript.  
- Firebase optional; `db` nullable.  
- Secrets currently in client bundle — proxy before public deploy.  
- Lint: `tsc --noEmit`. No unit tests checked in.  
- 3D lazy; MapLibre must not load at boot.  
- Combined PDF then `clearLastAnalyses()`.

---

# Annex C — Feature × data source matrix

| Feature | GPS | Open-Meteo | Gemini | Profile | Plot | Demo |
|---------|-----|------------|--------|---------|------|------|
| Dashboard weather | Y | Y | | Y | | |
| Dashboard tips/ticker | | facts in | Y | crops | | |
| Disease | | | Y + image | location | | |
| Soil | | | Y | location | | |
| Irrigation | Y | Y | narrative | Y | | |
| Spray/Harvest/Power | Y | Y | Y | Y | | |
| Stubble/Claim | Y | Y | Y | acres | Y | |
| GIS AI zones | Y | Y | Y + sat | crop | Y | until AI |
| 3D Earth | Y | elevation | Y | Y | Y | |
| Yield/Cost/Mandi | | | Y | Y | | |
| MSP | | | Y | Y | | table |
| IoT | | | | | | Y |
| Schemes | | | | | | static |
| Experts | | | | | | seed / FS |

---

# Annex D — Season calendar (product alignment)

| Months (India) | Product season string | Typical emphasis in tips |
|----------------|----------------------|---------------------------|
| Jun–Sep | Kharif / monsoon | Drainage, hold urea in heavy 48h rain, paddy/cotton/soy |
| Oct–Feb | Rabi / winter | Wheat irrigation, frost-adjacent language where relevant, mustard |
| Mar–May | Zaid / summer | Evaporation, night pumping, horticulture heat |

Prompts call `indiaNow()` in Asia/Kolkata so a server in another TZ does not mis-label season if the phone is correct.

---

# Annex E — Print and archival

Print this Markdown from Edge/Chrome: File → Print → Save as PDF, A4, headers off or on as you prefer. Expected length **about 45–55 pages** depending on font and whether tables wrap.

Archive with the git revision of `agrolensai new` that you demonstrated, plus a note of the Gemini model IDs current on that date (preview IDs change).

---

# 17. Expanded farmer operating manual

This chapter is written so a facilitator can train without opening the source. It repeats some product facts on purpose.

## 17.1 Opening the app

On the project laptop, the development command is `npm run dev`. Vite prints Local and Network URLs. On Windows, if the tab stays white, type **http://127.0.0.1:3000/** rather than localhost. The first paint is the dashboard: weather card on the left (teal–blue gradient), advisory card on the right, then the mandi strip if Gemini has returned, then three grids of tools.

If weather says “Allow location”, tap Allow. If the farmer refuses, the app still uses the profile place (for example Ludhiana, Punjab) after geocoding. Accuracy of rain will be that of the town, not the khasra.

## 17.2 Filling the profile (do this before any AI)

Open Farmer Profile from the sidebar (user icon). Fields:

- Full name — used as “Namaste, Firstname”.  
- Email / phone — stored locally; not emailed by the app today.  
- Farm name — shown under the sidebar identity.  
- Location — pick from 100 India places; do not type a village the geocoder cannot find unless you will use GPS.  
- Acres — number; used by stubble, KCC, farm-pin rectangle.  
- Soil type — dropdown language used by yield/irrigation.  
- Primary crops — first crop becomes default for GIS AI and MSP.  
- Irrigation type — drip / canal / etc.

Tap save. Confirm the sidebar shows the farm name. If the phone is shared, agree whose profile stays.

## 17.3 Disease Scanner — field SOP

1. Stand in daylight, not with the sun behind the leaf (silhouette hides lesions).  
2. Fill the frame with **one crop**; mixed weeds confuse the model.  
3. Set Crop dropdown if you know it; Auto-detect if you do not.  
4. Optional: “Yellow margins after last irrigation, lower leaves first.”  
5. Analyze. Wait; if Gemini is busy the UI says it retries.  
6. Read **uncertain** seriously: take three more photos (young leaf, old leaf, stem).  
7. Treatment lines are knapsack-oriented. Check the bottle **PHI** before harvest crops (chilli, grapes).  
8. The caveat box is not legal decoration — read it to the farmer aloud.

**Do not** photograph the soil health card barcode instead of the plant (use Soil Analysis for that). **Do not** expect a virus name at 99% from a blurry WhatsApp forward.

## 17.4 Soil Analysis — field SOP

Best input: photograph of **Soil Health Card / lab printout** plus typed NPK if the photo is crooked. Second best: typed Low/Medium/High from a previous card. Worst: only a picture of brown dirt — the model may infer texture, not kg/ha.

If you type pH 8.2, the result must keep 8.2. If it does not, refresh and report a bug. Fertilizer plan should not add urea on High N without a reason in the text.

## 17.5 Irrigation Engine — field SOP

Sowing date is the most common error. A date six months wrong puts the crop in the wrong GDD stage and the wrong Kc, so millimetres will be wrong even if weather is perfect.

Acres scale litres. Irrigation type changes how you talk about the result (drip vs flood) more than the physics of ETc.

If urea alert is red, **do not** top-dress until the text says the rain has passed. That is the cash-saving rule.

## 17.6 Spray Guard — field SOP

Run at the field edge, not inside a concrete house (wind will be wrong). GO means this hour is in band; it does not mean the pesticide is the right molecule — combine with Disease Scanner.

NO because of wind: wait. NO because of rain: wait. CAUTION: neighbour drift — tell the farmer to skip the bund row or drop pressure.

## 17.7 Harvest Clock — field SOP

Enter DAS honestly. If the farmer says “about two months”, convert: wheat ~120–140 days irrigated Punjab is not 60. Rain next 7 days: if several days show >10 mm, the tool will bias to hold/dry. Labour and mandi trucks in mud are in the Gemini notes, not in the rain grid.

## 17.8 Stubble Command — field SOP

Enter residue crop (usually rice in Punjab) and next crop (usually wheat). Acres size the decomposer story. The app will not give a “burn at night” option. If the farmer insists on fire, the facilitator’s job is law and soil, not the app.

## 17.9 Claim Pack — field SOP

Generate on the **day of loss or the next morning**, not three weeks later. Walk or drop the plot so acres exist. Download the text file. Photograph the field with sky and bund in frame; do not clone stamps. CSC still files the claim.

## 17.10 GIS walk — field SOP

Start at a corner. Walk the **bund**, not the crop rows. Slow. Points record every ~3 m if GPS is better than 35 m. Stop and close. Read acres: if it says 0.04, you stood still; walk again. If it says 40 on a 4-acre field, you crossed the road; Clear plot.

Desktop demo: Drop plot at farm GPS, then Run AI. Tell the banker later that pin-ring acres are **not** khasra-grade.

## 17.11 3D Earth — field SOP

Globe → Fly to farm → AI 3D terrain analysis. Use downhill bearing for new drain. Flood pockets: paddy only if the tool says waterlog risk is real. High slope: tractor safety sentence is for the operator, not decoration.

## 17.12 Decide tools — field SOP

MSP Gap: pick the crop row that matches what you grow (Paddy Common vs Grade A). Read the table MSP, then Gemini farmgate. If village sale is far below MSP and quality is FAQ, procurement is the conversation — still verify that the centre is open for that crop.

Sell vs Store: if RH is high and rain is in 3 days, dry first. Do not treat ₹ hints as a forward contract.

KCC Pack: print or screenshot missing papers. Do not show the screen as a sanction.

Power Slot: set the feeder hours the lineman actually uses (not the default if your village differs). SKIP when rain is coming in that window.

## 17.13 Project Report — field SOP

Run the five (plus irrigation) analyses for **this** farmer. Refresh if you just re-ran market. Download PDF. **The Ready ticks will go empty.** That is requested behaviour for shared devices. If you needed the JSON, you should have copied it before download.

Disease cannot be refreshed from Report without a new photo.

---

# 18. Scientific notes for agronomists (non-code)

## 18.1 Evapotranspiration

The engine uses reference ET and crop coefficients by GDD stage. This is FAO-56 style thinking, simplified. It is not a dual-crop-coefficient with mulch and salinity stress fully modelled. Saline soils in the dropdown do not yet apply a leaching fraction automatically — an agronomist should still advise extra water where EC is high (IoT demo shows EC; live sensors would feed this later).

## 18.2 Nitrogen and rain

Urea is highly soluble. Heavy rain after broadcast is a known loss pathway (volatilisation is a different pathway in heat/wind). The 15 mm / 48 h style rule in plot AI is a **heuristic**, not a lysimeter result. State POPs may use different thresholds; KVK wins.

## 18.3 Disease imaging

Visible RGB cannot separate some nutrient deficiencies from viruses. Differentials exist to force the model to name look-alikes. Confidence is a model self-score, **not** a calibrated probability from a confusion matrix on an Indian dataset. Do not publish ROC claims you have not measured.

## 18.4 Yield ranges

Typical qtl/acre bands in prompts are memory of common irrigated systems. Rainfed red soils in Telangana will sit at the bottom of the band or below. The disclaimer is mandatory.

## 18.5 Elevation and floods

Terrarium DEM and Open-Meteo elevation are coarse relative to a 1-acre pocket. A “flood pocket” is a local minimum on that grid, not a 2D shallow-water simulation. Use it to **walk the field and look**, not to design a dam.

## 18.6 MSP

GoI announces MSP by marketing season. States add bonuses. Quality (FAQ) and moisture cuts apply. The in-app table can lag a new gazette. Always “indicative”.

---

# 19. Engineering inventory (file-level)

## 19.1 Application shell

`index.tsx` mounts React, imports CSS, unregisters service workers that caused stale white screens. `App.tsx` owns view enum switch, online banner, language, profile hydration, voice overlay, grouped nav, dock, search. `ErrorBoundary` isolates crashes.

## 19.2 Shared UI

`PageHeader.tsx` — icon, title, subtitle, action slot. `IndiaLocationSelect.tsx` — 100 places. `PdfReportButton.tsx` — per-feature PDF. `VoiceAssistant.tsx` — STT + FAQ. `FieldPlotScout.tsx` — GIS AI. `WorkFieldProducts.tsx` — four field tools. `DecideAiProducts.tsx` — four decide tools.

## 19.3 Services (non-Gemini)

`locationService.ts` — geolocation, weather, geocode. `irrigationEngine.ts` — GDD/ET. `plotScout.ts` — geometry, satellite, farmRectangle. `terrainIntelligence.ts` — slope/pockets. `uniqueFieldTools.ts` — spray hours, harvest, stubble, claim facts. `decideIntelligence.ts` — MSP table, sell/store, KCC, power. `pdfReport.ts` — jsPDF + cache. `indexedDB.ts` — localDB. `firebase.ts` — nullable db/auth. `speechService.ts` — TTS. `expertConsultationService.ts` — experts and tickets.

## 19.4 Gemini surface area (exports)

analyzePlantDisease, analyzeGpsPlot, analyzeSoilSample, getMarketPrediction, getCostEstimate, getYieldAdvice, getLiveDashboardInsights, getMarketTicker, getCurrentWeather (now Open-Meteo), get7DayWeatherForecast (Open-Meteo), askSemanticFaq, getDailyFarmingTips, getFertigationNarrative, analyzeFarmTerrain3D, analyzeSprayWindowAi, analyzeHarvestClockAi, analyzeStubbleAi, analyzeClaimKitAi, analyzeMspGapAi, analyzeSellStoreAi, analyzeKccPackAi, analyzePowerSlotAi, transcribeAudio, isGeminiConfigured, MANDI_CROPS.

## 19.5 Data

`indiaLocations.ts` — list + readSaved. `firebase-applet-config.json` — project config (treat as environment-specific).

## 19.6 Config

`package.json` scripts: dev, dev:server, build, start, lint. Dependencies listed in Chapter 7. `vite.config.ts` dns ipv4first, port 3000, key define, maplibre optimizeDeps.

---

# 20. Sample narratives (composite, not production logs)

## 20.1 Wheat, Ludhiana, February

Profile: 8 acres, tube well, wheat. Weather: 14 °C night, 0 mm next 48 h, moderate wind afternoon. Irrigation engine: stage around heading depending on sowing; urea maybe already done — engine still shows remaining N share. Spray Guard: afternoon wind may be NO for herbicide. MSP Gap: wheat table MSP versus village rate. Harvest Clock: if DAS ~120 and rain coming, hold.

## 20.2 Paddy residue, October

Stubble Command: rice residue, next wheat, 8 acres. Gemini should rank Happy Seeder / decomposer, not fire. GIS walk before KCC. Claim Pack unused unless unseasonal rain logged.

## 20.3 Chilli, Guntur, monsoon

Disease photo of leaf curl — uncertain high, differentials include mite vs virus. Spray NO if rain in 2 h. Power Slot SKIP on rainy nights. Sell vs Store if harvested red chilli and RH high: dry.

These narratives show **how tools chain**. They are not recorded user data.

---

# 21. Economic sketch (illustrative)

Assume a 5-acre wheat farmer:

- One wasted urea top-dress (45 kg bag class, order ₹300–600 depending on subsidy pass-through) plus labour: not huge, but twice a season adds up.  
- One drifted spray: chemical + neighbour dispute.  
- 10% acreage error on seed: tens of kg.  
- Selling 50 qtl ₹200 below MSP: ₹10,000. MSP Gap is aimed at this class of loss.  
- Rejected insurance for lack of photos: can dwarf the rest.

AgroLens does not guarantee these savings. It makes the **decision visible**. An FPO can count PDFs and spray-NO events as process metrics (Chapter 16).

Development cost is a small team + Gemini tokens + (future) a proxy server. Weather APIs used here are largely free-tier oriented; Esri/OSM have terms of use for production traffic.

---

# 22. Risk register

| ID | Risk | Likelihood | Impact | Mitigation in product / ops |
|----|------|------------|--------|------------------------------|
| R1 | API key scraped from JS | High if public | Bill shock, abuse | Proxy; quota; rotate |
| R2 | Mis-diagnosis + wrong spray | Medium | Crop/residue harm | Uncertainty flag, KVK caveat, crop dropdown |
| R3 | Hallucinated mandi used as sale price | Medium | Income loss | Indicative labels |
| R4 | GPS acres wrong, used in KCC | Medium | Bank friction | Pin-ring warning; walk SOP |
| R5 | Preview model 404 | Medium | Buttons fail | Fallback model list |
| R6 | Shared phone PII leak | High in CSC | Privacy | PDF clear; training |
| R7 | Firebase outage | Low–med | Experts/ticker cache | Nullable db |
| R8 | MapLibre blank boot | Known | “App dead” | Lazy import |
| R9 | Hindi PDF unreadable | High | FPO complaint | Font roadmap |
| R10 | Treating IoT as live | Med if demo not labelled | Bad irrigation | Label demo in training |
| R11 | Legal claim of “prescription” | Low–med | Liability | Copy review |
| R12 | Weather API down | Low | Irrigation/radar fail | Error strings; don’t invent weather with LLM |

---

# 23. Comparison to a “full stack agri platform” (honest)

A complete national platform would include: authenticated unique farmer ID, cadastral layer from state GIS, live mandi API, soil lab integrations, drone processing pipeline, agronomist ticketing SLA, vernacular TTS quality, offline maps, and Play Store distribution.

AgroLens today is a **thick client agronomy workbench** with optional Firebase. That is a valid stage for a startup or student capstone. Over-claiming “national live mandi + ICAR certified Rx” would be the main reputational risk.

---

# 24. Curriculum for a 2-day FPO workshop

**Day 1 morning:** Problem of urea-in-rain, spray drift, guessed acres. Install Chrome. Profile. GPS weather.  
**Day 1 afternoon:** Disease + soil. Irrigation. Spray Guard outdoors.  
**Day 2 morning:** GIS walk in a real field (or campus lawn as geometry demo — tell them acres will be tiny). 3D Earth.  
**Day 2 afternoon:** MSP, sell/store, KCC pack, claim pack (simulation). Project Report PDF + observe cache clear. Feedback sticky notes: which button was slow, which word was English-only.

Homework: one photo diagnosis on their own crop, screenshot of spray verdict, no forwarding of API errors with keys.

---

# 25. Frequently asked questions (mixed audience)

**Q. Is this open source?** The workspace is a private project copy unless you publish a licence. Dependencies are standard MIT/Apache-style packages.

**Q. Which Gemini version?** See `GEMINI_FLASH` constants; Google may rename preview models.

**Q. Can we air-gap it?** Not for diagnosis/market. Irrigation maths could run offline if ET0 were cached; today fetch is live.

**Q. Does it work without internet?** Profile, last PDF inputs, some IndexedDB cache. GPS weather and Gemini need network.

**Q. Why 100 locations not 600,000 villages?** Geocoding quality and UI. GPS covers the village when permission exists.

**Q. Why clear analyses after PDF?** User requirement for shared devices and clean next report.

**Q. Can we add Aadhaar login?** Not present; would be a serious compliance project (DPDP, UIDAI). Do not bolt it on casually.

**Q. Who owns farmer photos?** Sent to Google under your API terms; stored locally in last-analysis until PDF clear. No AgroLens cloud photo bucket in this codebase.

---

# 26. Acknowledgements and method of this document

This report was compiled from the **implementation** in the AgroLens AI workspace (React components, TypeScript services, Vite config, Express server) as of 21 August 2026. It is not a marketing brochure. Where the UI is demo (IoT, some GIS, schemes apply), the report says so.

Print checklist: colour if possible (zone colours); page numbers via browser print; bind Part A for non-technical readers if you split the PDF.

---

# Annex F — Suggested 50-page print map

| Pages (approx.) | Content |
|-----------------|--------|
| 1–2 | Cover, control, TOC |
| 3–6 | Executive summary + problem |
| 7–10 | Vision, users, journeys |
| 11–20 | Feature catalogue |
| 21–28 | Architecture + AI + data |
| 29–33 | GIS/3D + UX + security |
| 34–38 | Schemes, limits, ops |
| 39–42 | Roadmap, glossary, annexes A–E |
| 43–50 | Operating manual, science notes, inventory, risks, workshop, FAQ |

Your printer’s font size will move this by ±5 pages. That is expected.

---

**End of report.**  
AgroLens AI · Comprehensive Project Report · August 2026 · Generated from the implementation in this repository.  
**File:** `docs/AgroLens-AI-Comprehensive-Project-Report.md`

