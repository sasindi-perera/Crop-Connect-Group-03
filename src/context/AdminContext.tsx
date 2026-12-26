import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AdminFarmerUser,
  AdminBuyerUser,
  MarketPriceRecord,
  AdminComplaint,
  PlatformAnnouncement,
  PlatformStats,
  UserAccountStatus,
  BuyerVerificationStatus,
  ComplaintStatus,
} from '../types/admin';
import { CropListing, BuyerOffer } from '../types/farmer';
import { PurchaseRequirement } from '../types/buyer';
import { firebaseFirestoreService } from '../services/firebaseFirestoreService';
import { isLiveFirebaseConfigured } from '../services/firebaseConfig';
import { useAuth } from './AuthContext';

interface AdminContextType {
  farmers: AdminFarmerUser[];
  buyers: AdminBuyerUser[];
  crops: CropListing[];
  offers: BuyerOffer[];
  requirements: PurchaseRequirement[];
  prices: MarketPriceRecord[];
  complaints: AdminComplaint[];
  announcements: PlatformAnnouncement[];
  stats: PlatformStats;
  isLoading: boolean;
  refreshData: () => Promise<void>;
  updateFarmerStatus: (id: string, status: UserAccountStatus) => Promise<void>;
  updateFarmer: (id: string, updates: Partial<AdminFarmerUser>) => Promise<void>;
  updateBuyerVerification: (id: string, status: BuyerVerificationStatus) => Promise<void>;
  updateBuyer: (id: string, updates: Partial<AdminBuyerUser>) => Promise<void>;
  updateCropStatus: (id: string, status: CropListing['status']) => Promise<void>;
  removeCropListing: (id: string) => Promise<void>;
  addPriceRecord: (data: Omit<MarketPriceRecord, 'id'>) => Promise<void>;
  updatePriceRecord: (id: string, updates: Partial<MarketPriceRecord>) => Promise<void>;
  deletePriceRecord: (id: string) => Promise<void>;
  updateComplaintStatus: (id: string, status: ComplaintStatus, response?: string) => Promise<void>;
  createAnnouncement: (data: Omit<PlatformAnnouncement, 'id'>) => Promise<void>;
  updateAnnouncement: (id: string, updates: Partial<PlatformAnnouncement>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
}

const defaultStats: PlatformStats = {
  totalFarmers: 0,
  totalBuyers: 0,
  totalListings: 0,
  totalOffers: 0,
  totalRequirements: 0,
  pendingVerifications: 0,
  pendingComplaints: 0,
  totalVolumeListedKg: 0,
};

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [farmers, setFarmers] = useState<AdminFarmerUser[]>([]);
  const [buyers, setBuyers] = useState<AdminBuyerUser[]>([]);
  const [crops, setCrops] = useState<CropListing[]>([]);
  const [offers, setOffers] = useState<BuyerOffer[]>([]);
  const [requirements, setRequirements] = useState<PurchaseRequirement[]>([]);
  const [prices, setPrices] = useState<MarketPriceRecord[]>([]);
  const [complaints, setComplaints] = useState<AdminComplaint[]>([]);
  const [announcements, setAnnouncements] = useState<PlatformAnnouncement[]>([]);
  const [stats, setStats] = useState<PlatformStats>(defaultStats);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshData = useCallback(async () => {
    if (!isLiveFirebaseConfigured()) {
      setIsLoading(false);
      return;
    }

    try {
      // Public collections readable by all users
      const [cropsList, reqsList, pricesList, announcementsList] = await Promise.all([
        firebaseFirestoreService.getListings(),
        firebaseFirestoreService.getPurchaseRequirements(),
        firebaseFirestoreService.getCropPrices(),
        firebaseFirestoreService.getAnnouncements(),
      ]);

      setCrops(cropsList);
      setRequirements(reqsList);
      setPrices(pricesList);
      setAnnouncements(announcementsList);

      // Admin-only collections
      if (isAdmin) {
        const [farmersList, buyersList, offersList, complaintsList] = await Promise.all([
          firebaseFirestoreService.getFarmers().catch(() => [] as AdminFarmerUser[]),
          firebaseFirestoreService.getBuyers().catch(() => [] as AdminBuyerUser[]),
          firebaseFirestoreService.getAllOffers().catch(() => [] as BuyerOffer[]),
          firebaseFirestoreService.getComplaints().catch(() => [] as AdminComplaint[]),
        ]);

        setFarmers(farmersList);
        setBuyers(buyersList);
        setOffers(offersList);
        setComplaints(complaintsList);

        setStats({
          totalFarmers: farmersList.length,
          totalBuyers: buyersList.length,
          totalListings: cropsList.length,
          totalOffers: offersList.length,
          totalRequirements: reqsList.length,
          pendingVerifications: buyersList.filter(b => b.verificationStatus === 'Pending').length,
          pendingComplaints: complaintsList.filter(c => c.status === 'Pending').length,
          totalVolumeListedKg: cropsList.reduce((acc, c) => acc + (c.quantityKg || 0), 0),
        });
      } else {
        setFarmers([]);
        setBuyers([]);
        setOffers([]);
        setComplaints([]);
        setStats({
          ...defaultStats,
          totalListings: cropsList.length,
          totalRequirements: reqsList.length,
          totalVolumeListedKg: cropsList.reduce((acc, c) => acc + (c.quantityKg || 0), 0),
        });
      }
    } catch (e) {
      console.error('Failed to load admin data from Firestore:', e);
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const updateFarmerStatus = async (id: string, status: UserAccountStatus) => {
    await firebaseFirestoreService.updateUserAccountStatus(id, status);
    await refreshData();
  };

  const updateFarmer = async (id: string, updates: Partial<AdminFarmerUser>) => {
    await firebaseFirestoreService.updateFarmer(id, updates);
    await refreshData();
  };

  const updateBuyerVerification = async (id: string, status: BuyerVerificationStatus) => {
    await firebaseFirestoreService.updateBuyerVerification(id, status);
    await refreshData();
  };

  const updateBuyer = async (id: string, updates: Partial<AdminBuyerUser>) => {
    await firebaseFirestoreService.updateBuyer(id, updates);
    await refreshData();
  };

  const updateCropStatus = async (id: string, status: CropListing['status']) => {
    await firebaseFirestoreService.updateListing(id, { status });
    await refreshData();
  };

  const removeCropListing = async (id: string) => {
    await firebaseFirestoreService.deleteListing(id);
    await refreshData();
  };

  const addPriceRecord = async (data: Omit<MarketPriceRecord, 'id'>) => {
    await firebaseFirestoreService.addCropPrice(data);
    await refreshData();
  };

  const updatePriceRecord = async (id: string, updates: Partial<MarketPriceRecord>) => {
    await firebaseFirestoreService.updateCropPrice(id, updates);
    await refreshData();
  };

  const deletePriceRecord = async (id: string) => {
    await firebaseFirestoreService.deleteCropPrice(id);
    await refreshData();
  };

  const updateComplaintStatus = async (
    id: string,
    status: ComplaintStatus,
    response?: string
  ) => {
    await firebaseFirestoreService.updateComplaintStatus(id, status, response);
    await refreshData();
  };

  const createAnnouncement = async (data: Omit<PlatformAnnouncement, 'id'>) => {
    await firebaseFirestoreService.createAnnouncement(data);
    await refreshData();
  };

  const updateAnnouncement = async (id: string, updates: Partial<PlatformAnnouncement>) => {
    await firebaseFirestoreService.updateAnnouncement(id, updates);
    await refreshData();
  };

  const deleteAnnouncement = async (id: string) => {
    await firebaseFirestoreService.deleteAnnouncement(id);
    await refreshData();
  };

  return (
    <AdminContext.Provider
      value={{
        farmers,
        buyers,
        crops,
        offers,
        requirements,
        prices,
        complaints,
        announcements,
        stats,
        isLoading,
        refreshData,
        updateFarmerStatus,
        updateFarmer,
        updateBuyerVerification,
        updateBuyer,
        updateCropStatus,
        removeCropListing,
        addPriceRecord,
        updatePriceRecord,
        deletePriceRecord,
        updateComplaintStatus,
        createAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = (): AdminContextType => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
