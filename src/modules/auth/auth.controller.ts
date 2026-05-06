import { Request, Response } from 'express';
import { authService } from './auth.service';

export class AuthController {
  async sendOtp(req: Request, res: Response) {
    try {
      const { phone, email, companyName, mode } = req.body;
      if (!phone) {
        return res.status(400).json({ message: 'Phone number is required' });
      }

      await authService.sendOtp(phone);

      res.status(200).json({ message: 'OTP sent successfully' });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async verifyOtp(req: Request, res: Response) {
    try {
      const { phone, otp, email, companyName } = req.body;
      if (!phone || !otp) {
        return res.status(400).json({ message: 'Phone and OTP are required' });
      }

      const { token, user } = await authService.verifyOtp(phone, otp);

      // Set cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        path: '/',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });

      res.status(200).json({
        message: 'OTP verified successfully',
        user,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async changePhoneVerify(req: Request, res: Response) {
    try {
      const { phone, otp } = req.body;
      const userId = req.user!.id;
      
      if (!phone || !otp) {
        return res.status(400).json({ message: 'Phone and OTP are required' });
      }

      const { token, user } = await authService.changePhoneVerify(userId, phone, otp);

      // Set cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        path: '/',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });

      res.status(200).json({
        message: 'Phone number updated successfully',
        user,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async selectRole(req: Request, res: Response) {
    try {
      const { role } = req.body;
      // req.user is set by auth.middleware
      const userId = req.user!.id;

      if (!role) {
        return res.status(400).json({ message: 'Role is required' });
      }

      const result = await authService.selectRole(userId, role);

      // Overwrite the cookie with the freshly-issued token that carries the new role
      res.cookie('token', result.token, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        path: '/',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });

      res.status(200).json({
        message: 'Role updated successfully',
        ...result,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async adminLogin(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      const { token, user } = await authService.adminLogin(email, password);

      // Set cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        path: '/',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });

      res.status(200).json({
        message: 'Admin logged in successfully',
        user,
      });
    } catch (error: any) {
      res.status(401).json({ message: error.message });
    }
  }

  async logout(req: Request, res: Response) {
    res.clearCookie('token', {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/'
    });
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  }
}

export const authController = new AuthController();
