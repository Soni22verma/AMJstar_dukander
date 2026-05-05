import Banner, { IBanner } from './banner.model';

class BannerService {
  async createBanner(data: Partial<IBanner>) {
    const banner = new Banner(data);
    return await banner.save();
  }

  async getAllBanners(query: any = {}) {
    return await Banner.find(query).sort({ order: 1, createdAt: -1 });
  }

  async getActiveBanners() {
    return await Banner.find({ status: true }).sort({ order: 1, createdAt: -1 });
  }

  async updateBanner(id: string, data: Partial<IBanner>) {
    return await Banner.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteBanner(id: string) {
    return await Banner.findByIdAndDelete(id);
  }

  async getBannerById(id: string) {
    return await Banner.findById(id);
  }
}

export const bannerService = new BannerService();
