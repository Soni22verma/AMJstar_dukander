import { User } from './user.model';
import { generateEmailVerificationToken, verifyEmailToken } from '../../services/token.service';
import { emailService } from '../../services/email.service';
import { IUserUpdatePayload } from './user.types';

export class UserService {
  async getMe(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async updateProfile(userId: string, data: IUserUpdatePayload) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (data.name !== undefined) user.name = data.name;
    if (data.email !== undefined) {
      user.email = data.email;
      user.isEmailVerified = false;
    }
    if (data.phone !== undefined) {
      user.phone = data.phone;
      user.isPhoneVerified = true; 
    }
    if (data.avatar !== undefined) user.avatar = data.avatar;

    await user.save();
    return user;
  }

  async sendVerificationEmail(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');
    if (!user.email) throw new Error('No email found for user');

    const token = generateEmailVerificationToken(user.id, user.email);
    await emailService.sendVerificationEmail(user.email, token);
    return { message: 'Verification email sent' };
  }

  async verifyEmail(token: string) {
    try {
      const decoded = verifyEmailToken(token);
      const user = await User.findById(decoded.id);
      
      if (!user) throw new Error('User not found');
      if (user.email !== decoded.email) throw new Error('Email mismatch or token invalid');

      user.isEmailVerified = true;
      await user.save();
      
      return user;
    } catch (error) {
      throw new Error('Invalid or expired verification token');
    }
  }
}

export const userService = new UserService();
