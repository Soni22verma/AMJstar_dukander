import { Request, Response } from 'express';
import { categoryService } from './category.service';

export const categoryController = {
  create: async (req: Request, res: Response) => {
    try {
      const { name, image } = req.body;
      const category = await categoryService.create(name, image);
      res.status(201).json({ success: true, category });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAll: async (req: Request, res: Response) => {
    try {
      const categories = await categoryService.getAll();
      res.json({ success: true, categories });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const category = await categoryService.update(id as string, req.body);
      res.json({ success: true, category });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await categoryService.delete(id as string);
      res.json({ success: true, message: 'Category deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};
