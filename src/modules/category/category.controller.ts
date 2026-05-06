import { Request, Response } from 'express';
import { categoryService } from './category.service';

export const categoryController = {
  create: async (req: Request, res: Response) => {
    try {
      const { name, image, subcategories } = req.body;
      const category = await categoryService.createWithSubcategories(name, image, subcategories);
      res.status(201).json({ success: true, category });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAll: async (req: Request, res: Response) => {
    try {
      const categories = await categoryService.getAllWithSubcategories();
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
  },

  createSubcategory: async (req: Request, res: Response) => {
    try {
      const { categoryId } = req.params;
      const { name } = req.body;
      const subcategory = await categoryService.createSubcategory(categoryId as string, name);
      res.status(201).json({ success: true, subcategory });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateSubcategory: async (req: Request, res: Response) => {
    try {
      const { subId } = req.params;
      const subcategory = await categoryService.updateSubcategory(subId as string, req.body);
      res.json({ success: true, subcategory });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteSubcategory: async (req: Request, res: Response) => {
    try {
      const { subId } = req.params;
      await categoryService.deleteSubcategory(subId as string);
      res.json({ success: true, message: 'Subcategory deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};
