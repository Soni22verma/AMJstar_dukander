import { z } from 'zod';
import { KYCStatus } from '../supplier/supplier.types';

export const verifySupplierSchema = z.object({
  body: z.object({
    status: z.enum([KYCStatus.VERIFIED, KYCStatus.REJECTED]),
  }),
});

export const toggleUserStatusSchema = z.object({
  body: z.object({
    isActive: z.boolean(),
  }),
});
