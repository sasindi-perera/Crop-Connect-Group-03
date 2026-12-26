import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CropListing,
  BuyerLead,
  BuyerOffer,
  FarmerNotification,
} from '../types/farmer';
import { firebaseFirestoreService } from '../services/firebaseFirestoreService';
import { isLiveFirebaseConfigured } from '../services/firebaseConfig';
import { useAuth } from './AuthContext';

interface FarmerContextType {
  crops: CropListing[];
  buyers: BuyerLead[];
  offers: BuyerOffer[];
  notifications: FarmerNotification[];
  unreadNotifsCount: number;
  totalActiveCrops: number;
  totalOffersReceived: number;
  isLoading: boolean;
  refreshData: () => Promise<void>;
  addCrop: (data: Omit<CropListing, 'id' | 'createdAt' | 'viewsCount' | 'offersCount'>) => Promise<CropListing>;
  updateCrop: (id: string, updates: Partial<CropListing>) => Promise<CropListing | null>;
  deleteCrop: (id: string) => Promise<boolean>;
  respondToOffer: (offerId: string, decision: 'Accepted' | 'Rejected') => Promise<boolean>;
  markNotificationAsRead: (id: string) => Promise<void>;
  sendBuyerEnquiry: (buyerId: string, message: string, cropName: string) => Promise<boolean>;
}

const FarmerContext = createContext<FarmerContextType | undefined>(undefined);

export const FarmerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const farmerId = user?.role === 'farmer' ? user.id : undefined;

  const [crops, setCrops] = useState<CropListing[]>([]);
  const [buyers, setBuyers] = useState<BuyerLead[]>([]);
  const [offers, setOffers] = useState<BuyerOffer[]>([]);
  const [notifications, setNotifications] = useState<FarmerNotification[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshData = useCallback(async () => {
    if (!isLiveFirebaseConfigured()) {
      setIsLoading(false);
      return;
    }

    try {
      const cropsList = await firebaseFirestoreService.getListings();
      setCrops(farmerId ? cropsList.filter(c => c.farmerId === farmerId) : cropsList);

      if (user) {
        const buyersList = await firebaseFirestoreService.getBuyerLeads().catch(err => {
          console.warn('Could not load buyer businesses:', err?.message);
          return [] as BuyerLead[];
        });
        setBuyers(buyersList);
      } else {
        setBuyers([]);
      }

      if (farmerId) {
        const [offersList, notifsList] = await Promise.all([
          firebaseFirestoreService.getFarmerOffers(farmerId).catch(err => {
            console.warn('Could not load farmer offers:', err?.message);
            return [] as BuyerOffer[];
          }),
          firebaseFirestoreService.getNotifications(farmerId).catch(err => {
            console.warn('Could not load farmer notifications:', err?.message);
            return [] as FarmerNotification[];
          }),
        ]);
        setOffers(offersList);
        setNotifications(notifsList);
      } else {
        setOffers([]);
        setNotifications([]);
      }
    } catch (e) {
      console.error('Failed to load farmer data from Firestore:', e);
    } finally {
      setIsLoading(false);
    }
  }, [farmerId, user]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Real-time Firestore listeners for active farmer session
  useEffect(() => {
    if (!isLiveFirebaseConfigured() || !farmerId) return;

    const unsubListings = firebaseFirestoreService.onListingsSnapshot(allListings => {
      setCrops(allListings.filter(c => c.farmerId === farmerId));
    });

    const unsubOffers = firebaseFirestoreService.onFarmerOffersSnapshot(farmerId, list => {
      setOffers(list);
    });

    const unsubNotifs = firebaseFirestoreService.onNotificationsSnapshot(farmerId, list => {
      setNotifications(list);
    });

    return () => {
      unsubListings();
      unsubOffers();
      unsubNotifs();
    };
  }, [farmerId]);

  const addCrop = async (
    data: Omit<CropListing, 'id' | 'createdAt' | 'viewsCount' | 'offersCount'>
  ): Promise<CropListing> => {
    if (!user?.id) {
      throw new Error('You must be signed in as a farmer to publish a crop listing.');
    }
    const newCrop = await firebaseFirestoreService.createListing({
      ...data,
      farmerId: user.id,
      farmerName: data.farmerName || user.name,
      farmerPhone: data.farmerPhone || user.phone,
    });
    await refreshData();
    return newCrop;
  };

  const updateCrop = async (
    id: string,
    updates: Partial<CropListing>
  ): Promise<CropListing | null> => {
    const updated = await firebaseFirestoreService.updateListing(id, updates);
    await refreshData();
    return updated;
  };

  const deleteCrop = async (id: string): Promise<boolean> => {
    const ok = await firebaseFirestoreService.deleteListing(id);
    await refreshData();
    return ok;
  };

  const respondToOffer = async (
    offerId: string,
    decision: 'Accepted' | 'Rejected'
  ): Promise<boolean> => {
    const ok = await firebaseFirestoreService.respondToOffer(offerId, decision);
    await refreshData();
    return ok;
  };

  const markNotificationAsRead = async (id: string): Promise<void> => {
    await firebaseFirestoreService.markNotificationAsRead(id);
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  };

  const sendBuyerEnquiry = async (
    buyerId: string,
    message: string,
    cropName: string
  ): Promise<boolean> => {
    await firebaseFirestoreService.createNotification({
      recipientId: buyerId,
      type: 'enquiry',
      title: `Enquiry about ${cropName}`,
      message: `${user?.name || 'A farmer'}: ${message}`,
    });
    return true;
  };

  const unreadNotifsCount = notifications.filter(n => !n.read).length;
  const totalActiveCrops = crops.filter(c => c.status === 'Active' || c.status === 'Rescue Alert').length;
  const totalOffersReceived = offers.length;

  return (
    <FarmerContext.Provider
      value={{
        crops,
        buyers,
        offers,
        notifications,
        unreadNotifsCount,
        totalActiveCrops,
        totalOffersReceived,
        isLoading,
        refreshData,
        addCrop,
        updateCrop,
        deleteCrop,
        respondToOffer,
        markNotificationAsRead,
        sendBuyerEnquiry,
      }}
    >
      {children}
    </FarmerContext.Provider>
  );
};

export const useFarmer = (): FarmerContextType => {
  const context = useContext(FarmerContext);
  if (!context) {
    throw new Error('useFarmer must be used within a FarmerProvider');
  }
  return context;
};
