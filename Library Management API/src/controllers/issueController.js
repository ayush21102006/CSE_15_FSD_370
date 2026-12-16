const Book = require('../models/Book');
const Issue = require('../models/Issue');
const { isObjectId } = require('../utils/validation');

async function createIssue(req, res, next) {
  const { studentName, bookId } = req.body || {};
  const errors = [];
  if (typeof studentName !== 'string' || !studentName.trim()) errors.push('studentName must be a non-empty string.');
  if (!isObjectId(bookId)) errors.push('bookId must be a valid MongoDB ObjectId.');
  if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed.', errors });

  try {
    // Conditional decrement is atomic, so simultaneous requests cannot issue the last copy twice.
    const book = await Book.findOneAndUpdate(
      { _id: bookId, copies: { $gte: 1 } },
      { $inc: { copies: -1 } },
      { new: true },
    );
    if (!book) {
      const exists = await Book.exists({ _id: bookId });
      return res.status(404).json({ success: false, message: exists ? 'No copies are available.' : 'Book not found.' });
    }

    let issue;
    try {
      issue = await Issue.create({ studentName: studentName.trim(), bookId: book._id });
    } catch (error) {
      await Book.updateOne({ _id: book._id }, { $inc: { copies: 1 } });
      return next(error);
    }
    await issue.populate('bookId');
    return res.status(201).json({ success: true, message: 'Book issued.', data: issue });
  } catch (error) { return next(error); }
}

async function getIssues(req, res, next) {
  try {
    const issues = await Issue.find().populate('bookId', 'title author copies').sort({ issueDate: -1, _id: -1 });
    return res.status(200).json({ success: true, count: issues.length, data: issues });
  } catch (error) { return next(error); }
}

async function returnIssue(req, res, next) {
  if (!isObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid issue ID.' });
  try {
    const issue = await Issue.findOneAndUpdate(
      { _id: req.params.id, status: 'Issued' },
      { $set: { status: 'Returned' } },
      { new: true },
    );
    if (!issue) {
      const exists = await Issue.exists({ _id: req.params.id });
      return res.status(exists ? 400 : 404).json({
        success: false,
        message: exists ? 'This issue has already been returned.' : 'Issue record not found.',
      });
    }

    let book;
    try {
      book = await Book.findByIdAndUpdate(issue.bookId, { $inc: { copies: 1 } }, { new: true });
    } catch (error) {
      await Issue.updateOne({ _id: issue._id, status: 'Returned' }, { $set: { status: 'Issued' } });
      return next(error);
    }
    if (!book) {
      await Issue.updateOne({ _id: issue._id, status: 'Returned' }, { $set: { status: 'Issued' } });
      return res.status(404).json({ success: false, message: 'The associated book no longer exists; return was not completed.' });
    }
    await issue.populate('bookId', 'title author copies');
    return res.status(200).json({ success: true, message: 'Book returned.', data: issue });
  } catch (error) { return next(error); }
}

module.exports = { createIssue, getIssues, returnIssue };
