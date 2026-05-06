import { Product, ProductStatus, IProduct } from './product.model';
import { Subcategory } from '../category/subcategory.model';
import mongoose from 'mongoose';

export const productService = {
  createProduct: async (supplierId: string, data: Partial<IProduct>) => {
    // Check if supplier has 4 or more approved products
    const approvedCount = await Product.countDocuments({
      supplierId: new mongoose.Types.ObjectId(supplierId),
      status: ProductStatus.APPROVED
    });

    const status = approvedCount >= 4 ? ProductStatus.APPROVED : ProductStatus.PENDING;

    return await Product.create({
      ...data,
      supplierId: new mongoose.Types.ObjectId(supplierId),
      status
    });
  },

  getSupplierProducts: async (supplierId: string) => {
    return await Product.find({ 
      supplierId: new mongoose.Types.ObjectId(supplierId) 
    }).sort({ createdAt: -1 });
  },

  getPublicProducts: async (filters: any = {}) => {
    const query: any = { status: ProductStatus.APPROVED };

    if (filters.category) {
      query.category = filters.category;
    }

    // Resolve subcategory name to subcategoryId
    if (filters.subcategoryName) {
      const sub = await Subcategory.findOne({ name: filters.subcategoryName });
      if (sub) {
        query.subcategoryId = sub._id;
      } else {
        // No matching subcategory found — return empty
        return [];
      }
    }

    return await Product.find(query).populate({ 
      path: 'supplierId', 
      select: 'businessName phone businessDetails userId',
      populate: { path: 'userId', select: 'name email phone' }
    });
  },

  getProductById: async (productId: string) => {
    return await Product.findById(productId).populate('supplierId', 'businessName tier verifiedByAdmin phone');
  },

  // Admin: Approve a product with "0 to 1" batch logic
  verifyProduct: async (productId: string, status: ProductStatus) => {
    const product = await Product.findById(productId);
    if (!product) throw new Error('Product not found');

    product.status = status;
    await product.save();

    // 0 to 1 APPROACH:
    // If we just approved a product, check if this supplier now has "Trusted" status
    if (status === ProductStatus.APPROVED) {
      const approvedCount = await Product.countDocuments({
        supplierId: product.supplierId,
        status: ProductStatus.APPROVED
      });

      // Threshold: If 4 products are approved, auto-approve the rest of the pending ones
      if (approvedCount >= 4) {
        await Product.updateMany(
          { 
            supplierId: product.supplierId, 
            status: ProductStatus.PENDING 
          },
          { status: ProductStatus.APPROVED }
        );
      }
    }

    return product;
  },

  updateProduct: async (productId: string, supplierId: string, data: Partial<IProduct>) => {
    return await Product.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(productId),
        supplierId: new mongoose.Types.ObjectId(supplierId)
      },
      { ...data, updatedAt: new Date() },
      { new: true }
    );
  },

  deleteProduct: async (productId: string, supplierId: string) => {
    return await Product.findOneAndDelete({
      _id: new mongoose.Types.ObjectId(productId),
      supplierId: new mongoose.Types.ObjectId(supplierId)
    });
  }
};
