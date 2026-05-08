const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    quantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    barcode: {
      type: String,
      trim: true,
      default: '',
    },
    minStockLevel: {
      type: Number,
      default: 20,
      min: 0,
    },
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      default: null,
    },
  },
  { timestamps: true }
);

// Virtual: stock status
productSchema.virtual('stockStatus').get(function () {
  if (this.quantity < this.minStockLevel) return { label: 'Low', color: 'danger' };
  if (this.quantity <= 100) return { label: 'Medium', color: 'warning' };
  return { label: 'Good', color: 'success' };
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
