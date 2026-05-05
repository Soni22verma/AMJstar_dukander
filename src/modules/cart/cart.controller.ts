import { Request, Response } from 'express';
import { cartService } from './cart.service';

class CartController {
  async getCart(req: any, res: Response) {
    try {
      const cart = await cartService.getCart(req.user.id);
      res.json(cart);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async addToCart(req: any, res: Response) {
    try {
      const cart = await cartService.addToCart(req.user.id, req.body);
      res.json(cart);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async updateQuantity(req: any, res: Response) {
    try {
      const { productId, quantity } = req.body;
      const cart = await cartService.updateQuantity(req.user.id, productId, quantity);
      res.json(cart);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async removeFromCart(req: any, res: Response) {
    try {
      const { productId } = req.params;
      const cart = await cartService.removeFromCart(req.user.id, productId);
      res.json(cart);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
}

export const cartController = new CartController();
