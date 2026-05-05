import Address, { IAddress } from './address.model';

class AddressService {
  async getAddresses(userId: string) {
    return await Address.find({ userId }).sort({ isDefault: -1, createdAt: -1 });
  }

  async addAddress(userId: string, addressData: any) {
    const addresses = await Address.find({ userId });
    
    if (addresses.length === 0 || addressData.isDefault) {
      if (addressData.isDefault) {
        await Address.updateMany({ userId }, { $set: { isDefault: false } });
      }
      addressData.isDefault = true;
    }

    const newAddress = await Address.create({ ...addressData, userId });
    return newAddress;
  }

  async updateAddress(userId: string, addressId: string, addressData: any) {
    if (addressData.isDefault) {
      await Address.updateMany({ userId }, { $set: { isDefault: false } });
    }
    return await Address.findOneAndUpdate(
      { _id: addressId, userId },
      { $set: addressData },
      { new: true }
    );
  }

  async deleteAddress(userId: string, addressId: string) {
    return await Address.findOneAndDelete({ _id: addressId, userId });
  }

  async setDefaultAddress(userId: string, addressId: string) {
    await Address.updateMany({ userId }, { $set: { isDefault: false } });
    return await Address.findOneAndUpdate(
      { _id: addressId, userId },
      { $set: { isDefault: true } },
      { new: true }
    );
  }
}

export const addressService = new AddressService();
