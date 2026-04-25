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
    address: z.string().min(5, "Full business address is required"),
    pinCode: z.string().min(6, "Valid PIN code is required"),
    state: z.string().min(2, "State is required"),
    city: z.string().min(2, "City is required"),
    email: z.string().email("Valid email is required"),
    ownerName: z.string().min(2, "Owner name is required").optional(),
    gstin: z.string().optional(),
    pan: z.string().optional(),
    about: z.string().optional(),
    yearOfEstablishment: z.string().optional(),
    isWomenEntrepreneur: z.boolean().optional(),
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
