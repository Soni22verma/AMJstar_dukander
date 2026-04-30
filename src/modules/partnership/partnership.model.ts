import mongoose, { Document, Schema } from 'mongoose';

export interface IPartnership extends Document {
  reseller: mongoose.Types.ObjectId;
  supplier: mongoose.Types.ObjectId;
  product: mongoose.Types.ObjectId;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  requestedAt: Date;
  respondedAt?: Date;
  // Reseller Product Customizations
  customTitle?: string;
  customDescription?: string;
  highlights?: string[];
  sellingPrice?: number;
  visible?: boolean;
}

const partnershipSchema = new Schema<IPartnership>({
  reseller: { type: Schema.Types.ObjectId, ref: 'Reseller', required: true },
  supplier: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
  rejectionReason: { type: String },
  requestedAt: { type: Date, default: Date.now },
  respondedAt: { type: Date },
  customTitle: { type: String },
  customDescription: { type: String },
  highlights: [{ type: String }],
  sellingPrice: { type: Number },
  visible: { type: Boolean, default: true }
}, { timestamps: true });

partnershipSchema.index({ reseller: 1, product: 1 }, { unique: true });

export const Partnership = mongoose.model<IPartnership>('Partnership', partnershipSchema);
