const express = require('express');
const controller = require('../controllers/bookController');

const router = express.Router();
router.route('/').post(controller.createBook).get(controller.getBooks);
router.route('/:id').get(controller.getBook).put(controller.updateBook).delete(controller.deleteBook);
module.exports = router;
