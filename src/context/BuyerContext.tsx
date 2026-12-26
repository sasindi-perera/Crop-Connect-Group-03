import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CropListing, BuyerOffer, FarmerNotification } from '../types/farmer';
import { PurchaseRequirement, FarmerLead, BuyerNotification } from '../types/buyer';
import { firebaseFirestoreService } from '../services/firebaseFirestoreService';
import { isLiveFirebaseConfigured } from '../services/firebaseConfig';
import { useAuth } from './AuthContext';

interface BuyerContextType {
  crops: CropListing[];
  offers: BuyerOffer[];
  requirements: PurchaseRequirement[];
  savedCropIds: string[];
  notifications: BuyerNotification[];
  farmers: FarmerLead[];
  unreadNotifsCount: number;
  totalAvailableCropsCount: number;
  sentOffersCount: number;
  acceptedOffersCount: number;
  activeRequirementsCount: number;
  isLoading: boolean;
  refreshData: () => Promise<void>;
  submitOffer: (data: {
    cropListingId: string;
    cropName: string;
    buyerLocation: string;
    buyerPhone: string;
    offeredPricePerKg: number;
    requestedQuantityKg: number;
    collectionDate?: string;
    notes?: string;
  }) => Promise<BuyerOffer>;
  cancelOffer: (id: string) => Promise<boolean>;
  createRequirement: (
    data: Omit<PurchaseRequirement, 'id' | 'createdAt' | 'buyerId' | 'buyerName'>
  ) => Promise<PurchaseRequirement>;
  updateRequirement: (
    id: string,
    updates: Partial<PurchaseRequirement>
  ) => Promise<PurchaseRequirement | null>;
  deleteRequirement: (id: string) => Promise<boolean>;
  toggleSaveCrop: (cropId: string) => Promise<boolean>;
  isCropSaved: (cropId: string) => boolean;
  markNotificationAsRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const mapToBuyerNotifications = (list: FarmerNotification[]): BuyerNotification[] =>
  list.map(n => {
    let type: BuyerNotification['type'] = 'announcement';
    if (n.title.toLowerCase().includes('accepted')) type = 'offer_accepted';
    else if (n.title.toLowerCase().includes('rejected')) type = 'offer_rejected';
    else if (n.type === 'listing') type = 'crop_match';
    else if (n.type === 'offer') type = 'requirement_update';
    return {
      id: n.id,
      type,
      title: n.title,
      message: n.message,
      timestamp: n.timestamp,
      read: n.read,
      targetId: n.targetId,
    };
  });

const BuyerContext = createContext<BuyerContextType | undefined>(undefined);

export const BuyerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const buyerId = user?.role === 'buyer' ? user.id : undefined;
  const buyerName = user?.businessName || user?.name || 'Buyer';

  const [crops, setCrops] = useState<CropListing[]>([]);
  const [offers, setOffers] = useState<BuyerOffer[]>([]);
  const [requirements, setRequirements] = useState<PurchaseRequirement[]>([]);
  const [savedCropIds, setSavedCropIds] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<BuyerNotification[]>([]);
  const [farmers, setFarmers] = useState<FarmerLead[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshData = useCallback(async () => {
    if (!isLiveFirebaseConfigured()) {
      setIsLoading(false);
      return;
    }

    try {
      const [cropsList, reqsList] = await Promise.all([
        firebaseFirestoreService.getListings(),
        firebaseFirestoreService.getPurchaseRequirements(buyerId),
      ]);
      setCrops(cropsList);
      setRequirements(reqsList);

      if (user) {
        const farmersList = await firebaseFirestoreService.getFarmerLeads().catch(err => {
          console.warn('Could not load farmer directory:', err?.message);
          return [] as FarmerLead[];
        });
        setFarmers(farmersList);
      } else {
        setFarmers([]);
      }

      if (buyerId) {
        const [offersList, savedList, notifsList] = await Promise.all([
          firebaseFirestoreService.getBuyerOffers(buyerId).catch(err => {
            console.warn('Could not load buyer offers:', err?.message);
            return [] as BuyerOffer[];
          }),
          firebaseFirestoreService.getSavedCropIds(buyerId).catch(err => {
            console.warn('Could not load saved crops:', err?.message);
            return [] as string[];
          }),
          firebaseFirestoreService.getNotifications(buyerId).catch(err => {
            console.warn('Could not load buyer notifications:', err?.message);
            return [] as FarmerNotification[];
          }),
        ]);
        setOffers(offersList);
        setSavedCropIds(savedList);
        setNotifications(mapToBuyerNotifications(notifsList));
      } else {
        setOffers([]);
        setSavedCropIds([]);
        setNotifications([]);
      }
    } catch (e) {
      console.error('Failed to load buyer data from Firestore:', e);
    } finally {
      setIsLoading(false);
    }
  }, [buyerId, user]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Real-time Firestore listeners for public listings and buyer's own offers/notifications
  useEffect(() => {
    if (!isLiveFirebaseConfigured()) return;

    const unsubListings = firebaseFirestoreService.onListingsSnapshot(list => {
      setCrops(list);
    });

    if (!buyerId) {
      return () => unsubListings();
    }

    const unsubOffers = firebaseFirestoreService.onBuyerOffersSnapshot(buyerId, list => {
      setOffers(list);
    });

    const unsubNotifs = firebaseFirestoreService.onNotificationsSnapshot(buyerId, list => {
      setNotifications(mapToBuyerNotifications(list));
    });

    return () => {
      unsubListings();
      unsubOffers();
      unsubNotifs();
    };
  }, [buyerId]);

  const submitOffer = async (data: {
    cropListingId: string;
    cropName: string;
    buyerLocation: string;
    buyerPhone: string;
    offeredPricePerKg: number;
    requestedQuantityKg: number;
    collectionDate?: string;
    notes?: string;
  }): Promise<BuyerOffer> => {
    if (!buyerId) {
      throw new Error('Please sign in with a buyer account to submit an offer.');
    }
    const targetCrop = crops.find(c => c.id === data.cropListingId);
    const newOffer = await firebaseFirestoreService.submitOffer({
      ...data,
      buyerId,
      buyerName,
      buyerAvatar: user?.avatarUrl,
      targetFarmerId: targetCrop?.farmerId,
    });
    await refreshData();
    return newOffer;
  };

  const cancelOffer = async (id: string): Promise<boolean> => {
    const ok = await firebaseFirestoreService.cancelOffer(id);
    await refreshData();
    return ok;
  };

  const createRequirement = async (
    data: Omit<PurchaseRequirement, 'id' | 'createdAt' | 'buyerId' | 'buyerName'>
  ): Promise<PurchaseRequirement> => {
    if (!buyerId) {
      throw new Error('Please sign in with a buyer account to post a requirement.');
    }
    const newReq = await firebaseFirestoreService.createPurchaseRequirement({
      ...data,
      buyerId,
      buyerName,
    });
    await refreshData();
    return newReq;
  };

  const updateRequirement = async (
    id: string,
    updates: Partial<PurchaseRequirement>
  ): Promise<PurchaseRequirement | null> => {
    const updated = await firebaseFirestoreService.updatePurchaseRequirement(id, updates);
    await refreshData();
    return updated;
  };

  const deleteRequirement = async (id: string): Promise<boolean> => {
    const ok = await firebaseFirestoreService.deletePurchaseRequirement(id);
    await refreshData();
    return ok;
  };

  const toggleSaveCrop = async (cropId: string): Promise<boolean> => {
    if (!user?.id) {
      throw new Error('Please sign in to save crop listings.');
    }
    const currentlySaved = savedCropIds.includes(cropId);
    const nextSaved = await firebaseFirestoreService.toggleSaveCrop(
      user.id,
      cropId,
      currentlySaved
    );
    setSavedCropIds(prev => (nextSaved ? [...prev, cropId] : prev.filter(id => id !== cropId)));
    return nextSaved;
  };

  const isCropSaved = (cropId: string): boolean => {
    return savedCropIds.includes(cropId);
  };

  const markNotificationAsRead = async (id: string): Promise<void> => {
    await firebaseFirestoreService.markNotificationAsRead(id);
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = async (): Promise<void> => {
    if (!buyerId) return;
    await firebaseFirestoreService.markAllNotificationsRead(buyerId);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadNotifsCount = notifications.filter(n => !n.read).length;
  const totalAvailableCropsCount = crops.filter(
    c => c.status === 'Active' || c.status === 'Rescue Alert'
  ).length;
  const sentOffersCount = offers.length;
  const acceptedOffersCount = offers.filter(o => o.status === 'Accepted').length;
  const activeRequirementsCount = requirements.filter(r => r.status === 'Active').length;

  return (
    <BuyerContext.Provider
      value={{
        crops,
        offers,
        requirements,
        savedCropIds,
        notifications,
        farmers,
        unreadNotifsCount,
        totalAvailableCropsCount,
        sentOffersCount,
        acceptedOffersCount,
        activeRequirementsCount,
        isLoading,
        refreshData,
        submitOffer,
        cancelOffer,
        createRequirement,
        updateRequirement,
        deleteRequirement,
        toggleSaveCrop,
        isCropSaved,
        markNotificationAsRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </BuyerContext.Provider>
  );
};

export const useBuyer = (): BuyerContextType => {
  const context = useContext(BuyerContext);
  if (!context) {
    throw new Error('useBuyer must be used within a BuyerProvider');
  }
  return context;
};
