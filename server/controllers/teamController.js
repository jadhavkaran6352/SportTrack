const Team = require('../models/Team');
const Tournament = require('../models/Tournament');
const Player = require('../models/Player');
const Match = require('../models/Match');

// @desc    Get all teams
// @route   GET /api/teams
// @access  Public
const getTeams = async (req, res, next) => {
  try {
    const { tournament, search } = req.query;
    const query = {};

    if (tournament) {
      query.tournament = tournament;
    }
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const teams = await Team.find(query)
      .populate({
        path: 'tournament',
        select: 'name sport status',
        populate: { path: 'sport', select: 'name' }
      })
      .populate('players', 'name jerseyNumber position')
      .sort({ createdAt: -1 });

    res.json(teams);
  } catch (error) {
    next(error);
  }
};

// @desc    Get team by ID
// @route   GET /api/teams/:id
// @access  Public
const getTeamById = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate({
        path: 'tournament',
        select: 'name sport venue format status',
        populate: { path: 'sport', select: 'name' }
      })
      .populate('players');

    if (!team) {
      res.status(404);
      throw new Error('Team not found');
    }

    // Calculate match stats for this team
    const matches = await Match.find({
      $or: [{ teamA: team._id }, { teamB: team._id }],
      status: 'Completed',
    });

    let wins = 0;
    let losses = 0;
    let draws = 0;
    let points = 0;

    matches.forEach(m => {
      const isTeamA = m.teamA.toString() === team._id.toString();
      const scoreMyTeam = isTeamA ? m.score.teamA : m.score.teamB;
      const scoreOpponent = isTeamA ? m.score.teamB : m.score.teamA;

      if (scoreMyTeam > scoreOpponent) {
        wins += 1;
        points += 3;
      } else if (scoreOpponent > scoreMyTeam) {
        losses += 1;
      } else {
        draws += 1;
        points += 1;
      }
    });

    res.json({
      ...team.toObject(),
      stats: {
        played: matches.length,
        wins,
        losses,
        draws,
        points,
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a team
// @route   POST /api/teams
// @access  Private/Admin
const createTeam = async (req, res, next) => {
  try {
    const { name, captain, coach, contact, tournament, logo } = req.body;

    if (!name || !captain || !coach || !contact || !tournament) {
      res.status(400);
      throw new Error('Please fill all required fields');
    }

    const tournamentDoc = await Tournament.findById(tournament);
    if (!tournamentDoc) {
      res.status(404);
      throw new Error('Selected tournament does not exist');
    }

    // Check if tournament team limit is reached
    const currentTeamCount = await Team.countDocuments({ tournament });
    if (tournamentDoc.maxTeams && currentTeamCount >= tournamentDoc.maxTeams) {
      res.status(400);
      throw new Error(`Tournament team limit of ${tournamentDoc.maxTeams} teams reached`);
    }

    // Check duplicate team name in same tournament
    const existingTeam = await Team.findOne({
      tournament,
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
    });
    if (existingTeam) {
      res.status(400);
      throw new Error('A team with this name already exists in this tournament');
    }

    const team = new Team({
      name: name.trim(),
      captain: captain.trim(),
      coach: coach.trim(),
      contact: contact.trim(),
      tournament,
      logo: logo || 'default-team.png',
      players: [],
    });

    const createdTeam = await team.save();
    const populated = await Team.findById(createdTeam._id).populate('tournament', 'name');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a team
// @route   PUT /api/teams/:id
// @access  Private/Admin
const updateTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      res.status(404);
      throw new Error('Team not found');
    }

    if (req.body.name && req.body.name.trim() !== team.name) {
      const duplicate = await Team.findOne({
        _id: { $ne: team._id },
        tournament: team.tournament,
        name: { $regex: new RegExp(`^${req.body.name.trim()}$`, 'i') },
      });
      if (duplicate) {
        res.status(400);
        throw new Error('A team with this name already exists in this tournament');
      }
    }

    team.name = req.body.name ? req.body.name.trim() : team.name;
    team.captain = req.body.captain || team.captain;
    team.coach = req.body.coach || team.coach;
    team.contact = req.body.contact || team.contact;
    team.logo = req.body.logo || team.logo;

    const updatedTeam = await team.save();
    const populated = await Team.findById(updatedTeam._id).populate('tournament', 'name');
    res.json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a team
// @route   DELETE /api/teams/:id
// @access  Private/Admin
const deleteTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      res.status(404);
      throw new Error('Team not found');
    }

    // Delete all players belonging to this team
    await Player.deleteMany({ team: team._id });
    // Delete matches involving this team
    await Match.deleteMany({ $or: [{ teamA: team._id }, { teamB: team._id }] });

    await team.deleteOne();
    res.json({ message: 'Team and related players removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get teams by tournament ID
// @route   GET /api/teams/tournament/:tournamentId
// @access  Public
const getTeamsByTournament = async (req, res, next) => {
  try {
    const teams = await Team.find({ tournament: req.params.tournamentId })
      .populate('players', 'name jerseyNumber position')
      .sort({ name: 1 });
    res.json(teams);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTeams,
  getTeamById,
  createTeam,
  updateTeam,
  deleteTeam,
  getTeamsByTournament,
};
