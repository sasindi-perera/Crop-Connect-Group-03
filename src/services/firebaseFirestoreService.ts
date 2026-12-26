import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  arrayUnion,
  arrayRemove,
  Unsubscribe,
} from 'firebase/firestore';
import { db, isLiveFirebaseConfigured } from './firebaseConfig';
import { CropListing, BuyerOffer, BuyerLead, FarmerNotification } from '../types/farmer';
import { PurchaseRequirement, FarmerLead } from '../types/buyer';
import {
  AdminFarmerUser,
  AdminBuyerUser,
  MarketPriceRecord,
  AdminComplaint,
  PlatformAnnouncement,
  UserAccountStatus,
  BuyerVerificationStatus,
  ComplaintStatus,
} from '../types/admin';
import { UserLocationPreference, AgriMarketCentre } from '../types/location';

const stripUndefined = <T extends Record<string, any>>(obj: T): Record<string, any> => {
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleaned[key] = value;
    }
  }
  return cleaned;
};

const ensureDbConfigured = () => {
  if (!isLiveFirebaseConfigured()) {
    throw new Error(
      'Firebase Firestore is not configured. Please verify your .env EXPO_PUBLIC_FIREBASE_* values.'
    );
  }
};

const sortByDateDesc = <T>(items: T[], getDate: (item: T) => string | undefined): T[] => {
  return [...items].sort((a, b) => {
    const da = getDate(a) || '';
    const dbDate = getDate(b) || '';
    return dbDate.localeCompare(da);
  });
};

class FirebaseFirestoreService {
  // --- 1. CROP LISTINGS ---
  async createListing(
    listingData: Omit<CropListing, 'id' | 'createdAt' | 'viewsCount' | 'offersCount'>
  ): Promise<CropListing> {
    ensureDbConfigured();
    const newId = `crop_${Date.now()}`;
    const newListing: CropListing = {
      ...listingData,
      id: newId,
      createdAt: new Date().toISOString(),
      viewsCount: 0,
      offersCount: 0,
      status: listingData.status || 'Active',
    };

    await setDoc(doc(db, 'cropListings', newId), stripUndefined(newListing));
    return newListing;
  }

  async updateListing(id: string, updates: Partial<CropListing>): Promise<CropListing | null> {
    ensureDbConfigured();
    const ref = doc(db, 'cropListings', id);
    await updateDoc(ref, stripUndefined(updates));
    const updated = await getDoc(ref);
    return updated.exists() ? (updated.data() as CropListing) : null;
  }

  async deleteListing(id: string): Promise<boolean> {
    ensureDbConfigured();
    await deleteDoc(doc(db, 'cropListings', id));
    return true;
  }

  async getListingById(id: string): Promise<CropListing | null> {
    ensureDbConfigured();
    const snap = await getDoc(doc(db, 'cropListings', id));
    return snap.exists() ? (snap.data() as CropListing) : null;
  }

  async getListings(): Promise<CropListing[]> {
    ensureDbConfigured();
    const snap = await getDocs(collection(db, 'cropListings'));
    const list = snap.docs.map(d => ({ ...(d.data() as CropListing), id: d.id }));
    return sortByDateDesc(list, item => item.createdAt);
  }

  onListingsSnapshot(
    callback: (listings: CropListing[]) => void,
    onError?: (error: Error) => void
  ): Unsubscribe {
    if (!isLiveFirebaseConfigured()) {
      callback([]);
      return () => {};
    }
    return onSnapshot(
      collection(db, 'cropListings'),
      snap => {
        const list = snap.docs.map(d => ({ ...(d.data() as CropListing), id: d.id }));
        callback(sortByDateDesc(list, item => item.createdAt));
      },
      err => {
        console.warn('Firestore cropListings listener error:', err.message);
        if (onError) onError(err);
      }
    );
  }

  // --- 2. SHARED OFFER MANAGEMENT ---
  async submitOffer(offerData: {
    cropListingId: string;
    cropName: string;
    buyerId: string;
    buyerName: string;
    buyerAvatar?: string;
    buyerPhone: string;
    buyerLocation: string;
    offeredPricePerKg: number;
    requestedQuantityKg: number;
    notes?: string;
    targetFarmerId?: string;
  }): Promise<BuyerOffer> {
    ensureDbConfigured();
    const offerId = `offer_${Date.now()}`;
    const totalValueLkr = offerData.offeredPricePerKg * offerData.requestedQuantityKg;
    const offerDate = new Date().toISOString();

    let resolvedFarmerId = offerData.targetFarmerId;
    if (!resolvedFarmerId) {
      const listing = await this.getListingById(offerData.cropListingId);
      if (!listing?.farmerId) {
        throw new Error('Could not find the target crop listing owner.');
      }
      resolvedFarmerId = listing.farmerId;
    }

    const newOffer: BuyerOffer = {
      id: offerId,
      cropListingId: offerData.cropListingId,
      cropName: offerData.cropName,
      buyerId: offerData.buyerId,
      buyerName: offerData.buyerName,
      buyerAvatar: offerData.buyerAvatar,
      buyerLocation: offerData.buyerLocation,
      buyerPhone: offerData.buyerPhone,
      offeredPricePerKg: offerData.offeredPricePerKg,
      requestedQuantityKg: offerData.requestedQuantityKg,
      totalValueLkr,
      offerDate,
      status: 'Pending',
      isBestOffer: false,
      notes: offerData.notes,
    };

    await setDoc(
      doc(db, 'offers', offerId),
      stripUndefined({
        ...newOffer,
        farmerId: resolvedFarmerId,
      })
    );

    // Notify the farmer (best effort so an already-created offer succeeds)
    try {
      await this.createNotification({
        recipientId: resolvedFarmerId,
        type: 'offer',
        title: `New Offer on ${offerData.cropName}!`,
        message: `${offerData.buyerName} offered LKR ${offerData.offeredPricePerKg}/kg for ${offerData.requestedQuantityKg.toLocaleString()}kg.`,
        targetId: offerData.cropListingId,
      });
    } catch (err: any) {
      console.warn('Could not create farmer offer notification:', err?.message);
    }

    return newOffer;
  }

  async respondToOffer(offerId: string, decision: 'Accepted' | 'Rejected'): Promise<boolean> {
    ensureDbConfigured();
    const ref = doc(db, 'offers', offerId);
    await updateDoc(ref, { status: decision });

    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const offer = snap.data();
        if (offer.buyerId) {
          await this.createNotification({
            recipientId: offer.buyerId,
            type: 'system',
            title: `Offer ${decision}!`,
            message: `Your offer for ${offer.requestedQuantityKg}kg of ${offer.cropName} at LKR ${offer.offeredPricePerKg}/kg was ${decision.toLowerCase()} by the farmer.`,
            targetId: offer.cropListingId,
          });
        }
      }
    } catch (err: any) {
      console.warn('Could not notify buyer of offer decision:', err?.message);
    }

    return true;
  }

  async cancelOffer(offerId: string): Promise<boolean> {
    ensureDbConfigured();
    await updateDoc(doc(db, 'offers', offerId), { status: 'Cancelled' });
    return true;
  }

  async getOffersForListing(listingId: string): Promise<BuyerOffer[]> {
    ensureDbConfigured();
    const q = query(collection(db, 'offers'), where('cropListingId', '==', listingId));
    const snap = await getDocs(q);
    return sortByDateDesc(
      snap.docs.map(d => ({ ...(d.data() as BuyerOffer), id: d.id })),
      o => o.offerDate
    );
  }

  async getFarmerOffers(farmerId: string): Promise<BuyerOffer[]> {
    ensureDbConfigured();
    const q = query(collection(db, 'offers'), where('farmerId', '==', farmerId));
    const snap = await getDocs(q);
    return sortByDateDesc(
      snap.docs.map(d => ({ ...(d.data() as BuyerOffer), id: d.id })),
      o => o.offerDate
    );
  }

  async getBuyerOffers(buyerId: string): Promise<BuyerOffer[]> {
    ensureDbConfigured();
    const q = query(collection(db, 'offers'), where('buyerId', '==', buyerId));
    const snap = await getDocs(q);
    return sortByDateDesc(
      snap.docs.map(d => ({ ...(d.data() as BuyerOffer), id: d.id })),
      o => o.offerDate
    );
  }

  async getAllOffers(): Promise<BuyerOffer[]> {
    ensureDbConfigured();
    const snap = await getDocs(collection(db, 'offers'));
    return sortByDateDesc(
      snap.docs.map(d => ({ ...(d.data() as BuyerOffer), id: d.id })),
      o => o.offerDate
    );
  }

  onFarmerOffersSnapshot(
    farmerId: string,
    callback: (offers: BuyerOffer[]) => void,
    onError?: (error: Error) => void
  ): Unsubscribe {
    if (!isLiveFirebaseConfigured() || !farmerId) {
      callback([]);
      return () => {};
    }
    const q = query(collection(db, 'offers'), where('farmerId', '==', farmerId));
    return onSnapshot(
      q,
      snap => {
        const list = snap.docs.map(d => ({ ...(d.data() as BuyerOffer), id: d.id }));
        callback(sortByDateDesc(list, o => o.offerDate));
      },
      err => {
        console.warn('Firestore farmer offers listener error:', err.message);
        if (onError) onError(err);
      }
    );
  }

  onBuyerOffersSnapshot(
    buyerId: string,
    callback: (offers: BuyerOffer[]) => void,
    onError?: (error: Error) => void
  ): Unsubscribe {
    if (!isLiveFirebaseConfigured() || !buyerId) {
      callback([]);
      return () => {};
    }
    const q = query(collection(db, 'offers'), where('buyerId', '==', buyerId));
    return onSnapshot(
      q,
      snap => {
        const list = snap.docs.map(d => ({ ...(d.data() as BuyerOffer), id: d.id }));
        callback(sortByDateDesc(list, o => o.offerDate));
      },
      err => {
        console.warn('Firestore buyer offers listener error:', err.message);
        if (onError) onError(err);
      }
    );
  }

  // --- 3. SAVED CROPS (stored on users/{uid}.savedCropIds) ---
  async getSavedCropIds(userId: string): Promise<string[]> {
    ensureDbConfigured();
    const snap = await getDoc(doc(db, 'users', userId));
    if (!snap.exists()) return [];
    const data = snap.data();
    return Array.isArray(data.savedCropIds) ? (data.savedCropIds as string[]) : [];
  }

  async toggleSaveCrop(userId: string, cropId: string, currentlySaved: boolean): Promise<boolean> {
    ensureDbConfigured();
    const ref = doc(db, 'users', userId);
    await updateDoc(ref, {
      savedCropIds: currentlySaved ? arrayRemove(cropId) : arrayUnion(cropId),
    });
    return !currentlySaved;
  }

  // --- 4. NOTIFICATIONS ---
  async createNotification(notifData: {
    recipientId: string;
    type: 'offer' | 'enquiry' | 'system' | 'listing';
    title: string;
    message: string;
    targetId?: string;
  }): Promise<FarmerNotification> {
    ensureDbConfigured();
    const notifId = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const createdAt = new Date().toISOString();
    const newNotif: FarmerNotification = {
      id: notifId,
      type: notifData.type,
      title: notifData.title,
      message: notifData.message,
      timestamp: createdAt,
      read: false,
      targetId: notifData.targetId,
    };

    await setDoc(
      doc(db, 'notifications', notifId),
      stripUndefined({
        ...newNotif,
        recipientId: notifData.recipientId,
        isRead: false,
        createdAt,
      })
    );

    return newNotif;
  }

  async getNotifications(userId: string): Promise<FarmerNotification[]> {
    ensureDbConfigured();
    const q = query(collection(db, 'notifications'), where('recipientId', '==', userId));
    const snap = await getDocs(q);
    const list = snap.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        type: data.type || 'system',
        title: data.title || '',
        message: data.message || '',
        timestamp: data.createdAt || data.timestamp || '',
        read: Boolean(data.read ?? data.isRead ?? false),
        targetId: data.targetId,
      } as FarmerNotification;
    });
    return sortByDateDesc(list, n => n.timestamp);
  }

  onNotificationsSnapshot(
    userId: string,
    callback: (notifs: FarmerNotification[]) => void,
    onError?: (error: Error) => void
  ): Unsubscribe {
    if (!isLiveFirebaseConfigured() || !userId) {
      callback([]);
      return () => {};
    }
    const q = query(collection(db, 'notifications'), where('recipientId', '==', userId));
    return onSnapshot(
      q,
      snap => {
        const list = snap.docs.map(d => {
          const data = d.data();
          return {
            id: d.id,
            type: data.type || 'system',
            title: data.title || '',
            message: data.message || '',
            timestamp: data.createdAt || data.timestamp || '',
            read: Boolean(data.read ?? data.isRead ?? false),
            targetId: data.targetId,
          } as FarmerNotification;
        });
        callback(sortByDateDesc(list, n => n.timestamp));
      },
      err => {
        console.warn('Firestore notifications listener error:', err.message);
        if (onError) onError(err);
      }
    );
  }

  async markNotificationAsRead(id: string): Promise<void> {
    ensureDbConfigured();
    await updateDoc(doc(db, 'notifications', id), { read: true, isRead: true });
  }

  async markAllNotificationsRead(userId: string): Promise<void> {
    ensureDbConfigured();
    const q = query(collection(db, 'notifications'), where('recipientId', '==', userId));
    const snap = await getDocs(q);
    await Promise.all(
      snap.docs.map(d => updateDoc(d.ref, { read: true, isRead: true }))
    );
  }

  // --- 5. PURCHASE REQUIREMENTS ---
  async getPurchaseRequirements(buyerId?: string): Promise<PurchaseRequirement[]> {
    ensureDbConfigured();
    const snap = buyerId
      ? await getDocs(query(collection(db, 'purchaseRequirements'), where('buyerId', '==', buyerId)))
      : await getDocs(collection(db, 'purchaseRequirements'));
    const list = snap.docs.map(d => ({ ...(d.data() as PurchaseRequirement), id: d.id }));
    return sortByDateDesc(list, r => r.createdAt);
  }

  async createPurchaseRequirement(
    req: Omit<PurchaseRequirement, 'id' | 'createdAt'>
  ): Promise<PurchaseRequirement> {
    ensureDbConfigured();
    const id = `req_${Date.now()}`;
    const newReq: PurchaseRequirement = {
      ...req,
      id,
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'purchaseRequirements', id), stripUndefined(newReq));
    return newReq;
  }

  async updatePurchaseRequirement(
    id: string,
    updates: Partial<PurchaseRequirement>
  ): Promise<PurchaseRequirement | null> {
    ensureDbConfigured();
    const ref = doc(db, 'purchaseRequirements', id);
    await updateDoc(ref, stripUndefined(updates));
    const snap = await getDoc(ref);
    return snap.exists() ? (snap.data() as PurchaseRequirement) : null;
  }

  async deletePurchaseRequirement(id: string): Promise<boolean> {
    ensureDbConfigured();
    await deleteDoc(doc(db, 'purchaseRequirements', id));
    return true;
  }

  // --- 6. USERS & BUSINESSES (Admin + Discovery) ---
  async getFarmers(): Promise<AdminFarmerUser[]> {
    ensureDbConfigured();
    const q = query(collection(db, 'users'), where('role', '==', 'farmer'));
    const snap = await getDocs(q);
    return snap.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        name: data.fullName || data.name || 'Farmer',
        email: data.email || '',
        phone: data.phone || '',
        district: data.district || '',
        village: data.village || '',
        avatarUrl:
          data.profileImage ||
          'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&w=400&q=80',
        registrationDate: (data.createdAt || '').split('T')[0] || '',
        status: (data.accountStatus as UserAccountStatus) || 'Active',
        listingsCount: Number(data.listingsCount || 0),
        totalSoldKg: Number(data.totalSoldKg || 0),
        rating: Number(data.rating || 0),
      };
    });
  }

  async getFarmerLeads(): Promise<FarmerLead[]> {
    ensureDbConfigured();
    const farmers = await this.getFarmers();
    return farmers
      .filter(f => f.status === 'Active')
      .map(f => ({
        id: f.id,
        name: f.name,
        avatarUrl: f.avatarUrl,
        phone: f.phone,
        district: f.district,
        village: f.village,
        bio: `${f.district} agricultural producer`,
        rating: f.rating,
        activeListingsCount: f.listingsCount,
        cropsOffered: [],
        totalHarvestSoldKg: f.totalSoldKg,
      }));
  }

  async getBuyers(): Promise<AdminBuyerUser[]> {
    ensureDbConfigured();
    const snap = await getDocs(collection(db, 'businesses'));
    return snap.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        businessName: data.businessName || '',
        ownerName: data.ownerName || '',
        email: data.email || '',
        phone: data.phone || '',
        district: data.district || '',
        businessAddress: data.address || data.businessAddress || '',
        businessType: data.businessType || '',
        registrationDate: (data.createdAt || '').split('T')[0] || '',
        verificationStatus: (data.verificationStatus as BuyerVerificationStatus) || 'Pending',
        brnNumber: data.brnNumber || 'PV-PENDING',
        documentsSubmitted: data.documentsSubmitted || 'Pending upload',
        offersCount: Number(data.offersCount || 0),
        requirementsCount: Number(data.requirementsCount || 0),
      };
    });
  }

  async getBuyerLeads(): Promise<BuyerLead[]> {
    ensureDbConfigured();
    const buyers = await this.getBuyers();
    return buyers.map(b => ({
      id: b.id,
      businessName: b.businessName,
      ownerName: b.ownerName,
      avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80',
      district: b.district,
      distanceKm: 0,
      requiredCrop: 'Multiple Crops',
      requiredQuantityKg: 0,
      maxPricePerKg: 0,
      businessType: b.businessType,
      phone: b.phone,
      email: b.email,
      address: b.businessAddress,
      verified: b.verificationStatus === 'Verified',
      rating: 0,
      purchasingNotes: '',
      activeOrdersCount: b.offersCount,
    }));
  }

  async updateUserAccountStatus(uid: string, status: UserAccountStatus): Promise<void> {
    ensureDbConfigured();
    await updateDoc(doc(db, 'users', uid), { accountStatus: status });
  }

  async updateFarmer(uid: string, updates: Partial<AdminFarmerUser>): Promise<void> {
    ensureDbConfigured();
    const mapped = stripUndefined({
      fullName: updates.name,
      phone: updates.phone,
      district: updates.district,
      village: updates.village,
      accountStatus: updates.status,
    });
    if (Object.keys(mapped).length > 0) {
      await updateDoc(doc(db, 'users', uid), mapped);
    }
  }

  async updateBuyerVerification(
    ownerId: string,
    status: BuyerVerificationStatus
  ): Promise<void> {
    ensureDbConfigured();
    await updateDoc(doc(db, 'businesses', ownerId), { verificationStatus: status });
    try {
      await this.createNotification({
        recipientId: ownerId,
        type: 'system',
        title: `Business Verification ${status}`,
        message: `Your buyer business verification status has been updated to ${status}.`,
      });
    } catch (err: any) {
      console.warn('Could not notify buyer of verification update:', err?.message);
    }
  }

  async updateBuyer(ownerId: string, updates: Partial<AdminBuyerUser>): Promise<void> {
    ensureDbConfigured();
    const mapped = stripUndefined({
      businessName: updates.businessName,
      ownerName: updates.ownerName,
      phone: updates.phone,
      district: updates.district,
      address: updates.businessAddress,
      businessType: updates.businessType,
      verificationStatus: updates.verificationStatus,
      brnNumber: updates.brnNumber,
    });
    if (Object.keys(mapped).length > 0) {
      await updateDoc(doc(db, 'businesses', ownerId), mapped);
    }
  }

  // --- 7. USER LOCATION PREFERENCES (consent-aware) ---
  async saveUserLocationPreference(
    userId: string,
    pref: UserLocationPreference
  ): Promise<void> {
    ensureDbConfigured();
    const payload = stripUndefined({
      district: pref.district,
      village: pref.townOrVillage,
      shareLocationWithOthers: pref.shareLocationWithOthers,
      // Only persist precise coordinates when the user consented to share / use GPS
      locationCoords: pref.shareLocationWithOthers ? pref.coords : null,
    });
    await updateDoc(doc(db, 'users', userId), payload);
  }

  // --- 7B. USER PREDICTION HISTORY & PRICE ALERTS (stored on users/{uid}) ---
  async getUserPredictionData(userId: string): Promise<{
    predictionHistory: Record<string, any>[];
    priceAlerts: Record<string, any>[];
  } | null> {
    ensureDbConfigured();
    const snap = await getDoc(doc(db, 'users', userId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      predictionHistory: Array.isArray(data.predictionHistory) ? data.predictionHistory : [],
      priceAlerts: Array.isArray(data.priceAlerts) ? data.priceAlerts : [],
    };
  }

  async saveUserPredictionHistory(userId: string, history: Record<string, any>[]): Promise<void> {
    ensureDbConfigured();
    await updateDoc(doc(db, 'users', userId), {
      predictionHistory: history.slice(0, 25).map(item => stripUndefined(item)),
    });
  }

  async saveUserPriceAlerts(userId: string, alerts: Record<string, any>[]): Promise<void> {
    ensureDbConfigured();
    await updateDoc(doc(db, 'users', userId), {
      priceAlerts: alerts.slice(0, 30).map(item => stripUndefined(item)),
    });
  }

  // --- 8. CROP PRICES (Admin Governance) ---
  async getCropPrices(): Promise<MarketPriceRecord[]> {
    ensureDbConfigured();
    const snap = await getDocs(collection(db, 'cropPrices'));
    const list = snap.docs.map(d => ({ ...(d.data() as MarketPriceRecord), id: d.id }));
    return sortByDateDesc(list, p => p.recordedDate);
  }

  async addCropPrice(price: Omit<MarketPriceRecord, 'id'>): Promise<MarketPriceRecord> {
    ensureDbConfigured();
    const id = `price_${Date.now()}`;
    const newPrice: MarketPriceRecord = { ...price, id };
    await setDoc(doc(db, 'cropPrices', id), stripUndefined(newPrice));
    return newPrice;
  }

  async updateCropPrice(id: string, updates: Partial<MarketPriceRecord>): Promise<void> {
    ensureDbConfigured();
    await updateDoc(doc(db, 'cropPrices', id), stripUndefined(updates));
  }

  async deleteCropPrice(id: string): Promise<boolean> {
    ensureDbConfigured();
    await deleteDoc(doc(db, 'cropPrices', id));
    return true;
  }

  // --- 9. ANNOUNCEMENTS ---
  async getAnnouncements(): Promise<PlatformAnnouncement[]> {
    ensureDbConfigured();
    const snap = await getDocs(collection(db, 'announcements'));
    const list = snap.docs.map(d => ({ ...(d.data() as PlatformAnnouncement), id: d.id }));
    return sortByDateDesc(list, a => a.publishedDate);
  }

  async createAnnouncement(
    data: Omit<PlatformAnnouncement, 'id'>
  ): Promise<PlatformAnnouncement> {
    ensureDbConfigured();
    const id = `ann_${Date.now()}`;
    const newAnn: PlatformAnnouncement = {
      ...data,
      id,
      publishedDate: data.publishedDate || new Date().toISOString().split('T')[0],
      priority: data.priority || 'Normal',
      authorName: data.authorName || 'Platform Administrator',
      isActive: data.isActive ?? true,
    };
    await setDoc(doc(db, 'announcements', id), stripUndefined(newAnn));
    return newAnn;
  }

  async updateAnnouncement(
    id: string,
    updates: Partial<PlatformAnnouncement>
  ): Promise<void> {
    ensureDbConfigured();
    await updateDoc(doc(db, 'announcements', id), stripUndefined(updates));
  }

  async deleteAnnouncement(id: string): Promise<boolean> {
    ensureDbConfigured();
    await deleteDoc(doc(db, 'announcements', id));
    return true;
  }

  // --- 10. COMPLAINTS ---
  async getComplaints(): Promise<AdminComplaint[]> {
    ensureDbConfigured();
    const snap = await getDocs(collection(db, 'complaints'));
    const list = snap.docs.map(d => ({ ...(d.data() as AdminComplaint), id: d.id }));
    return sortByDateDesc(list, c => c.submittedDate);
  }

  async createComplaint(
    data: Omit<AdminComplaint, 'id' | 'ticketNumber' | 'submittedDate' | 'status'> & {
      submittedBy: string;
    }
  ): Promise<AdminComplaint> {
    ensureDbConfigured();
    const id = `comp_${Date.now()}`;
    const newComplaint: AdminComplaint = {
      id,
      ticketNumber: `CC-${Date.now().toString().slice(-6)}`,
      submittedByName: data.submittedByName,
      submittedByPhone: data.submittedByPhone,
      userRole: data.userRole,
      category: data.category,
      subject: data.subject,
      description: data.description,
      submittedDate: new Date().toISOString().split('T')[0],
      status: 'Pending',
    };
    await setDoc(
      doc(db, 'complaints', id),
      stripUndefined({
        ...newComplaint,
        submittedBy: data.submittedBy,
      })
    );
    return newComplaint;
  }

  async updateComplaintStatus(
    id: string,
    status: ComplaintStatus,
    response?: string
  ): Promise<void> {
    ensureDbConfigured();
    const updates = stripUndefined({
      status,
      adminResponse: response,
      resolvedDate: status === 'Resolved' ? new Date().toISOString().split('T')[0] : undefined,
    });
    await updateDoc(doc(db, 'complaints', id), updates);
  }

  async respondToComplaint(id: string, response: string): Promise<boolean> {
    await this.updateComplaintStatus(id, 'Resolved', response);
    return true;
  }

  // --- 11. REGISTERED MARKETS & DEDICATED ECONOMIC CENTRES ---
  async getMarkets(): Promise<AgriMarketCentre[]> {
    ensureDbConfigured();
    const snap = await getDocs(collection(db, 'markets'));
    return snap.docs.map(d => ({ ...(d.data() as AgriMarketCentre), id: d.id }));
  }

  async upsertMarket(market: AgriMarketCentre): Promise<void> {
    ensureDbConfigured();
    await setDoc(doc(db, 'markets', market.id), stripUndefined(market));
  }
}

export const firebaseFirestoreService = new FirebaseFirestoreService();
