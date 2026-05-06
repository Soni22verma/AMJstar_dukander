import { Request, Response } from 'express';
import mongoose from 'mongoose';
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

      const product = await productService.createProduct(profile._id!.toString(), req.body);
      res.status(201).json({ success: true, product });
    } catch (error: any) {
      console.error('❌ [Product Creation Error]', error);
      res.status(500).json({ success: false, message: error.message, details: error.errors });
    }
  },

  getMyProducts: async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const profile = await supplierService.getProfile(userId);
      
      if (!profile) {
        return res.status(403).json({ message: 'Supplier profile not found' });
      }

      const products = await productService.getSupplierProducts(profile._id!.toString());
      console.log(`[getMyProducts] User: ${userId}, Supplier: ${profile._id}, Found: ${products.length}`);
      res.json({ success: true, products });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAllPublic: async (req: Request, res: Response) => {
    try {
      const { category, subcategory } = req.query;
      const filters: any = {};
      if (category) filters.category = category as string;
      if (subcategory) filters.subcategoryName = subcategory as string;
      const products = await productService.getPublicProducts(filters);
      res.json({ success: true, products });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      if (!mongoose.Types.ObjectId.isValid(id as string)) {
        return res.status(400).json({ success: false, message: 'Invalid Product ID format' });
      }

      const product = await productService.getProductById(id as string);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      res.json({ success: true, product });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Admin only
  verify: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const product = await productService.verifyProduct(id as string, status as ProductStatus);
      res.json({ success: true, product });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const profile = await supplierService.getProfile(userId);
      
      if (!profile) {
        return res.status(403).json({ message: 'Supplier profile not found' });
      }

      const product = await productService.updateProduct(id as string, profile._id!.toString(), req.body);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found or not owned by you' });
      }
      res.json({ success: true, product });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const profile = await supplierService.getProfile(userId);
      
      if (!profile) {
        return res.status(403).json({ message: 'Supplier profile not found' });
      }

      const result = await productService.deleteProduct(id as string, profile._id!.toString());
      if (!result) {
        return res.status(404).json({ success: false, message: 'Product not found or not owned by you' });
      }
      res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};
