const express = require('express');
const router = express.Router();
const {
  getSports,
  getSportById,
  createSport,
  updateSport,
  deleteSport,
} = require('../controllers/sportController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(getSports)
  .post(protect, admin, createSport);

router.route('/:id')
  .get(getSportById)
  .put(protect, admin, updateSport)
  .delete(protect, admin, deleteSport);

module.exports = router;
