import { Request, Response } from 'express';
import { bannerService } from './banner.service';

class BannerController {
  async create(req: Request, res: Response) {
    try {
      const banner = await bannerService.createBanner(req.body);
      res.status(201).json({ success: true, data: banner });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const banners = await bannerService.getAllBanners();
      res.status(200).json({ success: true, data: banners });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getActive(req: Request, res: Response) {
    try {
      const banners = await bannerService.getActiveBanners();
      res.status(200).json({ success: true, data: banners });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const banner = await bannerService.updateBanner(id, req.body);
      if (!banner) {
        return res.status(404).json({ success: false, message: 'Banner not found' });
      }
      res.status(200).json({ success: true, data: banner });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const banner = await bannerService.deleteBanner(id);
      if (!banner) {
        return res.status(404).json({ success: false, message: 'Banner not found' });
      }
      res.status(200).json({ success: true, message: 'Banner deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}

export const bannerController = new BannerController();
