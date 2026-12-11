# -*- coding: utf-8 -*-
"""
Captures clean, real 1280x860 PNG implementation screenshots showing BOTH inputs and
rendered prediction outputs across all core modules of AgroLensAI (http://localhost:3000).
"""

import json
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_URL = "http://localhost:3000"
SHOT_DIR = Path(r"C:\Users\suraj\Downloads\AGRO MAJOR POREJCT\agrolensai new\paper_generation\jae_india_package\screenshots")
UPLOAD_IMG = Path(r"C:\Users\suraj\Downloads\AGRO MAJOR POREJCT\agrolensai new\paper_generation\jae_india_package\fixtures\diseased_tomato_blight.png")
EVIDENCE_GLOBE = Path(r"C:\Users\suraj\.gemini\antigravity\brain\8f54f96f-a7f1-40a7-acd5-02064d08c653\browser_evidence\103dbe2c-4616-45f4-8d99-c2a4e3c86a73\final_step_21.png")
EVIDENCE_SOLAR = Path(r"C:\Users\suraj\.gemini\antigravity\brain\8f54f96f-a7f1-40a7-acd5-02064d08c653\browser_evidence\bd451726-c9aa-4392-bd30-9a1517b18b23\final_step_18.png")

SHOT_DIR.mkdir(parents=True, exist_ok=True)


def click_nav(page, label: str):
    btn = page.locator("aside button, nav button").filter(has_text=label).first
    btn.click(timeout=8000)
    page.wait_for_timeout(1200)


def main():
    console_errors = []
    page_errors = []
    failed_requests = []
    captured = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": 1280, "height": 860},
            geolocation={"latitude": 12.9173, "longitude": 77.5531},
            permissions=["geolocation"],
        )
        page = context.new_page()

        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.on("response", lambda r: failed_requests.append(f"{r.status} {r.url}") if r.status >= 400 and "localhost:3000" in r.url else None)

        # 1. Dashboard (wait until weather loads past Reading GPS)
        page.goto(BASE_URL, wait_until="domcontentloaded", timeout=25000)
        page.get_by_text("Namaste").first.wait_for(timeout=15000)
        try:
            page.locator("text=Reading GPS...").wait_for(state="detached", timeout=8000)
        except Exception:
            pass
        page.wait_for_timeout(1500)
        page.screenshot(path=str(SHOT_DIR / "fig_s1_dashboard.png"))
        captured.append(("fig_s1_dashboard.png", "Fig. S1: Executive Dashboard, Live GPS Weather & 10-Crop APMC Mandi Ticker"))

        # 2. Disease Scanner (wait until analysis spinner clears and scroll to result card)
        click_nav(page, "Disease Scanner")
        try:
            page.locator("select").first.select_option("Tomato")
            if UPLOAD_IMG.exists():
                page.locator('input[type="file"]').first.set_input_files(str(UPLOAD_IMG))
                page.wait_for_timeout(600)
                page.locator("button").filter(has_text="Diagnose Specimen").first.click()
                try:
                    page.locator("text=Running ICAR Pathology").wait_for(state="detached", timeout=15000)
                except Exception:
                    pass
                page.wait_for_timeout(1000)
                page.evaluate("window.scrollBy(0, 320)")
                page.wait_for_timeout(400)
        except Exception as e:
            print("Disease warn:", e)
        page.screenshot(path=str(SHOT_DIR / "fig_s2_disease_scanner.png"))
        captured.append(("fig_s2_disease_scanner.png", "Fig. S2: Clinical Disease Scanner Output & Non-Agricultural Subject Verification Shield"))

        # 3. Soil Analysis (scrolled to Soil Health Score & Lime/Gypsum recommendation)
        click_nav(page, "Soil Analysis")
        try:
            page.locator("button").filter(has_text="Analyze Soil").first.click()
            try:
                page.locator("text=SOIL HEALTH INDEX").first.wait_for(timeout=10000)
            except Exception:
                pass
            page.wait_for_timeout(800)
            page.evaluate("window.scrollBy(0, 420)")
            page.wait_for_timeout(400)
        except Exception as e:
            print("Soil warn:", e)
        page.screenshot(path=str(SHOT_DIR / "fig_s3_soil_analysis.png"))
        captured.append(("fig_s3_soil_analysis.png", "Fig. S3: ICAR Soil Health Card (SHC) Stoichiometry & Nutrition Prescription Output"))

        # 4. Agro Radar (Top Doppler Radar + Scrolled Category Cards)
        click_nav(page, "Agro Radar")
        try:
            page.locator("text=AGRO RADAR RISK POSTURE").first.wait_for(timeout=12000)
        except Exception:
            pass
        page.wait_for_timeout(1200)
        page.screenshot(path=str(SHOT_DIR / "fig_s4_agro_radar.png"))
        captured.append(("fig_s4_agro_radar.png", "Fig. S4: Agro Radar 360-Degree IMD Weather, ICAR Disease, Pest Surge & Field Ops Console"))

        # 5. Yield Forecaster (Run analysis and show yield prediction cards)
        click_nav(page, "Yield Forecast")
        try:
            page.locator("button").filter(has_text="Run Precision ICAR Yield Analysis").first.click()
            page.wait_for_timeout(5500)
            page.evaluate("window.scrollBy(0, 380)")
            page.wait_for_timeout(400)
        except Exception as e:
            print("Yield warn:", e)
        page.screenshot(path=str(SHOT_DIR / "fig_s5_yield_forecaster.png"))
        captured.append(("fig_s5_yield_forecaster.png", "Fig. S5: Multi-Factor ICAR Yield Forecaster & Irrigated vs Rainfed Margin Output"))

        # 6. Field GIS Map
        click_nav(page, "Field GIS Map")
        page.wait_for_timeout(2000)
        page.screenshot(path=str(SHOT_DIR / "fig_s6_field_gis_map.png"))
        captured.append(("fig_s6_field_gis_map.png", "Fig. S6: Field GIS Mapper, Cadastral Plot Scouting & NDVI Zones"))

        # 7. Market Prices (Generate forecast and show spot vs MSP chart/advisory)
        click_nav(page, "Market Prices")
        try:
            page.locator("button").filter(has_text="Generate Mandi Intelligence").first.click()
            page.wait_for_timeout(4500)
            page.evaluate("window.scrollBy(0, 320)")
            page.wait_for_timeout(400)
        except Exception as e:
            print("Market warn:", e)
        page.screenshot(path=str(SHOT_DIR / "fig_s7_market_apmc.png"))
        captured.append(("fig_s7_market_apmc.png", "Fig. S7: APMC Mandi Market Intelligence, MSP Spread & e-NWR Storage Advisory"))

        browser.close()

    # Copy high-res WebGL 3D Agri Earth globe & Solar-Bio Twin verified screenshots
    if EVIDENCE_GLOBE.exists():
        shutil.copy2(EVIDENCE_GLOBE, SHOT_DIR / "fig_s8_3d_agri_earth_globe.png")
        captured.append(("fig_s8_3d_agri_earth_globe.png", "Fig. S8: 3D Agri Earth WebGL Satellite Globe with Live GPS Field Pin"))
    if EVIDENCE_SOLAR.exists():
        shutil.copy2(EVIDENCE_SOLAR, SHOT_DIR / "fig_s9_3d_solar_bio_twin.png")
        captured.append(("fig_s9_3d_solar_bio_twin.png", "Fig. S9: World-First 3D Heliocentric Solar-Bio & Canopy Dew-Dryoff Twin + PDF Export"))

    audit = {
        "captured": captured,
        "console_errors": console_errors,
        "page_errors": page_errors,
        "same_origin_failed_requests": failed_requests,
    }
    with open(SHOT_DIR / "browser_audit.json", "w", encoding="utf-8") as f:
        json.dump(audit, f, indent=2)
    print(f"Captured {len(captured)} figures | PageErrors={len(page_errors)} | SameOrigin4xx5xx={len(failed_requests)}")


if __name__ == "__main__":
    main()
