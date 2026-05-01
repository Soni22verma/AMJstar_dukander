import mongoose from 'mongoose';
import crypto from 'crypto';
import { Supplier } from './supplier.model';
import { SupplierToken } from './supplier.token.model';
import { User } from '../user/user.model';
import { SupplierTier, OnboardingStatus, KYCStatus } from './supplier.types';
import { emailService } from '../../services/email.service';

const TIER_LIMITS = {
  [SupplierTier.FREE]: 5000,
  [SupplierTier.GOLD]: 5000,
  [SupplierTier.DIAMOND]: 10000, // Example premium limit
  [SupplierTier.PLATINUM]: 50000 // Example full feature limit
};

export const supplierService = {
  createProfile: async (userId: string, data: { businessName: string; phone: string; ownerName?: string; email?: string }) => {
    const { businessName, phone, ownerName, email } = data;
    return await Supplier.findOneAndUpdate(
      { userId: new mongoose.Types.ObjectId(userId) },
      { 
        $set: {
          businessName,
          phone,
          'businessDetails.ownerName': ownerName,
          'businessDetails.email': email,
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
  },

  requestEmailChange: async (userId: string, newEmail: string) => {
    const supplier = await Supplier.findOne({ userId: new mongoose.Types.ObjectId(userId) });
    if (!supplier) throw new Error('Supplier profile not found');

    if (supplier.businessDetails?.email === newEmail) {
      throw new Error('New email must be different from current email');
    }

    // Cleanup existing email change requests for this supplier
    await SupplierToken.deleteMany({ supplierId: supplier._id, type: 'EMAIL_CHANGE' });

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await SupplierToken.create({
      supplierId: supplier._id,
      token,
      type: 'EMAIL_CHANGE',
      payload: { newEmail },
      expiresAt
    });

    await emailService.sendEmailUpdateVerification(
      newEmail, 
      token, 
      supplier.businessDetails?.ownerName || 'Supplier'
    );

    return { success: true, message: 'Verification link sent to new email address' };
  },

  verifyEmailChange: async (token: string) => {
    const tokenDoc = await SupplierToken.findOne({ token, type: 'EMAIL_CHANGE' });
    if (!tokenDoc) throw new Error('Invalid or expired verification link');

    const supplier = await Supplier.findById(tokenDoc.supplierId);
    if (!supplier) throw new Error('Supplier profile not found');

    const oldEmail = supplier.businessDetails?.email;
    const newEmail = tokenDoc.payload.newEmail;
    if (!newEmail) throw new Error('New email address not found in verification token');

    await Supplier.findByIdAndUpdate(supplier._id, {
      $set: { 'businessDetails.email': newEmail }
    });

    await User.findByIdAndUpdate(supplier.userId, {
      $set: { email: newEmail }
    });

    if (oldEmail) {
      await emailService.sendEmailUpdateConfirmation(
        oldEmail,
        newEmail,
        supplier.businessDetails?.ownerName || 'Supplier'
      );
    }

    await SupplierToken.findByIdAndDelete(tokenDoc._id);

    return { success: true, message: 'Email address updated successfully' };
  },

  requestPhoneChange: async (userId: string, newPhone: string) => {
    const supplier = await Supplier.findOne({ userId: new mongoose.Types.ObjectId(userId) });
    if (!supplier) throw new Error('Supplier profile not found');

    if (supplier.phone === newPhone) {
      throw new Error('New phone number must be different from current phone number');
    }

    // Cleanup existing phone change requests for this supplier
    await SupplierToken.deleteMany({ supplierId: supplier._id, type: 'PHONE_CHANGE' });

    // Use dummy OTP as requested
    const otp = '123456';
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await SupplierToken.create({
      supplierId: supplier._id,
      otp,
      type: 'PHONE_CHANGE',
      payload: { newPhone },
      expiresAt
    });

    // LOG OTP for testing (In production, send via SMS gateway)
    console.log(`[PHONE_UPDATE] OTP for ${newPhone}: ${otp}`);

    return { success: true, message: 'OTP sent to your new phone number' };
  },

  verifyPhoneChange: async (userId: string, otp: string) => {
    const supplier = await Supplier.findOne({ userId: new mongoose.Types.ObjectId(userId) });
    if (!supplier) throw new Error('Supplier profile not found');

    const tokenDoc = await SupplierToken.findOne({ 
      supplierId: supplier._id, 
      otp, 
      type: 'PHONE_CHANGE' 
    });

    if (!tokenDoc) throw new Error('Invalid or expired OTP');

    const newPhone = tokenDoc.payload.newPhone;
    if (!newPhone) throw new Error('New phone number not found in verification token');

    // 1. Update Supplier Profile
    await Supplier.findByIdAndUpdate(supplier._id, {
      $set: { phone: newPhone }
    });

    // 2. Update User Record
    await User.findByIdAndUpdate(supplier.userId, {
      $set: { phone: newPhone }
    });

    // 3. Cleanup token
    await SupplierToken.findByIdAndDelete(tokenDoc._id);

    return { success: true, message: 'Phone number updated successfully' };
  }
};
