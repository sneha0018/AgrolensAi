import { z } from "zod";

/** Validation schema for GPS weather alerts endpoint */
export const WeatherAlertSchema = z.object({
  lat: z.number().min(-90, "Latitude must be between -90 and 90").max(90, "Latitude must be between -90 and 90"),
  lon: z.number().min(-180, "Longitude must be between -180 and 180").max(180, "Longitude must be between -180 and 180"),
});

/** Validation schema for plant disease analysis */
export const DiseaseDetectSchema = z.object({
  base64Image: z.string().min(50, "Valid base64 image data is required"),
  mimeType: z.string().regex(/^image\/(jpeg|png|webp|gif)$/i, "Supported mime types: image/jpeg, image/png, image/webp"),
  userDescription: z.string().max(1000).optional(),
  language: z.string().default("en"),
  crop: z.string().max(100).optional(),
  location: z.string().max(100).optional(),
});

const OptionalNumericString = z
  .union([z.string().max(100), z.number().nonnegative()])
  .transform((v) => String(v))
  .optional();

const PositiveLandSizeSchema = z
  .union([z.string(), z.number()])
  .transform((v) => String(v).trim())
  .refine((v) => /^([0-9]*[.])?[0-9]+$/.test(v) && Number(v) > 0, {
    message: "Land size must be a positive number greater than 0",
  });

/** Validation schema for soil sample analysis */
export const SoilAnalyzeSchema = z.object({
  base64Image: z.string().optional(),
  mimeType: z.string().optional(),
  inputs: z.object({
    ph: z.coerce.number().min(3.0, "Soil pH below 3.0 is outside cultivable bounds").max(11.0, "Soil pH above 11.0 is outside cultivable bounds").optional(),
    nitrogen: OptionalNumericString,
    phosphorus: OptionalNumericString,
    potassium: OptionalNumericString,
    organicMatter: OptionalNumericString,
    soilType: z.string().max(100).optional(),
    location: z.string().max(100).optional(),
    crop: z.string().max(100).optional(),
  }).optional(),
  language: z.string().default("en"),
});

/** Validation schema for yield forecast */
export const YieldForecastSchema = z.object({
  crop: z.string().min(1, "Crop name is required").max(100),
  landSize: PositiveLandSizeSchema,
  soilType: z.string().min(1, "Soil type is required").max(100),
  location: z.string().max(100).default(""),
  language: z.string().default("en"),
  irrigation: z.string().max(100).optional(),
  sowingWindow: z.string().max(100).optional(),
  seedVariety: z.string().max(100).optional(),
});

/** Validation schema for market price trends */
export const MarketPredictSchema = z.object({
  crop: z.string().min(1, "Crop name is required").max(100),
  location: z.string().max(100).default(""),
  language: z.string().default("en"),
});

/** Validation schema for cost estimation */
export const CostEstimateSchema = z.object({
  crop: z.string().min(1, "Crop name is required").max(100),
  landSize: PositiveLandSizeSchema,
  location: z.string().max(100).default(""),
  language: z.string().default("en"),
});

/** Validation schema for dashboard insights */
export const DashboardInsightsSchema = z.object({
  location: z.string().default("Punjab, India"),
  language: z.string().default("en"),
  extraCrops: z.array(z.string()).default([]),
  weatherFacts: z.string().optional(),
});

/** Validation schema for semantic agronomy FAQ */
export const SemanticFaqSchema = z.object({
  question: z.string().min(3, "Question must be at least 3 characters"),
  context: z.string().default("AgroLens AI Platform & Precision Agronomy"),
  language: z.string().default("en"),
});

/** Validation schema for daily farming tips */
export const FarmingTipsSchema = z.object({
  location: z.string().default(""),
  season: z.string().optional(),
  language: z.string().default("en"),
});
