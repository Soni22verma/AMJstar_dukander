import Cart, { ICart } from './cart.model';

class CartService {
  async getCart(userId: string) {
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = await Cart.create({ userId, items: [] });
    }
    return cart;
  }

  async addToCart(userId: string, itemData: any) {
    const cart = await this.getCart(userId);
    const existingIndex = cart.items.findIndex(
      (item) => item.productId.toString() === itemData.productId
    );

    if (existingIndex > -1) {
      const item = cart.items[existingIndex];
      if (item) item.quantity += itemData.quantity;
    } else {
      cart.items.push(itemData);
    }

    return await cart.save();
  }

  async updateQuantity(userId: string, productId: string, quantity: number) {
    const cart = await Cart.findOne({ userId });
    if (!cart) throw new Error('Cart not found');

    const item = cart.items.find((i) => i.productId.toString() === productId);
    if (item) {
      item.quantity = quantity;
      return await cart.save();
    }
    throw new Error('Item not found in cart');
  }

  async removeFromCart(userId: string, productId: string) {
    const cart = await Cart.findOne({ userId });
    if (!cart) throw new Error('Cart not found');

    cart.items = cart.items.filter((i) => i.productId.toString() !== productId) as any;
    return await cart.save();
  }

  async clearCart(userId: string) {
    const cart = await Cart.findOne({ userId });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
  }
}

export const cartService = new CartService();
