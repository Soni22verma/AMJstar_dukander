import { z } from 'zod';
import { KYCStatus } from '../supplier/supplier.types';

export const verifySupplierSchema = z.object({
  body: z.object({
    status: z.enum([KYCStatus.VERIFIED, KYCStatus.REJECTED]),
    reason: z.string().optional(),
  }),
});

export const verifyResellerSchema = z.object({
  body: z.object({
    status: z.enum(['APPROVED', 'REJECTED']),
    reason: z.string().optional(),
  }),
});

export const toggleUserStatusSchema = z.object({
  body: z.object({
    isActive: z.boolean(),
  }),
});
