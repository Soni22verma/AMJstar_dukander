import { Request, Response } from 'express';
import { adminService } from './admin.service';

export class AdminController {
  async getStats(req: Request, res: Response) {
    try {
      const stats = await adminService.getStats();
      res.status(200).json({ success: true, stats });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getPendingSuppliers(req: Request, res: Response) {
    try {
      const suppliers = await adminService.getPendingSuppliers();
      res.status(200).json({ success: true, suppliers });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getAllSuppliers(req: Request, res: Response) {
    try {
      const suppliers = await adminService.getAllSuppliers();
      res.status(200).json({ success: true, suppliers });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async verifySupplier(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const { status, reason } = req.body;
      const supplier = await adminService.verifySupplier(id, status, reason);
      res.status(200).json({ success: true, supplier });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getAllUsers(req: Request, res: Response) {
    try {
      const users = await adminService.getAllUsers();
      res.status(200).json({ success: true, users });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async toggleUserStatus(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const { isActive } = req.body;
      const user = await adminService.toggleUserStatus(id, isActive);
      res.status(200).json({ success: true, user });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getPendingProducts(req: Request, res: Response) {
    try {
      const products = await adminService.getPendingProducts();
      res.status(200).json({ success: true, products });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getAllProducts(req: Request, res: Response) {
    try {
      const products = await adminService.getAllProducts();
      res.status(200).json({ success: true, products });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async verifyProduct(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const { status } = req.body;
      const product = await adminService.verifyProduct(id, status);
      res.status(200).json({ success: true, product });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getSupplierProducts(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const products = await adminService.getSupplierProducts(id);
      res.status(200).json({ success: true, products });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getPendingResellers(req: Request, res: Response) {
    try {
      const resellers = await adminService.getPendingResellers();
      res.status(200).json({ success: true, resellers });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getAllResellers(req: Request, res: Response) {
    try {
      const resellers = await adminService.getAllResellers();
      res.status(200).json({ success: true, resellers });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async verifyReseller(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const { status, reason } = req.body;
      const reseller = await adminService.verifyReseller(id, status, reason);
      res.status(200).json({ success: true, reseller });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}

export const adminController = new AdminController();
