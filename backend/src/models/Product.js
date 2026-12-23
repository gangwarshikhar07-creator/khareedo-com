import mongoose from 'mongoose';
import { slugifyText } from './Category.js';

const specificationSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [160, 'Product name cannot exceed 160 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    subcategory: {
      type: String,
      default: '',
      trim: true,
      maxlength: [80, 'Subcategory cannot exceed 80 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    highlights: {
      type: [String],
      default: [],
    },
    specifications: {
      type: [specificationSchema],
      default: [],
    },
    images: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one product image URL is required',
      },
    },
    mrp: {
      type: Number,
      required: [true, 'MRP is required'],
      min: [1, 'MRP must be greater than zero'],
    },
    price: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [1, 'Selling price must be greater than zero'],
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 99,
    },
    stock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    lowStockThreshold: {
      type: Number,
      default: 8,
      min: 1,
    },
    ratingsAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    soldCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Automatically compute slug and discount percentage before validating/saving
productSchema.pre('validate', function syncProductFields(next) {
  if (this.name && !this.slug) {
    this.slug = `${slugifyText(this.name)}-${Math.random().toString(36).slice(2, 6)}`;
  }
  if (this.mrp && this.price) {
    if (this.price > this.mrp) {
      this.mrp = this.price;
    }
    this.discountPercent = Math.round(((this.mrp - this.price) / this.mrp) * 100);
  }
  next();
});

productSchema.index({ name: 'text', brand: 'text', description: 'text' });
productSchema.index({ price: 1, isActive: 1 });
productSchema.index({ soldCount: -1, ratingsAverage: -1 });

export const Product = mongoose.model('Product', productSchema);
