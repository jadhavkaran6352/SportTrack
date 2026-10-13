const Sport = require('../models/Sport');
const Tournament = require('../models/Tournament');

// @desc    Get all sports
// @route   GET /api/sports
// @access  Public
const getSports = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) {
      query.status = status;
    }
    const sports = await Sport.find(query).sort({ name: 1 });
    res.json(sports);
  } catch (error) {
    next(error);
  }
};

// @desc    Get sport by ID
// @route   GET /api/sports/:id
// @access  Public
const getSportById = async (req, res, next) => {
  try {
    const sport = await Sport.findById(req.params.id);
    if (!sport) {
      res.status(404);
      throw new Error('Sport not found');
    }
    res.json(sport);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a sport
// @route   POST /api/sports
// @access  Private/Admin
const createSport = async (req, res, next) => {
  try {
    const { name, description, image, status } = req.body;
    if (!name) {
      res.status(400);
      throw new Error('Please provide a sport name');
    }

    const sportExists = await Sport.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (sportExists) {
      res.status(400);
      throw new Error('Sport with this name already exists');
    }

    const sport = await Sport.create({
      name: name.trim(),
      description: description || '',
      image: image || '',
      status: status || 'Active',
    });

    res.status(201).json(sport);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a sport
// @route   PUT /api/sports/:id
// @access  Private/Admin
const updateSport = async (req, res, next) => {
  try {
    const sport = await Sport.findById(req.params.id);
    if (!sport) {
      res.status(404);
      throw new Error('Sport not found');
    }

    if (req.body.name && req.body.name.trim() !== sport.name) {
      const duplicate = await Sport.findOne({
        _id: { $ne: sport._id },
        name: { $regex: new RegExp(`^${req.body.name.trim()}$`, 'i') },
      });
      if (duplicate) {
        res.status(400);
        throw new Error('Another sport with this name already exists');
      }
    }

    sport.name = req.body.name ? req.body.name.trim() : sport.name;
    sport.description = req.body.description !== undefined ? req.body.description : sport.description;
    sport.image = req.body.image !== undefined ? req.body.image : sport.image;
    sport.status = req.body.status || sport.status;

    const updatedSport = await sport.save();
    res.json(updatedSport);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a sport
// @route   DELETE /api/sports/:id
// @access  Private/Admin
const deleteSport = async (req, res, next) => {
  try {
    const sport = await Sport.findById(req.params.id);
    if (!sport) {
      res.status(404);
      throw new Error('Sport not found');
    }

    // Check if tournaments are linked
    const linkedTournaments = await Tournament.countDocuments({ sport: sport._id });
    if (linkedTournaments > 0) {
      res.status(400);
      throw new Error(`Cannot delete sport because it is used by ${linkedTournaments} tournament(s). Consider setting it to Inactive instead.`);
    }

    await sport.deleteOne();
    res.json({ message: 'Sport removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSports,
  getSportById,
  createSport,
  updateSport,
  deleteSport,
};
