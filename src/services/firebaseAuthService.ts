import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  User as FirebaseUser,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  Unsubscribe,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { Platform } from 'react-native';
import { UserProfile, UserRole } from '../types/auth';
import { auth, db, isLiveFirebaseConfigured } from './firebaseConfig';

export const STORAGE_KEY_CURRENT_USER = '@cropconnect_current_user';

export interface RegistrationFarmerData {
  name: string;
  email: string;
  phone: string;
  password: string;
  district: string;
  village: string;
}

export interface RegistrationBuyerData {
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  password: string;
  district: string;
  businessAddress: string;
  businessType: string;
  brnNumber?: string;
}

const stripUndefined = <T extends Record<string, any>>(obj: T): Record<string, any> => {
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleaned[key] = value;
    }
  }
  return cleaned;
};

const mapFirebaseAuthError = (err: any): string => {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please verify your credentials.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/user-disabled':
      return 'This account has been suspended. Please contact platform support.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in the Firebase Console.';
    default:
      return err?.message || 'Authentication failed. Please try again.';
  }
};

const mapDocToUserProfile = (uid: string, email: string | null, data: Record<string, any>): UserProfile => ({
  id: uid,
  email: email || data.email || '',
  name: data.fullName || data.name || 'User',
  role: (data.role as UserRole) || 'farmer',
  phone: data.phone || '',
  district: data.district || '',
  village: data.village,
  businessName: data.businessName,
  businessAddress: data.businessAddress,
  businessType: data.businessType,
  adminDepartment: data.adminDepartment,
  bio: data.bio,
  avatarUrl: data.profileImage || data.avatarUrl,
  isProfileComplete: Boolean(data.isProfileComplete ?? true),
  createdAt: data.createdAt || new Date().toISOString(),
});

class FirebaseAuthService {
  private currentUser: UserProfile | null = null;

  private ensureConfigured() {
    if (!isLiveFirebaseConfigured()) {
      throw new Error(
        'Firebase is not configured. Check your .env file for EXPO_PUBLIC_FIREBASE_* values.'
      );
    }
  }

  private isSSR(): boolean {
    return Platform.OS === 'web' && typeof window === 'undefined';
  }

  // Subscribe to Firebase Auth state changes and keep local cache synced
  onAuthStateChange(callback: (user: UserProfile | null) => void): Unsubscribe {
    if (this.isSSR() || !isLiveFirebaseConfigured()) {
      callback(null);
      return () => { };
    }

    return onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (!fbUser) {
        this.currentUser = null;
        try {
          await AsyncStorage.removeItem(STORAGE_KEY_CURRENT_USER);
        } catch { }
        callback(null);
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
        if (userDoc.exists()) {
          const profile = mapDocToUserProfile(fbUser.uid, fbUser.email, userDoc.data());
          this.currentUser = profile;
          await AsyncStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(profile));
          callback(profile);
          return;
        }
      } catch (err: any) {
        console.warn('Failed to fetch user profile from Firestore:', err?.message);
      }

    });
  }

  // --- 1. FARMER REGISTRATION ---
  async registerFarmer(data: RegistrationFarmerData): Promise<UserProfile> {
    this.ensureConfigured();
    try {
      const cred = await createUserWithEmailAndPassword(auth, data.email.trim(), data.password);
      const uid = cred.user.uid;
      const createdAt = new Date().toISOString();

      const profileData = {
        uid,
        fullName: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim(),
        role: 'farmer',
        district: data.district,
        village: data.village.trim(),
        profileImage:
          'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&w=400&q=80',
        accountStatus: 'Active',
        isProfileComplete: false,
        createdAt,
      };

      await setDoc(doc(db, 'users', uid), profileData);

      const user = mapDocToUserProfile(uid, cred.user.email, profileData);
      this.currentUser = user;
      await AsyncStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
      return user;
    } catch (err: any) {
      throw new Error(mapFirebaseAuthError(err));
    }
  }

  // --- 2. BUYER REGISTRATION ---
  async registerBuyer(data: RegistrationBuyerData): Promise<UserProfile> {
    this.ensureConfigured();
    try {
      const cred = await createUserWithEmailAndPassword(auth, data.email.trim(), data.password);
      const uid = cred.user.uid;
      const createdAt = new Date().toISOString();

      const profileData = {
        uid,
        fullName: data.ownerName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim(),
        role: 'buyer',
        district: data.district,
        businessName: data.businessName.trim(),
        businessAddress: data.businessAddress.trim(),
        businessType: data.businessType,
        profileImage: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80',
        accountStatus: 'Active',
        isProfileComplete: false,
        createdAt,
      };

      const businessData = {
        ownerId: uid,
        businessName: data.businessName.trim(),
        ownerName: data.ownerName.trim(),
        businessType: data.businessType,
        phone: data.phone.trim(),
        email: data.email.trim().toLowerCase(),
        address: data.businessAddress.trim(),
        district: data.district,
        verificationStatus: 'Pending',
        brnNumber: data.brnNumber || 'PV-PENDING',
        documentsSubmitted: 'Pending upload',
        offersCount: 0,
        requirementsCount: 0,
        createdAt,
      };

      await setDoc(doc(db, 'users', uid), profileData);
      // Create business record after users/{uid} exists so Firestore isBuyer() rule passes
      await setDoc(doc(db, 'businesses', uid), businessData);

      const user = mapDocToUserProfile(uid, cred.user.email, profileData);
      this.currentUser = user;
      await AsyncStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
      return user;
    } catch (err: any) {
      throw new Error(mapFirebaseAuthError(err));
    }
  }

  // --- 3. LOGIN (Farmer / Buyer / Admin with real Firebase profile check) ---
  async login(email: string, pass: string): Promise<UserProfile> {
    this.ensureConfigured();
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
      const userDoc = await getDoc(doc(db, 'users', cred.user.uid));

      if (!userDoc.exists()) {
        await signOut(auth);
        throw new Error('Account profile not found in database. Please contact support.');
      }

      const data = userDoc.data();
      if (data.accountStatus === 'Suspended') {
        await signOut(auth);
        throw new Error('Your account has been suspended. Please contact platform support.');
      }

      const user = mapDocToUserProfile(cred.user.uid, cred.user.email, data);
      this.currentUser = user;
      await AsyncStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
      return user;
    } catch (err: any) {
      if (err?.message?.includes('suspended') || err?.message?.includes('profile not found')) {
        throw err;
      }
      throw new Error(mapFirebaseAuthError(err));
    }
  }

  // --- 4. ADMIN LOGIN WITH FIRESTORE ROLE VERIFICATION ---
  async adminLogin(email: string, pass: string): Promise<UserProfile> {
    this.ensureConfigured();
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
      const userDoc = await getDoc(doc(db, 'users', cred.user.uid));

      if (!userDoc.exists()) {
        await signOut(auth);
        throw new Error('Access Denied: Administrative profile record not found.');
      }

      const data = userDoc.data();
      if (data.role !== 'admin') {
        await signOut(auth);
        throw new Error('Access Denied: Account lacks administrative privileges.');
      }

      if (data.accountStatus === 'Suspended') {
        await signOut(auth);
        throw new Error('Access Denied: Administrative account is suspended.');
      }

      const user = mapDocToUserProfile(cred.user.uid, cred.user.email, data);
      this.currentUser = user;
      await AsyncStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
      return user;
    } catch (err: any) {
      if (err?.message?.includes('Access Denied')) {
        throw err;
      }
      throw new Error(mapFirebaseAuthError(err));
    }
  }

  // --- 5. LOGOUT ---
  async logout(): Promise<void> {
    if (isLiveFirebaseConfigured()) {
      await signOut(auth);
    }
    this.currentUser = null;
    await AsyncStorage.removeItem(STORAGE_KEY_CURRENT_USER);
  }

  // --- 6. PASSWORD RESET ---
  async resetPassword(email: string): Promise<void> {
    this.ensureConfigured();
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err: any) {
      throw new Error(mapFirebaseAuthError(err));
    }
  }

  // --- 7. CURRENT USER ---
  async getCurrentUser(): Promise<UserProfile | null> {
    if (this.isSSR()) return null;

    const fbUser = auth.currentUser;
    if (fbUser) {
      try {
        const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
        if (userDoc.exists()) {
          const profile = mapDocToUserProfile(fbUser.uid, fbUser.email, userDoc.data());
          this.currentUser = profile;
          await AsyncStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(profile));
          return profile;
        }
      } catch (err: any) {
        console.warn('Could not refresh profile from Firestore:', err?.message);
      }
    }

    if (this.currentUser) return this.currentUser;

    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_CURRENT_USER);
      if (stored) {
        this.currentUser = JSON.parse(stored) as UserProfile;
        return this.currentUser;
      }
    } catch { }

    return null;
  }

  // --- 8. UPDATE PROFILE ---
  async updateProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    this.ensureConfigured();

    const baseUser = await this.getCurrentUser();
    if (!baseUser || baseUser.id !== userId) {
      throw new Error('No active authenticated session for this user.');
    }

    const updated: UserProfile = {
      ...baseUser,
      ...updates,
      role: baseUser.role, // Never allow client-side role modification
      isProfileComplete: true,
    };

    const firestoreUpdates = stripUndefined({
      fullName: updated.name,
      phone: updated.phone,
      district: updated.district,
      village: updated.village,
      businessName: updated.businessName,
      businessAddress: updated.businessAddress,
      businessType: updated.businessType,
      bio: updated.bio,
      profileImage: updated.avatarUrl,
      isProfileComplete: true,
    });

    await updateDoc(doc(db, 'users', userId), firestoreUpdates);

    this.currentUser = updated;
    await AsyncStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(updated));
    return updated;
  }
}

export const firebaseAuthService = new FirebaseAuthService();
