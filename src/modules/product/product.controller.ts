import { Request, Response } from 'express';
import { productService } from './product.service';
import { ProductStatus } from './product.model';
import { supplierService } from '../supplier/supplier.service';

export const productController = {
  create: async (req: Request, res: Response) => {
    try {
      // In a real app, we'd find the supplier profile associated with req.user.id
      // For now, we assume the req.user is the supplier.
      // We'll need a way to get the actual supplierId from the Supplier model
      const userId = req.user!.id;
      const profile = await supplierService.getProfile(userId);
      
      if (!profile) {
        return res.status(403).json({ message: 'Supplier profile not found' });
      }

      const product = await productService.createProduct(profile._id as string, req.body);
      res.status(201).json({ success: true, product });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getMyProducts: async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const profile = await supplierService.getProfile(userId);
      
      if (!profile) {
        return res.status(403).json({ message: 'Supplier profile not found' });
      }

      const products = await productService.getSupplierProducts(profile._id as string);
      res.json({ success: true, products });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAllPublic: async (req: Request, res: Response) => {
    try {
      const { category } = req.query;
      const filters = category ? { category: category as string } : {};
      const products = await productService.getPublicProducts(filters);
      res.json({ success: true, products });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Admin only
  verify: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const product = await productService.verifyProduct(id, status as ProductStatus);
      res.json({ success: true, product });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};
