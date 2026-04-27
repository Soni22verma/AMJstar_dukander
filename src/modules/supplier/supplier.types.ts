export enum SupplierTier {
  FREE = 'FREE',
  GOLD = 'GOLD',
  DIAMOND = 'DIAMOND',
  PLATINUM = 'PLATINUM'
}

export enum KYCStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED'
}

export enum OnboardingStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

export interface IBusinessDetails {
  address: string;
  pinCode?: string;
  state?: string;
  city?: string;
  gstin?: string;
  pan?: string;
  email?: string;
  about?: string;
  yearOfEstablishment?: string;
  ownerName?: string;
  isWomenEntrepreneur?: boolean;
  isFoodSupplier?: boolean;
  fssaiLicenseNumber?: string;
  fssaiCertificate?: string;
}

export interface IOnboardSupplierPayload {
  businessName: string;
  phone: string;
}

export interface ISelectTierPayload {
  tier: SupplierTier;
}
