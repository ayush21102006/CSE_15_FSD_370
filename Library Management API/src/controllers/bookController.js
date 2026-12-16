const Book = require('../models/Book');
const Issue = require('../models/Issue');
const { isObjectId, validateBookPayload } = require('../utils/validation');

async function createBook(req, res, next) {
  const errors = validateBookPayload(req.body);
  if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed.', errors });
  try {
    const book = await Book.create({ title: req.body.title.trim(), author: req.body.author.trim(), copies: req.body.copies });
    return res.status(201).json({ success: true, message: 'Book created.', data: book });
  } catch (error) { return next(error); }
}

async function getBooks(req, res, next) {
  try {
    const books = await Book.find().sort({ title: 1, _id: 1 });
    return res.status(200).json({ success: true, count: books.length, data: books });
  } catch (error) { return next(error); }
}

async function getBook(req, res, next) {
  if (!isObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid book ID.' });
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found.' });
    return res.status(200).json({ success: true, data: book });
  } catch (error) { return next(error); }
}

async function updateBook(req, res, next) {
  if (!isObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid book ID.' });
  const errors = validateBookPayload(req.body, { partial: true });
  if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed.', errors });
  const update = {};
  for (const field of ['title', 'author', 'copies']) {
    if (req.body[field] !== undefined) update[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
  }
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, { $set: update }, { new: true, runValidators: true });
    if (!book) return res.status(404).json({ success: false, message: 'Book not found.' });
    return res.status(200).json({ success: true, message: 'Book updated.', data: book });
  } catch (error) { return next(error); }
}

async function deleteBook(req, res, next) {
  if (!isObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid book ID.' });
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found.' });
    if (await Issue.exists({ bookId: book._id, status: 'Issued' })) {
      return res.status(400).json({ success: false, message: 'Cannot delete a book with an active issue.' });
    }
    await Book.deleteOne({ _id: book._id });
    return res.status(200).json({ success: true, message: 'Book deleted.', data: { id: book._id } });
  } catch (error) { return next(error); }
}

module.exports = { createBook, getBooks, getBook, updateBook, deleteBook };
