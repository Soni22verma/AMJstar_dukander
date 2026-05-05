import { Request, Response } from 'express';
import { addressService } from './address.service';

class AddressController {
  async getAddresses(req: Request, res: Response) {
    try {
      const addresses = await addressService.getAddresses((req as any).user.id);
      res.json(addresses);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async addAddress(req: Request, res: Response) {
    try {
      const address = await addressService.addAddress((req as any).user.id, req.body);
      res.status(201).json(address);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async updateAddress(req: Request, res: Response) {
    try {
      const address = await addressService.updateAddress((req as any).user.id, req.params.id as string, req.body);
      res.json(address);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async deleteAddress(req: Request, res: Response) {
    try {
      await addressService.deleteAddress((req as any).user.id, req.params.id as string);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async setDefaultAddress(req: Request, res: Response) {
    try {
      const address = await addressService.setDefaultAddress((req as any).user.id, req.params.id as string);
      res.json(address);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
}

export const addressController = new AddressController();
