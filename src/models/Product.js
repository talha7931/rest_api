const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    minlength: [1, 'Product name cannot be empty'],
    maxlength: [120, 'Product name must be 120 characters or fewer'],
    validate: {
      validator: (value) => value.trim().length > 0,
      message: 'Product name cannot be empty',
    },
  },
  description: { type: String, trim: true, maxlength: [1000, 'Description must be 1000 characters or fewer'] },
  price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
  quantity: { type: Number, required: [true, 'Quantity is required'], min: [0, 'Quantity cannot be negative'], validate: { validator: Number.isInteger, message: 'Quantity must be an integer' } },
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('Product', productSchema);
