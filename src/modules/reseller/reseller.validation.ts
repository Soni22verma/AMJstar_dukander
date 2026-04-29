import { z } from 'zod';

export const onboardResellerSchema = z.object({
  body: z.object({
    fullName: z.string().optional(),
    email: z.string().email('Invalid email address').optional(),
    storeName: z.string().min(2, 'Store name must be at least 2 characters').optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    address: z.string().optional(),
    profileType: z.enum(['Individual Reseller', 'Business Reseller']).optional(),
    profileDescription: z.string().optional(),
    profileImage: z.string().optional(),
    
    platforms: z.array(z.string()).optional(),
    socialLinks: z.record(z.string(), z.string()).optional(),
    primarySellingMethod: z.enum(['Direct to customers', 'To retailers/shopkeepers', 'Both']).optional(),
    monthlyVolume: z.enum(['0–50 orders', '50–200', '200–500', '500+']).optional(),
    reach: z.enum(['Local', 'State', 'Pan India', 'International']).optional(),
    
    experience: z.enum(['Beginner', '1–2 years', '3+ years']).optional(),
    soldBefore: z.boolean().optional(),
    
    accountName: z.string().optional(),
    accountNumber: z.string().optional(),
    ifscCode: z.string().optional(),
    bankName: z.string().optional(),
    panNumber: z.string().optional(),
    gstNumber: z.string().optional(),
    
    idProofUrl: z.string().optional(),
    termsAccepted: z.boolean().optional(),
    commissionPolicyAccepted: z.boolean().optional(),
    paymentTermsAccepted: z.boolean().optional(),
    
    subscriptionPlan: z.enum(['Starter', 'Basic', 'Standard', 'Premium']).optional(),
    
    step: z.number().optional()
  })
});
