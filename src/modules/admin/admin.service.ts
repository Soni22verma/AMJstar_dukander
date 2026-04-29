import { User } from '../user/user.model';
import { Supplier } from '../supplier/supplier.model';
import { Product, ProductStatus } from '../product/product.model';
import { Reseller } from '../reseller/reseller.model';
import { productService } from '../product/product.service';
import { emailService } from '../../services/email.service';
import { KYCStatus, OnboardingStatus } from '../supplier/supplier.types';
import { IAdminStats } from './admin.types';

export class AdminService {
  async getStats(): Promise<IAdminStats> {
    const [
      totalUsers, 
      totalSuppliers, 
      totalResellers, 
      activeUsers, 
      pendingSuppliers, 
      pendingResellers, 
      pendingProducts
    ] = await Promise.all([
      User.countDocuments(),
      Supplier.countDocuments(),
      Reseller.countDocuments(),
      User.countDocuments({ isActive: true }),
      Supplier.countDocuments({ 
        verifiedByAdmin: false, 
        onboardingStatus: OnboardingStatus.COMPLETED 
      }),
      Reseller.countDocuments({ status: 'PENDING' }),
      Product.countDocuments({ status: ProductStatus.PENDING })
    ]);

    return {
      totalUsers,
      totalSuppliers,
      totalResellers,
      pendingVerifications: pendingSuppliers + pendingResellers,
      pendingResellers,
      pendingProducts,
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

  async getPendingResellers() {
    return await Reseller.find({ status: 'PENDING' })
      .populate('user', 'name phone email');
  }

  async getAllResellers() {
    return await Reseller.find({ status: { $in: ['APPROVED', 'REJECTED', 'PENDING'] } })
      .populate('user', 'name phone email')
      .sort({ createdAt: -1 });
  }

  async verifyReseller(id: string, status: 'APPROVED' | 'REJECTED', reason?: string) {
    const reseller = await Reseller.findById(id).populate('user', 'email name');
    if (!reseller) throw new Error('Reseller profile not found');

    reseller.status = status;
    if (status === 'APPROVED') {
      reseller.rejectionReason = undefined;

      // Send approval email
      const email = (reseller as any).email || (reseller.user as any)?.email;
      const name = (reseller as any).fullName || (reseller.user as any)?.name || 'Reseller';
      
      if (email) {
        console.log(`Sending approval email to reseller: ${email}`);
        await emailService.sendResellerApprovalEmail(email, name);
      }
    } else if (status === 'REJECTED') {
      reseller.rejectionReason = reason;
    }

    await reseller.save();
    return reseller;
  }
}

export const adminService = new AdminService();
