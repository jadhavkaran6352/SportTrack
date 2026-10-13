const express = require('express');
const router = express.Router();
const {
  getResults,
  getResultById,
  createResult,
  updateResult,
  getChampionsSummary,
} = require('../controllers/resultController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(getResults)
  .post(protect, admin, createResult);

router.route('/champions/all')
  .get(getChampionsSummary);

router.route('/:id')
  .get(getResultById)
  .put(protect, admin, updateResult);

module.exports = router;
