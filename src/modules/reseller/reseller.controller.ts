import { Request, Response } from 'express';
import { Reseller } from './reseller.model';

export const onboardReseller = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    let reseller = await Reseller.findOne({ user: userId });

    if (reseller) {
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
