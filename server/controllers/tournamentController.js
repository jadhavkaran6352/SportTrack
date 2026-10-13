const Tournament = require('../models/Tournament');
const Team = require('../models/Team');
const Player = require('../models/Player');
const Match = require('../models/Match');
const Result = require('../models/Result');

// @desc    Get all tournaments (with filters)
// @route   GET /api/tournaments
// @access  Public
const getTournaments = async (req, res, next) => {
  try {
    const { sport, status, search } = req.query;
    const query = {};

    if (sport) {
      query.sport = sport;
    }
    if (status) {
      query.status = status;
    }
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const tournaments = await Tournament.find(query)
      .populate('sport', 'name image status')
      .sort({ createdAt: -1 });

    res.json(tournaments);
  } catch (error) {
    next(error);
  }
};

// @desc    Get tournament by ID
// @route   GET /api/tournaments/:id
// @access  Public
const getTournamentById = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id)
      .populate('sport', 'name image status');
    
    if (tournament) {
      res.json(tournament);
    } else {
      res.status(404);
      throw new Error('Tournament not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a tournament
// @route   POST /api/tournaments
// @access  Private/Admin
const createTournament = async (req, res, next) => {
  try {
    const tournament = new Tournament(req.body);
    const createdTournament = await tournament.save();
    const populated = await Tournament.findById(createdTournament._id).populate('sport', 'name image');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a tournament
// @route   PUT /api/tournaments/:id
// @access  Private/Admin
const updateTournament = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id);

    if (tournament) {
      Object.assign(tournament, req.body);
      const updatedTournament = await tournament.save();
      const populated = await Tournament.findById(updatedTournament._id).populate('sport', 'name image');
      res.json(populated);
    } else {
      res.status(404);
      throw new Error('Tournament not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a tournament
// @route   DELETE /api/tournaments/:id
// @access  Private/Admin
const deleteTournament = async (req, res, next) => {
  try {
    const tournament = await Tournament.findById(req.params.id);

    if (tournament) {
      // Clean up all related teams, players, matches, results
      await Team.deleteMany({ tournament: tournament._id });
      await Player.deleteMany({ tournament: tournament._id });
      await Match.deleteMany({ tournament: tournament._id });
      await Result.deleteMany({ tournament: tournament._id });

      await tournament.deleteOne();
      res.json({ message: 'Tournament and all related data removed successfully' });
    } else {
      res.status(404);
      throw new Error('Tournament not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get teams for a tournament
// @route   GET /api/tournaments/:id/teams
// @access  Public
const getTournamentTeams = async (req, res, next) => {
  try {
    const teams = await Team.find({ tournament: req.params.id })
      .populate('players', 'name jerseyNumber position image')
      .sort({ name: 1 });
    res.json(teams);
  } catch (error) {
    next(error);
  }
};

// @desc    Get players for a tournament
// @route   GET /api/tournaments/:id/players
// @access  Public
const getTournamentPlayers = async (req, res, next) => {
  try {
    const players = await Player.find({ tournament: req.params.id })
      .populate('team', 'name logo')
      .sort({ name: 1 });
    res.json(players);
  } catch (error) {
    next(error);
  }
};

// @desc    Get matches for a tournament
// @route   GET /api/tournaments/:id/matches
// @access  Public
const getTournamentMatches = async (req, res, next) => {
  try {
    const matches = await Match.find({ tournament: req.params.id })
      .populate('teamA', 'name logo')
      .populate('teamB', 'name logo')
      .populate('winner', 'name logo')
      .sort({ date: 1, time: 1 });
    res.json(matches);
  } catch (error) {
    next(error);
  }
};

// @desc    Get results for a tournament
// @route   GET /api/tournaments/:id/results
// @access  Public
const getTournamentResults = async (req, res, next) => {
  try {
    const results = await Result.find({ tournament: req.params.id })
      .populate({
        path: 'match',
        populate: [
          { path: 'teamA', select: 'name logo' },
          { path: 'teamB', select: 'name logo' }
        ]
      })
      .populate('winner', 'name logo')
      .sort({ resultDate: -1 });
    res.json(results);
  } catch (error) {
    next(error);
  }
};

// @desc    Get points table for a tournament
// @route   GET /api/tournaments/:id/points-table
// @access  Public
const getTournamentPointsTable = async (req, res, next) => {
  try {
    const tournamentId = req.params.id;
    const tournament = await Tournament.findById(tournamentId).populate('sport', 'name');
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }

    const teams = await Team.find({ tournament: tournamentId });
    const matches = await Match.find({ tournament: tournamentId, status: 'Completed' });

    // Initialize standings for all registered teams
    const standingsMap = {};
    teams.forEach(team => {
      standingsMap[team._id.toString()] = {
        team: {
          _id: team._id,
          name: team.name,
          logo: team.logo,
        },
        played: 0,
        won: 0,
        lost: 0,
        draw: 0,
        points: 0,
        scoreFor: 0,
        scoreAgainst: 0,
        diff: 0,
      };
    });

    // Compute from completed matches
    matches.forEach(match => {
      const teamAId = match.teamA.toString();
      const teamBId = match.teamB.toString();
      const scoreA = (match.score && typeof match.score.teamA === 'number') ? match.score.teamA : 0;
      const scoreB = (match.score && typeof match.score.teamB === 'number') ? match.score.teamB : 0;

      if (standingsMap[teamAId]) {
        standingsMap[teamAId].played += 1;
        standingsMap[teamAId].scoreFor += scoreA;
        standingsMap[teamAId].scoreAgainst += scoreB;
      }
      if (standingsMap[teamBId]) {
        standingsMap[teamBId].played += 1;
        standingsMap[teamBId].scoreFor += scoreB;
        standingsMap[teamBId].scoreAgainst += scoreA;
      }

      if (scoreA > scoreB) {
        if (standingsMap[teamAId]) {
          standingsMap[teamAId].won += 1;
          standingsMap[teamAId].points += 3;
        }
        if (standingsMap[teamBId]) {
          standingsMap[teamBId].lost += 1;
        }
      } else if (scoreB > scoreA) {
        if (standingsMap[teamBId]) {
          standingsMap[teamBId].won += 1;
          standingsMap[teamBId].points += 3;
        }
        if (standingsMap[teamAId]) {
          standingsMap[teamAId].lost += 1;
        }
      } else {
        if (standingsMap[teamAId]) {
          standingsMap[teamAId].draw += 1;
          standingsMap[teamAId].points += 1;
        }
        if (standingsMap[teamBId]) {
          standingsMap[teamBId].draw += 1;
          standingsMap[teamBId].points += 1;
        }
      }
    });

    const table = Object.values(standingsMap).map((row, index) => {
      row.diff = row.scoreFor - row.scoreAgainst;
      return row;
    });

    // Sort by points desc, then diff desc, then scoreFor desc
    table.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.diff !== a.diff) return b.diff - a.diff;
      return b.scoreFor - a.scoreFor;
    });

    // Assign positions 1, 2, 3...
    const rankedTable = table.map((row, index) => ({
      position: index + 1,
      ...row,
    }));

    res.json(rankedTable);
  } catch (error) {
    next(error);
  }
};

// @desc    Get tournament overview summary stats
// @route   GET /api/tournaments/:id/overview
// @access  Public
const getTournamentOverview = async (req, res, next) => {
  try {
    const tournamentId = req.params.id;
    const tournament = await Tournament.findById(tournamentId).populate('sport', 'name image');
    if (!tournament) {
      res.status(404);
      throw new Error('Tournament not found');
    }

    const [totalTeams, totalPlayers, totalMatches, completedMatches, upcomingMatches] = await Promise.all([
      Team.countDocuments({ tournament: tournamentId }),
      Player.countDocuments({ tournament: tournamentId }),
      Match.countDocuments({ tournament: tournamentId }),
      Match.countDocuments({ tournament: tournamentId, status: 'Completed' }),
      Match.countDocuments({ tournament: tournamentId, status: 'Upcoming' }),
    ]);

    res.json({
      tournament,
      stats: {
        totalTeams,
        totalPlayers,
        totalMatches,
        completedMatches,
        upcomingMatches,
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
