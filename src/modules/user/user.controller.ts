import { Request, Response } from 'express';
import { userService } from './user.service';

export class UserController {
  async getMe(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const user = await userService.getMe(userId);
      res.status(200).json({ user });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async updateProfile(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { name, email, phone, avatar } = req.body;
      const user = await userService.updateProfile(userId, { name, email, phone, avatar });
      res.status(200).json({
        message: 'Profile updated successfully',
        user,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async sendVerificationEmail(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const response = await userService.sendVerificationEmail(userId);
      res.status(200).json(response);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async verifyEmail(req: Request, res: Response) {
    try {
      const { token } = req.query;
      const user = await userService.verifyEmail(token as string);
      res.status(200).json({ message: 'Email verified successfully', user });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
}

export const userController = new UserController();
