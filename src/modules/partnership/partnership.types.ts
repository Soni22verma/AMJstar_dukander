export enum PartnershipStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface IPartnershipRequest {
  productId: string;
  action: 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
}
