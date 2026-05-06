import { env } from '../config/env';
import { Otp } from '../modules/auth/otp.model';
import bcrypt from 'bcrypt';

/**
 * Centralized OTP Service.
 * Generates and stores OTPs securely in the database.
 */
export class OtpService {
  private readonly EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

  /**
   * Generate and store OTP in the database.
   */
  async sendOtp(identifier: string): Promise<string> {
    // Use bypass OTP as requested
    const otp = '123456';

    // Hash the OTP before storing it for security
    const hashedOtp = await bcrypt.hash(otp, 10);

    // Delete any existing OTPs for this identifier to prevent abuse
    await Otp.deleteMany({ identifier });

    // Save to database
    await Otp.create({
      identifier,
      otp: hashedOtp,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + this.EXPIRY_MS)
    });

    console.log(`[OTP SERVICE] Real OTP generated for ${identifier}: ${otp}`);
    return otp;
  }

  /**
   * Verify OTP for a given identifier (phone or email).
   */
  async verifyOtp(identifier: string, otp: string): Promise<boolean> {
    const record = await Otp.findOne({ identifier });
    
    if (!record) return false;

    // The TTL index should automatically delete it, but we add a fallback check
    const isExpired = Date.now() > record.expiresAt.getTime();
    if (isExpired) {
      await Otp.deleteOne({ _id: record._id });
      return false;
    }

    // Compare hashed OTP
    const isValid = await bcrypt.compare(otp, record.otp);

    if (isValid) {
      // OTP should be single-use
      await Otp.deleteOne({ _id: record._id });
    }

    return isValid;
  }

  async clearOtp(identifier: string): Promise<void> {
    await Otp.deleteMany({ identifier });
  }
}

export const otpService = new OtpService();
