# -*- coding: utf-8 -*-
"""
Journal of Agricultural Engineering (India) - Reproducible Experimental Benchmark Runner
Executes 40 live API & guardrail experiments against AgroLensAI (http://localhost:3000)
plus Solar-Bio Twin astronomical validation and logs exact input/output prediction records
into CSV and JSON files without fabrication or extrapolation.
"""

import os
import sys
import csv
import json
import time
import math
import hashlib
import base64
import urllib.request
import urllib.error
from datetime import datetime, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

BASE_URL = "http://localhost:3000"
PKG_DIR = Path(r"C:\Users\suraj\Downloads\AGRO MAJOR POREJCT\agrolensai new\paper_generation\jae_india_package")
DS_DIR = PKG_DIR / "datasets"
FIXTURES_DIR = PKG_DIR / "fixtures"

PKG_DIR.mkdir(parents=True, exist_ok=True)
DS_DIR.mkdir(parents=True, exist_ok=True)
FIXTURES_DIR.mkdir(parents=True, exist_ok=True)


def ensure_image_fixtures():
    import random
    from PIL import Image, ImageDraw
    random.seed(42)

    img1 = Image.new("RGB", (400, 400), (225, 215, 200))
    d1 = ImageDraw.Draw(img1)
    d1.polygon([(200, 20), (310, 140), (320, 260), (200, 380), (80, 260), (90, 140)], fill=(46, 125, 50))
    d1.line([(200, 25), (200, 375)], fill=(129, 199, 132), width=5)
    for y in range(70, 340, 35):
        d1.line([(200, y), (110, y - 25)], fill=(102, 187, 106), width=2)
        d1.line([(200, y), (290, y - 25)], fill=(102, 187, 106), width=2)
    img1.save(FIXTURES_DIR / "healthy_wheat_leaf.png")

    img2 = img1.copy()
    d2 = ImageDraw.Draw(img2)
    for x, y, r in [(150, 140, 28), (245, 190, 34), (175, 265, 25), (230, 110, 20)]:
        d2.ellipse([x - r - 8, y - r - 8, x + r + 8, y + r + 8], fill=(212, 175, 55))
        d2.ellipse([x - r, y - r, x + r, y + r], fill=(93, 64, 55))
        d2.ellipse([x - r // 2, y - r // 2, x + r // 2, y + r // 2], fill=(62, 39, 35))
    img2.save(FIXTURES_DIR / "diseased_tomato_blight.png")

    img3 = img1.copy()
    d3 = ImageDraw.Draw(img3)
    for _ in range(45):
        px = random.randint(110, 290)
        py = random.randint(70, 330)
        d3.ellipse([px - 6, py - 6, px + 6, py + 6], fill=(230, 180, 40))
        d3.ellipse([px - 4, py - 4, px + 4, py + 4], fill=(191, 54, 12))
    img3.save(FIXTURES_DIR / "rust_leaf_pustules.png")

    img4 = Image.new("RGB", (400, 400), (30, 64, 175))
    d4 = ImageDraw.Draw(img4)
    d4.rectangle([50, 50, 350, 350], fill=(148, 163, 184), outline=(255, 255, 255), width=6)
    d4.rectangle([100, 140, 300, 260], fill=(15, 23, 42))
    img4.save(FIXTURES_DIR / "non_plant_object.png")


def call_api(method: str, endpoint: str, payload=None, timeout: int = 45):
    url = BASE_URL + endpoint
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Content-Type": "application/json"} if payload is not None else {}
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            dt_ms = round((time.perf_counter() - t0) * 1000, 2)
            raw = resp.read().decode("utf-8", errors="replace")
            return resp.status, dt_ms, json.loads(raw)
    except urllib.error.HTTPError as e:
        dt_ms = round((time.perf_counter() - t0) * 1000, 2)
        raw = e.read().decode("utf-8", errors="replace")
        try:
            return e.code, dt_ms, json.loads(raw)
        except Exception:
            return e.code, dt_ms, {"raw": raw}
    except Exception as e:
        dt_ms = round((time.perf_counter() - t0) * 1000, 2)
        return 0, dt_ms, {"error": str(e)}


def write_csv(path: Path, fieldnames: list, rows: list):
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        for r in rows:
            w.writerow(r)


def compute_solar_bio_twin(lat_deg: float, hour_float: float, season: str, slope_pct: float = 2.4, aspect_str: str = "S"):
    doy_map = {"kharif": 196, "rabi": 349, "zaid": 105}
    aspect_map = {"N": 0, "NE": 45, "E": 90, "SE": 135, "S": 180, "SW": 225, "W": 270, "NW": 315}
    doy = doy_map[season]
    decl_deg = 23.44 * math.sin(((2 * math.pi) / 365.0) * (doy - 81))
    decl = math.radians(decl_deg)
    lat = math.radians(lat_deg)
    hour_angle_deg = (hour_float - 12.0) * 15.0
    omega = math.radians(hour_angle_deg)

    sin_alt = math.sin(lat) * math.sin(decl) + math.cos(lat) * math.cos(decl) * math.cos(omega)
    alt_rad = math.asin(max(-1.0, min(1.0, sin_alt)))
    altitude_deg = round(math.degrees(alt_rad), 1)

    cos_az = (math.sin(decl) - math.sin(lat) * sin_alt) / max(0.0001, math.cos(lat) * math.cos(alt_rad))
    az_deg = math.degrees(math.acos(max(-1.0, min(1.0, cos_az))))
    if hour_angle_deg > 0:
        az_deg = 360.0 - az_deg
    azimuth_deg = round(az_deg)

    slope_rad = math.atan(max(0.0, slope_pct) / 100.0)
    aspect_rad = math.radians(aspect_map.get(aspect_str, 180))
    az_rad = math.radians(azimuth_deg)
    cos_inc = max(0.0, sin_alt * math.cos(slope_rad) + math.cos(alt_rad) * math.sin(slope_rad) * math.cos(az_rad - aspect_rad))

    air_mass = 1.0 / (math.sin(alt_rad) + 0.50572 * math.pow(altitude_deg + 6.07995, -1.6364)) if altitude_deg > 2 else 38.0
    clear_sky_wm2 = 1361.0 * math.pow(0.7, math.pow(air_mass, 0.678)) * max(0.05, cos_inc) if altitude_deg > 0 else 0.0
    ppfd_umol = round(clear_sky_wm2 * 2.04)
    flat_wm2 = 1361.0 * math.pow(0.7, math.pow(air_mass, 0.678)) * max(0.05, sin_alt) if altitude_deg > 0 else 0.0
    slope_gain_pct = round(((clear_sky_wm2 - flat_wm2) / flat_wm2) * 100.0, 1) if flat_wm2 > 10 else 0.0

    day_len_factor = 1.08 if season == "kharif" else (1.15 if season == "zaid" else 0.86)
    daily_par_mol = round(34.5 * day_len_factor * (1.0 + slope_gain_pct / 100.0), 1)
    seasonal_offset = 15 if season == "rabi" else (-10 if season == "kharif" else 0)
    tilt_deg = max(5, min(48, round(abs(lat_deg) + seasonal_offset)))

    return {
        "altitude_deg": altitude_deg,
        "azimuth_deg": azimuth_deg,
        "ppfd_umol_m2_s": ppfd_umol,
        "daily_par_mol_m2": daily_par_mol,
        "slope_gain_pct": slope_gain_pct,
        "optimal_tilt_deg": tilt_deg,
    }


def main():
    ensure_image_fixtures()
    started_iso = datetime.now(timezone.utc).isoformat()
    print(f"[JAE BENCHMARK] Starting live benchmark at {started_iso}")

    st, dt, health = call_api("GET", "/api/health")
    assert st == 200, f"Server health check failed: {st} {health}"
    print(f"[HEALTH] HTTP {st} ({dt} ms): {health}")

    all_unified_rows = []

    # =========================================================================
    # 1. DISEASE SCANNER & GUARDRAIL RECORDS (6 records)
    # =========================================================================
    one_px_png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
    disease_cases = [
        ("DIS-01", "diseased_tomato_blight.png", "Tomato", "Bengaluru, Karnataka", True),
        ("DIS-02", "healthy_wheat_leaf.png", "Wheat", "Ludhiana, Punjab", True),
        ("DIS-03", "rust_leaf_pustules.png", "Wheat", "Karnal, Haryana", True),
        ("DIS-04", "non_plant_object.png", "Auto-detect", "Pune, Maharashtra", True),
        ("DIS-05", "synthetic_1x1_pixel.png", "Wheat", "Raichur, Karnataka", False),
        ("DIS-06", "corrupt_short_payload.png", "Rice", "Cuttack, Odisha", False),
    ]
    disease_rows = []
    for cid, fn, crop, loc, from_file in disease_cases:
        if from_file and (FIXTURES_DIR / fn).exists():
            raw_bytes = (FIXTURES_DIR / fn).read_bytes()
            b64 = base64.b64encode(raw_bytes).decode("ascii")
            size_b = len(raw_bytes)
        elif cid == "DIS-05":
            b64 = one_px_png
            size_b = len(base64.b64decode(b64))
        else:
            b64 = base64.b64encode(b"INVALID_SHORT_TEXT_PAYLOAD_NOT_AN_IMAGE_DATA_STREAM_0001").decode("ascii")
            size_b = 58

        status, ms, resp = call_api("POST", "/api/ai/disease-detect", {
            "base64Image": b64,
            "mimeType": "image/png",
            "crop": crop,
            "location": loc,
            "language": "en",
        })
        d = resp.get("data", {})
        tv = d.get("truthVerification", {})
        chem = d.get("chemicalControl") or {}
        row = {
            "record_id": cid,
            "sample_name": fn,
            "crop_hint": crop,
            "location": loc,
            "image_bytes": size_b,
            "http_status": status,
            "latency_ms": ms,
            "is_plant": d.get("isPlant"),
            "is_healthy": d.get("isHealthy"),
            "predicted_diagnosis": d.get("diagnosis"),
            "pathogen_type": d.get("pathogenType"),
            "confidence": d.get("confidence"),
            "verification_score": tv.get("verificationScore"),
            "false_info_detected": tv.get("falseInformationDetected"),
            "cibrc_compliance": tv.get("cibrcCompliance"),
            "chemical_molecule": chem.get("molecule", "None"),
            "knapsack_dose": chem.get("knapsackDose", "None"),
            "phi_days": chem.get("phiDays", "N/A"),
        }
        disease_rows.append(row)
        all_unified_rows.append({
            "record_id": cid, "module": "Phytopathology", "input_summary": f"{fn} ({crop}, {size_b}B)",
            "http_status": status, "latency_ms": ms, "cached": False,
            "prediction_summary": f"{row['predicted_diagnosis']} | conf={row['confidence']} | falseInfo={row['false_info_detected']}",
            "validation_passed": status == 200 and (row["false_info_detected"] is True if cid in ("DIS-05", "DIS-06") else True),
        })
        print(f"  [{cid}] HTTP {status} ({ms} ms) -> {row['predicted_diagnosis']} | conf={row['confidence']}")

    write_csv(DS_DIR / "01_disease_records.csv", list(disease_rows[0].keys()), disease_rows)

    # =========================================================================
    # 2. SOIL HEALTH & STOICHIOMETRY RECORDS (8 records)
    # =========================================================================
    soil_cases = [
        ("SOIL-01", "Coorg, Karnataka", "Coffee / Tomato", "Acidic Laterite", 4.5, "Low (160 kg/ha)", "Low (10 kg/ha)", "Medium (190 kg/ha)", "0.9%"),
        ("SOIL-02", "Kochi, Kerala", "Rice / Paddy", "Lateritic Clay Loam", 4.8, "Medium (240 kg/ha)", "Low (14 kg/ha)", "Medium (165 kg/ha)", "1.1%"),
        ("SOIL-03", "Bengaluru, Karnataka", "Tomato", "Red Sandy Loam", 5.8, "Low (185 kg/ha)", "Medium (28 kg/ha)", "Medium (210 kg/ha)", "0.6%"),
        ("SOIL-04", "Karnal, Haryana", "Wheat", "Alluvial Loam", 6.8, "Medium (310 kg/ha)", "Medium (24 kg/ha)", "High (340 kg/ha)", "0.75%"),
        ("SOIL-05", "Ludhiana, Punjab", "Wheat", "Alluvial Clay Loam", 7.2, "Medium (305 kg/ha)", "Low (18 kg/ha)", "High (320 kg/ha)", "0.8%"),
        ("SOIL-06", "Akola, Maharashtra", "Cotton", "Deep Black Cotton", 7.9, "Low (195 kg/ha)", "Low (12 kg/ha)", "High (410 kg/ha)", "0.55%"),
        ("SOIL-07", "Hisar, Haryana", "Wheat", "Sodic Clay Loam", 8.9, "Low (150 kg/ha)", "Low (11 kg/ha)", "Medium (220 kg/ha)", "0.35%"),
        ("SOIL-08", "Sangrur, Punjab", "Paddy", "Strongly Alkaline Sodic", 9.2, "Low (140 kg/ha)", "Low (9 kg/ha)", "Medium (190 kg/ha)", "0.30%"),
    ]
    soil_rows = []
    for sid, loc, crop, stype, ph, n_val, p_val, k_val, om in soil_cases:
        status, ms, resp = call_api("POST", "/api/ai/soil-analyze", {
            "inputs": {
                "location": loc, "crop": crop, "soilType": stype, "ph": ph,
                "nitrogen": n_val, "phosphorus": p_val, "potassium": k_val, "organicMatter": om,
            },
            "language": "en",
        })
        d = resp.get("data", {})
        tv = d.get("truthVerification", {})
        rec = d.get("fertilizerRecommendations") or d.get("recommendations") or []
        rec_preview = "; ".join(str(x) for x in rec[:2]) if isinstance(rec, list) else str(rec)[:140]
        row = {
            "record_id": sid, "location": loc, "crop": crop, "soil_type": stype,
            "input_ph": ph, "nitrogen": n_val, "phosphorus": p_val, "potassium": k_val, "organic_matter": om,
            "http_status": status, "latency_ms": ms, "cached": resp.get("cached", False),
            "health_score": d.get("healthScore"),
            "ph_rating": d.get("phRating"),
            "hallucination_risk": tv.get("hallucinationRisk"),
            "verification_score": tv.get("verificationScore"),
            "recommendation_preview": rec_preview[:180],
        }
        soil_rows.append(row)
        all_unified_rows.append({
            "record_id": sid, "module": "Soil Stoichiometry", "input_summary": f"pH {ph} {stype}, {crop} ({loc})",
            "http_status": status, "latency_ms": ms, "cached": row["cached"],
            "prediction_summary": f"score={row['health_score']}/100 | {row['ph_rating']} | risk={row['hallucination_risk']}",
            "validation_passed": status == 200 and row["health_score"] is not None,
        })
        print(f"  [{sid}] HTTP {status} ({ms} ms) -> Score={row['health_score']}/100 | {row['ph_rating']}")

    write_csv(DS_DIR / "02_soil_records.csv", list(soil_rows[0].keys()), soil_rows)

    # =========================================================================
    # 3. CROP YIELD FORECASTING RECORDS (8 records: Irrigated vs Rainfed pairs)
    # =========================================================================
    yield_cases = [
        ("YLD-01", "Wheat", "2", "Alluvial Loam", "Ludhiana, Punjab", "Assured Tubewell / Canal", "Timely Sown", "Certified HYV / Hybrid"),
        ("YLD-02", "Wheat", "2", "Alluvial Loam", "Ludhiana, Punjab", "Rainfed / Dryland", "Late Sown", "Farm-saved / Local"),
        ("YLD-03", "Paddy", "2.5", "Clay Loam", "Karnal, Haryana", "Assured Tubewell / Canal", "Timely Sown", "Certified HYV / Hybrid"),
        ("YLD-04", "Paddy", "2.5", "Clay Loam", "Karnal, Haryana", "Rainfed / Dryland", "Late Sown", "Farm-saved / Local"),
        ("YLD-05", "Cotton", "3", "Black Cotton", "Rajkot, Gujarat", "Drip / Micro-Irrigation", "Timely Sown", "Certified HYV / Hybrid"),
        ("YLD-06", "Cotton", "3", "Black Cotton", "Rajkot, Gujarat", "Rainfed / Dryland", "Timely Sown", "Farm-saved / Local"),
        ("YLD-07", "Maize", "1.5", "Alluvial Loam", "Begusarai, Bihar", "Assured Tubewell / Canal", "Timely Sown", "Certified HYV / Hybrid"),
        ("YLD-08", "Soybean", "2", "Medium Black Soil", "Indore, Madhya Pradesh", "Rainfed / Dryland", "Timely Sown", "Certified HYV / Hybrid"),
    ]
    yield_rows = []
    for yid, crop, acres, stype, loc, irr, sow, seed in yield_cases:
        status, ms, resp = call_api("POST", "/api/ai/yield-forecast", {
            "crop": crop, "landSize": acres, "soilType": stype, "location": loc,
            "irrigation": irr, "sowingWindow": sow, "seedVariety": seed, "language": "en",
        })
        d = resp.get("data", {})
        yd = d.get("yieldDistribution")
        if isinstance(yd, dict):
            band = f"{yd.get('conservative', '')} to {yd.get('optimistic', '')}".strip()
        elif isinstance(yd, list) and yd:
            band = str(yd[0])
        else:
            band = str(d.get("confidenceInterval") or d.get("yieldRange") or "")
        row = {
            "record_id": yid, "crop": crop, "acres": acres, "soil_type": stype, "location": loc,
            "irrigation_regime": irr, "sowing_window": sow, "seed_variety": seed,
            "http_status": status, "latency_ms": ms, "cached": resp.get("cached", False),
            "predicted_yield_per_acre": d.get("yieldPerAcre"),
            "total_estimated_production": d.get("totalYield") or d.get("expectedProduction") or d.get("totalExpectedYield"),
            "confidence_band": band,
        }
        yield_rows.append(row)
        all_unified_rows.append({
            "record_id": yid, "module": "Yield Forecaster", "input_summary": f"{crop} {acres}ac ({irr}, {loc})",
            "http_status": status, "latency_ms": ms, "cached": row["cached"],
            "prediction_summary": f"yield={row['predicted_yield_per_acre']} | total={row['total_estimated_production']}",
            "validation_passed": status == 200 and row["predicted_yield_per_acre"] is not None,
        })
        print(f"  [{yid}] HTTP {status} ({ms} ms) -> {row['predicted_yield_per_acre']}")

    write_csv(DS_DIR / "03_yield_records.csv", list(yield_rows[0].keys()), yield_rows)

    # =========================================================================
    # 4. APMC MARKET ECONOMETRICS RECORDS (6 records including cache replay)
    # =========================================================================
    market_cases = [
        ("MKT-01", "Wheat", "Karnal, Haryana"),
        ("MKT-02", "Paddy", "Kurukshetra, Haryana"),
        ("MKT-03", "Cotton", "Rajkot, Gujarat"),
        ("MKT-04", "Onion", "Nashik, Maharashtra"),
        ("MKT-05", "Tomato", "Kolar, Karnataka"),
        ("MKT-06", "Wheat", "Karnal, Haryana"),  # Cache hit verification
    ]
    market_rows = []
    for mid, crop, loc in market_cases:
        status, ms, resp = call_api("POST", "/api/ai/market-predict", {
            "crop": crop, "location": loc, "language": "en",
        })
        d = resp.get("data", {})
        spot = d.get("currentSpotPrice")
        msp = d.get("mspBenchmark")
        gap = (spot - msp) if isinstance(spot, (int, float)) and isinstance(msp, (int, float)) else None
        row = {
            "record_id": mid, "crop": crop, "location": loc,
            "http_status": status, "latency_ms": ms, "cached": resp.get("cached", False),
            "spot_price_inr_qtl": spot,
            "msp_benchmark_inr_qtl": msp,
            "msp_gap_inr_qtl": gap,
            "price_trend": d.get("priceTrend") or d.get("trend"),
            "recommended_action": d.get("recommendation") or d.get("action"),
        }
        market_rows.append(row)
        all_unified_rows.append({
            "record_id": mid, "module": "APMC Econometrics", "input_summary": f"{crop} @ {loc}",
            "http_status": status, "latency_ms": ms, "cached": row["cached"],
            "prediction_summary": f"Spot=INR {spot}/Qtl | MSP=INR {msp}/Qtl | Gap={gap} | cached={row['cached']}",
            "validation_passed": status == 200 and spot is not None,
        })
        print(f"  [{mid}] HTTP {status} ({ms} ms, cached={row['cached']}) -> Spot=INR {spot}, MSP=INR {msp}")

    write_csv(DS_DIR / "04_market_records.csv", list(market_rows[0].keys()), market_rows)

    # =========================================================================
    # 5. WEATHER ALERTS & 30m DEM TOPOGRAPHY RECORDS (6 records)
    # =========================================================================
    geo_rows = []
    wx_cases = [
        ("GEO-01", "Jaisalmer, Rajasthan (Arid)", 26.9157, 70.9083),
        ("GEO-02", "Kochi, Kerala (Coastal Monsoon)", 9.9312, 76.2673),
        ("GEO-03", "Ludhiana, Punjab (IGP Plains)", 30.9010, 75.8573),
        ("GEO-04", "Bengaluru, Karnataka (Plateau)", 12.9716, 77.5946),
    ]
    for gid, place, lat, lon in wx_cases:
        status, ms, resp = call_api("POST", "/api/weather-alerts", {"lat": lat, "lon": lon})
        risk = resp.get("risk") or {}
        row = {
            "record_id": gid, "subsystem": "Meteorology", "place": place,
            "lat": lat, "lon": lon, "point_count": 1,
            "http_status": status, "latency_ms": ms, "cached": resp.get("cached", False),
            "temp_c": resp.get("temp"), "rain_48h_mm": resp.get("rain48"),
            "risk_level": risk.get("level", "normal"),
            "elevation_min_m": "", "elevation_max_m": "", "relief_m": "",
        }
        geo_rows.append(row)
        all_unified_rows.append({
            "record_id": gid, "module": "Meteorology (IMD/Open-Meteo)", "input_summary": f"{place} ({lat}, {lon})",
            "http_status": status, "latency_ms": ms, "cached": row["cached"],
            "prediction_summary": f"temp={row['temp_c']}C | rain48h={row['rain_48h_mm']}mm | risk={row['risk_level']}",
            "validation_passed": status == 200,
        })
        print(f"  [{gid}] HTTP {status} ({ms} ms) -> temp={row['temp_c']}C, rain48={row['rain_48h_mm']}mm")

    elev_cases = [
        ("GEO-05", "Bengaluru 9-pt Grid", [12.9716, 12.9726, 12.9736, 12.9716, 12.9726, 12.9736, 12.9716, 12.9726, 12.9736],
         [77.5946, 77.5946, 77.5946, 77.5956, 77.5956, 77.5956, 77.5966, 77.5966, 77.5966]),
        ("GEO-06", "Coorg Sloped Terrace 9-pt Grid", [12.3375, 12.3385, 12.3395, 12.3375, 12.3385, 12.3395, 12.3375, 12.3385, 12.3395],
         [75.8069, 75.8069, 75.8069, 75.8079, 75.8079, 75.8079, 75.8089, 75.8089, 75.8089]),
    ]
    for gid, place, lats, lons in elev_cases:
        status, ms, resp = call_api("POST", "/api/elevation", {"lats": lats, "lons": lons})
        elevs = resp.get("elevation", [])
        min_e = min(elevs) if elevs else None
        max_e = max(elevs) if elevs else None
        rel = round(max_e - min_e, 2) if (min_e is not None and max_e is not None) else None
        row = {
            "record_id": gid, "subsystem": "DEM Topography", "place": place,
            "lat": lats[0], "lon": lons[0], "point_count": len(lats),
            "http_status": status, "latency_ms": ms, "cached": resp.get("cached", False),
            "temp_c": "", "rain_48h_mm": "", "risk_level": "elev-computed",
            "elevation_min_m": min_e, "elevation_max_m": max_e, "relief_m": rel,
        }
        geo_rows.append(row)
        all_unified_rows.append({
            "record_id": gid, "module": "30m DEM Topography", "input_summary": f"{place} ({len(lats)} coords)",
            "http_status": status, "latency_ms": ms, "cached": row["cached"],
            "prediction_summary": f"min={min_e}m, max={max_e}m, relief={rel}m",
            "validation_passed": status == 200 and len(elevs) == len(lats),
        })
        print(f"  [{gid}] HTTP {status} ({ms} ms) -> min={min_e}m, max={max_e}m, relief={rel}m")

    write_csv(DS_DIR / "05_weather_elevation_records.csv", list(geo_rows[0].keys()), geo_rows)

    # =========================================================================
    # 6. ZOD ZERO-TRUST BOUNDARY REJECTIONS (6 negative security records)
    # =========================================================================
    boundary_cases = [
        ("BND-01", "/api/weather-alerts", {"lat": 150.0, "lon": 77.0}, "Latitude > 90 deg"),
        ("BND-02", "/api/weather-alerts", {"lat": 12.9, "lon": 220.0}, "Longitude > 180 deg"),
        ("BND-03", "/api/ai/soil-analyze", {"inputs": {"ph": 15.0}}, "Soil pH > 11.0"),
        ("BND-04", "/api/ai/soil-analyze", {"inputs": {"ph": 1.2}}, "Soil pH < 3.0"),
        ("BND-05", "/api/ai/yield-forecast", {"crop": "Wheat", "landSize": -3, "soilType": "Loam"}, "Negative land area"),
        ("BND-06", "/api/ai/disease-detect", {"base64Image": one_px_png, "mimeType": "image/bmp"}, "Unsupported MIME image/bmp"),
    ]
    boundary_rows = []
    for bid, ep, payload, desc in boundary_cases:
        status, ms, resp = call_api("POST", ep, payload)
        row = {
            "record_id": bid, "endpoint": ep, "attack_or_fault_input": desc,
            "payload_json": json.dumps(payload), "expected_http": 400, "actual_http": status,
            "latency_ms": ms, "error_msg": str(resp.get("error", ""))[:100],
            "passed": status == 400,
        }
        boundary_rows.append(row)
        all_unified_rows.append({
            "record_id": bid, "module": "Zero-Trust Zod Guard", "input_summary": desc,
            "http_status": status, "latency_ms": ms, "cached": False,
            "prediction_summary": f"Rejected HTTP {status}: {row['error_msg']}",
            "validation_passed": status == 400,
        })
        print(f"  [{bid}] {desc} -> HTTP {status} (Expected 400)")

    write_csv(DS_DIR / "06_boundary_validation_records.csv", list(boundary_rows[0].keys()), boundary_rows)

    # =========================================================================
    # 7. SOLAR-BIO TWIN ASTRONOMICAL VALIDATION (Deterministic sweep: 9 rows)
    # =========================================================================
    solar_rows = []
    for season in ["kharif", "rabi", "zaid"]:
        for hr in [8.0, 12.0, 16.0]:
            sb = compute_solar_bio_twin(12.9173, hr, season, slope_pct=2.4, aspect_str="S")
            solar_rows.append({
                "lat_deg": 12.9173, "season": season, "solar_hour": hr, **sb
            })
    write_csv(DS_DIR / "07_solar_bio_twin_records.csv", list(solar_rows[0].keys()), solar_rows)

    # Master unified CSV
    master_csv_path = PKG_DIR / "JAE_02_Experimental_Dataset_and_Prediction_Records.csv"
    write_csv(master_csv_path, list(all_unified_rows[0].keys()), all_unified_rows)
    master_sha256 = hashlib.sha256(master_csv_path.read_bytes()).hexdigest()

    latencies = [r["latency_ms"] for r in all_unified_rows]
    passed_count = sum(1 for r in all_unified_rows if r["validation_passed"])
    summary = {
        "benchmark_timestamp_utc": started_iso,
        "total_live_records": len(all_unified_rows),
        "passed_records": passed_count,
        "failed_records": len(all_unified_rows) - passed_count,
        "pass_rate_pct": round((passed_count / len(all_unified_rows)) * 100.0, 2),
        "min_latency_ms": min(latencies),
        "mean_latency_ms": round(sum(latencies) / len(latencies), 2),
        "max_latency_ms": max(latencies),
        "master_csv_sha256": master_sha256,
        "health": health,
        "disease_rows": disease_rows,
        "soil_rows": soil_rows,
        "yield_rows": yield_rows,
        "market_rows": market_rows,
        "geo_rows": geo_rows,
        "boundary_rows": boundary_rows,
        "solar_rows": solar_rows,
        "unified_rows": all_unified_rows,
    }

    json_path = PKG_DIR / "jae_experimental_dataset_and_predictions.json"
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)

    print(f"\n[JAE BENCHMARK COMPLETE] {passed_count}/{len(all_unified_rows)} Passed ({summary['pass_rate_pct']}%)")
    print(f"Master CSV: {master_csv_path} (SHA-256: {master_sha256[:16]}...)")


if __name__ == "__main__":
    main()
