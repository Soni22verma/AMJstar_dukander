import { Schema, model, Document, Types } from 'mongoose';

export interface ISubcategory extends Document {
  name: string;
  slug: string;
  categoryId: Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const subcategorySchema = new Schema<ISubcategory>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      required: true,
      lowercase: true
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Ensure a subcategory name is unique within a category
subcategorySchema.index({ categoryId: 1, name: 1 }, { unique: true });

export const Subcategory = model<ISubcategory>('Subcategory', subcategorySchema);
