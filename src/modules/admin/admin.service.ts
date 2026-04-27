import { User } from '../user/user.model';
import { Supplier } from '../supplier/supplier.model';
import { Product, ProductStatus } from '../product/product.model';
import { productService } from '../product/product.service';
import { KYCStatus, OnboardingStatus } from '../supplier/supplier.types';
import { IAdminStats } from './admin.types';

export class AdminService {
  async getStats(): Promise<IAdminStats> {
    const [totalUsers, totalSuppliers, activeUsers] = await Promise.all([
      User.countDocuments(),
      Supplier.countDocuments(),
      User.countDocuments({ isActive: true }),
    ]);

    return {
      totalUsers,
      totalSuppliers,
      pendingVerifications: await Supplier.countDocuments({ 
        verifiedByAdmin: false, 
        onboardingStatus: OnboardingStatus.COMPLETED 
      }),
      pendingProducts: await Product.countDocuments({ status: ProductStatus.PENDING }),
      activeUsers,
    };
  }

  async getPendingProducts() {
    return await Product.find({ status: ProductStatus.PENDING })
      .populate('supplierId', 'businessName')
      .sort({ createdAt: -1 });
  }

  async getAllProducts() {
    return await Product.find({ status: ProductStatus.APPROVED })
      .populate('supplierId', 'businessName')
      .sort({ updatedAt: -1 });
  }

  async verifyProduct(productId: string, status: ProductStatus) {
    return await productService.verifyProduct(productId, status);
  }

  async getPendingSuppliers() {
    return Supplier.find({ 
      kycStatus: KYCStatus.PENDING,
      onboardingStatus: OnboardingStatus.COMPLETED
    }).populate('userId', 'name phone email');
  }

  async getAllSuppliers() {
    return Supplier.find({ 
      kycStatus: { $in: [KYCStatus.PENDING, KYCStatus.VERIFIED] },
      onboardingStatus: OnboardingStatus.COMPLETED
    }).populate('userId', 'name phone email').sort({ createdAt: -1 });
  }

  async verifySupplier(id: string, status: KYCStatus, reason?: string) {
    const supplier = await Supplier.findById(id);
    if (!supplier) throw new Error('Supplier profile not found');

    supplier.kycStatus = status;
    supplier.verifiedByAdmin = status === KYCStatus.VERIFIED;
    
    if (status === KYCStatus.VERIFIED) {
      supplier.isActive = true;
      supplier.onboardingStatus = OnboardingStatus.COMPLETED;
      supplier.rejectionReason = undefined;
    } else if (status === KYCStatus.REJECTED) {
      supplier.rejectionReason = reason;
      supplier.isActive = false;
    }

    await supplier.save();
    return supplier;
  }

  async getAllUsers() {
    const users = await User.find().sort({ createdAt: -1 }).lean();
    
    // Attach supplier business names where applicable
    const usersWithNames = await Promise.all(users.map(async (user) => {
      if (user.role === 'supplier') {
        const supplier = await Supplier.findOne({ userId: user._id }).select('businessName');
        if (supplier) {
          (user as any).name = supplier.businessName;
        }
      }
      return user;
    }));
    
    return usersWithNames;
  }

  async toggleUserStatus(userId: string, isActive: boolean) {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    user.isActive = isActive;
    await user.save();
    return user;
  }

  async getSupplierProducts(supplierId: string) {
    return await Product.find({ supplierId })
      .sort({ createdAt: -1 });
  }
}

export const adminService = new AdminService();
