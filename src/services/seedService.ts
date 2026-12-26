import { firebaseFirestoreService } from './firebaseFirestoreService';
import { SRI_LANKAN_MARKETS } from './locationService';
import { MarketPriceRecord, PlatformAnnouncement } from '../types/admin';
import { CropListing } from '../types/farmer';
import { PurchaseRequirement } from '../types/buyer';
import { UserProfile } from '../types/auth';

const today = () => new Date().toISOString().split('T')[0];

export const SAMPLE_MARKET_PRICES: Omit<MarketPriceRecord, 'id'>[] = [
  {
    cropName: 'Rice',
    category: 'Grains & Paddy',
    district: 'Anuradhapura',
    minPricePerKg: 195,
    avgPricePerKg: 220,
    maxPricePerKg: 245,
    recordedDate: today(),
    sourceReference: 'HARTI Demo Reference — Anuradhapura',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Rice',
    category: 'Grains & Paddy',
    district: 'Polonnaruwa',
    minPricePerKg: 190,
    avgPricePerKg: 215,
    maxPricePerKg: 240,
    recordedDate: today(),
    sourceReference: 'Minneriya Paddy Index (Demo)',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Big Onions',
    category: 'Vegetables',
    district: 'Matale',
    minPricePerKg: 235,
    avgPricePerKg: 265,
    maxPricePerKg: 300,
    recordedDate: today(),
    sourceReference: 'Dambulla DEC Demo Reference',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Big Onions',
    category: 'Vegetables',
    district: 'Colombo',
    minPricePerKg: 270,
    avgPricePerKg: 305,
    maxPricePerKg: 340,
    recordedDate: today(),
    sourceReference: 'Pettah Manning Market (Demo)',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Red Onions',
    category: 'Vegetables',
    district: 'Puttalam',
    minPricePerKg: 360,
    avgPricePerKg: 405,
    maxPricePerKg: 455,
    recordedDate: today(),
    sourceReference: 'Kalpitiya Market Demo Reference',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Red Onions',
    category: 'Vegetables',
    district: 'Jaffna',
    minPricePerKg: 350,
    avgPricePerKg: 390,
    maxPricePerKg: 430,
    recordedDate: today(),
    sourceReference: 'Thirunelvely Market (Demo)',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Tomatoes',
    category: 'Vegetables',
    district: 'Nuwara Eliya',
    minPricePerKg: 150,
    avgPricePerKg: 185,
    maxPricePerKg: 225,
    recordedDate: today(),
    sourceReference: 'Keppetipola DEC Demo Reference',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Tomatoes',
    category: 'Vegetables',
    district: 'Matale',
    minPricePerKg: 145,
    avgPricePerKg: 175,
    maxPricePerKg: 210,
    recordedDate: today(),
    sourceReference: 'Dambulla DEC Demo Reference',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Carrots',
    category: 'Vegetables',
    district: 'Nuwara Eliya',
    minPricePerKg: 280,
    avgPricePerKg: 325,
    maxPricePerKg: 375,
    recordedDate: today(),
    sourceReference: 'Nuwara Eliya DEC Demo Reference',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Cabbage',
    category: 'Vegetables',
    district: 'Badulla',
    minPricePerKg: 130,
    avgPricePerKg: 165,
    maxPricePerKg: 195,
    recordedDate: today(),
    sourceReference: 'Bandarawela Market Demo Reference',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Potatoes',
    category: 'Tubers & Roots',
    district: 'Nuwara Eliya',
    minPricePerKg: 310,
    avgPricePerKg: 350,
    maxPricePerKg: 395,
    recordedDate: today(),
    sourceReference: 'Seetha Eliya Wholesale (Demo)',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Green Chillies',
    category: 'Spices',
    district: 'Anuradhapura',
    minPricePerKg: 440,
    avgPricePerKg: 510,
    maxPricePerKg: 580,
    recordedDate: today(),
    sourceReference: 'Thambuttegama DEC Demo Reference',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Bananas',
    category: 'Fruits',
    district: 'Hambantota',
    minPricePerKg: 160,
    avgPricePerKg: 190,
    maxPricePerKg: 220,
    recordedDate: today(),
    sourceReference: 'Sooriyawewa Demo Reference',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Mangoes',
    category: 'Fruits',
    district: 'Kurunegala',
    minPricePerKg: 220,
    avgPricePerKg: 270,
    maxPricePerKg: 325,
    recordedDate: today(),
    sourceReference: 'Kurunegala Market Demo Reference',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Beans',
    category: 'Vegetables',
    district: 'Kandy',
    minPricePerKg: 290,
    avgPricePerKg: 340,
    maxPricePerKg: 395,
    recordedDate: today(),
    sourceReference: 'Dambulla DEC Demo Reference',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Pumpkin',
    category: 'Vegetables',
    district: 'Polonnaruwa',
    minPricePerKg: 95,
    avgPricePerKg: 125,
    maxPricePerKg: 155,
    recordedDate: today(),
    sourceReference: 'Minneriya Market Demo Reference',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Ceylon Cinnamon',
    category: 'Spices',
    district: 'Galle',
    minPricePerKg: 3200,
    avgPricePerKg: 3650,
    maxPricePerKg: 4100,
    recordedDate: today(),
    sourceReference: 'Southern Spice Auction (Demo)',
    isVerifiedGovt: false,
  },
  {
    cropName: 'Papaya',
    category: 'Fruits',
    district: 'Monaragala',
    minPricePerKg: 110,
    avgPricePerKg: 145,
    maxPricePerKg: 180,
    recordedDate: today(),
    sourceReference: 'Wellawaya Wholesale (Demo)',
    isVerifiedGovt: false,
  },
];

export const SAMPLE_ANNOUNCEMENTS: Omit<PlatformAnnouncement, 'id'>[] = [
  {
    title: 'Welcome to CropConnect Sri Lanka',
    message:
      'CropConnect is connected to live Cloud Firestore (cropconnect-lk). Farmers and verified commercial buyers across all 25 districts can trade directly with fair-price references.',
    targetAudience: 'All Users',
    publishedDate: today(),
    priority: 'High',
    authorName: 'Department of Agriculture Oversight (Demo)',
    isActive: true,
  },
  {
    title: 'Maha Season Perishable Rescue Advisory',
    message:
      'Mark surplus tomato, cabbage, and banana lots as Rescue Alert to prioritize matching with food processors and supermarket chains across Western and Central Provinces.',
    targetAudience: 'Farmers',
    publishedDate: today(),
    priority: 'Urgent',
    authorName: 'CropConnect Market Desk',
    isActive: true,
  },
  {
    title: 'Update Your District & Village Location',
    message:
      'Keeping your district and village updated in Location Settings improves Haversine distance matching between farm gates and commercial depots.',
    targetAudience: 'All Users',
    publishedDate: today(),
    priority: 'Normal',
    authorName: 'CropConnect Operations',
    isActive: true,
  },
  {
    title: 'Buyer Verification & BRN Guidelines',
    message:
      'Commercial buyers sourcing bulk lots above 1,000 kg are encouraged to keep their BRN details accurate for Verified Buyer badges and faster farmer acceptance.',
    targetAudience: 'Buyers',
    publishedDate: today(),
    priority: 'Normal',
    authorName: 'Platform Compliance Team',
    isActive: true,
  },
];

export const seedAdminReferenceData = async (
  adminName?: string
): Promise<{ pricesAdded: number; announcementsAdded: number }> => {
  const [existingPrices, existingAnnouncements] = await Promise.all([
    firebaseFirestoreService.getCropPrices(),
    firebaseFirestoreService.getAnnouncements(),
  ]);

  let pricesAdded = 0;
  for (const record of SAMPLE_MARKET_PRICES) {
    const alreadyExists = existingPrices.some(
      p =>
        p.cropName.toLowerCase() === record.cropName.toLowerCase() &&
        p.district.toLowerCase() === record.district.toLowerCase()
    );
    if (!alreadyExists) {
      await firebaseFirestoreService.addCropPrice(record);
      pricesAdded += 1;
    }
  }

  let announcementsAdded = 0;
  for (const ann of SAMPLE_ANNOUNCEMENTS) {
    const alreadyExists = existingAnnouncements.some(
      a => a.title.toLowerCase() === ann.title.toLowerCase()
    );
    if (!alreadyExists) {
      await firebaseFirestoreService.createAnnouncement({
        ...ann,
        authorName: adminName || ann.authorName,
      });
      announcementsAdded += 1;
    }
  }

  return { pricesAdded, announcementsAdded };
};

export const seedFarmerSampleListings = async (farmer: UserProfile): Promise<number> => {
  const sampleLots: Omit<CropListing, 'id' | 'createdAt' | 'viewsCount' | 'offersCount'>[] = [
    {
      farmerId: farmer.id,
      farmerName: farmer.name,
      farmerPhone: farmer.phone,
      farmerAvatar: farmer.avatarUrl,
      cropName: 'Big Onions (ලොකු ළූණු)',
      category: 'Vegetables',
      imageUrl: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600&q=80',
      quantityKg: 1500,
      pricePerKg: 260,
      harvestDate: today(),
      district: farmer.district || 'Matale',
      village: farmer.village || 'Dambulla',
      description: 'Sun-cured red-skin big onions ready for bulk wholesale pickup.',
      status: 'Active',
      isRescue: false,
    },
    {
      farmerId: farmer.id,
      farmerName: farmer.name,
      farmerPhone: farmer.phone,
      farmerAvatar: farmer.avatarUrl,
      cropName: 'Tomatoes (තක්කාලි)',
      category: 'Vegetables',
      imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&q=80',
      quantityKg: 800,
      pricePerKg: 170,
      harvestDate: today(),
      district: farmer.district || 'Nuwara Eliya',
      village: farmer.village || 'Welimada',
      description: 'Fresh ripe harvest lot priced for fast rescue dispatch to supermarkets or processors.',
      status: 'Rescue Alert',
      isRescue: true,
    },
    {
      farmerId: farmer.id,
      farmerName: farmer.name,
      farmerPhone: farmer.phone,
      farmerAvatar: farmer.avatarUrl,
      cropName: 'Carrots (කැරට්)',
      category: 'Vegetables',
      imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5c317?w=600&q=80',
      quantityKg: 1200,
      pricePerKg: 320,
      harvestDate: today(),
      district: 'Nuwara Eliya',
      village: 'Seetha Eliya',
      description: 'Clean, graded highland carrots washed and packed in 25kg breathable crates.',
      status: 'Active',
      isRescue: false,
    },
    {
      farmerId: farmer.id,
      farmerName: farmer.name,
      farmerPhone: farmer.phone,
      farmerAvatar: farmer.avatarUrl,
      cropName: 'Samba Paddy / Rice (වී / සහල්)',
      category: 'Grains & Paddy',
      imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80',
      quantityKg: 3500,
      pricePerKg: 215,
      harvestDate: today(),
      district: 'Anuradhapura',
      village: 'Thambuttegama',
      description: 'Well-dried Keeri Samba paddy from Mahaweli Zone H, moisture below 14%.',
      status: 'Active',
      isRescue: false,
    },
  ];

  for (const lot of sampleLots) {
    await firebaseFirestoreService.createListing(lot);
  }
  return sampleLots.length;
};

export const seedBuyerSampleRequirements = async (buyer: UserProfile): Promise<number> => {
  const sampleReqs: Omit<PurchaseRequirement, 'id' | 'createdAt'>[] = [
    {
      buyerId: buyer.id,
      buyerName: buyer.businessName || buyer.name,
      cropName: 'Big Onions',
      category: 'Vegetables',
      quantityKg: 2500,
      targetPricePerKg: 270,
      preferredDistrict: buyer.district || 'Matale',
      requiredDate: today(),
      additionalNotes: 'Grade A dry-cured onions. Farm-gate weighing and direct bank transfer.',
      contactPhone: buyer.phone,
      status: 'Active',
    },
    {
      buyerId: buyer.id,
      buyerName: buyer.businessName || buyer.name,
      cropName: 'Carrots',
      category: 'Vegetables',
      quantityKg: 1200,
      targetPricePerKg: 320,
      preferredDistrict: 'Nuwara Eliya',
      requiredDate: today(),
      additionalNotes: 'Clean highland carrots packed in ventilated crates.',
      contactPhone: buyer.phone,
      status: 'Active',
    },
    {
      buyerId: buyer.id,
      buyerName: buyer.businessName || buyer.name,
      cropName: 'Bananas',
      category: 'Fruits',
      quantityKg: 1800,
      targetPricePerKg: 195,
      preferredDistrict: 'Hambantota',
      requiredDate: today(),
      additionalNotes: 'Ambul banana bunches suitable for supermarket ripening chambers.',
      contactPhone: buyer.phone,
      status: 'Active',
    },
  ];

  for (const req of sampleReqs) {
    await firebaseFirestoreService.createPurchaseRequirement(req);
  }
  return sampleReqs.length;
};

export const seedRegisteredMarkets = async (): Promise<number> => {
  for (const market of SRI_LANKAN_MARKETS) {
    await firebaseFirestoreService.upsertMarket(market);
  }
  return SRI_LANKAN_MARKETS.length;
};
