import mongoose, { Document, Schema } from 'mongoose';

export interface IReseller extends Document {
  user: mongoose.Types.ObjectId;
  fullName?: string;
  email?: string;
  storeName: string;
  city?: string;
  state?: string;
  country?: string;
  address?: string;
  profileType: string;
  profileDescription?: string;
  profileImage?: string;
  
  platforms: string[];
  socialLinks: Record<string, string>;
  primarySellingMethod: string;
  monthlyVolume: string;
  reach: string;
  
  experience: string;
  soldBefore: boolean;
  
  accountName?: string;
  accountNumber?: string;
  ifscCode?: string;
  bankName?: string;
  panNumber?: string;
  gstNumber?: string;
  
  idProofUrl?: string;
  termsAccepted: boolean;
  commissionPolicyAccepted: boolean;
  paymentTermsAccepted: boolean;
  
  subscriptionPlan: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string | undefined;
  step: number;
}

const resellerSchema = new Schema<IReseller>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  fullName: { type: String },
  email: { type: String },
  storeName: { type: String },
  city: { type: String },
  state: { type: String },
  country: { type: String, default: 'India' },
  address: { type: String },
  profileType: { type: String, enum: ['Individual Reseller', 'Business Reseller'] },
  profileDescription: { type: String },
  profileImage: { type: String },
  
  platforms: [{ type: String }],
  socialLinks: { type: Map, of: String },
  primarySellingMethod: { type: String, enum: ['Direct to customers', 'To retailers/shopkeepers', 'Both'] },
  monthlyVolume: { type: String, enum: ['0–50 orders', '50–200', '200–500', '500+'] },
  reach: { type: String, enum: ['Local', 'State', 'Pan India', 'International'] },
  
  experience: { type: String, enum: ['Beginner', '1–2 years', '3+ years'] },
  soldBefore: { type: Boolean },
  
  accountName: { type: String },
  accountNumber: { type: String },
  ifscCode: { type: String },
  bankName: { type: String },
  panNumber: { type: String },
  gstNumber: { type: String },
  
  idProofUrl: { type: String },
  termsAccepted: { type: Boolean, default: false },
  commissionPolicyAccepted: { type: Boolean, default: false },
  paymentTermsAccepted: { type: Boolean, default: false },
  
  subscriptionPlan: { type: String, enum: ['Starter', 'Basic', 'Standard', 'Premium'], default: 'Starter' },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
  rejectionReason: { type: String },
  step: { type: Number, default: 1 }
}, { timestamps: true });

export const Reseller = mongoose.model<IReseller>('Reseller', resellerSchema);
