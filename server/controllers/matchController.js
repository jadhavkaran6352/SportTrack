const Match = require('../models/Match');
const Result = require('../models/Result');
const Team = require('../models/Team');
const Player = require('../models/Player');
const Tournament = require('../models/Tournament');

// @desc    Get all matches (with filters)
// @route   GET /api/matches
// @access  Public
const getMatches = async (req, res, next) => {
  try {
    const { tournament, status, team, date } = req.query;
    const query = {};

    if (tournament) query.tournament = tournament;
    if (status) query.status = status;
    if (team) {
      query.$or = [{ teamA: team }, { teamB: team }];
    }
    if (date) {
      const searchDate = new Date(date);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      query.date = { $gte: searchDate, $lt: nextDate };
    }

    const matches = await Match.find(query)
      .populate({
        path: 'tournament',
        select: 'name sport venue status',
        populate: { path: 'sport', select: 'name image' }
      })
      .populate('teamA', 'name logo captain coach')
      .populate('teamB', 'name logo captain coach')
      .populate('winner', 'name logo')
      .sort({ date: 1, time: 1 });

    res.json(matches);
  } catch (error) {
    next(error);
  }
};

// @desc    Get match by ID
// @route   GET /api/matches/:id
// @access  Public
const getMatchById = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate({
        path: 'tournament',
        select: 'name sport venue format status description',
        populate: { path: 'sport', select: 'name image' }
      })
      .populate({
        path: 'teamA',
        populate: { path: 'players', select: 'name jerseyNumber position image statistics' }
      })
      .populate({
        path: 'teamB',
        populate: { path: 'players', select: 'name jerseyNumber position image statistics' }
      })
      .populate('winner', 'name logo');
    
    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }

    // Get result if completed
    const result = await Result.findOne({ match: match._id });

    res.json({
      ...match.toObject(),
      resultDetails: result || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a match / fixture
// @route   POST /api/matches
// @access  Private/Admin
const createMatch = async (req, res, next) => {
  try {
    const { tournament, teamA, teamB, date, time, venue, matchType } = req.body;
    
    if (!tournament || !teamA || !teamB || !date || !time || !venue || !matchType) {
      res.status(400);
      throw new Error('Please fill all required fixture fields');
    }

    if (teamA.toString() === teamB.toString()) {
      res.status(400);
      throw new Error('Team A and Team B cannot be the same team');
    }

    // Validate both teams belong to tournament
    const [teamADoc, teamBDoc, tourneyDoc] = await Promise.all([
      Team.findOne({ _id: teamA, tournament }),
      Team.findOne({ _id: teamB, tournament }),
      Tournament.findById(tournament),
    ]);

    if (!teamADoc || !teamBDoc) {
      res.status(400);
      throw new Error('Both teams must belong to the selected tournament');
    }

    const match = new Match({
      tournament,
      sport: tourneyDoc ? tourneyDoc.sport : undefined,
      teamA,
      teamB,
      date,
      time,
      venue,
      matchType,
      status: 'Upcoming',
      score: { teamA: 0, teamB: 0 },
      scoringData: {},
      events: [],
    });

    const createdMatch = await match.save();
    const populated = await Match.findById(createdMatch._id)
      .populate({
        path: 'tournament',
        populate: { path: 'sport', select: 'name image' }
      })
      .populate('teamA', 'name logo')
      .populate('teamB', 'name logo');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a match / fixture
// @route   PUT /api/matches/:id
// @access  Private/Admin
const updateMatch = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id);

    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }

    const tournamentId = req.body.tournament || match.tournament;
    const teamAId = req.body.teamA || match.teamA;
    const teamBId = req.body.teamB || match.teamB;

    if (teamAId.toString() === teamBId.toString()) {
      res.status(400);
      throw new Error('Team A and Team B cannot be the same team');
    }

    // Validate teams
    const [teamADoc, teamBDoc] = await Promise.all([
      Team.findOne({ _id: teamAId, tournament: tournamentId }),
      Team.findOne({ _id: teamBId, tournament: tournamentId }),
    ]);

    if (!teamADoc || !teamBDoc) {
      res.status(400);
      throw new Error('Both teams must belong to the tournament');
    }

    Object.assign(match, req.body);
    const updatedMatch = await match.save();

    const populated = await Match.findById(updatedMatch._id)
      .populate({
        path: 'tournament',
        populate: { path: 'sport', select: 'name image' }
      })
      .populate('teamA', 'name logo')
      .populate('teamB', 'name logo')
      .populate('winner', 'name logo');

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a match
// @route   DELETE /api/matches/:id
// @access  Private/Admin
const deleteMatch = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id);

    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }

    await Result.findOneAndDelete({ match: match._id });
    await match.deleteOne();

    res.json({ message: 'Match and associated results removed successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update match score, live sport-specific scoreboard, and completion
// @route   PUT /api/matches/:id/score
// @access  Private/Admin
const updateScore = async (req, res, next) => {
  try {
    const { teamA, teamB, status, winner, scoringData, events, resultText } = req.body;
    const match = await Match.findById(req.params.id);

    if (!match) {
      res.status(404);
      throw new Error('Match not found');
    }

    const numScoreA = teamA !== undefined ? Number(teamA) : match.score.teamA;
    const numScoreB = teamB !== undefined ? Number(teamB) : match.score.teamB;

    match.score = { teamA: numScoreA, teamB: numScoreB };
    if (status) match.status = status;
    if (scoringData !== undefined) match.scoringData = scoringData;
    if (events !== undefined) match.events = events;
    if (resultText !== undefined) match.resultText = resultText;

    let determinedWinner = winner !== undefined ? (winner || null) : match.winner;
    if (!winner && status === 'Completed') {
      if (numScoreA > numScoreB) determinedWinner = match.teamA;
      else if (numScoreB > numScoreA) determinedWinner = match.teamB;
    }
    match.winner = determinedWinner;

    const updatedMatch = await match.save();

    // If match is completed, update or create Result document
    if (match.status === 'Completed') {
      await Result.findOneAndUpdate(
        { match: match._id },
        {
          match: match._id,
          tournament: match.tournament,
          winner: determinedWinner,
          score: { teamA: numScoreA, teamB: numScoreB },
          resultDate: new Date(),
        },
        { upsert: true, new: true }
      );
    }

    const populated = await Match.findById(updatedMatch._id)
      .populate({
        path: 'tournament',
        populate: { path: 'sport', select: 'name image' }
      })
      .populate({
        path: 'teamA',
        populate: { path: 'players', select: 'name jerseyNumber position' }
      })
      .populate({
        path: 'teamB',
        populate: { path: 'players', select: 'name jerseyNumber position' }
      })
      .populate('winner', 'name logo');

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMatches,
  getMatchById,
  createMatch,
  updateMatch,
  deleteMatch,
  updateScore,
};
