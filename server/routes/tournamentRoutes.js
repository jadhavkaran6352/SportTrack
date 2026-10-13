const express = require('express');
const router = express.Router();
const {
  getTournaments,
  getTournamentById,
  createTournament,
  updateTournament,
  deleteTournament,
  getTournamentTeams,
  getTournamentPlayers,
  getTournamentMatches,
  getTournamentResults,
  getTournamentPointsTable,
  getTournamentOverview,
} = require('../controllers/tournamentController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(getTournaments)
  .post(protect, admin, createTournament);

router.route('/:id')
  .get(getTournamentById)
  .put(protect, admin, updateTournament)
  .delete(protect, admin, deleteTournament);

// Nested tournament resources
router.route('/:id/teams').get(getTournamentTeams);
router.route('/:id/players').get(getTournamentPlayers);
router.route('/:id/matches').get(getTournamentMatches);
router.route('/:id/results').get(getTournamentResults);
router.route('/:id/points-table').get(getTournamentPointsTable);
router.route('/:id/overview').get(getTournamentOverview);

module.exports = router;
