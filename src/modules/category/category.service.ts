import { Category } from './category.model';

export const categoryService = {
  create: async (name: string, image?: string) => {
    const slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\\w-]+/g, '');
    const data: any = { name, slug };
    if (image) data.image = image;
    return await Category.create(data);
  },

  getAll: async (onlyActive = true) => {
    const filter = onlyActive ? { isActive: true } : {};
    return await Category.find(filter).sort({ name: 1 });
  },

  update: async (id: string, data: any) => {
    if (data.name) {
      data.slug = data.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
    }
    return await Category.findByIdAndUpdate(id, data, { new: true });
  },

  delete: async (id: string) => {
    return await Category.findByIdAndDelete(id);
  }
};
