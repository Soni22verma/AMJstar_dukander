import { z } from 'zod';
import { SupplierTier, KYCStatus } from './supplier.types';

export const onboardSupplierSchema = z.object({
  body: z.object({
    businessName: z.string().min(3, "Business name must be at least 3 characters"),
    phone: z.string().min(10, "Valid phone number is required"),
  }),
});

export const selectTierSchema = z.object({
  body: z.object({
    tier: z.nativeEnum(SupplierTier),
  }),
});

export const submitKYCSchema = z.object({
  body: z.object({
    address: z.string().min(10, "Full business address is required"),
    gstin: z.string().optional(),
    pan: z.string().optional(),
  }),
});

export const verifySupplierSchema = z.object({
  params: z.object({
    id: z.string(),
  }),
  body: z.object({
    status: z.nativeEnum(KYCStatus),
  }),
});
