import { env } from '../config/env';

/**
 * Centralized OTP Service.
 * In production, replace the mock with MSG91, Twilio, or Fast2SMS.
 */
export class OtpService {
  private otpStore: Map<string, string> = new Map();

  /**
   * Generate and "send" OTP.
   * Dev mode: always uses bypass OTP '123456'.
   * Prod mode: generate random 6-digit OTP and send via SMS.
   */
  async sendOtp(phone: string): Promise<void> {
    const isDev = env.NODE_ENV === 'development';

    if (isDev) {
      console.log(`[OTP SERVICE] Dev mode — bypass OTP for ${phone}: 123456`);
      this.otpStore.set(phone, '123456');
      return;
    }

    // Production: generate real OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    this.otpStore.set(phone, otp);

    // TODO: Plug in SMS provider (MSG91 / Twilio / Fast2SMS)
    // await smsProvider.send(phone, `Your AMJ OTP is: ${otp}`);
    console.log(`[OTP SERVICE] OTP sent to ${phone}`);
  }

  /**
   * Verify OTP for a given phone number.
   */
  verifyOtp(phone: string, otp: string): boolean {
    const isDev = env.NODE_ENV === 'development';

    // Dev bypass
    if (isDev && otp === '123456') return true;

    const stored = this.otpStore.get(phone);
    if (!stored) return false;

    const isValid = stored === otp;

    // Invalidate OTP after use (one-time use)
    if (isValid) {
      this.otpStore.delete(phone);
    }

    return isValid;
  }

  /**
   * Clear OTP for a phone (useful if user requests resend)
   */
  clearOtp(phone: string): void {
    this.otpStore.delete(phone);
  }
}

export const otpService = new OtpService();
