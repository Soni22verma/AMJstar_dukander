import { Schema, model, Document, Types } from 'mongoose';

export enum ProductStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface IProduct extends Document {
  supplierId: Types.ObjectId;
  name: string;
  description: string;
  hsnCode: string;
  basePrice: number;
  moq: number; // Minimum Order Quantity
  unit: string; // e.g., "pcs", "kg", "meters"
  category: string;
  categoryId?: Types.ObjectId;
  subcategoryId?: Types.ObjectId;
  images: string[];
  status: ProductStatus;
  stock: number;
  specifications: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    supplierId: {
      type: Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    hsnCode: {
      type: String,
      required: true
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0
    },
    moq: {
      type: Number,
      required: true,
      default: 1
    },
    unit: {
      type: String,
      required: true,
      default: 'pcs'
    },
    category: {
      type: String,
      required: true,
      index: true
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: false
    },
    subcategoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Subcategory',
      required: false
    },
    images: {
      type: [String],
      default: []
    },
    status: {
      type: String,
      enum: Object.values(ProductStatus),
      default: ProductStatus.PENDING
    },
    stock: {
      type: Number,
      default: 0
    },
    specifications: {
      type: Map,
      of: String,
      default: {}
    }
  },
  { 
    timestamps: true,
    toJSON: {
      transform: (doc, ret: any) => {
        ret.id = ret._id;
        ret.price = ret.basePrice || 0;
        ret.minOrderQty = ret.moq || 1;
        ret.imageUrl = ret.images && ret.images.length > 0 ? ret.images[0] : undefined;
        
        if (ret.supplierId && typeof ret.supplierId === 'object' && 'businessName' in ret.supplierId) {
          ret.supplierName = ret.supplierId.businessName;
        }
        
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    },
    toObject: {
      transform: (doc, ret: any) => {
        ret.id = ret._id;
        ret.price = ret.basePrice || 0;
        ret.minOrderQty = ret.moq || 1;
        ret.imageUrl = ret.images && ret.images.length > 0 ? ret.images[0] : undefined;
        
        if (ret.supplierId && typeof ret.supplierId === 'object' && 'businessName' in ret.supplierId) {
          ret.supplierName = ret.supplierId.businessName;
        }
        
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Index for searching products
productSchema.index({ name: 'text', description: 'text' });

export const Product = model<IProduct>('Product', productSchema);
