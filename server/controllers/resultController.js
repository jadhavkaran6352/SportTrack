const Result = require('../models/Result');
const Match = require('../models/Match');
const Tournament = require('../models/Tournament');
const Team = require('../models/Team');

// @desc    Get all results
// @route   GET /api/results
// @access  Public
const getResults = async (req, res, next) => {
  try {
    const { tournament } = req.query;
    const query = {};
    if (tournament) query.tournament = tournament;

    const results = await Result.find(query)
      .populate({
        path: 'tournament',
        select: 'name sport venue status',
        populate: { path: 'sport', select: 'name' }
      })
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

// @desc    Get result by ID
// @route   GET /api/results/:id
// @access  Public
const getResultById = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate({
        path: 'tournament',
        select: 'name sport venue format status',
        populate: { path: 'sport', select: 'name' }
      })
      .populate({
        path: 'match',
        populate: [
          { path: 'teamA', select: 'name logo captain coach' },
          { path: 'teamB', select: 'name logo captain coach' }
        ]
      })
      .populate('winner', 'name logo');
    
    if (result) {
      res.json(result);
    } else {
      res.status(404);
      throw new Error('Result not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a result manually
// @route   POST /api/results
// @access  Private/Admin
const createResult = async (req, res, next) => {
  try {
    const { match, tournament, winner, score } = req.body;
    
    const result = await Result.findOneAndUpdate(
      { match },
      { match, tournament, winner, score, resultDate: new Date() },
      { upsert: true, new: true }
    );

    // Also mark match completed
    await Match.findByIdAndUpdate(match, {
      status: 'Completed',
      score,
      winner: winner || null,
    });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a result
// @route   PUT /api/results/:id
// @access  Private/Admin
const updateResult = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id);

    if (result) {
      Object.assign(result, req.body);
      const updatedResult = await result.save();

      // Sync with match
      if (result.match) {
        await Match.findByIdAndUpdate(result.match, {
          score: result.score,
          winner: result.winner || null,
        });
      }

      res.json(updatedResult);
    } else {
      res.status(404);
      throw new Error('Result not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get summary of completed tournaments with champion & runner-up
// @route   GET /api/results/champions/all
// @access  Public
const getChampionsSummary = async (req, res, next) => {
  try {
    const tournaments = await Tournament.find().populate('sport', 'name image');
    const summary = await Promise.all(tournaments.map(async (t) => {
      // Find final match
      const finalMatch = await Match.findOne({
        tournament: t._id,
        matchType: { $regex: /final/i },
        status: 'Completed'
      }).populate('teamA teamB winner');

      let champion = null;
      let runnerUp = null;

      if (finalMatch && finalMatch.winner) {
        champion = finalMatch.winner;
        runnerUp = finalMatch.winner._id.toString() === finalMatch.teamA._id.toString() ? finalMatch.teamB : finalMatch.teamA;
      } else {
        // Fallback to top points team
        const teams = await Team.find({ tournament: t._id });
        if (teams.length > 0) {
          champion = teams[0];
          runnerUp = teams[1] || null;
        }
      }

      return {
        tournament: t,
        champion,
        runnerUp,
        finalMatch,
      };
    }));

    res.json(summary);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getResults,
  getResultById,
  createResult,
  updateResult,
  getChampionsSummary,
};
