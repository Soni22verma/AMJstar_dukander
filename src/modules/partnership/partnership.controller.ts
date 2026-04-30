import { Request, Response } from 'express';
import { partnershipService } from './partnership.service';
import { Reseller } from '../reseller/reseller.model';
import { Supplier } from '../supplier/supplier.model';
import { Product } from '../product/product.model';
import { PartnershipStatus } from './partnership.types';

export const requestProductPartnership = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required' });

    const reseller = await Reseller.findOne({ user: userId });
    if (!reseller) return res.status(404).json({ message: 'Reseller profile not found' });
    if (reseller.status !== 'APPROVED') return res.status(403).json({ message: 'Your reseller account must be approved first' });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    let existing = await partnershipService.getExistingRequest(reseller._id, productId);
    if (existing) {
      if (existing.status === PartnershipStatus.PENDING) return res.status(409).json({ message: 'You already have a pending request for this product' });
      if (existing.status === PartnershipStatus.APPROVED) return res.status(409).json({ message: 'This product is already in your store' });

      existing = await partnershipService.updateExistingRequest(existing);
      return res.json({ message: 'Re-request sent to supplier', partnership: existing });
    }

    const partnership = await partnershipService.createRequest(reseller._id, product.supplierId, productId);
    res.status(201).json({ message: 'Request sent to supplier successfully', partnership });
  } catch (error: any) {
    console.error('requestProductPartnership error:', error);
    if (error.code === 11000) return res.status(409).json({ message: 'A request for this product already exists' });
    res.status(500).json({ message: 'Failed to send request' });
  }
};

export const getMyPartnershipRequests = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });
    const reseller = await Reseller.findOne({ user: userId });
    if (!reseller) return res.status(404).json({ message: 'Reseller profile not found' });

    const requests = await partnershipService.getResellerRequests(reseller._id);
    res.json({ requests });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch requests' });
  }
};

export const getResellerRequests = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const supplier = await Supplier.findOne({ userId });
    if (!supplier) return res.status(404).json({ message: 'Supplier profile not found' });

    const requests = await partnershipService.getSupplierIncomingRequests(supplier._id);
    res.json({ requests });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch reseller requests' });
  }
};

export const respondToResellerRequest = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { partnershipId } = req.params;
    const { action, rejectionReason } = req.body;

    if (!Object.values(PartnershipStatus).includes(action)) {
      return res.status(400).json({ message: 'action must be APPROVED or REJECTED' });
    }

    const supplier = await Supplier.findOne({ userId });
    if (!supplier) return res.status(404).json({ message: 'Supplier profile not found' });

    try {
      const partnership = await partnershipService.respondToRequest(
        partnershipId as string, 
        supplier._id, 
        action as string, 
        rejectionReason as string | undefined
      );
      if (!partnership) return res.status(404).json({ message: 'Request not found' });
      res.json({ message: `Request ${action.toLowerCase()} successfully`, partnership });
    } catch (e: any) {
      return res.status(400).json({ message: e.message });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to respond to request' });
  }
};

export const getResellerPartners = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const supplier = await Supplier.findOne({ userId });
    if (!supplier) return res.status(404).json({ message: 'Supplier profile not found' });

    const partners = await partnershipService.getSupplierPartners(supplier._id as any);
    res.json({ partners });
  } catch (error) {
    console.error('Error fetching supplier partners:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateResellerCustomization = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const reseller = await Reseller.findOne({ user: userId });
    if (!reseller) return res.status(404).json({ message: 'Reseller profile not found' });

    const { partnershipId } = req.params;
    const { customTitle, customDescription, highlights, sellingPrice, visible } = req.body;

    const updated = await partnershipService.updateResellerCustomization(
      partnershipId as string,
      reseller._id as any,
      { customTitle, customDescription, highlights, sellingPrice, visible }
    );

    if (!updated) return res.status(404).json({ message: 'Partnership request not found' });
    
    res.json({ message: 'Customizations updated successfully', partnership: updated });
  } catch (error) {
    console.error('Error updating customizations:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
