import { Request, Response } from 'express';
import { Reseller } from './reseller.model';
import { User } from '../user/user.model';

export const onboardReseller = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    let reseller = await Reseller.findOne({ user: userId });

    if (reseller) {
      // If previously rejected and submitting final step, reset status to PENDING
      if (reseller.status === 'REJECTED' && req.body.step === 7) {
        reseller.status = 'PENDING';
        reseller.rejectionReason = undefined;
      }
      reseller.set(req.body);
      await reseller.save();
    } else {
      reseller = await Reseller.create({
        user: userId,
        ...req.body
      });
    }

    res.json({ message: 'Reseller profile saved', reseller });
  } catch (error: any) {
    console.error('Onboard reseller error:', error);
    res.status(500).json({ message: 'Error onboarding reseller' });
  }
};

export const getResellerProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const reseller = await Reseller.findOne({ user: userId }).populate('user', '-password');
    if (!reseller) return res.status(404).json({ message: 'Reseller profile not found' });

    res.json(reseller);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching reseller profile' });
  }
};
export const updateResellerProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const reseller = await Reseller.findOne({ user: userId });
    if (!reseller) return res.status(404).json({ message: 'Reseller profile not found' });

    // If email is being updated, also update the main User document
    if (req.body.email && req.body.email !== reseller.email) {
      await User.findByIdAndUpdate(userId, { 
        email: req.body.email,
        isEmailVerified: false 
      });
    }

    // If phone is being updated, also update the main User document
    if (req.body.phone && req.body.phone !== (reseller as any).phone) {
      await User.findByIdAndUpdate(userId, { 
        phone: req.body.phone,
        isPhoneVerified: false 
      });
    }

    // Sync fullName with User name
    if (req.body.fullName) {
      await User.findByIdAndUpdate(userId, { name: req.body.fullName });
    }

    reseller.set(req.body);
    await reseller.save();

    res.json({ message: 'Reseller profile updated', reseller });
  } catch (error: any) {
    res.status(500).json({ message: 'Error updating reseller profile' });
  }
};
