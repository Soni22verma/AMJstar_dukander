import { User } from '../user/user.model';
import { generateToken } from '../../services/token.service';
import { otpService } from '../../services/otp.service';
import { ROLES, UserRole } from '../../constants/roles';
import { emailService } from '../../services/email.service';
import bcrypt from 'bcrypt';

export class AuthService {
  async sendOtp(phone: string): Promise<void> {
    await otpService.sendOtp(phone);
  }

  /**
   * Request OTP for Supplier (sent to email)
   */
  async requestSupplierOtp(phone: string, email: string, companyName: string): Promise<void> {
    const otp = await otpService.sendOtp(email);
    try {
      await emailService.sendOtpEmail(email, otp);
      console.log(`[AUTH SERVICE] Supplier OTP sent to ${email} for ${phone}`);
    } catch (error: any) {
      console.error('[AUTH SERVICE] CRITICAL: Failed to send OTP email:', error);
      throw new Error(`Email server failed to send OTP. Server error: ${error.message}. Check your .env SMTP_PASS and ensure 2FA is enabled on the sender account.`);
    }
  }

  async verifyOtp(phone: string, otp: string) {
    const isValid = await otpService.verifyOtp(phone, otp);

    if (!isValid) {
      throw new Error('Invalid or expired OTP');
    }

    // Find or create user
    let user = await User.findOne({ phone });
    let isNewUser = false;

    if (!user) {
      user = await User.create({
        phone,
        role: ROLES.BUYER, // Default role
        isPhoneVerified: true,
      });
      isNewUser = true;
    } else {
      user.isPhoneVerified = true;
      await user.save();
    }

    // Generate JWT
    const token = generateToken({ id: user.id, role: user.role });

    return {
      token,
      isNewUser,
      user,
    };
  }

  async changePhoneVerify(userId: string, phone: string, otp: string) {
    const isValid = otpService.verifyOtp(phone, otp);
    if (!isValid) throw new Error('Invalid OTP');

    // Check if another user already has this phone
    const existingUser = await User.findOne({ phone, _id: { $ne: userId } });
    if (existingUser) throw new Error('This phone number is already registered with another account');

    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    user.phone = phone;
    user.isPhoneVerified = true;
    await user.save();

    // Generate a fresh token with the updated phone
    const token = generateToken({ id: user.id, role: user.role });

    return { token, user };
  }

  /**
   * Set user role (usually for first-time login)
   */
  async selectRole(userId: string, role: UserRole) {
    const validRoles = Object.values(ROLES);
    if (!validRoles.includes(role)) {
      throw new Error('Invalid role selected');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.role = role;
    await user.save();

    // Generate a fresh token with the new role
    const token = generateToken({ id: user.id, role: user.role });

    return { token, user };
  }

  /**
   * Admin Login with email/password
   */
  async adminLogin(email: string, password: string) {
    // Find user by email and include password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new Error('Invalid credentials');
    }

    if (user.role !== ROLES.ADMIN) {
      throw new Error('Access denied: Not an administrator');
    }

    if (!user.password) {
      throw new Error('Password not set for this account');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    const token = generateToken({ id: user.id, role: user.role });
    
    // Remove password from object before returning
    const userObj = user.toObject();
    delete userObj.password;

    return { token, user: userObj };
  }
}

export const authService = new AuthService();
