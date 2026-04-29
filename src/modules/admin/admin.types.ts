import { UserRole } from '../../constants/roles';
import { KYCStatus } from '../supplier/supplier.types';

export interface IAdminStats {
  totalUsers: number;
  totalSuppliers: number;
  totalResellers: number;
  pendingVerifications: number;
  pendingResellers: number;
  pendingProducts: number;
  activeUsers: number;
}

export interface IVerifySupplierPayload {
  status: KYCStatus;
}

export interface IToggleUserStatusPayload {
  isActive: boolean;
}
