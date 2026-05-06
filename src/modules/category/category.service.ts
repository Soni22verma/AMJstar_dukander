import { Category } from './category.model';
import { Subcategory } from './subcategory.model';

export const categoryService = {
  createWithSubcategories: async (name: string, image?: string, subcategories?: string[]) => {
    const slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
    const data: any = { name, slug };
    if (image) data.image = image;
    
    const category = await Category.create(data);

    let createdSubcategories: any[] = [];
    if (subcategories && subcategories.length > 0) {
      const subDocs = subcategories.map(subName => ({
        name: subName,
        slug: subName.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
        categoryId: category._id
      }));
      createdSubcategories = await Subcategory.insertMany(subDocs);
    }
    
    return { ...category.toObject(), subcategories: createdSubcategories };
  },

  getAllWithSubcategories: async (onlyActive = true) => {
    const filter = onlyActive ? { isActive: true } : {};
    const categories = await Category.find(filter).sort({ name: 1 }).lean();
    const categoryIds = categories.map(c => c._id);
    
    const subcategories = await Subcategory.find({ categoryId: { $in: categoryIds }, ...filter }).sort({ name: 1 }).lean();
    
    return categories.map(cat => ({
      ...cat,
      subcategories: subcategories.filter(sub => String(sub.categoryId) === String(cat._id))
    }));
  },

  update: async (id: string, data: any) => {
    if (data.name) {
      data.slug = data.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
    }
    return await Category.findByIdAndUpdate(id, data, { new: true });
  },

  delete: async (id: string) => {
    await Subcategory.deleteMany({ categoryId: id });
    return await Category.findByIdAndDelete(id);
  },

  createSubcategory: async (categoryId: string, name: string) => {
    const slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
    return await Subcategory.create({ name, slug, categoryId });
  },

  updateSubcategory: async (id: string, data: any) => {
    if (data.name) {
      data.slug = data.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
    }
    return await Subcategory.findByIdAndUpdate(id, data, { new: true });
  },

  deleteSubcategory: async (id: string) => {
    return await Subcategory.findByIdAndDelete(id);
  }
};
