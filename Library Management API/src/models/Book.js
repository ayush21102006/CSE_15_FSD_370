const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required.'], trim: true },
  author: { type: String, required: [true, 'Author is required.'], trim: true },
  copies: {
    type: Number,
    required: [true, 'Copies is required.'],
    min: [0, 'Copies cannot be negative.'],
    validate: { validator: Number.isInteger, message: 'Copies must be an integer.' },
  },
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('Book', bookSchema);
