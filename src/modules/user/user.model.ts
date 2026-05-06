import mongoose, { Schema, Document } from 'mongoose';
import { ROLES, UserRole } from '../../constants/roles';

export interface IUser extends Document {
  phone: string;
  name?: string;
  companyName?: string;
  email?: string;
  role?: UserRole;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  isActive: boolean;
  avatar?: string;
  password?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
    },
    companyName: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true, // Allows multiple users to not have an email
      trim: true,
      lowercase: true,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
    },
    isPhoneVerified: {
      type: Boolean,
      default: false,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    password: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);

export const User = mongoose.model<IUser>('User', userSchema);
