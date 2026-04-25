import { z } from 'zod';
import { ROLES } from '../../constants/roles';

export const sendOtpSchema = z.object({
  body: z.object({
    phone: z.string().min(10, "Valid phone number is required"),
  }),
});

export const verifyOtpSchema = z.object({
  body: z.object({
    phone: z.string().min(10, "Valid phone number is required"),
    otp: z.string().length(6, "OTP must be 6 digits"),
  }),
});

export const selectRoleSchema = z.object({
  body: z.object({
    role: z.enum([ROLES.BUYER, ROLES.SUPPLIER, ROLES.RESELLER]),
  }),
});

export const adminLoginSchema = z.object({
  body: z.object({
    email: z.string().email("Valid email is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  }),
});
