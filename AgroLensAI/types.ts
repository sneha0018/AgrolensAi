
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  DISEASE_DETECTION = 'DISEASE_DETECTION',
  SOIL_ANALYSIS = 'SOIL_ANALYSIS',
  YIELD_FORECAST = 'YIELD_FORECAST',
  MARKET_PRICES = 'MARKET_PRICES',
  COST_CALCULATOR = 'COST_CALCULATOR',
  COMMUNITY_HUB = 'COMMUNITY_HUB',
  EXPERT_CONSULTATION = 'EXPERT_CONSULTATION',
  IOT_DRONE = 'IOT_DRONE',
  GIS_MAPPER = 'GIS_MAPPER',
  GROWTH_SIMULATOR = 'GROWTH_SIMULATOR',
  GOV_SCHEMES = 'GOV_SCHEMES',
  AGRO_RADAR = 'AGRO_RADAR',
  VOICE_ASSISTANT = 'VOICE_ASSISTANT',
  FARMER_PROFILE = 'FARMER_PROFILE',
  IRRIGATION = 'IRRIGATION',
  EARTH_3D = 'EARTH_3D',
  SPRAY_WINDOW = 'SPRAY_WINDOW',
  HARVEST_CLOCK = 'HARVEST_CLOCK',
  STUBBLE_COMMAND = 'STUBBLE_COMMAND',
  CLAIM_KIT = 'CLAIM_KIT',
  MSP_GAP = 'MSP_GAP',
  SELL_STORE = 'SELL_STORE',
  KCC_PACK = 'KCC_PACK',
  POWER_SLOT = 'POWER_SLOT',
  HELP = 'HELP'
}

export interface SoilAnalysisResult {
  ph: number;
  nitrogen: string;
  phosphorus: string;
  potassium: string;
  organicMatter: string;
  soilType: string;
  healthScore: number;
  isSoilOrReport?: boolean;
  reportType?: 'lab_report' | 'field_soil_photo' | 'manual_data_only' | 'non_soil_image';
  phRating?: string;
  ec?: string;
  ecRating?: string;
  nitrogenRating?: string;
  phosphorusRating?: string;
  potassiumRating?: string;
  organicCarbonRating?: string;
  micronutrients?: {
    name: string;
    status: 'Deficient' | 'Sufficient' | 'Unknown';
    correctionDose?: string;
  }[];
  soilAmendments?: {
    amendment: string;
    quantityPerAcre: string;
    reason: string;
  }[];
  recommendations: string[];
  fertilizerPlan: {
    fertilizer: string;
    dosage: string;
    timing: string;
    splitStage?: string;
  }[];
  improvementSteps: string[];
  targetCropAdvisory?: string;
  localStandardsCompliance: string;
  caveat?: string;
  truthVerification?: {
    isAuthenticSoilOrReport: boolean;
    hallucinationRisk: 'ZERO' | 'LOW' | 'MODERATE' | 'HIGH';
    falseInformationDetected: boolean;
    verificationScore: number;
    integrityFlags: string[];
    chemistrySanityCheck: string;
    icarNormsCompliance: boolean;
  };
}

export interface DiseaseAnalysisResult {
  diagnosis: string;
  confidence: number;
  symptoms: string[];
  treatment: string[];
  preventativeMeasures: string[];
  isPlant?: boolean;
  isHealthy?: boolean;
  imageQuality?: string;
  cropGuess?: string;
  scientificName?: string;
  pathogenType?: string;
  affectedPart?: string;
  severity?: string;
  urgency?: string;
  isUncertain?: boolean;
  differentials?: string[];
  culturalControl?: string[];
  biologicalControl?: string[];
  chemicalControl?: {
    molecule: string;
    knapsackDose: string;
    acreDose: string;
    phiDays: number;
    cibrcSafetyStatus?: string;
  } | null;
  weatherFactor?: string;
  caveat?: string;
  truthVerification?: {
    isAuthenticPlant: boolean;
    hallucinationRisk: 'ZERO' | 'LOW' | 'MODERATE' | 'HIGH';
    falseInformationDetected: boolean;
    verificationScore: number;
    integrityFlags: string[];
    cibrcCompliance: boolean;
    pathologyCrossCheck: string;
    falsificationCriteria: string[];
    dosageSafetyCheck?: {
      status: 'SAFE' | 'WARNING' | 'DANGEROUS';
      note: string;
    };
  };
  isOfflineResult?: boolean;
  matchedKeywords?: string[];
  offlineMatchScore?: number;
  keywordFrequencies?: { word: string; count: number }[];
  keywordExplanation?: string;
  alternativeMatches?: { diagnosis: string; score: number }[];
}

export interface MarketTrend {
  month: string;
  price: number;
}

export interface MarketPredictionResult {
  trends: MarketTrend[];
  sources: { title: string; uri: string }[];
}

export interface CostItem {
  id: string;
  category: string;
  name: string;
  amount: number;
}

export interface CostEstimationResult {
  items: CostItem[];
  sources: { title: string; uri: string }[];
}

export interface YieldPredictionResult {
  estimatedYield: string;
  confidenceScore: string;
  irrigationTips: string[];
  potentialRisks: string[];
  marketOutlook: string;
}

export type AgroRadarThreatSeverity = 'CRITICAL' | 'WARNING' | 'ADVISORY' | 'NORMAL';
export type AgroRadarThreatCategory = 'METEOROLOGICAL' | 'PATHOLOGICAL' | 'ENTOMOLOGICAL' | 'OPERATIONAL';

export interface AgroRadarThreat {
  id: string;
  code: string;
  category: AgroRadarThreatCategory;
  severity: AgroRadarThreatSeverity;
  title: string;
  summary: string;
  microclimateTelemetry: string;
  timeToImpact: string;
  affectedCrops: string[];
  vulnerableStages: string[];
  economicRiskLossPct: string;
  mitigationProtocol: string[];
  radarDistanceKm: number; // 0 to 100 km
  radarAngleDeg: number; // 0 to 360 degrees
  radarQuadrant: string; // 'NE' | 'NW' | 'SE' | 'SW'
  color: string;
}

export interface AgroRadarAtmosphericMetrics {
  tempC: number;
  maxTempC: number;
  minTempC: number;
  humidityPct: number;
  dewPointC: number;
  vpdKpa: number;
  windSpeedKmh: number;
  precipitationTodayMm: number;
  precipitation48hMm: number;
  condition: string;
  weatherCode: number;
}

export interface AgroRadarScanResult {
  scanTimestamp: number;
  locationLabel: string;
  lat: number;
  lon: number;
  selectedCrop?: string;
  selectedStage?: string;
  metrics: AgroRadarAtmosphericMetrics;
  threats: AgroRadarThreat[];
  criticalCount: number;
  warningCount: number;
  advisoryCount: number;
  overallThreatLevel: AgroRadarThreatSeverity;
  synopticOutlook?: string;
}

export interface MspArbitrageChannel {
  id: string;
  name: string;
  pricePerQtlRs: number;
  lotGrossValueRs: number;
  transportAndHandlingPerQtlRs: number;
  netRealizationPerQtlRs: number;
  netLotTotalRs: number;
  paymentTimeline: string;
  pros: string;
  cons: string;
  isRecommended?: boolean;
}

export interface MspFaqNorms {
  maxMoisturePct: number;
  maxForeignMatterPct: number;
  maxDamagedPct: number;
  advisoryNote: string;
  gradingChecklist: string[];
}

export interface MspProcurementPortal {
  stateName: string;
  agencyName: string;
  portalName: string;
  url: string;
  helpline: string;
  timeline: string;
}

export interface MspGapAnalysisResult {
  crop: string;
  season: string;
  location: string;
  lotQuantityQtl: number;
  officialMspRs: number;
  estMandiModalRs: number;
  estFarmgateRs: number;
  gapFarmgateVsMspRs: number;
  gapFarmgateVsMspPct: number;
  gapMandiVsMspRs: number;
  gapMandiVsMspPct: number;
  verdict: 'Sell to procurement' | 'Auction at APMC Mandi' | 'Hold & Pledge (e-NWR)' | 'Village sale leak';
  verdictDetail: string;
  rupeeLeakageTotalRs: number;
  primaryAgency: string;
  portal: MspProcurementPortal;
  faq: MspFaqNorms;
  channels: MspArbitrageChannel[];
  strategicActions: string[];
  arbitrageSpectrum: {
    minRangeRs: number;
    maxRangeRs: number;
    mspPosPct: number;
    farmgatePosPct: number;
    mandiPosPct: number;
  };
}

export interface FarmingTipAdviceItem {
  title: string;
  description: string;
  category: 'crop' | 'irrigation' | 'pest' | 'soil' | 'harvest';
}

export interface FarmingTipResult {
  headline: string;
  season: string;
  location: string;
  summary: string;
  seasonalAdvice: FarmingTipAdviceItem[];
  todayChecklist: string[];
  pestWarning?: string;
  sources?: { title: string; uri: string }[];
  isCached?: boolean;
}

export interface FarmerProfile {
  id?: string;
  name: string;
  email: string;
  farmName: string;
  location: string;
  acres: number;
  soilType: string;
  primaryCrops: string[];
  irrigationType: string;
  phone?: string;
}

export interface IoTSensorData {
  nodeId: string;
  zone: string;
  soilMoisture10cm: number;
  soilMoisture30cm: number;
  soilTemp: number;
  ecSalinity: number; // dS/m
  npk: { n: number; p: number; k: number };
  batteryLevel: number;
  lastUpdated: string;
  status: 'optimal' | 'warning' | 'critical';
}

export interface DroneScanZone {
  id: string;
  zoneName: string;
  crop: string;
  ndviAverage: number;
  healthStatus: 'Vigorous' | 'Moderate' | 'Stressed' | 'Waterlogged';
  canopyDensity: number; // percentage
  pestRisk: 'Low' | 'Medium' | 'High';
  anomaliesDetected: number;
  lastFlight: string;
}

export interface EquipmentListing {
  id: string;
  name: string;
  category: 'Tractor' | 'Harvester' | 'Drone Sprayer' | 'Rotavator' | 'Seeder/Planter' | 'Solar Pump' | 'Thresher';
  ownerName: string;
  phone: string;
  village: string;
  district: string;
  distanceKm: number;
  ratePerHour: number;
  ratePerAcre: number;
  specs: string;
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
  verified: boolean;
}

export interface CommunityBroadcastAlert {
  id: string;
  title: string;
  category: 'Weather Emergency' | 'Pest Outbreak' | 'Govt Subsidy & PACS' | 'Mandi Procurement' | 'Disease Alert';
  severity: 'CRITICAL' | 'WARNING' | 'ADVISORY';
  district: string;
  timestamp: string;
  affectedCrops: string[];
  description: string;
  actionRequired: string;
  whatsappMessage: string;
  smsMessage: string;
  audioVoiceText: string;
  broadcastsCount: number;
}

export interface FarmerCommunityPost {
  id: string;
  authorName: string;
  authorBadge: 'Verified Agronomist' | 'Master Farmer' | 'Organic Specialist' | 'Progressive Farmer';
  location: string;
  crop: string;
  title: string;
  question: string;
  timestamp: string;
  likes: number;
  isSolved: boolean;
  replies: {
    id: string;
    authorName: string;
    isExpert: boolean;
    text: string;
    timestamp: string;
    upvotes: number;
  }[];
}

export interface FPOCollectivePool {
  id: string;
  title: string;
  fpoName: string;
  type: 'Input Buying (Fertilizer/Seed)' | 'Output Selling (Grain Pooling)';
  item: string;
  targetQuantity: string;
  currentCommitted: string;
  percentFulfilled: number;
  retailMarketRate: string;
  discountedFpoRate: string;
  savingsPerFarmer: string;
  deadline: string;
  location: string;
}

export type StakesTier = 
  | 'Tier 1: Emergency Salvage (Rapid Yield/Tree Loss)' 
  | 'Tier 2: Export & MRL Residue Compliance' 
  | 'Tier 3: Soil Salinity, Toxicity & Fertigation Shock' 
  | 'Tier 4: High-Value Capital & Orchard Investment';

export type ConsultationStatus = 
  | 'SUBMITTED' 
  | 'TRIAGED_TO_SPECIALIST' 
  | 'UNDER_CLINICAL_REVIEW' 
  | 'PRESCRIPTION_ISSUED' 
  | 'RESOLVED';

export interface VerifiedExpert {
  id: string;
  name: string;
  title: string;
  specialization: 'Plant Pathology & Epidemics' | 'Soil Chemistry & Fertigation' | 'Horticulture & Export Quality' | 'Hydrology, Salinity & Drip' | 'Entomology & IPM Resistance';
  institution: string;
  icarRegistrationId: string;
  experienceYears: number;
  solvedCasesCount: number;
  rating: number;
  avgResponseTimeHours: number;
  supportedLanguages: string[];
  isOnline: boolean;
  avatarColor: string;
  bio: string;
  consultationFeeTier: 'Free (ICAR/Govt Subsidized)' | 'Priority Fast-Track (₹199)' | 'On-Field Video Visit (₹499)';
}

export interface ChemicalPrescriptionItem {
  tradeNameOrGeneric: string;
  activeIngredient: string;
  dosagePerLiter: string;
  totalPerAcre: string;
  applicationMethod: 'Foliar Spray (Micro-droplet)' | 'Drip Fertigation / Drenching' | 'Soil Incorporation' | 'Stem Painting';
  waterVolumePerAcre: string;
  optimalSprayTiming: string;
  safeWithholdingPeriodDays: number;
  tankMixSafetyNotes: string;
}

export interface AgronomistPrescription {
  id: string;
  expertId: string;
  expertName: string;
  expertTitle: string;
  institution: string;
  registrationNumber: string;
  differentialDiagnosis: string;
  rootCauseAnalysis: string;
  urgencyLevel: 'CRITICAL_48H' | 'HIGH_ALERT' | 'STANDARD_ROUTINE';
  chemicalTreatments: ChemicalPrescriptionItem[];
  biologicalTreatments: string[];
  fertigationAdjustment: string;
  irrigationScheduleChange: string;
  withholdingPeriodDays: number;
  precautionsAndWarnings: string[];
  issuedAt: string;
  digitalSignatureHash: string;
  audioSummaryText: string;
}

export interface ConsultationThreadMessage {
  id: string;
  senderType: 'FARMER' | 'EXPERT' | 'SYSTEM_TRIAGE';
  senderName: string;
  senderBadge?: string;
  text: string;
  timestamp: string;
  isPrescriptionUpdate?: boolean;
}

export interface ConsultationTicket {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  location: string;
  district: string;
  crop: string;
  variety: string;
  cropAgeDays: number;
  acreageAffected: number;
  totalFarmAcreage: number;
  estimatedFinancialRisk: number;
  stakesTier: StakesTier;
  urgency: 'EMERGENCY_2H' | 'FAST_TRACK_12H' | 'STANDARD_24H';
  title: string;
  symptomsDescription: string;
  pastSpraysLast15Days: string;
  soilTestDataAttached?: {
    ph: number;
    ecSalinity: string;
    npkStatus: string;
  };
  weatherContextSummary?: string;
  photoCount: number;
  targetExpertId: string;
  assignedExpert?: VerifiedExpert;
  status: ConsultationStatus;
  createdAt: string;
  updatedAt: string;
  prescription?: AgronomistPrescription;
  threadMessages: ConsultationThreadMessage[];
  secondOpinionRequested?: boolean;
  secondOpinionExpertName?: string;
  secondOpinionPrescription?: string;
}

// ─── Sell vs Store Brain ───────────────────────────────────────────────
export interface SellStoreHorizon {
  horizonLabel: string;
  horizonMonths: number;
  projectedPriceRs: number;
  expectedAppreciationPct: number;
  storageRentRs: number;
  capitalInterestRs: number;
  shrinkageLossRs: number;
  handlingInsuranceRs: number;
  totalCarryingCostRs: number;
  breakEvenPriceRs: number;
  netProfitPerQtlRs: number;
  totalNetGainRs: number;
  roiPct: number;
}

export interface EnwrPledgeLoan {
  eligibleLoanAmountRs: number;
  loanToValuePct: number;
  interestRatePct: number;
  monthlyInterestCostRs: number;
  netLiquidityReleasedRs: number;
  repaymentNote: string;
}

export interface CropStorageNorms {
  safeMoisturePct: number;
  criticalRhThreshold: number;
  fungalMoldTempRange: string;
  maxSafeStorageMonths: number;
  shrinkagePctPerMonth: number;
  peakLeanSeasonMonth: string;
}

export type StorageType = 'wdra_scientific' | 'on_farm_hermetic' | 'traditional_kuccha';

export interface EnhancedSellStoreResult {
  location: { lat: number; lon: number; label: string };
  crop: string;
  acres: number;
  productionQtl: number;
  spotPriceRs: number;
  officialMspRs: number;
  storageType: StorageType;
  storageNorms: CropStorageNorms;
  rainNext7Mm: number;
  avgRh: number;
  maxTemp: number;
  wetDays: number;
  moldRiskIndex: number;
  moldRiskLabel: string;
  dryingFeasible: boolean;
  dryingHint: string;
  days: { date: string; weekday: string; rainMm: number; rh: number; tMax: number; tMin: number }[];
  horizons: SellStoreHorizon[];
  optimalHorizon: string;
  netExtraGainOverSpotRs: number;
  enwrPledge: EnwrPledgeLoan;
  storageProtocol: string[];
  verdict: string;
  verdictDetail: string;
  warehouseLinks: { label: string; url: string }[];
}

// ─── KCC / Loan Readiness Pack ─────────────────────────────────────────
export interface KccCropFinance {
  crop: string;
  acres: number;
  sofPerAcreRs: number;
  componentA_Rs: number;
  componentB_Rs: number;
  componentC_Rs: number;
  totalYear1Rs: number;
}

export interface KccFiveYearSchedule {
  year1Rs: number;
  year2Rs: number;
  year3Rs: number;
  year4Rs: number;
  year5Rs: number;
}

export interface KccInterestSubvention {
  benchmarkRatePct: number;
  goiSubventionPct: number;
  promptRepaymentPct: number;
  netEffectiveRatePct: number;
  annualInterestRs: number;
  annualSavingsRs: number;
}

export type KccReadinessTier = 'BANK_READY' | 'CONDITIONALLY_READY' | 'ACTION_REQUIRED';

export interface KccReadinessScore {
  totalScore: number;
  tier: KccReadinessTier;
  kycScore: number;
  landScore: number;
  agronomicScore: number;
  financialScore: number;
  strengths: string[];
  criticalGaps: string[];
}

export interface EnhancedKccResult {
  locationLabel: string;
  farmerName: string;
  farmName: string;
  phone: string;
  profileAcres: number;
  gpsAcres: number;
  plotPoints: number;
  soil: { present: boolean; source: string; ph: string; nitrogen: string; phosphorus: string; potassium: string; soilType: string };
  crops: string[];
  cropFinance: KccCropFinance[];
  totalYear1LimitRs: number;
  fiveYearSchedule: KccFiveYearSchedule;
  collateralFree: boolean;
  collateralNote: string;
  subvention: KccInterestSubvention;
  readiness: KccReadinessScore;
  docs: { id: string; label: string; ready: boolean; source: 'app' | 'bring'; points: number }[];
  missing: string[];
  landPortal: { name: string; url: string; state: string };
  talkingPoints: string[];
  dossier: string;
}

// ─── Enhanced Power Slot ───────────────────────────────────────────────
export type PowerSupplyType = 'grid_feeder' | 'pm_kusum_solar' | 'diesel_pump';

export interface DiscomPreset {
  id: string;
  state: string;
  discomName: string;
  defaultStart: number;
  defaultEnd: number;
  typicalHours: number;
}

export interface PumpHydraulics {
  motorHp: number;
  totalDynamicHeadM: number;
  dischargeLpm: number;
  dischargeM3PerHour: number;
  powerDrawKw: number;
}

export type PowerHourStatus = 'PUMP_OPTIMAL' | 'SKIP_RAIN' | 'SKIP_SATURATED' | 'SOLAR_LOW' | 'OFF_SLOT';

export interface EnhancedPowerHour {
  time: string;
  hourLabel: string;
  hour: number;
  isDaytime: boolean;
  rainMm: number;
  rainProbPct: number;
  rainNext3hMm: number;
  solarWm2: number;
  tempC: number;
  rhPct: number;
  inPowerWindow: boolean;
  status: PowerHourStatus;
  verdictLabel: string;
  reason: string;
  litresDelivered: number;
  costOrSavingRs: number;
}

export interface EnhancedPowerSlotResult {
  location: { lat: number; lon: number; label: string };
  crop: string;
  acres: number;
  powerType: PowerSupplyType;
  discomPreset: DiscomPreset | null;
  pumpSpec: PumpHydraulics;
  windowStart: number;
  windowEnd: number;
  totalRainNext48Mm: number;
  peakSolarWm2: number;
  hours: EnhancedPowerHour[];
  pumpableHours: number;
  skippedHours: number;
  totalLitresDelivered: number;
  totalPowerKwh: number;
  totalDieselLitres: number;
  moneySavedRs: number;
  irrigationDeficitMm: number;
  safetyChecklist: string[];
  note: string;
}

// ─── Enhanced IoT & Drone ──────────────────────────────────────────────
export interface EnhancedSensorNode {
  nodeId: string;
  zone: string;
  crop: string;
  lat: number;
  lon: number;
  soilMoisture10cmPct: number;
  soilMoisture30cmPct: number;
  fieldCapacityPct: number;
  wiltingPointPct: number;
  soilWaterDeficitMm: number;
  soilTemperatureC: number;
  ambientTempC: number;
  ambientRhPct: number;
  ecSalinityDsm: number;
  npkKgHa: { n: number; p: number; k: number };
  solarIrradianceLux: number;
  batteryPct: number;
  loraRssiDbm: number;
  loraSnrDb: number;
  healthTier: 'optimal' | 'warning' | 'critical';
  activeAlerts: string[];
}

export type UavMissionType = 'NDVI_SCAN' | 'PEST_SURVEY' | 'PRECISION_SPRAY' | 'STAND_COUNT';
export type UavFlightStatus = 'GO_FLIGHT_OPTIMAL' | 'CAUTION_MARGINAL_WIND' | 'NO_GO_WEATHER';

export interface MultispectralMetrics {
  ndviAvg: number;
  ndreAvg: number;
  msaviAvg: number;
  cwsiAvg: number;
  vigorClass: 'Vigorous' | 'Moderate' | 'Stressed' | 'Severe Chlorosis';
}

export interface EnhancedDroneFlightLog {
  id: string;
  flightDate: string;
  zone: string;
  crop: string;
  missionType: UavMissionType;
  altitudeM: number;
  durationMinutes: number;
  coverageAcres: number;
  gsdCmPerPixel: number;
  indices: MultispectralMetrics;
  anomaliesDetected: number;
  aiPrescriptions: string[];
}

export interface IoTDronePlatformData {
  nodes: EnhancedSensorNode[];
  flights: EnhancedDroneFlightLog[];
  flightStatus: UavFlightStatus;
  flightStatusReason: string;
  networkHealthPct: number;
  liveWeatherLabel: string;
}

