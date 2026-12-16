const express = require('express');
const controller = require('../controllers/issueController');

const router = express.Router();
router.route('/').post(controller.createIssue).get(controller.getIssues);
router.put('/:id/return', controller.returnIssue);
module.exports = router;
