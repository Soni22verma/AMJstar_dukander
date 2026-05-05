import mongoose, { Schema, Document } from 'mongoose';

export interface IBanner extends Document {
  imageDesktop: string;
  imageTablet: string;
  imageMobile: string;
  link: string;
  status: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const BannerSchema: Schema = new Schema(
  {
    imageDesktop: { type: String, required: true },
    imageTablet: { type: String, required: true },
    imageMobile: { type: String, required: true },
    link: { type: String, default: '' },
    status: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model<IBanner>('Banner', BannerSchema);
