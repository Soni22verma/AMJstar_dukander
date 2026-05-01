import { Request, Response } from 'express';
import { supplierService } from './supplier.service';

export const onboardSupplier = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { businessName, phone, ownerName, email } = req.body;
    const supplier = await supplierService.createProfile(userId, { businessName, phone, ownerName, email });
    res.status(201).json({ success: true, supplier });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const selectTier = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { tier } = req.body;
    const supplier = await supplierService.selectTier(userId, tier);
    res.json({ success: true, supplier });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const saveDraft = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const details = req.body;
    const supplier = await supplierService.updateDraft(userId, details);
    res.json({ success: true, supplier });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const submitKYC = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const details = req.body;
    const supplier = await supplierService.submitKYC(userId, details);
    res.json({ success: true, supplier });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getSupplierProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const supplier = await supplierService.getProfile(userId);
    res.json({ success: true, supplier });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifySupplier = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;
    const supplier = await supplierService.verifySupplier(id, status);
    res.json({ success: true, supplier });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const requestEmailChange = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { newEmail } = req.body;
    const result = await supplierService.requestEmailChange(userId, newEmail);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyEmailChange = async (req: Request, res: Response) => {
  try {
    const { token } = req.query;
    if (!token) throw new Error('Token is required');
    const result = await supplierService.verifyEmailChange(token as string);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const requestPhoneChange = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { newPhone } = req.body;
    const result = await supplierService.requestPhoneChange(userId, newPhone);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyPhoneChange = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { otp } = req.body;
    const result = await supplierService.verifyPhoneChange(userId, otp);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

