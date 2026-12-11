# -*- coding: utf-8 -*-
import sys
import json
import urllib.request
import urllib.error

# Ensure UTF-8 output on Windows console
sys.stdout.reconfigure(encoding="utf-8")

BASE_URL = "http://localhost:3000"

def post_json(path, payload):
    url = BASE_URL + path
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=35) as resp:
            body = resp.read().decode("utf-8")
            return resp.status, json.loads(body)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        try:
            return e.code, json.loads(body)
        except Exception:
            return e.code, body
    except Exception as e:
        return 500, {"error": str(e)}

def get_json(path):
    url = BASE_URL + path
    req = urllib.request.Request(url, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            body = resp.read().decode("utf-8")
            return resp.status, json.loads(body)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        try:
            return e.code, json.loads(body)
        except Exception:
            return e.code, body
    except Exception as e:
        return 500, {"error": str(e)}

print("=== 1. CORE HEALTH & CACHING APIS ===")
st, data = get_json("/api/health")
print(f"GET /api/health -> HTTP {st} | geminiConfigured={data.get('geminiConfigured')}")
assert st == 200

st, data = get_json("/api/cache-stats")
print(f"GET /api/cache-stats -> HTTP {st} | caches={list(data.keys())}")
assert st == 200

print("\n=== 2. WEATHER & SPATIAL ELEVATION APIS ===")
st, data = post_json("/api/weather-alerts", {"lat": 12.9716, "lon": 77.5946})
print(f"POST /api/weather-alerts -> HTTP {st} | temp={data.get('current', {}).get('temperature_2m')}°C")
assert st == 200

st, data = post_json("/api/elevation", {"lats": [12.97, 13.05], "lons": [77.59, 77.62]})
print(f"POST /api/elevation -> HTTP {st} | elevations={data.get('elevation')}")
assert st == 200

print("\n=== 3. AI PRECISION ENGINES ===")
# A. Market Predict
st, data = post_json("/api/ai/market-predict", {"crop": "Wheat", "location": "Karnal, Haryana", "language": "en"})
print(f"POST /api/ai/market-predict -> HTTP {st} | spot=₹{data.get('data', {}).get('currentSpotPrice')} | msp=₹{data.get('data', {}).get('mspBenchmark')}")
assert st == 200 and data.get("success") == True

# B. Yield Forecast
st, data = post_json("/api/ai/yield-forecast", {"crop": "Wheat", "landSize": 2, "soilType": "Alluvial", "location": "Karnal, Haryana"})
print(f"POST /api/ai/yield-forecast -> HTTP {st} | yield={data.get('data', {}).get('yieldPerAcre')}")
assert st == 200 and data.get("success") == True

# C. Cost Estimate
st, data = post_json("/api/ai/cost-estimate", {"crop": "Wheat", "landSize": 2, "location": "Karnal, Haryana"})
items = data.get('data', {}).get('items', [])
total_cost = sum(i.get('amount', 0) for i in items)
print(f"POST /api/ai/cost-estimate -> HTTP {st} | itemsCount={len(items)} | totalCost=₹{total_cost}")
assert st == 200 and data.get("success") == True

# D. Soil Analysis
st, data = post_json("/api/ai/soil-analyze", {"inputs": {"ph": 6.8, "nitrogen": "Medium", "soilType": "Alluvial"}, "language": "en"})
print(f"POST /api/ai/soil-analyze -> HTTP {st} | healthScore={data.get('data', {}).get('healthScore')}/100 | phRating={data.get('data', {}).get('phRating')}")
assert st == 200 and data.get("success") == True

# E. Farming Tips
st, data = post_json("/api/ai/farming-tips", {"location": "Bengaluru", "season": "Kharif", "language": "en"})
print(f"POST /api/ai/farming-tips -> HTTP {st} | headline={data.get('data', {}).get('headline')[:50]}...")
assert st == 200 and data.get("success") == True

# F. Semantic FAQ
st, data = post_json("/api/ai/semantic-faq", {"question": "How much urea should I apply for wheat crop?", "language": "en"})
print(f"POST /api/ai/semantic-faq -> HTTP {st} | answer={data.get('data', {}).get('answer')[:65]}...")
assert st == 200 and data.get("success") == True

# G. Dashboard Insights
st, data = post_json("/api/ai/dashboard-insights", {"location": "Bengaluru", "language": "en"})
ticker = data.get('data', {}).get('ticker', [])
print(f"POST /api/ai/dashboard-insights -> HTTP {st} | tickerCount={len(ticker)} | sample={ticker[0] if ticker else None}")
assert st == 200 and data.get("success") == True

# H. Plant Disease Detection
dummy_png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
st, data = post_json("/api/ai/disease-detect", {
    "base64Image": dummy_png,
    "mimeType": "image/png",
    "crop": "Tomato",
    "location": "Bengaluru"
})
print(f"POST /api/ai/disease-detect -> HTTP {st} | diagnosis={data.get('data', {}).get('diagnosis')[:55]}...")
assert st == 200 and data.get("success") == True

print("\n=== 4. ZOD ZERO-TRUST VALIDATION SECURITY BOUNDARIES ===")
st_bad_lat, _ = post_json("/api/weather-alerts", {"lat": 150.0, "lon": 77.0})
print(f"Latitude > 90 -> HTTP {st_bad_lat} (Expected 400)")
assert st_bad_lat == 400

st_bad_ph, _ = post_json("/api/ai/soil-analyze", {"inputs": {"ph": 15.0}})
print(f"Soil pH > 11.0 -> HTTP {st_bad_ph} (Expected 400)")
assert st_bad_ph == 400

st_bad_land, _ = post_json("/api/ai/yield-forecast", {"crop": "Wheat", "landSize": -3, "soilType": "Loam"})
print(f"Negative Land Area -> HTTP {st_bad_land} (Expected 400)")
assert st_bad_land == 400

print("\nALL BACKEND & AI SYSTEM VERIFICATIONS PASSED 100% PERFECTLY!")
