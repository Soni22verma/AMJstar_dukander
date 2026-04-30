import { Partnership } from './partnership.model';
import { PartnershipStatus } from './partnership.types';
import { Types } from 'mongoose';

export const partnershipService = {
  createRequest: async (resellerId: Types.ObjectId, supplierId: Types.ObjectId, productId: string) => {
    return await Partnership.create({
      reseller: resellerId,
      supplier: supplierId,
      product: productId,
    });
  },

  getExistingRequest: async (resellerId: Types.ObjectId, productId: string) => {
    return await Partnership.findOne({ reseller: resellerId, product: productId });
  },

  updateExistingRequest: async (existingRequest: any) => {
    existingRequest.status = PartnershipStatus.PENDING;
    existingRequest.rejectionReason = undefined;
    existingRequest.requestedAt = new Date();
    existingRequest.respondedAt = undefined;
    await existingRequest.save();
    return existingRequest;
  },

  getResellerRequests: async (resellerId: Types.ObjectId) => {
    return await Partnership.find({ reseller: resellerId })
      .populate('product', 'name images basePrice category moq unit')
      .populate('supplier', 'businessName phone businessDetails')
      .sort({ requestedAt: -1 });
  },

  getSupplierIncomingRequests: async (supplierId: Types.ObjectId) => {
    return await Partnership.find({ supplier: supplierId })
      .populate('product', 'name images basePrice category moq unit')
      .populate({
        path: 'reseller',
        select: 'fullName storeName email reach city state profileType',
        populate: { path: 'user', select: 'name email phone' }
      })
      .sort({ requestedAt: -1 });
  },

  getSupplierPartners: async (supplierId: Types.ObjectId) => {
    return await Partnership.find({ supplier: supplierId, status: PartnershipStatus.APPROVED })
      .populate('product', 'name images basePrice category moq unit')
      .populate({
        path: 'reseller',
        select: 'fullName storeName email reach city state profileType',
        populate: { path: 'user', select: 'name email phone' }
      })
      .sort({ respondedAt: -1 });
  },

  respondToRequest: async (partnershipId: string, supplierId: Types.ObjectId, action: string, rejectionReason?: string) => {
    const partnership = await Partnership.findOne({ _id: partnershipId, supplier: supplierId });
    if (!partnership) return null;
    
    if (partnership.status !== PartnershipStatus.PENDING) {
      throw new Error('This request has already been responded to');
    }

    partnership.status = action as PartnershipStatus;
    partnership.respondedAt = new Date();
    if (action === PartnershipStatus.REJECTED && rejectionReason) {
      partnership.rejectionReason = rejectionReason;
    }
    await partnership.save();
    return partnership;
  },

  updateResellerCustomization: async (partnershipId: string, resellerId: Types.ObjectId, updates: any) => {
    const partnership = await Partnership.findOne({ _id: partnershipId, reseller: resellerId });
    if (!partnership) return null;

    if (updates.customTitle !== undefined) partnership.customTitle = updates.customTitle;
    if (updates.customDescription !== undefined) partnership.customDescription = updates.customDescription;
    if (updates.highlights !== undefined) partnership.highlights = updates.highlights;
    if (updates.sellingPrice !== undefined) partnership.sellingPrice = updates.sellingPrice;
    if (updates.visible !== undefined) partnership.visible = updates.visible;

    await partnership.save();
    return partnership;
  }
};
