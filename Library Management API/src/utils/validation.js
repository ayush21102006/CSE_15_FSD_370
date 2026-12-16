const mongoose = require('mongoose');

function isObjectId(value) {
  return typeof value === 'string' && mongoose.isValidObjectId(value);
}

function validateBookPayload(body = {}, { partial = false } = {}) {
  const errors = [];
  for (const field of ['title', 'author']) {
    if ((!partial || body[field] !== undefined) &&
        (typeof body[field] !== 'string' || body[field].trim().length === 0)) {
      errors.push(`${field} must be a non-empty string.`);
    }
  }
  if ((!partial || body.copies !== undefined) &&
      (!Number.isInteger(body.copies) || body.copies < 0)) {
    errors.push('copies must be a non-negative integer.');
  }
  if (partial && !['title', 'author', 'copies'].some((key) => body[key] !== undefined)) {
    errors.push('Provide at least one of title, author, or copies to update.');
  }
  return errors;
}

module.exports = { isObjectId, validateBookPayload };
