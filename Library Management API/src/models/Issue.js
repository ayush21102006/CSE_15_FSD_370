const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  studentName: { type: String, required: [true, 'Student name is required.'], trim: true },
  bookId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: [true, 'Book ID is required.'],
  },
  status: { type: String, enum: ['Issued', 'Returned'], default: 'Issued', required: true },
  issueDate: { type: Date, default: Date.now, required: true },
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('Issue', issueSchema);
