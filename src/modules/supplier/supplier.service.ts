import { Supplier } from './supplier.model';
import { SupplierTier, OnboardingStatus, KYCStatus } from './supplier.types';
import mongoose from 'mongoose';
import { emailService } from '../../services/email.service';

const TIER_LIMITS = {
  [SupplierTier.FREE]: 5000,
  [SupplierTier.GOLD]: 5000,
  [SupplierTier.DIAMOND]: 10000, // Example premium limit
  [SupplierTier.PLATINUM]: 50000 // Example full feature limit
};

export const supplierService = {
  createProfile: async (userId: string, data: { businessName: string; phone: string; ownerName?: string; email?: string; isWomenEntrepreneur?: boolean }) => {
    const { businessName, phone, ownerName, email, isWomenEntrepreneur } = data;
    return await Supplier.findOneAndUpdate(
      { userId: new mongoose.Types.ObjectId(userId) },
      { 
        $set: {
          businessName,
          phone,
          'businessDetails.ownerName': ownerName,
          'businessDetails.email': email,
          'businessDetails.isWomenEntrepreneur': isWomenEntrepreneur,
          onboardingStatus: OnboardingStatus.IN_PROGRESS 
        }
      },
      { upsert: true, new: true }
    );
  },

  selectTier: async (userId: string, tier: SupplierTier) => {
    const maxProducts = TIER_LIMITS[tier] || 5000;
    return await Supplier.findOneAndUpdate(
      { userId: new mongoose.Types.ObjectId(userId) },
      { tier, maxProducts },
      { new: true }
    );
  },
  
  updateDraft: async (userId: string, details: any) => {
    return await Supplier.findOneAndUpdate(
      { userId: new mongoose.Types.ObjectId(userId) },
      { $set: { businessDetails: details } }, // Merging at the object level is often enough if details is full
      { new: true }
    );
  },

  submitKYC: async (userId: string, details: any) => {
    const supplier = await Supplier.findOneAndUpdate(
      { userId: new mongoose.Types.ObjectId(userId) },
      { 
        $set: {
          businessDetails: details,
          kycStatus: KYCStatus.PENDING,
          onboardingStatus: OnboardingStatus.COMPLETED
        }
      },
      { new: true }
    );

    if (supplier && details.email) {
      // Send onboarding confirmation email
      emailService.sendSupplierOnboardingEmail(details.email, details.ownerName || 'Supplier');
    }

    return supplier;
  },

  getProfile: async (userId: string) => {
    return await Supplier.findOne({ userId: new mongoose.Types.ObjectId(userId) });
  },

  verifySupplier: async (supplierId: string, status: KYCStatus) => {
    return await Supplier.findByIdAndUpdate(
      supplierId,
      { 
        kycStatus: status,
        isActive: status === KYCStatus.VERIFIED,
        verifiedByAdmin: status === KYCStatus.VERIFIED
      },
      { new: true }
    );
  }
};
