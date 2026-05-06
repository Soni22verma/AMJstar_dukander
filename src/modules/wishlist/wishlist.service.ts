import Wishlist from './wishlist.model';
import mongoose from 'mongoose';

class WishlistService {
  async getWishlist(userId: string) {
    let wishlist = await Wishlist.findOne({ userId }).populate({
      path: 'products',
      populate: { path: 'supplierId', select: 'businessName' }
    });
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId, products: [] });
    }
    return wishlist;
  }

  async toggleWishlist(userId: string, productId: string) {
    let wishlist = await Wishlist.findOne({ userId });
    
    if (!wishlist) {
      wishlist = await Wishlist.create({ 
        userId, 
        products: [new mongoose.Types.ObjectId(productId)] 
      });
      return wishlist.populate({
        path: 'products',
        populate: { path: 'supplierId', select: 'businessName' }
      });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      throw new Error('Invalid Product ID');
    }

    const prodId = new mongoose.Types.ObjectId(productId);
    const exists = wishlist.products.some(id => id.toString() === productId);

    if (exists) {
      (wishlist.products as any).pull(prodId);
    } else {
      (wishlist.products as any).addToSet(prodId);
    }

    await wishlist.save();
    return wishlist.populate({
      path: 'products',
      populate: { path: 'supplierId', select: 'businessName' }
    });
  }

  async clearWishlist(userId: string) {
    return await Wishlist.findOneAndUpdate(
      { userId },
      { products: [] },
      { new: true }
    );
  }
}

export default new WishlistService();
