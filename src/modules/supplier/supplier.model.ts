import mongoose, { Schema, Document } from 'mongoose';
import { SupplierTier, KYCStatus, OnboardingStatus, IBusinessDetails } from './supplier.types';

export interface ISupplier extends Document {
  userId: mongoose.Types.ObjectId;
  businessName: string;
  phone: string;
  tier: SupplierTier;
  maxProducts: number;
  kycStatus: KYCStatus;
  onboardingStatus: OnboardingStatus;
  isActive: boolean;
  verifiedByAdmin: boolean;
  rejectionReason: string | undefined;
  businessDetails?: IBusinessDetails;
  createdAt: Date;
  updatedAt: Date;
}

const supplierSchema = new Schema<ISupplier>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  businessName: { type: String, required: true },
  phone: { type: String, required: true },
  tier: {
    type: String,
    enum: Object.values(SupplierTier),
    default: SupplierTier.FREE
  },
  maxProducts: { type: Number, default: 5000 },
  kycStatus: {
    type: String,
    enum: Object.values(KYCStatus),
    default: KYCStatus.PENDING
  },
  onboardingStatus: {
    type: String,
    enum: Object.values(OnboardingStatus),
    default: OnboardingStatus.NOT_STARTED
  },
  isActive: { type: Boolean, default: false },
  verifiedByAdmin: { type: Boolean, default: false },
  rejectionReason: { type: String },
  businessDetails: {
    address: String,
    pinCode: String,
    state: String,
    city: String,
    gstin: String,
    pan: String,
    email: String,
    about: String,
    yearOfEstablishment: String,
    ownerName: String,
    isWomenEntrepreneur: { type: Boolean, default: false },
    isFoodSupplier: { type: Boolean, default: false },
    fssaiLicenseNumber: String,
    fssaiCertificate: String
  }
}, { timestamps: true });

export const Supplier = mongoose.model<ISupplier>('Supplier', supplierSchema);
