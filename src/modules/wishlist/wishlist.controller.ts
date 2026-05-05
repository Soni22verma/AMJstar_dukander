import { Request, Response } from 'express';
import wishlistService from './wishlist.service';

class WishlistController {
  async getWishlist(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const wishlist = await wishlistService.getWishlist(userId);
      res.status(200).json(wishlist);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async toggleWishlist(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const { productId } = req.body;
      
      if (!productId) {
        return res.status(400).json({ message: 'Product ID is required' });
      }

      const wishlist = await wishlistService.toggleWishlist(userId, productId);
      res.status(200).json(wishlist);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async clearWishlist(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      await wishlistService.clearWishlist(userId);
      res.status(200).json({ message: 'Wishlist cleared successfully' });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
}

export default new WishlistController();
