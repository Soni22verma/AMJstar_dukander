import mongoose, { Schema, Document } from 'mongoose';

export interface ISupplierToken extends Document {
  supplierId: mongoose.Types.ObjectId;
  token?: string;
  otp?: string;
  type: 'EMAIL_CHANGE' | 'PHONE_CHANGE';
  payload: {
    newEmail?: string;
    newPhone?: string;
  };
  expiresAt: Date;
}

const supplierTokenSchema = new Schema<ISupplierToken>({
  supplierId: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
  token: { type: String, unique: true, sparse: true },
  otp: { type: String },
  type: { type: String, enum: ['EMAIL_CHANGE', 'PHONE_CHANGE'], required: true },
  payload: {
    newEmail: { type: String },
    newPhone: { type: String }
  },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
}, { timestamps: true });

export const SupplierToken = mongoose.model<ISupplierToken>('SupplierToken', supplierTokenSchema);
