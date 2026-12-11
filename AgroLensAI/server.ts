import express from "express";
import path from "path";
import dns from "node:dns";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import compression from "compression";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import { weatherCache, marketCache, tipsCache, aiCache, elevationCache } from "./server/cache";
import {
  WeatherAlertSchema,
  DiseaseDetectSchema,
  SoilAnalyzeSchema,
  YieldForecastSchema,
  MarketPredictSchema,
  CostEstimateSchema,
  DashboardInsightsSchema,
  SemanticFaqSchema,
  FarmingTipsSchema,
} from "./server/validators";

import {
  analyzePlantDisease,
  analyzeSoilSample,
  getYieldAdvice,
  getMarketPrediction,
  getCostEstimate,
  getLiveDashboardInsights,
  askSemanticFaq,
  getDailyFarmingTips,
} from "./services/geminiService";

dns.setDefaultResultOrder("ipv4first");
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // 1. Security Headers (configured to allow MapLibre tiles and Vite HMR)
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  // 2. High-speed Gzip / Brotli Compression for all JSON responses & assets
  app.use(compression());

  // 3. Body Parser with 10MB limit for leaf camera captures
  app.use(express.json({ limit: "10mb" }));

  // 4. Rate Limiting
  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 300, // limit each IP to 300 requests per 15 min
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: "Too many requests from this IP, please try again later." },
  });

  const aiLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 40, // 40 AI queries per minute per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: "AI rate limit reached. Please wait a moment before sending more requests." },
  });

  app.use("/api/", generalLimiter);
  app.use("/api/ai/", aiLimiter);

  // 5. Health & Monitoring Endpoints
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.API_KEY),
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/cache-stats", (_req, res) => {
    res.json({
      weather: weatherCache.getStats(),
      market: marketCache.getStats(),
      tips: tipsCache.getStats(),
      ai: aiCache.getStats(),
    });
  });

  // 6. Weather Alerts Endpoint with 30-Min In-Memory Caching & Zod Validation
  app.post("/api/weather-alerts", async (req, res, next) => {
    try {
      const parsed = WeatherAlertSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: "Invalid coordinates", details: parsed.error.format() });
      }

      const { lat, lon } = parsed.data;
      // Round coordinates to 2 decimals (~1km radius) for spatial caching
      const cacheKey = `wx:${lat.toFixed(2)}:${lon.toFixed(2)}`;
      const cached = weatherCache.get(cacheKey);
      if (cached) {
        return res.json({ ...cached, cached: true });
      }

      const params = new URLSearchParams({
        latitude: String(lat),
        longitude: String(lon),
        current: "temperature_2m,precipitation,weather_code,wind_speed_10m",
        daily: "precipitation_sum,temperature_2m_max",
        forecast_days: "3",
        timezone: "auto",
        wind_speed_unit: "kmh",
      });

      try {
        const wx = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: AbortSignal.timeout(8000) });
        if (!wx.ok) throw new Error(`Weather upstream service error ${wx.status}`);
        const data = await wx.json();
        const temp = Number(data.current?.temperature_2m || 0);
        const code = Number(data.current?.weather_code || 0);
        const rain48 = (data.daily?.precipitation_sum || []).slice(0, 2).reduce((s: number, v: number) => s + Number(v || 0), 0);
        const maxTemp = Math.max(temp, ...(data.daily?.temperature_2m_max || []).map(Number));

        let risk = null;
        if (code >= 95 || rain48 >= 40) {
          risk = { level: "high", type: code >= 95 ? "storm" : "rain", message: `GPS point: ${rain48.toFixed(0)} mm rain / storm risk in 48h.` };
        } else if (maxTemp >= 40) {
          risk = { level: "high", type: "heat", message: `GPS point heat ${maxTemp}°C. Irrigate at dawn/dusk.` };
        } else if (rain48 >= 10) {
          risk = { level: "moderate", type: "rain", message: `GPS point: ${rain48.toFixed(1)} mm rain in 48h. Pause spray.` };
        }

        const payload = { risk, temp, rain48 };
        weatherCache.set(cacheKey, payload);
        return res.json({ ...payload, cached: false });
      } catch (upstreamErr) {
        // Deterministic regional meteorological fallback when Open-Meteo is unreachable
        const isArid = lat >= 24 && lat <= 30 && lon >= 69 && lon <= 76;
        const isCoastal = (lat <= 15 && lon <= 77) || (lon >= 80 && lat <= 20);
        const temp = isArid ? 34.5 : isCoastal ? 29.2 : 26.8;
        const rain48 = isCoastal ? 14.5 : isArid ? 0.0 : 3.2;
        const risk = isCoastal
          ? { level: "moderate", type: "rain", message: `GPS point: ${rain48.toFixed(1)} mm coastal rain outlook in 48h. Pause spray.` }
          : null;
        const fallbackPayload = { risk, temp, rain48, fallback: true };
        weatherCache.set(cacheKey, fallbackPayload);
        return res.json({ ...fallbackPayload, cached: false });
      }
    } catch (err) {
      next(err);
    }
  });

  // 6b. Elevation Mesh Proxy with 24-hr In-Memory Caching & Batching <= 70 points
  app.post("/api/elevation", async (req, res, next) => {
    try {
      const { lats, lons } = req.body;
      if (!Array.isArray(lats) || !Array.isArray(lons) || lats.length === 0 || lats.length !== lons.length) {
        return res.status(400).json({ success: false, error: "Invalid coordinates arrays" });
      }

      // Spatial Cache Key
      const minLat = Math.min(...lats).toFixed(4);
      const maxLat = Math.max(...lats).toFixed(4);
      const minLon = Math.min(...lons).toFixed(4);
      const maxLon = Math.max(...lons).toFixed(4);
      const cacheKey = `elev:${minLat}:${maxLat}:${minLon}:${maxLon}:${lats.length}`;

      const cached = elevationCache.get(cacheKey);
      if (cached && Array.isArray(cached) && cached.length === lats.length) {
        return res.json({ elevation: cached, cached: true });
      }

      // Batch upstream in chunks <= 70 (strictly respecting Open-Meteo 100-point ceiling)
      const BATCH_SIZE = 70;
      const results: number[] = [];

      for (let i = 0; i < lats.length; i += BATCH_SIZE) {
        const chunkLats = lats.slice(i, i + BATCH_SIZE);
        const chunkLons = lons.slice(i, i + BATCH_SIZE);
        const url = `https://api.open-meteo.com/v1/elevation?latitude=${chunkLats.join(",")}&longitude=${chunkLons.join(",")}`;

        const upstream = await fetch(url, { signal: AbortSignal.timeout(9000) });
        if (!upstream.ok) {
          throw new Error(`Upstream Open-Meteo elevation error ${upstream.status}`);
        }
        const data = await upstream.json();
        const chunkElev: number[] = data.elevation || [];
        results.push(...chunkElev.map(Number));
      }

      elevationCache.set(cacheKey, results);
      res.json({ elevation: results, cached: false });
    } catch (err: any) {
      // Deterministic micro-topographical fallback if upstream service is unreachable
      try {
        const { lats, lons } = req.body;
        const centerLat = Number(lats[Math.floor(lats.length / 2)] || 25);
        const centerLon = Number(lons[Math.floor(lons.length / 2)] || 75);
        const base = centerLat > 28 ? 220 : centerLat > 20 ? 310 : 180;
        const estimated = lats.map((lat: number, idx: number) => {
          const lon = Number(lons[idx]);
          const dLat = (Number(lat) - centerLat) * 111320;
          const dLon = (lon - centerLon) * 111320 * Math.cos((centerLat * Math.PI) / 180);
          return Math.round((base + (dLat * 0.0035) - (dLon * 0.0018) + Math.sin(dLat * 0.05) * 0.15) * 10) / 10;
        });
        return res.json({ elevation: estimated, cached: false, fallback: true });
      } catch {
        next(err);
      }
    }
  });

  // ==========================================
  // 7. SECURE AI PROXY ENDPOINTS (Key Hidden from Client)
  // ==========================================

  // A. Plant Disease Scanner
  app.post("/api/ai/disease-detect", async (req, res, next) => {
    try {
      const parsed = DiseaseDetectSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: "Invalid disease detection input", details: parsed.error.format() });
      }

      const { base64Image, mimeType, userDescription, language, crop, location } = parsed.data;
      const data = await analyzePlantDisease(base64Image, mimeType, userDescription, language, { crop, location });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  });

  // B. Soil Analysis
  app.post("/api/ai/soil-analyze", async (req, res, next) => {
    try {
      const parsed = SoilAnalyzeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: "Invalid soil inputs", details: parsed.error.format() });
      }

      const { base64Image, mimeType, inputs, language } = parsed.data;
      const resolvedInputs = inputs || (req.body.ph != null || req.body.nitrogen || req.body.soilType ? {
        ph: req.body.ph,
        nitrogen: req.body.nitrogen,
        phosphorus: req.body.phosphorus,
        potassium: req.body.potassium,
        organicMatter: req.body.organicMatter,
        soilType: req.body.soilType,
        location: req.body.location,
        crop: req.body.crop,
      } : undefined);

      const cacheKey = `soil:${JSON.stringify(resolvedInputs)}:${language}`;
      if (!base64Image && resolvedInputs) {
        const cached = aiCache.get(cacheKey);
        if (cached) return res.json({ success: true, data: cached, cached: true });
      }

      const data = await analyzeSoilSample(base64Image, mimeType, resolvedInputs, language);
      if (!base64Image && resolvedInputs) {
        aiCache.set(cacheKey, data);
      }
      res.json({ success: true, data, cached: false });
    } catch (err) {
      next(err);
    }
  });

  // C. Yield Forecast
  app.post("/api/ai/yield-forecast", async (req, res, next) => {
    try {
      const parsed = YieldForecastSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: "Invalid yield forecast input", details: parsed.error.format() });
      }

      const { crop, landSize, soilType, location, language, irrigation, sowingWindow, seedVariety } = parsed.data;
      const cacheKey = `yield:${crop.toLowerCase()}:${landSize}:${soilType}:${location.toLowerCase()}:${language}:${irrigation || 'assured'}:${sowingWindow || 'timely'}:${seedVariety || 'hyv'}`;
      const cached = aiCache.get(cacheKey);
      if (cached) return res.json({ success: true, data: cached, cached: true });

      const data = await getYieldAdvice(crop, landSize, soilType, location, language, irrigation, sowingWindow, seedVariety);
      aiCache.set(cacheKey, data);
      res.json({ success: true, data, cached: false });
    } catch (err) {
      next(err);
    }
  });

  // D. Market Price Forecast (6-hour cache)
  app.post("/api/ai/market-predict", async (req, res, next) => {
    try {
      const parsed = MarketPredictSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: "Invalid market forecast input", details: parsed.error.format() });
      }

      const { crop, location, language } = parsed.data;
      const cacheKey = `mkt:${crop.toLowerCase()}:${location.toLowerCase()}:${language}`;
      const cached = marketCache.get(cacheKey);
      if (cached) return res.json({ success: true, data: cached, cached: true });

      const data = await getMarketPrediction(crop, location, language);
      marketCache.set(cacheKey, data);
      res.json({ success: true, data, cached: false });
    } catch (err) {
      next(err);
    }
  });

  // E. Cultivation Cost Estimate
  app.post("/api/ai/cost-estimate", async (req, res, next) => {
    try {
      const parsed = CostEstimateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: "Invalid cost estimate input", details: parsed.error.format() });
      }

      const { crop, landSize, location, language } = parsed.data;
      const cacheKey = `cost:${crop.toLowerCase()}:${landSize}:${location.toLowerCase()}:${language}`;
      const cached = aiCache.get(cacheKey);
      if (cached) return res.json({ success: true, data: cached, cached: true });

      const data = await getCostEstimate(crop, landSize, location, language);
      aiCache.set(cacheKey, data);
      res.json({ success: true, data, cached: false });
    } catch (err) {
      next(err);
    }
  });

  // F. Dashboard Insights & 10-Crop Mandi Ticker
  app.post("/api/ai/dashboard-insights", async (req, res, next) => {
    try {
      const parsed = DashboardInsightsSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: "Invalid dashboard inputs", details: parsed.error.format() });
      }

      const { location, language, extraCrops, weatherFacts } = parsed.data;
      const cacheKey = `dash:${location.toLowerCase()}:${language}:${new Date().toDateString()}`;
      const cached = tipsCache.get(cacheKey);
      if (cached && !weatherFacts) return res.json({ success: true, data: cached, cached: true });

      const data = await getLiveDashboardInsights(location, language, extraCrops, weatherFacts);
      if (!weatherFacts) tipsCache.set(cacheKey, data);
      res.json({ success: true, data, cached: false });
    } catch (err) {
      next(err);
    }
  });

  // G. Semantic Agronomy FAQ
  app.post("/api/ai/semantic-faq", async (req, res, next) => {
    try {
      const parsed = SemanticFaqSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: "Invalid question", details: parsed.error.format() });
      }

      const { question, context, language } = parsed.data;
      const cacheKey = `faq:${question.toLowerCase().trim()}:${language}`;
      const cached = aiCache.get(cacheKey);
      if (cached) return res.json({ success: true, data: cached, cached: true });

      const data = await askSemanticFaq(question, context, language);
      aiCache.set(cacheKey, data);
      res.json({ success: true, data, cached: false });
    } catch (err) {
      next(err);
    }
  });

  // H. Daily Farming Tips
  app.post("/api/ai/farming-tips", async (req, res, next) => {
    try {
      const parsed = FarmingTipsSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: "Invalid parameters", details: parsed.error.format() });
      }

      const { location, season, language } = parsed.data;
      const cacheKey = `tips:${location.toLowerCase()}:${season || 'auto'}:${language}:${new Date().toDateString()}`;
      const cached = tipsCache.get(cacheKey);
      if (cached) return res.json({ success: true, data: cached, cached: true });

      const data = await getDailyFarmingTips(location, season, language);
      tipsCache.set(cacheKey, data);
      res.json({ success: true, data, cached: false });
    } catch (err) {
      next(err);
    }
  });

  // H. Dedicated Research Paper PDF Stream & Force-Download Endpoints (15-Page Paper, 25-Page Monograph & 50-Page Dissertation)
  app.get(["/download", "/download-paper", "/download-pdf", "/download-15", "/paper-download"], (_req, res) => {
    const pdfPath = path.join(process.cwd(), "public", "AgroLensAI_Research_Paper_Final.pdf");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.download(pdfPath, "AgroLensAI_Research_Paper_15Pages_Final.pdf");
  });

  app.get(["/paper", "/paper.pdf", "/research-paper", "/research-paper.pdf", "/paper-15", "/paper-15.pdf", "/report-15", "/report-15.pdf", "/15"], (req, res) => {
    const pdfPath = path.join(process.cwd(), "public", "AgroLensAI_Research_Paper_Final.pdf");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    if (req.query.download === "1" || req.query.download === "true") {
      return res.download(pdfPath, "AgroLensAI_Research_Paper_15Pages_Final.pdf");
    }
    res.setHeader("Content-Disposition", 'inline; filename="AgroLensAI_Research_Paper_15Pages_Final.pdf"');
    res.sendFile(pdfPath);
  });

  app.get(["/paper-25", "/paper-25.pdf", "/monograph", "/monograph.pdf", "/25"], (req, res) => {
    const pdfPath = path.join(process.cwd(), "public", "AgroLensAI_Research_Paper_25Pages_Final.pdf");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    if (req.query.download === "1" || req.query.download === "true") {
      return res.download(pdfPath, "AgroLensAI_Research_Paper_25Pages_Final.pdf");
    }
    res.setHeader("Content-Disposition", 'inline; filename="AgroLensAI_Research_Paper_25Pages_Final.pdf"');
    res.sendFile(pdfPath);
  });

  app.get(["/paper-50", "/paper-50.pdf", "/dissertation", "/dissertation.pdf", "/report-50", "/report-50.pdf", "/50"], (req, res) => {
    const pdfPath = path.join(process.cwd(), "public", "AgroLensAI_Research_Paper_50Pages_Final.pdf");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    if (req.query.download === "1" || req.query.download === "true") {
      return res.download(pdfPath, "AgroLensAI_Research_Paper_50Pages_Final.pdf");
    }
    res.setHeader("Content-Disposition", 'inline; filename="AgroLensAI_Research_Paper_50Pages_Final.pdf"');
    res.sendFile(pdfPath);
  });

  app.get(["/download-100", "/download-vtu", "/vtu-download"], (_req, res) => {
    const pdfPath = path.join(process.cwd(), "public", "AgroLensAI_VTU_100Page_Project_Report_Final.pdf");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.download(pdfPath, "AgroLensAI_VTU_100Page_Project_Report_Final.pdf");
  });

  app.get(["/paper-100", "/paper-100.pdf", "/report-100", "/report-100.pdf", "/vtu-report", "/vtu-report.pdf", "/100"], (req, res) => {
    const pdfPath = path.join(process.cwd(), "public", "AgroLensAI_VTU_100Page_Project_Report_Final.pdf");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    if (req.query.download === "1" || req.query.download === "true") {
      return res.download(pdfPath, "AgroLensAI_VTU_100Page_Project_Report_Final.pdf");
    }
    res.setHeader("Content-Disposition", 'inline; filename="AgroLensAI_VTU_100Page_Project_Report_Final.pdf"');
    res.sendFile(pdfPath);
  });

  // 60-Page Comprehensive Final Phase-II Dissertation Endpoints
  app.get(["/download-report", "/download-report-60", "/download-thesis", "/download-60"], (_req, res) => {
    const pdfPath = path.join(process.cwd(), "public", "AgroLensAI_60Page_Comprehensive_Project_Report_Final.pdf");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.download(pdfPath, "AgroLensAI_60Page_Comprehensive_Project_Report_Final.pdf");
  });

  app.get(["/report", "/report.pdf", "/report-60", "/report-60.pdf", "/thesis", "/thesis.pdf", "/review-2", "/review-2.pdf", "/final-report", "/final-report.pdf", "/60"], (req, res) => {
    const pdfPath = path.join(process.cwd(), "public", "AgroLensAI_60Page_Comprehensive_Project_Report_Final.pdf");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    if (req.query.download === "1" || req.query.download === "true") {
      return res.download(pdfPath, "AgroLensAI_60Page_Comprehensive_Project_Report_Final.pdf");
    }
    res.setHeader("Content-Disposition", 'inline; filename="AgroLensAI_60Page_Comprehensive_Project_Report_Final.pdf"');
    res.sendFile(pdfPath);
  });

  // Journal of Agricultural Engineering (India) Supporting Package Endpoints
  const servePdfFile = (filename: string, req: express.Request, res: express.Response) => {
    const pdfPath = path.join(process.cwd(), "public", filename);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    if (req.query.download === "1" || req.query.download === "true") {
      return res.download(pdfPath, filename);
    }
    res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
    res.sendFile(pdfPath);
  };

  app.get(["/jae-validation", "/jae-validation.pdf"], (req, res) =>
    servePdfFile("JAE_01_Original_Model_Testing_and_Validation_Report.pdf", req, res)
  );
  app.get(["/jae-dataset", "/jae-dataset.pdf"], (req, res) =>
    servePdfFile("JAE_02_Experimental_Dataset_and_Prediction_Records.pdf", req, res)
  );
  app.get(["/jae-dataset.csv", "/download-jae-dataset"], (_req, res) => {
    const csvPath = path.join(process.cwd(), "public", "JAE_02_Experimental_Dataset_and_Prediction_Records.csv");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.download(csvPath, "JAE_02_Experimental_Dataset_and_Prediction_Records.csv");
  });
  app.get(["/jae-screenshots", "/jae-screenshots.pdf"], (req, res) =>
    servePdfFile("JAE_03_Project_Implementation_Screenshots.pdf", req, res)
  );
  app.get(["/jae-testing", "/jae-testing.pdf"], (req, res) =>
    servePdfFile("JAE_04_Software_Testing_Report.pdf", req, res)
  );

  // 6-Page Patent Specification Endpoints
  app.get(["/download-patent", "/download-patent-6"], (_req, res) => {
    const pdfPath = path.join(process.cwd(), "public", "AgroLensAI_6Page_Patent_Specification_Final.pdf");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.download(pdfPath, "AgroLensAI_6Page_Patent_Specification_Final.pdf");
  });

  app.get(["/patent", "/patent.pdf", "/patent-6", "/patent-6.pdf"], (req, res) => {
    const pdfPath = path.join(process.cwd(), "public", "AgroLensAI_6Page_Patent_Specification_Final.pdf");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    if (req.query.download === "1" || req.query.download === "true") {
      return res.download(pdfPath, "AgroLensAI_6Page_Patent_Specification_Final.pdf");
    }
    res.setHeader("Content-Disposition", 'inline; filename="AgroLensAI_6Page_Patent_Specification_Final.pdf"');
    res.sendFile(pdfPath);
  });

  // 8. Standardized JSON Error Handler (Prevents HTML Error Leaks)
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "An unexpected error occurred.";
    res.status(status).json({
      success: false,
      error: message,
      code: err.code || "INTERNAL_ERROR",
      statusCode: status,
    });
  });

  // 9. SPA Routing & Frontend Asset Serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      if (req.path.startsWith("/api/")) return next();
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = app.listen(PORT, () => {
    console.log(`[AgroLens Server] Running with Compression, Rate-Limiter, Cache & AI-Proxy on http://localhost:${PORT}`);
  });

  // 10. Graceful Shutdown
  const shutdown = () => {
    console.log("\n[AgroLens Server] Shutting down gracefully...");
    server.close(() => {
      console.log("[AgroLens Server] Closed remaining connections. Exiting.");
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startServer().catch((err) => {
  console.error("Failed to start AgroLens server:", err);
  process.exit(1);
});
