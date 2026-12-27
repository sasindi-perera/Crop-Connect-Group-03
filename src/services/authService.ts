import { firebaseAuthService } from './firebaseAuthService';
import {
  UserProfile,
  FarmerRegistrationData,
  BuyerRegistrationData,
  LoginCredentials,
  AdminLoginCredentials,
  AuthResponse,
} from '../types/auth';

class AuthService {
  // Get current authenticated session synced with Firebase
  async getCurrentSession(): Promise<UserProfile | null> {
    return firebaseAuthService.getCurrentUser();
  }

  // Public Role Login (Farmer or Buyer) via Firebase Authentication
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;

    if (!email || !password) {
      return { success: false, message: 'Please enter both email and password.' };
    }

    if (!this.isValidEmail(email)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }

    try {
      const user = await firebaseAuthService.login(email, password);
      return {
        success: true,
        user,
        message: 'Login successful.',
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Invalid email or password. Please verify your credentials.',
      };
    }
  }

  // Admin Login verified against Firebase Auth + Firestore role === 'admin'
  // Admin accounts must be provisioned securely in Firebase Console / Admin SDK — never hardcoded in client code.
  async adminLogin(credentials: AdminLoginCredentials): Promise<AuthResponse> {
    const email = credentials.email.trim().toLowerCase();
    const { passphrase } = credentials;

    if (!email || !passphrase) {
      return {
        success: false,
        message: 'Admin email and password are required.',
      };
    }

    if (!this.isValidEmail(email)) {
      return {
        success: false,
        message: 'Please enter a valid administrative email address.',
      };
    }

    try {
      const user = await firebaseAuthService.adminLogin(email, passphrase);
      return {
        success: true,
        user,
        message: 'Admin authorization granted.',
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Administrative authorization failed.',
      };
    }
  }

  // Register Farmer in Firebase Auth + Firestore users collection
  async registerFarmer(data: FarmerRegistrationData): Promise<AuthResponse> {
    const validationError = this.validateFarmerData(data);
    if (validationError) {
      return { success: false, message: validationError };
    }

    try {
      const user = await firebaseAuthService.registerFarmer({
        name: data.fullName,
        email: data.email,
        phone: data.phoneNumber,
        password: data.password,
        district: data.district,
        village: data.village,
      });

      return {
        success: true,
        user,
        message: 'Farmer account created successfully.',
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Could not create farmer account.',
      };
    }
  }

  // Register Buyer in Firebase Auth + Firestore users & businesses collections
  async registerBuyer(data: BuyerRegistrationData): Promise<AuthResponse> {
    const validationError = this.validateBuyerData(data);
    if (validationError) {
      return { success: false, message: validationError };
    }

    try {
      const user = await firebaseAuthService.registerBuyer({
        businessName: data.businessName,
        ownerName: data.ownerName,
        email: data.email,
        phone: data.phoneNumber,
        password: data.password,
        district: data.district,
        businessAddress: data.businessAddress,
        businessType: data.businessType,
      });

      return {
        success: true,
        user,
        message: 'Buyer business account created successfully.',
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Could not create buyer account.',
      };
    }
  }

  // Update Profile in Firestore
  async updateProfile(userId: string, updates: Partial<UserProfile>): Promise<AuthResponse> {
    try {
      const user = await firebaseAuthService.updateProfile(userId, updates);
      return {
        success: true,
        user,
        message: 'Profile updated successfully.',
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Could not update profile.',
      };
    }
  }

  // Sign out from Firebase Auth
  async logout(): Promise<void> {
    await firebaseAuthService.logout();
  }

  // Password Reset via Firebase Auth
  async requestPasswordReset(email: string): Promise<AuthResponse> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !this.isValidEmail(cleanEmail)) {
      return { success: false, message: 'Please provide a valid registered email address.' };
    }

    try {
      await firebaseAuthService.resetPassword(cleanEmail);
      return {
        success: true,
        message: `Password reset instructions have been sent to ${cleanEmail}. Check your inbox.`,
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Unable to send password reset email.',
      };
    }
  }

  // Validations
  private validateFarmerData(data: FarmerRegistrationData): string | null {
    if (!data.fullName || data.fullName.trim().length < 2) return 'Please enter your full name.';
    if (!data.phoneNumber || !this.isValidSriLankanPhone(data.phoneNumber)) {
      return 'Please enter a valid 10-digit Sri Lankan phone number (e.g. 0771234567).';
    }
    if (!data.email || !this.isValidEmail(data.email)) return 'Please enter a valid email address.';
    if (!data.password || data.password.length < 6) return 'Password must be at least 6 characters long.';
    if (data.password !== data.confirmPassword) return 'Passwords do not match.';
    if (!data.district) return 'Please select your district.';
    if (!data.village || data.village.trim().length < 2) return 'Please enter your village or farming division.';
    return null;
  }

  private validateBuyerData(data: BuyerRegistrationData): string | null {
    if (!data.businessName || data.businessName.trim().length < 2) return 'Please enter your registered business name.';
    if (!data.ownerName || data.ownerName.trim().length < 2) return 'Please enter the owner or manager name.';
    if (!data.phoneNumber || !this.isValidSriLankanPhone(data.phoneNumber)) {
      return 'Please enter a valid 10-digit Sri Lankan phone number (e.g. 0719876543).';
    }
    if (!data.email || !this.isValidEmail(data.email)) return 'Please enter a valid business email address.';
    if (!data.password || data.password.length < 6) return 'Password must be at least 6 characters long.';
    if (data.password !== data.confirmPassword) return 'Passwords do not match.';
    if (!data.businessAddress || data.businessAddress.trim().length < 5) return 'Please enter your complete business address.';
    if (!data.district) return 'Please select your operating district.';
    if (!data.businessType) return 'Please select your business type.';
    return null;
  }

  private isValidEmail(email: string): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  private isValidSriLankanPhone(phone: string): boolean {
    const clean = phone.replace(/[\s-]/g, '');
    return /^(?:0|\+94)7[0-9]{8}$/.test(clean);
  }
}

export const authService = new AuthService();
