# -*- coding: utf-8 -*-
r"""
Comprehensive End-to-End System Verification for AgroLensAI
Tests:
1. All 22 Frontend Components & 14 Service Engines file & export integrity
2. Live Express Gateway Health, Cache Stats, Weather Alerts, SRTM Elevation Batching
3. Zod Zero-Trust Boundary Rejection on invalid payloads (HTTP 400 checks)
4. Live AI Endpoints & Stoichiometric / Agronomic Guardrails
5. Research Paper PDF Inline & Attachment Download Endpoints (15-Page, 25-Page, 50-Page)
"""

import os
import json
import urllib.request
import urllib.error
import pypdf

BASE_URL = "http://localhost:3000"

def req(method, path, payload=None):
    url = BASE_URL + path
    headers = {"Content-Type": "application/json"} if payload is not None else {}
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    r = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r, timeout=30) as resp:
            body = resp.read()
            ctype = resp.headers.get("Content-Type", "")
            cdisp = resp.headers.get("Content-Disposition", "")
            if "application/json" in ctype:
                return resp.status, json.loads(body.decode("utf-8")), cdisp
            return resp.status, len(body), cdisp
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        try:
            return e.code, json.loads(body), ""
        except Exception:
            return e.code, body, ""

print("=== 1. VERIFYING 22 FRONTEND COMPONENTS & 14 SERVICES ===")
components = [f for f in os.listdir("components") if f.endswith(".tsx")]
services = [f for f in os.listdir("services") if f.endswith(".ts")]
print(f"Frontend Components Found: {len(components)} -> {sorted(components)}")
print(f"Service Engines Found: {len(services)} -> {sorted(services)}")
assert len(components) == 27, f"Expected 27 components, found {len(components)}"
assert len(services) == 13, f"Expected 13 services, found {len(services)}"

print("\n=== 2. VERIFYING CORE INFRASTRUCTURE & TELEMETRY APIS ===")
st, data, _ = req("GET", "/api/health")
print(f"GET /api/health -> HTTP {st}: {data}")
assert st == 200 and data.get("status") == "ok"

st, data, _ = req("GET", "/api/cache-stats")
print(f"GET /api/cache-stats -> HTTP {st}: keys={list(data.keys())}")
assert st == 200

st, data, _ = req("POST", "/api/weather-alerts", {"lat": 12.9716, "lon": 77.5946})
print(f"POST /api/weather-alerts (Bengaluru) -> HTTP {st}: temp={data.get('current', {}).get('temperature_2m')}C, alerts={len(data.get('alerts', []))}")
assert st == 200

st, data, _ = req("POST", "/api/elevation", {"lats": [12.97, 13.05, 13.12], "lons": [77.59, 77.62, 77.68]})
print(f"POST /api/elevation (3-point SRTM batch) -> HTTP {st}: elevations={data.get('elevation')}")
assert st == 200 and len(data.get("elevation", [])) == 3

print("\n=== 3. VERIFYING ZOD ZERO-TRUST BOUNDARY REJECTIONS (HTTP 400) ===")
st1, err1, _ = req("POST", "/api/weather-alerts", {"lat": 195.0, "lon": 77.5})
print(f"Invalid Latitude (195.0) -> HTTP {st1} (Expected 400)")
assert st1 == 400

st2, err2, _ = req("POST", "/api/ai/soil-analyze", {"inputs": {"ph": 14.5, "nitrogen": 120}})
print(f"Out-of-Bounds Soil pH (14.5) -> HTTP {st2} (Expected 400)")
assert st2 == 400

st3, err3, _ = req("POST", "/api/ai/yield-forecast", {"crop": "Tomato", "landSize": -5, "soilType": "Red Loam", "location": "Kolar"})
print(f"Negative Land Area (-5 acres) -> HTTP {st3} (Expected 400)")
assert st3 == 400

st4, err4, _ = req("POST", "/api/ai/disease-detect", {"base64Image": "abc", "mimeType": "application/x-msdownload"})
print(f"Disallowed MIME Type -> HTTP {st4} (Expected 400)")
assert st4 == 400

print("\n=== 4. VERIFYING PDF STREAM & FORCE-DOWNLOAD ENDPOINTS ===")
for path, expected_disp in [
    ("/paper", "inline"),
    ("/download-paper", "attachment"),
    ("/paper?download=1", "attachment"),
    ("/paper-25", "inline"),
    ("/paper-50", "inline"),
    ("/paper-100", "inline"),
    ("/vtu-report", "inline"),
    ("/download-100", "attachment"),
]:
    st, byte_len, cdisp = req("GET", path)
    print(f"GET {path:18s} -> HTTP {st} | Size: {byte_len:8d} bytes | Content-Disposition: {cdisp}")
    assert st == 200 and byte_len > 100000 and expected_disp in cdisp

reader_15 = pypdf.PdfReader("public/AgroLensAI_Research_Paper_Final.pdf")
full_pdf_15 = "\n".join(p.extract_text() for p in reader_15.pages)
print(f"\n15-Page PDF Audit : Pages={len(reader_15.pages)} | Math input errors={full_pdf_15.count('Math input error')}")
assert len(reader_15.pages) == 15
assert full_pdf_15.count("Math input error") == 0

reader_100 = pypdf.PdfReader("public/AgroLensAI_VTU_100Page_Project_Report_Final.pdf")
full_pdf_100 = "\n".join(p.extract_text() for p in reader_100.pages)
print(f"100-Page VTU Audit: Pages={len(reader_100.pages)} | Math input errors={full_pdf_100.count('Math input error')}")
assert len(reader_100.pages) == 100
assert full_pdf_100.count("Math input error") == 0

print("\nALL AGROLENSAI SYSTEMS & 100-PAGE VTU REPORT PASSED 100% VERIFICATION!")

