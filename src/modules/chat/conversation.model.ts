import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IConversation extends Document {
  buyerId: Types.ObjectId;
  supplierId: Types.ObjectId;
  productId?: Types.ObjectId;
  lastMessage?: string;
  lastMessageAt?: Date;
  unreadCount: Map<string, number>; // userId -> count
  status: 'active' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
  {
    buyerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    supplierId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: false,
      index: true
    },
    lastMessage: {
      type: String,
      default: ''
    },
    lastMessageAt: {
      type: Date,
      default: Date.now
    },
    unreadCount: {
      type: Map,
      of: Number,
      default: {}
    },
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active'
    }
  },
  { timestamps: true }
);

// Enforce unique (buyerId + supplierId + productId)
// Using productId in unique index even if it's optional
// Note: In MongoDB, multiple documents with null for a unique field ARE allowed if the index is sparse,
// but here we want a unique thread per buyer-supplier-product.
// If productId is null, it's a general chat between buyer and supplier.
conversationSchema.index({ buyerId: 1, supplierId: 1, productId: 1 }, { unique: true });

export const Conversation = mongoose.model<IConversation>('Conversation', conversationSchema);
