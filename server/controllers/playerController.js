const Player = require('../models/Player');
const Team = require('../models/Team');
const Tournament = require('../models/Tournament');

// @desc    Get all players (with filters)
// @route   GET /api/players
// @access  Public
const getPlayers = async (req, res, next) => {
  try {
    const { tournament, team, search } = req.query;
    const query = {};

    if (tournament) {
      query.tournament = tournament;
    }
    if (team) {
      query.team = team;
    }
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const players = await Player.find(query)
      .populate('team', 'name logo')
      .populate('tournament', 'name sport')
      .sort({ name: 1 });

    res.json(players);
  } catch (error) {
    next(error);
  }
};

// @desc    Get player by ID
// @route   GET /api/players/:id
// @access  Public
const getPlayerById = async (req, res, next) => {
  try {
    const player = await Player.findById(req.params.id)
      .populate('team', 'name logo captain coach')
      .populate({
        path: 'tournament',
        select: 'name sport venue status',
        populate: { path: 'sport', select: 'name' }
      });
    
    if (!player) {
      res.status(404);
      throw new Error('Player not found');
    }

    res.json(player);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a player
// @route   POST /api/players
// @access  Private/Admin
const createPlayer = async (req, res, next) => {
  try {
    const { name, jerseyNumber, position, tournament, team, dateOfBirth, age, image, statistics } = req.body;

    if (!name || jerseyNumber === undefined || !position || !tournament || !team) {
      res.status(400);
      throw new Error('Please provide name, jersey number, position, tournament, and team');
    }

    // Verify team belongs to tournament
    const teamDoc = await Team.findOne({ _id: team, tournament: tournament });
    if (!teamDoc) {
      res.status(400);
      throw new Error('The selected team does not belong to the selected tournament');
    }

    // Check jersey number collision within same team
    const jerseyConflict = await Player.findOne({ team, jerseyNumber });
    if (jerseyConflict) {
      res.status(400);
      throw new Error(`Jersey number #${jerseyNumber} is already taken in this team`);
    }

    const player = new Player({
      name: name.trim(),
      jerseyNumber: Number(jerseyNumber),
      position: position.trim(),
      tournament,
      team,
      dateOfBirth: dateOfBirth || null,
      age: age ? Number(age) : undefined,
      image: image || '',
      statistics: statistics || {
        matchesPlayed: 0,
        wins: 0,
        goals: 0,
        runs: 0,
        points: 0,
        assists: 0,
        performance: 'Good'
      }
    });

    const createdPlayer = await player.save();

    // Link player to team
    await Team.findByIdAndUpdate(team, {
      $addToSet: { players: createdPlayer._id }
    });

    const populated = await Player.findById(createdPlayer._id)
      .populate('team', 'name logo')
      .populate('tournament', 'name');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a player
// @route   PUT /api/players/:id
// @access  Private/Admin
const updatePlayer = async (req, res, next) => {
  try {
    const player = await Player.findById(req.params.id);

    if (!player) {
      res.status(404);
      throw new Error('Player not found');
    }

    const oldTeamId = player.team.toString();
    const newTeamId = req.body.team ? req.body.team.toString() : oldTeamId;
    const newTournamentId = req.body.tournament ? req.body.tournament.toString() : player.tournament.toString();

    // If team or tournament changed, verify relationship
    if (newTeamId !== oldTeamId || newTournamentId !== player.tournament.toString()) {
      const teamDoc = await Team.findOne({ _id: newTeamId, tournament: newTournamentId });
      if (!teamDoc) {
        res.status(400);
        throw new Error('The selected team does not belong to the selected tournament');
      }
    }

    // Check jersey collision if jersey or team changed
    if (req.body.jerseyNumber !== undefined || newTeamId !== oldTeamId) {
      const jNum = req.body.jerseyNumber !== undefined ? Number(req.body.jerseyNumber) : player.jerseyNumber;
      const jerseyConflict = await Player.findOne({
        _id: { $ne: player._id },
        team: newTeamId,
        jerseyNumber: jNum,
      });
      if (jerseyConflict) {
        res.status(400);
        throw new Error(`Jersey number #${jNum} is already taken in this team`);
      }
    }

    player.name = req.body.name ? req.body.name.trim() : player.name;
    if (req.body.jerseyNumber !== undefined) player.jerseyNumber = Number(req.body.jerseyNumber);
    player.position = req.body.position || player.position;
    player.team = newTeamId;
    player.tournament = newTournamentId;
    if (req.body.dateOfBirth) player.dateOfBirth = req.body.dateOfBirth;
    if (req.body.age !== undefined) player.age = Number(req.body.age);
    if (req.body.image !== undefined) player.image = req.body.image;
    if (req.body.statistics) {
      player.statistics = { ...player.statistics.toObject(), ...req.body.statistics };
    }

    const updatedPlayer = await player.save();

    // If team changed, update both teams' players array
    if (oldTeamId !== newTeamId) {
      await Team.findByIdAndUpdate(oldTeamId, { $pull: { players: player._id } });
      await Team.findByIdAndUpdate(newTeamId, { $addToSet: { players: player._id } });
    }

    const populated = await Player.findById(updatedPlayer._id)
      .populate('team', 'name logo')
      .populate('tournament', 'name');

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a player
// @route   DELETE /api/players/:id
// @access  Private/Admin
const deletePlayer = async (req, res, next) => {
  try {
    const player = await Player.findById(req.params.id);

    if (!player) {
      res.status(404);
      throw new Error('Player not found');
    }

    if (player.team) {
      await Team.findByIdAndUpdate(player.team, {
        $pull: { players: player._id }
      });
    }

    await player.deleteOne();
    res.json({ message: 'Player removed successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get top player statistics
// @route   GET /api/players/top/stats
// @access  Public
const getTopPlayerStats = async (req, res, next) => {
  try {
    const topPlayers = await Player.find({})
      .populate('team', 'name logo')
      .populate('tournament', 'name sport')
      .sort({ 'statistics.goals': -1, 'statistics.runs': -1, 'statistics.points': -1, 'statistics.matchesPlayed': -1 })
      .limit(10);

    res.json(topPlayers);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlayers,
  getPlayerById,
  createPlayer,
  updatePlayer,
  deletePlayer,
  getTopPlayerStats,
};
