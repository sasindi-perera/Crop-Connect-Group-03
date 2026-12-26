import AsyncStorage from '@react-native-async-storage/async-storage';
import { firebaseFirestoreService } from './firebaseFirestoreService';
import { isLiveFirebaseConfigured } from './firebaseConfig';
import { MarketPriceRecord } from '../types/admin';
import { UserRole } from '../types/auth';
import {
  CropPresetDefinition,
  DistrictPriceRecord,
  PredictionRequest,
  PredictionResult,
  PriceAlert,
  PriceTrendPoint,
  RecordedHistoricalPrice,
  BuyerOfferEvaluation,
} from '../types/prediction';

const STORAGE_KEY_PREDICTION_HISTORY = '@cropconnect_prediction_history_v1';
const STORAGE_KEY_PRICE_ALERTS = '@cropconnect_price_alerts_v1';

// All 12 requested crops with agricultural profiles & baseline wholesale prices (LKR/kg)
export const SUPPORTED_CROPS: CropPresetDefinition[] = [
  {
    name: 'Rice',
    sinhalaName: 'සහල් / වී',
    category: 'Grains & Paddy',
    baselinePriceLkr: 220,
    typicalMinPrice: 195,
    typicalMaxPrice: 245,
    unit: 'kg',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80',
  },
  {
    name: 'Tomatoes',
    sinhalaName: 'තක්කාලි',
    category: 'Vegetables',
    baselinePriceLkr: 195,
    typicalMinPrice: 160,
    typicalMaxPrice: 235,
    unit: 'kg',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&q=80',
  },
  {
    name: 'Red Onions',
    sinhalaName: 'රතු ළූණු',
    category: 'Vegetables',
    baselinePriceLkr: 345,
    typicalMinPrice: 310,
    typicalMaxPrice: 385,
    unit: 'kg',
    image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600&q=80',
  },
  {
    name: 'Big Onions',
    sinhalaName: 'ලොකු ළූණු',
    category: 'Vegetables',
    baselinePriceLkr: 275,
    typicalMinPrice: 240,
    typicalMaxPrice: 315,
    unit: 'kg',
    image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=600&q=80',
  },
  {
    name: 'Carrots',
    sinhalaName: 'කැරට්',
    category: 'Vegetables',
    baselinePriceLkr: 260,
    typicalMinPrice: 220,
    typicalMaxPrice: 300,
    unit: 'kg',
    image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5c317?w=600&q=80',
  },
  {
    name: 'Cabbage',
    sinhalaName: 'ගෝවා',
    category: 'Vegetables',
    baselinePriceLkr: 165,
    typicalMinPrice: 140,
    typicalMaxPrice: 195,
    unit: 'kg',
    image: 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=600&q=80',
  },
  {
    name: 'Potatoes',
    sinhalaName: 'අල',
    category: 'Tubers & Roots',
    baselinePriceLkr: 360,
    typicalMinPrice: 320,
    typicalMaxPrice: 410,
    unit: 'kg',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&q=80',
  },
  {
    name: 'Green Chillies',
    sinhalaName: 'අමු මිරිස්',
    category: 'Vegetables',
    baselinePriceLkr: 520,
    typicalMinPrice: 440,
    typicalMaxPrice: 610,
    unit: 'kg',
    image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=600&q=80',
  },
  {
    name: 'Bananas',
    sinhalaName: 'කෙසෙල් (ඇඹුල් / සීනි)',
    category: 'Fruits',
    baselinePriceLkr: 180,
    typicalMinPrice: 150,
    typicalMaxPrice: 215,
    unit: 'kg',
    image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&q=80',
  },
  {
    name: 'Mangoes',
    sinhalaName: 'අඹ (කර්තකොලොම්බන් / TJC)',
    category: 'Fruits',
    baselinePriceLkr: 320,
    typicalMinPrice: 270,
    typicalMaxPrice: 380,
    unit: 'kg',
    image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&q=80',
  },
  {
    name: 'Beans',
    sinhalaName: 'බෝංචි',
    category: 'Vegetables',
    baselinePriceLkr: 290,
    typicalMinPrice: 250,
    typicalMaxPrice: 335,
    unit: 'kg',
    image: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=600&q=80',
  },
  {
    name: 'Pumpkin',
    sinhalaName: 'වට්ටක්කා',
    category: 'Vegetables',
    baselinePriceLkr: 140,
    typicalMinPrice: 115,
    typicalMaxPrice: 170,
    unit: 'kg',
    image: 'https://images.unsplash.com/photo-1570586435893-ab4e7b28451e?w=600&q=80',
  },
];

// District transport & consumption index multipliers
export const DISTRICT_PRICE_MULTIPLIERS: Record<string, { multiplier: number; marketCentre: string; province: string }> = {
  Colombo: { multiplier: 1.12, marketCentre: 'Pettah Manning Wholesale Market', province: 'Western' },
  Gampaha: { multiplier: 1.08, marketCentre: 'Peliyagoda Manning Terminal', province: 'Western' },
  Kandy: { multiplier: 1.04, marketCentre: 'Kandy Central Wholesale Market', province: 'Central' },
  Matale: { multiplier: 0.98, marketCentre: 'Dambulla Dedicated Economic Centre (DEC)', province: 'Central' },
  'Nuwara Eliya': { multiplier: 0.95, marketCentre: 'Nuwara Eliya Economic Centre', province: 'Central' },
  Anuradhapura: { multiplier: 0.96, marketCentre: 'Thambuthegama Dedicated Economic Centre', province: 'North Central' },
  Polonnaruwa: { multiplier: 0.97, marketCentre: 'Polonnaruwa Agri Trading Terminal', province: 'North Central' },
  Kurunegala: { multiplier: 1.02, marketCentre: 'Kurunegala Wholesale Distribution Yard', province: 'North Western' },
  Puttalam: { multiplier: 1.01, marketCentre: 'Puttalam Agri Hub', province: 'North Western' },
  Ratnapura: { multiplier: 1.05, marketCentre: 'Ratnapura Central Town Fair', province: 'Sabaragamuwa' },
  Badulla: { multiplier: 0.96, marketCentre: 'Keppetipola Dedicated Economic Centre', province: 'Uva' },
  Hambantota: { multiplier: 0.99, marketCentre: 'Meegahajandura Agri Exchange', province: 'Southern' },
  Jaffna: { multiplier: 1.07, marketCentre: 'Thirunelveli Wholesale Market', province: 'Northern' },
  Galle: { multiplier: 1.06, marketCentre: 'Galle Central Bazaar', province: 'Southern' },
  Matara: { multiplier: 1.05, marketCentre: 'Matara Municipal Wholesale Market', province: 'Southern' },
  Kalutara: { multiplier: 1.07, marketCentre: 'Panadura Wholesale Hub', province: 'Western' },
};

// Initial Historical Price Records
const INITIAL_HISTORICAL_PRICES: RecordedHistoricalPrice[] = [
  {
    id: 'hp_001',
    cropName: 'Big Onions',
    category: 'Vegetables',
    district: 'Matale',
    recordedDate: '2026-11-23',
    marketPricePerKg: 275,
    minPricePerKg: 240,
    maxPricePerKg: 310,
    dataSource: 'Dambulla DEC Daily Bulletin',
    isVerifiedGovt: true,
  },
  {
    id: 'hp_002',
    cropName: 'Big Onions',
    category: 'Vegetables',
    district: 'Colombo',
    recordedDate: '2026-11-23',
    marketPricePerKg: 305,
    minPricePerKg: 270,
    maxPricePerKg: 340,
    dataSource: 'Pettah Manning Market Index',
    isVerifiedGovt: true,
  },
  {
    id: 'hp_003',
    cropName: 'Tomatoes',
    category: 'Vegetables',
    district: 'Matale',
    recordedDate: '2026-11-23',
    marketPricePerKg: 195,
    minPricePerKg: 160,
    maxPricePerKg: 230,
    dataSource: 'HARTI Wholesale Digest',
    isVerifiedGovt: true,
  },
  {
    id: 'hp_004',
    cropName: 'Carrots',
    category: 'Vegetables',
    district: 'Nuwara Eliya',
    recordedDate: '2026-11-22',
    marketPricePerKg: 250,
    minPricePerKg: 215,
    maxPricePerKg: 285,
    dataSource: 'Nuwara Eliya Economic Centre',
    isVerifiedGovt: true,
  },
  {
    id: 'hp_005',
    cropName: 'Potatoes',
    category: 'Tubers & Roots',
    district: 'Badulla',
    recordedDate: '2026-11-22',
    marketPricePerKg: 345,
    minPricePerKg: 310,
    maxPricePerKg: 390,
    dataSource: 'Keppetipola DEC Bulletin',
    isVerifiedGovt: true,
  },
  {
    id: 'hp_006',
    cropName: 'Green Chillies',
    category: 'Vegetables',
    district: 'Anuradhapura',
    recordedDate: '2026-11-21',
    marketPricePerKg: 505,
    minPricePerKg: 430,
    maxPricePerKg: 580,
    dataSource: 'Thambuthegama DEC Daily',
    isVerifiedGovt: true,
  },
  {
    id: 'hp_007',
    cropName: 'Rice',
    category: 'Grains & Paddy',
    district: 'Polonnaruwa',
    recordedDate: '2026-11-21',
    marketPricePerKg: 215,
    minPricePerKg: 195,
    maxPricePerKg: 235,
    dataSource: 'Paddy Marketing Board (PMB) Sample',
    isVerifiedGovt: true,
  },
  {
    id: 'hp_008',
    cropName: 'Red Onions',
    category: 'Vegetables',
    district: 'Jaffna',
    recordedDate: '2026-11-20',
    marketPricePerKg: 370,
    minPricePerKg: 330,
    maxPricePerKg: 410,
    dataSource: 'Northern Province Agricultural Digest',
    isVerifiedGovt: true,
  },
  {
    id: 'hp_009',
    cropName: 'Bananas',
    category: 'Fruits',
    district: 'Kurunegala',
    recordedDate: '2026-11-20',
    marketPricePerKg: 185,
    minPricePerKg: 155,
    maxPricePerKg: 215,
    dataSource: 'Dambulla Wholesale Produce Consortium',
    isVerifiedGovt: false,
  },
  {
    id: 'hp_010',
    cropName: 'Mangoes',
    category: 'Fruits',
    district: 'Anuradhapura',
    recordedDate: '2026-11-19',
    marketPricePerKg: 310,
    minPricePerKg: 260,
    maxPricePerKg: 360,
    dataSource: 'Dry Zone Fruit Growers Syndicate',
    isVerifiedGovt: false,
  },
];

// Initial Price Alerts
const INITIAL_PRICE_ALERTS: PriceAlert[] = [
  {
    id: 'alert_001',
    cropName: 'Big Onions',
    district: 'Matale',
    targetPricePerKg: 280,
    condition: 'above',
    isEnabled: true,
    createdAt: '2026-11-20',
    currentEstimatedPrice: 275,
    isTriggered: false,
  },
  {
    id: 'alert_002',
    cropName: 'Tomatoes',
    district: 'Anuradhapura',
    targetPricePerKg: 180,
    condition: 'below',
    isEnabled: true,
    createdAt: '2026-11-21',
    currentEstimatedPrice: 187,
    isTriggered: false,
  },
  {
    id: 'alert_003',
    cropName: 'Green Chillies',
    district: 'Colombo',
    targetPricePerKg: 550,
    condition: 'above',
    isEnabled: true,
    createdAt: '2026-11-22',
    currentEstimatedPrice: 582,
    isTriggered: true,
  },
];

class PredictionService {
  private predictionHistory: PredictionResult[] = [];
  private priceAlerts: PriceAlert[] = [...INITIAL_PRICE_ALERTS];
  private historicalPrices: RecordedHistoricalPrice[] = [...INITIAL_HISTORICAL_PRICES];
  private liveCropPrices: MarketPriceRecord[] = [];
  private isLoaded = false;

  private async loadStorage(userId?: string) {
    if (!this.isLoaded) {
      try {
        const storedHistory = await AsyncStorage.getItem(STORAGE_KEY_PREDICTION_HISTORY);
        if (storedHistory) {
          this.predictionHistory = JSON.parse(storedHistory);
        }

        const storedAlerts = await AsyncStorage.getItem(STORAGE_KEY_PRICE_ALERTS);
        if (storedAlerts) {
          this.priceAlerts = JSON.parse(storedAlerts);
        }
        this.isLoaded = true;
      } catch (e) {
        console.warn('Failed to load prediction storage:', e);
      }
    }

    if (isLiveFirebaseConfigured()) {
      try {
        const firestorePrices = await firebaseFirestoreService.getCropPrices();
        this.liveCropPrices = firestorePrices;
      } catch (e: any) {
        console.warn('Could not load live cropPrices from Firestore:', e?.message);
      }

      if (userId) {
        try {
          const userData = await firebaseFirestoreService.getUserPredictionData(userId);
          if (userData) {
            if (userData.predictionHistory.length > 0) {
              this.predictionHistory = userData.predictionHistory as PredictionResult[];
              await AsyncStorage.setItem(
                STORAGE_KEY_PREDICTION_HISTORY,
                JSON.stringify(this.predictionHistory)
              );
            }
            if (userData.priceAlerts.length > 0) {
              this.priceAlerts = userData.priceAlerts as PriceAlert[];
              await AsyncStorage.setItem(
                STORAGE_KEY_PRICE_ALERTS,
                JSON.stringify(this.priceAlerts)
              );
            }
          }
        } catch (e: any) {
          console.warn('Could not sync user prediction data from Firestore:', e?.message);
        }
      }
    }
  }

  private async refreshLivePrices(): Promise<MarketPriceRecord[]> {
    if (isLiveFirebaseConfigured()) {
      try {
        this.liveCropPrices = await firebaseFirestoreService.getCropPrices();
      } catch (e: any) {
        console.warn('Could not fetch Firestore cropPrices:', e?.message);
      }
    }
    return this.liveCropPrices;
  }

  private findLivePriceMatch(cropName: string, district?: string): MarketPriceRecord | undefined {
    const cleanCrop = cropName.toLowerCase();
    const districtMatch = district
      ? this.liveCropPrices.find(
          p =>
            p.district.toLowerCase() === district.toLowerCase() &&
            (p.cropName.toLowerCase().includes(cleanCrop) ||
              cleanCrop.includes(p.cropName.toLowerCase()))
        )
      : undefined;
    if (districtMatch) return districtMatch;

    return this.liveCropPrices.find(
      p =>
        p.cropName.toLowerCase().includes(cleanCrop) ||
        cleanCrop.includes(p.cropName.toLowerCase())
    );
  }

  // --- 1. CORE AI FAIR-PRICE CALCULATION ENGINE ---
  async predictFairPrice(req: PredictionRequest, userId?: string): Promise<PredictionResult> {
    await this.loadStorage(userId);

    const cropDef = this.getCropDefinition(req.cropName);
    const districtKey = req.district || 'Matale';
    const distInfo = DISTRICT_PRICE_MULTIPLIERS[districtKey] || {
      multiplier: 1.0,
      marketCentre: 'Local District Fair',
      province: 'Regional',
    };

    // Step 1: Admin Price Verification Integration (live Firestore cropPrices)
    let baselinePrice = cropDef.baselinePriceLkr;
    let sourceBaseline = 'HARTI Agricultural Benchmark (Demo Heuristics)';

    const adminMatch = this.findLivePriceMatch(req.cropName, districtKey);
    if (adminMatch) {
      baselinePrice = adminMatch.avgPricePerKg;
      sourceBaseline = adminMatch.isVerifiedGovt
        ? `Firestore Verified Index (${adminMatch.sourceReference})`
        : `Firestore Benchmark (${adminMatch.sourceReference})`;
    }

    // Step 2: Quality Multiplier
    // Standard: 1.00x | Good: 1.08x | Premium: 1.18x
    let qualityMultiplier = 1.0;
    if (req.quality === 'Good') qualityMultiplier = 1.08;
    else if (req.quality === 'Premium') qualityMultiplier = 1.18;

    // Step 3: District Logistics & Demand Multiplier
    const districtMultiplier = distInfo.multiplier;

    // Step 4: Quantity Bulk Volume Factor
    // > 2500kg gets small commercial lot discount (-3%), < 500kg gets small retail markup (+2%)
    let quantityFactor = 1.0;
    if (req.quantityKg >= 2500) quantityFactor = 0.97;
    else if (req.quantityKg <= 500) quantityFactor = 1.02;

    // Calculated estimated fair price per kg
    const estimatedPrice = Math.round(
      baselinePrice * districtMultiplier * qualityMultiplier * quantityFactor
    );

    // Min and Max expected ranges
    const minPrice = Math.round(estimatedPrice * 0.88);
    const maxPrice = Math.round(estimatedPrice * 1.14);
    const suggestedSelling = Math.round(estimatedPrice * (req.quality === 'Premium' ? 1.05 : 1.0));
    const totalValue = estimatedPrice * req.quantityKg;

    // Trend simulation
    const trend = estimatedPrice >= baselinePrice * 1.03 ? 'increasing' : estimatedPrice <= baselinePrice * 0.97 ? 'decreasing' : 'stable';
    const trendPercentage = Math.round(Math.abs((estimatedPrice - baselinePrice) / baselinePrice) * 100 * 10) / 10;

    const factors = [
      {
        name: 'Crop Variety & Type',
        impact: 'neutral' as const,
        description: `Baseline benchmark pegged at LKR ${baselinePrice}/kg for ${cropDef.name}.`,
        multiplierText: '1.00x base',
      },
      {
        name: 'District & Logistics Corridor',
        impact: districtMultiplier > 1.0 ? ('positive' as const) : ('negative' as const),
        description: `${districtKey} index (${distInfo.marketCentre}). Transport transit adjustment.`,
        multiplierText: `${districtMultiplier.toFixed(2)}x regional`,
      },
      {
        name: 'Harvest Quality Grade',
        impact: qualityMultiplier > 1.0 ? ('positive' as const) : ('neutral' as const),
        description: `${req.quality} grade sorting commands market premium from commercial buyers.`,
        multiplierText: `${qualityMultiplier.toFixed(2)}x quality`,
      },
      {
        name: 'Batch Volume Economics',
        impact: req.quantityKg >= 2500 ? ('negative' as const) : ('positive' as const),
        description:
          req.quantityKg >= 2500
            ? `${req.quantityKg.toLocaleString()} kg bulk volume qualifies for bulk clearance rate.`
            : `Smaller batch volume suitable for direct retail and boutique grocers.`,
        multiplierText: `${quantityFactor.toFixed(2)}x volume`,
      },
    ];

    const expectedMarketDemand =
      req.cropCondition === 'Surplus / Rescue' || req.cropCondition === 'Near-Ripe / Urgent'
        ? 'Low'
        : trend === 'increasing'
        ? 'High'
        : 'Moderate';

    const recommendedSellingPeriod =
      req.cropCondition === 'Surplus / Rescue' || req.cropCondition === 'Near-Ripe / Urgent'
        ? 'Sell within 24–48 hours to avoid spoilage'
        : expectedMarketDemand === 'High'
        ? 'Optimal window: 3–7 days while demand is strong'
        : 'Compare regional DEC bids over the next 7–14 days';

    const result: PredictionResult = {
      id: `pred_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      cropName: cropDef.name,
      category: req.category || cropDef.category,
      variety: req.variety,
      district: districtKey,
      nearestTown: req.nearestTown,
      quantityKg: req.quantityKg,
      quality: req.quality,
      cropCondition: req.cropCondition,
      harvestDate: req.harvestDate || new Date().toISOString().split('T')[0],
      estimatedPricePerKg: estimatedPrice,
      minExpectedPrice: minPrice,
      maxExpectedPrice: maxPrice,
      suggestedSellingPrice: suggestedSelling,
      estimatedTotalValue: totalValue,
      expectedMarketDemand,
      recommendedSellingPeriod,
      bestSellingLocation: `${distInfo.marketCentre} (${districtKey})`,
      bestSellingDistrict: districtKey,
      trend,
      trendPercentage,
      confidenceIndicator: 'Rule-based multi-factor heuristic model (demo baseline)',
      explanation:
        'Calculated using Sri Lankan wholesale baseline prices, adjusted for regional transportation distance, crop quality grade sorting, and bulk lot economies. Explicitly labeled as an educational heuristic estimation.',
      factors,
      predictionDate: new Date().toISOString(),
      sourceBaseline,
      engineLabel: 'Local Rule-Based Heuristic Engine (FastAPI ML Ready)',
      isSimulatedHeuristic: true,
      cropImage: cropDef.image,
    };

    // Save to prediction history automatically (local cache + Firestore users/{uid})
    this.predictionHistory.unshift(result);
    if (this.predictionHistory.length > 50) this.predictionHistory.pop();
    await AsyncStorage.setItem(
      STORAGE_KEY_PREDICTION_HISTORY,
      JSON.stringify(this.predictionHistory)
    );
    if (userId && isLiveFirebaseConfigured()) {
      try {
        await firebaseFirestoreService.saveUserPredictionHistory(
          userId,
          this.predictionHistory as unknown as Record<string, any>[]
        );
      } catch (err: any) {
        console.warn('Could not sync prediction history to Firestore:', err?.message);
      }
    }

    // Check price alerts against this new prediction
    this.checkPriceAlertsInternal();

    return result;
  }

  // --- 2. CROP SELECTION HELPER ---
  getCropDefinition(nameOrKeyword: string): CropPresetDefinition {
    const clean = nameOrKeyword.toLowerCase();
    const found = SUPPORTED_CROPS.find(
      c =>
        c.name.toLowerCase() === clean ||
        clean.includes(c.name.toLowerCase()) ||
        c.name.toLowerCase().includes(clean)
    );
    return found || SUPPORTED_CROPS[3]; // default Big Onions
  }

  // --- 3. DISTRICT-BASED PRICE COMPARISON ---
  getDistrictComparisons(cropName: string): DistrictPriceRecord[] {
    const cropDef = this.getCropDefinition(cropName);
    const liveBaseMatch = this.findLivePriceMatch(cropName);
    const base = liveBaseMatch ? liveBaseMatch.avgPricePerKg : cropDef.baselinePriceLkr;

    const list: DistrictPriceRecord[] = Object.keys(DISTRICT_PRICE_MULTIPLIERS).map(dist => {
      const info = DISTRICT_PRICE_MULTIPLIERS[dist];
      const liveDistMatch = this.findLivePriceMatch(cropName, dist);
      const avg =
        liveDistMatch && liveDistMatch.district.toLowerCase() === dist.toLowerCase()
          ? liveDistMatch.avgPricePerKg
          : Math.round(base * info.multiplier);
      const min =
        liveDistMatch && liveDistMatch.district.toLowerCase() === dist.toLowerCase()
          ? liveDistMatch.minPricePerKg
          : Math.round(avg * 0.88);
      const max =
        liveDistMatch && liveDistMatch.district.toLowerCase() === dist.toLowerCase()
          ? liveDistMatch.maxPricePerKg
          : Math.round(avg * 1.14);
      return {
        district: dist,
        cropName: cropDef.name,
        avgPricePerKg: avg,
        minPricePerKg: min,
        maxPricePerKg: max,
        isHighestPrice: false,
        isLowestPrice: false,
        marketCentre: info.marketCentre,
        province: info.province,
      };
    });

    if (list.length > 0) {
      let highestIdx = 0;
      let lowestIdx = 0;
      list.forEach((item, idx) => {
        if (item.avgPricePerKg > list[highestIdx].avgPricePerKg) highestIdx = idx;
        if (item.avgPricePerKg < list[lowestIdx].avgPricePerKg) lowestIdx = idx;
      });
      list[highestIdx].isHighestPrice = true;
      list[lowestIdx].isLowestPrice = true;
    }

    return list.sort((a, b) => b.avgPricePerKg - a.avgPricePerKg);
  }

  // --- 4. PRICE TREND ANALYSIS (Daily, Weekly, Monthly) ---
  getPriceTrends(
    cropName: string,
    district: string,
    timeframe: 'daily' | 'weekly' | 'monthly'
  ): { points: PriceTrendPoint[]; avgPrice: number; highestPrice: number; lowestPrice: number } {
    const cropDef = this.getCropDefinition(cropName);
    const liveMatch = this.findLivePriceMatch(cropName, district);
    const distMultiplier = DISTRICT_PRICE_MULTIPLIERS[district]?.multiplier || 1.0;
    const base = liveMatch
      ? liveMatch.district.toLowerCase() === district.toLowerCase()
        ? liveMatch.avgPricePerKg
        : Math.round(liveMatch.avgPricePerKg * distMultiplier)
      : Math.round(cropDef.baselinePriceLkr * distMultiplier);

    let points: PriceTrendPoint[] = [];

    if (timeframe === 'daily') {
      points = [
        { date: '17 Nov', label: 'Mon', price: Math.round(base * 0.94), volumeKg: 3800, lowPrice: Math.round(base * 0.89), highPrice: Math.round(base * 0.98) },
        { date: '18 Nov', label: 'Tue', price: Math.round(base * 0.96), volumeKg: 4200, lowPrice: Math.round(base * 0.91), highPrice: Math.round(base * 1.01) },
        { date: '19 Nov', label: 'Wed', price: Math.round(base * 0.95), volumeKg: 4900, lowPrice: Math.round(base * 0.90), highPrice: Math.round(base * 0.99) },
        { date: '20 Nov', label: 'Thu', price: Math.round(base * 0.99), volumeKg: 5100, lowPrice: Math.round(base * 0.93), highPrice: Math.round(base * 1.04) },
        { date: '21 Nov', label: 'Fri', price: Math.round(base * 1.02), volumeKg: 6400, lowPrice: Math.round(base * 0.96), highPrice: Math.round(base * 1.08) },
        { date: '22 Nov', label: 'Sat', price: Math.round(base * 1.05), volumeKg: 7200, lowPrice: Math.round(base * 0.99), highPrice: Math.round(base * 1.11) },
        { date: '23 Nov', label: 'Today', price: Math.round(base * 1.03), volumeKg: 5800, lowPrice: Math.round(base * 0.97), highPrice: Math.round(base * 1.09) },
      ];
    } else if (timeframe === 'weekly') {
      points = [
        { date: 'Week 1', label: 'W1', price: Math.round(base * 0.89), volumeKg: 19500, lowPrice: Math.round(base * 0.84), highPrice: Math.round(base * 0.94) },
        { date: 'Week 2', label: 'W2', price: Math.round(base * 0.93), volumeKg: 22800, lowPrice: Math.round(base * 0.88), highPrice: Math.round(base * 0.98) },
        { date: 'Week 3', label: 'W3', price: Math.round(base * 0.97), volumeKg: 25400, lowPrice: Math.round(base * 0.92), highPrice: Math.round(base * 1.03) },
        { date: 'Week 4', label: 'W4 (Now)', price: Math.round(base * 1.03), volumeKg: 28900, lowPrice: Math.round(base * 0.97), highPrice: Math.round(base * 1.09) },
      ];
    } else {
      points = [
        { date: 'Jun', label: 'Jun', price: Math.round(base * 0.84), volumeKg: 85000, lowPrice: Math.round(base * 0.78), highPrice: Math.round(base * 0.90) },
        { date: 'Jul', label: 'Jul', price: Math.round(base * 0.89), volumeKg: 92000, lowPrice: Math.round(base * 0.83), highPrice: Math.round(base * 0.95) },
        { date: 'Aug', label: 'Aug', price: Math.round(base * 0.94), volumeKg: 105000, lowPrice: Math.round(base * 0.88), highPrice: Math.round(base * 1.00) },
        { date: 'Sep', label: 'Sep', price: Math.round(base * 1.01), volumeKg: 114000, lowPrice: Math.round(base * 0.95), highPrice: Math.round(base * 1.07) },
        { date: 'Oct', label: 'Oct', price: Math.round(base * 1.06), volumeKg: 121000, lowPrice: Math.round(base * 0.99), highPrice: Math.round(base * 1.13) },
        { date: 'Nov', label: 'Nov', price: Math.round(base * 1.03), volumeKg: 118000, lowPrice: Math.round(base * 0.97), highPrice: Math.round(base * 1.10) },
      ];
    }

    const prices = points.map(p => p.price);
    const avgPrice = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
    const highestPrice = Math.max(...prices);
    const lowestPrice = Math.min(...prices);

    return { points, avgPrice, highestPrice, lowestPrice };
  }

  // --- 5. BUYER OFFER EVALUATION ---
  async evaluateBuyerOffers(
    cropName: string,
    district?: string,
    userContext?: { userId?: string; role?: UserRole }
  ): Promise<{
    fairPricePerKg: number;
    highestOffer: number;
    lowestOffer: number;
    averageOffer: number;
    evaluations: BuyerOfferEvaluation[];
  }> {
    await this.refreshLivePrices();
    const cropDef = this.getCropDefinition(cropName);
    const distKey = district || 'Matale';
    const liveMatch = this.findLivePriceMatch(cropName, distKey);
    const distMultiplier = DISTRICT_PRICE_MULTIPLIERS[distKey]?.multiplier || 1.0;
    const fairPrice = liveMatch
      ? liveMatch.district.toLowerCase() === distKey.toLowerCase()
        ? liveMatch.avgPricePerKg
        : Math.round(liveMatch.avgPricePerKg * distMultiplier)
      : Math.round(cropDef.baselinePriceLkr * distMultiplier);
    const minThreshold = Math.round(fairPrice * 0.94);
    const maxThreshold = Math.round(fairPrice * 1.06);

    // Fetch live Firestore offers scoped by the signed-in user's role to satisfy Firestore Security Rules
    let allOffers: any[] = [];
    if (isLiveFirebaseConfigured() && userContext?.userId) {
      try {
        if (userContext.role === 'admin') {
          allOffers = await firebaseFirestoreService.getAllOffers();
        } else if (userContext.role === 'farmer') {
          allOffers = await firebaseFirestoreService.getFarmerOffers(userContext.userId);
        } else if (userContext.role === 'buyer') {
          allOffers = await firebaseFirestoreService.getBuyerOffers(userContext.userId);
        }
      } catch (err: any) {
        console.warn('Could not load Firestore offers for evaluation:', err?.message);
      }
    }

    // Matching offers for this crop
    const matchingOffers = allOffers.filter((o: any) =>
      o.cropName.toLowerCase().includes(cropDef.name.toLowerCase()) ||
      cropDef.name.toLowerCase().includes(o.cropName.toLowerCase())
    );

    // If no live Firestore offers exist yet for this crop, show clearly labeled reference benchmarks
    const finalOffers =
      matchingOffers.length > 0
        ? matchingOffers
        : [
            {
              id: 'offer_ref_1',
              buyerName: 'Supermarket Benchmark (Demo Reference)',
              cropName: cropDef.name,
              offeredPricePerKg: Math.round(fairPrice * 1.04),
              requestedQuantityKg: 2500,
              totalValueLkr: Math.round(fairPrice * 1.04) * 2500,
              offerDate: new Date().toISOString(),
              buyerLocation: 'Colombo (Reference)',
              notes: 'Illustrative benchmark shown because no live Firestore offers match this crop yet.',
            },
            {
              id: 'offer_ref_2',
              buyerName: 'Wholesale DEC Benchmark (Demo Reference)',
              cropName: cropDef.name,
              offeredPricePerKg: Math.round(fairPrice * 0.99),
              requestedQuantityKg: 4000,
              totalValueLkr: Math.round(fairPrice * 0.99) * 4000,
              offerDate: new Date().toISOString(),
              buyerLocation: 'Dambulla DEC (Reference)',
              notes: 'Illustrative wholesale rate reference.',
            },
            {
              id: 'offer_ref_3',
              buyerName: 'Regional Collector Benchmark (Demo Reference)',
              cropName: cropDef.name,
              offeredPricePerKg: Math.round(fairPrice * 0.91),
              requestedQuantityKg: 1500,
              totalValueLkr: Math.round(fairPrice * 0.91) * 1500,
              offerDate: new Date().toISOString(),
              buyerLocation: 'Regional (Reference)',
              notes: 'Illustrative below-average offer for comparison.',
            },
          ];

    const evaluations: BuyerOfferEvaluation[] = finalOffers.map((o: any) => {
      const offered = o.offeredPricePerKg;
      const diff = offered - fairPrice;
      const diffPct = Math.round((diff / fairPrice) * 100 * 10) / 10;

      let evalStatus: 'below_market' | 'within_range' | 'above_market' = 'within_range';
      if (offered < minThreshold) evalStatus = 'below_market';
      else if (offered > maxThreshold) evalStatus = 'above_market';

      return {
        offerId: o.id,
        buyerName: o.buyerName,
        cropName: o.cropName,
        offeredPricePerKg: offered,
        requestedQuantityKg: o.requestedQuantityKg,
        totalOfferValueLkr: o.totalValueLkr || offered * o.requestedQuantityKg,
        fairPricePerKg: fairPrice,
        differenceLkr: diff,
        differencePercent: diffPct,
        evaluation: evalStatus,
        buyerLocation: (o as any).buyerLocation || 'Sri Lanka',
        offerDate: o.offerDate,
        notes: o.notes,
      };
    });

    const offerPrices = evaluations.map(e => e.offeredPricePerKg);
    const highestOffer = offerPrices.length > 0 ? Math.max(...offerPrices) : fairPrice;
    const lowestOffer = offerPrices.length > 0 ? Math.min(...offerPrices) : fairPrice;
    const averageOffer =
      offerPrices.length > 0
        ? Math.round(offerPrices.reduce((a, b) => a + b, 0) / offerPrices.length)
        : fairPrice;

    return {
      fairPricePerKg: fairPrice,
      highestOffer,
      lowestOffer,
      averageOffer,
      evaluations,
    };
  }

  // --- 6. PRICE ALERTS MANAGEMENT ---
  async getPriceAlerts(userId?: string): Promise<PriceAlert[]> {
    await this.loadStorage(userId);
    this.checkPriceAlertsInternal();
    return [...this.priceAlerts];
  }

  async createPriceAlert(
    alertData: Omit<PriceAlert, 'id' | 'createdAt' | 'isTriggered' | 'currentEstimatedPrice'>,
    userId?: string
  ): Promise<PriceAlert> {
    await this.loadStorage(userId);
    const cropDef = this.getCropDefinition(alertData.cropName);
    const liveMatch = this.findLivePriceMatch(alertData.cropName, alertData.district);
    const distMultiplier = DISTRICT_PRICE_MULTIPLIERS[alertData.district]?.multiplier || 1.0;
    const currentPrice = liveMatch
      ? liveMatch.avgPricePerKg
      : Math.round(cropDef.baselinePriceLkr * distMultiplier);

    const isTriggered =
      alertData.condition === 'above'
        ? currentPrice >= alertData.targetPricePerKg
        : currentPrice <= alertData.targetPricePerKg;

    const newAlert: PriceAlert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ...alertData,
      currentEstimatedPrice: currentPrice,
      isTriggered: alertData.isEnabled && isTriggered,
      createdAt: new Date().toISOString().split('T')[0],
    };

    this.priceAlerts.unshift(newAlert);
    await AsyncStorage.setItem(STORAGE_KEY_PRICE_ALERTS, JSON.stringify(this.priceAlerts));
    if (userId && isLiveFirebaseConfigured()) {
      try {
        await firebaseFirestoreService.saveUserPriceAlerts(
          userId,
          this.priceAlerts as unknown as Record<string, any>[]
        );
      } catch (err: any) {
        console.warn('Could not sync price alerts to Firestore:', err?.message);
      }
    }
    return newAlert;
  }

  async togglePriceAlert(id: string, userId?: string): Promise<PriceAlert | null> {
    await this.loadStorage(userId);
    const alert = this.priceAlerts.find(a => a.id === id);
    if (!alert) return null;
    alert.isEnabled = !alert.isEnabled;
    this.checkPriceAlertsInternal();
    await AsyncStorage.setItem(STORAGE_KEY_PRICE_ALERTS, JSON.stringify(this.priceAlerts));
    if (userId && isLiveFirebaseConfigured()) {
      try {
        await firebaseFirestoreService.saveUserPriceAlerts(
          userId,
          this.priceAlerts as unknown as Record<string, any>[]
        );
      } catch (err: any) {
        console.warn('Could not sync toggled alert to Firestore:', err?.message);
      }
    }
    return alert;
  }

  async deletePriceAlert(id: string, userId?: string): Promise<boolean> {
    await this.loadStorage(userId);
    const initialLen = this.priceAlerts.length;
    this.priceAlerts = this.priceAlerts.filter(a => a.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY_PRICE_ALERTS, JSON.stringify(this.priceAlerts));
    if (userId && isLiveFirebaseConfigured()) {
      try {
        await firebaseFirestoreService.saveUserPriceAlerts(
          userId,
          this.priceAlerts as unknown as Record<string, any>[]
        );
      } catch (err: any) {
        console.warn('Could not sync deleted alert to Firestore:', err?.message);
      }
    }
    return this.priceAlerts.length < initialLen;
  }

  private checkPriceAlertsInternal() {
    this.priceAlerts.forEach(alert => {
      const cropDef = this.getCropDefinition(alert.cropName);
      const liveMatch = this.findLivePriceMatch(alert.cropName, alert.district);
      const distMultiplier = DISTRICT_PRICE_MULTIPLIERS[alert.district]?.multiplier || 1.0;
      const cur = liveMatch
        ? liveMatch.avgPricePerKg
        : Math.round(cropDef.baselinePriceLkr * distMultiplier);
      alert.currentEstimatedPrice = cur;
      if (!alert.isEnabled) {
        alert.isTriggered = false;
      } else {
        alert.isTriggered =
          alert.condition === 'above'
            ? cur >= alert.targetPricePerKg
            : cur <= alert.targetPricePerKg;
      }
    });
  }

  // --- 7. PREDICTION HISTORY MANAGEMENT ---
  async getPredictionHistory(userId?: string): Promise<PredictionResult[]> {
    await this.loadStorage(userId);
    return [...this.predictionHistory];
  }

  async deletePredictionHistoryItem(id: string, userId?: string): Promise<boolean> {
    await this.loadStorage(userId);
    const initLen = this.predictionHistory.length;
    this.predictionHistory = this.predictionHistory.filter(h => h.id !== id);
    await AsyncStorage.setItem(
      STORAGE_KEY_PREDICTION_HISTORY,
      JSON.stringify(this.predictionHistory)
    );
    if (userId && isLiveFirebaseConfigured()) {
      try {
        await firebaseFirestoreService.saveUserPredictionHistory(
          userId,
          this.predictionHistory as unknown as Record<string, any>[]
        );
      } catch (err: any) {
        console.warn('Could not sync deleted prediction history to Firestore:', err?.message);
      }
    }
    return this.predictionHistory.length < initLen;
  }

  async clearPredictionHistory(userId?: string): Promise<void> {
    this.predictionHistory = [];
    await AsyncStorage.removeItem(STORAGE_KEY_PREDICTION_HISTORY);
    if (userId && isLiveFirebaseConfigured()) {
      try {
        await firebaseFirestoreService.saveUserPredictionHistory(userId, []);
      } catch (err: any) {
        console.warn('Could not clear prediction history in Firestore:', err?.message);
      }
    }
  }

  // --- 8. HISTORICAL RECORDED PRICES (Live Firestore + Demo Baseline Audit) ---
  getRecordedHistoricalPrices(params?: {
    cropName?: string;
    district?: string;
    searchQuery?: string;
    sortBy?: 'date_desc' | 'price_asc' | 'price_desc';
  }): RecordedHistoricalPrice[] {
    const liveAsHistorical: RecordedHistoricalPrice[] = this.liveCropPrices.map(p => ({
      id: `fs_${p.id}`,
      cropName: p.cropName,
      category: p.category,
      district: p.district,
      recordedDate: p.recordedDate,
      marketPricePerKg: p.avgPricePerKg,
      minPricePerKg: p.minPricePerKg,
      maxPricePerKg: p.maxPricePerKg,
      dataSource: p.sourceReference || 'Firestore Admin Benchmark',
      isVerifiedGovt: Boolean(p.isVerifiedGovt),
    }));

    let result = [...liveAsHistorical, ...this.historicalPrices];

    if (params?.cropName) {
      result = result.filter(r =>
        r.cropName.toLowerCase().includes(params.cropName!.toLowerCase())
      );
    }

    if (params?.district) {
      result = result.filter(r =>
        r.district.toLowerCase().includes(params.district!.toLowerCase())
      );
    }

    if (params?.searchQuery) {
      const q = params.searchQuery.toLowerCase();
      result = result.filter(
        r =>
          r.cropName.toLowerCase().includes(q) ||
          r.district.toLowerCase().includes(q) ||
          r.dataSource.toLowerCase().includes(q)
      );
    }

    if (params?.sortBy === 'price_asc') {
      result.sort((a, b) => a.marketPricePerKg - b.marketPricePerKg);
    } else if (params?.sortBy === 'price_desc') {
      result.sort((a, b) => b.marketPricePerKg - a.marketPricePerKg);
    } else {
      // date_desc
      result.sort((a, b) => b.recordedDate.localeCompare(a.recordedDate));
    }

    return result;
  }
}

export const predictionService = new PredictionService();
